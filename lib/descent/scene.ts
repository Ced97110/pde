import * as THREE from "three";
import { PHOTO_FRAGMENT, SCREEN_VERTEX } from "./shaders";
import { AIR_STEPS, STEPS, burstAt, clamp, smoothstep } from "./timeline";

// The photographs of a day on the beach, each one melting into the next, computed from the position p.
// The first steps, seen from the air, belong to the island's own map (lib/map3d), which shows under this canvas.

// Never more than 1.5 device pixels for one CSS pixel, nor more than about three million pixels drawn.
const DENSEST = 1.5;
const MOST_PIXELS = 3_000_000;
// The eye moves into each photograph all the while it is on screen.
const ZOOM = 1.18;
const PUSH = 0.2;

// The photographs, in the order of the day. `focus` is the point kept in view when the screen crops the
// picture (0 to 1 from the left, 0 to 1 from the bottom); `night` takes the light away.
const SHOTS: Array<{ file: string; focus: [number, number]; night?: number }> = [
  { file: "matin", focus: [0.6, 0.45] },
  { file: "lagon", focus: [0.34, 0.5] },
  { file: "plage", focus: [0.62, 0.5] },
  { file: "nautique", focus: [0.55, 0.36] },
  { file: "restaurants", focus: [0.3, 0.5] },
  { file: "marche", focus: [0.55, 0.5] },
  { file: "allee", focus: [0.5, 0.5] },
  { file: "soir", focus: [0.5, 0.5] },
  { file: "nuit", focus: [0.55, 0.5], night: 1 },
];

export interface Frame {
  p: number;
  // Seconds since the last picture.
  elapsed: number;
  // The pointer, -1 to 1 on each axis.
  pointer: { x: number; y: number };
}

export interface DescentScene {
  render(frame: Frame): void;
  resize(): void;
  dispose(): void;
}

export async function createDescentScene(canvas: HTMLCanvasElement): Promise<DescentScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  let isDisposed = false;

  const loader = new THREE.TextureLoader();
  const photos = await Promise.all(
    SHOTS.map(({ file }) =>
      loader.loadAsync(`/images/descente/${file}.jpg`).then((texture) => {
        texture.colorSpace = THREE.NoColorSpace;
        return texture;
      }),
    ),
  );
  const frames = SHOTS.map(({ focus }, index) => {
    const picture = photos[index].image as { width: number; height: number };
    return { aspect: picture.width / picture.height, focus };
  });

  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const screen = new THREE.PlaneGeometry(2, 2);
  const uniforms = {
    uPhoto: { value: photos[0] },
    uPhotoB: { value: photos[1] },
    uA: { value: new THREE.Vector4(1, 0.5, 0.5, 1) },
    uB: { value: new THREE.Vector4(1, 0.5, 0.5, 1) },
    uBlend: { value: 0 },
    uNight: { value: new THREE.Vector2() },
    uAspect: { value: 1 },
    uShift: { value: new THREE.Vector2() },
    uBurst: { value: 0 },
  };
  const pass = new THREE.Scene();
  const sheet = new THREE.Mesh(screen, new THREE.ShaderMaterial({ uniforms, vertexShader: SCREEN_VERTEX, fragmentShader: PHOTO_FRAGMENT, depthTest: false, depthWrite: false }));
  sheet.frustumCulled = false;
  pass.add(sheet);

  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, DENSEST, Math.sqrt(MOST_PIXELS / (width * height))));
    renderer.setSize(width, height, false);
    uniforms.uAspect.value = width / height;
  };
  resize();

  const eased = { x: 0, y: 0 };
  const draw = (frame: Frame) => {
    const p = clamp(frame.p, 0, STEPS - 1);
    // The pointer moves the eye a little, late and gently.
    const settle = 1 - Math.exp(-frame.elapsed * 3);
    eased.x += (frame.pointer.x - eased.x) * settle;
    eased.y += (frame.pointer.y - eased.y) * settle;

    const low = clamp(Math.floor(p), AIR_STEPS, STEPS - 2);
    const [a, b] = [low - AIR_STEPS, low - AIR_STEPS + 1];
    uniforms.uPhoto.value = photos[a];
    uniforms.uPhotoB.value = photos[b];
    // On arrival the eye is still rushing: the photograph is first seen from very close, in streaks, and opens out.
    const burst = p < AIR_STEPS ? burstAt(p) : 0;
    uniforms.uBurst.value = burst * burst;
    uniforms.uA.value.set(frames[a].aspect, ...frames[a].focus, ZOOM * Math.exp(PUSH * (p - low)) * (1 + 1.6 * burst * burst));
    uniforms.uB.value.set(frames[b].aspect, ...frames[b].focus, ZOOM * Math.exp(PUSH * (p - low - 1)));
    uniforms.uBlend.value = smoothstep(0.36, 0.64, p - low);
    uniforms.uNight.value.set(SHOTS[a].night ?? 0, SHOTS[b].night ?? 0);
    uniforms.uShift.value.set(eased.x * 0.006, eased.y * -0.004);
    renderer.render(pass, flat);
  };

  // Every photograph is sent to the graphics card now, so that nothing stutters on the first passage.
  for (const texture of photos) renderer.initTexture(texture);
  renderer.compile(pass, flat);

  return {
    render: (frame) => !isDisposed && draw(frame),
    resize,
    dispose() {
      isDisposed = true;
      for (const texture of photos) texture.dispose();
      sheet.material.dispose();
      screen.dispose();
      renderer.dispose();
    },
  };
}
