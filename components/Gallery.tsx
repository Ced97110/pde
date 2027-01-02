import Image from "next/image";
import type { Locale } from "@/content/dictionaries";
import { photoAlt } from "@/content/photoAlts";

interface GalleryProps {
  images: string[];
  locale: Locale;
  labels: { close: string; previous: string; next: string };
  // The apartment shown, when the group shows one.
  altPrefix?: string;
  // Place of the first image among all the photographs of the page, which the viewer walks through.
  offset?: number;
  total?: number;
}

export function Gallery({ images, locale, labels, altPrefix, offset = 0, total = images.length }: GalleryProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {images.map((src, index) => {
        const place = offset + index;
        const anchorId = `photo-${place}`;
        const described = photoAlt(src)[locale];
        const alt = altPrefix ? `${altPrefix} — ${described}` : described;

        return (
          <div key={src}>
            <a href={`#${anchorId}`} className="relative block aspect-[3/2] overflow-hidden">
              <Image
                src={src}
                alt={alt}
                fill
                className="object-cover transition duration-300 hover:scale-[1.03]"
                sizes="(min-width: 768px) 25vw, 50vw"
              />
            </a>

            <div id={anchorId} className="lightbox">
              <a href="#gallery" className="lightbox-close" aria-label={labels.close}>
                ×
              </a>
              <div className="absolute inset-x-2 inset-y-10 sm:inset-x-20 sm:inset-y-6">
                <Image src={src} alt={alt} fill className="object-contain" sizes="95vw" loading="lazy" />
              </div>
              {place > 0 && (
                <a href={`#photo-${place - 1}`} className="lightbox-step lightbox-previous" aria-label={labels.previous}>
                  ‹
                </a>
              )}
              {place < total - 1 && (
                <a href={`#photo-${place + 1}`} className="lightbox-step lightbox-next" aria-label={labels.next}>
                  ›
                </a>
              )}
              <p className="lightbox-count">
                {place + 1} / {total}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
