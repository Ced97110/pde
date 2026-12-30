"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// How far a photo travels inside its frame while the frame crosses the screen, as a share of the photo's height.
const PARALLAX_TRAVEL = 7;
// Large enough that the travelling photo never uncovers its frame.
const PARALLAX_SCALE = 1 + (2 * PARALLAX_TRAVEL) / 100 + 0.02;

// Plays once for each [data-reveal] element; `photo` wipes open, anything else rises. A photo also moves more slowly
// than its frame for as long as it is on screen.
export function ScrollReveal() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        const trigger = { trigger: element, start: "top 86%", once: true };

        if (element.dataset.reveal === "photo") {
          gsap.from(element, {
            clipPath: "inset(0 100% 0 0)",
            duration: 0.8,
            ease: "power3.out",
            clearProps: "clipPath",
            scrollTrigger: trigger,
          });
          gsap.fromTo(
            element.querySelectorAll("img"),
            { yPercent: -PARALLAX_TRAVEL, scale: PARALLAX_SCALE },
            {
              yPercent: PARALLAX_TRAVEL,
              scale: PARALLAX_SCALE,
              ease: "none",
              scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        } else {
          gsap.from(element, {
            y: 20,
            opacity: 0,
            duration: 0.55,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: trigger,
          });
        }
      });
    });

    // Columns of a mosaic travel at their own speed, on screens wide enough to show them side by side.
    media.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((column) => {
        const drift = Number(column.dataset.drift);
        gsap.fromTo(
          column,
          { y: drift },
          { y: -drift, ease: "none", scrollTrigger: { trigger: column.parentElement, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    });

    return () => media.revert();
  }, []);

  return null;
}
