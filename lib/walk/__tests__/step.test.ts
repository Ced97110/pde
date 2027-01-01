import { describe, expect, it } from "vitest";
import { nearer, pictureAt, stepAt } from "../step";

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

describe("pictureAt", () => {
  it("holds its picture around its step, on both sides", () => {
    for (const place of [1.46, 1.8, 2, 2.3, 2.54]) expect(pictureAt(2, place, 0.55)).toBe(2);
  });

  it("calls the next picture, whole, once the page is past half-way", () => {
    expect(pictureAt(2, 2.56, 0.55)).toBe(3);
    expect(pictureAt(2, 1.44, 0.55)).toBe(1);
  });

  it("does not come back for a page that wavers half-way", () => {
    expect(pictureAt(3, 2.5, 0.55)).toBe(3);
    expect(pictureAt(3, 2.46, 0.55)).toBe(3);
    expect(pictureAt(3, 2.44, 0.55)).toBe(2);
  });

  it("goes straight to the picture of a far place", () => {
    expect(pictureAt(1, 4.9, 0.55)).toBe(5);
    expect(pictureAt(5, 1.1, 0.55)).toBe(1);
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
