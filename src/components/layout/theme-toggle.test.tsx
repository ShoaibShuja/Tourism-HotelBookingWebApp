import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeToggle } from "./theme-toggle";
import { THEME_STORAGE_KEY } from "@/lib/theme/config";

const labels = {
  dark: "Use dark mode",
  light: "Use light mode",
  toggle: "Change color theme",
};

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset.theme = "light";
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn().mockReturnValue({
        addEventListener: vi.fn(),
        matches: false,
        removeEventListener: vi.fn(),
      }),
    });
  });

  it("applies and remembers a user's dark preference", async () => {
    render(<ThemeToggle labels={labels} />);

    const toggle = await screen.findByRole("button", { name: labels.dark });
    fireEvent.click(toggle);

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    await waitFor(() => expect(toggle).toHaveAccessibleName(labels.light));
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });
});
