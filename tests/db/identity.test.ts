import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { adminClient, anonClient, createUser, deleteCreatedUsers, sqlAsOwner, type TestUser } from "./helpers";

let alice: TestUser;
let bob: TestUser;
let admin: TestUser;

beforeAll(async () => {
  alice = await createUser("alice");
  bob = await createUser("bob");
  admin = await createUser("admin", ["admin"]);
});

afterAll(deleteCreatedUsers);

const rolesOf = async (userId: string) => {
  const { data, error } = await adminClient().from("user_roles").select("role").eq("user_id", userId);
  if (error) throw error;
  return data.map((row) => row.role).sort();
};

describe("sign-up", () => {
  it("creates a profile with the name and email from sign-up", async () => {
    const { data, error } = await alice.client.from("profiles").select("*");
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0]).toMatchObject({ id: alice.id, email: alice.email, full_name: "Test alice" });
  });

  it("grants exactly the parent role by default", async () => {
    expect(await rolesOf(alice.id)).toEqual(["parent"]);
  });
});

describe("profiles", () => {
  it("hides other users' profiles", async () => {
    const { data, error } = await alice.client.from("profiles").select("id").eq("id", bob.id);
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("returns nothing to a visitor who is not logged in", async () => {
    const { data } = await anonClient().from("profiles").select("id");
    expect(data ?? []).toEqual([]);
  });

  it("lets a user edit their own name and phone", async () => {
    const { error } = await alice.client
      .from("profiles")
      .update({ full_name: "Alice Updated", phone: "+92 300 0000000" })
      .eq("id", alice.id);
    expect(error).toBeNull();

    const { data } = await alice.client.from("profiles").select("full_name, phone").single();
    expect(data).toEqual({ full_name: "Alice Updated", phone: "+92 300 0000000" });
  });

  it("does not let a user change their profile email", async () => {
    const { error } = await alice.client.from("profiles").update({ email: "x@example.com" }).eq("id", alice.id);
    expect(error).not.toBeNull();
  });

  it("does not let a user edit someone else's profile", async () => {
    await alice.client.from("profiles").update({ full_name: "Hacked" }).eq("id", bob.id);
    const { data } = await bob.client.from("profiles").select("full_name").single();
    expect(data!.full_name).toBe("Test bob");
  });

  it("does not let a user insert or delete a profile", async () => {
    const insert = await alice.client
      .from("profiles")
      .insert({ id: crypto.randomUUID(), full_name: "Ghost", email: "ghost@example.com" });
    expect(insert.error).not.toBeNull();

    const del = await alice.client.from("profiles").delete().eq("id", bob.id);
    expect(del.error).not.toBeNull();
  });

  it("lets an admin read every profile", async () => {
    const { data, error } = await admin.client
      .from("profiles")
      .select("id")
      .in("id", [alice.id, bob.id, admin.id]);
    expect(error).toBeNull();
    expect(data).toHaveLength(3);
  });
});

describe("user_roles", () => {
  it("shows a user only their own roles", async () => {
    const { data, error } = await alice.client.from("user_roles").select("user_id, role");
    expect(error).toBeNull();
    expect(data).toEqual([{ user_id: alice.id, role: "parent" }]);
  });

  it("does not let a user give themselves a role", async () => {
    const { error } = await alice.client.from("user_roles").insert({ user_id: alice.id, role: "admin" });
    expect(error).not.toBeNull();
    expect(await rolesOf(alice.id)).toEqual(["parent"]);
  });

  it("does not let a user give someone else a role", async () => {
    const { error } = await alice.client.from("user_roles").insert({ user_id: bob.id, role: "instructor" });
    expect(error).not.toBeNull();
    expect(await rolesOf(bob.id)).toEqual(["parent"]);
  });

  it("does not let a user change or remove a role", async () => {
    const update = await alice.client.from("user_roles").update({ role: "admin" }).eq("user_id", alice.id);
    expect(update.error).not.toBeNull();

    await alice.client.from("user_roles").delete().eq("user_id", bob.id);
    await alice.client.from("user_roles").delete().eq("user_id", alice.id);
    expect(await rolesOf(alice.id)).toEqual(["parent"]);
    expect(await rolesOf(bob.id)).toEqual(["parent"]);
  });

  it("lets an admin grant and revoke a role", async () => {
    const grant = await admin.client.from("user_roles").insert({ user_id: bob.id, role: "instructor" });
    expect(grant.error).toBeNull();
    expect(await rolesOf(bob.id)).toEqual(["instructor", "parent"]);

    const revoke = await admin.client.from("user_roles").delete().eq("user_id", bob.id).eq("role", "instructor");
    expect(revoke.error).toBeNull();
    expect(await rolesOf(bob.id)).toEqual(["parent"]);
  });

  it("returns nothing to a visitor who is not logged in", async () => {
    const { data } = await anonClient().from("user_roles").select("role");
    expect(data ?? []).toEqual([]);
  });

  it("refuses to revoke the last admin", async () => {
    const service = adminClient();
    const { data: admins } = await service.from("user_roles").select("user_id").eq("role", "admin");
    const others = admins!.filter((row) => row.user_id !== admin.id).map((row) => row.user_id);
    // Make `admin` the only admin for the duration of this test.
    if (others.length > 0) {
      await service.from("user_roles").delete().eq("role", "admin").in("user_id", others);
    }

    const { error } = await admin.client.from("user_roles").delete().eq("user_id", admin.id).eq("role", "admin");
    expect(error?.message).toMatch(/last admin/i);
    expect(await rolesOf(admin.id)).toContain("admin");

    if (others.length > 0) {
      await service.from("user_roles").insert(others.map((user_id) => ({ user_id, role: "admin" })));
    }
  });
});

describe("accounts that existed before the rebuild", () => {
  it("get a profile and the parent role from the backfill, without touching anyone else", async () => {
    const old = await createUser("old-account");
    const instructor = await createUser("old-instructor");
    // Put both accounts in the state an old account is in: no profile, no role.
    await sqlAsOwner(`delete from public.user_roles where user_id in ('${old.id}', '${instructor.id}')`);
    await sqlAsOwner(`delete from public.profiles where id = '${old.id}'`);
    await adminClient().from("user_roles").insert({ user_id: instructor.id, role: "instructor" });

    const [{ created }] = await sqlAsOwner<{ created: number }>("select private.backfill_profiles() as created");
    expect(created).toBe(1);

    const profile = await old.client.from("profiles").select("full_name, email").single();
    expect(profile.data).toEqual({ full_name: "Test old-account", email: old.email });
    expect(await rolesOf(old.id)).toEqual(["parent"]);

    // An account that already had a role keeps exactly that role.
    expect(await rolesOf(instructor.id)).toEqual(["instructor"]);
    // Running it again changes nothing.
    const [{ created: again }] = await sqlAsOwner<{ created: number }>("select private.backfill_profiles() as created");
    expect(again).toBe(0);
  });
});
