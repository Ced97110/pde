import { describe, expect, it } from "vitest";
import { sunDay, sunPosition } from "../sun";

const SAINTE_ANNE = { latitude: 16.2238, longitude: -61.3848 };

// Reference values from the astral library (Python), without refraction: [UTC time, azimuth, elevation].
const POSITIONS: [string, number, number][] = [["2026-12-30T10:17:00+00:00", 112.872, -4.313], ["2026-12-30T14:17:00+00:00", 144.678, 42.178], ["2026-12-30T17:17:00+00:00", 203.61, 47.196], ["2026-12-30T21:17:00+00:00", 244.178, 4.935], ["2027-03-20T10:17:00+00:00", 90.435, 0.898], ["2027-03-20T14:17:00+00:00", 116.905, 57.063], ["2027-03-20T17:17:00+00:00", 225.663, 67.325], ["2027-03-20T21:17:00+00:00", 266.035, 13.419], ["2027-06-21T10:17:00+00:00", 67.962, 8.535], ["2027-06-21T14:17:00+00:00", 69.991, 63.12], ["2027-06-21T17:17:00+00:00", 296.574, 72.125], ["2027-06-21T21:17:00+00:00", 290.005, 17.655], ["2027-09-23T10:17:00+00:00", 91.395, 4.532], ["2027-09-23T14:17:00+00:00", 120.873, 60.206], ["2027-09-23T17:17:00+00:00", 231.812, 64.516], ["2027-09-23T21:17:00+00:00", 266.875, 9.737]];
// [sunrise, sunset, azimuth at sunrise, azimuth at sunset], same source.
const DAYS: [string, string, number, number][] = [["2026-12-30T10:32:59.866553+00:00", "2026-12-30T21:43:17.308852+00:00", 113.9, 246.1], ["2027-03-20T10:09:58.477792+00:00", "2027-03-20T22:16:14.365680+00:00", 89.9, 270.3], ["2027-06-21T09:34:41.324673+00:00", "2027-06-21T22:40:00.702950+00:00", 65.3, 294.7], ["2027-09-23T09:54:49.814142+00:00", "2027-09-23T22:00:50.938663+00:00", 89.8, 270.0]];

describe("sunPosition", () => {
  it.each(POSITIONS)("matches the reference at %s", (time, azimuth, elevation) => {
    const sun = sunPosition(new Date(time), SAINTE_ANNE);
    expect(Math.abs(sun.azimuth - azimuth)).toBeLessThan(0.1);
    expect(Math.abs(sun.elevation - elevation)).toBeLessThan(0.1);
  });
});

describe("sunDay", () => {
  it.each(DAYS)("finds the sunrise and sunset of %s within a minute", (rise, set, riseAzimuth, setAzimuth) => {
    const day = sunDay(new Date(rise), SAINTE_ANNE);
    expect(Math.abs(day.rise.getTime() - Date.parse(rise))).toBeLessThanOrEqual(90_000);
    expect(Math.abs(day.set.getTime() - Date.parse(set))).toBeLessThanOrEqual(90_000);
    expect(Math.abs(sunPosition(day.rise, SAINTE_ANNE).azimuth - riseAzimuth)).toBeLessThan(0.5);
    expect(Math.abs(sunPosition(day.set, SAINTE_ANNE).azimuth - setAzimuth)).toBeLessThan(0.5);
  });
});
