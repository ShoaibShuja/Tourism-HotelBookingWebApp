import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BookingCard } from "@/components/account/booking-card";

const labels = {
  hotelUnavailable: "Hotel details are unavailable",
  checkIn: "Check-in",
  checkOut: "Check-out",
  guests: "Guests",
  viewDetails: "View booking details",
  rejectionReason: "Reason",
};
const statusLabels = {
  pending: "Pending",
  confirmed: "Confirmed",
  rejected: "Rejected",
  completed: "Completed",
};

describe("BookingCard", () => {
  it("shows the hotel cover, booking status, and receipt link", () => {
    render(
      <BookingCard
        booking={{
          id: "booking-1",
          check_in: "2026-08-10",
          check_out: "2026-08-12",
          guest_count: 2,
          status: "confirmed",
          rejection_reason: null,
          created_at: "2026-07-22T08:00:00Z",
          hotel: {
            slug: "garden-stay",
            title: "Garden Stay",
            city: "Kabul",
            image: { alt: "Garden Stay courtyard", url: "/garden.webp" },
          },
        }}
        labels={labels}
        locale="en"
        statusLabels={statusLabels}
      />,
    );

    expect(screen.getByRole("img", { name: "Garden Stay courtyard" })).toBeVisible();
    expect(screen.getByText("Confirmed")).toBeVisible();
    expect(screen.getByRole("link", { name: "View booking details" })).toHaveAttribute(
      "href",
      "/en/account/bookings/booking-1",
    );
  });
});
