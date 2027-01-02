"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Locale } from "@/content/business";
import { walk, walkOpening, type WalkPhoto } from "@/content/walk";
import { typographic } from "@/lib/typography";
import { nearer, pictureAt, stepAt } from "@/lib/walk/step";

interface WalkProps {
  locale: Locale;
  // The text that opens the story, over the first photograph.
  children: ReactNode;
}

// A picture holds until the page has gone this share of a screen past its step: a little more than half-way to the
// next, so that a page left half-way does not waver between two pictures.
const HOLD = 0.55;
// The curtain rises in under half a second: it closes this share of the gap a second.
const RISE = 9;
// The picture is on its step: its sentence may come.
const LANDED = 0.04;

// The story of the residence, on a stage that stays on the screen while its pictures take their turn. The scroll is
// the visitor's: the screens gone by are counted into a step number. A picture holds around its step, with its
// sentence; once the page is past half-way to the next step, that one rises over it in one go, like a curtain, and never turns
// back half-way. The decor is therefore never left between two pictures.
export function Walk({ locale, children }: WalkProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const page = document.documentElement;
    const isLive = page.dataset.motion === "live";
    // The hero is the first screen of the story; the pictures of the stage come next, one a screen of scroll.
    const hero = document.querySelector(".hero");
    const pictures = [...root.querySelectorAll<HTMLElement>(".walk-step")];
    const count = pictures.length + 1;
    const within = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
    let frame = 0;
    let before = 0;
    // The picture the stage is sent to, from 1 to the last, and what it shows on its way there.
    let aim = 1;
    let decor = 1;

    const draw = (now: number) => {
      frame = 0;
      // Without motion nothing is pinned: .walk-pin is then as tall as all the pictures together, not one screen.
      const pinned = isLive ? root.querySelector<HTMLElement>(".walk-pin")?.offsetHeight : 0;
      const screen = pinned || window.innerHeight;
      // The screens gone by, then the one number everything follows.
      const place = window.scrollY / screen;
      aim = within(isLive ? pictureAt(aim, place, HOLD) : place, 1, count - 1);
      const seconds = before ? Math.min(0.05, (now - before) / 1000) : 0;
      decor = isLive ? nearer(decor, aim, seconds, RISE) : aim;
      before = now;
      const step = place < 1 ? place : decor;
      page.dataset.storyStep = stepAt(window.scrollY, screen, count) === count ? "end" : String(Math.round(step));
      page.style.setProperty("--story-step", step.toFixed(3));
      hero?.toggleAttribute("data-current", place < 0.5);
      pictures.forEach((picture, index) => {
        // How far the picture has risen over the one before, and how far the next one has risen over it.
        if (isLive) {
          picture.style.setProperty("--in", within(decor - index, 0, 1).toFixed(4));
          picture.style.setProperty("--out", within(decor - index - 1, 0, 1).toFixed(4));
        }
        picture.toggleAttribute("data-current", place >= 0.5 && Math.abs(decor - index - 1) < (isLive ? LANDED : 0.5));
      });
      if (decor === aim) before = 0;
      else frame = requestAnimationFrame(draw);
    };
    const onMove = () => {
      frame ||= requestAnimationFrame(draw);
    };

    // Until then the pictures follow each other down the page with their words: nothing is lost without JavaScript.
    root.dataset.live = "";
    draw(performance.now());
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
      delete root.dataset.live;
      delete page.dataset.storyStep;
      page.style.removeProperty("--story-step");
      pictures.forEach((picture) => {
        picture.style.removeProperty("--in");
        picture.style.removeProperty("--out");
      });
    };
  }, []);

  return (
    <div ref={rootRef} className="walk-stage" style={{ "--pictures": walk.length + 1 } as CSSProperties}>
      <div className="walk-pin">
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
