// Where the page stops when the wheel turns: always on a whole screen of the story. No DOM here.

// A pixel or two of rounding still counts as being there.
const THERE = 2;
// Wheel events of one gesture follow each other faster than this, in milliseconds.
const SILENCE = 150;
// The tail of a trackpad gesture is made of smaller movements than this, in pixels.
const TAIL = 40;

// The stop one notch leads to, or null where the page scrolls freely: past the last stop, in both directions.
export function nextStop(position: number, isDown: boolean, stops: readonly number[]): number | null {
  const last = stops.at(-1);
  if (last === undefined) return null;
  if (isDown) return stops.find((stop) => stop > position + THERE) ?? null;
  if (position > last + THERE) return null;
  return stops.findLast((stop) => stop < position - THERE) ?? null;
}

export interface WheelMove {
  time: number;
  delta: number;
}

// After a glide, the end of the same trackpad gesture still sends events: they must not turn another page.
// A wheel turned on without a pause keeps the same strength and does.
export function isNewGesture(move: WheelMove, previous: WheelMove | null): boolean {
  if (!previous || move.time - previous.time > SILENCE) return true;
  if (Math.sign(move.delta) !== Math.sign(previous.delta)) return true;
  return Math.abs(move.delta) >= TAIL && Math.abs(move.delta) >= Math.abs(previous.delta);
}
