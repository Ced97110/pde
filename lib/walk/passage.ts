// The geometry of the walk: how one photograph gives way to the next through an opening. No DOM here.

// Left, top, right, bottom, in pixels of the screen.
export type Edges = [number, number, number, number];

export interface Screen {
  width: number;
  height: number;
}

export interface Passage {
  // The fixed point of the walk, in pixels.
  origin: [number, number];
  // How much closer the camera is once through.
  zoom: number;
  // The opening as the next photograph sees it, in its own pixels.
  clip: Edges;
}

// A screen of scroll for each photograph, but the white page leaves at the first movement: one notch of the wheel.
export const FIRST_MOVE = 0.1;

// Scroll since the stage was pinned, in screens, to the step shown: 0 is the white page.
export function stepAt(screens: number, photographs: number): number {
  if (screens < FIRST_MOVE) return 0;
  return Math.min(photographs, 1 + Math.floor(screens - FIRST_MOVE));
}

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

// Where an opening of a photograph falls on the screen, the photograph covering it (object-fit: cover).
export function openingOnScreen(
  opening: readonly [number, number, number, number],
  photo: Screen,
  focus: readonly [number, number],
  screen: Screen,
): Edges {
  const scale = Math.max(screen.width / photo.width, screen.height / photo.height);
  const width = photo.width * scale;
  const height = photo.height * scale;
  const left = (screen.width - width) * focus[0];
  const top = (screen.height - height) * focus[1];
  return [
    clamp(left + opening[0] * width, 0, screen.width),
    clamp(top + opening[1] * height, 0, screen.height),
    clamp(left + opening[2] * width, 0, screen.width),
    clamp(top + opening[3] * height, 0, screen.height),
  ];
}

// The next photograph stands in the smallest box that has the shape of the screen and holds the opening.
// Walking in brings that box to the whole screen.
export function passageThrough([left, top, right, bottom]: Edges, screen: Screen): Passage {
  const share = clamp(Math.max((right - left) / screen.width, (bottom - top) / screen.height), 0.05, 1);
  const zoom = 1 / share;
  const boxLeft = clamp((left + right - screen.width * share) / 2, 0, screen.width * (1 - share));
  const boxTop = clamp((top + bottom - screen.height * share) / 2, 0, screen.height * (1 - share));
  const origin: [number, number] =
    share === 1 ? [screen.width / 2, screen.height / 2] : [boxLeft / (1 - share), boxTop / (1 - share)];
  return {
    origin,
    zoom,
    clip: [(left - boxLeft) * zoom, (top - boxTop) * zoom, (right - boxLeft) * zoom, (bottom - boxTop) * zoom],
  };
}
