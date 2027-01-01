// The walk from the lagoon to the house and back to the water. The scroll is counted in screens, turned into a step
// number from 0 to 7, and everything on the stage (photographs, sentences, marker) reads that one number.

export const LAST_STEP = 7;
// Steps per second: no photograph is ever skipped, however fast the page is scrolled.
export const MAX_SPEED = 0.5;
// Share of a screen, on each side of a step, where the scene stands still and its sentence can be read.
const LANDING = 0.3;

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

export const smooth = (from: number, to: number, value: number) => {
  const share = clamp((value - from) / (to - from), 0, 1);
  return share * share * (3 - 2 * share);
};

// Screens scrolled to step number: flat around each step, moving only in between.
export function stepAt(screens: number): number {
  const scrolled = clamp(screens, 0, LAST_STEP);
  const floor = Math.floor(scrolled);
  return floor + smooth(LANDING, 1 - LANDING, scrolled - floor);
}

export interface Walk {
  step: number;
  speed: number;
}

// One frame of the walk towards a step. The speed eases in and out and never passes MAX_SPEED.
export function walk({ step, speed }: Walk, target: number, seconds: number): Walk {
  const wanted = clamp((target - step) * 1.5, -MAX_SPEED, MAX_SPEED);
  const nextSpeed = speed + (wanted - speed) * (1 - Math.exp(-6 * seconds));
  const next = step + nextSpeed * seconds;
  if (Math.abs(target - next) < 0.0005 && Math.abs(nextSpeed) < 0.005) return { step: target, speed: 0 };
  return { step: clamp(next, 0, LAST_STEP), speed: nextSpeed };
}

// A sentence stays whole around its step and is gone before half-way to the next.
export const sentenceOpacity = (step: number, index: number) => 1 - smooth(0.14, 0.42, Math.abs(step - index));
