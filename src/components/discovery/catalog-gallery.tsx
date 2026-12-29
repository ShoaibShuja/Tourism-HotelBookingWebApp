import Image from "next/image";
import type { CatalogImage } from "@/lib/catalog/types";
import { VisualMedia } from "@/components/ui/visual-media";

export function CatalogGallery({
  images,
  title,
  compact = false,
  moreLabel,
}: {
  images: CatalogImage[];
  title: string;
  compact?: boolean;
  moreLabel?: string;
}) {
  if (!images.length)
    return <VisualMedia alt={title} className="aspect-[16/9] rounded-lg" />;
  if (compact) {
    const [cover, ...rest] = images;
    return (
      <div>
        <div
          className={
            rest.length ? "grid gap-2 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" : "grid"
          }
        >
          <div className="bg-surface-muted relative aspect-[16/10] max-h-[28rem] overflow-hidden rounded-xl md:aspect-[16/8]">
            {cover.url ? (
              <Image
                alt={cover.alt}
                className="object-cover"
                fill
                preload
                sizes="(max-width: 768px) 100vw, 70vw"
                src={cover.url}
              />
            ) : (
              <VisualMedia alt={cover.alt} className="size-full" />
            )}
          </div>
          {rest.length ? (
            <div className="grid grid-cols-2 gap-2 md:min-h-0 md:grid-cols-1">
              {rest.slice(0, 2).map((image, index) => (
                <div
                  className="bg-surface-muted relative min-h-24 overflow-hidden rounded-lg"
                  key={index}
                >
                  {image.url ? (
                    <Image
                      alt={image.alt}
                      className="object-cover"
                      fill
                      sizes="(max-width: 768px) 50vw, 33vw"
                      src={image.url}
                    />
                  ) : (
                    <VisualMedia alt={image.alt} className="size-full" />
                  )}
                </div>
              ))}
            </div>
          ) : null}
        </div>
        {rest.length > 2 && moreLabel ? (
          <details className="mt-2">
            <summary className="min-h-11 w-fit cursor-pointer rounded-md border px-3 py-2 text-sm font-semibold">
              {moreLabel}
            </summary>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {rest.slice(2).map((image, index) => (
                <div
                  key={index}
                  className="bg-surface-muted relative aspect-[4/3] overflow-hidden rounded-lg"
                >
                  {image.url ? (
                    <Image
                      alt={image.alt}
                      className="object-cover"
                      fill
                      sizes="(max-width: 768px) 50vw, 33vw"
                      src={image.url}
                    />
                  ) : (
                    <VisualMedia alt={image.alt} className="size-full" />
                  )}
                </div>
              ))}
            </div>
          </details>
        ) : null}
      </div>
    );
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {images.slice(0, 4).map((image, index) =>
        image.url ? (
          <div
            className={
              index === 0
                ? "relative aspect-[16/10] overflow-hidden rounded-lg sm:col-span-2"
                : "relative aspect-[4/3] overflow-hidden rounded-lg"
            }
            key={`${image.alt}-${index}`}
          >
            <Image
              alt={image.alt}
              className="object-cover"
              fill
              priority={index === 0}
              sizes={
                index === 0
                  ? "(max-width: 768px) 100vw, 66vw"
                  : "(max-width: 768px) 100vw, 33vw"
              }
              src={image.url}
            />
          </div>
        ) : (
          <VisualMedia
            alt={image.alt}
            className={
              index === 0
                ? "aspect-[16/10] rounded-lg sm:col-span-2"
                : "aspect-[4/3] rounded-lg"
            }
            key={`${image.alt}-${index}`}
          />
        ),
      )}
    </div>
  );
}
