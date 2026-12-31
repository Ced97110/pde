// The shader of the descent. Colours are kept as the pictures store them: no conversion on the way in or out.

export const SCREEN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// The photographs of a day at Sainte-Anne, each one melting into the next.
export const PHOTO_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uPhoto;
  uniform sampler2D uPhotoB;
  // For each photograph: its width over its height, the point kept in view, and how far in the eye stands.
  uniform vec4 uA;
  uniform vec4 uB;
  uniform float uBlend;
  uniform vec2 uNight;
  uniform float uAspect;
  uniform vec2 uShift;
  varying vec2 vUv;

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
    // The next one comes down over the first like daylight, from the top of the frame.
    vec3 first = shot(uPhoto, uA, uNight.x);
    float k = smoothstep(0.0, 1.0, clamp(uBlend * 1.5 - (1.0 - vUv.y) * 0.5, 0.0, 1.0));
    gl_FragColor = vec4(k > 0.0 ? mix(first, shot(uPhotoB, uB, uNight.y), k) : first, 1.0);
  }
`;
