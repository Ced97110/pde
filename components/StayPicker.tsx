"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { addDays, addMonths, countNights, isWholeWeeks, lastBookableDay, MAX_GUESTS, toTime, WEEK, type IsoDay, type Stay } from "@/lib/stay";
import { formatDay, LONG_DAY, plural } from "@/lib/stay-format";

export type BookingText = Dictionary["booking"];

interface StayPickerProps {
  locale: Locale;
  text: BookingText;
  today: IsoDay;
  stay?: Stay | null;
  onSubmit: (stay: Stay) => void;
}

const ARROWS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
const DAY_MONTH: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
// A Monday: the seven days that follow name the columns.
const MONDAY = "2024-01-01";
const WEEKDAYS = Array.from({ length: 7 }, (_, index) => addDays(MONDAY, index));

function daysOf(month: string): IsoDay[] {
  const first = `${month}-01`;
  return Array.from({ length: countNights(first, `${addMonths(month, 1)}-01`) }, (_, index) => addDays(first, index));
}

export function StayPicker({ locale, text, today, stay, onSubmit }: StayPickerProps) {
  const [arrival, setArrival] = useState<IsoDay | null>(stay?.arrival ?? null);
  const [departure, setDeparture] = useState<IsoDay | null>(stay?.departure ?? null);
  const [hovered, setHovered] = useState<IsoDay | null>(null);
  const [adults, setAdults] = useState(stay?.adults ?? 2);
  const [children, setChildren] = useState(stay?.children ?? 0);
  const [month, setMonth] = useState((stay?.arrival ?? today).slice(0, 7));
  // The one day of the calendar that the Tab key reaches; the arrows move from there.
  const [cursor, setCursor] = useState<IsoDay>(stay?.arrival ?? today);
  const calendarRef = useRef<HTMLDivElement>(null);

  const lastDay = lastBookableDay(today);
  const isChoosingDeparture = Boolean(arrival && !departure);
  // The days a stay can end on: whole weeks after the arrival.
  const canLeaveOn = (day: IsoDay) => Boolean(arrival) && day <= lastDay && isWholeWeeks(countNights(arrival!, day));
  const rangeEnd = departure ?? (arrival && hovered && canLeaveOn(hovered) ? hovered : null);
  const months = [month, addMonths(month, 1)];
  const reachable = cursor.slice(0, 7) === months[0] || cursor.slice(0, 7) === months[1]
    ? cursor
    : `${month}-01` < today ? today : `${month}-01`;

  // An arrival needs a whole week after it.
  const isDisabled = (day: IsoDay) => day < today || day > lastDay || (!isChoosingDeparture && addDays(day, WEEK) > lastDay);

  const choose = (day: IsoDay) => {
    setCursor(day);
    // Any other day starts the choice again from there.
    if (isChoosingDeparture && canLeaveOn(day)) {
      setDeparture(day);
      return;
    }
    setArrival(day);
    setDeparture(null);
  };

  const moveWithArrows = (event: KeyboardEvent) => {
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    const next = addDays(reachable, step);
    if (next < today || next > lastDay) return;
    const shown = [...(calendarRef.current?.querySelectorAll<HTMLElement>(".stay-month") ?? [])]
      .filter((element) => element.offsetParent)
      .map((element) => element.dataset.month);
    setCursor(next);
    if (!shown.includes(next.slice(0, 7))) setMonth(step > 0 ? addMonths(month, 1) : next.slice(0, 7));
    // The month of the day may have to be drawn first.
    requestAnimationFrame(() => calendarRef.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus());
  };

  return (
    <form
      className="stay-picker"
      onSubmit={(event) => {
        event.preventDefault();
        if (arrival && departure) onSubmit({ arrival, departure, adults, children });
      }}
    >
      <p className="stay-hint" aria-live="polite">
        {arrival && departure
          ? `${formatDay(arrival, locale, DAY_MONTH)} – ${formatDay(departure, locale, DAY_MONTH)} · ${plural(text.nightCount, countNights(arrival, departure))}`
          : isChoosingDeparture
            ? text.chooseDeparture
            : text.chooseArrival}
      </p>

      <div ref={calendarRef} className="stay-calendar" onKeyDown={moveWithArrows} onMouseLeave={() => setHovered(null)}>
        <MonthButton label={text.previousMonth} direction="previous" disabled={month <= today.slice(0, 7)} onClick={() => setMonth(addMonths(month, -1))} />
        <MonthButton label={text.nextMonth} direction="next" disabled={month >= lastDay.slice(0, 7)} onClick={() => setMonth(addMonths(month, 1))} />
        {months.map((shown) => (
          <div key={shown} className="stay-month" data-month={shown} role="group" aria-label={formatDay(`${shown}-01`, locale, { month: "long", year: "numeric" })}>
            <p className="stay-month-name" aria-hidden="true">
              {formatDay(`${shown}-01`, locale, { month: "long", year: "numeric" })}
            </p>
            <div className="stay-days">
              {WEEKDAYS.map((day) => (
                <span key={day} className="stay-weekday" aria-hidden="true">
                  {formatDay(day, locale, { weekday: "short" }).slice(0, 2)}
                </span>
              ))}
              {daysOf(shown).map((day, index) => (
                <button
                  key={day}
                  type="button"
                  data-day={day}
                  className="stay-day"
                  style={index === 0 ? { gridColumnStart: ((new Date(toTime(day)).getUTCDay() + 6) % 7) + 1 } : undefined}
                  disabled={isDisabled(day)}
                  tabIndex={day === reachable ? 0 : -1}
                  aria-label={formatDay(day, locale, LONG_DAY)}
                  aria-pressed={day === arrival || day === departure}
                  data-off={(isChoosingDeparture && !canLeaveOn(day) && day !== arrival) || undefined}
                  data-between={(arrival && rangeEnd && day > arrival && day < rangeEnd) || undefined}
                  onClick={() => choose(day)}
                  onMouseEnter={() => setHovered(day)}
                >
                  {Number(day.slice(8))}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="stay-foot">
        <Stepper label={text.adults} value={adults} min={1} max={MAX_GUESTS - children} onChange={setAdults} removeLabel={text.removeAdult} addLabel={text.addAdult} />
        <Stepper label={text.children} value={children} min={0} max={MAX_GUESTS - adults} onChange={setChildren} removeLabel={text.removeChild} addLabel={text.addChild} />
        <button type="submit" className="btn stay-submit" disabled={!arrival || !departure}>
          {text.seeUnits}
        </button>
      </div>
    </form>
  );
}

interface MonthButtonProps {
  label: string;
  direction: "previous" | "next";
  disabled: boolean;
  onClick: () => void;
}

function MonthButton({ label, direction, disabled, onClick }: MonthButtonProps) {
  return (
    <button type="button" className={`stay-turn stay-turn-${direction}`} aria-label={label} disabled={disabled} onClick={onClick}>
      <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true">
        <path d={direction === "previous" ? "M7 1 1 7l6 6" : "m1 1 6 6-6 6"} stroke="currentColor" />
      </svg>
    </button>
  );
}

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  removeLabel: string;
  addLabel: string;
}

function Stepper({ label, value, min, max, onChange, removeLabel, addLabel }: StepperProps) {
  return (
    <div className="stay-stepper" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" aria-label={removeLabel} disabled={value <= min} onClick={() => onChange(value - 1)}>
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={addLabel} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}
