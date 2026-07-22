import { beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/layout/site-header";

const { getUserMock } = vi.hoisted(() => ({ getUserMock: vi.fn() }));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(async () => (key: string) => key),
}));
vi.mock("@/lib/supabase/config", () => ({ isSupabaseConfigured: () => true }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({ auth: { getUser: getUserMock } })),
}));

describe("SiteHeader", () => {
  beforeEach(() => getUserMock.mockReset());

  it("passes authenticated state from the validated Supabase user", async () => {
    getUserMock.mockResolvedValue({ data: { user: { id: "user-id" } }, error: null });

    const header = await SiteHeader({ locale: "en" });

    expect(header.props.authenticated).toBe(true);
  });

  it("falls back to anonymous navigation when session validation fails", async () => {
    getUserMock.mockResolvedValue({
      data: { user: null },
      error: new Error("session unavailable"),
    });

    const header = await SiteHeader({ locale: "en" });

    expect(header.props.authenticated).toBe(false);
  });
});
