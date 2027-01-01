import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { MAP_BOUNDS, MAP_GRID, mapPlaces } from "@/content/map";
import { RELIEF_POINTS, reliefSquares } from "@/content/mapRelief";
import { reliefPosition, unpackRelief } from "../relief";

const P = RELIEF_POINTS;
const read = (id: string) => {
  const packed = gunzipSync(readFileSync(`public/map/relief-${id}.bin.gz`));
  return unpackRelief(packed.buffer.slice(packed.byteOffset, packed.byteOffset + packed.byteLength) as ArrayBuffer, P);
};
const kilometres = (a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) =>
  Math.hypot((a.latitude - b.latitude) * 111.2, (a.longitude - b.longitude) * 106.8);
// The first cell of the fine picture of a place, as scene.ts and ign_site.py count it.
const first = (cell: number) => Math.min(Math.max(2 * Math.floor((cell - 20) / 2 + 0.5), 0), MAP_GRID - 42);

describe("the fine relief around the places", () => {
  it("serves every place of the map with one square that its fine picture covers", () => {
    for (const place of mapPlaces) {
      const squares = reliefSquares.filter((square) => square.places.includes(place.id));
      expect(squares, place.id).toHaveLength(1);
      const [square] = squares;
      const column = first(((place.longitude - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west)) * MAP_GRID - 0.5);
      const row = first(((MAP_BOUNDS.north - place.latitude) / (MAP_BOUNDS.north - MAP_BOUNDS.south)) * MAP_GRID - 0.5);
      expect(square.column).toBeGreaterThanOrEqual(column);
      expect(square.column + square.columns).toBeLessThanOrEqual(column + 40);
      expect(square.row).toBeGreaterThanOrEqual(row);
      expect(square.row + square.rows).toBeLessThanOrEqual(row + 40);
    }
  });

  it("puts the top of La Soufrière where it stands, at its height", () => {
    const square = reliefSquares.find((entry) => entry.places.includes("soufriere"))!;
    const { metres } = read(square.id);
    let top = 0;
    for (let at = 1; at < metres.length; at++) if (metres[at] > metres[top]) top = at;
    // 1,467 m officially; a point is the mean of the 14 m around it.
    expect(metres[top]).toBeGreaterThan(1455);
    expect(metres[top]).toBeLessThan(1468);
    // The highest point of another relief (Terrain Tiles, _ref/carte/relief.json), which is not the source of this one.
    const elsewhere = { latitude: 16.04482, longitude: -61.66523 };
    expect(kilometres(reliefPosition(square, Math.floor(top / P), top % P, P), elsewhere)).toBeLessThan(0.25);
  });

  it("keeps the sea below zero and the places of the shore at the level of the sea", () => {
    const beach = mapPlaces.find((place) => place.id === "plage")!;
    const square = reliefSquares.find((entry) => entry.places.includes("plage"))!;
    const { metres, sky } = read(square.id);
    let nearest = 0;
    let best = Infinity;
    for (let at = 0; at < metres.length; at++) {
      const away = kilometres(reliefPosition(square, Math.floor(at / P), at % P, P), beach);
      if (away < best) [best, nearest] = [away, at];
    }
    expect(best).toBeLessThan(0.02);
    expect(Math.abs(metres[nearest])).toBeLessThan(5);
    // Two kilometres out to sea, south of the beach: water.
    const row = Math.floor(nearest / P) + Math.round((2 / (((square.rows / MAP_GRID) * (MAP_BOUNDS.north - MAP_BOUNDS.south)) * 111.2)) * (P - 1));
    expect(row).toBeLessThan(P);
    expect(metres[row * P + (nearest % P)]).toBeLessThan(-1);
    // The open sky is never written darker than 0.3.
    expect(sky.reduce((least, value) => Math.min(least, value), 255)).toBeGreaterThanOrEqual(76);
  });

  it("refuses a file of the wrong size", () => {
    expect(() => unpackRelief(new ArrayBuffer(10), P)).toThrow();
  });
});
