// The step of the story the page is at: the number of whole screens gone by. Everything else follows from it
// (components/Walk.tsx). No DOM here.

// 0 is the hero, then one step a screen; `count` once the story is over.
export function stepAt(scrolled: number, screen: number, count: number): number {
  if (screen <= 0) return 0;
  return Math.min(count, Math.max(0, Math.round(scrolled / screen)));
}

// The picture the decor is sent to after `place` screens, given the one it was sent to before. A picture holds until
// the page has gone `hold` of a screen past its step, on either side; then the next one is called, whole. `hold` is a
// little more than half a screen, so coming back takes a little more than going: a page that wavers half-way between
// two steps never calls two pictures in turn.
export function pictureAt(held: number, place: number, hold: number): number {
  let picture = held;
  while (place - picture > hold) picture += 1;
  while (picture - place > hold) picture -= 1;
  return picture;
}

// Where the decor is `seconds` later, on its way to `target`: it closes `rate` of the gap a second, so it answers the
// hand at once and lands softly.
export function nearer(shown: number, target: number, seconds: number, rate: number): number {
  const gap = target - shown;
  if (Math.abs(gap) < 0.004) return target;
  return shown + gap * (1 - Math.exp(-rate * seconds));
}
