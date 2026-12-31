// The home page tells one day. From the reviews on, its ground follows the light: day, dusk, the sea of the 3D map,
// then the same sea at night. An "hour" is a place on that path: 0 is day and 4 is night.

const DAY = "#ffffff";
// The warm haze of the 3D map, paler: also the pink grey of the clouds in the photograph before it.
const DUSK = "#c6b3b7";
// The last ground on which dark ink still reads.
const LATE_DUSK = "#6d7690";
// The open sea of the 3D map as it is really drawn (measured on the canvas), so that the map can melt into the page.
export const SEA = "#072b4d";
export const NIGHT = "#041c33";
export const HOURS = { day: 0, dusk: 1, lateDusk: 2, sea: 3, night: 4 } as const;
const GROUNDS = [DAY, DUSK, LATE_DUSK, SEA, NIGHT];

const INK = "#062a2c";
export const GOLD = "#f7e3b5";
const DAY_LINE = "#4e9f9a";

type Colour = [number, number, number];

const parse = (hex: string): Colour => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as Colour;
const mix = (from: Colour, to: Colour, share: number) => from.map((value, index) => Math.round(value + (to[index] - value) * share)) as Colour;
const css = (colour: Colour) => `rgb(${colour.join(", ")})`;

export function luminance(colour: Colour): number {
  const [red, green, blue] = colour.map((value) => {
    const share = value / 255;
    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

// Black and white read equally well on a ground of this luminance (4.58:1). No other pair of inks stays above 4.5:1
// while the ground crosses it, so the ink goes through black, then white, and only then takes its gold.
const TURN = 0.179;

export interface Light {
  ground: Colour;
  ink: Colour;
  line: Colour;
}

export function lightAt(hour: number): Light {
  const from = Math.min(Math.floor(hour), GROUNDS.length - 2);
  const ground = mix(parse(GROUNDS[from]), parse(GROUNDS[from + 1]), hour - from);
  const light = luminance(ground);
  const isDark = light < TURN;
  const ink = isDark
    ? mix([255, 255, 255], parse(GOLD), Math.min((TURN - light) / (TURN - luminance(parse(SEA))), 1))
    : mix(parse(INK), [0, 0, 0], Math.min(Math.max(hour - HOURS.dusk, 0), 1));
  // Hairlines: the green of the day, then a faint trace of the ink.
  const line = isDark ? mix(ground, ink, 0.4) : mix(parse(DAY_LINE), mix(ground, ink, 0.6), Math.min(hour, 1));
  return { ground, ink, line };
}

export const lightStyle = (hour: number) => {
  const { ground, ink, line } = lightAt(hour);
  return { "--page-ground": css(ground), "--page-ink": css(ink), "--page-line": css(line) };
};

// The hour at a scroll position, from the positions where each hour is reached. A tall screen can bring two of them
// out of order: each one then waits for the one before.
export function hourAt(scroll: number, stops: { at: number; hour: number }[]): number {
  let [previousAt, previousHour] = [stops[0].at, stops[0].hour];
  if (scroll <= previousAt) return previousHour;
  for (const { at, hour } of stops.slice(1)) {
    const end = Math.max(at, previousAt + 1);
    if (scroll < end) return previousHour + ((scroll - previousAt) / (end - previousAt)) * (hour - previousHour);
    [previousAt, previousHour] = [end, hour];
  }
  return previousHour;
}
