"use client";

import { useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowUpRight, Compass, MapPin, MountainSnow } from "lucide-react";

type HeroJourneyArtifactProps = {
  actionLabel: string;
  alt: string;
  eyebrow: string;
  href: string;
  image: StaticImageData;
  title: string;
};

const RESTING_STYLES = {
  rotateX: "0deg",
  rotateY: "0deg",
  shiftX: "0px",
  shiftY: "0px",
};

export function HeroJourneyArtifact({
  actionLabel,
  alt,
  eyebrow,
  href,
  image,
  title,
}: HeroJourneyArtifactProps) {
  const artifactRef = useRef<HTMLAnchorElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  function applyStyles(styles: typeof RESTING_STYLES) {
    const artifact = artifactRef.current;

    if (!artifact) return;

    artifact.style.setProperty("--hero-rotate-x", styles.rotateX);
    artifact.style.setProperty("--hero-rotate-y", styles.rotateY);
    artifact.style.setProperty("--hero-shift-x", styles.shiftX);
    artifact.style.setProperty("--hero-shift-y", styles.shiftY);
  }

  function resetPosition() {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    applyStyles(RESTING_STYLES);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLAnchorElement>) {
    if (
      event.pointerType === "touch" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const artifact = artifactRef.current;

    if (!artifact) return;

    const bounds = artifact.getBoundingClientRect();
    const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
    const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;

    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    animationFrameRef.current = requestAnimationFrame(() => {
      applyStyles({
        rotateX: `${(-vertical * 7).toFixed(2)}deg`,
        rotateY: `${(horizontal * 9).toFixed(2)}deg`,
        shiftX: `${(-horizontal * 9).toFixed(2)}px`,
        shiftY: `${(-vertical * 7).toFixed(2)}px`,
      });
    });
  }

  return (
    <div className="hero-artifact-stage">
      <div aria-hidden="true" className="hero-orbit hero-orbit-outer" />
      <div aria-hidden="true" className="hero-orbit hero-orbit-inner" />

      <Link
        className="hero-artifact group"
        href={href}
        onBlur={resetPosition}
        onFocus={() =>
          applyStyles({
            rotateX: "-2deg",
            rotateY: "3deg",
            shiftX: "-3px",
            shiftY: "2px",
          })
        }
        onPointerLeave={resetPosition}
        onPointerMove={handlePointerMove}
        ref={artifactRef}
      >
        <div className="hero-artifact-portal">
          <Image
            alt={alt}
            className="hero-artifact-image object-cover"
            fill
            placeholder="blur"
            preload
            sizes="(max-width: 1023px) calc(100vw - 3rem), 42vw"
            src={image}
          />
          <div aria-hidden="true" className="hero-artifact-route">
            <svg fill="none" viewBox="0 0 360 460">
              <path d="M68 363c40-51 43-119 102-149 50-26 89-30 124-105" pathLength="1" />
              <circle cx="68" cy="363" r="7" />
              <circle cx="294" cy="109" r="7" />
            </svg>
          </div>
          <span aria-hidden="true" className="hero-artifact-pin">
            <MapPin className="size-5" strokeWidth={2.25} />
          </span>
        </div>

        <span aria-hidden="true" className="hero-artifact-compass">
          <Compass className="size-6" strokeWidth={1.75} />
        </span>

        <span className="hero-artifact-card">
          <span aria-hidden="true" className="hero-artifact-icon">
            <MountainSnow className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="text-muted-foreground block text-xs font-semibold tracking-[0.12em] uppercase">
              {eyebrow}
            </span>
            <span className="mt-1 block text-base font-semibold sm:text-lg">{title}</span>
            <span className="text-primary mt-2 inline-flex items-center gap-1 text-sm font-semibold">
              {actionLabel}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </span>
          </span>
        </span>
      </Link>
    </div>
  );
}
