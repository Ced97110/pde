import {
  Box3,
  BufferAttribute,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  WebGLRenderer,
} from "three";
import type { JourneyStep } from "@/content/journey";
import { isInSight } from "./sight";
import { smooth } from "./steps";

// Each photograph is thrown on a passage that runs away from the camera: near at its edges, FAR_DEPTH at the goal.
// Seen from its step it is the plain photograph; a step forward gives its walls and its ground a real parallax.
const FAR_DEPTH = 3.4;
const VIEW_ANGLE = 50;
const SIGHT = 30;
const MAX_PIXEL_RATIO = 1.75;

const VERTEX = /* glsl */ `
  attribute float reach;
  varying vec2 vUv;
  varying float vReach;
  void main() {
    vUv = uv;
    vReach = reach;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D photo;
  uniform float opening;
  uniform float time;
  uniform vec2 water;
  varying vec2 vUv;
  varying float vReach;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    float edge = vReach + (noise(vUv * 9.0) - 0.5) * 0.2;
    float alpha = opening <= 0.0 ? 1.0 : smoothstep(opening - 0.22, opening, edge);
    if (alpha < 0.004) discard;
    vec2 at = vUv;
    float down = 1.0 - vUv.y;
    if (down > water.x && down < water.y) {
      // Only what is bluer than it is red moves: posts, boats and sand stand still.
      vec3 still = texture2D(photo, vUv).rgb;
      float sea = smoothstep(0.02, 0.16, min(still.g, still.b) - still.r);
      float near = (down - water.x) / (1.0 - water.x);
      float calm = smoothstep(0.0, 0.12, near) * smoothstep(water.y, water.y - 0.08, down);
      float wave = 14.0 / (near + 0.12);
      at.x += sea * calm * near * 0.0045 * sin(wave * 2.1 + time * 1.5 + vUv.x * 9.0);
      at.y += sea * calm * near * 0.0035 * sin(wave * 1.3 - time * 1.1 + vUv.x * 17.0);
    }
    gl_FragColor = vec4(texture2D(photo, at).rgb, alpha);
  }
`;

interface Photo {
  step: JourneyStep;
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  // Ray from the camera to the goal, for a depth of 1.
  ray: Vector2;
  box: Box3;
}

export interface JourneyScene {
  // A bitmap upside down, as WebGL reads it. Not the <img> itself: three.js would take its size on the page for its own.
  add: (index: number, image: ImageBitmap) => void;
  resize: () => void;
  // Returns the photographs really drawn.
  draw: (step: number, seconds: number) => number[];
  dispose: () => void;
}

export function createJourneyScene(canvas: HTMLCanvasElement, steps: JourneyStep[], onLost: () => void): JourneyScene {
  const renderer = new WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  const scene = new Scene();
  const camera = new PerspectiveCamera(VIEW_ANGLE, 1, 0.05, SIGHT);
  const photos = new Map<number, Photo>();
  const box = new Box3();
  canvas.addEventListener("webglcontextlost", onLost);

  // Lays the photograph out like `object-fit: cover`, then pushes each point back along its own ray.
  const layOut = ({ step, mesh, ray, box: bounds }: Photo) => {
    const half = Math.tan((VIEW_ANGLE * Math.PI) / 360);
    const view = { width: 2 * half * camera.aspect, height: 2 * half };
    const scale = Math.max(view.width / step.width, view.height / step.height) * (step.zoom ?? 1);
    const [width, height] = [step.width * scale, step.height * scale];
    const left = -view.width / 2 - (width - view.width) * step.focus[0];
    const top = view.height / 2 + (height - view.height) * step.focus[1];
    // The goal stays inside the part of the photograph the screen shows.
    const inside = (value: number, size: number) => Math.min(Math.max(value, -size * 0.3), size * 0.3);
    ray.set(inside(left + step.goal[0] * width, view.width), inside(top - step.goal[1] * height, view.height));

    const { position, uv, reach } = mesh.geometry.attributes;
    const radius = Math.hypot(view.width, view.height) / 2;
    for (let index = 0; index < position.count; index++) {
      const x = left + uv.getX(index) * width;
      const y = top - (1 - uv.getY(index)) * height;
      const [dx, dy] = [(x - ray.x) / radius, (y - ray.y) / radius];
      const depth = 1 / (1 / FAR_DEPTH + Math.hypot(dx * step.walls, dy) * 0.9);
      position.setXYZ(index, x * depth, y * depth, -depth);
      reach.setX(index, Math.hypot(dx, dy));
    }
    position.needsUpdate = true;
    reach.needsUpdate = true;
    mesh.geometry.computeBoundingBox();
    bounds.copy(mesh.geometry.boundingBox!);
  };

  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    photos.forEach(layOut);
  };
  resize();

  return {
    resize,
    add(index, image) {
      const step = steps[index];
      const texture = new Texture(image);
      texture.flipY = false;
      texture.generateMipmaps = false;
      texture.minFilter = LinearFilter;
      texture.needsUpdate = true;
      const geometry = new PlaneGeometry(1, 1, 72, 48);
      geometry.setAttribute("reach", new BufferAttribute(new Float32Array(geometry.attributes.position.count), 1));
      const material = new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          photo: { value: texture },
          opening: { value: 0 },
          time: { value: 0 },
          water: { value: new Vector2(...(step.water ?? [2, 2])) },
        },
      });
      const mesh = new Mesh(geometry, material);
      // The sight test below replaces the one of three.js. The nearest photograph is drawn last, over the next one.
      mesh.frustumCulled = false;
      mesh.renderOrder = -index;
      const photo = { step, mesh, ray: new Vector2(), box: new Box3() };
      photos.set(index, photo);
      scene.add(mesh);
      layOut(photo);
      // Uploaded now rather than in the middle of the movement.
      renderer.initTexture(texture);
    },
    draw(step, seconds) {
      const drawn: number[] = [];
      photos.forEach(({ mesh, ray, box: bounds }, index) => {
        const past = step - index;
        const arrival = index === 0 ? 0 : 0.06;
        // Before its turn a photograph waits beyond the sight of the camera; after it, it lies behind.
        const forward =
          past < -1 ? (past + 1) * 400 : past < 0 ? arrival * (1 + past) : arrival + FAR_DEPTH * 1.1 * Math.min(past, 1) ** 1.7;
        mesh.position.set(-ray.x * forward, -ray.y * forward, forward);
        mesh.updateMatrixWorld();
        const opening = smooth(0.2, 0.98, past) * 1.45;
        mesh.material.uniforms.opening.value = opening;
        mesh.material.uniforms.time.value = seconds;
        const isCovered = past < 0 && past >= -1 && smooth(0.2, 0.98, past + 1) === 0;
        mesh.visible = !isCovered && past < 1 && isInSight(box.copy(bounds).translate(mesh.position), camera);
        if (mesh.visible) drawn.push(index);
      });
      renderer.render(scene, camera);
      return drawn;
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", onLost);
      photos.forEach(({ mesh }) => {
        mesh.geometry.dispose();
        const texture = mesh.material.uniforms.photo.value as Texture;
        (texture.image as ImageBitmap).close();
        texture.dispose();
        mesh.material.dispose();
      });
      renderer.dispose();
    },
  };
}
