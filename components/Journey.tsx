"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { journey } from "@/content/journey";
import type { Locale } from "@/content/business";
import type { JourneyScene } from "@/lib/journey/scene";
import { LAST_STEP, sentenceOpacity, smooth, stepAt, walk, type Walk } from "@/lib/journey/steps";
import { typographic } from "@/lib/typography";

const HEADER = 80;
// Once the page is still for this long, the scene finishes its way to the nearest step.
const STILL_AFTER = 160;
const INTENTS = ["scroll", "pointermove", "touchstart", "keydown"] as const;

interface JourneyProps {
  locale: Locale;
  label: string;
  // The first screen: its photograph, title and button, rendered on the server.
  children: ReactNode;
}

const isIntroOver = (root: HTMLElement) =>
  !document.documentElement.dataset.heroIntro && !root.querySelector<HTMLElement>(".hero-media")?.style.clipPath;

// The stage stays on screen while the page scrolls seven screens. Without JavaScript or under reduced motion the
// photographs simply follow one another, each above its sentence (html[data-journey] in app/globals.css).
export function Journey({ locale, label, children }: JourneyProps) {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // The inline script of the page does this before the first paint; this covers an arrival from another page.
  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const choose = () => {
      if (motion.matches) document.documentElement.dataset.journey = "live";
      else delete document.documentElement.dataset.journey;
    };
    choose();
    motion.addEventListener("change", choose);
    return () => motion.removeEventListener("change", choose);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const stage = root.querySelector<HTMLElement>(".journey-stage")!;
    const figures = [...root.querySelectorAll<HTMLElement>(".journey-photo")];
    const images = [root.querySelector<HTMLImageElement>(".hero-media img")!, ...figures.map((figure) => figure.querySelector("img")!)];
    const links = [...root.querySelectorAll<HTMLElement>(".journey-rail a")];

    let current: Walk = { step: 0, speed: 0 };
    let scene: JourneyScene | null = null;
    let frame = 0;
    let before = 0;
    let scrolledAt = -Infinity;
    let hasStarted = false;
    let isOver = false;
    // Photographs ready to be shown; one that fails to load must not stop the walk.
    const ready = new Set<number>();
    const asked = new Set<number>();

    const ask = (index: number) => {
      if (index > LAST_STEP || asked.has(index)) return;
      asked.add(index);
      if (index > 0) figures[index - 1].dataset.near = "";
      const image = images[index];
      const settle = () => {
        if (isOver) return;
        ready.add(index);
        wake();
      };
      // decode() alone rejects while a lazy picture has not started to load.
      const decode = () => void image.decode().then(settle, settle);
      if (image.complete && image.currentSrc) decode();
      else {
        image.addEventListener("load", decode, { once: true });
        image.addEventListener("error", settle, { once: true });
      }
    };

    const hung = new Set<number>();
    const shown = new Set<number>();
    const hang = (index: number) => {
      if (hung.has(index) || !images[index].naturalWidth) return;
      hung.add(index);
      void createImageBitmap(images[index], { imageOrientation: "flipY", premultiplyAlpha: "none" }).then((bitmap) => {
        if (!scene) return bitmap.close();
        scene.add(index, bitmap);
        shown.add(index);
        wake();
      }, () => undefined);
    };

    const paint = () => {
      const { step } = current;
      const nearest = Math.round(step);
      root.style.setProperty("--step", step.toFixed(4));
      root.dataset.step = String(nearest);
      root.style.setProperty("--words", sentenceOpacity(step, nearest).toFixed(3));
      for (let index = 0; index <= LAST_STEP; index++) {
        root.style.setProperty(`--sentence-${index}`, sentenceOpacity(step, index).toFixed(3));
        if (index > 0) figures[index - 1].style.opacity = smooth(0.1, 0.9, step - index + 1).toFixed(3);
        if (index === nearest) links[index].setAttribute("aria-current", "step");
        else links[index].removeAttribute("aria-current");
      }
    };

    const tick = (now: number) => {
      frame = 0;
      if (document.documentElement.dataset.journey !== "live") return;
      const seconds = Math.min((now - before) / 1000, 0.1);
      before = now;
      const top = root.getBoundingClientRect().top;
      // The stage and the header make one large screen (lvh), which does not change when the bars of a phone fold.
      const screen = stage.offsetHeight + HEADER;
      const screens = (HEADER - top) / screen;
      const isSeen = top + root.offsetHeight > HEADER;

      const scrolled = stepAt(screens);
      const isStill = now - scrolledAt > STILL_AFTER;
      let target = isStill ? Math.round(scrolled) : scrolled;
      if (!isIntroOver(root)) target = 0;
      // Waits on its step until the next photograph is there.
      const next = Math.floor(current.step) + 1;
      if (target > current.step && next <= LAST_STEP && !ready.has(next)) target = Math.min(target, next - 1);
      current = isSeen ? walk(current, target, seconds) : { step: target, speed: 0 };
      const nearest = Math.round(current.step);
      [nearest - 1, nearest, nearest + 1, nearest + 2].filter((index) => index >= 0).forEach(ask);
      paint();

      if (scene && isSeen) {
        ready.forEach(hang);
        const drawn = scene.draw(current.step, now / 1000);
        root.dataset.drawn = drawn.join(" ");
        // Until both photographs of a movement hang in the scene, the page shows them itself.
        const isComplete = shown.has(Math.floor(current.step)) && shown.has(Math.ceil(current.step));
        if (isComplete && isIntroOver(root)) root.dataset.canvas = "ready";
        else delete root.dataset.canvas;
      }

      const hasRipples = Boolean(scene && journey[nearest].water);
      if (isSeen && (!isStill || current.step !== target || hasRipples || !isIntroOver(root))) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (frame || !hasStarted || isOver) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };

    // Nothing heavy is fetched before the visitor touches the page, so the first picture has the network for itself.
    const start = () => {
      if (hasStarted) return;
      hasStarted = true;
      INTENTS.slice(1).forEach((name) => window.removeEventListener(name, start));
      wake();
      void import("@/lib/journey/scene")
        .then(({ createJourneyScene }) => {
          if (isOver) return;
          scene = createJourneyScene(canvas, journey, () => {
            delete root.dataset.canvas;
            scene = null;
          });
          wake();
        })
        // Without WebGL the same photographs fade into one another.
        .catch(() => undefined);
    };

    let stillTimer = 0;
    const onScroll = () => {
      scrolledAt = performance.now();
      start();
      wake();
      window.clearTimeout(stillTimer);
      stillTimer = window.setTimeout(wake, STILL_AFTER + 20);
    };
    INTENTS.slice(1).forEach((name) => window.addEventListener(name, start, { passive: true }));
    window.addEventListener("scroll", onScroll, { passive: true });
    if (window.scrollY > 0) onScroll();
    const observer = new ResizeObserver(() => {
      scene?.resize();
      wake();
    });
    observer.observe(stage);

    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(stillTimer);
      INTENTS.forEach((name) => window.removeEventListener(name, name === "scroll" ? onScroll : start));
      observer.disconnect();
      scene?.dispose();
      delete root.dataset.canvas;
    };
  }, []);

  return (
    <section ref={rootRef} className="journey" data-step="0">
      {journey.map((_, index) => (
        <span key={index} id={`etape-${index}`} className="journey-anchor" style={{ top: `calc(${index} * 100lvh)` }} />
      ))}
      <div className="journey-stage">
        {children}
        <canvas ref={canvasRef} className="journey-canvas" aria-hidden="true" />
        <ol>
          {journey.slice(1).map(({ src, focus, place, sentence, alt, width, height }, index) => (
            <li key={src}>
              <div className="journey-photo">
                <Image
                  src={src}
                  alt={typographic(alt[locale])}
                  fill
                  sizes={`max(100vw, ${Math.round((100 * width) / height)}vh)`}
                  style={{ objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%` }}
                  className="object-cover"
                />
              </div>
              <div className="journey-sentence" style={{ "--shown": `var(--sentence-${index + 1}, 0)` } as React.CSSProperties}>
                <p className="label">{typographic(place[locale])}</p>
                <p className="title-type mt-3">{typographic(sentence[locale])}</p>
              </div>
            </li>
          ))}
        </ol>
        <nav className="journey-rail" aria-label={label}>
          <span className="journey-marker" aria-hidden="true">
            <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
              <path d="M1 1.5l3 3 3-3" stroke="currentColor" strokeWidth="1.25" />
            </svg>
          </span>
          <ol>
            {journey.map(({ place }, index) => (
              <li key={index}>
                <a href={`#etape-${index}`}>
                  <span className="journey-dot" aria-hidden="true" />
                  <span className="journey-name">{typographic(place[locale])}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
