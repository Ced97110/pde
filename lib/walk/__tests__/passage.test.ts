import { describe, expect, it } from "vitest";
import { walk } from "@/content/walk";
import { FIRST_MOVE, openingOnScreen, passageThrough, stepAt } from "../passage";

const screens = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 1024, height: 1366 },
];

describe("stepAt", () => {
  it("leaves the white page at the first movement, then shows one photograph a screen", () => {
    expect(stepAt(-1, 7)).toBe(0);
    expect(stepAt(0, 7)).toBe(0);
    expect(stepAt(FIRST_MOVE, 7)).toBe(1);
    expect(stepAt(FIRST_MOVE + 1.01, 7)).toBe(2);
    expect(stepAt(20, 7)).toBe(7);
  });
});

describe("the passage through each opening", () => {
  for (const screen of screens) {
    it(`brings the next photograph from the opening to the whole screen at ${screen.width}px`, () => {
      for (const step of walk.slice(0, -1)) {
        const opening = openingOnScreen(step.opening, step, step.focus, screen);
        const { origin, zoom, clip } = passageThrough(opening, screen);
        // Every opening can be seen on every screen: a crop must not hide the way through.
        expect(opening[2] - opening[0], step.src).toBeGreaterThan(30);
        expect(opening[3] - opening[1], step.src).toBeGreaterThan(30);
        // Seen from the start, the clipped photograph falls exactly on the opening.
        const place = (value: number, axis: 0 | 1) => origin[axis] + (value - origin[axis]) / zoom;
        expect(place(clip[0], 0)).toBeCloseTo(opening[0], 3);
        expect(place(clip[1], 1)).toBeCloseTo(opening[1], 3);
        expect(place(clip[2], 0)).toBeCloseTo(opening[2], 3);
        expect(place(clip[3], 1)).toBeCloseTo(opening[3], 3);
        // The photograph left behind must still cover the screen: its fixed point stays inside.
        expect(origin[0]).toBeGreaterThanOrEqual(0);
        expect(origin[0]).toBeLessThanOrEqual(screen.width);
        expect(origin[1]).toBeGreaterThanOrEqual(0);
        expect(origin[1]).toBeLessThanOrEqual(screen.height);
      }
    });
  }
});
