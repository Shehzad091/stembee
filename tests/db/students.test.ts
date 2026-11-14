import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { adminClient, anonClient, createUser, deleteCreatedUsers, type TestUser } from "./helpers";

let parentA: TestUser;
let parentB: TestUser;
let admin: TestUser;
let studentLogin: TestUser;
let childA: { id: string };
let childB: { id: string };

const service = () => adminClient();

const addChild = async (parent: TestUser, name: string) => {
  const { data, error } = await parent.client.rpc("add_child", {
    p_full_name: name,
    p_grade: "Grade 5",
    p_school: "Test School",
    p_relationship: "mother",
  });
  if (error) throw new Error(`add_child failed: ${error.message}`);
  return data as { id: string; full_name: string };
};

beforeAll(async () => {
  parentA = await createUser("parent-a");
  parentB = await createUser("parent-b");
  admin = await createUser("admin", ["admin"]);
  studentLogin = await createUser("student", ["student"]);
  childA = await addChild(parentA, "Child of A");
  childB = await addChild(parentB, "Child of B");
});

afterAll(async () => {
  await service().from("students").delete().in("id", [childA.id, childB.id]);
  await deleteCreatedUsers();
});

describe("a parent cannot reach another parent's child", () => {
  it("lists only their own children", async () => {
    const { data, error } = await parentA.client.from("students").select("id, full_name");
    expect(error).toBeNull();
    expect(data).toEqual([{ id: childA.id, full_name: "Child of A" }]);
  });

  it("gets nothing when asking for the other child by id", async () => {
    const { data, error } = await parentA.client.from("students").select("*").eq("id", childB.id);
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("cannot update the other child", async () => {
    const { data } = await parentA.client
      .from("students")
      .update({ full_name: "Renamed by A" })
      .eq("id", childB.id)
      .select();
    expect(data ?? []).toEqual([]);

    const check = await service().from("students").select("full_name").eq("id", childB.id).single();
    expect(check.data!.full_name).toBe("Child of B");
  });

  it("cannot delete the other child, or their own", async () => {
    await parentA.client.from("students").delete().eq("id", childB.id);
    await parentA.client.from("students").delete().eq("id", childA.id);

    const check = await service().from("students").select("id").in("id", [childA.id, childB.id]);
    expect(check.data).toHaveLength(2);
  });

  it("cannot link themselves to the other child", async () => {
    const { error } = await parentA.client
      .from("parent_students")
      .insert({ parent_id: parentA.id, student_id: childB.id });
    expect(error).not.toBeNull();

    const { data } = await parentA.client.from("students").select("id").eq("id", childB.id);
    expect(data).toEqual([]);
  });

  it("cannot see the other parent's link", async () => {
    const { data, error } = await parentA.client.from("parent_students").select("parent_id, student_id");
    expect(error).toBeNull();
    expect(data).toEqual([{ parent_id: parentA.id, student_id: childA.id }]);
  });

  it("cannot remove a link, including their own", async () => {
    await parentA.client.from("parent_students").delete().eq("student_id", childB.id);
    await parentA.client.from("parent_students").delete().eq("student_id", childA.id);

    const check = await service().from("parent_students").select("student_id").in("student_id", [childA.id, childB.id]);
    expect(check.data).toHaveLength(2);
  });

  it("cannot insert a student row directly", async () => {
    const { error } = await parentA.client.from("students").insert({ full_name: "Sneaky" });
    expect(error).not.toBeNull();
  });
});

describe("a parent and their own child", () => {
  it("can edit the child's details", async () => {
    const { error } = await parentA.client
      .from("students")
      .update({ grade: "Grade 6", school: "New School" })
      .eq("id", childA.id);
    expect(error).toBeNull();

    const { data } = await parentA.client.from("students").select("grade, school").eq("id", childA.id).single();
    expect(data).toEqual({ grade: "Grade 6", school: "New School" });
  });

  it("cannot attach a login to the child", async () => {
    const { error } = await parentA.client.from("students").update({ user_id: parentA.id }).eq("id", childA.id);
    expect(error).not.toBeNull();

    const check = await service().from("students").select("user_id").eq("id", childA.id).single();
    expect(check.data!.user_id).toBeNull();
  });
});

describe("add_child", () => {
  it("always creates a new student, so it cannot attach to an existing one", async () => {
    const before = await service().from("students").select("id", { count: "exact", head: true });
    const created = await addChild(parentA, "Child of B");
    const after = await service().from("students").select("id", { count: "exact", head: true });

    expect(created.id).not.toBe(childB.id);
    expect(after.count).toBe(before.count! + 1);

    const links = await service().from("parent_students").select("parent_id").eq("student_id", childB.id);
    expect(links.data).toEqual([{ parent_id: parentB.id }]);

    await service().from("students").delete().eq("id", created.id);
  });

  it("is refused for an account without the parent role", async () => {
    await service().from("user_roles").delete().eq("user_id", studentLogin.id).eq("role", "parent");
    const { error } = await studentLogin.client.rpc("add_child", { p_full_name: "Nope" });
    expect(error).not.toBeNull();
  });

  it("is refused for a visitor who is not logged in", async () => {
    const { error } = await anonClient().rpc("add_child", { p_full_name: "Nope" });
    expect(error).not.toBeNull();
  });
});

describe("other roles", () => {
  it("shows nothing to a visitor who is not logged in", async () => {
    const students = await anonClient().from("students").select("id");
    const links = await anonClient().from("parent_students").select("student_id");
    expect(students.data ?? []).toEqual([]);
    expect(links.data ?? []).toEqual([]);
  });

  it("shows a student login only its own record", async () => {
    const none = await studentLogin.client.from("students").select("id");
    expect(none.data).toEqual([]);

    const link = await admin.client.from("students").update({ user_id: studentLogin.id }).eq("id", childA.id);
    expect(link.error).toBeNull();

    const own = await studentLogin.client.from("students").select("id");
    expect(own.data).toEqual([{ id: childA.id }]);
  });

  it("lets an admin see every student and link a parent to an existing child", async () => {
    const all = await admin.client.from("students").select("id").in("id", [childA.id, childB.id]);
    expect(all.data).toHaveLength(2);

    const link = await admin.client
      .from("parent_students")
      .insert({ parent_id: parentA.id, student_id: childB.id, relationship: "guardian" });
    expect(link.error).toBeNull();

    const seen = await parentA.client.from("students").select("id").eq("id", childB.id);
    expect(seen.data).toEqual([{ id: childB.id }]);

    const unlink = await admin.client
      .from("parent_students")
      .delete()
      .eq("parent_id", parentA.id)
      .eq("student_id", childB.id);
    expect(unlink.error).toBeNull();

    const gone = await parentA.client.from("students").select("id").eq("id", childB.id);
    expect(gone.data).toEqual([]);
  });
});
