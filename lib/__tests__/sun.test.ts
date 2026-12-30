import { describe, expect, it } from "vitest";
import { clockTime, sunDay, sunMoment, sunPosition } from "../sun";

// Reference values from the Python library astral 3 (an independent implementation), same coordinates, in UTC.
const EPHEMERIS = [
  { day: "2026-12-30", sunrise: "2026-12-30T10:32:59Z", noon: "2026-12-30T16:07:47Z", sunset: "2026-12-30T21:43:16Z" },
  { day: "2027-03-20", sunrise: "2027-03-20T10:09:58Z", noon: "2027-03-20T16:13:11Z", sunset: "2027-03-20T22:16:13Z" },
  { day: "2027-06-21", sunrise: "2027-06-21T09:34:40Z", noon: "2027-06-21T16:07:11Z", sunset: "2027-06-21T22:40:00Z" },
  { day: "2027-09-23", sunrise: "2027-09-23T09:54:49Z", noon: "2027-09-23T15:58:10Z", sunset: "2027-09-23T22:00:50Z" },
];
const TOLERANCE_MS = 90_000;

describe("sunDay", () => {
  it.each(EPHEMERIS)("matches the ephemeris within 90 seconds on $day", ({ day, ...expected }) => {
    const computed = sunDay(new Date(`${day}T16:00:00Z`));
    for (const event of ["sunrise", "noon", "sunset"] as const) {
      expect(Math.abs(computed[event].getTime() - Date.parse(expected[event]))).toBeLessThan(TOLERANCE_MS);
    }
  });

  it("uses the civil day at Sainte-Anne, not the UTC day", () => {
    // 02:00 UTC on the 31st is still 22:00 on the 30th at Sainte-Anne.
    expect(sunDay(new Date("2026-12-31T02:00:00Z")).sunrise.toISOString().slice(0, 10)).toBe("2026-12-30");
  });
});

// Azimuth and elevation in degrees from astral 3, without refraction.
const POSITIONS: Array<[string, number, number]> = [
  ["2026-12-30T10:40:00Z", 114.41, 0.75],
  ["2026-12-30T13:00:00Z", 129.4, 29.48],
  ["2026-12-30T16:07:00Z", 179.6, 50.64],
  ["2026-12-30T21:30:00Z", 245.17, 2.11],
  ["2027-06-21T10:00:00Z", 66.96, 4.77],
  ["2027-06-21T20:00:00Z", 287.56, 35.17],
];

describe("sunPosition", () => {
  it.each(POSITIONS)("matches the ephemeris within half a degree at %s", (iso, azimuth, elevation) => {
    const position = sunPosition(new Date(iso));
    expect(Math.abs(position.azimuth - azimuth)).toBeLessThan(0.5);
    expect(Math.abs(position.elevation - elevation)).toBeLessThan(0.5);
  });

  it("puts the sun far under the horizon in the middle of the night", () => {
    expect(sunPosition(new Date("2026-12-31T04:00:00Z")).elevation).toBeLessThan(-80);
  });
});

describe("sunMoment", () => {
  it.each([
    ["2026-12-30T06:00:00Z", "night"],
    ["2026-12-30T10:10:00Z", "dawn"],
    ["2026-12-30T15:00:00Z", "day"],
    ["2026-12-30T21:20:00Z", "dusk"],
    ["2026-12-30T23:30:00Z", "evening"],
  ])("reads %s as %s", (iso, phase) => {
    expect(sunMoment(new Date(iso)).phase).toBe(phase);
  });

  it("counts the minutes to sunrise and places the sun along the day", () => {
    expect(sunMoment(new Date("2026-12-30T10:10:00Z")).minutesLeft).toBe(23);
    expect(sunMoment(new Date("2026-12-30T16:07:47Z")).progress).toBeCloseTo(0.5, 2);
  });

  it("announces tomorrow's sunrise once the sun has set", () => {
    expect(sunMoment(new Date("2026-12-30T23:30:00Z")).sunrise.toISOString().slice(0, 10)).toBe("2026-12-31");
  });
});

describe("clockTime", () => {
  it("shows the hour at Sainte-Anne on a 24-hour clock", () => {
    expect(clockTime(new Date("2026-12-30T10:32:59Z"))).toBe("06:32");
    expect(clockTime(new Date("2026-12-30T04:05:00Z"))).toBe("00:05");
  });
});
