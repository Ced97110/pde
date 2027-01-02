"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

interface BeachParallaxProps {
  src: string;
  alt: string;
  // The presentation of the apartments, written over the photograph.
  children: ReactNode;
}

// The photo stays fixed between two curtains: the walk lifts off it, then the next section rises over it (CSS sticky).
// It first shows in full light; a little further down come the shade and the words that lead to the apartments.
// Without JavaScript, or under reduced motion, the words are there from the start.
export function BeachParallax({ src, alt, children }: BeachParallaxProps) {
  const photoRef = useRef<HTMLElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const photo = photoRef.current;
    const cue = cueRef.current;
    if (!photo || !cue || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    photo.dataset.live = "";
    // Only the top line of the screen counts: the words show once the cue has reached it.
    const observer = new IntersectionObserver(([entry]) => photo.toggleAttribute("data-shown", entry.isIntersecting), {
      rootMargin: "0px 0px -100% 0px",
    });
    observer.observe(cue);
    return () => {
      observer.disconnect();
      delete photo.dataset.live;
    };
  }, []);

  return (
    <div className="beach-stage">
      <div ref={cueRef} className="beach-cue" aria-hidden="true" />
      {/* Where "Passer le récit" lands: the photograph whole, its words shown. */}
      <div id="gites" className="beach-anchor" />
      <section ref={photoRef} className="beach sticky top-0 h-svh overflow-hidden">
        <div className="beach-media">
          <Image src={src} alt={alt} fill sizes="(min-width: 768px) 100vw, 300vw" className="object-cover object-[36%_50%]" />
        </div>
        <div className="beach-veil" />
        <div className="beach-words">{children}</div>
      </section>
    </div>
  );
}
