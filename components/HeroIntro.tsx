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

// The photo opens, then the title comes letter by letter over it: white, it cannot stand on the white page. On a phone both are there from the first paint: waiting for the
// script would hide the largest part of the page for seconds on a slow network. Only the button comes in.
function playIntro(onDone: () => void): SplitText | null {
  const title = document.querySelector<HTMLElement>(".hero-title");
  if (!title) return null;
  const split = window.matchMedia("(max-width: 767px)").matches ? null : revealTitle(title);
  if (split) gsap.set(".hero-media", { clipPath: "inset(50% 50% round 32px)" });
  gsap.set(BOOK_BUTTON, { autoAlpha: 0 });
  delete document.documentElement.dataset.heroIntro;

  const timeline = gsap
    .timeline({
      defaults: { ease: ROLL_EASE },
      onComplete: () => {
        split?.revert();
        gsap.set([".hero-media", BOOK_BUTTON], { clearProps: "all" });
        onDone();
      },
    })
    .to(BOOK_BUTTON, { autoAlpha: 1, duration: 0.4, ease: "none" }, split ? 1.5 : 0.4);
  if (split) {
    const chars = revealChars(split);
    timeline.from(chars.targets, chars.vars, 0.5).to(".hero-media", { clipPath: "inset(0% 0% round 0px)", duration: 0.8 }, 0);
  }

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
