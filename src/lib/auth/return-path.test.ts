import { describe, expect, it } from "vitest";
import { safeReturnPath } from "@/lib/auth/return-path";

describe("safeReturnPath", () => {
  const fallback = "/fa/account";
  it("preserves local stay selection and the booking anchor", () => {
    const next =
      "/fa/hotels/herat?checkIn=2027-01-10&checkOut=2027-01-11&guestCount=2#stay";
    expect(safeReturnPath(next, fallback, "fa")).toBe(next);
  });

  it.each(["//example.test", "/\\example.test", "/fa/../../en/account", ["ignored"]])(
    "uses the fallback for invalid return paths (%s)",
    (value) => expect(safeReturnPath(value, fallback, "fa")).toBe(fallback),
  );
});
