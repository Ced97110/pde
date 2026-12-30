import * as THREE from "three";
import { CLOSE_GRID, CLOSE_KILOMETRES, closePlaces } from "@/content/close";
import { MAP_BOUNDS, MAP_GRID } from "@/content/map";
import { GUADELOUPE_OFFSET_HOURS, sunPosition } from "@/lib/sun";
import type { MarkerPosition } from "./scene";

export interface PlaceView {
  dispose(): void;
}

interface Options {
  canvas: HTMLCanvasElement;
  id: string;
  // The point the view turns around.
  latitude: number;
  longitude: number;
  isStill: boolean;
  // Screen position of each named feature, and its altitude in metres read on the relief.
  onFrame(positions: MarkerPosition[], altitudes: number[]): void;
  onReady(): void;
}

const SKY = "#bcd9ea";
const SIDE = CLOSE_KILOMETRES * 1000;

// The close view of one place: 2.4 km of land at true scale (no vertical exaggeration), one altitude every
// 4.7 m and one pixel of photograph every 0.8 m. The camera turns slowly around the place; a drag turns it,
// the wheel or two fingers bring it closer.
export async function createPlaceView({ canvas, id, latitude, longitude, isStill, onFrame, onReady }: Options): Promise<PlaceView> {
  const place = closePlaces[id];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const isSmall = window.innerWidth < 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const isLarge = !isSmall && renderer.capabilities.maxTextureSize >= 4096;

  const loader = new THREE.TextureLoader();
  const [buffer, picture, islandBuffer, islandPicture, aroundPicture] = await Promise.all([
    fetch(`/map/place/${id}.bin`).then((response) => response.arrayBuffer()),
    loader.loadAsync(`/map/place/${id}${isLarge ? "" : "-1536"}.jpg`),
    fetch("/map/relief.bin").then((response) => response.arrayBuffer()),
    loader.loadAsync("/map/satellite-2048.jpg"),
    loader.loadAsync(`/map/detail-${id}.jpg`),
  ]);
  for (const loaded of [islandPicture, aroundPicture]) {
    loaded.colorSpace = THREE.SRGBColorSpace;
    loaded.anisotropy = renderer.capabilities.getMaxAnisotropy();
  }
  // The whole archipelago, one altitude in metres every 180 m.
  const island = new Uint16Array(islandBuffer);
  // Altitudes in decimetres, row 0 at the north.
  const relief = new Uint16Array(buffer);
  picture.colorSpace = THREE.SRGBColorSpace;
  picture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY);
  scene.fog = new THREE.Fog(SKY, 2500, 16000);

  const step = isSmall ? 2 : 1;
  const side = (CLOSE_GRID - 1) / step + 1;
  const ground = new THREE.PlaneGeometry(SIDE, SIDE, side - 1, side - 1).rotateX(-Math.PI / 2);
  const positions = ground.attributes.position;
  for (let row = 0; row < side; row++) {
    for (let column = 0; column < side; column++) positions.setY(row * side + column, relief[row * step * CLOSE_GRID + column * step] / 10);
  }
  ground.computeVertexNormals();
  scene.add(new THREE.Mesh(ground, new THREE.MeshStandardMaterial({ map: picture, roughness: 1, metalness: 0 })));
  const altitude = (x: number, z: number) => {
    const column = THREE.MathUtils.clamp(Math.round((x / SIDE + 0.5) * (CLOSE_GRID - 1)), 0, CLOSE_GRID - 1);
    const row = THREE.MathUtils.clamp(Math.round((z / SIDE + 0.5) * (CLOSE_GRID - 1)), 0, CLOSE_GRID - 1);
    return relief[row * CLOSE_GRID + column] / 10;
  };
  // Walls under the edge of the square close the small steps between the fine relief and the coarser land around.
  const wall: number[] = [];
  const wallUvs: number[] = [];
  const edge = (row: number, column: number) => {
    const index = row * side + column;
    for (const drop of [0, 700]) {
      wall.push(positions.getX(index), positions.getY(index) - drop, positions.getZ(index));
      wallUvs.push(column / (side - 1), 1 - row / (side - 1));
    }
  };
  for (let cell = 0; cell < side; cell++) edge(0, cell);
  for (let cell = 0; cell < side; cell++) edge(cell, side - 1);
  for (let cell = side - 1; cell >= 0; cell--) edge(side - 1, cell);
  for (let cell = side - 1; cell >= 0; cell--) edge(cell, 0);
  const wallIndices: number[] = [];
  for (let quad = 0; quad < wall.length / 6 - 1; quad++) wallIndices.push(quad * 2, quad * 2 + 1, quad * 2 + 2, quad * 2 + 2, quad * 2 + 1, quad * 2 + 3);
  const walls = new THREE.BufferGeometry();
  walls.setAttribute("position", new THREE.Float32BufferAttribute(wall, 3));
  walls.setAttribute("uv", new THREE.Float32BufferAttribute(wallUvs, 2));
  walls.setIndex(wallIndices);
  scene.add(new THREE.Mesh(walls, new THREE.MeshBasicMaterial({ map: picture, side: THREE.DoubleSide, color: "#4a4a4a" })));

  // Around the square, the rest of the island at the same true scale: the land within 7 km wears the
  // 3.5 m photograph, the archipelago beyond wears the light one. Both leave a hole where the square is.
  const metresEast = SIDE / (place.east - place.west);
  const metresSouth = SIDE / (place.north - place.south);
  const middleLongitude = (place.east + place.west) / 2;
  const middleLatitude = (place.north + place.south) / 2;
  const cellLongitude = (MAP_BOUNDS.east - MAP_BOUNDS.west) / MAP_GRID;
  const cellLatitude = (MAP_BOUNDS.north - MAP_BOUNDS.south) / MAP_GRID;
  const pierced = (map: THREE.Texture, lift: number) => {
    const material = new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: 0, polygonOffset: lift !== 0, polygonOffsetFactor: -lift, polygonOffsetUnits: -lift });
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vGround;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGround = position.xz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vGround;")
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\nif (max(abs(vGround.x), abs(vGround.y)) < ${(SIDE / 2 - 3).toFixed(1)}) discard;`);
    };
    return material;
  };
  const land = (firstRow: number, firstColumn: number, rows: number, columns: number, pace: number, map: THREE.Texture, lift: number) => {
    const across = Math.floor(columns / pace) + 1;
    const down = Math.floor(rows / pace) + 1;
    const geometry = new THREE.PlaneGeometry(1, 1, across - 1, down - 1).rotateX(-Math.PI / 2);
    const spots = geometry.attributes.position;
    for (let row = 0; row < down; row++) {
      for (let column = 0; column < across; column++) {
        const cellRow = Math.min(firstRow + row * pace, MAP_GRID - 1);
        const cellColumn = Math.min(firstColumn + column * pace, MAP_GRID - 1);
        const x = (MAP_BOUNDS.west + (cellColumn + 0.5) * cellLongitude - middleLongitude) * metresEast;
        const z = (middleLatitude - (MAP_BOUNDS.north - (cellRow + 0.5) * cellLatitude)) * metresSouth;
        // Within 600 m of the square the coarse land comes down to the fine relief of the nearest edge.
        const nearX = THREE.MathUtils.clamp(x, -SIDE / 2, SIDE / 2);
        const nearZ = THREE.MathUtils.clamp(z, -SIDE / 2, SIDE / 2);
        const own = THREE.MathUtils.smoothstep(Math.hypot(x - nearX, z - nearZ), 0, 600);
        let lowest = island[cellRow * MAP_GRID + cellColumn];
        if (own < 1) {
          // The lowest fine altitude around that edge point: the coarse land never stands above the fine one, and the walls close the rest.
          lowest = Infinity;
          for (let aside = -4; aside <= 4; aside++) {
            for (let ahead = -4; ahead <= 4; ahead++) {
              lowest = Math.min(lowest, altitude(THREE.MathUtils.clamp(nearX + aside * 90, -SIDE / 2, SIDE / 2), THREE.MathUtils.clamp(nearZ + ahead * 90, -SIDE / 2, SIDE / 2)));
            }
          }
        }
        spots.setXYZ(row * across + column, x, THREE.MathUtils.lerp(lowest, island[cellRow * MAP_GRID + cellColumn], own), z);
      }
    }
    geometry.computeVertexNormals();
    scene.add(new THREE.Mesh(geometry, pierced(map, lift)));
  };
  land(0, 0, MAP_GRID - 2, MAP_GRID - 2, 2, islandPicture, 0);
  // The same 40 cells as the patch of the island map (see scene.ts).
  const SPAN = 40;
  const first = (cell: number) => THREE.MathUtils.clamp(2 * Math.floor((cell - SPAN / 2) / 2 + 0.5), 0, MAP_GRID - SPAN - 2);
  land(first((MAP_BOUNDS.north - latitude) / cellLatitude - 0.5), first((longitude - MAP_BOUNDS.west) / cellLongitude - 0.5), SPAN, SPAN, 2, aroundPicture, 4);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400000, 400000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#0e344a" }));
  sea.position.y = -3;
  scene.add(sea);

  // The sun of mid-morning at this place today, never lower than 30 degrees so that slopes keep their colour.
  const now = new Date();
  const morning = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 9 - GUADELOUPE_OFFSET_HOURS));
  const { azimuth, elevation } = sunPosition(morning, { latitude, longitude });
  const height = THREE.MathUtils.degToRad(Math.max(elevation, 30));
  const bearing = THREE.MathUtils.degToRad(azimuth);
  const sun = new THREE.DirectionalLight("#fff3dd", 2.6);
  sun.position.set(Math.sin(bearing) * Math.cos(height), Math.sin(height), -Math.cos(bearing) * Math.cos(height));
  scene.add(sun, new THREE.HemisphereLight("#dcecff", "#4f5a3c", 1.1));

  const point = (pointLatitude: number, pointLongitude: number) => {
    const x = ((pointLongitude - place.west) / (place.east - place.west) - 0.5) * SIDE;
    const z = ((place.north - pointLatitude) / (place.north - place.south) - 0.5) * SIDE;
    return new THREE.Vector3(x, altitude(x, z), z);
  };
  const anchors = place.features.map((feature) => point(feature.latitude, feature.longitude));
  const altitudes = anchors.map(({ y }) => Math.round(y));
  // The view turns around the middle of what is named here, so that every name can come into the picture.
  const target = point(latitude, longitude);
  let span = 350;
  for (const anchor of anchors) span = Math.max(span, Math.hypot(anchor.x - target.x, anchor.z - target.z));
  const farthest = THREE.MathUtils.clamp(span * 2.2, 900, 1900);

  const camera = new THREE.PerspectiveCamera(42, 1, 5, 60000);
  let angle = Math.PI * 0.75;
  let distance = farthest;
  let wantedDistance = THREE.MathUtils.clamp(span * 1.5, 500, farthest);
  let width = 0;
  let heightPixels = 0;
  let frame = 0;
  let previous = 0;
  let isDisposed = false;
  let isOnScreen = true;
  let isHeld = false;

  const draw = (time: number) => {
    frame = 0;
    if (isDisposed) return;
    const elapsed = previous ? Math.min((time - previous) / 1000, 0.05) : 0;
    previous = time;
    if (canvas.clientWidth !== width || canvas.clientHeight !== heightPixels) {
      width = canvas.clientWidth;
      heightPixels = canvas.clientHeight;
      renderer.setSize(width, heightPixels, false);
      camera.aspect = width / Math.max(heightPixels, 1);
      camera.updateProjectionMatrix();
    }
    if (!isStill && !isHeld) angle += elapsed * 0.05;
    distance += (wantedDistance - distance) * (isStill ? 1 : 1 - Math.exp(-elapsed * 2.5));
    // Upright screens stand further back to hold the same width of land.
    const reach = distance * (camera.aspect < 1 ? 1.35 : 1);
    camera.position.set(target.x + Math.sin(angle) * reach, 0, target.z + Math.cos(angle) * reach);
    // Never under the ground it flies over.
    camera.position.y = Math.max(target.y + reach * 0.5, altitude(camera.position.x, camera.position.z) + 60);
    camera.lookAt(target.x, target.y - reach * 0.12, target.z);
    renderer.render(scene, camera);
    onFrame(
      anchors.map((anchor) => {
        const projected = anchor.clone().project(camera);
        return { x: (projected.x * 0.5 + 0.5) * width, y: (-projected.y * 0.5 + 0.5) * heightPixels, isVisible: projected.z < 1 && Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1 };
      }),
      altitudes,
    );
    if (isOnScreen && (!isStill || Math.abs(wantedDistance - distance) > 1)) request();
  };
  const request = () => {
    if (!frame && !isDisposed) frame = requestAnimationFrame(draw);
  };

  // A mouse or pen drag turns the view. A finger scrolls the page up and down and turns the view sideways.
  const pointers = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  const down = (event: PointerEvent) => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    isHeld = true;
    if (pointers.size === 2) {
      const [first, second] = [...pointers.values()];
      pinch = Math.hypot(first.x - second.x, first.y - second.y);
    }
  };
  const move = (event: PointerEvent) => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    if (pointers.size === 1) angle -= ((event.clientX - last.x) / Math.max(width, 1)) * Math.PI;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [first, second] = [...pointers.values()];
      const gap = Math.hypot(first.x - second.x, first.y - second.y);
      if (pinch) wantedDistance = THREE.MathUtils.clamp((wantedDistance * pinch) / Math.max(gap, 1), 220, farthest);
      pinch = gap;
    }
    request();
  };
  const up = (event: PointerEvent) => {
    pointers.delete(event.pointerId);
    pinch = 0;
    isHeld = pointers.size > 0;
    request();
  };
  const wheel = (event: WheelEvent) => {
    // The wheel scrolls the page unless Ctrl is held (which is also what a trackpad pinch sends).
    if (!event.ctrlKey) return;
    event.preventDefault();
    wantedDistance = THREE.MathUtils.clamp(wantedDistance * Math.exp(event.deltaY * 0.01), 220, farthest);
    request();
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", up);
  canvas.addEventListener("wheel", wheel, { passive: false });
  const resize = new ResizeObserver(request);
  resize.observe(canvas);
  // Nothing is drawn while the map is off the screen.
  const watcher = new IntersectionObserver(([entry]) => {
    isOnScreen = entry.isIntersecting;
    previous = 0;
    if (isOnScreen) request();
  });
  watcher.observe(canvas);

  draw(performance.now());
  onReady();

  return {
    dispose() {
      isDisposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      watcher.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", up);
      canvas.removeEventListener("wheel", wheel);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          (object.material as THREE.MeshStandardMaterial).map?.dispose();
          (object.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
    },
  };
}
