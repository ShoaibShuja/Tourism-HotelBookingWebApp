"use client";

import { RotateCcw } from "lucide-react";
import maplibregl, { type Map as MapLibreMap, type Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import type { MapLabels } from "@/components/discovery/map-embed";
import { AFGHANISTAN_CENTER, hasValidCoordinates, mapStyleUrl } from "@/lib/map/config";

type InteractiveMapProps = {
  latitude: number | null;
  longitude: number | null;
  title: string;
  labels: MapLabels;
  locale: "en" | "fa" | "ps";
  mode: "display" | "picker";
  onCoordinatesChange?: (latitude: number, longitude: number) => void;
  onError: () => void;
};

function markerElement(label: string) {
  const marker = document.createElement("div");
  marker.className = "listing-map-marker";
  marker.setAttribute("aria-label", label);
  marker.setAttribute("role", "img");
  return marker;
}

export default function InteractiveMap({
  latitude,
  longitude,
  title,
  labels,
  locale,
  mode,
  onCoordinatesChange,
  onError,
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const onCoordinatesChangeRef = useRef(onCoordinatesChange);
  const onErrorRef = useRef(onError);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    onCoordinatesChangeRef.current = onCoordinatesChange;
  }, [onCoordinatesChange]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    if (!containerRef.current) return;

    if (locale !== "en" && maplibregl.getRTLTextPluginStatus() === "unavailable") {
      void maplibregl
        .setRTLTextPlugin("/vendor/mapbox-gl-rtl-text.js", true)
        .catch(() => undefined);
    }

    const hasCoordinates = hasValidCoordinates(latitude, longitude);
    const initialLatitude = hasCoordinates
      ? (latitude as number)
      : AFGHANISTAN_CENTER.latitude;
    const initialLongitude = hasCoordinates
      ? (longitude as number)
      : AFGHANISTAN_CENTER.longitude;
    let loaded = false;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: mapStyleUrl,
      center: [initialLongitude, initialLatitude],
      zoom: hasCoordinates ? 14 : 5,
      cooperativeGestures: true,
      dragRotate: false,
      pitchWithRotate: false,
      maxPitch: 0,
      locale: {
        "NavigationControl.ZoomIn": labels.zoomIn,
        "NavigationControl.ZoomOut": labels.zoomOut,
        "FullscreenControl.Enter": labels.fullscreen,
        "FullscreenControl.Exit": labels.exitFullscreen,
        "CooperativeGesturesHandler.WindowsHelpText": labels.cooperativeGesture,
        "CooperativeGesturesHandler.MacHelpText": labels.cooperativeGesture,
        "CooperativeGesturesHandler.MobileHelpText": labels.cooperativeGesture,
      },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new maplibregl.FullscreenControl(), "top-right");

    const marker = new maplibregl.Marker({
      element: markerElement(labels.marker),
      draggable: mode === "picker",
    });
    markerRef.current = marker;
    if (hasCoordinates) marker.setLngLat([initialLongitude, initialLatitude]).addTo(map);

    if (mode === "picker") {
      map.on("click", (event) => {
        const nextLatitude = Number(event.lngLat.lat.toFixed(6));
        const nextLongitude = Number(event.lngLat.lng.toFixed(6));
        marker.setLngLat([nextLongitude, nextLatitude]).addTo(map);
        onCoordinatesChangeRef.current?.(nextLatitude, nextLongitude);
      });
      marker.on("dragend", () => {
        const point = marker.getLngLat();
        onCoordinatesChangeRef.current?.(
          Number(point.lat.toFixed(6)),
          Number(point.lng.toFixed(6)),
        );
      });
    }

    map.once("load", () => {
      loaded = true;
      setIsReady(true);
    });
    map.on("error", () => {
      if (!loaded) onErrorRef.current();
    });
    const failureTimeout = window.setTimeout(() => {
      if (!loaded) onErrorRef.current();
    }, 15_000);

    return () => {
      window.clearTimeout(failureTimeout);
      marker.remove();
      map.remove();
      markerRef.current = null;
      mapRef.current = null;
    };
    // Map initialization is intentionally isolated from coordinate prop updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, mode]);

  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    if (!hasValidCoordinates(latitude, longitude)) {
      if (mode === "picker") {
        marker.remove();
        if (isReady)
          map.easeTo({
            center: [AFGHANISTAN_CENTER.longitude, AFGHANISTAN_CENTER.latitude],
            zoom: 5,
          });
      }
      return;
    }
    const center: [number, number] = [longitude as number, latitude as number];
    marker.setLngLat(center).addTo(map);
    if (mode === "picker" && isReady)
      map.easeTo({ center, zoom: Math.max(map.getZoom(), 12) });
  }, [isReady, latitude, longitude, mode]);

  const reset = () => {
    const map = mapRef.current;
    if (!map) return;
    const hasCoordinates = hasValidCoordinates(latitude, longitude);
    map.easeTo({
      center: hasCoordinates
        ? [longitude as number, latitude as number]
        : [AFGHANISTAN_CENTER.longitude, AFGHANISTAN_CENTER.latitude],
      zoom: hasCoordinates ? 14 : 5,
    });
  };

  return (
    <div className="relative min-h-56 overflow-hidden rounded-md border">
      {!isReady ? (
        <div
          className="bg-surface text-muted-foreground absolute inset-0 z-10 grid place-items-center text-sm"
          role="status"
        >
          {labels.loading}
        </div>
      ) : null}
      <div
        aria-label={title}
        className="h-72 w-full sm:h-80"
        ref={containerRef}
        role="application"
      />
      <button
        className="bg-background text-foreground absolute start-2 bottom-8 z-10 inline-flex min-h-10 items-center gap-2 rounded-md border px-3 text-sm font-semibold"
        onClick={reset}
        type="button"
      >
        <RotateCcw aria-hidden="true" className="size-4" />
        {labels.reset}
      </button>
    </div>
  );
}
