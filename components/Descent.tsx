"use client";

import { Figtree } from "next/font/google";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import type { Locale } from "@/content/dictionaries";
import { locales } from "@/content/dictionaries";
import { descent, unitColours } from "@/content/descent";
import type { DescentScene } from "@/lib/descent/scene";
import type { DescentSound } from "@/lib/descent/sound";
import { PAGE_SCREENS, STEPS, follow, mix, positionAt, restingStep, screensFor, smoothstep } from "@/lib/descent/timeline";
import type { MapScene } from "@/lib/map3d/scene";

// One face for the whole opening, in three weights.
const face = Figtree({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-descent" });

type Phase = "gate" | "card" | "gathering" | "descent" | "rising" | "map" | "entering" | "stills";

const GATHER_SECONDS = 2.8;
const RISE_SECONDS = 7;
// The rise ends inside the cloud, where its cover is whole.
const RISE_TO = 1.5;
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
  const [phase, setPhase] = useState<Phase>("gate");
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [resting, setResting] = useState<number | null>(null);
  // The text on screen: it stays while it fades out, and its words light again each time it comes back.
  const [told, setTold] = useState({ step: 0, turn: 0 });
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isReminded, setIsReminded] = useState(false);
  const [isMapReady, setIsMapReady] = useState(false);
  const [veil, setVeil] = useState<{ colour: string; state: "in" | "out"; seconds: number } | null>(null);

  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mapCanvas = useRef<HTMLCanvasElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const scene = useRef<DescentScene | null>(null);
  const sound = useRef<DescentSound | null>(null);
  const map = useRef<MapScene | null>(null);
  const smooth = useRef<{ raf(time: number): void; scrollTo(target: number): void; destroy(): void } | null>(null);
  const shown = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const spin = useRef(0);
  const mapIsReady = useRef(false);

  // The scene is prepared behind the first screens; the start button waits for it.
  useEffect(() => {
    let isCancelled = false;
    let created: DescentScene | null = null;
    import("@/lib/descent/scene")
      .then(({ createDescentScene }) => createDescentScene(canvas.current!))
      .then((ready) => {
        if (isCancelled) return ready.dispose();
        created = ready;
        scene.current = ready;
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
      scene.current = null;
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

  useEffect(() => {
    if (phase !== "descent" || isCalm()) return;
    let isCancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (isCancelled) return;
      const lenis = new Lenis({ autoRaf: false });
      smooth.current = { raf: (time) => lenis.raf(time), scrollTo: (target) => lenis.scrollTo(target), destroy: () => lenis.destroy() };
    });
    return () => {
      isCancelled = true;
      smooth.current?.destroy();
      smooth.current = null;
    };
  }, [phase]);

  // Every picture is computed from the position shown, which follows the scroll.
  useEffect(() => {
    if (!isReady || (phase !== "gathering" && phase !== "descent" && phase !== "rising")) return;
    const stage = scene.current!;
    const began = performance.now();
    const from = shown.current;
    let last = began;
    let frame = 0;
    let rested: number | null = null;
    let nearest = -1;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = Math.min(0.1, (now - last) / 1000);
      const since = (now - began) / 1000;
      last = now;
      let reveal = 1;
      let asked = shown.current;
      if (phase === "gathering") {
        reveal = Math.min(1, since / GATHER_SECONDS);
        if (counter.current) counter.current.textContent = String(Math.round(smoothstep(0, 1, reveal) * 100));
        if (reveal >= 1) setPhase("descent");
      } else if (phase === "descent") {
        smooth.current?.raf(now);
        asked = positionAt(window.scrollY / window.innerHeight);
        shown.current = follow(shown.current, asked, elapsed);
      } else {
        const share = Math.min(1, since / RISE_SECONDS);
        shown.current = mix(from, RISE_TO, smoothstep(0, 1, share));
        // The clouds open on the island once it is ready, or at the latest a few seconds later.
        if (share >= 1 && (mapIsReady.current || since > RISE_SECONDS + 4)) setPhase("map");
      }
      stage.render({ p: shown.current, seconds: now / 1000, elapsed, pointer: pointer.current, reveal, spin: spin.current });
      sound.current?.tune(shown.current);
      // Read by the capture scripts, to know when a position has been reached.
      if (root.current) root.current.dataset.p = shown.current.toFixed(3);

      const rest = phase === "descent" ? restingStep(shown.current, asked) : null;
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
      setResting(null);
    };
  }, [phase, isReady]);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: (event.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // The island is fetched during the descent and built during the rise.
  useEffect(() => {
    if (seen < 3) return;
    void import("@/lib/map3d/scene");
    for (const file of ["terrain-4096.jpg", "shade-dusk.jpg", "coast.png"]) new Image().src = `/map/${file}`;
  }, [seen]);

  const wantsMap = phase === "rising" || phase === "map" || phase === "entering";
  useEffect(() => {
    if (!wantsMap) return;
    let isCancelled = false;
    let created: MapScene | null = null;
    const ready = () => {
      mapIsReady.current = true;
      if (!isCancelled) setIsMapReady(true);
    };
    import("@/lib/map3d/scene")
      .then(({ createMapScene }) => createMapScene({ canvas: mapCanvas.current!, onFrame: () => undefined, onReady: ready, onArrive: () => undefined }))
      .then((built) => {
        if (isCancelled) return built.dispose();
        created = built;
        map.current = built;
      })
      // Without the island the choice of an apartment still works.
      .catch(ready);
    return () => {
      isCancelled = true;
      created?.dispose();
      map.current = null;
      mapIsReady.current = false;
      setIsMapReady(false);
    };
  }, [wantsMap]);

  // A reminder, five seconds after the last word, for a visitor who has stopped.
  useEffect(() => {
    if (resting === null || resting >= STEPS - 1) return;
    const words = text.steps[resting].text.split(" ").length;
    const timer = setTimeout(() => setIsReminded(true), (ENTRANCE_SECONDS + words / WORDS_A_SECOND + REMIND_AFTER_SECONDS) * 1000);
    return () => {
      clearTimeout(timer);
      setIsReminded(false);
    };
  }, [resting, text]);

  const choose = (withSound: boolean) => {
    if (withSound) {
      void import("@/lib/descent/sound").then(({ createDescentSound }) => {
        sound.current = createDescentSound();
        sound.current?.mute(false);
        sound.current?.tune(shown.current);
      });
      setIsMuted(false);
    }
    setPhase("card");
  };
  useEffect(() => () => sound.current?.dispose(), []);

  const toggleSound = async () => {
    if (!sound.current) sound.current = (await import("@/lib/descent/sound")).createDescentSound();
    sound.current?.mute(!isMuted);
    sound.current?.tune(shown.current);
    setIsMuted(!isMuted);
  };

  const start = () => {
    window.scrollTo(0, 0);
    shown.current = 0;
    setPhase(hasFailed ? "stills" : "gathering");
  };

  const goTo = (target: number) => {
    const top = screensFor(target) * window.innerHeight;
    if (smooth.current) smooth.current.scrollTo(top);
    else window.scrollTo({ top, behavior: isCalm() ? "instant" : "smooth" });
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

  // On the last step the starfish turns under the finger.
  const drag = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (resting !== STEPS - 1) return;
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    let from = event.clientX;
    const move = (moved: PointerEvent) => {
      spin.current += (moved.clientX - from) * 0.012;
      from = moved.clientX;
    };
    const stop = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", stop);
      target.removeEventListener("pointercancel", stop);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", stop);
    target.addEventListener("pointercancel", stop);
  };

  const isFalling = phase === "gathering" || phase === "descent" || phase === "rising";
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
              <p>{entry.text}</p>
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
      {(phase === "gathering" || phase === "descent") && <div className="descent-track" style={{ height: `${PAGE_SCREENS * 100}vh` }} />}
      <canvas ref={mapCanvas} className="descent-map" data-ready={isMapReady || undefined} aria-hidden="true" />
      <canvas ref={canvas} className="descent-stage" data-grab={isLast || undefined} aria-hidden="true" onPointerDown={drag} />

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
            {told.step === STEPS - 1 && (
              // eslint-disable-next-line @next/next/no-img-element -- a small round picture, already light
              <img className="descent-photo" src="/images/aube/cocotier.jpg" alt="" width={160} height={160} />
            )}
            <p className="descent-name">{current.name}</p>
            <p key={told.turn}>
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

          {isReminded && (
            <button type="button" className="descent-remind descent-pill" onClick={() => setIsReminded(false)}>
              {text.scroll}
            </button>
          )}
          {phase === "gathering" && (
            <p className="descent-count" aria-hidden="true">
              <span ref={counter}>0</span>
            </p>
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
          {isLast && (
            <button type="button" className="descent-pill" onClick={() => setPhase("rising")}>
              {text.toMap}
            </button>
          )}
          {phase === "map" && (
            <button type="button" className="descent-pill" onClick={again}>
              {text.again}
            </button>
          )}
          {phase !== "gate" && (
            <button type="button" className="descent-pill" aria-pressed={!isMuted} onClick={toggleSound}>
              {isMuted ? text.soundOff : text.soundOn}
            </button>
          )}
          <div className="descent-menu">{menu}</div>
        </div>
      </div>

      {(phase === "gate" || phase === "card") && (
        <div className="descent-card">
          {phase === "gate" ? (
            <div className="descent-gate">
              <div role="group" aria-label={text.chooseLanguage}>
                {locales.map((code) => (
                  <Link key={code} className="descent-pill" href={`/${code}/descente`} aria-current={code === locale ? "true" : undefined} lang={code}>
                    {descent[code].language}
                  </Link>
                ))}
              </div>
              <div>
                <button type="button" className="descent-pill" onClick={() => choose(true)}>
                  {text.withSound}
                </button>
                <button type="button" className="descent-pill" onClick={() => choose(false)}>
                  {text.withoutSound}
                </button>
              </div>
            </div>
          ) : (
            <div className="descent-intro">
              <p className="descent-title">{text.title}</p>
              <p>{text.from}</p>
              <p>{text.to}</p>
              <button type="button" className="descent-pill" disabled={!isReady && !hasFailed} onClick={start}>
                {isReady || hasFailed ? text.start : text.preparing}
              </button>
            </div>
          )}
        </div>
      )}

      {veil && <div className="descent-veil" data-state={veil.state} style={{ background: veil.colour, animationDuration: `${veil.seconds}s` }} onAnimationEnd={() => veil.state === "out" && setVeil(null)} />}
    </div>
  );
}
