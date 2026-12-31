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
`;

export const SCREEN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// What fills the screen: the islands from the air, then the photographs of a day at Sainte-Anne.
export const SCENERY_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform int uKind;
  uniform sampler2D uSat;
  uniform sampler2D uDetail;
  uniform sampler2D uPhoto;
  uniform sampler2D uPhotoB;
  // For each photograph: its width over its height, the point kept in view, and how far in the eye stands.
  uniform vec4 uA;
  uniform vec4 uB;
  uniform float uBlend;
  uniform vec2 uNight;
  uniform vec3 uRight;
  uniform vec3 uUp;
  uniform vec3 uFwd;
  uniform vec3 uCam;
  uniform vec2 uLens;
  uniform float uH;
  uniform float uAim;
  uniform float uCloud;
  uniform float uTime;
  uniform float uAspect;
  uniform vec2 uShift;
  uniform vec3 uPatch;
  uniform vec2 uHome;
  uniform vec2 uSize;
  varying vec2 vUv;
  ${NOISE}

  // A photograph filling the screen, never shown past its edges; night is the same picture with the light gone.
  vec3 shot(sampler2D map, vec4 frame, float night) {
    vec2 span = uAspect > frame.x ? vec2(1.0, frame.x / uAspect) : vec2(uAspect / frame.x, 1.0);
    vec2 half_ = 0.5 * span / frame.w;
    vec2 centre = clamp(frame.yz + uShift, half_, 1.0 - half_);
    vec3 col = texture2D(map, centre + (vUv - 0.5) * span / frame.w).rgb;
    float grey = dot(col, vec3(0.3, 0.59, 0.11));
    vec3 dark = mix(vec3(grey), col, 0.5) * vec3(0.13, 0.2, 0.36) + vec3(0.0, 0.012, 0.03);
    return mix(col, dark, night);
  }

  void main() {
    vec2 ndc = vUv * 2.0 - 1.0;
    vec3 dir = normalize(uFwd + uRight * ndc.x * uLens.x + uUp * ndc.y * uLens.y);
    vec3 col;
    if (uKind == 0) {
      vec3 sky = mix(vec3(0.66, 0.77, 0.86), vec3(0.36, 0.55, 0.77), clamp(dir.y * 3.0 + 0.2, 0.0, 1.0));
      float down = max(-dir.y, 0.02);
      float t = uH / down;
      // The eye stands south of the beach and looks ahead of its feet: uAim brings the beach to the centre.
      vec2 ahead = uFwd.xz * (uH / max(-uFwd.y, 0.02)) * uAim;
      vec2 m = uHome + (dir.xz * t - ahead) / uSize;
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
    } else {
      // Two photographs: the next one comes down over the first like daylight, from the top of the frame.
      vec3 first = shot(uPhoto, uA, uNight.x);
      float k = smoothstep(0.0, 1.0, clamp(uBlend * 1.5 - (1.0 - vUv.y) * 0.5, 0.0, 1.0));
      col = k > 0.0 ? mix(first, shot(uPhotoB, uB, uNight.y), k) : first;
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;

// The scenery on screen, and over it what hides the change from the air to the ground: light, or cloud.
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
