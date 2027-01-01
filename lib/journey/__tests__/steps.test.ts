import { describe, expect, it } from "vitest";
import { LAST_STEP, MAX_SPEED, sentenceOpacity, stepAt, walk, type Walk } from "../steps";

describe("stepAt", () => {
  it("goes from 0 to the last step and never backwards", () => {
    let previous = 0;
    for (let screens = -1; screens <= 8; screens += 0.01) {
      const step = stepAt(screens);
      expect(step).toBeGreaterThanOrEqual(previous);
      previous = step;
    }
    expect([stepAt(-1), stepAt(0), stepAt(LAST_STEP), stepAt(20)]).toEqual([0, 0, LAST_STEP, LAST_STEP]);
  });

  it("stands still around each step", () => {
    for (let index = 0; index <= LAST_STEP; index++) {
      for (const shift of [-0.29, 0, 0.29]) expect(stepAt(index + shift)).toBeCloseTo(index, 6);
    }
  });
});

describe("walk", () => {
  for (const frame of [1 / 120, 1 / 60, 1 / 12]) {
    it(`never passes half a step a second, shows every step and stops on the last (${Math.round(1 / frame)} frames a second)`, () => {
      let state: Walk = { step: 0, speed: 0 };
      const seen = new Set<number>();
      let seconds = 0;
      while (state.step !== LAST_STEP && seconds < 30) {
        const next = walk(state, LAST_STEP, frame);
        expect(Math.abs(next.step - state.step) / frame).toBeLessThanOrEqual(MAX_SPEED + 0.01);
        state = next;
        seconds += frame;
        for (let index = 0; index <= LAST_STEP; index++) if (sentenceOpacity(state.step, index) === 1) seen.add(index);
      }
      expect(state).toEqual({ step: LAST_STEP, speed: 0 });
      expect(seconds).toBeGreaterThanOrEqual(LAST_STEP / MAX_SPEED);
      expect(seen.size).toBe(LAST_STEP + 1);
    });
  }

  it("turns back when the page does", () => {
    let state: Walk = { step: 3, speed: MAX_SPEED };
    for (let index = 0; index < 600; index++) state = walk(state, 1, 1 / 60);
    expect(state.step).toBe(1);
  });
});

describe("sentenceOpacity", () => {
  it("shows one sentence at a time, whole on its step", () => {
    for (let step = 0; step <= LAST_STEP; step += 0.01) {
      const visible = [...Array(LAST_STEP + 1).keys()].filter((index) => sentenceOpacity(step, index) > 0);
      expect(visible.length).toBeLessThanOrEqual(1);
    }
    expect(sentenceOpacity(2, 2)).toBe(1);
  });
});
