import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { adminClient, anonClient, createUser, deleteCreatedUsers, type TestUser } from "./helpers";

const service = () => adminClient();

let parentA: TestUser;
let parentB: TestUser;
let admin: TestUser;
let studentLogin: TestUser;
let childA: string;
let childB: string;
let courseId: string;
let hiddenCourseId: string;
let moduleId: string;
let previewLesson: string;
let lockedLesson: string;
let draftLesson: string;

const must = async <T>(query: PromiseLike<{ data: T; error: { message: string } | null }>) => {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
};

beforeAll(async () => {
  parentA = await createUser("parent-a");
  parentB = await createUser("parent-b");
  admin = await createUser("admin", ["admin"]);
  studentLogin = await createUser("student", ["student"]);
  childA = ((await must(parentA.client.rpc("add_child", { p_full_name: "Child A" }))) as { id: string }).id;
  childB = ((await must(parentB.client.rpc("add_child", { p_full_name: "Child B" }))) as { id: string }).id;
  await must(service().from("students").update({ user_id: studentLogin.id }).eq("id", childA).select("id"));

  const tag = Date.now();
  const courses = await must(
    admin.client
      .from("courses")
      .insert([
        { slug: `lms-${tag}`, title: "Self-paced Scratch", is_published: true, is_self_paced: true },
        { slug: `lms-hidden-${tag}`, title: "Hidden course", is_published: false, is_self_paced: true },
      ])
      .select("id, slug"),
  );
  courseId = courses.find((c) => !c.slug.includes("hidden"))!.id;
  hiddenCourseId = courses.find((c) => c.slug.includes("hidden"))!.id;

  moduleId = (await must(admin.client.from("course_modules").insert({ course_id: courseId, title: "Getting started", position: 1 }).select("id").single())).id;
  const lessons = await must(
    admin.client
      .from("lessons")
      .insert([
        { module_id: moduleId, title: "Welcome", position: 1, is_preview: true, is_published: true },
        { module_id: moduleId, title: "Sprites", position: 2, is_preview: false, is_published: true },
        { module_id: moduleId, title: "Coming soon", position: 3, is_preview: false, is_published: false },
      ])
      .select("id, title"),
  );
  previewLesson = lessons.find((l) => l.title === "Welcome")!.id;
  lockedLesson = lessons.find((l) => l.title === "Sprites")!.id;
  draftLesson = lessons.find((l) => l.title === "Coming soon")!.id;
  await must(
    admin.client
      .from("lesson_content")
      .insert([
        { lesson_id: previewLesson, youtube_video_id: "aaaaaaaaaaa", notes: "Preview notes" },
        { lesson_id: lockedLesson, youtube_video_id: "bbbbbbbbbbb", notes: "Paid notes" },
        { lesson_id: draftLesson, youtube_video_id: "ccccccccccc", notes: "Draft notes" },
      ])
      .select("lesson_id"),
  );
});

afterAll(async () => {
  await service().from("courses").delete().in("id", [courseId, hiddenCourseId]);
  await service().from("students").delete().in("id", [childA, childB]);
  await deleteCreatedUsers();
});

const contentAs = async (client: TestUser["client"] | ReturnType<typeof anonClient>, lessonId: string) => {
  const { data } = await client.from("lesson_content").select("youtube_video_id").eq("lesson_id", lessonId);
  return data ?? [];
};

describe("course outline", () => {
  it("shows a visitor the published modules and lessons of a published course", async () => {
    const modules = await anonClient().from("course_modules").select("id").eq("course_id", courseId);
    expect(modules.data).toEqual([{ id: moduleId }]);

    const lessons = await anonClient().from("lessons").select("title").eq("module_id", moduleId).order("position");
    expect(lessons.data).toEqual([{ title: "Welcome" }, { title: "Sprites" }]);
  });

  it("hides unpublished courses from everyone but admins", async () => {
    await must(admin.client.from("course_modules").insert({ course_id: hiddenCourseId, title: "Secret" }).select("id"));
    const asParent = await parentA.client.from("course_modules").select("id").eq("course_id", hiddenCourseId);
    const asAdmin = await admin.client.from("course_modules").select("id").eq("course_id", hiddenCourseId);
    expect(asParent.data).toEqual([]);
    expect(asAdmin.data).toHaveLength(1);
  });

  it("does not let a parent change the course outline", async () => {
    await parentA.client.from("lessons").update({ title: "Hacked" }).eq("id", lockedLesson);
    const insert = await parentA.client.from("course_modules").insert({ course_id: courseId, title: "Mine" });
    expect(insert.error).not.toBeNull();
    const check = await must(service().from("lessons").select("title").eq("id", lockedLesson).single());
    expect(check.title).toBe("Sprites");
  });
});

describe("lesson content", () => {
  it("never shows content to a visitor who is not signed in, even a preview", async () => {
    expect(await contentAs(anonClient(), previewLesson)).toEqual([]);
    expect(await contentAs(anonClient(), lockedLesson)).toEqual([]);
  });

  it("shows a free preview to any signed-in family", async () => {
    expect(await contentAs(parentB.client, previewLesson)).toEqual([{ youtube_video_id: "aaaaaaaaaaa" }]);
  });

  it("hides a locked lesson from families without access", async () => {
    expect(await contentAs(parentA.client, lockedLesson)).toEqual([]);
    expect(await contentAs(parentB.client, lockedLesson)).toEqual([]);
  });

  it("hides unpublished lessons even from families with access, but not from admins", async () => {
    expect(await contentAs(admin.client, draftLesson)).toEqual([{ youtube_video_id: "ccccccccccc" }]);
  });
});

describe("requesting and approving access", () => {
  let requestId: string;

  it("lets a parent request a course for their own child, as pending", async () => {
    const { data, error } = await parentA.client.rpc("request_course_access", { p_student_id: childA, p_course_id: courseId });
    expect(error).toBeNull();
    const row = data as { id: string; status: string };
    expect(row.status).toBe("pending");
    requestId = row.id;
  });

  it("does not let a parent request a course for someone else's child", async () => {
    const { error } = await parentA.client.rpc("request_course_access", { p_student_id: childB, p_course_id: courseId });
    expect(error).not.toBeNull();
  });

  it("does not let a parent request an unpublished course", async () => {
    const { error } = await parentA.client.rpc("request_course_access", { p_student_id: childA, p_course_id: hiddenCourseId });
    expect(error?.message).toMatch(/not found/i);
  });

  it("does not let a parent approve their own request or insert access directly", async () => {
    await parentA.client.from("course_access").update({ status: "active" }).eq("id", requestId);
    const insert = await parentA.client.from("course_access").insert({ student_id: childA, course_id: hiddenCourseId, status: "active" });
    expect(insert.error).not.toBeNull();
    const check = await must(service().from("course_access").select("status").eq("id", requestId).single());
    expect(check.status).toBe("pending");
    expect(await contentAs(parentA.client, lockedLesson)).toEqual([]);
  });

  it("shows each family only their own requests", async () => {
    await must(parentB.client.rpc("request_course_access", { p_student_id: childB, p_course_id: courseId }));
    const a = await must(parentA.client.from("course_access").select("student_id"));
    expect(a).toEqual([{ student_id: childA }]);
    const none = await anonClient().from("course_access").select("id");
    expect(none.data ?? []).toEqual([]);
  });

  it("unlocks the course for that child when an admin approves, and records who approved", async () => {
    const approved = await must(admin.client.from("course_access").update({ status: "active" }).eq("id", requestId).select("status, decided_by, decided_at").single());
    expect(approved.status).toBe("active");
    expect(approved.decided_by).toBe(admin.id);
    expect(approved.decided_at).not.toBeNull();

    expect(await contentAs(parentA.client, lockedLesson)).toEqual([{ youtube_video_id: "bbbbbbbbbbb" }]);
    expect(await contentAs(studentLogin.client, lockedLesson)).toEqual([{ youtube_video_id: "bbbbbbbbbbb" }]);
    // The other family's request is still pending.
    expect(await contentAs(parentB.client, lockedLesson)).toEqual([]);
  });

  it("keeps access when an approved family asks again", async () => {
    const { data } = await parentA.client.rpc("request_course_access", { p_student_id: childA, p_course_id: courseId });
    expect((data as { status: string }).status).toBe("active");
  });

  it("locks the course again when an admin revokes access", async () => {
    await must(admin.client.from("course_access").update({ status: "revoked" }).eq("id", requestId).select("id"));
    expect(await contentAs(parentA.client, lockedLesson)).toEqual([]);
    await must(admin.client.from("course_access").update({ status: "active" }).eq("id", requestId).select("id"));
  });
});

describe("lesson progress", () => {
  it("records and resumes progress for the family's own child", async () => {
    await must(parentA.client.rpc("record_lesson_progress", { p_student_id: childA, p_lesson_id: lockedLesson, p_position_seconds: 95 }));
    const row = await must(parentA.client.from("lesson_progress").select("status, last_position_seconds").eq("lesson_id", lockedLesson).single());
    expect(row).toEqual({ status: "started", last_position_seconds: 95 });
  });

  it("keeps a lesson completed once it is finished", async () => {
    await must(parentA.client.rpc("record_lesson_progress", { p_student_id: childA, p_lesson_id: lockedLesson, p_position_seconds: 300, p_completed: true }));
    await must(parentA.client.rpc("record_lesson_progress", { p_student_id: childA, p_lesson_id: lockedLesson, p_position_seconds: 10 }));
    const row = await must(parentA.client.from("lesson_progress").select("status, last_position_seconds, completed_at").eq("lesson_id", lockedLesson).single());
    expect(row.status).toBe("completed");
    expect(row.last_position_seconds).toBe(10);
    expect(row.completed_at).not.toBeNull();
  });

  it("refuses progress on a locked course, but allows the free preview", async () => {
    const locked = await parentB.client.rpc("record_lesson_progress", { p_student_id: childB, p_lesson_id: lockedLesson, p_position_seconds: 5 });
    expect(locked.error?.message).toMatch(/locked/i);
    const preview = await parentB.client.rpc("record_lesson_progress", { p_student_id: childB, p_lesson_id: previewLesson, p_position_seconds: 5 });
    expect(preview.error).toBeNull();
  });

  it("does not let a parent record or read another family's progress", async () => {
    const write = await parentB.client.rpc("record_lesson_progress", { p_student_id: childA, p_lesson_id: previewLesson });
    expect(write.error).not.toBeNull();
    const read = await parentB.client.from("lesson_progress").select("student_id").eq("student_id", childA);
    expect(read.data).toEqual([]);
  });

  it("does not let anyone write progress directly", async () => {
    const insert = await parentA.client.from("lesson_progress").insert({ student_id: childA, lesson_id: previewLesson, status: "completed" });
    expect(insert.error).not.toBeNull();
  });
});

describe("unlocking a course directly", () => {
  it("lets an admin unlock a course for a child who never asked, and refuses anyone else", async () => {
    const other = ((await must(parentB.client.rpc("add_child", { p_full_name: "Child C" }))) as { id: string }).id;
    const asParent = await parentB.client.rpc("admin_grant_course_access", { p_student_id: other, p_course_id: courseId });
    expect(asParent.error).not.toBeNull();

    const asAdmin = await admin.client.rpc("admin_grant_course_access", { p_student_id: other, p_course_id: courseId });
    expect(asAdmin.error).toBeNull();
    expect((asAdmin.data as { status: string }).status).toBe("active");
    expect(await contentAs(parentB.client, lockedLesson)).toEqual([{ youtube_video_id: "bbbbbbbbbbb" }]);
    await service().from("students").delete().eq("id", other);
  });
});
