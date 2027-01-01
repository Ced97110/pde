import { describe, expect, it } from "vitest";
import { isNewGesture, nextStop } from "../stops";

const stops = [0, 900, 1800, 2700, 3600];

describe("nextStop", () => {
  it("goes one screen at a time, in both directions", () => {
    expect(nextStop(0, true, stops)).toBe(900);
    expect(nextStop(900.6, true, stops)).toBe(1800);
    expect(nextStop(1800, false, stops)).toBe(900);
  });
  it("comes back to a whole screen from in between", () => {
    expect(nextStop(1000, true, stops)).toBe(1800);
    expect(nextStop(1000, false, stops)).toBe(900);
  });
  it("leaves the rest of the page free", () => {
    expect(nextStop(3600, true, stops)).toBeNull();
    expect(nextStop(5000, false, stops)).toBeNull();
    expect(nextStop(0, false, stops)).toBeNull();
    expect(nextStop(0, true, [])).toBeNull();
  });
});

describe("isNewGesture", () => {
  it("ignores the tail of a trackpad gesture", () => {
    expect(isNewGesture({ time: 16, delta: 50 }, { time: 0, delta: 60 })).toBe(false);
    expect(isNewGesture({ time: 16, delta: 1 }, { time: 0, delta: 1 })).toBe(false);
  });
  it("takes each notch of a wheel, even without a pause, and a change of direction", () => {
    expect(isNewGesture({ time: 60, delta: 100 }, { time: 0, delta: 100 })).toBe(true);
    expect(isNewGesture({ time: 400, delta: 3 }, { time: 0, delta: 100 })).toBe(true);
    expect(isNewGesture({ time: 16, delta: -5 }, { time: 0, delta: 60 })).toBe(true);
  });
});
