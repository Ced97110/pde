import { MAP_BOUNDS, MAP_GRID } from "@/content/map";
import type { ReliefSquare } from "@/content/mapRelief";

// The fine relief of a square as _ref/carte/scripts/relief_lieux.py stores it: altitudes in decimetres, each row
// written as differences from west to east, then one byte of open sky per point.
export function unpackRelief(buffer: ArrayBuffer, points: number) {
  if (buffer.byteLength !== points * points * 3) throw new Error("relief");
  const steps = new Int16Array(buffer, 0, points * points);
  // Altitudes in metres, the sea floor below zero; row 0 is the north.
  const metres = new Float32Array(points * points);
  for (let row = 0; row < points; row++) {
    let sum = 0;
    for (let column = 0; column < points; column++) {
      sum += steps[row * points + column];
      metres[row * points + column] = sum / 10;
    }
  }
  return { metres, sky: new Uint8Array(buffer, points * points * 2, points * points) };
}

// Where a point of a square lies on the earth. Points run from the centre of the first cell of the square.
export function reliefPosition(square: ReliefSquare, row: number, column: number, points: number) {
  const across = (square.column + 0.5 + (column / (points - 1)) * square.columns) / MAP_GRID;
  const down = (square.row + 0.5 + (row / (points - 1)) * square.rows) / MAP_GRID;
  return {
    latitude: MAP_BOUNDS.north - down * (MAP_BOUNDS.north - MAP_BOUNDS.south),
    longitude: MAP_BOUNDS.west + across * (MAP_BOUNDS.east - MAP_BOUNDS.west),
  };
}
