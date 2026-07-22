import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ResilientImage } from "@/components/ui/resilient-image";

describe("ResilientImage", () => {
  it("renders meaningful alternative text while the image is available", () => {
    render(
      <div className="relative">
        <ResilientImage
          alt="Courtyard at a Kabul hotel"
          sizes="100px"
          src="https://example.supabase.co/storage/v1/object/sign/hotel-images/cover.webp"
        />
      </div>,
    );

    expect(
      screen.getByRole("img", { name: "Courtyard at a Kabul hotel" }),
    ).toBeInTheDocument();
  });

  it("uses a decorative placeholder when the remote image fails", () => {
    const { container } = render(
      <div className="relative">
        <ResilientImage
          alt="Courtyard at a Kabul hotel"
          sizes="100px"
          src="https://example.supabase.co/storage/v1/object/sign/hotel-images/cover.webp"
        />
      </div>,
    );

    fireEvent.error(screen.getByRole("img"));

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.querySelector("[data-tone='green']")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
