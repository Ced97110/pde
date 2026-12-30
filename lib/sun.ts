// Position of the sun, after the NOAA solar calculator (Meeus, Astronomical Algorithms). No refraction.
export interface Place {
  latitude: number;
  longitude: number;
}

const RADIANS = Math.PI / 180;
const sin = (degrees: number) => Math.sin(degrees * RADIANS);
const cos = (degrees: number) => Math.cos(degrees * RADIANS);
const tan = (degrees: number) => Math.tan(degrees * RADIANS);

// Guadeloupe keeps UTC-4 all year.
export const GUADELOUPE_OFFSET_HOURS = -4;
const MINUTE = 60_000;
const DAY = 86_400_000;
// Centre of the sun when its upper edge touches the sea horizon, refraction included.
const HORIZON_ELEVATION = -0.833;

export function sunPosition(date: Date, { latitude, longitude }: Place) {
  const centuries = (date.getTime() / DAY + 2440587.5 - 2451545) / 36525;
  const meanLongitude = 280.46646 + centuries * (36000.76983 + centuries * 0.0003032);
  const anomaly = 357.52911 + centuries * (35999.05029 - 0.0001537 * centuries);
  const eccentricity = 0.016708634 - centuries * (0.000042037 + 0.0000001267 * centuries);
  const centre =
    sin(anomaly) * (1.914602 - centuries * (0.004817 + 0.000014 * centuries)) +
    sin(2 * anomaly) * (0.019993 - 0.000101 * centuries) +
    sin(3 * anomaly) * 0.000289;
  const node = 125.04 - 1934.136 * centuries;
  const longitudeOnEcliptic = meanLongitude + centre - 0.00569 - 0.00478 * sin(node);
  const obliquity =
    23 + (26 + (21.448 - centuries * (46.815 + centuries * (0.00059 - centuries * 0.001813))) / 60) / 60 + 0.00256 * cos(node);
  const declination = Math.asin(sin(obliquity) * sin(longitudeOnEcliptic)) / RADIANS;
  const y = tan(obliquity / 2) ** 2;
  const equationOfTime =
    (4 / RADIANS) *
    (y * sin(2 * meanLongitude) -
      2 * eccentricity * sin(anomaly) +
      4 * eccentricity * y * sin(anomaly) * cos(2 * meanLongitude) -
      0.5 * y * y * sin(4 * meanLongitude) -
      1.25 * eccentricity * eccentricity * sin(2 * anomaly));
  const minutesOfDay = (date.getTime() % DAY) / MINUTE;
  const hourAngle = (minutesOfDay + equationOfTime + 4 * longitude) / 4 - 180;
  const elevation = Math.asin(sin(latitude) * sin(declination) + cos(latitude) * cos(declination) * cos(hourAngle)) / RADIANS;
  const fromSouth = Math.atan2(sin(hourAngle), cos(hourAngle) * sin(latitude) - tan(declination) * cos(latitude)) / RADIANS;
  return { azimuth: (fromSouth + 540) % 360, elevation };
}

// Sunrise and sunset of the Guadeloupe day that holds `date`, to the minute.
export function sunDay(date: Date, place: Place) {
  const shift = GUADELOUPE_OFFSET_HOURS * 3_600_000;
  const midnight = Math.floor((date.getTime() + shift) / DAY) * DAY - shift;
  let rise = midnight;
  let set = midnight;
  let wasUp = false;
  for (let time = midnight; time < midnight + DAY; time += MINUTE) {
    const isUp = sunPosition(new Date(time), place).elevation > HORIZON_ELEVATION;
    if (isUp && !wasUp) rise = time;
    if (!isUp && wasUp) set = time - MINUTE;
    wasUp = isUp;
  }
  return { midnight: new Date(midnight), rise: new Date(rise), set: new Date(set) };
}
