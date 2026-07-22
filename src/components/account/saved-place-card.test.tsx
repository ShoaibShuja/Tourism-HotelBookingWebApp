import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SavedPlaceCard } from "@/components/account/saved-place-card";

const labels = {
  hotel: "Hotel",
  attraction: "Destination",
  unavailable: "Place details are unavailable",
  view: "View place",
};

describe("SavedPlaceCard", () => {
  it("links a localized saved destination with its cover image", () => {
    render(
      <SavedPlaceCard
        labels={labels}
        locale="en"
        place={{
          id: "destination-1",
          kind: "attraction",
          slug: "bamyan-valley",
          title: "Bamyan Valley",
          image: { alt: "Bamyan Valley cliffs", url: "/bamyan.webp" },
        }}
      />,
    );

    expect(screen.getByRole("img", { name: "Bamyan Valley cliffs" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Bamyan Valley" })).toHaveAttribute(
      "href",
      "/en/attractions/bamyan-valley",
    );
    expect(screen.getByText("Destination")).toBeVisible();
  });
});
