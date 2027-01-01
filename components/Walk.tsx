"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import type { Locale } from "@/content/business";
import { walk, walkOpening, type WalkPhoto } from "@/content/walk";
import { typographic } from "@/lib/typography";
import { stepAt } from "@/lib/walk/step";

interface WalkProps {
  locale: Locale;
  // The text that opens the story, over the first photograph.
  children: ReactNode;
}

// The story of the residence, one screen after another in the flow of the page. components/SmoothScroll.tsx slides
// from one to the next; here the screens gone by are counted into a step number, and the rest follows: the photograph
// of that step gets its words, and the marker of the path moves on to its point.
export function Walk({ locale, children }: WalkProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const page = document.documentElement;
    // The hero is the first screen of the story.
    const screens = [document.querySelector(".hero"), ...root.querySelectorAll(".walk-step")];
    let frame = 0;
    let shown = -1;

    // The one number everything follows: the current screen, the place of the marker, the booking button.
    const follow = () => {
      frame = 0;
      const screen = root.querySelector<HTMLElement>(".walk-step:not(.walk-message)")?.offsetHeight ?? window.innerHeight;
      const step = stepAt(window.scrollY, screen, screens.length);
      if (step === shown) return;
      shown = step;
      page.dataset.storyStep = step < screens.length ? String(step) : "end";
      page.style.setProperty("--story-step", String(Math.min(step, screens.length - 1)));
      screens.forEach((each, index) => each?.toggleAttribute("data-current", index === step));
    };
    const onMove = () => {
      frame ||= requestAnimationFrame(follow);
    };

    follow();
    // Until then the words simply show: nothing is lost without JavaScript.
    root.dataset.live = "";
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
      delete root.dataset.live;
      delete page.dataset.storyStep;
      page.style.removeProperty("--story-step");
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
      {/* The path: one point a screen, the hero included, and the marker that goes from point to point. */}
      <div className="walk-path" aria-hidden="true">
        <span />
        {walk.map((step) => (
          <span key={step.src} />
        ))}
        <span />
        <i className="walk-marker" />
      </div>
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
