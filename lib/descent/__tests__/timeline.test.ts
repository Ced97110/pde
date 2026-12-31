import { describe, expect, it } from "vitest";
import { AIR_STEPS, EXIT, HOLD, LEAD, MOVE, PAGE_SCREENS, PASSAGE, STEPS, TOP_SPEED, FILM_FALL, FILM_FROM, FILM_MOVE, fallAt, filmSpeed, follow, landingAt, positionAt, restingStep, screensFor } from "../timeline";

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

  it("falls on the map from the whole island to the beach, and lands on the first photograph only once the map has stopped", () => {
    expect(fallAt(0)).toBe(0);
    expect(fallAt(AIR_STEPS - 1)).toBe(1);
    expect(landingAt(AIR_STEPS - 1)).toBe(0);
    expect(landingAt(AIR_STEPS - 0.5)).toBeCloseTo(0.5);
    expect(landingAt(AIR_STEPS)).toBe(1);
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
    expect(landingAt(1)).toBe(0);
    expect(fallAt(1.5)).toBeGreaterThan(1);
  });

  it("shows a text only at rest", () => {
    expect(restingStep(2, 2)).toBe(2);
    expect(restingStep(2.3, 3)).toBeNull();
    expect(restingStep(2.005, 3)).toBeNull();
  });
});
