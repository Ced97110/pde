import { describe, expect, it } from "vitest";
import { EXIT, LANDING, OVER_BEACH, burstAt, HOLD, LEAD, MOVE, PAGE_SCREENS, PASSAGE, STEPS, TOP_SPEED, FILM_FALL, FILM_FROM, FILM_MOVE, fallAt, filmSpeed, follow, landingAt, positionAt, restingStep, screensFor } from "../timeline";

describe("the rhythm of the descent", () => {
  it("makes a page of 20.2 screens for ten steps", () => {
    expect(STEPS).toBe(10);
    expect(PAGE_SCREENS).toBeCloseTo(20.2);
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
    for (let frame = 0; frame < 60 * 40; frame += 1) shown = follow(shown, STEPS - 1, 1 / 60);
    expect(shown).toBe(STEPS - 1);
  });

  it("falls past the beach down to the sea, and tangles the first photograph into the rush", () => {
    expect(fallAt(0)).toBe(0);
    expect(fallAt(OVER_BEACH)).toBeCloseTo(1);
    expect(fallAt(1)).toBeGreaterThan(1.4);
    // The photograph comes while the map is still falling, and is whole before the stop.
    expect(landingAt(OVER_BEACH)).toBe(0);
    expect(landingAt(LANDING[0] + 0.05)).toBeGreaterThan(0);
    expect(fallAt(LANDING[0] + 0.05)).toBeGreaterThan(fallAt(LANDING[0]));
    expect(landingAt(0.9)).toBe(1);
    expect(burstAt(LANDING[0])).toBe(1);
    expect(burstAt(1)).toBe(0);
  });

  it("plays the photographs by themselves after the landing, and gives each sentence the time to be read", () => {
    const words = () => 6;
    // The fall carries the visitor from the very first screen.
    expect(filmSpeed(0, words)).toBeGreaterThan(0);
    expect(filmSpeed(FILM_FROM - 0.1, words)).toBeCloseTo((FILM_FROM - LEAD) / FILM_FALL);
    expect(filmSpeed(FILM_FROM + 0.1, words)).toBeCloseTo(HOLD / 5);
    expect(filmSpeed(FILM_FROM + HOLD + 0.1, words)).toBeCloseTo(MOVE / FILM_MOVE);
    expect(filmSpeed(screensFor(STEPS - 1), words)).toBe(0);
    // A step a passage never passes the speed that the eye can follow.
    expect(1 / FILM_MOVE).toBeLessThan(TOP_SPEED);
  });

  it("shows a text only at rest", () => {
    expect(restingStep(2, 2)).toBe(2);
    expect(restingStep(2.3, 3)).toBeNull();
    expect(restingStep(2.005, 3)).toBeNull();
  });
});
