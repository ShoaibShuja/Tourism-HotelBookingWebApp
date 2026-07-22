export function VisualMedia({
  alt,
  tone = "green",
  className = "",
  decorative = false,
}: {
  alt: string;
  tone?: "green" | "stone" | "sky";
  className?: string;
  decorative?: boolean;
}) {
  return (
    <div
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : alt}
      className={`sample-scene relative overflow-hidden ${className}`}
      data-tone={tone}
      role={decorative ? undefined : "img"}
    >
      <div className="absolute inset-x-[16%] bottom-0 h-[48%] rounded-t-[45%] border-x border-t border-white/55 bg-white/20" />
      <div className="bg-primary/25 absolute inset-x-[31%] bottom-[18%] h-[35%] rounded-t-full border-x border-t border-white/55" />
    </div>
  );
}
