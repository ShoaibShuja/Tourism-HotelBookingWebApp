"use client";

import dynamic from "next/dynamic";
import { ExternalLink, MapPin } from "lucide-react";
import { useState } from "react";
import { hasValidCoordinates, openStreetMapUrl } from "@/lib/map/config";

const InteractiveMap = dynamic(() => import("@/components/discovery/interactive-map"), {
  loading: () => null,
  ssr: false,
});

export type MapLabels = {
  load: string;
  loading: string;
  failed: string;
  retry: string;
  reset: string;
  external: string;
  zoomIn: string;
  zoomOut: string;
  fullscreen: string;
  exitFullscreen: string;
  marker: string;
  cooperativeGesture: string;
};

type MapEmbedProps = {
  latitude: number | null;
  longitude: number | null;
  title: string;
  unavailableLabel: string;
  labels: MapLabels;
  locale: "en" | "fa" | "ps";
  mode?: "display" | "picker";
  onCoordinatesChange?: (latitude: number, longitude: number) => void;
};

export function MapEmbed({
  latitude,
  longitude,
  title,
  unavailableLabel,
  labels,
  locale,
  mode = "display",
  onCoordinatesChange,
}: MapEmbedProps) {
  const [isActive, setIsActive] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const hasCoordinates = hasValidCoordinates(latitude, longitude);

  if (mode === "display" && !hasCoordinates) {
    return (
      <div className="bg-surface text-muted-foreground grid h-56 place-items-center rounded-md border px-5 text-center text-sm">
        {unavailableLabel}
      </div>
    );
  }

  const externalHref = hasCoordinates
    ? openStreetMapUrl(latitude as number, longitude as number)
    : null;

  if (!isActive || hasFailed) {
    return (
      <div
        className="map-placeholder bg-surface relative grid min-h-56 place-items-center overflow-hidden rounded-md border px-5 py-8 text-center"
        data-testid="map-placeholder"
      >
        <div className="relative z-10 max-w-sm">
          <MapPin aria-hidden="true" className="text-primary mx-auto size-7" />
          <p className="mt-3 font-medium">{hasFailed ? labels.failed : title}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 rounded-md px-4 font-semibold"
              onClick={() => {
                setHasFailed(false);
                setIsActive(true);
                setRetryKey((key) => key + 1);
              }}
              type="button"
            >
              {hasFailed ? labels.retry : labels.load}
            </button>
            {externalHref ? (
              <a
                className="bg-background text-foreground inline-flex min-h-11 items-center gap-2 rounded-md border px-4 font-semibold"
                href={externalHref}
                rel="noreferrer"
                target="_blank"
              >
                {labels.external}
                <ExternalLink aria-hidden="true" className="size-4" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <InteractiveMap
      key={retryKey}
      labels={labels}
      latitude={latitude}
      locale={locale}
      longitude={longitude}
      mode={mode}
      onCoordinatesChange={onCoordinatesChange}
      onError={() => setHasFailed(true)}
      title={title}
    />
  );
}
