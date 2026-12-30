import { describe, expect, it } from "vitest";
import { ARRIVAL_FOV, GROUND_CLEARANCE, SHAKE_SECONDS, fallPose, isNeighbour, fallen, mixPose, offsetOf, opticsAt, shake, speed, type Pose } from "../dive";

const top: Pose = { x: 40, y: 0.2, z: -9, distance: 230, pitch: Math.PI / 2, azimuth: 0, fov: 32, top: 0 };
const end: Pose = { x: 40, y: 0.2, z: -9, distance: 5, pitch: Math.PI / 4, azimuth: -1, fov: ARRIVAL_FOV, top: 300 };
const steps = Array.from({ length: 201 }, (_, index) => index / 200);
const fall = steps.map((progress) => fallPose(top, end, progress));

describe("the dive", () => {
  it("starts very high, straight above the place", () => {
    const offset = offsetOf(fall[0]);
    expect(offset.y).toBeCloseTo(230);
    expect(Math.hypot(offset.x, offset.z)).toBeCloseTo(0);
  });

  it("ends on the place at 45 degrees, exactly on the resting view", () => {
    const last = fall[200];
    const offset = offsetOf(last);
    expect(offset.y).toBeCloseTo(Math.hypot(offset.x, offset.z));
    for (const key of Object.keys(end) as (keyof Pose)[]) expect(last[key]).toBeCloseTo(end[key]);
  });

  it("only comes down, and stays clear of the ground", () => {
    const heights = fall.map((pose) => offsetOf(pose).y);
    heights.slice(1).forEach((height, index) => expect(height).toBeLessThanOrEqual(heights[index] + 1e-9));
    expect(Math.min(...heights)).toBeGreaterThan(GROUND_CLEARANCE);
  });

  it("keeps most of the pull-up for the last moments", () => {
    const pitch = (progress: number) => (fallPose(top, end, progress).pitch * 180) / Math.PI;
    expect(pitch(0.5)).toBeGreaterThan(80);
    expect(pitch(0.7)).toBeGreaterThan(65);
  });

  it("starts slowly, is fastest in mid-course and stops sharply", () => {
    const speeds = steps.map(speed);
    const fastest = steps[speeds.indexOf(Math.max(...speeds))];
    expect(fastest).toBeGreaterThan(0.35);
    expect(fastest).toBeLessThan(0.6);
    expect(Math.max(...speeds)).toBeGreaterThan(0.97);
    expect(speed(0.1)).toBeLessThan(0.1);
    expect(speed(1)).toBe(0);
    // The speed is the slope of the way fallen.
    expect((fallen(0.501) - fallen(0.499)) / 0.002).toBeCloseTo(speed(0.5) * 4, 1);
  });

  it("widens the view to about 85 degrees, then comes back to 50", () => {
    const views = fall.map(({ fov }) => fov);
    const widest = Math.max(...views);
    expect(views[0]).toBe(32);
    expect(widest).toBeGreaterThan(83);
    expect(widest).toBeLessThanOrEqual(85);
    expect(steps[views.indexOf(widest)]).toBeGreaterThan(0.35);
    expect(steps[views.indexOf(widest)]).toBeLessThan(0.6);
    expect(views[200]).toBeCloseTo(50);
  });

  it("never lets the ground visibly back away while the view widens", () => {
    const scale = fall.map(({ distance, fov }) => 1 / (distance * Math.tan((fov * Math.PI) / 360)));
    scale.slice(1).forEach((value, index) => expect(value).toBeGreaterThan(scale[index] * 0.995));
    expect(Math.min(...scale)).toBeGreaterThan(scale[0] * 0.97);
  });

  it("goes through blue air, clouds, then haze, and arrives in clear air", () => {
    expect(opticsAt(0)).toMatchObject({ veil: 1, clouds: 0, haze: 0, blur: 0 });
    expect(opticsAt(0.45).clouds).toBeGreaterThan(0.9);
    expect(opticsAt(0.65).haze).toBeGreaterThan(0.9);
    for (const value of Object.values(opticsAt(1))) expect(value).toBe(0);
  });

  it("shakes only after the arrival, slightly, and dies out", () => {
    const size = (seconds: number) => Math.hypot(shake(seconds).x, shake(seconds).y);
    const strongest = (from: number, to: number) => Math.max(...steps.map((step) => size(from + (to - from) * step)));
    expect(shake(-0.1)).toEqual({ x: 0, y: 0, roll: 0 });
    expect(shake(0)).toEqual({ x: 0, y: 0, roll: 0 });
    expect(strongest(0, 0.2)).toBeGreaterThan(0.002);
    expect(strongest(0, SHAKE_SECONDS)).toBeLessThan(0.012);
    expect(strongest(0.3, 0.6)).toBeLessThan(strongest(0, 0.3) / 3);
    expect(shake(SHAKE_SECONDS)).toEqual({ x: 0, y: 0, roll: 0 });
  });

  it("leaves from any view, also from another place near the ground", () => {
    const low: Pose = { ...end, x: -30, z: 20 };
    expect(mixPose(low, top, 0)).toEqual(low);
    expect(mixPose(low, top, 1)).toMatchObject({ x: 40, z: -9, pitch: Math.PI / 2 });
    // It gains height before it moves sideways.
    const early = mixPose(low, top, 0.3);
    expect((early.x - low.x) / (top.x - low.x)).toBeLessThan(0.1);
  });
});

describe("two places side by side", () => {
  it("are neighbours under ten kilometres, and only then", () => {
    expect(isNeighbour({ x: 0, z: 0 }, { x: 6, z: 7.9 })).toBe(true);
    expect(isNeighbour({ x: 0, z: 0 }, { x: 6, z: 8.1 })).toBe(false);
  });
});
