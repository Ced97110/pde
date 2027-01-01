"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import type { Locale } from "@/content/business";
import { walk, walkOpening, type WalkPhoto } from "@/content/walk";
import { typographic } from "@/lib/typography";

interface WalkProps {
  locale: Locale;
  // The text that opens the story, over the first photograph.
  children: ReactNode;
}

// The story of the residence, one screen after another in the flow of the page. components/SmoothScroll.tsx slides
// from one to the next; here each photograph shows in full light, then gets its words once it fills the screen.
export function Walk({ locale, children }: WalkProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(({ target, isIntersecting }) => target.toggleAttribute("data-current", isIntersecting)),
      { threshold: 0.7 },
    );
    root.querySelectorAll(".walk-step").forEach((step) => observer.observe(step));
    // The hero is the first screen of the story. Marked at once at the top of the page, so its title never blinks.
    const hero = document.querySelector(".hero");
    hero?.toggleAttribute("data-current", window.scrollY < window.innerHeight * 0.3);
    if (hero) observer.observe(hero);
    // Until then the words simply show: nothing is lost without JavaScript.
    root.dataset.live = "";
    return () => {
      observer.disconnect();
      delete root.dataset.live;
    };
  }, []);

  return (
    <div ref={rootRef} className="walk-stage">
      <div className="walk-step walk-message">
        <Photo photo={walkOpening} locale={locale} isNext />
        <div className="walk-opening">{children}</div>
      </div>
      {walk.map((step) => (
        <div key={step.src} className="walk-step">
          <Photo photo={step} locale={locale} />
          <div className="walk-words">
            <p className="label leading-normal!">{step.place[locale]}</p>
            <p className="walk-sentence">{typographic(step.sentence[locale])}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// `isNext`: one notch away from the top of the page, so it loads at once, after what the first screen needs.
function Photo({ photo, locale, isNext = false }: { photo: WalkPhoto; locale: Locale; isNext?: boolean }) {
  return (
    <>
      <Image
        src={photo.src}
        alt={photo.alt[locale]}
        fill
        quality={75}
        loading={isNext ? "eager" : "lazy"}
        fetchPriority={isNext ? "low" : undefined}
        sizes="(max-width: 767px) 60vh, max(100vw, 150vh)"
        className="object-cover"
        style={{ objectPosition: `${photo.focus[0] * 100}% ${photo.focus[1] * 100}%` }}
      />
      <div className="walk-veil" style={{ backgroundColor: `rgb(0 0 0 / ${photo.shade})` }} />
    </>
  );
}
