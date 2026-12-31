import * as THREE from "three";
import { HOME, MAP_BOUNDS, MAP_GRID } from "@/content/map";
import { COVER_FRAGMENT, FLAT_VERTEX, GLINT_FRAGMENT, SCENERY_FRAGMENT, SCREEN_VERTEX } from "./shaders";
import { AIR_STEPS, DISTANCES, STEPS, clamp, distanceAt, mix, passageAt, pitchAt, smoothstep } from "./timeline";

// One fixed screen, one scene, computed from the position p. First the islands from the air, down to
// Sainte-Anne; then the photographs of a day on the beach, each one melting into the next.

const FIELD_OF_VIEW = 35;
// Never more than 1.5 device pixels for one CSS pixel, nor more than about three million pixels drawn.
const DENSEST = 1.5;
const MOST_PIXELS = 3_000_000;
// Kilometres covered by the aerial picture, as in lib/map3d.
const MAP_SIZE = [(MAP_BOUNDS.east - MAP_BOUNDS.west) * 106.8, (MAP_BOUNDS.north - MAP_BOUNDS.south) * 111.2];
const HOME_ON_MAP = [(HOME.longitude - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west), (MAP_BOUNDS.north - HOME.latitude) / (MAP_BOUNDS.north - MAP_BOUNDS.south)];
// The fine aerial picture of the beach: its left and top edges as shares of the map, and its span.
const PATCH = [252.5 / MAP_GRID, 210.5 / MAP_GRID, 40 / MAP_GRID];
const CLOUDS = [0.42, 0.5];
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
  seconds: number;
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

const load = (loader: THREE.TextureLoader, url: string) =>
  loader.loadAsync(url).then((texture) => {
    texture.colorSpace = THREE.NoColorSpace;
    texture.anisotropy = 4;
    return texture;
  });

export async function createDescentScene(canvas: HTMLCanvasElement): Promise<DescentScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;
  let isDisposed = false;

  const loader = new THREE.TextureLoader();
  const [sat, detail, ...photos] = await Promise.all([
    load(loader, "/map/satellite-2048.jpg"),
    load(loader, "/map/detail-plage.jpg"),
    ...SHOTS.map(({ file }) => load(loader, `/images/descente/${file}.jpg`)),
  ]);
  const frames = SHOTS.map(({ focus }, index) => {
    const picture = photos[index].image as { width: number; height: number };
    return { aspect: picture.width / picture.height, focus };
  });

  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 200);
  const scene = new THREE.Scene();
  scene.add(camera);
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const screen = new THREE.PlaneGeometry(2, 2);

  const sceneryUniforms = {
    uKind: { value: 0 },
    uSat: { value: sat },
    uDetail: { value: detail },
    uPhoto: { value: photos[0] },
    uPhotoB: { value: photos[1] },
    uA: { value: new THREE.Vector4(1, 0.5, 0.5, 1) },
    uB: { value: new THREE.Vector4(1, 0.5, 0.5, 1) },
    uBlend: { value: 0 },
    uNight: { value: new THREE.Vector2() },
    uRight: { value: new THREE.Vector3() },
    uUp: { value: new THREE.Vector3() },
    uFwd: { value: new THREE.Vector3() },
    uCam: { value: new THREE.Vector3() },
    uLens: { value: new THREE.Vector2() },
    uH: { value: DISTANCES[0] },
    uAim: { value: 0 },
    uCloud: { value: 0 },
    uTime: { value: 0 },
    uAspect: { value: 1 },
    uShift: { value: new THREE.Vector2() },
    uPatch: { value: new THREE.Vector3(...PATCH) },
    uHome: { value: new THREE.Vector2(...HOME_ON_MAP) },
    uSize: { value: new THREE.Vector2(...MAP_SIZE) },
  };
  const sceneryPass = new THREE.Scene();
  const scenery = new THREE.Mesh(screen, new THREE.ShaderMaterial({ uniforms: sceneryUniforms, vertexShader: SCREEN_VERTEX, fragmentShader: SCENERY_FRAGMENT, depthTest: false, depthWrite: false }));
  scenery.frustumCulled = false;
  sceneryPass.add(scenery);

  const far = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false });
  const rehearsal = new THREE.WebGLRenderTarget(256, 256, { depthBuffer: false });

  const coverUniforms = {
    uFar: { value: far.texture },
    uCover: { value: 0 },
    uAmount: { value: 0 },
    uShare: { value: 0 },
    uTime: { value: 0 },
    uReveal: { value: 1 },
    uAspect: { value: 1 },
  };
  const coverPass = new THREE.Scene();
  const cover = new THREE.Mesh(screen, new THREE.ShaderMaterial({ uniforms: coverUniforms, vertexShader: SCREEN_VERTEX, fragmentShader: COVER_FRAGMENT, depthTest: false, depthWrite: false }));
  cover.frustumCulled = false;
  coverPass.add(cover);

  // The flash of the sun on the sea, over the island, on the first step.
  const glintUniforms = { uAlpha: { value: 0 }, uTime: { value: 0 } };
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShaderMaterial({ uniforms: glintUniforms, vertexShader: FLAT_VERTEX, fragmentShader: GLINT_FRAGMENT, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(glint);

  let reach = 9;
  let aspect = 1;
  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    const ratio = Math.min(window.devicePixelRatio || 1, DENSEST, Math.sqrt(MOST_PIXELS / (width * height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    reach = aspect < 0.8 ? 11.5 : 9;
    far.setSize(Math.round(width * ratio), Math.round(height * ratio));
    const tangent = Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2));
    sceneryUniforms.uLens.value.set(tangent * aspect, tangent);
    sceneryUniforms.uAspect.value = aspect;
    coverUniforms.uAspect.value = aspect;
  };
  resize();

  // What fills the screen at position p. `step` is the scenery of the passage: it only tells the air from the ground.
  const dress = (step: number, p: number, sway: { x: number; y: number }) => {
    const uniforms = sceneryUniforms;
    const last = AIR_STEPS - 1;
    if (step <= last) {
      uniforms.uKind.value = 0;
      // Past the last aerial step the fall slows, so that the picture stays sharp until the light hides it.
      uniforms.uH.value = p <= last ? distanceAt(p) : DISTANCES[last] * 0.5 ** ((p - last) * 2);
      uniforms.uAim.value = smoothstep(0.2, 1, p);
      uniforms.uCloud.value = mix(CLOUDS[0], CLOUDS[1], clamp(p / last));
      return;
    }
    uniforms.uKind.value = 1;
    const low = clamp(Math.floor(p), AIR_STEPS, STEPS - 2);
    const [a, b] = [low - AIR_STEPS, low - AIR_STEPS + 1];
    uniforms.uPhoto.value = photos[a];
    uniforms.uPhotoB.value = photos[b];
    uniforms.uA.value.set(frames[a].aspect, ...frames[a].focus, ZOOM * Math.exp(PUSH * (p - low)));
    uniforms.uB.value.set(frames[b].aspect, ...frames[b].focus, ZOOM * Math.exp(PUSH * (p - low - 1)));
    uniforms.uBlend.value = smoothstep(0.3, 0.7, p - low);
    uniforms.uNight.value.set(SHOTS[a].night ?? 0, SHOTS[b].night ?? 0);
    uniforms.uShift.value.set(sway.x * 0.006, sway.y * -0.004);
  };

  const eased = { x: 0, y: 0 };
  const draw = (frame: Frame, target: THREE.WebGLRenderTarget | null) => {
    const p = clamp(frame.p, 0, STEPS - 1);
    const { scenery: step, cover: hidden, passage, share } = passageAt(p);

    // The pointer moves the eye a little, late and gently.
    const settle = 1 - Math.exp(-frame.elapsed * 3);
    eased.x += (frame.pointer.x - eased.x) * settle;
    eased.y += (frame.pointer.y - eased.y) * settle;
    const pitch = clamp(pitchAt(p) + eased.y * 0.03, -0.02, 1.5);
    const turn = eased.x * 0.05;
    camera.position.set(Math.sin(turn) * Math.cos(pitch) * reach, Math.sin(pitch) * reach, Math.cos(turn) * Math.cos(pitch) * reach);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const elements = camera.matrixWorld.elements;
    sceneryUniforms.uRight.value.set(elements[0], elements[1], elements[2]);
    sceneryUniforms.uUp.value.set(elements[4], elements[5], elements[6]);
    sceneryUniforms.uFwd.value.set(-elements[8], -elements[9], -elements[10]);
    sceneryUniforms.uCam.value.copy(camera.position);
    sceneryUniforms.uTime.value = frame.seconds;

    dress(step, p, eased);
    renderer.setRenderTarget(far);
    renderer.render(sceneryPass, flat);

    // Through the clouds on the way down to Sainte-Anne, then the light of the morning; between two
    // photographs nothing hides anything, they melt.
    coverUniforms.uCover.value = passage === 0 ? 1 : 0;
    coverUniforms.uAmount.value = passage < AIR_STEPS ? hidden : 0;
    coverUniforms.uShare.value = share;
    coverUniforms.uTime.value = frame.seconds;

    const light = smoothstep(0.6, 0.4, p);
    glintUniforms.uAlpha.value = light;
    glintUniforms.uTime.value = frame.seconds;
    glint.quaternion.copy(camera.quaternion);
    glint.scale.setScalar(0.5 + 0.5 * light);
    glint.visible = light > 0.001;

    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(coverPass, flat);
    renderer.render(scene, camera);
  };

  // Every stretch is drawn once out of sight, so that nothing stutters on the first passage.
  for (const texture of [sat, detail, ...photos]) renderer.initTexture(texture);
  for (let p = 0; p <= STEPS - 1 + 1e-6; p += 0.25) {
    draw({ p, seconds: p, elapsed: 0, pointer: { x: 0, y: 0 } }, rehearsal);
    if (Math.round(p * 4) % 4 === 3) await new Promise((resolve) => setTimeout(resolve, 0));
    if (isDisposed) break;
  }
  eased.x = eased.y = 0;

  return {
    render: (frame) => !isDisposed && draw(frame, null),
    resize,
    dispose() {
      isDisposed = true;
      for (const texture of [sat, detail, ...photos]) texture.dispose();
      for (const target of [far, rehearsal]) target.dispose();
      glint.geometry.dispose();
      glint.material.dispose();
      scenery.material.dispose();
      cover.material.dispose();
      screen.dispose();
      renderer.dispose();
    },
  };
}
