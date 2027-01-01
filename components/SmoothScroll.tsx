"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isNewGesture, nextStop, type WheelMove } from "@/lib/walk/stops";
import "lenis/dist/lenis.css";

// What scrolls by itself, or covers the page.
const OWN_SCROLL = "dialog, .island-card, .island-list, .hero-panel";
// One notch of the wheel: the page gathers speed without a jolt, then slows down for a long time.
const GLIDE_SECONDS = 1.4;
const glide = (progress: number) => 1 - (1 - progress ** 1.6) ** 3.4;

// The top of the page, each screen of the story, then the photograph it uncovers. None on a low screen, where the
// story may be taller than the window.
function storyStops(): number[] {
  const walk = document.querySelector<HTMLElement>(".walk");
  if (!walk || window.innerHeight < 600) return [];
  const place = (edge: number) => Math.round(edge + window.scrollY);
  const steps = [...walk.querySelectorAll<HTMLElement>(".walk-step")].map((step) => place(step.getBoundingClientRect().top));
  return [0, ...steps, place(walk.getBoundingClientRect().bottom)];
}

// Lenis smooths the wheel on the home page; fingers keep the scroll of the phone. In the story, one notch slides the
// page to the next whole screen. Lists, cards and the menu that scroll by themselves are left alone. Nothing under
// reduced motion.
export function SmoothScroll() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
      let stop = () => {};
      let isOver = false;
      void import("lenis").then(({ default: Lenis }) => {
        if (isOver) return;
        gsap.registerPlugin(ScrollTrigger);
        let previous: WheelMove | null = null;
        // True once the last gesture has turned a page: the rest of it is swallowed.
        let isSpent = false;

        // Returns false when the story takes the movement in place of Lenis.
        const turnPage = ({ deltaX, deltaY, event }: { deltaX: number; deltaY: number; event: Event }) => {
          if (!(event instanceof WheelEvent) || event.ctrlKey || Math.abs(deltaX) >= Math.abs(deltaY)) return true;
          if (event.composedPath().some((node) => node instanceof Element && node.matches(OWN_SCROLL))) return true;
          const move = { time: event.timeStamp, delta: deltaY };
          if (isNewGesture(move, previous)) isSpent = false;
          previous = move;
          // A glide under way goes to its end: Lenis is locked and drops the movement.
          if (lenis.isLocked) {
            isSpent = true;
            return true;
          }
          const target = nextStop(window.scrollY, deltaY > 0, storyStops());
          if (target === null && !isSpent) return true;
          if (event.cancelable) event.preventDefault();
          if (target === null || isSpent) return false;
          isSpent = true;
          lenis.scrollTo(target, { duration: GLIDE_SECONDS, easing: glide, lock: true });
          return false;
        };

        const lenis = new Lenis({ anchors: true, prevent: (node) => node.matches(OWN_SCROLL), virtualScroll: turnPage });
        const tick = (seconds: number) => lenis.raf(seconds * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        stop = () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      });
      return () => {
        isOver = true;
        stop();
      };
    });
    return () => media.revert();
  }, []);

  return null;
}
