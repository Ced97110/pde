// Everything the opening shows is a function of one position p: 0 at the first step, STEPS - 1 at the last.
// No three.js here, so that the rhythm can be tested alone.

export const STEPS = 11;
// The first steps are seen from the air; the others are photographs taken on the ground.
export const AIR_STEPS = 2;
// Screens of scrolling: a still start, then for each passage a movement and a stop.
export const LEAD = 0.6;
export const MOVE = 1.3;
export const HOLD = 0.7;
export const PASSAGE = MOVE + HOLD;
// After the last stop the page goes on a little: scrolling past EXIT leaves the lagoon for the island.
export const TAIL = 0.6;
export const EXIT = LEAD + PASSAGE * (STEPS - 1) + TAIL / 2;
// The page is this many screens high (22.2 for eleven steps).
export const PAGE_SCREENS = LEAD + PASSAGE * (STEPS - 1) + TAIL + 1;
// About half a step a second: a great turn of the wheel never jumps a step.
export const TOP_SPEED = 0.5;
const CATCH_UP = 3.2;

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (from: number, to: number, share: number) => from + (to - from) * share;
export const smoothstep = (from: number, to: number, value: number) => {
  const share = clamp((value - from) / (to - from));
  return share * share * (3 - 2 * share);
};
const ease = (share: number) => share * share * (3 - 2 * share);

// The position asked for by a scroll offset counted in screens.
export function positionAt(screens: number): number {
  const along = Math.max(0, screens - LEAD);
  const passage = Math.min(STEPS - 2, Math.floor(along / PASSAGE));
  return Math.min(STEPS - 1, passage + ease(clamp((along - passage * PASSAGE) / MOVE)));
}

// Where to scroll, in screens, to rest on a step: the middle of its stop.
export function screensFor(step: number): number {
  return step <= 0 ? 0 : LEAD + PASSAGE * (step - 1) + MOVE + HOLD / 2;
}

// The position shown follows the one asked for, gently and never faster than TOP_SPEED.
export function follow(shown: number, asked: number, seconds: number): number {
  const gap = asked - shown;
  if (Math.abs(gap) < 0.0004) return asked;
  const stride = gap * (1 - Math.exp(-seconds * CATCH_UP));
  const limit = TOP_SPEED * seconds;
  return shown + clamp(stride, -limit, limit);
}

// The step whose text may show, or null while moving.
export function restingStep(shown: number, asked: number): number | null {
  const step = Math.round(shown);
  return Math.abs(shown - step) < 0.02 && Math.abs(asked - step) < 0.03 ? step : null;
}

// Heights of the eye over the beach, in kilometres, for the steps seen from the air. Between two steps the
// height changes by multiplication: each instant brings the same share closer.
export const DISTANCES = [150, 3.4];
export function distanceAt(position: number): number {
  const at = clamp(position, 0, DISTANCES.length - 1);
  const step = Math.min(DISTANCES.length - 2, Math.floor(at));
  return DISTANCES[step] * (DISTANCES[step + 1] / DISTANCES[step]) ** (at - step);
}

// The look goes from straight down in altitude towards the horizon as the ground comes. Radians.
export const PITCHES = [1.42, 1.15, 0.07];
export function pitchAt(position: number): number {
  const at = clamp(position, 0, PITCHES.length - 1);
  const step = Math.min(PITCHES.length - 2, Math.floor(at));
  return mix(PITCHES[step], PITCHES[step + 1], ease(at - step));
}

export interface Passage {
  // The scenery drawn: from the air to the ground it changes in the middle of the passage, under the cover.
  scenery: number;
  // The passage under way and how much its cover hides, 0 to 1.
  cover: number;
  passage: number;
  share: number;
}
export function passageAt(position: number): Passage {
  const passage = Math.min(STEPS - 2, Math.floor(position));
  const share = position - passage;
  const cover = smoothstep(0.26, 0.45, share) * (1 - smoothstep(0.55, 0.76, share));
  return { scenery: share < 0.5 ? passage : passage + 1, cover, passage, share };
}
