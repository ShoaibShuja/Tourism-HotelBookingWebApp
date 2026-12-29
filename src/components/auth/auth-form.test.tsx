import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthForm } from "./auth-form";

const labels = {
  email: "Email",
  password: "Password",
  showPassword: "Show password",
  hidePassword: "Hide password",
  submit: "Sign in",
  phone: "Phone",
  phoneSubmit: "Send",
  otp: "Code",
  verify: "Verify",
  reset: "Reset password",
  resetSent: "Sent",
  error: "Error",
};

describe("sign-in password visibility", () => {
  it("reveals and hides the existing password using the keyboard", async () => {
    const user = userEvent.setup();
    render(<AuthForm labels={labels} locale="en" mode="sign-in" />);
    const password = screen.getByLabelText("Password");
    await user.type(password, "example-password");
    expect(password).toHaveAttribute("type", "password");
    await user.tab();
    expect(screen.getByRole("button", { name: "Show password" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(password).toHaveAttribute("type", "text");
    expect(password).toHaveValue("example-password");
    await user.keyboard("[Space]");
    expect(password).toHaveAttribute("type", "password");
    expect(password).toHaveValue("example-password");
  });
});
