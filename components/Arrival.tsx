"use client";

import { useLayoutEffect, useRef } from "react";
import { ARRIVAL_KEY } from "./Descent";

const HOLD_MS = 700;

// Coming from the island, the colour that filled the screen on the way in is the first ground of this page;
// it then lifts off the page.
export function Arrival() {
  const veil = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const colour = sessionStorage.getItem(ARRIVAL_KEY);
    if (!colour || !veil.current) return;
    sessionStorage.removeItem(ARRIVAL_KEY);
    veil.current.style.background = colour;
    veil.current.hidden = false;
    // Seen on a phone-sized screen: a moment after arriving, the page stood one photograph lower. The cause
    // was not found. While the colour still covers the page, it is held at its top.
    const until = performance.now() + HOLD_MS;
    let frame = requestAnimationFrame(function hold(now) {
      if (window.scrollY) window.scrollTo(0, 0);
      if (now < until) frame = requestAnimationFrame(hold);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return <div ref={veil} className="arrival" hidden aria-hidden="true" onAnimationEnd={(event) => (event.currentTarget.hidden = true)} />;
}
