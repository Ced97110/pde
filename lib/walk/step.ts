// The step of the story the page is at: the number of whole screens gone by. Everything else follows from it
// (components/Walk.tsx). No DOM here.

// 0 is the hero, then one step a screen; `count` once the story is over.
export function stepAt(scrolled: number, screen: number, count: number): number {
  if (screen <= 0) return 0;
  return Math.min(count, Math.max(0, Math.round(scrolled / screen)));
}

// How fast the decor catches up with the scroll near its arrival: the gap closes by this share each second.
const ARRIVAL = 3;

// Where the decor is `seconds` later, on its way to `target`: never faster than `pace` steps a second, and slowing
// down on arrival.
export function chase(shown: number, target: number, seconds: number, pace: number): number {
  const gap = target - shown;
  if (Math.abs(gap) < 0.002) return target;
  const speed = Math.min(pace, Math.abs(gap) * ARRIVAL);
  return shown + Math.sign(gap) * Math.min(Math.abs(gap), speed * seconds);
}
