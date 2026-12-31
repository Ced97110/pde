"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { distances } from "@/content/distances";
import { HOME, mapPlaces } from "@/content/map";
import { placeCards } from "@/content/placeCards";
import type { MapScene } from "@/lib/map3d/scene";
import { typographic } from "@/lib/typography";

interface IslandMapProps {
  locale: Locale;
  text: Dictionary["map"];
  labels: Dictionary["distances"];
}

const HOME_ID = "home";

// The 3D map is the menu of the places the owner names: choosing one dives on it from the sky.
export function IslandMap({ locale, text, labels }: IslandMapProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  // The place the camera has reached. The card is in the page from the click, but shows when the dive ends.
  const [reached, setReached] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<MapScene | null>(null);
  const view = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const card = useRef<HTMLDivElement>(null);
  // The place chosen before the scene was ready.
  const chosen = useRef<string | null>(null);

  useEffect(() => {
    let isCancelled = false;
    const element = canvas.current;
    if (!element) return;
    // The scene loads when the map comes on screen, not with the page.
    const start = () =>
      import("@/lib/map3d/scene")
        .then(({ createMapScene }) =>
          createMapScene({
            canvas: element,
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
          created.cover(coveredBy(card.current));
          if (chosen.current) created.select(chosen.current, true);
        })
        // Without WebGL the still picture and the list stay, and every place remains readable.
        .catch(() => undefined);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start();
      },
      { threshold: 0.1 },
    );
    observer.observe(element);
    return () => {
      isCancelled = true;
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  // On a phone the card stands across the top of the map: the scene centres the place in what is left below it.
  useLayoutEffect(() => {
    const element = card.current;
    if (!element) return;
    const measure = () => scene.current?.cover(coveredBy(element));
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [selected]);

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
    <div className="island" data-ready={isReady || undefined} onKeyDown={(event) => event.key === "Escape" && selected && choose(null)}>
      {/* The card of the chosen place stands clear of the road: above the map on a phone, in its upper corner on a wide screen. */}
      <div className="island-stage">
        {current && (
          <div ref={card} className="island-card" data-shown={reached === current.id || undefined} aria-live="polite">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small fixed picture, already sized for the card */}
            <img key={current.id} className="island-photo" src={`/map/photos/${current.id}.jpg`} alt={typographic(placeCards[current.id].alt[locale])} width={960} height={640} />
            {placeCards[current.id].credit && (
              <a className="island-photo-credit" href={placeCards[current.id].credit!.source} target="_blank" rel="noopener noreferrer">
                {typographic(text.photoBy.replace("{by}", placeCards[current.id].credit!.by))}
              </a>
            )}
            <div className="island-words">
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
              <button type="button" className="island-back" onClick={() => choose(null)}>
                {typographic(text.back)}
              </button>
            </div>
          </div>
        )}
      <div ref={view} className="island-view">
        {/* eslint-disable-next-line @next/next/no-img-element -- a plain still with soft, see-through edges, shown until WebGL draws and when it cannot */}
        <img className="island-still" src="/map/overview.webp" alt={typographic(text.stillAlt)} width={1680} height={984} loading="lazy" />
        <canvas ref={canvas} className="island-canvas" aria-hidden="true" />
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
          {!current && <p className="island-hint">{typographic(text.hint)}</p>}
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

// The height the card takes from the map, when it spans it from side to side.
function coveredBy(card: HTMLElement | null) {
  return card && card.offsetWidth === card.parentElement!.clientWidth ? card.offsetHeight : 0;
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
