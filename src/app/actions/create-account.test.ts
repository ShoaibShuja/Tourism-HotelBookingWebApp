import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdministrator: vi.fn(),
  createUser: vi.fn(),
  deleteUser: vi.fn(),
  rpc: vi.fn(),
}));
vi.mock("@/lib/auth/require-user", () => ({
  requireAdministrator: mocks.requireAdministrator,
}));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: { admin: { createUser: mocks.createUser, deleteUser: mocks.deleteUser } },
  }),
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(path);
  },
}));
import { createAccount } from "./create-account";

function form(type = "regular") {
  const data = new FormData();
  data.set("name", "Example");
  data.set("email", "test@example.com");
  data.set("password", "password123");
  data.set("type", type);
  return data;
}
describe("administrator account creation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-secret";
    mocks.requireAdministrator.mockResolvedValue({ supabase: { rpc: mocks.rpc } });
    mocks.createUser.mockResolvedValue({
      data: { user: { id: "user-id" } },
      error: null,
    });
    mocks.deleteUser.mockResolvedValue({ error: null });
    mocks.rpc.mockResolvedValue({ error: null });
  });
  it("checks administrator authorization before creating users", async () => {
    mocks.requireAdministrator.mockRejectedValue(new Error("unauthorized"));
    await expect(createAccount("en", form())).rejects.toThrow("unauthorized");
    expect(mocks.createUser).not.toHaveBeenCalled();
  });
  it("creates a regular account without business access", async () => {
    await expect(createAccount("en", form())).rejects.toThrow("accountResult=created");
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("grants business access and removes the user if the grant fails", async () => {
    mocks.rpc.mockResolvedValue({ error: { message: "failed" } });
    await expect(createAccount("fa", form("business"))).rejects.toThrow(
      "accountResult=failed",
    );
    expect(mocks.rpc).toHaveBeenCalledWith("grant_new_business_account", {
      p_user_id: "user-id",
    });
    expect(mocks.deleteUser).toHaveBeenCalledWith("user-id");
  });
  it("reports a partial account when cleanup fails", async () => {
    mocks.rpc.mockResolvedValue({ error: {} });
    mocks.deleteUser.mockResolvedValue({ error: {} });
    await expect(createAccount("ps", form("business"))).rejects.toThrow(
      "accountResult=partial",
    );
  });
});
