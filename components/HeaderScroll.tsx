"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// A few pixels of tolerance, so the bounce at the top of a phone screen does not flicker.
const SCROLLED_AFTER = 8;
// The height of the white bar (--bar in app/globals.css).
const LOW_BAR = 56;

// Marks the header once it must turn white and lower (.site-header in app/globals.css): when the hero has left the
// screen, or, on a page without a hero, when the page has left its top.
export function HeaderScroll() {
  const ref = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const header = ref.current?.closest("header");
    if (!header) return;
    const hero = document.querySelector<HTMLElement>(".hero");
    const journey = hero?.closest<HTMLElement>(".journey");

    const isHeroGone = () => {
      if (!hero) return window.scrollY > SCROLLED_AFTER;
      // Live, the hero stays in place and the next photograph of the journey takes over from it.
      if (journey && document.documentElement.dataset.journey === "live") {
        return journey.dataset.step !== "0" || journey.getBoundingClientRect().bottom <= LOW_BAR;
      }
      return hero.getBoundingClientRect().bottom <= LOW_BAR;
    };
    const update = () => header.toggleAttribute("data-scrolled", isHeroGone());
    // Over the photograph the language is written in white.
    header.toggleAttribute("data-hero", Boolean(hero));

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // The journey writes its step after the scroll, while it walks.
    const observer = new MutationObserver(update);
    if (journey) observer.observe(journey, { attributes: true, attributeFilter: ["data-step"] });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, [pathname]);

  return <span ref={ref} hidden />;
}
