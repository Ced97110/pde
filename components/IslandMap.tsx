"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { distances } from "@/content/distances";
import { HOME, mapPlaces } from "@/content/map";
import { MapLoader } from "@/components/MapLoader";
import { PlacePhotos } from "@/components/PlacePhotos";
import { placeCards } from "@/content/placeCards";
import { DownloadError } from "@/lib/map3d/download";
import type { MapScene } from "@/lib/map3d/scene";
import { typographic } from "@/lib/typography";

interface IslandMapProps {
  locale: Locale;
  text: Dictionary["map"];
  labels: Dictionary["distances"];
}

const HOME_ID = "home";
// After this long the visitor is told that the connection is slow, not the site stuck.
const SLOW_AFTER = 5000;
const SCRIPT_LIMIT = 30_000;

// The 3D map is the menu of the places the owner names: choosing one dives on it from the sky.
export function IslandMap({ locale, text, labels }: IslandMapProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  // How far the loading has come, in hundredths; null until the first byte.
  const [progress, setProgress] = useState<number | null>(null);
  const [isSlow, setIsSlow] = useState(false);
  // The network gave up, several tries included: the visitor may start again.
  const [isUnreachable, setIsUnreachable] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // The place the camera has reached. Its pictures and words are in the page from the click, but show when the dive ends.
  const [reached, setReached] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<MapScene | null>(null);
  const view = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  // The place chosen before the scene was ready.
  const chosen = useRef<string | null>(null);

  useEffect(() => {
    let isCancelled = false;
    const element = canvas.current;
    if (!element) return;
    // The scene loads two screens before the map comes into view, not with the page: the map is there on arrival.
    const leaving = new AbortController();
    let slowness: ReturnType<typeof setTimeout>;
    const start = () => {
      slowness = setTimeout(() => setIsSlow(true), SLOW_AFTER);
      // A script that never comes would say nothing: it is given a limit.
      let limit: ReturnType<typeof setTimeout>;
      const late = new Promise<never>((_, reject) => (limit = setTimeout(() => reject(new DownloadError("scene")), SCRIPT_LIMIT)));
      const script = import("@/lib/map3d/scene").catch(() => Promise.reject(new DownloadError("scene")));
      Promise.race([script, late])
        .finally(() => clearTimeout(limit))
        .then(({ createMapScene }) =>
          createMapScene({
            canvas: element,
            signal: leaving.signal,
            onProgress: (share) => !isCancelled && setProgress(Math.round(share * 100)),
            onReady: () => !isCancelled && setIsReady(true),
            onArrive: (id) => !isCancelled && setReached(id),
            onFrame(positions) {
              for (const marker of view.current?.querySelectorAll<HTMLElement>("[data-marker]") ?? []) {
                const position = positions[marker.dataset.marker!];
                if (!position) {
                  marker.style.visibility = "hidden";
                  continue;
                }
                marker.style.transform = `translate(${position.x}px, ${position.y}px)`;
                marker.style.visibility = position.isVisible ? "visible" : "hidden";
              }
            },
          }),
        )
        .then((created) => {
          if (isCancelled) return created.dispose();
          scene.current = created;
          // A handle for taking pictures of a dive stopped half-way: islandMap.hold(0.5). Never on the real site.
          if (process.env.NODE_ENV !== "production") Object.assign(window, { islandMap: created });
          if (!chosen.current) return;
          created.select(chosen.current, true);
          created.cover(true);
        })
        // Without WebGL a still picture takes the place of the map, and every place remains readable in the list.
        .catch((reason) => {
          if (isCancelled) return;
          leaving.abort();
          if (reason instanceof DownloadError) setIsUnreachable(true);
          else setIsFailed(true);
        })
        .finally(() => clearTimeout(slowness));
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start();
      },
      { rootMargin: "200% 0px" },
    );
    observer.observe(element);
    return () => {
      isCancelled = true;
      leaving.abort();
      clearTimeout(slowness);
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setIsUnreachable(false);
    setIsSlow(false);
    setProgress(null);
    setAttempt((count) => count + 1);
  }, []);
  // The network is back: no need to wait for a click.
  useEffect(() => {
    if (!isUnreachable) return;
    window.addEventListener("online", retry, { once: true });
    return () => window.removeEventListener("online", retry);
  }, [isUnreachable, retry]);

  // The pictures hide the map once the camera has arrived.
  useEffect(() => scene.current?.cover(Boolean(selected) && reached === selected), [selected, reached]);

  // The photographs cover the whole screen: meanwhile the page behind them neither scrolls nor takes the keyboard.
  const stage = useRef<HTMLDivElement>(null);
  const isCovering = Boolean(selected) && reached === selected;
  useEffect(() => {
    if (!isCovering || !stage.current) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    const silenced: HTMLElement[] = [];
    for (let element: HTMLElement = stage.current; element.parentElement && element !== document.body; element = element.parentElement) {
      for (const sibling of element.parentElement.children) {
        if (sibling === element || !(sibling instanceof HTMLElement) || sibling.inert) continue;
        sibling.inert = true;
        silenced.push(sibling);
      }
    }
    return () => {
      root.style.overflow = overflow;
      for (const element of silenced) element.inert = false;
    };
  }, [isCovering]);

  const point = (id: string | null) => {
    setPointed(id);
    scene.current?.point(id);
  };

  const choose = (id: string | null) => {
    setSelected(id);
    point(null);
    chosen.current = id;
    const isInstant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Without a dive to wait for, the card shows at once.
    setReached(isInstant || !scene.current ? id : null);
    scene.current?.select(id, isInstant);
    // The strip follows the choice, also when it was made on the map. Only the strip scrolls, never the page.
    const strip = list.current;
    const button = id ? strip?.querySelector<HTMLElement>(`[data-place="${id}"]`) : null;
    if (strip && button) strip.scrollTo({ left: button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2, behavior: isInstant ? "instant" : "smooth" });
  };

  // Back to the map: the keyboard goes on from the place that was open, whose button is still there.
  const comeBack = () => {
    list.current?.querySelector<HTMLElement>(`[data-place="${selected}"]`)?.focus({ preventScroll: true });
    choose(null);
  };

  const places = distances.flatMap(({ minutes, mode, place, text: about, places: ids }) =>
    ids.map((id) => {
      const isGrouped = ids.length > 1;
      const named = isGrouped ? text.places[id as keyof typeof text.places] : null;
      const { kilometres } = mapPlaces.find((entry) => entry.id === id)!;
      const duration = mode === "door" ? text.atTheDoor : `${minutes} min ${labels[mode]}`;
      const time = isGrouped ? null : duration;
      const road = kilometres && kilometres >= 1 ? text.byRoad.replace("{km}", kilometres.toLocaleString(locale, { maximumFractionDigits: 1 })) : null;
      return { id, name: named ? named.name : place[locale], about: named ? named.text : about[locale], time, road, group: isGrouped ? `${place[locale]} · ${minutes} min` : null };
    }),
  );
  const current = places.find(({ id }) => id === selected);
  // The straight distance from the house to the place the pointer is on, on the sphere.
  const chosenPlace = mapPlaces.find(({ id }) => id === pointed);
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const straight = chosenPlace
    ? 2 * 6371 * Math.asin(Math.sqrt(Math.sin(radians(chosenPlace.latitude - HOME.latitude) / 2) ** 2 + Math.cos(radians(HOME.latitude)) * Math.cos(radians(chosenPlace.latitude)) * Math.sin(radians(chosenPlace.longitude - HOME.longitude) / 2) ** 2))
    : 0;

  return (
    <div className="island" data-ready={isReady || undefined} data-failed={isFailed || undefined} onKeyDown={(event) => event.key === "Escape" && selected && comeBack()}>
      {/* The pictures of the chosen place cover the whole screen; the strip of places stays written over them, at its foot. */}
      <div ref={stage} className="island-stage">
        {current && (
          <div className="island-card" data-shown={reached === current.id || undefined} aria-live="polite">
            <PlacePhotos key={current.id} photos={placeCards[current.id].photos} locale={locale} text={text} onBack={comeBack}>
              <h3 className="island-name title-type">{typographic(current.name)}</h3>
              {/* The owner's own words first, then what a visitor may want to know. */}
              <p className="island-lead">{typographic(current.about)}</p>
              <p>{typographic(placeCards[current.id].summary[locale])}</p>
              <p className="island-facts">{[current.time, current.road].filter(Boolean).join(" · ")}</p>
              {placeCards[current.id].page && (
                <a className="island-page" href={placeCards[current.id].page![locale] ?? placeCards[current.id].page!.en} target="_blank" rel="noopener noreferrer">
                  {typographic(placeCards[current.id].page![locale] ? text.page : text.pageInEnglish)}
                </a>
              )}
            </PlacePhotos>
          </div>
        )}
      <div ref={view} className="island-view">
        <MapLoader text={text} progress={progress} isSlow={isSlow} isUnreachable={isUnreachable} isActive={!isReady && !isFailed} onRetry={retry} />
        {/* The stills never show before the 3D map: they only stand in for it where it cannot be drawn. */}
        {isFailed && <MapStill alt={typographic(text.stillAlt)} />}
        <noscript>
          <MapStill alt={typographic(text.stillAlt)} />
        </noscript>
        <canvas ref={canvas} className="island-canvas" role="img" aria-label={typographic(text.stillAlt)} />
        <div className="island-markers" aria-hidden="true">
          <span data-marker={HOME_ID} className="island-marker island-home">
            <Pin />
            <span className="island-tag">{typographic(text.home)}</span>
          </span>
          <span data-marker="arc" className="island-arc">
            {typographic(text.straight.replace("{km}", straight.toLocaleString(locale, { maximumFractionDigits: 0 })))}
          </span>
          {places.map(({ id, name }) => (
            <button key={id} data-marker={id} type="button" tabIndex={-1} className="island-marker" data-selected={id === selected || undefined} onClick={() => choose(id)} onPointerEnter={() => point(id)} onPointerLeave={() => point(null)}>
              <Pin />
              <span className="island-tag">{typographic(name)}</span>
            </button>
          ))}
        </div>

        {/* The map fills the section: the place chosen is told over it, and the places run in one strip along its foot. */}
        <div className="island-panel">
          {/* Without the map, nothing dives. */}
          {!current && !isUnreachable && <p className="island-hint">{typographic(text.hint)}</p>}
          <ul ref={list} className="island-list">
            {places.map(({ id, name, time, group }) => (
              <li key={id}>
                <button type="button" data-place={id} aria-pressed={id === selected} onClick={() => choose(id === selected ? null : id)} onPointerEnter={() => point(id)} onPointerLeave={() => point(null)} onFocus={() => point(id)} onBlur={() => point(null)}>
                  <span>{typographic(name)}</span>
                  <span className="island-time">{typographic(time ?? group!)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      </div>
      <p className="island-credit">{text.credit}</p>
    </div>
  );
}

// Upright screens look down more steeply, so they have a still of their own.
function MapStill({ alt }: { alt: string }) {
  return (
    <picture>
      <source media="(orientation: portrait)" srcSet="/map/overview-portrait.webp" width={975} height={2660} />
      <img className="island-still" src="/map/overview.webp" alt={alt} width={1680} height={984} />
    </picture>
  );
}

// A white pin with a little volume: lit from the upper left, darker towards its point.
function Pin() {
  return (
    <svg className="island-pin" viewBox="0 0 24 32" aria-hidden="true">
      <defs>
        <radialGradient id="island-pin-light" cx="36%" cy="26%" r="80%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#eef3f4" />
          <stop offset="1" stopColor="#b9c9cc" />
        </radialGradient>
      </defs>
      <ellipse cx="12" cy="31" rx="5" ry="1.5" fill="rgb(4 24 31 / 0.35)" />
      <path d="M12 31C12 31 2 18.5 2 11.5a10 10 0 0 1 20 0C22 18.5 12 31 12 31Z" fill="url(#island-pin-light)" stroke="rgb(255 255 255 / 0.9)" strokeWidth="0.75" />
      <circle className="island-pin-heart" cx="12" cy="11.5" r="4" strokeWidth="1" />
    </svg>
  );
}
