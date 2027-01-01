"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// How long each photograph stays before the next one slides in.
const STAY = 5000;

interface PhotoStripProps {
  photos: { src: string; alt: string }[];
  sizes: string;
  previousLabel: string;
  nextLabel: string;
}

// A few photographs in one frame, one at a time: they slide by themselves, under a finger, or with the arrows.
// Without JavaScript the frame is still swiped or scrolled sideways.
export function PhotoStrip({ photos, sizes, previousLabel, nextLabel }: PhotoStripProps) {
  const [index, setIndex] = useState(0);
  const strip = useRef<HTMLUListElement>(null);
  // Once the visitor turns the photographs, they stop turning by themselves.
  const isTaken = useRef(false);

  const show = (next: number) => {
    const element = strip.current;
    if (!element) return;
    const isInstant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const position = (next + photos.length) % photos.length;
    element.scrollTo({ left: position * element.clientWidth, behavior: isInstant ? "instant" : "smooth" });
  };
  const follow = () => {
    const element = strip.current!;
    setIndex(Math.min(Math.max(Math.round(element.scrollLeft / element.clientWidth), 0), photos.length - 1));
  };
  const turn = (step: number) => {
    isTaken.current = true;
    show(index + step);
  };

  useEffect(() => {
    const element = strip.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let isSeen = false;
    const observer = new IntersectionObserver(([entry]) => (isSeen = entry.isIntersecting), { threshold: 0.5 });
    observer.observe(element);
    const timer = window.setInterval(() => {
      if (!isSeen || isTaken.current) return;
      const next = (Math.round(element.scrollLeft / element.clientWidth) + 1) % photos.length;
      element.scrollTo({ left: next * element.clientWidth, behavior: "smooth" });
    }, STAY);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [photos.length]);

  return (
    <div className="photo-strip">
      <ul ref={strip} onScroll={follow} onPointerDown={() => (isTaken.current = true)}>
        {photos.map(({ src, alt }, position) => (
          <li key={src} aria-hidden={position !== index || undefined}>
            <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
          </li>
        ))}
      </ul>
      <div className="photo-strip-turn">
        <button type="button" aria-label={previousLabel} onClick={() => turn(-1)}>
          <Arrow />
        </button>
        <span aria-hidden="true">{`${index + 1} / ${photos.length}`}</span>
        <button type="button" aria-label={nextLabel} onClick={() => turn(1)}>
          <Arrow />
        </button>
      </div>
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
