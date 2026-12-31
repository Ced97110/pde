"use client";

import { Figtree } from "next/font/google";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Locale } from "@/content/dictionaries";
import { locales } from "@/content/dictionaries";
import { descent, unitColours } from "@/content/descent";
import type { DescentScene } from "@/lib/descent/scene";
import { EXIT, PAGE_SCREENS, FILM_FROM, STEPS, fallAt, filmSpeed, follow, landingAt, positionAt, restingStep, screensFor } from "@/lib/descent/timeline";
import type { MapScene } from "@/lib/map3d/scene";

// One face for the whole opening, in three weights.
const face = Figtree({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-descent" });

type Phase = "card" | "descent" | "rising" | "map" | "entering" | "stills";

// Night has fallen on the last step: it gives way to the island at dusk once the island is ready.
const LEAVE_SECONDS = 1.2;
// The film waits this long after the visitor has scrolled by hand.
const HANDS_OFF_SECONDS = 4;
const FLIGHT_SECONDS = 4.6;
const SHORT_FLIGHT_SECONDS = 0.8;
const WORDS_A_SECOND = 3;
const ENTRANCE_SECONDS = 0.9;
const REMIND_AFTER_SECONDS = 5;
// Set on the way into an apartment, read on the way back and by the apartment's page.
export const RETURN_KEY = "descent:return";
export const ARRIVAL_KEY = "descent:arrival";

const isCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface DescentProps {
  locale: Locale;
  siteName: string;
  apartments: Array<{ slug: string; name: string }>;
  // The site's own menu button.
  menu: ReactNode;
}

export function Descent({ locale, siteName, apartments, menu }: DescentProps) {
  const text = descent[locale];
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("card");
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [resting, setResting] = useState<number | null>(null);
  // The text on screen: it stays while it fades out, and its words light again each time it comes back.
  const [told, setTold] = useState({ step: 0, turn: 0 });
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState(0);
  // The card stays a moment over the scene it gives way to.
  const [isLeavingCard, setIsLeavingCard] = useState(false);
  const [isReminded, setIsReminded] = useState(false);
  // After the landing the photographs play by themselves; the visitor can stop the film.
  const [isPaused, setIsPaused] = useState(false);
  const [isFilm, setIsFilm] = useState(false);
  const paused = useRef(false);
  const handsOffAt = useRef(0);
  const wantsLead = useRef(false);
  const [veil, setVeil] = useState<{ colour: string; state: "in" | "out"; seconds: number } | null>(null);

  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mapCanvas = useRef<HTMLCanvasElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const scene = useRef<DescentScene | null>(null);
  const map = useRef<MapScene | null>(null);
  const shown = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });

  // The scene is prepared behind the first screens; the start button waits for it.
  useEffect(() => {
    let isCancelled = false;
    let created: DescentScene | null = null;
    let built: MapScene | null = null;
    // The photographs, and under them the island's own map, which the descent comes down on.
    const island = new Promise<MapScene>((resolve, reject) => {
      import("@/lib/map3d/scene")
        .then(({ createMapScene }) => createMapScene({ canvas: mapCanvas.current!, onFrame: () => undefined, onReady: () => undefined, onArrive: () => undefined, isFacing: true }))
        .then(resolve, reject);
    });
    Promise.all([import("@/lib/descent/scene").then(({ createDescentScene }) => createDescentScene(canvas.current!)), island])
      .then(([ready, land]) => {
        if (isCancelled) return void (ready.dispose(), land.dispose());
        created = ready;
        built = land;
        scene.current = ready;
        map.current = land;
        setIsReady(true);
      })
      // Without WebGL the same story is told with still pictures.
      .catch(() => !isCancelled && setHasFailed(true));
    const resize = () => scene.current?.resize();
    window.addEventListener("resize", resize);
    // Coming back from an apartment: straight to the view of the island.
    const colour = sessionStorage.getItem(RETURN_KEY);
    if (colour) {
      sessionStorage.removeItem(RETURN_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the browser's storage, which the server cannot know
      setVeil({ colour, state: "out", seconds: 1 });
      setPhase("map");
    }
    return () => {
      isCancelled = true;
      window.removeEventListener("resize", resize);
      created?.dispose();
      built?.dispose();
      scene.current = null;
      map.current = null;
      setIsReady(false);
    };
  }, []);

  // The site's header and footer step aside while this page is the one on screen. Next keeps a page left
  // behind hidden in the document: the mark is taken off then, or the next page would lose its header.
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    element.dataset.live = "";
    return () => {
      delete element.dataset.live;
    };
  }, [phase]);

  // The page only scrolls during the descent itself.
  useEffect(() => {
    if (phase === "descent" || phase === "stills") return;
    document.documentElement.classList.add("descent-locked");
    return () => document.documentElement.classList.remove("descent-locked");
  }, [phase]);

  const scrollToScreens = (screens: number, isImmediate: boolean) => {
    const top = screens * window.innerHeight;
    window.scrollTo({ top, behavior: isImmediate || isCalm() ? "instant" : "smooth" });
  };

  // Every picture is computed from the position shown, which follows the scroll.
  useEffect(() => {
    if (!isReady || (phase !== "descent" && phase !== "rising")) return;
    const stage = scene.current!;
    const land = map.current!;
    const sheet = canvas.current!;
    land.sleep(false);
    if (phase === "rising") land.scrub(null, 0);
    const began = performance.now();
    let last = began;
    let frame = 0;
    let rested: number | null = null;
    let nearest = -1;
    let reel = -1;
    // Where the film last left the page, and until when it gives way.
    let wrote = -1;
    let yieldUntil = 0;
    let wasFilm = false;
    // A hand on the page stops the film for a few seconds.
    const lead = () => (handsOffAt.current = performance.now() + HANDS_OFF_SECONDS * 1000);
    const keys = (event: KeyboardEvent) => /^(Arrow|Page|Home|End| )/.test(event.key) && lead();
    window.addEventListener("wheel", lead, { passive: true });
    window.addEventListener("touchstart", lead, { passive: true });
    window.addEventListener("touchmove", lead, { passive: true });
    window.addEventListener("keydown", keys);
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = Math.min(0.1, (now - last) / 1000);
      const since = (now - began) / 1000;
      last = now;
      const screens = window.scrollY / window.innerHeight;
      let asked = shown.current;
      if (phase === "descent") {
        if (wantsLead.current) {
          wantsLead.current = false;
          lead();
        }
        // The film: the page scrolls by itself, unless the visitor has just taken the lead.
        // The fall itself is not held by the hand: the visitor is carried down.
        // The page moved without the film and without a wheel, a finger or a key (the scroll bar, a jump): the film
        // gives way at once, even during the fall, or it would cancel that move.
        const isInput = now < handsOffAt.current - (HANDS_OFF_SECONDS - 0.3) * 1000;
        if (wrote >= 0 && Math.abs(window.scrollY - wrote) > 1.5 && !isInput) yieldUntil = now + HANDS_OFF_SECONDS * 1000;
        const isHeld = paused.current || now < yieldUntil || (now < handsOffAt.current && screens >= FILM_FROM);
        const speed = isHeld || isCalm() ? 0 : filmSpeed(screens, (index) => text.steps[index].text.split(" ").length);
        wrote = -1;
        if (speed) {
          reel = Math.abs(reel - screens) < 0.05 ? reel + speed * elapsed : screens + speed * elapsed;
          scrollToScreens(reel, true);
          wrote = window.scrollY;
        }
        // No film for a visitor who asked for less motion, so no pause either.
        const inFilm = !isCalm() && filmSpeed(screens, () => 3) > 0;
        if (inFilm !== wasFilm) setIsFilm((wasFilm = inFilm));
        asked = positionAt(screens);
        shown.current = follow(shown.current, asked, elapsed);
      } else if (since > LEAVE_SECONDS) {
        setPhase("map");
      }
      // From the air the map alone is seen; then the first photograph comes over it, and the map rests.
      const landed = phase === "descent" ? landingAt(shown.current) : 1;
      sheet.style.opacity = String(landed);
      if (phase === "descent") {
        if (landed < 1) land.scrub("plage", fallAt(shown.current));
        else land.scrub(null, 0);
        land.sleep(landed === 1);
      }
      if (landed > 0) stage.render({ p: shown.current, elapsed, pointer: pointer.current });
      // Read by the capture scripts, to know when a position has been reached.
      if (root.current) root.current.dataset.p = shown.current.toFixed(3);

      const rest = phase === "descent" ? restingStep(shown.current, asked) : null;
      // After the last step the scroll goes on, and leads up to the island. A visitor who had thrown the page
      // to its end before the last step arrived is put back on it first, so that it is seen.
      if (rest === STEPS - 1 && screens >= EXIT) {
        if (rested === rest) setPhase("rising");
        else scrollToScreens(screensFor(STEPS - 1), true);
      }
      if (rest !== rested) {
        rested = rest;
        setResting(rest);
        if (rest !== null) {
          setTold(({ turn }) => ({ step: rest, turn: turn + 1 }));
          setSeen((most) => Math.max(most, rest));
        }
      }
      const near = Math.round(shown.current);
      if (near !== nearest) {
        nearest = near;
        setStep(near);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", lead);
      window.removeEventListener("touchstart", lead);
      window.removeEventListener("touchmove", lead);
      window.removeEventListener("keydown", keys);
      setIsFilm(false);
      sheet.style.opacity = "";
      land.scrub(null, 0);
      land.sleep(false);
      setResting(null);
    };
  }, [phase, isReady, text]);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: (event.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // A word wider than the screen (on a narrow phone) brings its sentence down to the size that holds it.
  useLayoutEffect(() => {
    // The still pictures show every sentence at once.
    const elements = phase === "stills" ? [...(root.current?.querySelectorAll<HTMLElement>(".descent-line") ?? [])] : line.current ? [line.current] : [];
    for (const element of elements) {
      element.style.fontSize = "";
      if (element.scrollWidth > element.clientWidth) element.style.fontSize = `${(parseFloat(getComputedStyle(element).fontSize) * element.clientWidth * 0.98) / element.scrollWidth}px`;
    }
  }, [told, phase]);

  // A reminder, five seconds after the last word, for a visitor who has stopped.
  useEffect(() => {
    if (resting === null) return;
    const words = text.steps[resting].text.split(" ").length;
    const timer = setTimeout(() => setIsReminded(true), (ENTRANCE_SECONDS + words / WORDS_A_SECOND + REMIND_AFTER_SECONDS) * 1000);
    return () => {
      clearTimeout(timer);
      setIsReminded(false);
    };
  }, [resting, text]);

  const start = () => {
    window.scrollTo(0, 0);
    shown.current = 0;
    setIsLeavingCard(!hasFailed);
    setPhase(hasFailed ? "stills" : "descent");
  };

  // On the hero, the first move down starts the fall; a move made before the scene is ready is remembered.
  const wantsStart = useRef(false);
  useEffect(() => {
    if (phase !== "card") return;
    const go = () => {
      wantsStart.current = true;
      if (isReady || hasFailed) start();
    };
    let touchedAt: number | null = null;
    const wheel = (event: WheelEvent) => event.deltaY > 0 && go();
    const keys = (event: KeyboardEvent) => ["ArrowDown", "PageDown", " "].includes(event.key) && !(event.target instanceof HTMLElement && event.target.closest("a, button")) && go();
    const touch = (event: TouchEvent) => (touchedAt = event.touches[0].clientY);
    const swipe = (event: TouchEvent) => touchedAt !== null && touchedAt - event.touches[0].clientY > 12 && go();
    if (wantsStart.current && (isReady || hasFailed)) go();
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("keydown", keys);
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", swipe, { passive: true });
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", keys);
      window.removeEventListener("touchstart", touch);
      window.removeEventListener("touchmove", swipe);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `start` only reads what is listed here
  }, [phase, isReady, hasFailed]);

  const goTo = (target: number) => {
    wantsLead.current = true;
    scrollToScreens(screensFor(target), false);
  };
  const togglePause = () => {
    paused.current = !paused.current;
    handsOffAt.current = 0;
    setIsPaused(paused.current);
  };

  const enter = (slug: string) => {
    const colour = unitColours[slug];
    const seconds = isCalm() ? SHORT_FLIGHT_SECONDS : FLIGHT_SECONDS;
    setPhase("entering");
    setVeil({ colour, state: "in", seconds });
    map.current?.select("plage", isCalm());
    setTimeout(() => {
      sessionStorage.setItem(RETURN_KEY, colour);
      sessionStorage.setItem(ARRIVAL_KEY, colour);
      router.push(`/${locale}/gites/${slug}`);
    }, seconds * 1000);
  };

  const again = () => {
    window.scrollTo(0, 0);
    shown.current = 0;
    setSeen(0);
    setPhase("descent");
  };

  const isFalling = phase === "descent" || phase === "rising";
  const isOverMap = phase === "map" || phase === "entering";
  const current = text.steps[told.step];
  const isLast = resting === STEPS - 1;

  if (phase === "stills") {
    return (
      <div ref={root} className={`descent descent-stills ${face.variable}`} data-live="">
        <h1 className="sr-only">{text.title}</h1>
        {text.steps.map((entry) => (
          <section key={entry.name} style={{ backgroundImage: `url(${entry.still})` }}>
            <div className="descent-shade" data-shown />
            <div className="descent-text" data-shown>
              <p className="descent-name">{entry.name}</p>
              <p className="descent-line">{entry.text}</p>
            </div>
          </section>
        ))}
        <div className="descent-top">
          <Link className="descent-pill" href={`/${locale}`}>
            {text.wholeSite}
          </Link>
          <div className="descent-menu">{menu}</div>
        </div>
      </div>
    );
  }

  return (
    <div ref={root} className={`descent ${face.variable}`} data-live="" data-phase={phase} data-ink={text.steps[step].isPale && isFalling ? "dark" : "pale"} data-step={step}>
      {/* The tall page exists only while the scroll drives the descent: elsewhere the page stands at its top. */}
      {phase === "descent" && <div className="descent-track" style={{ height: `${PAGE_SCREENS * 100}vh` }} />}
      <canvas ref={mapCanvas} className="descent-map" aria-hidden="true" />
      <canvas ref={canvas} className="descent-stage" aria-hidden="true" />

      {/* The whole story, for a screen reader: what is on screen below only lights its words one by one. */}
      <h1 className="sr-only">{text.title}</h1>
      <ol className="sr-only">
        {text.steps.map((entry) => (
          <li key={entry.name}>
            <h2>{entry.name}</h2>
            <p>{entry.text}</p>
          </li>
        ))}
      </ol>

      {isFalling && (
        <>
          <div className="descent-shade" data-shown={resting !== null || undefined} aria-hidden="true" />
          <div className="descent-text" data-shown={resting !== null || undefined} aria-hidden="true">
            <p className="descent-name">{current.name}</p>
            <p key={told.turn} ref={line} className="descent-line">
              {current.text.split(" ").map((word, index) => (
                <span key={index} className="descent-word" style={{ "--i": index } as CSSProperties}>
                  {word}{" "}
                </span>
              ))}
            </p>
          </div>

          <nav className="descent-rail" aria-label={text.stepLabel}>
            {text.steps.map((entry, index) => (
              <button key={entry.name} type="button" disabled={index > seen} aria-current={index === step ? "step" : undefined} aria-label={`${text.stepLabel} ${index + 1} : ${entry.name}`} onClick={() => goTo(index)}>
                <span />
              </button>
            ))}
          </nav>

          {/* At the centre, where the eye already is: the way on. Scrolling further does the same. */}
          {isLast ? (
            <button type="button" className="descent-next descent-pill" onClick={() => setPhase("rising")}>
              {text.toMap}
              <span aria-hidden="true">↑</span>
            </button>
          ) : (
            isReminded && (
              <button type="button" className="descent-remind descent-pill" onClick={() => setIsReminded(false)}>
                {text.scroll}
              </button>
            )
          )}
        </>
      )}

      {isOverMap && (
        <div className="descent-places" data-shown={phase === "map" || undefined}>
          <p className="descent-name">{text.mapTitle}</p>
          <div>
            {apartments.map(({ slug, name }) => (
              <button key={slug} type="button" className="descent-pill" onClick={() => enter(slug)} disabled={phase !== "map"}>
                <i style={{ background: unitColours[slug] }} />
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="descent-top">
        <Link className="descent-pill" href={`/${locale}`}>
          {siteName}
        </Link>
        <div className="descent-top-side">
          {phase === "descent" && isFilm && (
            <button type="button" className="descent-pill" aria-pressed={isPaused} onClick={togglePause}>
              {isPaused ? text.play : text.pause}
            </button>
          )}
          {phase === "map" && (
            <button type="button" className="descent-pill" onClick={again}>
              {text.again}
            </button>
          )}
          <div className="descent-menu">{menu}</div>
        </div>
      </div>

      {(phase === "card" || isLeavingCard) && (
        <div className="descent-card" data-leaving={isLeavingCard || undefined} onAnimationEnd={(event) => event.target === event.currentTarget && setIsLeavingCard(false)}>
          {/* The first picture of the scene, already in the page that the server sends. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- one fixed file, already at the size shown */}
          <img src="/images/hero/plage.jpg" alt="" fetchPriority="high" decoding="sync" />
          <div className="descent-intro">
            <p className="descent-title">{text.title}</p>
            <p>{text.from}</p>
            <p>{text.to}</p>
            <div className="descent-choices">
              <button type="button" className="descent-pill" disabled={(!isReady && !hasFailed) || isLeavingCard} onClick={start}>
                {isReady || hasFailed ? text.scroll : text.preparing}
              </button>
              <span role="group" aria-label={text.chooseLanguage}>
                {locales.map((code) => (
                  <Link key={code} className="descent-pill" href={`/${code}/descente`} aria-current={code === locale ? "true" : undefined} lang={code}>
                    {descent[code].language}
                  </Link>
                ))}
              </span>
            </div>
          </div>
        </div>
      )}

      {veil && <div className="descent-veil" data-state={veil.state} style={{ background: veil.colour, animationDuration: `${veil.seconds}s` }} onAnimationEnd={() => veil.state === "out" && setVeil(null)} />}
    </div>
  );
}
