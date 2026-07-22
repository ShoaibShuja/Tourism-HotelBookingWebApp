import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Brand } from "@/components/layout/brand";

describe("Brand", () => {
  it("links the localized logo lockup to the home page", () => {
    const { container } = render(
      <Brand
        label="Khawas Tourism and Hotel Booking"
        locale="en"
        name="Khawas"
        showTagline
        tagline="Tourism and Hotel Booking"
      />,
    );

    expect(
      screen.getByRole("link", { name: "Khawas Tourism and Hotel Booking" }),
    ).toHaveAttribute("href", "/en");
    expect(screen.getByText("Khawas")).toBeInTheDocument();
    expect(screen.getByText("Tourism and Hotel Booking")).toBeInTheDocument();
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      expect.stringContaining("khawas-mark.png"),
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
