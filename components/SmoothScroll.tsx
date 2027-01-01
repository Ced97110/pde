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

// Under a finger: the shortest swipe that turns a page, in pixels, and the time the page takes to get there.
const SWIPE = 24;
const SWIPE_SECONDS = 1;
// The page has come to rest once no scroll event has come for this long, in milliseconds.
const REST = 140;

// In the story a swipe does what a notch of the wheel does: the page slides to the next whole screen, wherever the
// finger started and however hard it threw. The scroll of the phone is held back there, since its momentum stops
// anywhere. Past the story it is left alone; a page that comes to rest between two screens slides to the nearest.
function turnPagesByFinger(): () => void {
  let frame = 0;
  let rest = 0;
  let isGliding = false;
  // True while the page moves under a finger or on its momentum: a link, a key or a script never sets it.
  let isByFinger = false;
  let touch: { x: number; y: number; isHeld: boolean | null; isSpent: boolean } | null = null;

  const glideTo = (target: number) => {
    const from = window.scrollY;
    const start = performance.now();
    isGliding = true;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / (SWIPE_SECONDS * 1000));
      window.scrollTo({ top: from + (target - from) * glide(progress), behavior: "instant" });
      if (progress < 1) frame = requestAnimationFrame(step);
      else isGliding = false;
    };
    frame = requestAnimationFrame(step);
  };

  const onStart = (event: TouchEvent) => {
    const finger = event.touches[0];
    const isOwn = event.composedPath().some((node) => node instanceof Element && node.matches(OWN_SCROLL));
    touch = event.touches.length > 1 || isOwn ? null : { x: finger.clientX, y: finger.clientY, isHeld: null, isSpent: false };
  };

  const onMove = (event: TouchEvent) => {
    if (isGliding) {
      if (event.cancelable) event.preventDefault();
      return;
    }
    if (!touch || event.touches.length > 1) return;
    const moveX = touch.x - event.touches[0].clientX;
    const moveY = touch.y - event.touches[0].clientY;
    // Decided once, at the first movement: afterwards the phone no longer lets its scroll be held back.
    if (touch.isHeld === null) {
      const isUpright = Math.abs(moveY) > Math.abs(moveX);
      touch.isHeld = isUpright && event.cancelable && nextStop(window.scrollY, moveY > 0, storyStops()) !== null;
    }
    if (!touch.isHeld) {
      isByFinger = true;
      return;
    }
    if (event.cancelable) event.preventDefault();
    if (touch.isSpent || Math.abs(moveY) < SWIPE) return;
    const target = nextStop(window.scrollY, moveY > 0, storyStops());
    touch.isSpent = true;
    if (target !== null) glideTo(target);
  };

  const onEnd = (event: TouchEvent) => {
    if (event.touches.length === 0) touch = null;
  };

  // The scroll of the phone came back up into the story and stopped between two screens.
  const settle = () => {
    if (isGliding || touch || !isByFinger) return;
    isByFinger = false;
    const stops = storyStops();
    const last = stops.at(-1);
    if (last === undefined || window.scrollY >= last) return;
    const nearest = stops.reduce((best, stop) => (Math.abs(stop - window.scrollY) < Math.abs(best - window.scrollY) ? stop : best));
    if (Math.abs(nearest - window.scrollY) > 2) glideTo(nearest);
  };

  const onScroll = () => {
    window.clearTimeout(rest);
    rest = window.setTimeout(settle, REST);
  };

  document.addEventListener("touchstart", onStart, { passive: true });
  document.addEventListener("touchmove", onMove, { passive: false });
  document.addEventListener("touchend", onEnd, { passive: true });
  document.addEventListener("touchcancel", onEnd, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(rest);
    document.removeEventListener("touchstart", onStart);
    document.removeEventListener("touchmove", onMove);
    document.removeEventListener("touchend", onEnd);
    document.removeEventListener("touchcancel", onEnd);
    window.removeEventListener("scroll", onScroll);
  };
}

// Lenis smooths the wheel on the home page; fingers keep the scroll of the phone outside the story. In the story, one notch slides the
// page to the next whole screen. Lists, cards and the menu that scroll by themselves are left alone. Nothing under
// reduced motion.
export function SmoothScroll() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", turnPagesByFinger);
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
