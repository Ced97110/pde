"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef } from "react";
import { journey } from "@/content/journey";
import type { Locale } from "@/content/business";
import { paintMosaic } from "@/lib/journey/mosaic";
import type { JourneyScene } from "@/lib/journey/scene";
import { LAST_STEP, sentenceOpacity, smooth, stepAt, walk, type Walk } from "@/lib/journey/steps";
import { typographic } from "@/lib/typography";

// Once the page is still for this long, the scene finishes its way to the nearest step.
const STILL_AFTER = 160;
// Longer than this, a sentence is a text to read: it takes the text face instead of the capitals of the titles.
const LONGEST_TITLE = 80;

interface JourneyProps {
  locale: Locale;
  label: string;
}

// The stage stays on screen while the page scrolls eight screens. Without JavaScript or under reduced motion the
// photographs simply follow one another, each above its sentence (html[data-journey] in app/globals.css).
export function Journey({ locale, label }: JourneyProps) {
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
    // One photograph for a step, several for a mosaic: those the screen has room for.
    const imagesOf = (index: number) => [...figures[index].querySelectorAll("img")].filter((image) => image.getClientRects().length > 0);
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
      figures[index].dataset.near = "";
      const loaded = imagesOf(index).map(
        (image) =>
          new Promise<void>((resolve) => {
            // decode() alone rejects while a lazy picture has not started to load.
            const decode = () => void image.decode().then(resolve, () => resolve());
            if (image.complete && image.currentSrc) decode();
            else {
              image.addEventListener("load", decode, { once: true });
              image.addEventListener("error", () => resolve(), { once: true });
            }
          }),
      );
      void Promise.all(loaded).then(() => {
        if (isOver) return;
        ready.add(index);
        wake();
      });
    };

    const hung = new Set<number>();
    const shown = new Set<number>();
    const hang = (index: number) => {
      const images = imagesOf(index);
      if (hung.has(index) || !images[0]?.naturalWidth) return;
      hung.add(index);
      const picture = journey[index].mosaic ? paintMosaic(figures[index], images) : images[0];
      void createImageBitmap(picture, { imageOrientation: "flipY", premultiplyAlpha: "none" }).then((bitmap) => {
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
      const { shade } = journey[nearest];
      if (shade === undefined) root.style.removeProperty("--shade");
      else root.style.setProperty("--shade", String(shade));
      root.style.setProperty("--words", sentenceOpacity(step, nearest).toFixed(3));
      for (let index = 0; index <= LAST_STEP; index++) {
        root.style.setProperty(`--sentence-${index}`, sentenceOpacity(step, index).toFixed(3));
        figures[index].style.opacity = smooth(0.1, 0.9, step - index + 1).toFixed(3);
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
      // The stage is one large screen (lvh), which does not change when the bars of a phone fold.
      const screens = -top / stage.offsetHeight;
      const isSeen = top < window.innerHeight && top + root.offsetHeight > 0;

      const scrolled = stepAt(screens);
      const isStill = now - scrolledAt > STILL_AFTER;
      let target = isStill ? Math.round(scrolled) : scrolled;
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
        if (isComplete) root.dataset.canvas = "ready";
        else delete root.dataset.canvas;
      }

      const hasRipples = Boolean(scene && journey[nearest].water);
      if (isSeen && (!isStill || current.step !== target || hasRipples)) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (frame || !hasStarted || isOver) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };

    // Nothing of the scene is fetched before the visitor comes within half a screen of it.
    const start = () => {
      if (hasStarted) return;
      hasStarted = true;
      approach.disconnect();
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
      wake();
      window.clearTimeout(stillTimer);
      stillTimer = window.setTimeout(wake, STILL_AFTER + 20);
    };
    const approach = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && start(), {
      rootMargin: "50% 0px",
    });
    approach.observe(root);
    window.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(() => {
      scene?.resize();
      // A mosaic is laid out for one screen: another size asks for its pictures, and paints them, again.
      journey.forEach(({ mosaic }, index) => mosaic && [asked, ready, hung].forEach((set) => set.delete(index)));
      wake();
    });
    observer.observe(stage);

    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(stillTimer);
      window.removeEventListener("scroll", onScroll);
      approach.disconnect();
      observer.disconnect();
      scene?.dispose();
      delete root.dataset.canvas;
    };
  }, []);

  return (
    <section ref={rootRef} id="plage" className="journey" data-step="0">
      {journey.map((_, index) => (
        <span key={index} id={`etape-${index}`} className="journey-anchor" style={{ top: `calc(${index} * 100lvh)` }} />
      ))}
      <div className="journey-stage">
        <canvas ref={canvasRef} className="journey-canvas" aria-hidden="true" />
        <ol>
          {journey.map(({ src, mosaic, focus, place, sentence, alt, width, height, isLow }, index) => (
            <li key={src}>
              <div className={mosaic ? "journey-photo journey-mosaic" : "journey-photo"}>
                {mosaic ? (
                  [{ src, alt, focus: undefined }, ...mosaic].map((tile, place) => (
                    <div key={tile.src} className="journey-tile">
                      <Image
                        src={tile.src}
                        alt={typographic(tile.alt[locale])}
                        fill
                        sizes={place === 0 ? "(orientation: landscape) 60vw, 150vw" : "(orientation: landscape) 40vw, 60vw"}
                        style={{ objectPosition: tile.focus ?? "50% 50%" }}
                        className="object-cover"
                      />
                    </div>
                  ))
                ) : (
                  <Image
                    src={src}
                    alt={typographic(alt[locale])}
                    fill
                    sizes={`max(100vw, ${Math.round((100 * width) / height)}vh)`}
                    style={{ objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%` }}
                    className="object-cover"
                  />
                )}
              </div>
              <div className="journey-sentence" data-low={isLow || undefined} style={{ "--shown": `var(--sentence-${index}, ${index === 0 ? 1 : 0})` } as React.CSSProperties}>
                <p className="label">{typographic(place[locale])}</p>
                {sentence[locale].split("\n").map((text) => (
                  <p key={text} className={text.length > LONGEST_TITLE ? "journey-text mt-3" : "title-type mt-3"}>
                    {typographic(text)}
                  </p>
                ))}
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
