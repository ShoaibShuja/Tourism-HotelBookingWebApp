import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import messages from "../../../messages/en.json";
import { ListingForm } from "@/components/admin/listing-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/app/actions/admin", () => ({
  saveListing: vi.fn(),
}));

vi.mock("@/components/discovery/map-embed", () => ({
  MapEmbed: ({
    onCoordinatesChange,
  }: {
    onCoordinatesChange: (latitude: number, longitude: number) => void;
  }) => (
    <button onClick={() => onCoordinatesChange(34.5553, 69.2075)} type="button">
      Pick Kabul
    </button>
  ),
}));

function renderForm() {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ListingForm
        initial={{ latitude: 34.1, longitude: 68.9 }}
        kind="attraction"
        locale="en"
        references={{
          amenities: [],
          cities: [{ id: 1, name: "Kabul" }],
          provinces: [{ id: 1, name: "Kabul" }],
        }}
      />
    </NextIntlClientProvider>,
  );
}

describe("ListingForm coordinate picker", () => {
  it("synchronizes map selections, clear, and reset with coordinate inputs", async () => {
    const user = userEvent.setup();
    renderForm();
    const latitude = screen.getByLabelText("Latitude");
    const longitude = screen.getByLabelText("Longitude");

    await user.click(screen.getByRole("button", { name: "Pick Kabul" }));
    expect(latitude).toHaveValue(34.5553);
    expect(longitude).toHaveValue(69.2075);

    await user.click(screen.getByRole("button", { name: "Clear location" }));
    expect(latitude).toHaveValue(null);
    expect(longitude).toHaveValue(null);

    await user.click(screen.getByRole("button", { name: "Reset location" }));
    expect(latitude).toHaveValue(34.1);
    expect(longitude).toHaveValue(68.9);
  });
});
