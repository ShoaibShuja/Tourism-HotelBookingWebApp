import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VisualMedia } from "@/components/ui/visual-media";

describe("VisualMedia", () => {
  it("exposes its localized alternative text to assistive technology", () => {
    render(<VisualMedia alt="Herat Garden House courtyard" tone="green" />);

    expect(
      screen.getByRole("img", { name: "Herat Garden House courtyard" }),
    ).toBeInTheDocument();
  });
});
