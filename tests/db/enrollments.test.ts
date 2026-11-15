import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { adminClient, anonClient, createUser, deleteCreatedUsers, type TestUser } from "./helpers";

const service = () => adminClient();

let parentA: TestUser;
let parentB: TestUser;
let admin: TestUser;
let teacher: TestUser;
let otherTeacher: TestUser;
let childA: string;
let childA2: string;
let childB: string;
let courseId: string;
let hiddenCourseId: string;
let openBatch: string; // taught by `teacher`, capacity 1
let otherBatch: string; // taught by `otherTeacher`
let draftBatch: string;

const addChild = async (parent: TestUser, name: string) => {
  const { data, error } = await parent.client.rpc("add_child", { p_full_name: name });
  if (error) throw new Error(error.message);
  return (data as { id: string }).id;
};

const must = async <T>(query: PromiseLike<{ data: T; error: { message: string } | null }>) => {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
};

beforeAll(async () => {
  parentA = await createUser("parent-a");
  parentB = await createUser("parent-b");
  admin = await createUser("admin", ["admin"]);
  teacher = await createUser("teacher", ["instructor"]);
  otherTeacher = await createUser("other-teacher", ["instructor"]);
  childA = await addChild(parentA, "Child A");
  childA2 = await addChild(parentA, "Child A2");
  childB = await addChild(parentB, "Child B");

  const tag = Date.now();
  const courses = await must(
    service()
      .from("courses")
      .insert([
        { slug: `test-course-${tag}`, title: "Test Course", is_published: true },
        { slug: `hidden-course-${tag}`, title: "Hidden Course", is_published: false },
      ])
      .select("id, slug"),
  );
  courseId = courses.find((c) => c.slug.startsWith("test-"))!.id;
  hiddenCourseId = courses.find((c) => c.slug.startsWith("hidden-"))!.id;

  const batches = await must(
    service()
      .from("batches")
      .insert([
        { course_id: courseId, name: "Open", instructor_id: teacher.id, total_classes: 8, capacity: 1, status: "open" },
        { course_id: courseId, name: "Other", instructor_id: otherTeacher.id, total_classes: 8, status: "open" },
        { course_id: courseId, name: "Draft", total_classes: 8, status: "draft" },
      ])
      .select("id, name"),
  );
  openBatch = batches.find((b) => b.name === "Open")!.id;
  otherBatch = batches.find((b) => b.name === "Other")!.id;
  draftBatch = batches.find((b) => b.name === "Draft")!.id;
});

afterAll(async () => {
  await service().from("enrollments").delete().in("batch_id", [openBatch, otherBatch, draftBatch]);
  await service().from("batches").delete().in("id", [openBatch, otherBatch, draftBatch]);
  await service().from("courses").delete().in("id", [courseId, hiddenCourseId]);
  await service().from("students").delete().in("id", [childA, childA2, childB]);
  await deleteCreatedUsers();
});

describe("public catalogue", () => {
  it("shows a visitor published courses only", async () => {
    const { data, error } = await anonClient().from("courses").select("id").in("id", [courseId, hiddenCourseId]);
    expect(error).toBeNull();
    expect(data).toEqual([{ id: courseId }]);
  });

  it("includes the six live courses from the seed", async () => {
    const { data } = await anonClient().from("courses").select("slug").in("slug", [
      "beginner-bee", "junior-coder", "pro-coder", "master-builder", "explorer-dev", "ai-assisted-web-dev",
      "web-development", "game-development", "ai-machine-learning",
    ]);
    expect(data).toHaveLength(6);
  });

  it("shows a visitor open batches but not drafts", async () => {
    const { data } = await anonClient().from("batches").select("id").in("id", [openBatch, draftBatch]);
    expect(data).toEqual([{ id: openBatch }]);
  });

  it("gives the instructor's name and seats left through batch_catalog", async () => {
    const { data, error } = await anonClient()
      .from("batch_catalog")
      .select("id, instructor_name, seats_left")
      .eq("id", openBatch)
      .single();
    expect(error).toBeNull();
    expect(data).toEqual({ id: openBatch, instructor_name: "Test teacher", seats_left: 1 });
  });

  it("does not let a visitor or a parent change the catalogue", async () => {
    const anon = await anonClient().from("courses").update({ title: "Hacked" }).eq("id", courseId);
    expect(anon.error).not.toBeNull();

    await parentA.client.from("courses").update({ title: "Hacked" }).eq("id", courseId);
    await parentA.client.from("batches").update({ capacity: 999 }).eq("id", openBatch);
    const insert = await parentA.client.from("batches").insert({ course_id: courseId, name: "Mine", total_classes: 1 });
    expect(insert.error).not.toBeNull();

    const course = await service().from("courses").select("title").eq("id", courseId).single();
    const batch = await service().from("batches").select("capacity").eq("id", openBatch).single();
    expect(course.data!.title).toBe("Test Course");
    expect(batch.data!.capacity).toBe(1);
  });

  it("refuses an instructor who does not hold the instructor role", async () => {
    const { error } = await admin.client
      .from("batches")
      .insert({ course_id: courseId, name: "Bad", instructor_id: parentA.id, total_classes: 4 });
    expect(error?.message).toMatch(/instructor role/i);
  });
});

describe("requesting an enrollment", () => {
  it("lets a parent request a place for their own child, as pending", async () => {
    const { data, error } = await parentA.client
      .from("enrollments")
      .insert({ student_id: childA, batch_id: openBatch, requested_by: parentA.id })
      .select("status, requested_by, activated_at")
      .single();
    expect(error).toBeNull();
    expect(data).toEqual({ status: "pending", requested_by: parentA.id, activated_at: null });
  });

  it("does not let a parent enrol someone else's child", async () => {
    const { error } = await parentA.client
      .from("enrollments")
      .insert({ student_id: childB, batch_id: openBatch, requested_by: parentA.id });
    expect(error).not.toBeNull();
  });

  it("does not let a parent create an already-active enrollment", async () => {
    const { error } = await parentA.client
      .from("enrollments")
      .insert({ student_id: childA2, batch_id: otherBatch, requested_by: parentA.id, status: "active" });
    expect(error).not.toBeNull();
  });

  it("does not let a parent request a place in a batch that is not open", async () => {
    const { error } = await parentA.client
      .from("enrollments")
      .insert({ student_id: childA2, batch_id: draftBatch, requested_by: parentA.id });
    expect(error?.message).toMatch(/not open/i);
  });

  it("does not let a parent approve their own request", async () => {
    await parentA.client.from("enrollments").update({ status: "active" }).eq("student_id", childA);
    const check = await service().from("enrollments").select("status").eq("student_id", childA).single();
    expect(check.data!.status).toBe("pending");
  });

  it("refuses a second enrollment of the same child in the same batch", async () => {
    const { error } = await parentA.client
      .from("enrollments")
      .insert({ student_id: childA, batch_id: openBatch, requested_by: parentA.id });
    expect(error).not.toBeNull();
  });
});

describe("privacy between parents", () => {
  beforeAll(async () => {
    await must(
      parentB.client
        .from("enrollments")
        .insert({ student_id: childB, batch_id: openBatch, requested_by: parentB.id })
        .select(),
    );
  });

  it("shows a parent only their own children's enrollments", async () => {
    const { data, error } = await parentA.client.from("enrollments").select("student_id");
    expect(error).toBeNull();
    expect(data).toEqual([{ student_id: childA }]);
  });

  it("does not let a parent cancel another family's request", async () => {
    const theirs = await service().from("enrollments").select("id").eq("student_id", childB).single();
    const { error } = await parentA.client.rpc("cancel_enrollment", { p_enrollment_id: theirs.data!.id });
    expect(error).not.toBeNull();

    const check = await service().from("enrollments").select("status").eq("student_id", childB).single();
    expect(check.data!.status).toBe("pending");
  });

  it("shows nothing to a visitor who is not logged in", async () => {
    const { data } = await anonClient().from("enrollments").select("id");
    expect(data ?? []).toEqual([]);
  });
});

describe("approval and capacity", () => {
  it("lets an admin activate a request and stamps the time", async () => {
    const { data, error } = await admin.client
      .from("enrollments")
      .update({ status: "active" })
      .eq("student_id", childA)
      .select("status, activated_at")
      .single();
    expect(error).toBeNull();
    expect(data!.status).toBe("active");
    expect(data!.activated_at).not.toBeNull();
  });

  it("refuses to activate more students than the batch holds", async () => {
    const { error } = await admin.client.from("enrollments").update({ status: "active" }).eq("student_id", childB);
    expect(error?.message).toMatch(/full/i);

    const catalog = await anonClient().from("batch_catalog").select("seats_left").eq("id", openBatch).single();
    expect(catalog.data!.seats_left).toBe(0);
  });

  it("does not let a parent cancel once the enrollment is active", async () => {
    const mine = await service().from("enrollments").select("id").eq("student_id", childA).single();
    const { error } = await parentA.client.rpc("cancel_enrollment", { p_enrollment_id: mine.data!.id });
    expect(error?.message).toMatch(/pending/i);
  });

  it("lets a parent cancel their own pending request", async () => {
    const mine = await service().from("enrollments").select("id").eq("student_id", childB).single();
    const { data, error } = await parentB.client.rpc("cancel_enrollment", { p_enrollment_id: mine.data!.id });
    expect(error).toBeNull();
    expect((data as { status: string; cancelled_at: string | null }).status).toBe("cancelled");
    expect((data as { cancelled_at: string | null }).cancelled_at).not.toBeNull();
  });
});

describe("instructors", () => {
  it("sees enrollments and students only in their own batches", async () => {
    const enrollments = await teacher.client.from("enrollments").select("batch_id");
    expect(enrollments.data!.length).toBeGreaterThan(0);
    expect(enrollments.data!.every((row) => row.batch_id === openBatch)).toBe(true);

    // Child A is active in the teacher's batch; child B's request was cancelled.
    const students = await teacher.client.from("students").select("id");
    expect(students.data).toEqual([{ id: childA }]);
  });

  it("sees nothing from a batch taught by someone else", async () => {
    const enrollments = await otherTeacher.client.from("enrollments").select("id");
    const students = await otherTeacher.client.from("students").select("id");
    expect(enrollments.data).toEqual([]);
    expect(students.data).toEqual([]);
  });

  it("cannot approve, change or remove enrollments", async () => {
    await teacher.client.from("enrollments").update({ status: "completed" }).eq("student_id", childA);
    await teacher.client.from("enrollments").delete().eq("student_id", childA);
    const check = await service().from("enrollments").select("status").eq("student_id", childA).single();
    expect(check.data!.status).toBe("active");
  });
});
