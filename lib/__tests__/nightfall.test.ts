import { describe, expect, it } from "vitest";
import { HOURS, hourAt, lightAt, luminance } from "../nightfall";

const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

describe("nightfall", () => {
  it("keeps the ink readable at every hour, the turn from dark to light ink included", () => {
    for (let hour = 0; hour <= 4; hour += 0.002) {
      const { ground, ink } = lightAt(hour);
      expect(contrast(luminance(ground), luminance(ink)), `hour ${hour.toFixed(3)}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("only ever gets darker", () => {
    let previous = Infinity;
    for (let hour = 0; hour <= 4; hour += 0.01) {
      const light = luminance(lightAt(hour).ground);
      expect(light).toBeLessThanOrEqual(previous);
      previous = light;
    }
  });

  it("starts on the white page and reaches the sea and the night exactly", () => {
    expect(lightAt(HOURS.day)).toMatchObject({ ground: [255, 255, 255], ink: [6, 42, 44] });
    expect(lightAt(HOURS.sea)).toMatchObject({ ground: [7, 43, 77], ink: [247, 227, 181] });
    expect(lightAt(HOURS.night).ground).toEqual([4, 28, 51]);
  });

  it("follows the scroll between its stops, also when a tall screen brings them out of order", () => {
    const stops = [{ at: 100, hour: 0 }, { at: 200, hour: 1 }, { at: 150, hour: 2 }, { at: 400, hour: 3 }];
    expect(hourAt(0, stops)).toBe(0);
    expect(hourAt(150, stops)).toBe(0.5);
    expect(hourAt(200, stops)).toBe(1);
    expect(hourAt(201, stops)).toBe(2);
    expect(hourAt(999, stops)).toBe(3);
  });
});
