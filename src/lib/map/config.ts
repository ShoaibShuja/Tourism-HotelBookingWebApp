export const DEFAULT_MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

export const mapStyleUrl = process.env.NEXT_PUBLIC_MAP_STYLE_URL ?? DEFAULT_MAP_STYLE_URL;

export const AFGHANISTAN_CENTER = {
  latitude: 33.9391,
  longitude: 67.71,
} as const;

export function hasValidCoordinates(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
) {
  return (
    typeof latitude === "number" &&
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    typeof longitude === "number" &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  );
}

export function openStreetMapUrl(latitude: number, longitude: number) {
  const zoom = 15;
  const query = new URLSearchParams({
    mlat: String(latitude),
    mlon: String(longitude),
  });
  return `https://www.openstreetmap.org/?${query.toString()}#map=${zoom}/${latitude}/${longitude}`;
}
