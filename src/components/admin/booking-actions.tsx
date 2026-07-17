"use client";
import { useState } from "react";
import { transitionBooking } from "@/app/actions/admin";
export function BookingActions({
  id,
  locale,
  status,
}: {
  id: string;
  locale: "en" | "fa" | "ps";
  status: "pending" | "confirmed" | "rejected" | "completed";
}) {
  const [message, setMessage] = useState("");
  async function run(action: "confirm" | "reject" | "complete") {
    const reason =
      action === "reject" ? (window.prompt("Reason (optional)") ?? undefined) : undefined;
    if (!window.confirm(`Are you sure you want to ${action} this booking?`)) return;
    const result = await transitionBooking({ bookingId: id, action, reason }, locale);
    setMessage(
      result.ok
        ? "Booking updated."
        : result.code === "conflict"
          ? "Dates conflict with another confirmed stay or availability block."
          : "This action could not be completed.",
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      <>
        {status === "pending" ? (
          <>
            <button
              className="bg-primary text-primary-foreground rounded-md px-3 py-2 text-sm font-semibold"
              onClick={() => run("confirm")}
            >
              Confirm
            </button>
            <button
              className="text-destructive rounded-md border px-3 py-2 text-sm font-semibold"
              onClick={() => run("reject")}
            >
              Reject
            </button>
          </>
        ) : null}
        {status === "confirmed" ? (
          <button
            className="bg-primary text-primary-foreground rounded-md px-3 py-2 text-sm font-semibold"
            onClick={() => run("complete")}
          >
            Mark completed
          </button>
        ) : null}
      </>
      {message ? (
        <p aria-live="polite" className="text-muted-foreground w-full text-sm">
          {message}
        </p>
      ) : null}
    </div>
  );
}
