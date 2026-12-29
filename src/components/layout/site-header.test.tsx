import { beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/layout/site-header";

const { getUserMock, roleMock } = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  roleMock: vi.fn(),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(async () => (key: string) => key),
}));
vi.mock("@/lib/supabase/config", () => ({ isSupabaseConfigured: () => true }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: getUserMock },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: roleMock }) }) }),
  })),
}));

describe("SiteHeader", () => {
  beforeEach(() => {
    getUserMock.mockReset();
    roleMock.mockReset();
    roleMock.mockResolvedValue({ data: null, error: null });
  });

  it("passes authenticated state from the validated Supabase user", async () => {
    getUserMock.mockResolvedValue({ data: { user: { id: "user-id" } }, error: null });

    const header = await SiteHeader({ locale: "en" });

    expect(header.props.authenticated).toBe(true);
    expect(header.props.administrator).toBe(false);
  });

  it("recognizes administrator membership for a validated user", async () => {
    getUserMock.mockResolvedValue({ data: { user: { id: "user-id" } }, error: null });
    roleMock.mockResolvedValue({ data: { user_id: "user-id" }, error: null });
    const header = await SiteHeader({ locale: "en" });
    expect(header.props.administrator).toBe(true);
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
