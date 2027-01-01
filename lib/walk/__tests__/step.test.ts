import { describe, expect, it } from "vitest";
import { decorAt, nearer, stepAt } from "../step";

describe("stepAt", () => {
  it("counts the screens gone by", () => {
    expect(stepAt(0, 800, 6)).toBe(0);
    expect(stepAt(800, 800, 6)).toBe(1);
    expect(stepAt(4000, 800, 6)).toBe(5);
  });

  it("changes step half-way between two screens", () => {
    expect(stepAt(399, 800, 6)).toBe(0);
    expect(stepAt(400, 800, 6)).toBe(1);
  });

  it("says the story is over after its last screen, however far", () => {
    expect(stepAt(4400, 800, 6)).toBe(6);
    expect(stepAt(90000, 800, 6)).toBe(6);
  });

  it("stays at the start above the page and without a screen", () => {
    expect(stepAt(-50, 800, 6)).toBe(0);
    expect(stepAt(500, 0, 6)).toBe(0);
  });
});

describe("decorAt", () => {
  it("stands still around each step, on both sides", () => {
    for (const place of [1.8, 1.9, 2, 2.1, 2.2]) expect(decorAt(place)).toBeCloseTo(2, 10);
  });

  it("is half-way between two pictures half-way between two steps", () => {
    expect(decorAt(2.5)).toBeCloseTo(2.5, 10);
  });

  it("goes slowly at both ends of the way, and never back", () => {
    expect(decorAt(2.25) - 2).toBeLessThan(0.03);
    expect(3 - decorAt(2.75)).toBeLessThan(0.03);
    let before = 2;
    for (let place = 2; place <= 3; place += 0.01) {
      expect(decorAt(place)).toBeGreaterThanOrEqual(before);
      before = decorAt(place);
    }
  });
});

describe("nearer", () => {
  it("answers at once: most of the way in a quarter of a second", () => {
    expect(nearer(2, 3, 0.25, 9)).toBeGreaterThan(2.85);
  });

  it("lands exactly, and never passes its target", () => {
    expect(nearer(2.9995, 3, 0.016, 9)).toBe(3);
    expect(nearer(2, 3, 100, 9)).toBeLessThanOrEqual(3);
    expect(nearer(3, 3, 1, 9)).toBe(3);
  });
});
