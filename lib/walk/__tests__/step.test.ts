import { describe, expect, it } from "vitest";
import { stepAt } from "../step";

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
