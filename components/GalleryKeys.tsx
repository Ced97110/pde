"use client";

import { useEffect } from "react";

// The arrows and Escape follow the links of the open photograph; without JavaScript the links remain.
export function GalleryKeys() {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const open = document.querySelector<HTMLElement>(".lightbox:target");
      if (!open) return;
      const selector = { ArrowLeft: ".lightbox-previous", ArrowRight: ".lightbox-next", Escape: ".lightbox-close" }[event.key];
      const link = selector && open.querySelector<HTMLAnchorElement>(selector);
      if (!link) return;
      event.preventDefault();
      // replace: leaving the viewer must not take one "back" for each photograph seen.
      window.location.replace(link.href);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return null;
}
