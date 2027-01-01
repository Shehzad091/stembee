import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { adminClient, anonClient, createUser, deleteCreatedUsers, type TestUser } from "./helpers";

const service = () => adminClient();

let parentA: TestUser; // child A has access
let parentB: TestUser; // child B does not
let admin: TestUser;
let childA: string;
let childB: string;
let courseId: string;
let videoLesson: string;
let quizLesson: string;
let projectLesson: string;
let questionIds: string[] = [];

const must = async <T>(query: PromiseLike<{ data: T; error: { message: string } | null }>) => {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
};

beforeAll(async () => {
  parentA = await createUser("parent-a");
  parentB = await createUser("parent-b");
  admin = await createUser("admin", ["admin"]);
  childA = ((await must(parentA.client.rpc("add_child", { p_full_name: "Zara Khan" }))) as { id: string }).id;
  childB = ((await must(parentB.client.rpc("add_child", { p_full_name: "Ali Raza" }))) as { id: string }).id;

  courseId = (await must(admin.client.from("courses").insert({ slug: `content-${Date.now()}`, title: "Content course", is_published: true, is_self_paced: true }).select("id").single())).id;
  const moduleId = (await must(admin.client.from("course_modules").insert({ course_id: courseId, title: "Module 1", position: 1 }).select("id").single())).id;
  const base = { module_id: moduleId, is_preview: false, is_published: true };
  const lessons = await must(
    admin.client
      .from("lessons")
      .insert([
        { ...base, title: "Video", kind: "video", position: 1 },
        { ...base, title: "Quiz", kind: "quiz", position: 2 },
        { ...base, title: "Project", kind: "project", position: 3 },
      ])
      .select("id, title"),
  );
  videoLesson = lessons.find((l) => l.title === "Video")!.id;
  quizLesson = lessons.find((l) => l.title === "Quiz")!.id;
  projectLesson = lessons.find((l) => l.title === "Project")!.id;

  const questions = await must(
    admin.client
      .from("quiz_questions")
      .insert([
        { lesson_id: quizLesson, position: 1, question: "What is a sprite?", options: ["A drink", "A character", "A sound"] },
        { lesson_id: quizLesson, position: 2, question: "Which block repeats?", options: ["forever", "say"] },
      ])
      .select("id, position"),
  );
  questionIds = questions.sort((a, b) => a.position - b.position).map((q) => q.id);
  await must(
    admin.client.from("quiz_answers").insert([
      { question_id: questionIds[0], answer_index: 1, explanation: "Sprites are characters." },
      { question_id: questionIds[1], answer_index: 0, explanation: "forever repeats." },
    ]).select("question_id"),
  );

  await must(service().from("course_access").insert({ student_id: childA, course_id: courseId, status: "active" }).select("id"));
});

afterAll(async () => {
  await service().storage.from("lesson-materials").remove([`${videoLesson}/worksheet.txt`]);
  await service().from("courses").delete().eq("id", courseId);
  await service().from("students").delete().in("id", [childA, childB]);
  await deleteCreatedUsers();
});

describe("quizzes", () => {
  it("shows a family with access the questions but never the answers", async () => {
    const questions = await must(parentA.client.from("quiz_questions").select("question, options").eq("lesson_id", quizLesson).order("position"));
    expect(questions).toHaveLength(2);
    const answers = await parentA.client.from("quiz_answers").select("answer_index");
    expect(answers.data ?? []).toEqual([]);
  });

  it("hides the questions from a family without access", async () => {
    const { data } = await parentB.client.from("quiz_questions").select("id").eq("lesson_id", quizLesson);
    expect(data).toEqual([]);
  });

  it("marks a quiz, returns the right answers and explanations, and completes the lesson on a pass", async () => {
    const { data, error } = await parentA.client.rpc("submit_quiz", { p_student_id: childA, p_lesson_id: quizLesson, p_answers: [1, 0] });
    expect(error).toBeNull();
    const result = data as { score: number; total: number; passed: boolean; results: { correct: boolean; correct_index: number; explanation: string }[] };
    expect(result).toMatchObject({ score: 2, total: 2, passed: true });
    expect(result.results[0]).toMatchObject({ correct: true, correct_index: 1, explanation: "Sprites are characters." });

    const progress = await must(parentA.client.from("lesson_progress").select("status").eq("lesson_id", quizLesson).single());
    expect(progress.status).toBe("completed");
  });

  it("does not complete the lesson below the pass mark, but saves the attempt", async () => {
    const other = await must(parentA.client.rpc("add_child", { p_full_name: "Sam Khan" })) as { id: string };
    await must(service().from("course_access").insert({ student_id: other.id, course_id: courseId, status: "active" }).select("id"));
    const result = (await must(parentA.client.rpc("submit_quiz", { p_student_id: other.id, p_lesson_id: quizLesson, p_answers: [0, 1] }))) as { score: number; passed: boolean };
    expect(result).toMatchObject({ score: 0, passed: false });
    const progress = await parentA.client.from("lesson_progress").select("status").eq("student_id", other.id).eq("lesson_id", quizLesson);
    expect(progress.data).toEqual([]);
    const attempts = await must(parentA.client.from("quiz_attempts").select("score").eq("student_id", other.id));
    expect(attempts).toEqual([{ score: 0 }]);
    await service().from("students").delete().eq("id", other.id);
  });

  it("refuses a quiz for a locked child or someone else's child", async () => {
    const locked = await parentB.client.rpc("submit_quiz", { p_student_id: childB, p_lesson_id: quizLesson, p_answers: [1, 0] });
    expect(locked.error?.message).toMatch(/locked/i);
    const notMine = await parentB.client.rpc("submit_quiz", { p_student_id: childA, p_lesson_id: quizLesson, p_answers: [1, 0] });
    expect(notMine.error).not.toBeNull();
  });

  it("does not let a family write quiz attempts directly", async () => {
    const { error } = await parentA.client.from("quiz_attempts").insert({ student_id: childA, lesson_id: quizLesson, answers: [1, 0], score: 2, total: 2 });
    expect(error).not.toBeNull();
  });
});

describe("projects", () => {
  it("lets a family submit a project link, which completes the lesson", async () => {
    const { data, error } = await parentA.client.rpc("submit_project", {
      p_student_id: childA, p_lesson_id: projectLesson, p_link_url: "https://scratch.mit.edu/projects/123", p_note: "My dancing cat",
    });
    expect(error).toBeNull();
    expect((data as { status: string }).status).toBe("submitted");
    const progress = await must(parentA.client.from("lesson_progress").select("status").eq("lesson_id", projectLesson).single());
    expect(progress.status).toBe("completed");
  });

  it("refuses a link that is not a web address", async () => {
    const { error } = await parentA.client.rpc("submit_project", { p_student_id: childA, p_lesson_id: projectLesson, p_link_url: "javascript:alert(1)" });
    expect(error?.message).toMatch(/https/i);
  });

  it("does not let a family mark their own project as reviewed", async () => {
    await parentA.client.from("project_submissions").update({ status: "reviewed", feedback: "Great!" }).eq("student_id", childA);
    const row = await must(service().from("project_submissions").select("status, feedback").eq("student_id", childA).single());
    expect(row).toEqual({ status: "submitted", feedback: null });
  });

  it("lets an admin leave feedback, recorded with who and when, visible only to that family", async () => {
    const row = await must(admin.client.from("project_submissions").update({ status: "reviewed", feedback: "Lovely dancing!" }).eq("student_id", childA).select("status, feedback, reviewed_by, reviewed_at").single());
    expect(row).toMatchObject({ status: "reviewed", feedback: "Lovely dancing!", reviewed_by: admin.id });
    expect(row.reviewed_at).not.toBeNull();

    const mine = await must(parentA.client.from("project_submissions").select("feedback"));
    expect(mine).toEqual([{ feedback: "Lovely dancing!" }]);
    const theirs = await parentB.client.from("project_submissions").select("id");
    expect(theirs.data).toEqual([]);
  });
});

describe("certificates", () => {
  it("is not awarded until every lesson is complete", async () => {
    const { data } = await parentA.client.from("course_completions").select("certificate_code");
    expect(data).toEqual([]);
  });

  it("is awarded automatically with the last lesson, and can be verified by anyone", async () => {
    await must(parentA.client.rpc("record_lesson_progress", { p_student_id: childA, p_lesson_id: videoLesson, p_position_seconds: 300, p_completed: true }));
    const cert = await must(parentA.client.from("course_completions").select("certificate_code, course_id").single());
    expect(cert.course_id).toBe(courseId);
    expect(cert.certificate_code).toMatch(/^[0-9A-F]{10}$/);

    const verified = await anonClient().rpc("verify_certificate", { p_code: cert.certificate_code.toLowerCase() });
    expect(verified.data).toMatchObject({ first_name: "Zara", course_title: "Content course" });
    expect(JSON.stringify(verified.data)).not.toContain("Khan");

    const unknown = await anonClient().rpc("verify_certificate", { p_code: "NOTACODE00" });
    expect(unknown.data).toBeNull();
  });

  it("is not visible to another family, and cannot be created by a family", async () => {
    const { data } = await parentB.client.from("course_completions").select("certificate_code");
    expect(data).toEqual([]);
    const insert = await parentB.client.from("course_completions").insert({ student_id: childB, course_id: courseId, certificate_code: "FAKE000000" });
    expect(insert.error).not.toBeNull();
  });
});

describe("worksheets", () => {
  it("lets an admin upload a worksheet that only families with access can download", async () => {
    const path = `${videoLesson}/worksheet.txt`;
    const upload = await admin.client.storage.from("lesson-materials").upload(path, new Blob(["Draw three sprites"]), { contentType: "text/plain" });
    expect(upload.error).toBeNull();
    await must(admin.client.from("lesson_materials").insert({ lesson_id: videoLesson, title: "Worksheet", storage_path: path }).select("id"));

    const rowsA = await must(parentA.client.from("lesson_materials").select("title, storage_path"));
    expect(rowsA).toEqual([{ title: "Worksheet", storage_path: path }]);
    const rowsB = await parentB.client.from("lesson_materials").select("id");
    expect(rowsB.data).toEqual([]);

    const linkA = await parentA.client.storage.from("lesson-materials").createSignedUrl(path, 60);
    expect(linkA.error).toBeNull();
    const file = await fetch(linkA.data!.signedUrl);
    expect(await file.text()).toBe("Draw three sprites");

    const linkB = await parentB.client.storage.from("lesson-materials").createSignedUrl(path, 60);
    expect(linkB.error).not.toBeNull();
    const direct = await anonClient().storage.from("lesson-materials").download(path);
    expect(direct.error).not.toBeNull();
  });

  it("does not let a family upload or delete worksheets", async () => {
    const upload = await parentA.client.storage.from("lesson-materials").upload(`${videoLesson}/evil.txt`, new Blob(["x"]));
    expect(upload.error).not.toBeNull();
    await parentA.client.storage.from("lesson-materials").remove([`${videoLesson}/worksheet.txt`]);
    const still = await service().storage.from("lesson-materials").list(videoLesson);
    expect(still.data?.map((f) => f.name)).toContain("worksheet.txt");
  });
});
