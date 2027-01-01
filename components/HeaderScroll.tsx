"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// A few pixels of tolerance, so the bounce at the top of a phone screen does not flicker.
const SCROLLED_AFTER = 8;
// The height of the white bar (--bar in app/globals.css).
const LOW_BAR = 76;

// Marks the header once it must turn white and lower (.site-header in app/globals.css): when the story has left the
// screen (the hero is its first picture), or, on a page without a hero, when the page has left its top.
export function HeaderScroll() {
  const ref = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const header = ref.current?.closest("header");
    if (!header) return;
    const hero = document.querySelector<HTMLElement>(".hero");
    const story = document.querySelector<HTMLElement>(".walk") ?? hero;

    const isStoryGone = () => {
      if (!story) return window.scrollY > SCROLLED_AFTER;
      return story.getBoundingClientRect().bottom <= LOW_BAR;
    };
    const update = () => header.toggleAttribute("data-scrolled", isStoryGone());
    // Over the photographs the language is written in white.
    header.toggleAttribute("data-hero", Boolean(hero));

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return <span ref={ref} hidden />;
}
