import { beforeEach, describe, expect, it, vi } from "vitest";
import { signOutFromNavigation } from "@/app/actions/auth";

const { createClientMock, redirectMock, supabaseSignOutMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  redirectMock: vi.fn(),
  supabaseSignOutMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: createClientMock }));

describe("navigation sign-out action", () => {
  beforeEach(() => {
    redirectMock.mockReset();
    supabaseSignOutMock.mockReset();
    createClientMock.mockReset();
    createClientMock.mockResolvedValue({ auth: { signOut: supabaseSignOutMock } });
  });

  it("clears the Supabase session and redirects to the localized home", async () => {
    supabaseSignOutMock.mockResolvedValue({ error: null });
    redirectMock.mockImplementation((path: string) => {
      throw new Error(`REDIRECT:${path}`);
    });

    await expect(signOutFromNavigation("fa", { error: null })).rejects.toThrow(
      "REDIRECT:/fa",
    );
    expect(supabaseSignOutMock).toHaveBeenCalledOnce();
  });

  it("returns a safe failure without redirecting when Supabase fails", async () => {
    supabaseSignOutMock.mockResolvedValue({ error: new Error("provider failure") });

    await expect(signOutFromNavigation("en", { error: null })).resolves.toEqual({
      error: "sign_out_failed",
    });
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("rejects an invalid locale before touching the session", async () => {
    await expect(signOutFromNavigation("invalid", { error: null })).resolves.toEqual({
      error: "sign_out_failed",
    });
    expect(createClientMock).not.toHaveBeenCalled();
  });
});
