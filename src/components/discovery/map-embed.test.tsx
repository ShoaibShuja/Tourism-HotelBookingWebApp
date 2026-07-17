import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MapEmbed, type MapLabels } from "@/components/discovery/map-embed";

vi.mock("next/dynamic", () => ({
  default: () =>
    function MockInteractiveMap({
      onError,
    }: {
      onError: ComponentProps<"button">["onClick"];
    }) {
      return (
        <button data-testid="interactive-map" onClick={onError} type="button">
          Simulate map failure
        </button>
      );
    },
}));

const labels: MapLabels = {
  load: "Load interactive map",
  loading: "Loading the map",
  failed: "The map could not be loaded",
  retry: "Try again",
  reset: "Reset map view",
  external: "Open in OpenStreetMap",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fullscreen: "Enter fullscreen",
  exitFullscreen: "Exit fullscreen",
  marker: "Listing location",
  cooperativeGesture: "Use two fingers",
};

const defaults = {
  labels,
  latitude: 34.5553,
  longitude: 69.2075,
  locale: "en" as const,
  title: "Kabul listing map",
  unavailableLabel: "Verified coordinates are unavailable.",
};

describe("MapEmbed", () => {
  beforeEach(() => vi.clearAllMocks());

  it("does not load the interactive client before activation", () => {
    render(<MapEmbed {...defaults} />);
    expect(screen.getByTestId("map-placeholder")).toBeInTheDocument();
    expect(screen.queryByTestId("interactive-map")).not.toBeInTheDocument();
  });

  it("shows the unavailable state for missing or partial display coordinates", () => {
    const { rerender } = render(
      <MapEmbed {...defaults} latitude={null} longitude={null} />,
    );
    expect(screen.getByText(defaults.unavailableLabel)).toBeInTheDocument();
    rerender(<MapEmbed {...defaults} latitude={null} />);
    expect(screen.getByText(defaults.unavailableLabel)).toBeInTheDocument();
  });

  it("loads on demand and retains a correctly scoped external link", async () => {
    const user = userEvent.setup();
    render(<MapEmbed {...defaults} />);
    expect(screen.getByRole("link", { name: /Open in OpenStreetMap/ })).toHaveAttribute(
      "href",
      "https://www.openstreetmap.org/?mlat=34.5553&mlon=69.2075#map=15/34.5553/69.2075",
    );
    await user.click(screen.getByRole("button", { name: labels.load }));
    expect(screen.getByTestId("interactive-map")).toBeInTheDocument();
  });

  it("recovers from a map initialization failure", async () => {
    const user = userEvent.setup();
    render(<MapEmbed {...defaults} />);
    await user.click(screen.getByRole("button", { name: labels.load }));
    fireEvent.click(screen.getByTestId("interactive-map"));
    expect(screen.getByText(labels.failed)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: labels.retry }));
    expect(screen.getByTestId("interactive-map")).toBeInTheDocument();
  });

  it("allows an empty picker to activate without an external link", async () => {
    const user = userEvent.setup();
    render(<MapEmbed {...defaults} latitude={null} longitude={null} mode="picker" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: labels.load }));
    expect(screen.getByTestId("interactive-map")).toBeInTheDocument();
  });
});
