import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroJourneyArtifact } from "./hero-journey-artifact";

describe("HeroJourneyArtifact", () => {
  it("exposes the destination action and meaningful image text", () => {
    render(
      <HeroJourneyArtifact
        actionLabel="Explore remarkable places"
        alt="A green valley beneath mountains"
        eyebrow="Journey window"
        href="/en/attractions"
        image={{
          blurDataURL: "data:image/webp;base64,AA==",
          height: 1000,
          src: "/hero.webp",
          width: 1600,
        }}
        title="Afghanistan's central highlands"
      />,
    );

    const link = screen.getByRole("link", {
      name: /explore remarkable places/i,
    });

    expect(link).toHaveAttribute("href", "/en/attractions");
    expect(screen.getByAltText("A green valley beneath mountains")).toBeVisible();

    fireEvent.focus(link);
    expect(link.style.getPropertyValue("--hero-rotate-y")).toBe("3deg");

    fireEvent.blur(link);
    expect(link.style.getPropertyValue("--hero-rotate-y")).toBe("0deg");
  });
});
