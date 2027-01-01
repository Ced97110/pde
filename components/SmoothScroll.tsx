"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

// What scrolls by itself, or covers the page.
const OWN_SCROLL = "dialog, .island-card, .island-list, .hero-panel";

// Lenis smooths the wheel on the home page; fingers keep the scroll of the phone. The wheel alone chooses where the
// page stops: the story (components/Walk.tsx) follows at its own pace. Lists, cards and the menu that scroll by
// themselves are left alone. Nothing under reduced motion.
export function SmoothScroll() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
      let stop = () => {};
      let isOver = false;
      void import("lenis").then(({ default: Lenis }) => {
        if (isOver) return;
        gsap.registerPlugin(ScrollTrigger);
        const lenis = new Lenis({ anchors: true, prevent: (node) => node.matches(OWN_SCROLL) });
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
