import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NavigationAuthAction } from "@/components/layout/navigation-auth-action";

const { signOutMock } = vi.hoisted(() => ({ signOutMock: vi.fn() }));

vi.mock("@/app/actions/auth", () => ({ signOutFromNavigation: signOutMock }));

const labels = {
  signIn: "Sign in",
  signOut: "Sign out",
  signingOut: "Signing out…",
  signOutFailed: "Sign out failed. Please try again.",
};

describe("NavigationAuthAction", () => {
  beforeEach(() => signOutMock.mockReset());

  it("links anonymous visitors to localized sign-in", () => {
    render(
      <NavigationAuthAction
        authenticated={false}
        labels={labels}
        locale="fa"
        variant="desktop"
      />,
    );

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/fa/auth/sign-in",
    );
    expect(screen.queryByRole("button", { name: "Sign out" })).not.toBeInTheDocument();
  });

  it("shows sign-out instead of sign-in for authenticated visitors", () => {
    render(
      <NavigationAuthAction
        authenticated
        labels={labels}
        locale="en"
        variant="desktop"
      />,
    );

    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument();
  });

  it("shows a localized failure when Supabase cannot sign out", async () => {
    const user = userEvent.setup();
    signOutMock.mockResolvedValue({ error: "sign_out_failed" });
    render(
      <NavigationAuthAction authenticated labels={labels} locale="ps" variant="mobile" />,
    );

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(labels.signOutFailed);
    expect(signOutMock).toHaveBeenCalledWith("ps", { error: null }, expect.any(FormData));
  });
});
