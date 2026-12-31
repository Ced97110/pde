import { describe, expect, it } from "vitest";
import { DISTANCES, EXIT, HOLD, LEAD, MOVE, PAGE_SCREENS, PASSAGE, STEPS, TOP_SPEED, distanceAt, follow, passageAt, positionAt, restingStep, screensFor } from "../timeline";

describe("the rhythm of the descent", () => {
  it("makes a page of 22.2 screens for eleven steps", () => {
    expect(STEPS).toBe(11);
    expect(PAGE_SCREENS).toBeCloseTo(22.2);
  });

  it("stays on the first step, then moves for 1.3 screens and stops for 0.7", () => {
    expect(positionAt(0)).toBe(0);
    expect(positionAt(LEAD)).toBe(0);
    expect(positionAt(LEAD + MOVE / 2)).toBeCloseTo(0.5);
    expect(positionAt(LEAD + MOVE)).toBe(1);
    expect(positionAt(LEAD + PASSAGE - 0.01)).toBe(1);
    expect(positionAt(PAGE_SCREENS - 1)).toBe(STEPS - 1);
  });

  it("leaves for the island past the last stop, before the end of the page", () => {
    expect(positionAt(EXIT)).toBe(STEPS - 1);
    expect(EXIT).toBeGreaterThan(screensFor(STEPS - 1) + HOLD / 2);
    expect(EXIT).toBeLessThan(PAGE_SCREENS - 1);
  });

  it("scrolls back to a step at rest", () => {
    for (let step = 0; step < STEPS; step += 1) expect(positionAt(screensFor(step))).toBe(step);
  });

  it("never passes half a step a second, and arrives", () => {
    let shown = 0;
    for (let frame = 0; frame < 60; frame += 1) {
      const next = follow(shown, 10, 1 / 60);
      expect(next - shown).toBeLessThanOrEqual(TOP_SPEED / 60 + 1e-9);
      shown = next;
    }
    expect(shown).toBeLessThan(0.51);
    for (let frame = 0; frame < 60 * 40; frame += 1) shown = follow(shown, 10, 1 / 60);
    expect(shown).toBe(10);
  });

  it("brings the same share closer at every instant", () => {
    expect(distanceAt(0)).toBe(DISTANCES[0]);
    expect(distanceAt(0.5) / distanceAt(0.25)).toBeCloseTo(distanceAt(0.75) / distanceAt(0.5));
    expect(distanceAt(STEPS - 1)).toBeCloseTo(DISTANCES[DISTANCES.length - 1]);
  });

  it("changes the scenery only under a full cover", () => {
    for (let passage = 0; passage < STEPS - 1; passage += 1) {
      expect(passageAt(passage + 0.499).scenery).toBe(passage);
      expect(passageAt(passage + 0.501).scenery).toBe(passage + 1);
      expect(passageAt(passage + 0.5).cover).toBe(1);
      expect(passageAt(passage + 0.46).cover).toBe(1);
      expect(passageAt(passage + 0.54).cover).toBe(1);
      expect(passageAt(passage + 0.2).cover).toBe(0);
      expect(passageAt(passage + 0.8).cover).toBe(0);
    }
  });

  it("shows a text only at rest", () => {
    expect(restingStep(2, 2)).toBe(2);
    expect(restingStep(2.3, 3)).toBeNull();
    expect(restingStep(2.005, 3)).toBeNull();
  });
});
