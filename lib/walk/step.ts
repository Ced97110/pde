// The step of the story the page is at: the number of whole screens gone by. Everything else follows from it
// (components/Walk.tsx). No DOM here.

// 0 is the hero, then one step a screen; `count` once the story is over.
export function stepAt(scrolled: number, screen: number, count: number): number {
  if (screen <= 0) return 0;
  return Math.min(count, Math.max(0, Math.round(scrolled / screen)));
}
