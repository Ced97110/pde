"use client";

import { useEffect, useRef } from "react";

// Shown until the 3D map draws: the logo in relief, as in the footer, with the wave that runs up its sand and back,
// inside a turning ring. Nothing flat shows first: the ring alone waits for the logo.
export function MapLoader({ label, isActive }: { label: string; isActive: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const [holder, element] = [root.current, canvas.current];
    if (!isActive || !holder || !element) return;
    let isDisposed = false;
    let scene: { destroy(): void } | null = null;
    const isMoving = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Started a little before the map comes on screen, so that the logo is there when the map starts loading.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("@/lib/logo3d/scene")
          .then(({ createLogoScene }) => {
            // Strict Mode mounts twice: only the live effect may claim the canvas.
            if (isDisposed) return;
            const created = createLogoScene(element, isMoving);
            if (!created) return;
            scene = created;
            created.resume();
            holder.dataset.drawn = "true";
          })
          // Without the logo the ring still turns.
          .catch(() => undefined);
      },
      { rootMargin: "600px" },
    );
    observer.observe(holder);
    return () => {
      isDisposed = true;
      observer.disconnect();
      // The logo keeps moving while it fades out, then frees its graphics memory for the map.
      setTimeout(() => scene?.destroy(), 500);
    };
  }, [isActive]);

  return (
    <div ref={root} className="island-loader" role="status">
      <svg className="island-loader-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="49" opacity="0.25" />
        <circle cx="50" cy="50" r="49" pathLength="100" strokeDasharray="22 78" strokeLinecap="round" className="island-loader-arc" />
      </svg>
      <canvas ref={canvas} className="island-loader-logo" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
