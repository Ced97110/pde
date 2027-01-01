"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ensureRollEase, ROLL_EASE } from "@/lib/motion";

const BOOK_BUTTON = ".hero-book";

function revealTitle(title: HTMLElement): SplitText {
  return SplitText.create(title, { type: "words,chars" });
}

function revealChars(split: SplitText) {
  return { targets: split.chars, vars: { y: "0.5em", autoAlpha: 0, duration: 0.8, stagger: { amount: 0.5 } } };
}

// The title opens on the water as the photo opens. On a phone the photo is there from the first paint and only the title
// moves: waiting for the script would hide the largest picture of the page for seconds on a slow network.
const OPENS_PHOTO = "(min-width: 768px)";
function playIntro(onDone: () => void): SplitText | null {
  const title = document.querySelector<HTMLElement>(".hero-title");
  if (!title) return null;
  const split = revealTitle(title);
  const opensPhoto = window.matchMedia(OPENS_PHOTO).matches;
  if (opensPhoto) gsap.set(".hero-media", { clipPath: "inset(50% 50% round 32px)" });
  gsap.set(BOOK_BUTTON, { autoAlpha: 0 });
  delete document.documentElement.dataset.heroIntro;

  const chars = revealChars(split);
  const timeline = gsap
    .timeline({
      defaults: { ease: ROLL_EASE },
      onComplete: () => {
        split.revert();
        gsap.set([".hero-media", BOOK_BUTTON], { clearProps: "all" });
        onDone();
      },
    })
    .from(chars.targets, chars.vars, 0)
    .to(BOOK_BUTTON, { autoAlpha: 1, duration: 0.4, ease: "none" }, opensPhoto ? 1.8 : 1);
  if (opensPhoto) timeline.to(".hero-media", { clipPath: "inset(0% 0% round 0px)", duration: 0.8 }, 1.4);

  return split;
}

export function HeroIntro() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    ensureRollEase();

    const root = document.documentElement;
    let cancelled = false;
    let split: SplitText | null = null;
    const context = gsap.context(() => {});

    if (root.dataset.heroIntro === "pending") {
      if (window.scrollY > 0) {
        delete root.dataset.heroIntro;
      } else {
        void document.fonts.ready.then(() => {
          if (cancelled) return;
          context.add(() => {
            // Safe mode: waits for a scroll in progress to end, a plain refresh would cut it short.
            split = playIntro(() => ScrollTrigger.refresh(true));
          });
        });
      }
    }

    return () => {
      cancelled = true;
      context.revert();
      split?.revert();
    };
  }, []);

  return null;
}
