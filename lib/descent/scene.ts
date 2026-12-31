import * as THREE from "three";
import { HOME, MAP_BOUNDS, MAP_GRID } from "@/content/map";
import { COVER_FRAGMENT, FLAT_VERTEX, GLINT_FRAGMENT, LENS_FRAGMENT, LENS_VERTEX, NEAR_FRAGMENT, NEAR_VERTEX, PUFF_FRAGMENT, RING_FRAGMENT, SCENERY_FRAGMENT, SCREEN_VERTEX, SHADOW_FRAGMENT, SUNK_FRAGMENT } from "./shaders";
import { DISTANCES, PITCHES, STEPS, clamp, distanceAt, mix, passageAt, pitchAt, smoothstep } from "./timeline";

// One fixed screen, one scene. The water stays at the origin from the first step to the last; the scenery
// behind it, the light, the things passing close by and the camera are all computed from the position p.

const FIELD_OF_VIEW = 35;
// Never more than 1.5 device pixels for one CSS pixel, nor more than about three million pixels drawn.
const DENSEST = 1.5;
const MOST_PIXELS = 3_000_000;
// Kilometres covered by the aerial picture, as in lib/map3d.
const MAP_SIZE = [(MAP_BOUNDS.east - MAP_BOUNDS.west) * 106.8, (MAP_BOUNDS.north - MAP_BOUNDS.south) * 111.2];
const HOME_ON_MAP = [(HOME.longitude - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west), (MAP_BOUNDS.north - HOME.latitude) / (MAP_BOUNDS.north - MAP_BOUNDS.south)];
// The fine aerial picture of the beach: its left and top edges as shares of the map, and its span.
const PATCH = [252.5 / MAP_GRID, 210.5 / MAP_GRID, 40 / MAP_GRID];
const DAWN_ASPECT = 1600 / 1200;
// The sea floor under the water, in units of the scene, for the last three steps.
const FLOORS = [14, 0.82, 0.04];
const CLOUDS = [0.42, 0.85, 0.5];
const SHELL_ASPECT = 808 / 586;

export interface Frame {
  p: number;
  seconds: number;
  // Seconds since the last picture.
  elapsed: number;
  // The pointer, -1 to 1 on each axis.
  pointer: { x: number; y: number };
  // 0 to 1 while the first picture gathers.
  reveal: number;
  // The turn given to the last form by dragging, in radians.
  spin: number;
}

export interface DescentScene {
  render(frame: Frame): void;
  resize(): void;
  dispose(): void;
}

interface Near {
  color: [number, number, number];
  alpha: number;
  size: number;
  speed: number;
  fall: number;
  streak: number;
  hollow: number;
}
// What passes close by on each step: nothing in the high air, wisps in the cloud, rain, spray, then bubbles.
const NEARS: Near[] = [
  { color: [1, 1, 1], alpha: 0, size: 60, speed: 0.05, fall: 0, streak: 0, hollow: 0 },
  { color: [1, 1, 1], alpha: 0.34, size: 520, speed: 0.06, fall: 0.004, streak: 0, hollow: 0 },
  { color: [0.86, 0.91, 0.95], alpha: 0.6, size: 170, speed: 0.1, fall: -0.75, streak: 1, hollow: 0 },
  { color: [0.95, 0.96, 0.97], alpha: 0.4, size: 120, speed: 0.08, fall: -0.6, streak: 1, hollow: 0 },
  { color: [0.9, 1, 0.98], alpha: 0.6, size: 64, speed: 0.03, fall: 0.03, streak: 0, hollow: 1 },
  { color: [0.9, 1, 0.98], alpha: 0.45, size: 44, speed: 0.02, fall: 0.02, streak: 0, hollow: 1 },
  { color: [0.92, 1, 0.97], alpha: 0.4, size: 22, speed: 0.012, fall: 0.008, streak: 0, hollow: 0 },
];

const load = (loader: THREE.TextureLoader, url: string, repeats = false) =>
  loader.loadAsync(url).then((texture) => {
    texture.colorSpace = THREE.NoColorSpace;
    texture.anisotropy = 4;
    if (repeats) texture.wrapS = texture.wrapT = THREE.MirroredRepeatWrapping;
    return texture;
  });

// How much of a form shows: full on its steps, handed over in the middle of a passage.
const presence = (from: number, to: number, p: number) => smoothstep(from - 0.6, from - 0.4, p) * (1 - smoothstep(to + 0.4, to + 0.6, p));

export async function createDescentScene(canvas: HTMLCanvasElement): Promise<DescentScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;
  let isDisposed = false;

  const loader = new THREE.TextureLoader();
  const [sat, detail, dawn, sand, shellMap, starMap] = await Promise.all([
    load(loader, "/map/satellite-2048.jpg"),
    load(loader, "/map/detail-plage.jpg"),
    load(loader, "/images/aube/paysage.jpg"),
    load(loader, "/images/descente/sable.jpg", true),
    load(loader, "/images/decor/coquillage.webp"),
    load(loader, "/images/decor/etoile-de-mer.webp"),
  ]);

  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 200);
  const scene = new THREE.Scene();
  scene.add(camera);
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const screen = new THREE.PlaneGeometry(2, 2);

  const sceneryUniforms = {
    uKind: { value: 0 },
    uSat: { value: sat },
    uDetail: { value: detail },
    uPhoto: { value: dawn },
    uSand: { value: sand },
    uRight: { value: new THREE.Vector3() },
    uUp: { value: new THREE.Vector3() },
    uFwd: { value: new THREE.Vector3() },
    uCam: { value: new THREE.Vector3() },
    uLens: { value: new THREE.Vector2() },
    uH: { value: DISTANCES[0] },
    uCloud: { value: 0 },
    uTime: { value: 0 },
    uZoom: { value: 1 },
    uFloor: { value: FLOORS[0] },
    uPhotoAspect: { value: DAWN_ASPECT },
    uAspect: { value: 1 },
    uFocus: { value: new THREE.Vector2(0.5, 0.44) },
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
  const inside = new THREE.WebGLRenderTarget(384, 384, { depthBuffer: false });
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

  // The forms of the water, all at the origin. Those drawn flat towards the eye share one turning group.
  const facing = new THREE.Group();
  scene.add(facing);
  const sheet = (fragmentShader: string, size: number, uniforms: Record<string, THREE.IUniform>, order: number, blending: THREE.Blending = THREE.NormalBlending) => {
    const material = new THREE.ShaderMaterial({ uniforms: { uAlpha: { value: 0 }, uTime: { value: 0 }, ...uniforms }, vertexShader: FLAT_VERTEX, fragmentShader, transparent: true, depthTest: false, depthWrite: false, blending });
    const mesh = new THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>(new THREE.PlaneGeometry(size, size), material);
    mesh.renderOrder = order;
    return mesh;
  };
  const glint = sheet(GLINT_FRAGMENT, 9, {}, 3, THREE.AdditiveBlending);
  const ring = sheet(RING_FRAGMENT, 5.4, {}, 4);
  const puff = sheet(PUFF_FRAGMENT, 5, {}, 3);
  const shell = sheet(SUNK_FRAGMENT, 1, { uMap: { value: shellMap } }, 3);
  shell.scale.set(2.3, 2.3 / SHELL_ASPECT, 1);
  facing.add(glint, ring, puff, shell);

  const lensUniforms = {
    uFar: { value: far.texture },
    uInside: { value: inside.texture },
    uRes: { value: new THREE.Vector2(2, 2) },
    uLensK: { value: -1.3 },
    uPeek: { value: 0.5 },
    uAlpha: { value: 0 },
    uBubble: { value: 0 },
    uTime: { value: 0 },
    uWobble: { value: 0 },
    uSquash: { value: 1 },
  };
  const lens = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), new THREE.ShaderMaterial({ uniforms: lensUniforms, vertexShader: LENS_VERTEX, fragmentShader: LENS_FRAGMENT, transparent: true, depthTest: false, depthWrite: false }));
  lens.renderOrder = 3;
  scene.add(lens);

  // The starfish and the shadows lie on the sand.
  const lying = (mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>, height: number) => {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = height;
    scene.add(mesh);
    return mesh;
  };
  const shellShadow = lying(sheet(SHADOW_FRAGMENT, 4.2, {}, 2), -FLOORS[1] + 0.01);
  shellShadow.scale.set(1, 0.75, 1);
  shellShadow.position.x = 0.25;
  const starShadow = lying(sheet(SHADOW_FRAGMENT, 3.3, {}, 2), -FLOORS[2] + 0.005);
  starShadow.position.x = 0.12;
  starShadow.position.z = 0.1;
  const star = lying(sheet(SUNK_FRAGMENT, 2.7, { uMap: { value: starMap } }, 3), 0);

  // Things passing close by ride with the camera: the water is straight ahead of them.
  const seeds = new Float32Array(170 * 3);
  let state = 20260101;
  for (let index = 0; index < seeds.length; index += 1) {
    state = (state * 1664525 + 1013904223) >>> 0;
    seeds[index] = state / 4294967296;
  }
  const nearGeometry = new THREE.BufferGeometry();
  nearGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(170 * 3), 3));
  nearGeometry.setAttribute("seed", new THREE.BufferAttribute(seeds, 3));
  const nearUniforms = (side: number) => ({
    uTime: { value: 0 },
    uSide: { value: side },
    uSize: { value: 40 },
    uSpeed: { value: 0.05 },
    uFall: { value: 0 },
    uScale: { value: 1 },
    uReach: { value: 9 },
    uColor: { value: new THREE.Vector3(1, 1, 1) },
    uAlpha: { value: 0 },
    uStreak: { value: 0 },
    uHollow: { value: 0 },
  });
  const nears = [0, 1].map((side) => {
    const points = new THREE.Points(nearGeometry, new THREE.ShaderMaterial({ uniforms: nearUniforms(side), vertexShader: NEAR_VERTEX, fragmentShader: NEAR_FRAGMENT, transparent: true, depthTest: false, depthWrite: false }));
    points.frustumCulled = false;
    points.renderOrder = side === 0 ? 1 : 8;
    camera.add(points);
    return points.material.uniforms;
  });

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
    // On an upright screen the eye stands further back, so that the water keeps clear of the text.
    reach = aspect < 0.8 ? 11.5 : 9;
    far.setSize(Math.round(width * ratio), Math.round(height * ratio));
    lensUniforms.uRes.value.set(width * ratio, height * ratio);
    const tangent = Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2));
    sceneryUniforms.uLens.value.set(tangent * aspect, tangent);
    sceneryUniforms.uAspect.value = aspect;
    coverUniforms.uAspect.value = aspect;
    for (const uniforms of nears) {
      uniforms.uScale.value = (height * ratio) / 900;
      uniforms.uReach.value = reach;
    }
  };
  resize();

  // The scenery of a step, as it stands at position p.
  const dress = (step: number, p: number, sway: { x: number; y: number }) => {
    const uniforms = sceneryUniforms;
    if (step <= 2) {
      uniforms.uKind.value = 0;
      // Past the last aerial step the fall slows, so that the picture stays sharp until the shower hides it.
      uniforms.uH.value = p <= 2 ? distanceAt(p) : DISTANCES[2] * 0.5 ** ((p - 2) * 2);
      const at = clamp(p, 0, 2);
      const low = Math.min(1, Math.floor(at));
      uniforms.uCloud.value = mix(CLOUDS[low], CLOUDS[low + 1], at - low);
    } else if (step === 3) {
      uniforms.uKind.value = 1;
      uniforms.uZoom.value = 1.3 * Math.exp(0.45 * (p - 3));
      uniforms.uShift.value.set(sway.x * 0.008, sway.y * 0.006 - (pitchAt(clamp(p, 2.5, 3.5)) - PITCHES[3]) * 0.12);
    } else {
      uniforms.uKind.value = 2;
      const at = clamp(p, 4, STEPS - 1) - 4;
      const low = Math.min(1, Math.floor(at));
      uniforms.uFloor.value = FLOORS[low] * (FLOORS[low + 1] / FLOORS[low]) ** smoothstep(0, 1, at - low);
    }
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
    facing.quaternion.copy(camera.quaternion);

    const drop = presence(2, 3, p);
    const bubble = presence(4, 4, p);
    if (drop + bubble > 0) {
      // In the heart of the water: the scenery of the step to come.
      const next = Math.min(STEPS - 1, Math.round(p) + 1);
      dress(next, next, eased);
      renderer.setRenderTarget(inside);
      renderer.render(sceneryPass, flat);
    }
    dress(step, p, eased);
    renderer.setRenderTarget(far);
    renderer.render(sceneryPass, flat);

    coverUniforms.uCover.value = passage;
    coverUniforms.uAmount.value = hidden;
    coverUniforms.uShare.value = share;
    coverUniforms.uTime.value = frame.seconds;
    coverUniforms.uReveal.value = frame.reveal;

    const born = smoothstep(0.15, 1, frame.reveal);
    const light = presence(0, 0, p) * born;
    glint.material.uniforms.uAlpha.value = light;
    glint.material.uniforms.uTime.value = frame.seconds;
    glint.scale.setScalar(0.5 + 0.5 * light);
    ring.material.uniforms.uAlpha.value = (1 - smoothstep(0.02, 0.3, p)) * smoothstep(0.8, 1, frame.reveal);
    ring.material.uniforms.uTime.value = frame.seconds;
    const cloud = presence(1, 1, p);
    puff.material.uniforms.uAlpha.value = cloud;
    puff.material.uniforms.uTime.value = frame.seconds;
    puff.scale.setScalar(0.7 + 0.3 * cloud);

    const water = Math.max(drop, bubble);
    const isBubble = p > 3.5 ? 1 : 0;
    lensUniforms.uAlpha.value = water;
    lensUniforms.uBubble.value = isBubble;
    lensUniforms.uLensK.value = isBubble ? 1.5 : -1.3;
    lensUniforms.uPeek.value = isBubble ? 0.3 : 0.55;
    lensUniforms.uWobble.value = isBubble ? 1 : 0.25;
    // A falling drop is pressed flat by the air; it rounds again when it slows over the lagoon.
    lensUniforms.uSquash.value = isBubble ? 1 : mix(0.9, 1, smoothstep(2.2, 3, p));
    lensUniforms.uTime.value = frame.seconds;
    lens.scale.setScalar((isBubble ? 0.92 : 1) * (0.6 + 0.4 * water));
    lens.position.y = isBubble ? Math.sin(frame.seconds * 0.9) * 0.05 : 0;

    const shelled = presence(5, 5, p);
    shell.material.uniforms.uAlpha.value = shelled;
    shell.material.uniforms.uTime.value = frame.seconds;
    shellShadow.material.uniforms.uAlpha.value = shelled;
    const starred = presence(6, 6, p);
    star.material.uniforms.uAlpha.value = starred;
    star.material.uniforms.uTime.value = frame.seconds;
    star.rotation.z = frame.spin;
    starShadow.material.uniforms.uAlpha.value = starred;
    for (const mesh of [glint, ring, puff, lens, shell, shellShadow, star, starShadow]) {
      const uniforms = (mesh.material as THREE.ShaderMaterial).uniforms;
      mesh.visible = uniforms.uAlpha.value > 0.001;
    }

    const low = Math.min(STEPS - 2, Math.floor(p));
    const [a, b] = [NEARS[low], NEARS[low + 1]];
    const blend = p - low;
    // Shapes do not melt into one another: each kind fades out, the next fades in.
    const kind = blend < 0.5 ? a : b;
    const isSameKind = a.streak === b.streak && a.hollow === b.hollow;
    const strength = isSameKind ? mix(a.alpha, b.alpha, blend) : kind.alpha * Math.abs(blend - 0.5) * 2;
    for (const uniforms of nears) {
      uniforms.uTime.value = frame.seconds;
      uniforms.uColor.value.set(...kind.color);
      uniforms.uAlpha.value = strength * frame.reveal;
      uniforms.uSize.value = kind.size;
      uniforms.uSpeed.value = kind.speed;
      uniforms.uFall.value = kind.fall;
      uniforms.uStreak.value = kind.streak;
      uniforms.uHollow.value = kind.hollow;
    }

    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(coverPass, flat);
    renderer.render(scene, camera);
  };

  // Every stretch of the descent is drawn once out of sight, so that nothing stutters on the first passage.
  for (const texture of [sat, detail, dawn, sand, shellMap, starMap]) renderer.initTexture(texture);
  for (let p = 0; p <= STEPS - 1 + 1e-6; p += 0.2) {
    draw({ p, seconds: p, elapsed: 0, pointer: { x: 0, y: 0 }, reveal: 1, spin: 0 }, rehearsal);
    if (Math.round(p * 5) % 5 === 4) await new Promise((resolve) => setTimeout(resolve, 0));
    if (isDisposed) break;
  }
  eased.x = eased.y = 0;

  return {
    render: (frame) => !isDisposed && draw(frame, null),
    resize,
    dispose() {
      isDisposed = true;
      for (const texture of [sat, detail, dawn, sand, shellMap, starMap]) texture.dispose();
      for (const target of [far, inside, rehearsal]) target.dispose();
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh || node instanceof THREE.Points) {
          node.geometry.dispose();
          (node.material as THREE.Material).dispose();
        }
      });
      screen.dispose();
      renderer.dispose();
    },
  };
}
