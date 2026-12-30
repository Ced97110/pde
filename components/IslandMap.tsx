"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { distances } from "@/content/distances";
import { closePlaces } from "@/content/close";
import { mapPlaces } from "@/content/map";
import type { PlaceView } from "@/lib/map3d/place";
import type { MapScene } from "@/lib/map3d/scene";
import { typographic } from "@/lib/typography";

interface IslandMapProps {
  locale: Locale;
  text: Dictionary["map"];
  labels: Dictionary["distances"];
}

const HOME_ID = "home";

// The 3D map is the menu of the places the owner names: choosing one flies along the road from the house.
export function IslandMap({ locale, text, labels }: IslandMapProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  // The place whose close view is asked for (the camera has arrived), and whether that view is drawn.
  const [close, setClose] = useState<string | null>(null);
  const [isClose, setIsClose] = useState(false);
  // The named feature whose characteristic is told.
  const [told, setTold] = useState<string | null>(null);
  const closeCanvas = useRef<HTMLCanvasElement>(null);
  const names = useRef<HTMLDivElement>(null);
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
    // The scene loads when the map comes on screen, not with the page.
    const start = () =>
      import("@/lib/map3d/scene")
        .then(({ createMapScene }) =>
          createMapScene({
            canvas: element,
            onReady: () => !isCancelled && setIsReady(true),
            onArrive: (id) => !isCancelled && chosen.current === id && setClose(id),
            onFrame(positions) {
              for (const marker of view.current?.querySelectorAll<HTMLElement>("[data-marker]") ?? []) {
                const position = positions[marker.dataset.marker!];
                marker.style.transform = `translate(${position.x}px, ${position.y}px)`;
                marker.style.visibility = position.isVisible ? "visible" : "hidden";
              }
            },
          }),
        )
        .then((created) => {
          if (isCancelled) return created.dispose();
          scene.current = created;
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

  // Once the camera has followed the road, the view dives into the place: fine relief, sharp photograph, named features.
  useEffect(() => {
    const element = closeCanvas.current;
    const place = mapPlaces.find((entry) => entry.id === close);
    if (!element || !place) return;
    let isCancelled = false;
    let created: PlaceView | null = null;
    import("@/lib/map3d/place")
      .then(({ createPlaceView }) =>
        createPlaceView({
          canvas: element,
          id: place.id,
          latitude: place.latitude,
          longitude: place.longitude,
          isStill: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => !isCancelled && setIsClose(true),
          onFrame(positions, altitudes) {
            names.current?.querySelectorAll<HTMLElement>("[data-feature]").forEach((name, index) => {
              name.style.transform = `translate(${positions[index].x}px, ${positions[index].y}px)`;
              name.style.visibility = positions[index].isVisible ? "visible" : "hidden";
              // The name opens toward the middle of the picture, so that it never leaves it.
              name.toggleAttribute("data-left", positions[index].x > (names.current?.clientWidth ?? 0) / 2);
              const altitude = name.querySelector("[data-altitude]");
              if (altitude && !altitude.textContent) altitude.textContent = ` · ${altitudes[index].toLocaleString(locale)} m`;
            });
          },
        }),
      )
      .then((view) => {
        if (isCancelled) view.dispose();
        else created = view;
      })
      // The island map stays if the close view cannot be drawn.
      .catch(() => undefined);
    return () => {
      isCancelled = true;
      created?.dispose();
    };
  }, [close, locale]);

  const choose = (id: string | null) => {
    setSelected(id);
    setClose(null);
    setTold(null);
    setIsClose(false);
    chosen.current = id;
    const isInstant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      return { id, name: named ? named.name : place[locale], about: named ? named.text : about[locale], time, road, group: isGrouped ? place[locale] : null };
    }),
  );
  const current = places.find(({ id }) => id === selected);

  return (
    <div className="island" data-ready={isReady || undefined} onKeyDown={(event) => event.key === "Escape" && selected && choose(null)}>
      <div ref={view} className="island-view">
        {/* eslint-disable-next-line @next/next/no-img-element -- a plain still under the canvas, shown until WebGL draws and when it cannot */}
        <img className="island-still" src="/map/overview.jpg" alt={typographic(text.stillAlt)} width={1600} height={1000} loading="lazy" />
        <canvas ref={canvas} className="island-canvas" aria-hidden="true" />
        {close && (
          <div className="island-close" data-ready={isClose || undefined}>
            <canvas key={close} ref={closeCanvas} className="island-close-canvas" aria-hidden="true" />
            <div ref={names} className="island-names">
              {closePlaces[close].features.map(({ name, isSummit, fact }) =>
                fact ? (
                  <button key={name} type="button" data-feature className="island-feature" aria-expanded={told === name} onClick={() => setTold(told === name ? null : name)}>
                    <span className="island-tag">
                      <span className="island-feature-name">
                        {typographic(name)}
                        {isSummit && <span data-altitude />}
                      </span>
                      {told === name && <span className="island-fact">{typographic(fact[locale])}</span>}
                    </span>
                  </button>
                ) : (
                  <span key={name} data-feature className="island-feature">
                    <span className="island-tag">
                      {typographic(name)}
                      {isSummit && <span data-altitude />}
                    </span>
                  </span>
                ),
              )}
            </div>
          </div>
        )}
        <div className="island-markers" aria-hidden="true">
          <span data-marker={HOME_ID} className="island-marker island-home">
            <span className="island-tag">{typographic(text.home)}</span>
          </span>
          {places.map(({ id, name }) => (
            <button key={id} data-marker={id} type="button" tabIndex={-1} className="island-marker" data-selected={id === selected || undefined} onClick={() => choose(id)}>
              <span className="island-tag">{typographic(name)}</span>
            </button>
          ))}
        </div>

        {/* The map fills the section: the place chosen is told over it, and the places run in one strip along its foot. */}
        <div className="island-panel">
          {current ? (
            <div className="island-card" aria-live="polite">
              <h3 className="island-name title-type">{typographic(current.name)}</h3>
              <p>{typographic(current.about)}</p>
              <p className="island-facts">{[current.time, current.road].filter(Boolean).join(" · ")}</p>
              <button type="button" className="island-back" onClick={() => choose(null)}>
                {typographic(text.back)}
              </button>
            </div>
          ) : (
            <p className="island-hint">{typographic(text.hint)}</p>
          )}
          <ul ref={list} className="island-list">
            {places.map(({ id, name, time, group }) => (
              <li key={id}>
                <button type="button" data-place={id} aria-pressed={id === selected} onClick={() => choose(id === selected ? null : id)}>
                  <span>{typographic(name)}</span>
                  <span className="island-time">{typographic(time ?? group!)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="island-credit">{text.credit}</p>
    </div>
  );
}
