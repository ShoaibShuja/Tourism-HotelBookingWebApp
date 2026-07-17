"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { VisualMedia } from "@/components/ui/visual-media";

export function Gallery({
  title,
  tone,
  labels,
}: {
  title: string;
  tone: "green" | "stone" | "sky";
  labels: { previous: string; next: string };
}) {
  const [active, setActive] = useState(0);
  const tones = [tone, "stone", "sky"] as const;
  const move = (delta: number) =>
    setActive((value) => (value + delta + tones.length) % tones.length);
  return (
    <section aria-label={title} className="relative">
      <VisualMedia
        alt={`${title} ${active + 1}`}
        className="aspect-[16/10] rounded-lg"
        tone={tones[active]}
      />
      <div className="absolute inset-x-3 bottom-3 flex justify-between">
        <button
          aria-label={labels.previous}
          className="bg-surface text-foreground grid size-11 place-items-center rounded-full shadow-sm"
          onClick={() => move(-1)}
          type="button"
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          aria-label={labels.next}
          className="bg-surface text-foreground grid size-11 place-items-center rounded-full shadow-sm"
          onClick={() => move(1)}
          type="button"
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {tones.map((item, index) => (
          <button
            aria-label={`${title} ${index + 1}`}
            aria-pressed={active === index}
            className={`overflow-hidden rounded-md ${active === index ? "ring-ring ring-2 ring-offset-2" : ""}`}
            key={`${item}-${index}`}
            onClick={() => setActive(index)}
            type="button"
          >
            <VisualMedia alt="" className="aspect-[3/2]" tone={item} />
          </button>
        ))}
      </div>
    </section>
  );
}
