"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { AZIMUTH_STEP, FIRST_AZIMUTH, LAST_AZIMUTH, VIEWPOINT, landmarks, skyline } from "@/content/horizon";
import { GUADELOUPE_OFFSET_HOURS, sunDay, sunPosition } from "@/lib/sun";
import { typographic } from "@/lib/typography";

// Ten units per degree of compass. Heights follow a square root, for the land and for the sun alike,
// so a 2 degree summit stays readable under a 50 degree noon and the sun still sets behind it on time.
const WIDTH = (LAST_AZIMUTH - FIRST_AZIMUTH) * 10;
const SKY = 520;
const SEA = 56;
const TOP_ELEVATION = 52;
const x = (azimuth: number) => (azimuth - FIRST_AZIMUTH) * 10;
const y = (elevation: number) => SKY - SKY * Math.sqrt(Math.max(elevation, 0) / TOP_ELEVATION);

const RELIEF = `M0 ${SKY}${skyline.map((elevation, index) => `L${x(FIRST_AZIMUTH + index * AZIMUTH_STEP)} ${y(elevation).toFixed(1)}`).join("")}L${WIDTH} ${SKY}Z`;

const MINUTE = 60_000;
const subscribe = (notify: () => void) => {
  const timer = setInterval(notify, MINUTE);
  return () => clearInterval(timer);
};
const currentMinute = () => Math.floor(Date.now() / MINUTE);
const noMinute = () => null;

function clock(date: Date, locale: Locale) {
  const local = new Date(date.getTime() + GUADELOUPE_OFFSET_HOURS * 3_600_000);
  const [hours, minutes] = [local.getUTCHours(), String(local.getUTCMinutes()).padStart(2, "0")];
  return locale === "fr" ? `${hours} h ${minutes}` : `${hours % 12 || 12}:${minutes} ${hours < 12 ? "am" : "pm"}`;
}

interface HorizonProps {
  locale: Locale;
  text: Dictionary["horizon"];
}

export function Horizon({ locale, text }: HorizonProps) {
  const minute = useSyncExternalStore(subscribe, currentMinute, noMinute);
  const strip = useRef<HTMLDivElement>(null);

  // On narrow screens the panorama is wider than the screen: start on the volcano.
  useEffect(() => {
    const element = strip.current;
    if (element) element.scrollLeft = (x(236) / WIDTH) * element.scrollWidth - element.clientWidth / 2;
  }, []);

  const now = minute === null ? null : new Date(minute * MINUTE);
  const sun = now && sunPosition(now, VIEWPOINT);
  const day = now && sunDay(now, VIEWPOINT);
  const isNight = Boolean(now && day && (now < day.rise || now >= day.set));

  let sentence = "";
  let path = "";
  if (now && day) {
    for (let time = day.rise.getTime(); time <= day.set.getTime(); time += 5 * MINUTE) {
      const { azimuth, elevation } = sunPosition(new Date(time), VIEWPOINT);
      const isInFrame = azimuth >= FIRST_AZIMUTH && azimuth <= LAST_AZIMUTH && elevation <= TOP_ELEVATION;
      path += isInFrame ? `${path && !path.endsWith(" ") ? "L" : "M"}${x(azimuth).toFixed(0)} ${y(elevation).toFixed(0)}` : " ";
    }
    const setAzimuth = sunPosition(day.set, VIEWPOINT).azimuth;
    const behind = landmarks.find(({ key, from, to }) => key === "soufriere" && setAzimuth >= from && setAzimuth <= to);
    const next = now < day.rise ? day.rise : new Date(day.rise.getTime() + 86_400_000);
    sentence = (isNight ? text.night : behind ? text.dayBehind : text.day)
      .replace("{time}", clock(now, locale))
      .replace("{rise}", clock(next, locale))
      .replace("{set}", clock(day.set, locale));
  }
  const isSunInFrame = sun && !isNight && sun.azimuth >= FIRST_AZIMUTH && sun.azimuth <= LAST_AZIMUTH && sun.elevation <= TOP_ELEVATION;

  return (
    <section className="horizon" data-night={isNight || undefined}>
      <div className="px-[var(--page-margin)]">
        <h2 className="section-title">{text.title}</h2>
        <p className="horizon-now" aria-live="off">
          {typographic(sentence)}
        </p>
      </div>
      <div ref={strip} className="horizon-strip" tabIndex={0} role="group" aria-label={text.label}>
        <div className="horizon-view">
          <svg viewBox={`0 0 ${WIDTH} ${SKY + SEA}`} aria-hidden="true">
            {path && <path className="horizon-path" d={path.trim().replace(/\s+/g, " ")} />}
            {isSunInFrame && <circle className="horizon-sun" cx={x(sun.azimuth)} cy={y(sun.elevation)} r="9" />}
            <path className="horizon-relief" d={RELIEF} />
            <rect className="horizon-sea" x="0" y={SKY} width={WIDTH} height={SEA} />
          </svg>
          <ol className="horizon-marks">
            {landmarks.map(({ key, azimuth, kilometres }) => (
              <li key={key} style={{ left: `${(x(azimuth) / WIDTH) * 100}%` }}>
                <span className="horizon-name">{text[key]}</span>
                <span className="block">{typographic(text.away.replace("{km}", String(kilometres)))}</span>
                {key === "dominica" && <span className="block">{text.clearDay}</span>}
                {key === "soufriere" && <span className="block">{typographic(text.summit)}</span>}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="horizon-note px-[var(--page-margin)]">{typographic(text.note)}</p>
    </section>
  );
}
