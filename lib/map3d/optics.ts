import * as THREE from "three";
import { WIDEST_FOV, type Optics } from "./dive";

// The optics of the dive, in one pass over the whole picture: speed blur, colour fringes, dark corners, blue air,
// clouds, haze, and the circle of light on the ground. The map only goes through it while the camera dives.

export interface Ring {
  // 0 is no ring at all.
  strength: number;
  // Seconds since the click.
  age: number;
}

// How much of the picture shows at a pixel. The canvas has no edge: its top and bottom melt into the page behind it.
// The left and right edges are those of the screen.
export const EDGES = /* glsl */ `
  uniform vec4 uEdges; // in pixels of the picture: where it is full below its top; where it starts and is full above its foot; its height
  float shown() {
    return smoothstep(0.0, uEdges.x, uEdges.w - gl_FragCoord.y) * smoothstep(uEdges.y, uEdges.z, gl_FragCoord.y);
  }
`;

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  ${EDGES}
  uniform sampler2D uPicture;
  uniform sampler2D uNoise;
  uniform mat4 uUnproject;
  uniform vec3 uEye;
  uniform vec3 uTarget;
  uniform vec2 uCentre;
  uniform float uAspect;
  uniform float uTall; // height of the picture, as a share of the view the dive is made for
  uniform float uReach; // half the height of the view, in kilometres, at the target
  uniform float uBlur;
  uniform float uFringe;
  uniform float uVignette;
  uniform float uVeil;
  uniform float uClouds;
  uniform float uHaze;
  uniform vec2 uRing; // strength, age
  varying vec2 vUv;

  float grain(vec2 p) {
    return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
  }

  // A circle of light: a sharp line, and a glow inside and outside it.
  float circle(float from, float radius, float width) {
    float gap = abs(from - radius) / width;
    return exp(-gap * gap) + 0.35 * exp(-gap * 0.45);
  }

  void main() {
    vec2 away = vUv - uCentre;
    float radius = length(away * vec2(uAspect, 1.0)) * 2.0 * uTall;
    float jitter = grain(gl_FragCoord.xy);

    // Streaks from the target outwards. The outer end of each streak is redder and the inner end bluer,
    // so the colour fringes come with the blur, at no extra cost.
    vec3 colour = vec3(0.0);
    vec3 total = vec3(0.0);
    float streak = uBlur * 0.26 * smoothstep(0.04, 1.0, radius);
    for (int i = 0; i < SAMPLES; i++) {
      float share = (float(i) + jitter) / float(SAMPLES);
      vec3 weight = mix(vec3(1.0), vec3(1.6 - 1.4 * share, 1.0, 0.2 + 1.4 * share), uFringe);
      colour += texture2D(uPicture, uCentre + away * (1.0 - streak * share)).rgb * weight;
      total += weight;
    }
    colour /= total;

    // Points of the far plane: they mix in a straight line, so a streak in the clouds is cheap to follow.
    vec4 far = uUnproject * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
    vec4 farCentre = uUnproject * vec4(uCentre * 2.0 - 1.0, 1.0, 1.0);
    vec3 ray = far.xyz / far.w - uEye;
    vec3 rayCentre = farCentre.xyz / farCentre.w - uEye;

    if (uHaze > 0.0) {
      vec2 hit = (ray.xz / max(-ray.y, 0.001)) * 0.35;
      float drift = texture2D(uNoise, hit + 0.37).r;
      colour = mix(colour, vec3(0.71, 0.55, 0.52), uHaze * (0.3 + 0.45 * drift) * (0.65 + 0.35 * smoothstep(0.0, 0.9, radius)));
    }

    // Sheets of cloud at fixed heights: falling through them makes them rush outwards by itself.
    // Lowest first, since the higher ones stand in front.
    if (uClouds > 0.0) {
      float height = 9.0;
      for (int sheet = 0; sheet < 7; sheet++) {
        float above = (uEye.y - height) / height;
        // A sheet shows when it comes near, and thins out just before the camera crosses it: never a white screen.
        float presence = smoothstep(0.0, 0.3, above) * (1.0 - smoothstep(1.4, 3.2, above));
        if (presence > 0.0) {
          float cover = 0.0;
          float side = 0.0;
          for (int i = 0; i < CLOUD_SAMPLES; i++) {
            float share = (float(i) + jitter) / float(CLOUD_SAMPLES);
            vec3 along = mix(ray, rayCentre, uBlur * 0.2 * share);
            vec2 at = (uEye.xz - uTarget.xz + along.xz * ((height - uEye.y) / min(along.y, -0.001))) / (height * 2.6);
            at += vec2(0.37, 0.71) * float(sheet);
            float body = texture2D(uNoise, at).r;
            cover += smoothstep(0.5, 0.8, body);
            side += body - texture2D(uNoise, at + vec2(-0.035, 0.01)).r;
          }
          cover /= float(CLOUD_SAMPLES);
          side /= float(CLOUD_SAMPLES);
          // Lit from the west by the last sun, mauve on the other side.
          vec3 cloud = mix(vec3(0.52, 0.45, 0.54), vec3(0.98, 0.82, 0.72), clamp(0.55 + side * 3.0, 0.0, 1.0));
          // Thinner around the target, which stays in sight all the way.
          float clear = 1.0 - 0.8 * exp(-radius * radius * 9.0);
          colour = mix(colour, cloud, cover * presence * clear * uClouds * 0.75);
        }
        height *= 1.55;
      }
    }

    // The blue of the air seen from very high, thicker towards the edges.
    colour = mix(colour, vec3(0.5, 0.68, 0.9), uVeil * (0.14 + 0.2 * smoothstep(0.1, 1.5, radius)));
    colour *= 1.0 - uVignette * 0.55 * smoothstep(0.5, 2.0, radius);

    // The circle of light on the ground, drawn last so that it holds the eye through the clouds.
    if (uRing.x > 0.0) {
      float down = min(ray.y, -0.001);
      vec2 ground = uEye.xz + ray.xz * ((uTarget.y - uEye.y) / down);
      float from = distance(ground, uTarget.xz) / uReach;
      // One strong wave at the click, then softer ones, around a small steady circle.
      float wave = 1.3 * circle(from, 1.1 * (1.0 - exp(-2.2 * uRing.y)), 0.012) * exp(-2.2 * uRing.y);
      float beat = fract(uRing.y / 0.95);
      wave += circle(from, 0.09 + 0.36 * beat, 0.007) * 0.45 * (1.0 - beat) * smoothstep(0.0, 0.15, beat);
      wave += circle(from, 0.09, 0.006) * 0.55 * smoothstep(0.1, 0.5, uRing.y);
      colour += vec3(1.0, 0.86, 0.58) * wave * uRing.x;
    }
    // A touch of noise hides the steps in the soft shades.
    gl_FragColor = vec4(colour + (jitter - 0.5) / 255.0, 1.0) * shown();
  }
`;

// Cloud shapes, computed once and repeating without a seam.
function cloudNoise() {
  const size = 256;
  const values = new Float32Array(size * size);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let strength = 1;
  let sum = 0;
  for (let cells = 4; cells <= 128; cells *= 2) {
    const knots = Float32Array.from({ length: cells * cells }, random);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const [u, v] = [(x / size) * cells, (y / size) * cells];
        const [i, j] = [Math.floor(u), Math.floor(v)];
        const [a, b] = [u - i, v - j].map((share) => share * share * (3 - 2 * share));
        const knot = (row: number, column: number) => knots[(row % cells) * cells + (column % cells)];
        const upper = knot(j, i) * (1 - a) + knot(j, i + 1) * a;
        const lower = knot(j + 1, i) * (1 - a) + knot(j + 1, i + 1) * a;
        values[y * size + x] += (upper * (1 - b) + lower * b) * strength;
      }
    }
    sum += strength;
    strength *= 0.55;
  }
  const bytes = new Uint8Array(size * size * 4);
  // Adding layers of noise crowds the values around the middle: spread them out again.
  values.forEach((value, index) => bytes.fill(THREE.MathUtils.clamp(((value / sum - 0.5) * 1.7 + 0.5) * 255, 0, 255), index * 4, index * 4 + 4));
  const noise = new THREE.DataTexture(bytes, size, size);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.magFilter = THREE.LinearFilter;
  noise.minFilter = THREE.LinearMipmapLinearFilter;
  noise.generateMipmaps = true;
  noise.needsUpdate = true;
  return noise;
}

export function createOptics(renderer: THREE.WebGLRenderer, isSmall: boolean, uEdges: { value: THREE.Vector4 }) {
  // The roads need the stencil.
  const picture = new THREE.WebGLRenderTarget(1, 1, {
    samples: 4,
    stencilBuffer: true,
    resolveDepthBuffer: false,
    resolveStencilBuffer: false,
    colorSpace: THREE.SRGBColorSpace,
    // Plain bytes, already in screen colours: the graphics card must not convert them a second time.
    internalFormat: "RGBA8",
  });
  // three.js leaves tone mapping and screen colours out of a render target, unless it is one of those it uses for
  // headsets. With this mark the map is drawn with the very same shaders as on the canvas: same colours, same blending
  // of the lights, and nothing to compile when the dive starts.
  (picture as THREE.WebGLRenderTarget & { isXRRenderTarget: boolean }).isXRRenderTarget = true;
  const uniforms = {
    uPicture: { value: picture.texture },
    uNoise: { value: cloudNoise() },
    uUnproject: { value: new THREE.Matrix4() },
    uEye: { value: new THREE.Vector3() },
    uTarget: { value: new THREE.Vector3() },
    uCentre: { value: new THREE.Vector2(0.5, 0.5) },
    uAspect: { value: 1 },
    uTall: { value: 1 },
    uEdges,
    uReach: { value: 1 },
    uBlur: { value: 0 },
    uFringe: { value: 0 },
    uVignette: { value: 0 },
    uVeil: { value: 0 },
    uClouds: { value: 0 },
    uHaze: { value: 0 },
    uRing: { value: new THREE.Vector2() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    // Phones take fewer samples along each streak.
    defines: { SAMPLES: isSmall ? 9 : 20, CLOUD_SAMPLES: isSmall ? 3 : 5 },
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    // The colours leave the shader already multiplied by how much they show.
    blending: THREE.NoBlending,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  screen.frustumCulled = false;
  const pass = new THREE.Scene().add(screen);
  const passCamera = new THREE.Camera();
  const size = new THREE.Vector2();
  const centre = new THREE.Vector3();

  return {
    // Builds the shader ahead of time, so that the first click does not stutter.
    warm: () => renderer.compileAsync(pass, passCamera),
    render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, target: THREE.Vector3, optics: Optics, ring: Ring, tall: number) {
      renderer.getDrawingBufferSize(size);
      if (picture.width !== size.x || picture.height !== size.y) picture.setSize(size.x, size.y);
      renderer.setRenderTarget(picture);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);

      centre.copy(target).project(camera);
      uniforms.uCentre.value.set(centre.x * 0.5 + 0.5, centre.y * 0.5 + 0.5);
      uniforms.uUnproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
      uniforms.uEye.value.copy(camera.position);
      uniforms.uTarget.value.copy(target);
      uniforms.uAspect.value = size.x / size.y;
      uniforms.uTall.value = tall;
      uniforms.uReach.value = camera.position.distanceTo(target) * Math.tan(THREE.MathUtils.degToRad(Math.min(camera.fov, WIDEST_FOV) / 2));
      uniforms.uBlur.value = optics.blur;
      uniforms.uFringe.value = optics.fringe;
      uniforms.uVignette.value = optics.vignette;
      uniforms.uVeil.value = optics.veil;
      uniforms.uClouds.value = optics.clouds;
      uniforms.uHaze.value = optics.haze;
      uniforms.uRing.value.set(ring.strength, ring.age);
      renderer.render(pass, passCamera);
    },
    // Between two dives the picture gives its memory back: it is as heavy as the canvas itself.
    rest: () => picture.dispose(),
    dispose() {
      picture.dispose();
      uniforms.uNoise.value.dispose();
      screen.geometry.dispose();
      material.dispose();
    },
  };
}
