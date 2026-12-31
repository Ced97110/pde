// Everything the opening shows is a function of one position p: 0 at the first step, STEPS - 1 at the last.
// No three.js here, so that the rhythm can be tested alone.

export const STEPS = 10;
// The first steps are seen from the air, on the island's own map; the others are photographs taken on the ground.
export const AIR_STEPS = 1;
// Screens of scrolling: a still start, then for each passage a movement and a stop.
export const LEAD = 0.6;
export const MOVE = 1.3;
export const HOLD = 0.7;
export const PASSAGE = MOVE + HOLD;
// After the last stop the page goes on a little: scrolling past EXIT leaves the lagoon for the island.
export const TAIL = 0.6;
export const EXIT = LEAD + PASSAGE * (STEPS - 1) + TAIL / 2;
// The page is this many screens high (20.2 for ten steps).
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

// The fall does not stop on the land: it goes on down to the sea, and in its rush the first photograph
// takes over. `LANDING` is the short stretch of position where the two are tangled together.
export const LANDING = [0.7, 0.86];
export const landingAt = (position: number) => smoothstep(LANDING[0], LANDING[1], position);
// How far the map has fallen: 0 the whole island, 1 over the beach, more than 1 on the way down to the water.
export const OVER_BEACH = 0.56;
export const fallAt = (position: number) => clamp(position, 0, LANDING[1]) / OVER_BEACH;
// The first photograph arrives in a burst (1 at its first instant, 0 once it has settled).
export const burstAt = (position: number) => 1 - smoothstep(LANDING[0], 1, position);

// After the landing the photographs play by themselves, like a film: so many screens of scroll a second.
// A passage takes FILM_MOVE seconds; a stop lasts long enough to read its sentence.
export const FILM_MOVE = 2.8;
// Before that, the fall: from the first scroll the visitor is carried down to the landing, in FILM_FALL seconds.
export const FILM_FALL = 3;
export const FILM_LEAD = 0.3;
export const FILM_FROM = LEAD + PASSAGE * (AIR_STEPS - 1) + MOVE;
export const FILM_TO = LEAD + PASSAGE * (STEPS - 2) + MOVE + HOLD / 2;
export function filmSpeed(screens: number, words: (step: number) => number): number {
  if (screens >= FILM_TO) return 0;
  if (screens < LEAD) return LEAD / FILM_LEAD;
  if (screens < FILM_FROM) return (FILM_FROM - LEAD) / FILM_FALL;
  const along = screens - LEAD;
  const passage = Math.floor(along / PASSAGE);
  if (along - passage * PASSAGE < MOVE) return MOVE / FILM_MOVE;
  return HOLD / (1.6 + words(passage + 1) / 3 + 1.4);
}
