"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import type { Locale } from "@/content/business";
import { walk } from "@/content/walk";
import { typographic } from "@/lib/typography";

interface WalkProps {
  locale: Locale;
  // The white page that opens the story.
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
    // Until then the words simply show: nothing is lost without JavaScript.
    root.dataset.live = "";
    return () => {
      observer.disconnect();
      delete root.dataset.live;
    };
  }, []);

  return (
    <div ref={rootRef} className="walk-stage">
      <div className="walk-step walk-message">{children}</div>
      {walk.map((step) => (
        <div key={step.src} className="walk-step">
          <Image
            src={step.src}
            alt={step.alt[locale]}
            fill
            quality={75}
            sizes="(max-width: 767px) 60vh, max(100vw, 150vh)"
            className="object-cover"
            style={{ objectPosition: `${step.focus[0] * 100}% ${step.focus[1] * 100}%` }}
          />
          <div className="walk-veil" style={{ backgroundColor: `rgb(0 0 0 / ${step.shade})` }} />
          <div className="walk-words">
            <p className="label leading-normal!">{step.place[locale]}</p>
            <p className="walk-sentence">{typographic(step.sentence[locale])}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
