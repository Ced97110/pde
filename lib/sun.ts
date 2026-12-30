// Sun times for the town beach of Sainte-Anne, from the standard sunrise equation.
// Checked in lib/__tests__/sun.test.ts against an independent ephemeris.
export const SAINTE_ANNE = { latitude: 16.2235, longitude: -61.383, timeZone: "America/Guadeloupe", utcOffsetHours: -4 };

const RAD = Math.PI / 180;
const DAY_MS = 86_400_000;
const JULIAN_EPOCH = 2440587.5;
const J2000 = 2451545;
// Sun's centre 0.833° under the horizon: its radius plus the bending of light in the air.
const HORIZON_ALTITUDE = -0.833;
const EARTH_TILT = 23.4397;

export interface SunDay {
  sunrise: Date;
  noon: Date;
  sunset: Date;
}

const fromJulian = (julian: number): Date => new Date((julian - JULIAN_EPOCH) * DAY_MS);

interface SolarDay {
  transit: number;
  declination: number;
}

// The day is the civil day at Sainte-Anne that contains `now`.
function solarDay(now: Date, place: typeof SAINTE_ANNE): SolarDay {
  const local = new Date(now.getTime() + place.utcOffsetHours * 3_600_000);
  const localNoon = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 12);
  const day = Math.round(localNoon / DAY_MS + JULIAN_EPOCH - J2000);
  const meanNoon = day - place.longitude / 360;
  const anomaly = ((357.5291 + 0.98560028 * meanNoon) % 360) * RAD;
  const centre = 1.9148 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly) + 0.0003 * Math.sin(3 * anomaly);
  const longitude = ((anomaly / RAD + centre + 180 + 102.9372) % 360) * RAD;
  return {
    transit: J2000 + meanNoon + 0.0053 * Math.sin(anomaly) - 0.0069 * Math.sin(2 * longitude),
    declination: Math.asin(Math.sin(longitude) * Math.sin(EARTH_TILT * RAD)),
  };
}

export function sunDay(now: Date, place = SAINTE_ANNE): SunDay {
  const { transit, declination } = solarDay(now, place);
  const latitude = place.latitude * RAD;
  const hourAngle =
    Math.acos(
      (Math.sin(HORIZON_ALTITUDE * RAD) - Math.sin(latitude) * Math.sin(declination)) /
        (Math.cos(latitude) * Math.cos(declination)),
    ) / RAD;

  return {
    sunrise: fromJulian(transit - hourAngle / 360),
    noon: fromJulian(transit),
    sunset: fromJulian(transit + hourAngle / 360),
  };
}

export interface SunPosition {
  // Degrees clockwise from north: 90 is east, 180 south, 270 west.
  azimuth: number;
  // Degrees above the horizon, negative at night. No correction for the bending of light.
  elevation: number;
}

export function sunPosition(now: Date, place = SAINTE_ANNE): SunPosition {
  const { transit, declination } = solarDay(now, place);
  const latitude = place.latitude * RAD;
  const hourAngle = (now.getTime() / DAY_MS + JULIAN_EPOCH - transit) * 360 * RAD;
  const elevation = Math.asin(
    Math.sin(latitude) * Math.sin(declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle),
  );
  const azimuth =
    Math.atan2(Math.sin(hourAngle), Math.cos(hourAngle) * Math.sin(latitude) - Math.tan(declination) * Math.cos(latitude)) + Math.PI;
  return { azimuth: (((azimuth / RAD) % 360) + 360) % 360, elevation: elevation / RAD };
}

export type SunPhase = "night" | "dawn" | "day" | "dusk" | "evening";

export interface SunMoment extends SunDay {
  phase: SunPhase;
  // Share of the daylight already spent, 0 at sunrise and 1 at sunset; outside 0..1 at night.
  progress: number;
  // Whole minutes to the next sunrise (dawn) or sunset (dusk).
  minutesLeft: number;
}

const TWILIGHT_MINUTES = 60;

export function sunMoment(now: Date, place = SAINTE_ANNE): SunMoment {
  const day = sunDay(now, place);
  const time = now.getTime();
  const toSunrise = (day.sunrise.getTime() - time) / 60_000;
  const toSunset = (day.sunset.getTime() - time) / 60_000;
  const progress = (time - day.sunrise.getTime()) / (day.sunset.getTime() - day.sunrise.getTime());

  let phase: SunPhase = "day";
  if (toSunset <= 0) phase = "evening";
  else if (toSunrise > TWILIGHT_MINUTES) phase = "night";
  else if (toSunrise > 0) phase = "dawn";
  else if (toSunset <= TWILIGHT_MINUTES) phase = "dusk";

  // After sunset, the sunrise announced is tomorrow's.
  const sunrise = phase === "evening" ? sunDay(new Date(time + DAY_MS), place).sunrise : day.sunrise;
  const minutesLeft = Math.max(1, Math.ceil(phase === "dawn" ? toSunrise : toSunset));
  return { ...day, sunrise, phase, progress, minutesLeft };
}

export function clockTime(date: Date, timeZone = SAINTE_ANNE.timeZone): string {
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone }).format(date);
}
