export function MapEmbed({
  latitude,
  longitude,
  title,
  unavailableLabel,
}: {
  latitude: number | null;
  longitude: number | null;
  title: string;
  unavailableLabel: string;
}) {
  if (latitude === null || longitude === null) {
    return (
      <div className="bg-surface text-muted-foreground grid h-56 place-items-center rounded-md border px-5 text-center text-sm">
        {unavailableLabel}
      </div>
    );
  }

  const delta = 0.015;
  const bbox = [
    longitude - delta,
    latitude - delta,
    longitude + delta,
    latitude + delta,
  ].join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${latitude},${longitude}`;
  return (
    <iframe
      className="h-56 w-full rounded-md border"
      loading="lazy"
      referrerPolicy="no-referrer"
      src={src}
      title={title}
    />
  );
}
