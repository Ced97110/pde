"use client";

import { useEffect } from "react";
import { HOURS, hourAt, lightStyle } from "@/lib/nightfall";

const PROPERTIES = ["--page-ground", "--page-ink", "--page-line"];

// Lets the evening fall on the home page with the scroll. The colours are written on the body, where the sections of
// the evening and the footer read them (app/globals.css); without JavaScript each section keeps a colour of its own.
// They follow the position of the page, not the time, so reduced motion changes nothing here.
export function Nightfall() {
  useEffect(() => {
    const reviews = document.querySelector<HTMLElement>(".reviews");
    const title = document.querySelector<HTMLElement>(".distances .section-title");
    const night = document.querySelector<HTMLElement>(".night");
    const photo = document.querySelector<HTMLElement>(".distance-photo");
    if (!reviews || !title || !night || !photo) return;
    const { style } = document.body;
    let shown = HOURS.day as number;

    const update = () => {
      const screen = window.innerHeight;
      // Positions in the window: a value below 0 is still to come. Layout is read here only, once per scroll event.
      const { top, bottom } = reviews.getBoundingClientRect();
      const titleTop = title.getBoundingClientRect().top;
      // Where the top of the photograph slips under the header (5rem).
      const photoGone = photo.getBoundingClientRect().top - 80;
      const nightTop = night.getBoundingClientRect().top;
      const hour = hourAt(0, [
        { at: top - screen * 0.5, hour: HOURS.day },
        { at: bottom - screen, hour: HOURS.dusk },
        // The ground stays pale around the photograph: a dark ground would cut its sky out. It turns to the sea once
        // the top of the photograph has left the screen; below it the haze of the map covers the ground (.island::before).
        { at: titleTop - screen * 1.05, hour: HOURS.lateDusk },
        { at: photoGone, hour: HOURS.lateDusk },
        { at: photoGone + screen * 0.3, hour: HOURS.sea },
        { at: nightTop - screen * 0.9, hour: HOURS.sea },
        { at: nightTop - screen * 0.25, hour: HOURS.night },
      ]);
      if (hour === shown) return;
      shown = hour;
      if (hour === HOURS.day) PROPERTIES.forEach((name) => style.removeProperty(name));
      else Object.entries(lightStyle(hour)).forEach(([name, value]) => style.setProperty(name, value));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    // Fonts, pictures and turned phones move the sections without a scroll.
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
      PROPERTIES.forEach((name) => style.removeProperty(name));
    };
  }, []);

  return null;
}
