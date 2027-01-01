import { describe, expect, it } from "vitest";
import { chase, decorAt, stepAt } from "../step";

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

describe("chase", () => {
  it("never goes faster than its pace, however far the target", () => {
    expect(chase(1, 5, 1, 0.5)).toBe(1.5);
    expect(chase(5, 1, 0.5, 0.5)).toBe(4.75);
  });

  it("slows down on arrival and ends exactly there", () => {
    const near = chase(2.9, 3, 0.1, 0.5);
    expect(near).toBeGreaterThan(2.9);
    expect(near - 2.9).toBeLessThan(0.05);
    expect(chase(2.999, 3, 0.016, 0.5)).toBe(3);
    expect(chase(3, 3, 1, 0.5)).toBe(3);
  });

  it("never passes its target", () => {
    expect(chase(2.95, 3, 10, 0.5)).toBe(3);
  });
});

describe("decorAt", () => {
  it("rests on each step", () => {
    expect(decorAt(2)).toBe(2);
    expect(decorAt(3)).toBe(3);
  });

  it("makes its whole way over the first two thirds of the scroll between two steps", () => {
    expect(decorAt(2 + 1 / 3)).toBeCloseTo(2.5);
    expect(decorAt(2 + 2 / 3)).toBeCloseTo(3);
  });

  it("stands still on the last third", () => {
    expect(decorAt(2.7)).toBe(3);
    expect(decorAt(2.99)).toBe(3);
  });
});
