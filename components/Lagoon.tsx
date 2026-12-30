"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createLagoonRenderer } from "@/lib/lagoon/renderer";
import { clockTime, SAINTE_ANNE, sunDay, sunMoment, sunPosition, type SunPhase } from "@/lib/sun";

const MINUTE_MS = 60_000;
const DAY_MINUTES = 1440;
// Share of the screen height, from -1 at the bottom to 1 at the top.
const HORIZON = -0.3;
const SUBMERGED = 1.25;
// The eye follows the sun while it is low, between these compass bearings; otherwise it looks out to sea.
const SEAWARD = 185;
const EAST_LIMIT = 122;
const WEST_LIMIT = 246;
const POINTER_SWAY = 5;
const RAD = Math.PI / 180;
// Same value as TAN_V in the shader.
const TAN_HALF_VIEW = 0.47;
// Share of the half-width at which the low sun is placed, right of the words.
const SUN_ASIDE = 0.55;
// Half the width of the day line (34rem), in screen heights, on a laptop screen.
const TEXT_HALF_WIDTH = 0.62;
// On a first visit the light of the last twelve hours passes before settling on the present.
const INTRO_SPAN_MS = 12 * 3_600_000;
const INTRO_SECONDS = 3.6;
const HEADER_BAND_AFTER = 0.75;
const INTRO_SEEN_KEY = "lagoon-intro-seen";

export interface LagoonLabels {
  place: string;
  localTime: string;
  chosenTime: string;
  sunrise: string;
  sunset: string;
  scrub: string;
  hint: string;
  now: string;
  // Templates with {sunrise}, {sunset} and {minutes}.
  phrases: Record<SunPhase, string>;
}

interface LagoonProps {
  labels: LagoonLabels;
  // Shown where WebGL is missing, and until the first frame is drawn.
  still: ReactNode;
  // Title and booking button, set in the water at the foot of the first screen.
  foot: ReactNode;
  // What scrolls through the water after the first screen.
  children: ReactNode;
}

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
const smoothstep = (from: number, to: number, value: number): number => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};
const fill = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
const minuteOfDay = (date: Date): number =>
  ((Math.floor(date.getTime() / MINUTE_MS) + SAINTE_ANNE.utcOffsetHours * 60) % DAY_MINUTES + DAY_MINUTES) % DAY_MINUTES;

// On a wide screen the low sun is kept to the right of the words, `aside` degrees from the centre.
function lookAt(azimuth: number, elevation: number, aside: number): number {
  const followsSun = smoothstep(-14, -4, elevation) * smoothstep(40, 15, elevation);
  return SEAWARD + (clamp(azimuth, EAST_LIMIT, WEST_LIMIT) - aside - SEAWARD) * followsSun;
}

// The lagoon in the light of the hour it is at Sainte-Anne. Dragging the sun changes the hour; scrolling dives under the surface.
export function Lagoon({ labels, still, foot, children }: LagoonProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLTimeElement>(null);
  const modeRef = useRef<HTMLSpanElement>(null);
  const phraseRef = useRef<HTMLParagraphElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const sunriseRef = useRef<HTMLSpanElement>(null);
  const sunsetRef = useRef<HTMLSpanElement>(null);
  const chosenRef = useRef<number | null>(null);
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    let renderer: ReturnType<typeof createLagoonRenderer> = null;
    try {
      renderer = createLagoonRenderer(canvas);
    } catch (error) {
      console.error(error);
      renderer = null;
    }

    const { body } = document;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let introStart: number | null = null;
    try {
      if (!still && !sessionStorage.getItem(INTRO_SEEN_KEY)) {
        sessionStorage.setItem(INTRO_SEEN_KEY, "1");
        introStart = performance.now();
      }
    } catch {}

    let yaw: number | null = null;
    let pointer = 0;
    let shownMinute = -1;
    let shownMode = "";
    let frameId = 0;
    let visible = true;

    const writeClock = (scene: Date, chosen: boolean) => {
      const minute = Math.floor(scene.getTime() / MINUTE_MS);
      const mode = chosen ? "chosen" : "local";
      if (minute === shownMinute && mode === shownMode) return;
      shownMinute = minute;
      shownMode = mode;

      const moment = sunMoment(scene);
      const day = sunDay(scene);
      const sunrise = clockTime(moment.sunrise);
      const sunset = clockTime(moment.sunset);
      if (timeRef.current) {
        timeRef.current.textContent = clockTime(scene);
        timeRef.current.dateTime = scene.toISOString();
      }
      if (modeRef.current) modeRef.current.textContent = chosen ? labels.chosenTime : labels.localTime;
      if (phraseRef.current) {
        phraseRef.current.textContent = fill(labels.phrases[moment.phase], { sunrise, sunset, minutes: String(moment.minutesLeft) });
      }
      for (const [mark, event] of [[sunriseRef.current, day.sunrise], [sunsetRef.current, day.sunset]] as const) {
        if (!mark) continue;
        mark.style.left = `${(minuteOfDay(event) / DAY_MINUTES) * 100}%`;
        if (mark.lastElementChild) mark.lastElementChild.textContent = clockTime(event);
      }
      if (rangeRef.current && !chosen) rangeRef.current.value = String(minuteOfDay(scene));
      root.dataset.scrubbed = String(chosen);
      root.dataset.ready = "true";
    };

    const draw = (clock: number) => {
      let offset = 0;
      if (introStart !== null) {
        const progress = clamp((clock - introStart) / (INTRO_SECONDS * 1000), 0, 1);
        offset = -INTRO_SPAN_MS * Math.pow(1 - progress, 3);
        if (progress === 1) introStart = null;
      }
      const chosen = chosenRef.current;
      const scene = new Date(chosen ?? Date.now() + offset);
      writeClock(scene, chosen !== null);

      const rect = root.getBoundingClientRect();
      const screen = window.innerHeight;
      const scrolled = clamp(-rect.top / screen, 0, 2);
      // At rest the surface sits just above the title set in the water; scrolling raises it past the top.
      const footTop = footRef.current ? footRef.current.getBoundingClientRect().top - rect.top : screen * 0.85;
      const resting = 1 - (2 * (footTop - 20)) / screen;
      const waterline = resting + (SUBMERGED - resting) * smoothstep(0.02, 1, scrolled);
      // Clear over the open view, a dark band once words scroll under it, white again past the lagoon.
      body.dataset.header = rect.bottom <= 80 ? "solid" : scrolled > HEADER_BAND_AFTER ? "deep" : "hero";

      const sun = sunPosition(scene);
      const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      const aside = aspect > 1 ? Math.atan(SUN_ASIDE * aspect * TAN_HALF_VIEW) / RAD : 0;
      const target = lookAt(sun.azimuth, sun.elevation, aside) + pointer * POINTER_SWAY;
      yaw = yaw === null || still || introStart !== null ? target : yaw + (target - yaw) * 0.05;
      renderer?.draw({
        seconds: clock / 1000,
        sunAzimuth: sun.azimuth,
        sunElevation: sun.elevation,
        yaw,
        waterline,
        horizon: HORIZON,
        textHalfWidth: Math.min(TEXT_HALF_WIDTH, aspect),
      });
      if (renderer) root.dataset.live = "true";
    };

    const loop = (clock: number) => {
      draw(clock);
      if (!still && visible) frameId = requestAnimationFrame(loop);
    };
    const redraw = () => {
      if (still || !visible) draw(performance.now());
    };
    redrawRef.current = redraw;

    const onResize = () => {
      renderer?.resize();
      redraw();
    };
    const onPointer = (event: PointerEvent) => {
      pointer = (event.clientX / window.innerWidth) * 2 - 1;
    };
    const observer = new IntersectionObserver(([entry]) => {
      const wasVisible = visible;
      visible = entry.isIntersecting;
      if (!visible) body.dataset.header = "solid";
      if (visible && !wasVisible && !still) frameId = requestAnimationFrame(loop);
    });
    observer.observe(root);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", redraw, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    // Under reduced motion the clock still has to follow the minutes.
    const ticker = window.setInterval(redraw, 5_000);
    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      window.clearInterval(ticker);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("pointermove", onPointer);
      renderer?.dispose();
      delete body.dataset.header;
    };
  }, [labels]);

  const choose = (minute: number | null) => {
    if (minute === null) {
      chosenRef.current = null;
    } else {
      const today = Math.floor((Date.now() + SAINTE_ANNE.utcOffsetHours * 3_600_000) / (DAY_MINUTES * MINUTE_MS));
      chosenRef.current = (today * DAY_MINUTES + minute - SAINTE_ANNE.utcOffsetHours * 60) * MINUTE_MS;
    }
    redrawRef.current();
  };

  return (
    <div ref={rootRef} className="lagoon" data-ready="false" data-live="false" data-scrubbed="false">
      <div className="lagoon-view">
        {still}
        <canvas ref={canvasRef} className="lagoon-canvas" aria-hidden="true" />
      </div>

      <section className="lagoon-copy hero">
        <div className="lagoon-sky">
          <p className="label">
            {labels.place} <span aria-hidden="true">·</span> <span ref={modeRef}>{labels.localTime}</span>
          </p>
          <p className="sun-time">
            <time ref={timeRef} />
          </p>
          <p ref={phraseRef} className="sun-phrase" aria-live="polite" />
          <div className="sun-scrub">
            <input
              ref={rangeRef}
              type="range"
              min={0}
              max={DAY_MINUTES - 1}
              step={5}
              defaultValue={0}
              aria-label={labels.scrub}
              onInput={(event) => choose(Number(event.currentTarget.value))}
            />
            <span ref={sunriseRef} className="sun-tick label">
              <span className="sr-only">{labels.sunrise} </span>
              <span />
            </span>
            <span ref={sunsetRef} className="sun-tick label">
              <span className="sr-only">{labels.sunset} </span>
              <span />
            </span>
          </div>
          <p className="sun-hint label">
            <span className="sun-hint-text">{labels.hint}</span>
            <button type="button" className="sun-now label" onClick={() => choose(null)}>
              {labels.now}
            </button>
          </p>
        </div>
        <div ref={footRef} className="lagoon-foot">
          {foot}
        </div>
      </section>

      {children}
    </div>
  );
}
