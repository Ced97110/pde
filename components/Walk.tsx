"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import type { Locale } from "@/content/business";
import { walk } from "@/content/walk";
import { typographic } from "@/lib/typography";
import { openingOnScreen, passageThrough, stepAt, type Edges, type Passage } from "@/lib/walk/passage";

// The same condition as the pinned layout in app/globals.css. Elsewhere the screens simply follow one another.
const PINNED = "(prefers-reduced-motion: no-preference) and (min-height: 600px)";
const SECONDS_A_STEP = 1.3;
const LONGEST = 2.6;
// Share of a passage over which the next photograph appears in the opening.
const APPEAR = 0.25;

interface WalkProps {
  locale: Locale;
  // The white page that opens the walk.
  children: ReactNode;
}

// The walk from the balcony to the sea. The stage is pinned; the scroll chooses the step and the passage plays by itself,
// so the visitor never rests between two photographs.
export function Walk({ locale, children }: WalkProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const section = root.parentElement!;
    const steps = [...root.querySelectorAll<HTMLElement>(".walk-step")];
    const photographs = steps.slice(1);
    const media = steps.map((step) => step.querySelector<HTMLElement>(".walk-media"));

    const matches = gsap.matchMedia();
    matches.add(PINNED, () => {
      const state = { position: 0 };
      let target = 0;
      let passages: Passage[] = [];
      let move: gsap.core.Tween | undefined;

      const measure = () => {
        const screen = { width: root.clientWidth, height: root.clientHeight };
        // The white page opens down its middle, like the two leaves of a gate.
        const middle: Edges = [screen.width / 2, 0, screen.width / 2, screen.height];
        passages = [
          passageThrough(middle, screen),
          ...walk.slice(0, -1).map((step) => passageThrough(openingOnScreen(step.opening, step, step.focus, screen), screen)),
        ];
      };

      const draw = () => {
        const from = Math.min(Math.floor(state.position), photographs.length);
        const progress = state.position - from;
        steps.forEach((step, index) => {
          step.toggleAttribute("data-shown", index === from || (index === from + 1 && progress > 0));
          step.toggleAttribute("data-current", index === from && progress === 0);
        });
        const passage = passages[from];
        const left = media[from];
        const next = media[from + 1];
        if (left) {
          left.style.clipPath = "";
          left.style.opacity = "";
          left.style.transformOrigin = passage ? `${passage.origin[0]}px ${passage.origin[1]}px` : "";
          left.style.transform = passage && progress > 0 ? `scale(${passage.zoom ** progress})` : "";
        }
        if (next && passage && progress > 0) {
          const { origin, zoom, clip } = passage;
          const rest = 1 - progress;
          const right = (root.clientWidth - clip[2]) * rest;
          const bottom = (root.clientHeight - clip[3]) * rest;
          next.style.transformOrigin = `${origin[0]}px ${origin[1]}px`;
          next.style.transform = `scale(${zoom ** -rest})`;
          next.style.clipPath = `inset(${clip[1] * rest}px ${right}px ${bottom}px ${clip[0] * rest}px)`;
          next.style.opacity = String(Math.min(1, progress / APPEAR));
        }
      };

      const follow = () => {
        const box = section.getBoundingClientRect();
        const screen = box.height / steps.length;
        const wanted = stepAt(-box.top / screen, photographs.length);
        if (wanted === target) return;
        target = wanted;
        move?.kill();
        // Out of sight, for instance after a link to the foot of the page: nothing to play.
        if (box.bottom <= 0 || box.top >= window.innerHeight) {
          state.position = target;
          draw();
          return;
        }
        move = gsap.to(state, {
          position: target,
          duration: Math.min(SECONDS_A_STEP * Math.abs(target - state.position), LONGEST),
          ease: "power2.inOut",
          onUpdate: draw,
        });
      };

      const resize = () => {
        measure();
        draw();
        follow();
      };

      resize();
      window.addEventListener("scroll", follow, { passive: true });
      const observer = new ResizeObserver(resize);
      observer.observe(root);
      return () => {
        window.removeEventListener("scroll", follow);
        observer.disconnect();
        move?.kill();
        steps.forEach((step) => {
          step.removeAttribute("data-shown");
          step.removeAttribute("data-current");
        });
        media.forEach((element) => element?.removeAttribute("style"));
      };
    });

    return () => matches.revert();
  }, []);

  return (
    <div ref={rootRef} className="walk-stage">
      <div className="walk-step walk-message">{children}</div>
      {walk.map((step) => (
        <div key={step.src} className="walk-step">
          <div className="walk-media">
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
          </div>
          <div className="walk-words">
            <p className="label leading-normal!">{step.place[locale]}</p>
            <p className="walk-sentence">{typographic(step.sentence[locale])}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
