import { Box3, PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { isInSight } from "../sight";

const camera = new PerspectiveCamera(50, 1.5, 0.05, 30);
const boxAt = (x: number, z: number) => new Box3().setFromCenterAndSize(new Vector3(x, 0, z), new Vector3(1, 1, 1));

describe("isInSight", () => {
  it("keeps what stands in front of the camera", () => expect(isInSight(boxAt(0, -5), camera)).toBe(true));
  it("skips what lies behind it", () => expect(isInSight(boxAt(0, 5), camera)).toBe(false));
  it("skips what is too far", () => expect(isInSight(boxAt(0, -60), camera)).toBe(false));
  it("skips what is beside the view", () => expect(isInSight(boxAt(20, -5), camera)).toBe(false));
});
