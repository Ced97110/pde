import { getImageProps } from "next/image";

interface SunriseProps {
  title: string;
  alt: string;
}

// The sky is free on wide screens and carries the title. On narrow ones the palms fill it,
// so an upright photo is used instead and the title goes below.
export function Sunrise({ title, alt }: SunriseProps) {
  const wide = getImageProps({ src: "/images/aube/paysage.jpg", alt, width: 1600, height: 1200, sizes: "max(100vw, 134vh)" }).props;
  const upright = getImageProps({ src: "/images/aube/portrait.jpg", alt, width: 1200, height: 1600, sizes: "100vw" }).props;

  return (
    <section id="plage" className="sunrise relative bg-background">
      <picture>
        <source media="(min-width: 1024px) and (orientation: landscape)" srcSet={wide.srcSet} sizes={wide.sizes} />
        <img {...upright} alt={alt} className="sunrise-photo" />
      </picture>
      <h2 className="sunrise-title section-title">{title}</h2>
    </section>
  );
}
