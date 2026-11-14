import { afterAll, describe, expect, it } from "vitest";
import { createUser, deleteCreatedUsers } from "./helpers";

afterAll(deleteCreatedUsers);

describe("database test harness", () => {
  it("creates a user on the local stack and signs in as them", async () => {
    const user = await createUser("smoke");
    const { data, error } = await user.client.auth.getUser();
    expect(error).toBeNull();
    expect(data.user?.id).toBe(user.id);
  });
});
