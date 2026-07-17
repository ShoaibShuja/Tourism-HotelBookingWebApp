import Image from "next/image";
import type { CatalogImage } from "@/lib/catalog/types";
import { VisualMedia } from "@/components/ui/visual-media";

export function CatalogGallery({
  images,
  title,
}: {
  images: CatalogImage[];
  title: string;
}) {
  if (!images.length)
    return <VisualMedia alt={title} className="aspect-[16/9] rounded-lg" />;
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
