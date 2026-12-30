// The lagoon of Sainte-Anne seen from the water's edge, drawn by one fragment shader.
// World axes: x east, y up, z north. Angles from north, clockwise, like a compass.
// Island bearings and heights are computed from the map, as seen from the town beach:
// Basse-Terre from 229° to 290° (La Soufrière at 236°, 2.3° high), Les Saintes around 210°, Marie-Galante from 147° to 172°.
export const VERTEX_SHADER = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uSun;
uniform float uYaw;
uniform float uLine;
uniform float uHorizon;
uniform float uText;
out vec4 outColor;

const float TAN_V = 0.47;
const float EYE_HEIGHT = 0.35;
const float FLOOR_DEPTH = 2.2;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}

float fbm(vec2 p) {
  float amplitude = 0.5;
  float sum = 0.0;
  for (int i = 0; i < 5; i++) {
    sum += amplitude * noise(p);
    p = p * 2.03 + vec2(17.0, 9.0);
    amplitude *= 0.5;
  }
  return sum;
}

// Net of light that the ripples throw on the sand.
float caustics(vec2 p, float t) {
  float c = 1.0;
  for (int i = 0; i < 3; i++) {
    p += vec2(sin(p.y * 1.3 + t), cos(p.x * 1.1 - t)) * 0.6;
    c = min(c, abs(noise(p * 1.5 + t * 0.2) - 0.5) * 2.0);
  }
  return pow(1.0 - c, 6.0);
}

// White text needs 4.5:1, which a ground of relative luminance 0.18 gives; 0.16 leaves a margin. Where words are set, brighter light is
// held down to that level, the way a printer burns in a sky. \`amount\` is 0 where the picture is left alone.
const float TEXT_GROUND = 0.16;

vec3 burnIn(vec3 color, float amount) {
  float luminance = dot(pow(max(color, 0.0), vec3(2.2)), vec3(0.2126, 0.7152, 0.0722));
  return color * mix(1.0, min(1.0, pow(TEXT_GROUND / max(luminance, 0.0001), 0.4545)), amount);
}

float daylight() {
  // Light comes before the sun: the sky is already pale when it is still 6° under the horizon.
  return smoothstep(-0.16, -0.02, uSun.y);
}

float goldenHour() {
  return smoothstep(0.42, 0.0, uSun.y) * smoothstep(-0.22, -0.05, uSun.y);
}

vec3 sunColor() {
  return mix(vec3(1.0, 0.56, 0.24), vec3(1.0, 0.97, 0.9), smoothstep(0.0, 0.35, uSun.y));
}

vec3 sky(vec3 rd) {
  float day = daylight();
  float golden = goldenHour();
  float nearHorizon = pow(1.0 - clamp(rd.y, 0.0, 1.0), 7.0);
  float towardSun = max(dot(normalize(rd.xz), normalize(uSun.xz)), 0.0);

  vec3 dayColor = mix(vec3(0.16, 0.38, 0.76), vec3(0.66, 0.82, 0.95), nearHorizon);
  vec3 nightColor = mix(vec3(0.010, 0.026, 0.065), vec3(0.06, 0.11, 0.19), nearHorizon);
  vec3 goldHorizon = mix(vec3(0.76, 0.73, 0.80), vec3(1.0, 0.68, 0.36), pow(towardSun, 3.0));
  vec3 goldColor = mix(vec3(0.33, 0.41, 0.58), goldHorizon, nearHorizon);
  vec3 color = mix(nightColor, mix(dayColor, goldColor, golden), day);

  float sunAngle = max(dot(rd, uSun), 0.0);
  color += sunColor() * (pow(sunAngle, 5000.0) * 4.0 + pow(sunAngle, 60.0) * 0.20 * day + pow(sunAngle, 7.0) * 0.16 * golden);

  vec2 starCell = rd.xz / (rd.y + 0.25) * 70.0;
  float star = step(0.996, hash(floor(starCell))) * smoothstep(0.5, 0.0, length(fract(starCell) - 0.5));
  color += star * (0.6 + 0.4 * sin(uTime * 2.0 + hash(floor(starCell)) * 40.0)) * smoothstep(-0.10, -0.22, uSun.y) * smoothstep(0.0, 0.2, rd.y);

  // Trade-wind clouds, drifting from the east.
  vec2 cloudPoint = rd.xz / (rd.y + 0.14) * 1.5 + vec2(-uTime * 0.012, uTime * 0.004);
  float density = fbm(cloudPoint);
  // They keep to a band above the horizon, as trade-wind cumulus do, and leave the high sky clear.
  float cover = smoothstep(0.50, 0.78, density) * smoothstep(0.0, 0.07, rd.y) * smoothstep(0.30, 0.13, rd.y);
  float lit = clamp(density - fbm(cloudPoint + normalize(uSun.xz) * 0.18) + 0.55, 0.0, 1.0);
  vec3 cloudShade = mix(vec3(0.03, 0.05, 0.09), mix(vec3(0.62, 0.68, 0.80), vec3(0.50, 0.52, 0.64), golden), day);
  vec3 cloudLight = mix(vec3(0.07, 0.10, 0.16), mix(vec3(1.0), vec3(1.0, 0.74, 0.52), golden), day);
  return mix(color, mix(cloudShade, cloudLight, lit), cover * 0.9);
}

// Height of the land on the horizon, in degrees, for a compass bearing.
float landHeight(float bearing) {
  float rough = 0.78 + 0.34 * noise(vec2(bearing * 0.8, 3.0)) + 0.1 * noise(vec2(bearing * 3.3, 9.0));
  float basseTerre =
    2.3 * exp(-pow((bearing - 236.0) / 6.0, 2.0)) +
    2.0 * exp(-pow((bearing - 246.0) / 7.0, 2.0)) +
    1.3 * exp(-pow((bearing - 262.0) / 9.0, 2.0)) +
    0.9 * exp(-pow((bearing - 280.0) / 8.0, 2.0));
  float saintes =
    0.38 * exp(-pow((bearing - 210.0) / 1.8, 2.0)) +
    0.25 * exp(-pow((bearing - 206.5) / 1.0, 2.0)) +
    0.20 * exp(-pow((bearing - 213.5) / 0.9, 2.0));
  float marieGalante = 0.34 * smoothstep(146.0, 150.0, bearing) * smoothstep(173.0, 168.0, bearing);
  return (basseTerre + marieGalante) * rough + saintes;
}

vec3 skyWithLand(vec3 rd) {
  vec3 color = sky(rd);
  float bearing = mod(degrees(atan(rd.x, rd.z)) + 360.0, 360.0);
  float elevation = degrees(asin(clamp(rd.y, -1.0, 1.0)));
  float land = smoothstep(0.06, -0.02, elevation - landHeight(bearing));
  vec3 haze = sky(normalize(vec3(rd.x, 0.02, rd.z)));
  vec3 landColor = mix(vec3(0.02, 0.035, 0.06), vec3(0.20, 0.30, 0.42), daylight());
  return mix(color, mix(landColor, haze, 0.35), land);
}

vec3 seaSurface(vec3 rd) {
  float travel = EYE_HEIGHT / -rd.y;
  vec2 p = rd.xz * travel;
  float calm = 1.0 / (1.0 + travel * 0.06);

  vec2 slope = vec2(0.0);
  float frequency = 1.6;
  float amplitude = 0.5;
  for (int i = 0; i < 6; i++) {
    float angle = float(i) * 1.94 + 0.6;
    vec2 direction = vec2(cos(angle), sin(angle));
    slope += direction * amplitude * cos(dot(p, direction) * frequency + uTime * (0.9 + 0.25 * float(i)) + 1.5 * noise(p * 0.35 + float(i)));
    frequency *= 1.75;
    amplitude *= 0.68;
  }
  slope += (vec2(noise(p * 9.0 + uTime * 0.7), noise(p * 9.0 + 31.0 - uTime * 0.6)) - 0.5) * 0.9;
  vec3 normal = normalize(vec3(-slope.x * 0.11 * calm, 1.0, -slope.y * 0.11 * calm));

  float fresnel = 0.02 + 0.98 * pow(1.0 - max(dot(-rd, normal), 0.0), 5.0);
  vec3 mirrored = reflect(rd, normal);
  mirrored.y = abs(mirrored.y) + 0.02;
  vec3 reflection = sky(normalize(mirrored));

  float day = daylight();
  vec3 light = mix(vec3(0.05, 0.08, 0.14), mix(vec3(1.0, 0.80, 0.66), vec3(1.0), smoothstep(0.0, 0.3, uSun.y)), day);
  float down = clamp(-rd.y * 2.2, 0.0, 1.0);
  vec3 body = mix(vec3(0.06, 0.36, 0.46), vec3(0.42, 0.80, 0.76), down);
  body += vec3(0.55, 0.75, 0.6) * caustics(p * 1.2 + normal.xz * 2.0, uTime * 0.6) * down * 0.35;
  return mix(body * light, reflection, fresnel);
}

vec3 underwater(vec2 uv, vec3 rd, float line, float aspect) {
  float depth = line - uv.y;
  vec3 color = mix(vec3(0.07, 0.40, 0.48), vec3(0.02, 0.20, 0.31), smoothstep(0.0, 1.5, depth));

  // Shafts of light, leaning away from the side the sun is on.
  float sunSide = uSun.x * cos(uYaw) - uSun.z * sin(uYaw);
  float shafts = fbm(vec2((uv.x * aspect - depth * sunSide * 0.6) * 3.0, uTime * 0.12));
  color += vec3(0.40, 0.80, 0.75) * pow(shafts, 3.0) * 0.7 * exp(-depth * 1.6);
  color += vec3(0.5, 0.9, 0.85) * 0.10 * exp(-depth * 14.0);

  if (rd.y < -0.03) {
    float travel = FLOOR_DEPTH / -rd.y;
    vec3 sand = vec3(0.80, 0.76, 0.62) * (0.35 + 0.6 * caustics(rd.xz * travel * 1.4, uTime * 0.7)) * vec3(0.45, 0.8, 0.78);
    color = mix(color, sand, exp(-travel * 0.2));
  }

  vec2 speck = uv * vec2(aspect, 1.0) * 18.0 + vec2(uTime * 0.05, uTime * 0.08);
  color += step(0.992, hash(floor(speck))) * smoothstep(0.25, 0.0, length(fract(speck) - 0.5)) * 0.22;
  vec3 light = mix(vec3(0.07, 0.11, 0.19), mix(vec3(0.72, 0.66, 0.66), vec3(1.0), smoothstep(0.0, 0.35, uSun.y)), daylight());
  return burnIn(color * light, 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes * 2.0 - 1.0;
  float aspect = uRes.x / uRes.y;
  vec3 forward = vec3(sin(uYaw), 0.0, cos(uYaw));
  vec3 right = vec3(cos(uYaw), 0.0, -sin(uYaw));
  vec3 rd = normalize(forward + right * uv.x * aspect * TAN_V + vec3(0.0, 1.0, 0.0) * (uv.y - uHorizon) * TAN_V);

  float line = uLine + 0.010 * sin(uv.x * aspect * 5.0 + uTime * 1.1) + 0.005 * sin(uv.x * aspect * 13.0 - uTime * 1.7);
  vec3 color;
  if (uv.y < line) color = underwater(uv, rd, line, aspect);
  else if (rd.y > 0.0) {
    // The clock and its line sit in the upper sky, at the centre: a soft oval, full where the words are.
    float away = length(vec2(uv.x * aspect / (uText * 1.9), (uv.y - 0.72) / 0.5));
    float column = smoothstep(1.0, 0.55, away);
    color = burnIn(skyWithLand(rd), column);
  }
  else color = seaSurface(rd);

  color = mix(color, vec3(1.0), smoothstep(0.007, 0.0, abs(uv.y - line)) * 0.4 * (0.25 + 0.75 * daylight()));
  color += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  outColor = vec4(color, 1.0);
}`;
