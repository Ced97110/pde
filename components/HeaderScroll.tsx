"use client";

import { useEffect, useRef } from "react";

// A few pixels of tolerance, so the bounce at the top of a phone screen does not flicker.
const SCROLLED_AFTER = 8;

// Marks the header once the page has left its top: it turns white and lower (.site-header in app/globals.css).
export function HeaderScroll() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const header = ref.current?.closest("header");
    if (!header) return;
    const update = () => header.toggleAttribute("data-scrolled", window.scrollY > SCROLLED_AFTER);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return <span ref={ref} hidden />;
}
