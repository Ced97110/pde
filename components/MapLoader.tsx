"use client";

import { useEffect, useRef } from "react";
import type { Dictionary } from "@/content/dictionaries";
import { typographic } from "@/lib/typography";

// Shown until the 3D map draws: the logo in relief, as in the footer, with the wave that runs up its sand and back,
// inside a ring that fills with what has been received. Nothing flat shows first: the ring alone waits for the logo.
// Under it, in words: that the map is loading and how far, then that the connection is slow, then, if the network gives
// up, that it failed, with a way to start again.
interface MapLoaderProps {
  text: Dictionary["map"];
  // In hundredths; null before the first byte.
  progress: number | null;
  isSlow: boolean;
  isUnreachable: boolean;
  isActive: boolean;
  onRetry(): void;
}

export function MapLoader({ text, progress, isSlow, isUnreachable, isActive, onRetry }: MapLoaderProps) {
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

  const message = isUnreachable ? text.unreachable : progress === 100 ? text.drawing : isSlow ? text.slow : text.loading;

  return (
    <div ref={root} className="island-loader" data-measured={progress !== null || undefined} data-unreachable={isUnreachable || undefined}>
      <svg className="island-loader-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="49" opacity="0.25" />
        <circle cx="50" cy="50" r="49" pathLength="100" strokeDasharray={progress === null ? "22 78" : `${progress} 100`} strokeLinecap="round" className="island-loader-arc" />
      </svg>
      <canvas ref={canvas} className="island-loader-logo" aria-hidden="true" />
      <div className="island-loader-words">
        {/* The figure changes too often to be read aloud: only the sentence is announced. */}
        {progress !== null && !isUnreachable && (
          <p className="island-loader-figure" role="progressbar" aria-label={typographic(text.loading)} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
            {progress} %
          </p>
        )}
        <p role="status">{typographic(message)}</p>
        {isUnreachable && (
          <button type="button" className="btn" onClick={onRetry}>
            {text.retry}
          </button>
        )}
      </div>
    </div>
  );
}
