"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Dictionary, Locale } from "@/content/dictionaries";
import type { PlacePhoto } from "@/content/placeCards";
import { typographic } from "@/lib/typography";

interface PlacePhotosProps {
  photos: PlacePhoto[];
  locale: Locale;
  text: Dictionary["map"];
  onBack: () => void;
  children: ReactNode;
}

// The pictures of a place, edge to edge, one at a time: swiped, or turned with the arrows. Its words stand beside them.
export function PlacePhotos({ photos, locale, text, onBack, children }: PlacePhotosProps) {
  const [index, setIndex] = useState(0);
  // The furthest picture reached: the one after it is loaded ahead, the others wait.
  const [furthest, setFurthest] = useState(0);
  const strip = useRef<HTMLUListElement>(null);
  const { credit } = photos[index];

  const show = (next: number) => {
    const element = strip.current;
    if (!element || next < 0 || next >= photos.length) return;
    const isInstant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: next * element.clientWidth, behavior: isInstant ? "instant" : "smooth" });
  };
  // The scroll decides which picture is shown, whoever moved it: a finger, the arrows or the keyboard.
  const follow = () => {
    const element = strip.current!;
    const next = Math.min(Math.max(Math.round(element.scrollLeft / element.clientWidth), 0), photos.length - 1);
    setIndex(next);
    setFurthest((reached) => Math.max(reached, next));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    show(index + step);
  };

  return (
    <div className="island-place" onKeyDown={onKeyDown}>
      <ul ref={strip} className="island-photos" tabIndex={photos.length > 1 ? 0 : undefined} onScroll={follow}>
        {photos.map(({ src, alt, focus }, position) => (
          <li key={src} aria-hidden={position !== index || undefined}>
            <Image src={src} alt={typographic(alt[locale])} fill sizes="max(100vw, 150vh)" loading={position <= furthest + 1 ? "eager" : "lazy"} className="island-photo" style={{ objectPosition: focus }} />
          </li>
        ))}
      </ul>
      {credit && (
        <a className="island-photo-credit" href={credit.source} target="_blank" rel="noopener noreferrer">
          {typographic(text.photoBy.replace("{by}", credit.by))}
        </a>
      )}
      <div className="island-words">
        {children}
        {photos.length > 1 && (
          <div className="island-turn">
            <button type="button" aria-label={text.previousPhoto} aria-disabled={index === 0} onClick={() => show(index - 1)}>
              <Arrow />
            </button>
            <span aria-hidden="true">{`${index + 1} / ${photos.length}`}</span>
            <span className="sr-only">{text.photoCount.replace("{index}", String(index + 1)).replace("{total}", String(photos.length))}</span>
            <button type="button" aria-label={text.nextPhoto} aria-disabled={index === photos.length - 1} onClick={() => show(index + 1)}>
              <Arrow />
            </button>
          </div>
        )}
      </div>
      <button type="button" className="island-back" onClick={onBack}>
        <Arrow />
        {typographic(text.back)}
      </button>
    </div>
  );
}

function Arrow() {
  return (
    <svg width="32" height="10" viewBox="0 0 32 10" fill="none" aria-hidden="true">
      <path d="M0 5h30M26 1l4 4-4 4" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}
