import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BookingStatusBadge } from "@/components/booking/booking-status";

const labels = {
  pending: "Pending",
  confirmed: "Confirmed",
  rejected: "Rejected",
  completed: "Completed",
};

describe("booking status badge", () => {
  it.each(Object.entries(labels))("renders the %s dashboard status", (status, label) => {
    render(<BookingStatusBadge labels={labels} status={status as keyof typeof labels} />);
    expect(screen.getByText(label)).toBeVisible();
  });
});
