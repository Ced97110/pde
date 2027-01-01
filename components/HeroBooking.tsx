"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import type { Locale } from "@/content/dictionaries";
import { stayQuery, todayInGuadeloupe, type IsoDay } from "@/lib/stay";
import { RollingLabel } from "./RollingLabel";
import { StayPicker, type BookingText } from "./StayPicker";

interface HeroBookingProps {
  locale: Locale;
  label: string;
  text: BookingText;
}

const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

// The part of the panel that the button covers, as a clip: the panel opens out of it and folds back into it.
function clipOfButton(panel: HTMLElement, button: HTMLElement): string {
  const outer = panel.getBoundingClientRect();
  const inner = button.getBoundingClientRect();
  return `inset(${inner.top - outer.top}px ${outer.right - inner.right}px ${outer.bottom - inner.bottom}px ${inner.left - outer.left}px)`;
}

export function HeroBooking({ locale, label, text }: HeroBookingProps) {
  const router = useRouter();
  const href = `/${locale}/reservation`;
  const [today, setToday] = useState<IsoDay | null>(null);
  const isOpen = today !== null;
  const buttonRef = useRef<HTMLAnchorElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isClosing = useRef(false);
  const [isStoryOver, setIsStoryOver] = useState(false);

  // The button goes along with the story: it leaves as soon as the last picture does.
  useEffect(() => {
    const story = document.querySelector(".walk");
    if (!story) return;
    // Only the lowest third of the screen counts. Before the story, it is still below that.
    const observer = new IntersectionObserver(
      ([entry]) => setIsStoryOver(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: "-67% 0px 0px 0px" },
    );
    observer.observe(story);
    return () => observer.disconnect();
  }, []);

  const grow = (direction: "normal" | "reverse") => {
    const panel = panelRef.current;
    const button = buttonRef.current;
    if (!panel || !button || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
    const duration = direction === "normal" ? 600 : 400;
    const options: KeyframeAnimationOptions = { duration, direction, easing: EASE, fill: "backwards" };
    panel.firstElementChild?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], options);
    return panel.animate([{ clipPath: clipOfButton(panel, button) }, { clipPath: "inset(0)" }], options).finished;
  };

  const open = (event: MouseEvent) => {
    // A new tab or window still gets the page itself.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    flushSync(() => setToday(todayInGuadeloupe()));
    void grow("normal").catch(() => {});
    panelRef.current?.querySelector<HTMLElement>(".stay-day[tabindex='0']")?.focus({ preventScroll: true });
  };

  const close = async (giveFocusBack: boolean) => {
    if (isClosing.current) return;
    isClosing.current = true;
    await grow("reverse").catch(() => {});
    isClosing.current = false;
    flushSync(() => setToday(null));
    if (giveFocusBack) buttonRef.current?.focus({ preventScroll: true });
  };

  const fold = useEffectEvent((giveFocusBack: boolean) => void close(giveFocusBack));

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) fold(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") fold(true);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="hero-booking" data-open={isOpen || undefined} data-away={(isStoryOver && !isOpen) || undefined}>
      {/* A link, so that it still leads to the page before its script has loaded. */}
      <a
        ref={buttonRef}
        href={href}
        role="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        inert={isOpen}
        className="hero-book btn btn-primary"
        onClick={open}
        onKeyDown={(event) => {
          if (event.key !== " ") return;
          event.preventDefault();
          event.currentTarget.click();
        }}
      >
        <RollingLabel text={label} />
      </a>
      {today && (
        <div ref={panelRef} role="dialog" aria-label={text.dialogLabel} className="hero-panel">
          <div className="hero-panel-content">
            <button type="button" className="hero-panel-close" aria-label={text.close} onClick={() => void close(true)}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="m1 1 12 12M13 1 1 13" stroke="currentColor" />
              </svg>
            </button>
            <StayPicker locale={locale} text={text} today={today} onSubmit={(stay) => router.push(`${href}?${stayQuery(stay)}`)} />
          </div>
        </div>
      )}
    </div>
  );
}
