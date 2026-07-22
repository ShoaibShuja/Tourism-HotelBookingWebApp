"use client";

import Image from "next/image";
import { useState } from "react";
import { VisualMedia } from "@/components/ui/visual-media";

export function ResilientImage({
  src,
  alt,
  sizes,
  className = "object-cover",
  fallbackTone = "green",
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  className?: string;
  fallbackTone?: "green" | "stone" | "sky";
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <VisualMedia
        alt=""
        className="absolute inset-0 size-full"
        decorative
        tone={fallbackTone}
      />
    );
  }

  return (
    <Image
      alt={alt}
      className={className}
      fill
      onError={() => setFailed(true)}
      sizes={sizes}
      src={src}
    />
  );
}
