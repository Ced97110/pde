// The step of the story the page is at: the number of whole screens gone by. Everything else follows from it
// (components/Walk.tsx). No DOM here.

// 0 is the hero, then one step a screen; `count` once the story is over.
export function stepAt(scrolled: number, screen: number, count: number): number {
  if (screen <= 0) return 0;
  return Math.min(count, Math.max(0, Math.round(scrolled / screen)));
}

// The share of a screen of scroll, on each side of a step, on which its picture stands still: the time to read.
const REST = 0.2;

// The picture the decor shows after `place` screens. Around each step it stands still; between two rests it goes from
// one picture to the next, slowly at both ends. The same on the way down and on the way up.
export function decorAt(place: number): number {
  const step = Math.floor(place);
  const way = Math.min(1, Math.max(0, (place - step - REST) / (1 - 2 * REST)));
  return step + way * way * (3 - 2 * way);
}

// Where the decor is `seconds` later, on its way to `target`: it closes `rate` of the gap a second, so it answers the
// hand at once and lands softly.
export function nearer(shown: number, target: number, seconds: number, rate: number): number {
  const gap = target - shown;
  if (Math.abs(gap) < 0.001) return target;
  return shown + gap * (1 - Math.exp(-rate * seconds));
}
