// The maths of the dive on a place: where the camera is, how fast it falls, and how strong the optics are.
// Nothing here knows about three.js or the map, so that all of it can be tested on its own.
// One unit is one kilometre, angles are in radians except the field of view, which is in degrees.

// A camera described by what it looks at. Mixing these numbers gives a smooth flight between any two views,
// which mixing two camera positions does not.
export interface Pose {
  x: number;
  y: number;
  z: number;
  distance: number;
  // Straight down is a quarter turn, the horizon is zero.
  pitch: number;
  // The side the camera stands on: zero is south of the target, so that north is up.
  azimuth: number;
  fov: number;
  // Pixels at the top of the canvas hidden by the card.
  top: number;
}

export interface Optics {
  blur: number;
  fringe: number;
  vignette: number;
  veil: number;
  clouds: number;
  haze: number;
}

// The camera first swings up above the place, then falls. Together they stay near three seconds and a half.
export const LIFT_SECONDS = 0.7;
export const FALL_SECONDS = 2.7;
export const SHAKE_SECONDS = 0.6;
// Two places closer than this, in kilometres, are neighbours: going from one to the other is a short glide near the
// ground, not a new fall from the sky. The arrival view shows about that much land around a place.
export const NEIGHBOUR_KM = 10;
export const GLIDE_SECONDS = 1.4;
export const isNeighbour = (from: { x: number; z: number }, to: { x: number; z: number }) => Math.hypot(to.x - from.x, to.z - from.z) < NEIGHBOUR_KM;
export const WIDEST_FOV = 85;
export const ARRIVAL_FOV = 50;
export const ARRIVAL_PITCH = Math.PI / 4;
// The camera never comes closer to the ground than this, in kilometres of the (doubled) relief.
export const GROUND_CLEARANCE = 3;
export const NO_OPTICS: Optics = { blur: 0, fringe: 0, vignette: 0, veil: 0, clouds: 0, haze: 0 };

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
export const mix = (from: number, to: number, share: number) => from + (to - from) * share;
export const smoothstep = (from: number, to: number, value: number) => {
  const share = clamp((value - from) / (to - from));
  return share * share * (3 - 2 * share);
};

// The fall follows the curve cubic-bezier(0.7, 0, 0.2, 1): slow, then very fast, then a sharp stop.
const [X1, X2] = [0.7, 0.2];
const bezierAt = (progress: number) => {
  let [low, high] = [0, 1];
  for (let pass = 0; pass < 30; pass++) {
    const s = (low + high) / 2;
    const x = 3 * X1 * s * (1 - s) ** 2 + 3 * X2 * s * s * (1 - s) + s ** 3;
    if (x < progress) low = s;
    else high = s;
  }
  return (low + high) / 2;
};

// Share of the fall done at a given share of its time.
export const fallen = (progress: number) => {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  const s = bezierAt(progress);
  return s * s * (3 - 2 * s);
};

// How fast the ground rushes in, from 0 to 1 at the fastest moment.
const PEAK = 4;
export const speed = (progress: number) => {
  if (progress <= 0 || progress >= 1) return 0;
  const s = bezierAt(progress);
  const time = 3 * X1 * (1 - s) * (1 - 3 * s) + 3 * X2 * s * (2 - 3 * s) + 3 * s * s;
  return clamp((6 * s * (1 - s)) / time / PEAK);
};

// Wide at full speed: the edges of the picture stretch. The power keeps the ground from backing away at the start,
// since a wider view also shows everything smaller.
export const fieldOfView = (progress: number, from: number) => {
  const base = mix(from, ARRIVAL_FOV, fallen(progress));
  return mix(base, WIDEST_FOV, speed(progress) ** 1.5);
};

// Straight down at first, leaning a little during the fall, and pulled up in the last moment.
export const pitchAt = (progress: number) => {
  const lean = 0.25 * smoothstep(0.15, 0.7, progress) + 0.75 * smoothstep(0.55, 1, progress);
  return mix(Math.PI / 2, ARRIVAL_PITCH, lean);
};

// Distances are mixed by their ratio: going from 200 km to 100 km takes as long as from 10 km to 5 km, as the eye sees it.
const mixDistance = (from: number, to: number, share: number) => from * (to / from) ** share;

export const fallPose = (top: Pose, end: Pose, progress: number): Pose => ({
  x: end.x,
  y: end.y,
  z: end.z,
  distance: mixDistance(top.distance, end.distance, fallen(progress)),
  pitch: pitchAt(progress),
  azimuth: mix(top.azimuth, end.azimuth, smoothstep(0.15, 0.95, progress)),
  fov: fieldOfView(progress, top.fov),
  // The place slides into the part of the picture the card leaves free.
  top: mix(top.top, end.top, smoothstep(0.6, 1, progress)),
});

// A plain flight between two views, for going up and for coming back.
export const mixPose = (from: Pose, to: Pose, share: number): Pose => {
  const distance = mixDistance(from.distance, to.distance, share);
  // Near the ground a sideways move sweeps the screen: move sideways as the height is gained.
  const climb = to.distance - from.distance;
  const across = Math.abs(climb) > 0.2 * from.distance ? (distance - from.distance) / climb : share;
  return {
    x: mix(from.x, to.x, across),
    y: mix(from.y, to.y, across),
    z: mix(from.z, to.z, across),
    distance,
    pitch: mix(from.pitch, to.pitch, share),
    azimuth: mix(from.azimuth, to.azimuth, share),
    fov: mix(from.fov, to.fov, share),
    top: mix(from.top, to.top, share),
  };
};

// Camera position relative to what it looks at.
export const offsetOf = ({ distance, pitch, azimuth }: Pose) => ({
  x: distance * Math.cos(pitch) * Math.sin(azimuth),
  y: distance * Math.sin(pitch),
  z: distance * Math.cos(pitch) * Math.cos(azimuth),
});

// From high up to the ground: blue air, then clouds, then a warm haze that clears before the end.
export const opticsAt = (progress: number): Optics => {
  const rush = speed(progress);
  return {
    blur: rush ** 1.2,
    fringe: rush ** 2,
    vignette: rush,
    veil: 1 - smoothstep(0.1, 0.55, progress),
    clouds: smoothstep(0.16, 0.34, progress) * (1 - smoothstep(0.56, 0.74, progress)),
    haze: smoothstep(0.38, 0.6, progress) * (1 - smoothstep(0.66, 0.97, progress)),
  };
};

export const mixOptics = (from: Optics, to: Optics, share: number): Optics => ({
  blur: mix(from.blur, to.blur, share),
  fringe: mix(from.fringe, to.fringe, share),
  vignette: mix(from.vignette, to.vignette, share),
  veil: mix(from.veil, to.veil, share),
  clouds: mix(from.clouds, to.clouds, share),
  haze: mix(from.haze, to.haze, share),
});

// The jolt of the stop, in seconds since arrival. Sideways and vertical moves are shares of the distance to the ground,
// the roll is an angle: a few pixels at most.
export const shake = (seconds: number) => {
  if (seconds <= 0 || seconds >= SHAKE_SECONDS) return { x: 0, y: 0, roll: 0 };
  const strength = Math.exp(-5 * seconds) * (1 - seconds / SHAKE_SECONDS);
  return {
    x: 0.006 * strength * Math.sin(61 * seconds),
    y: 0.01 * strength * Math.sin(47 * seconds),
    roll: 0.004 * strength * Math.sin(53 * seconds),
  };
};
