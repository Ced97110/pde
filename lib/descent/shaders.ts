// The shaders of the descent. Colours are kept as the pictures store them: no conversion on the way in or out.

const NOISE = /* glsl */ `
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float amplitude = 0.5;
    float sum = 0.0;
    for (int i = 0; i < 5; i++) {
      sum += amplitude * noise(p);
      p = p * 2.03 + vec2(17.1, 9.2);
      amplitude *= 0.5;
    }
    return sum;
  }
  // The net of light the sun draws on a shallow sea floor.
  float caustic(vec2 p, float t) {
    vec2 q = p + 0.4 * vec2(noise(p * 1.3 + t * 0.4), noise(p * 1.3 + 7.0 - t * 0.35));
    float a = abs(noise(q * 2.0 + t * 0.25) - 0.5);
    float b = abs(noise(q * 2.7 - t * 0.2 + 3.0) - 0.5);
    return pow(1.0 - 2.0 * min(a, b), 7.0);
  }
`;

export const SCREEN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// What lies behind the water: the islands from the air, a photograph of the beach, or the lagoon from below.
export const SCENERY_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform int uKind;
  uniform sampler2D uSat;
  uniform sampler2D uDetail;
  uniform sampler2D uPhoto;
  uniform sampler2D uSand;
  uniform vec3 uRight;
  uniform vec3 uUp;
  uniform vec3 uFwd;
  uniform vec3 uCam;
  uniform vec2 uLens;
  uniform float uH;
  uniform float uCloud;
  uniform float uTime;
  uniform float uZoom;
  uniform float uFloor;
  uniform float uPhotoAspect;
  uniform float uAspect;
  uniform vec2 uFocus;
  uniform vec2 uShift;
  uniform vec3 uPatch;
  uniform vec2 uHome;
  uniform vec2 uSize;
  varying vec2 vUv;
  ${NOISE}

  void main() {
    vec2 ndc = vUv * 2.0 - 1.0;
    vec3 dir = normalize(uFwd + uRight * ndc.x * uLens.x + uUp * ndc.y * uLens.y);
    vec3 col;
    if (uKind == 0) {
      vec3 sky = mix(vec3(0.66, 0.77, 0.86), vec3(0.36, 0.55, 0.77), clamp(dir.y * 3.0 + 0.2, 0.0, 1.0));
      float down = max(-dir.y, 0.02);
      float t = uH / down;
      vec2 m = uHome + dir.xz * t / uSize;
      vec3 ground = texture2D(uSat, vec2(m.x, 1.0 - m.y)).rgb;
      vec2 d = (m - uPatch.xy) / uPatch.z;
      float edge = min(min(d.x, 1.0 - d.x), min(d.y, 1.0 - d.y));
      float sharp = smoothstep(0.0, 0.08, edge) * smoothstep(40.0, 14.0, uH);
      ground = mix(ground, texture2D(uDetail, clamp(vec2(d.x, 1.0 - d.y), 0.0, 1.0)).rgb, sharp);
      ground = pow(ground, vec3(0.8)) * 1.22;

      // Trade-wind clouds, 1.2 km up, and their shadows on the sea.
      vec2 cp = dir.xz * max(uH - 1.2, 0.05) / down;
      float threshold = mix(0.8, 0.4, uCloud) + 0.16 * exp(-dot(ndc, ndc) * 3.0);
      float below = smoothstep(5.0, 14.0, uH);
      float body = fbm(cp / 6.0 + uTime * 0.004) + 0.1 * (fbm(cp * 1.3) - 0.5);
      float shadow = fbm((cp + vec2(1.6, 1.1)) / 6.0 + uTime * 0.004);
      ground *= 1.0 - mix(0.2, 0.32, below) * smoothstep(threshold - 0.1 * (1.0 - below), threshold + 0.2, shadow);
      float haze = 0.16 * smoothstep(8.0, 150.0, uH) + (1.0 - exp(-t / (uH * 7.0))) * 0.5;
      ground = mix(ground, vec3(0.56, 0.71, 0.86), clamp(haze, 0.0, 1.0));
      float cloud = smoothstep(threshold, threshold + 0.2, body) * below;
      vec3 white = mix(vec3(0.74, 0.79, 0.86), vec3(1.0), smoothstep(threshold, threshold + 0.36, body));
      col = mix(ground, white, cloud * 0.96);
      col = mix(col, sky, smoothstep(-0.14, 0.0, dir.y));
    } else if (uKind == 1) {
      vec2 c = vUv - 0.5;
      if (uAspect > uPhotoAspect) c.y *= uPhotoAspect / uAspect;
      else c.x *= uAspect / uPhotoAspect;
      vec2 at = clamp(uFocus + c / uZoom + uShift, 0.002, 0.998);
      col = texture2D(uPhoto, at).rgb;
    } else {
      float up = dir.y;
      vec3 water = mix(vec3(0.02, 0.3, 0.4), vec3(0.2, 0.74, 0.76), smoothstep(-0.4, 0.75, up));
      float shaft = fbm(vec2(dir.x * 7.0 - dir.y * 1.6 + uTime * 0.03, uTime * 0.05));
      water += vec3(0.45, 0.6, 0.5) * pow(shaft, 3.0) * smoothstep(-0.25, 0.6, up);
      if (up > 0.02) {
        float ts = 7.0 / up;
        vec2 sp = uCam.xz + dir.xz * ts;
        float ripple = fbm(sp * 0.6 + uTime * 0.15);
        water = mix(water, vec3(0.74, 0.97, 0.95) * (0.65 + 0.7 * ripple), smoothstep(0.3, 0.95, up) * 0.8 * exp(-ts * 0.03));
      }
      col = water;
      if (up < -0.004) {
        float tf = (uCam.y + uFloor) / -up;
        vec2 fp = uCam.xz + dir.xz * tf;
        vec3 sand = texture2D(uSand, fp * 0.11).rgb * vec3(0.7, 0.98, 0.92) * 1.22;
        sand *= 0.86 + 0.42 * caustic(fp * 0.8, uTime);
        col = mix(water, sand, exp(-tf * 0.035) * smoothstep(-0.004, -0.06, up));
      }
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;

// The scenery on screen, and over it whatever hides the change of scenery: each cover belongs to the story.
export const COVER_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uFar;
  uniform int uCover;
  uniform float uAmount;
  uniform float uShare;
  uniform float uTime;
  uniform float uReveal;
  uniform float uAspect;
  varying vec2 vUv;
  ${NOISE}

  // 1 everywhere once the amount is 1, eaten in from where the field is low.
  float spread(float field) {
    return smoothstep(field * 0.8, field * 0.8 + 0.42, uAmount * 1.25);
  }

  void main() {
    vec3 col = texture2D(uFar, vUv).rgb;
    vec2 c = (vUv - 0.5) * vec2(uAspect, 1.0);
    float r = length(c);
    if (uAmount > 0.0) {
      if (uCover == 0) {
        // The glare of the sun on the sea.
        col = mix(col, vec3(1.0, 0.975, 0.92), spread(clamp(r * 0.85, 0.0, 1.0)));
      } else if (uCover == 1) {
        // Inside the cloud.
        float n = fbm(c * 2.6 + vec2(uTime * 0.05, -uTime * 0.03));
        vec3 mist = mix(vec3(0.8, 0.84, 0.89), vec3(0.98), fbm(c * 1.7 - uTime * 0.04));
        col = mix(col, mist, spread(n));
      } else if (uCover == 2) {
        // The shower.
        float n = fbm(vec2(c.x * 3.0, c.y * 1.2 + uTime * 0.5));
        float streak = noise(vec2(c.x * 150.0, c.y * 3.0 + uTime * 7.0));
        vec3 rain = vec3(0.6, 0.66, 0.71) + 0.07 * streak;
        col = mix(col, rain, spread(n));
      } else if (uCover == 3) {
        // The surface of the lagoon rises over the eye, then the water clears.
        float rising = smoothstep(0.24, 0.47, uShare);
        float line = mix(-0.2, 1.3, rising) + 0.025 * sin(vUv.x * 9.0 + uTime * 1.7) + 0.02 * noise(vec2(vUv.x * 14.0, uTime));
        float under = smoothstep(line + 0.004, line - 0.004, vUv.y);
        vec3 water = mix(vec3(0.05, 0.42, 0.5), vec3(0.3, 0.82, 0.8), vUv.y * 0.7 + 0.25 * fbm(c * 5.0 + uTime * 0.3));
        water += vec3(0.9) * smoothstep(0.035, 0.0, line - vUv.y) * (0.5 + 0.5 * noise(vec2(vUv.x * 60.0, uTime * 3.0)));
        float clearing = uShare < 0.5 ? 1.0 : uAmount;
        col = mix(col, water, under * clearing);
      } else if (uCover == 4) {
        // Sand lifted from the bottom.
        float n = fbm(c * 3.2 + vec2(uTime * 0.06, uTime * 0.02) + 2.0 * fbm(c * 1.5));
        vec3 silt = mix(vec3(0.42, 0.6, 0.55), vec3(0.78, 0.8, 0.66), fbm(c * 4.0 - uTime * 0.05));
        col = mix(col, silt, spread(n));
      } else {
        // A shaft of sun through the water.
        float n = clamp(length(c - vec2(0.0, 0.55)) * 0.6, 0.0, 1.0);
        col = mix(col, vec3(0.84, 1.0, 0.96), spread(n));
      }
    }
    // The first picture gathers from its centre.
    float open = smoothstep(r * 1.1 - 0.25, r * 1.1 + 0.35, uReveal * 2.1 - 0.25);
    col = mix(vec3(0.0, 0.169, 0.22), col, open);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export const FLAT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// The sun on the sea: a small burning core, its bloom, and the streak a lens draws through it.
export const GLINT_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uAlpha;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 q = (vUv - 0.5) * 2.0;
    float r = length(q);
    float core = exp(-r * r * 260.0);
    float bloom = exp(-r * 9.0) * 0.5;
    float streak = exp(-abs(q.y) * 60.0) * exp(-abs(q.x) * 3.2) * 0.5;
    float tall = exp(-abs(q.x) * 90.0) * exp(-abs(q.y) * 5.0) * 0.22;
    float light = (core * 1.6 + bloom + streak + tall) * (0.92 + 0.08 * sin(uTime * 2.3));
    gl_FragColor = vec4(vec3(1.0, 0.96, 0.86) * light * uAlpha, 1.0);
  }
`;

// The ring that points at the light on the first step.
export const RING_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uAlpha;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float r = length((vUv - 0.5) * 2.0);
    float beat = fract(uTime * 0.55);
    float radius = mix(0.42, 0.9, beat);
    float line = smoothstep(0.014, 0.004, abs(r - radius)) * (1.0 - beat);
    float still = smoothstep(0.012, 0.004, abs(r - 0.42)) * 0.7;
    gl_FragColor = vec4(vec3(0.94, 0.94, 0.925), (line + still) * uAlpha);
  }
`;

// A small cumulus: a rounded body, bright where the sun strikes, blue-grey underneath.
export const PUFF_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uAlpha;
  uniform float uTime;
  varying vec2 vUv;
  ${NOISE}
  float body(vec2 q) {
    vec2 w = q + 0.22 * vec2(fbm(q * 2.2 + uTime * 0.03), fbm(q * 2.2 + 5.0 - uTime * 0.02));
    float lobes = 0.2 * fbm(w * 3.6 + 11.0) + 0.1 * fbm(w * 8.0);
    return 0.78 - length(w * vec2(0.88, 1.12) + vec2(0.0, 0.1)) + lobes - 0.28 * smoothstep(-0.25, -0.62, w.y);
  }
  void main() {
    vec2 q = (vUv - 0.5) * 2.7;
    float d = body(q);
    float density = smoothstep(0.0, 0.32, d);
    float lit = body(q + vec2(-0.1, 0.13));
    float shade = clamp(0.5 + (d - lit) * 4.2 + d * 0.3, 0.0, 1.0);
    vec3 col = mix(vec3(0.5, 0.56, 0.68), vec3(1.0, 0.995, 0.98), shade);
    col = mix(col, vec3(0.44, 0.5, 0.62), smoothstep(0.15, -0.5, q.y) * 0.6 * density);
    gl_FragColor = vec4(col, density * uAlpha);
  }
`;

export const LENS_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uWobble;
  uniform float uSquash;
  varying vec3 vN;
  void main() {
    vec3 p = position;
    p *= 1.0 + uWobble * (0.014 * sin(p.y * 3.0 + uTime * 2.1) + 0.012 * sin(p.x * 3.5 - uTime * 1.7));
    p.y *= uSquash;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

// Water as a lens: it bends the real scenery behind it, splits its colours near the edge, and already holds
// the scenery to come in its heart.
export const LENS_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uFar;
  uniform sampler2D uInside;
  uniform vec2 uRes;
  uniform float uLensK;
  uniform float uPeek;
  uniform float uAlpha;
  uniform float uBubble;
  varying vec3 vN;
  void main() {
    vec3 n = normalize(vN);
    float r = clamp(length(n.xy), 0.0, 1.0);
    float rim = pow(r, 4.0);
    vec2 uv = gl_FragCoord.xy / uRes;
    vec2 off = uv - 0.5;
    float k = uLensK * (1.0 + 0.7 * rim);
    float split = 0.02 + 0.07 * rim;
    vec3 col = vec3(
      texture2D(uFar, clamp(0.5 + off * k * (1.0 + split), 0.0, 1.0)).r,
      texture2D(uFar, clamp(0.5 + off * k, 0.0, 1.0)).g,
      texture2D(uFar, clamp(0.5 + off * k * (1.0 - split), 0.0, 1.0)).b
    );
    float turn = mix(-1.0, 1.0, uBubble);
    vec3 inside = texture2D(uInside, 0.5 + n.xy * 0.46 * turn).rgb;
    col = mix(col, inside, uPeek * smoothstep(0.96, 0.4, r));
    // A drop darkens towards its edge; a bubble shines there like silver.
    col *= mix(1.0 - 0.5 * smoothstep(0.7, 0.99, r), 1.0, uBubble);
    float fresnel = pow(1.0 - n.z, 3.0);
    vec3 above = mix(vec3(0.2, 0.34, 0.42), vec3(1.0), smoothstep(-0.3, 0.7, n.y));
    col += fresnel * above * mix(0.45, 1.1, uBubble);
    vec3 light = normalize(vec3(-0.45, 0.62, 0.64));
    col += pow(max(dot(n, light), 0.0), 220.0) * 1.3;
    col += pow(max(dot(n, normalize(vec3(0.5, -0.5, 0.7))), 0.0), 90.0) * 0.18;
    gl_FragColor = vec4(col, uAlpha * smoothstep(1.0, 0.965, r));
  }
`;

// A photograph of a thing lying in the lagoon: it takes the colour of the water and the moving net of light.
export const SUNK_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uAlpha;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorld;
  ${NOISE}
  void main() {
    vec4 texel = texture2D(uMap, vUv);
    vec3 col = texel.rgb * vec3(0.8, 0.98, 0.94) * (0.9 + 0.35 * caustic(vWorld.xz * 0.8 + vWorld.y * 0.3, uTime));
    gl_FragColor = vec4(col, texel.a * uAlpha);
  }
`;

export const SHADOW_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uAlpha;
  varying vec2 vUv;
  void main() {
    float r = length((vUv - 0.5) * 2.0);
    gl_FragColor = vec4(vec3(0.0, 0.08, 0.1), exp(-r * r * 3.2) * 0.5 * uAlpha * smoothstep(1.0, 0.7, r));
  }
`;

// What passes close by: wisps of cloud, rain, bubbles. They travel from behind the water to the eye, and thin
// out near the centre of the picture so that they never hide it.
export const NEAR_VERTEX = /* glsl */ `
  attribute vec3 seed;
  uniform float uTime;
  uniform float uSide;
  uniform float uSize;
  uniform float uSpeed;
  uniform float uFall;
  uniform float uScale;
  uniform float uReach;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float along = fract(seed.z + uTime * uSpeed * (0.6 + 0.8 * seed.x));
    float z = mix(-uReach * 2.6, -0.4, along);
    float y = (fract(seed.y + uTime * uFall * (0.7 + 0.6 * seed.z)) - 0.5) * 14.0;
    vec3 p = vec3((seed.x - 0.5) * 16.0, y, z);
    vec4 clip = projectionMatrix * vec4(p, 1.0);
    gl_Position = clip;
    gl_PointSize = clamp(uSize * uScale * (0.5 + seed.y) / -z, 1.5, 240.0);
    bool isFront = z > -uReach;
    float keep = (uSide > 0.5) == isFront ? 1.0 : 0.0;
    vec2 ndc = clip.xy / clip.w;
    float clear = isFront ? smoothstep(0.3, 0.62, length(ndc)) : 1.0;
    vAlpha = keep * clear * smoothstep(0.0, 0.08, along) * smoothstep(1.0, 0.9, along);
    vSeed = seed.x + seed.y;
  }
`;

export const NEAR_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uAlpha;
  uniform float uStreak;
  uniform float uHollow;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float r = length(q);
    float soft = exp(-r * r * 3.0) * smoothstep(1.0, 0.75, r);
    float line = smoothstep(0.09, 0.0, abs(q.x + q.y * 0.12)) * smoothstep(1.0, 0.2, abs(q.y));
    float shell = smoothstep(0.2, 0.0, abs(r - 0.72)) * (0.45 + 0.55 * smoothstep(-0.2, 0.9, -q.y)) + exp(-dot(q - vec2(-0.3, -0.35), q - vec2(-0.3, -0.35)) * 40.0);
    float shape = mix(mix(soft, line, uStreak), shell, uHollow);
    gl_FragColor = vec4(uColor, shape * uAlpha * vAlpha * (0.5 + 0.5 * fract(vSeed * 7.3)));
  }
`;
