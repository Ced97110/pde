import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { HOME, MAP_BOUNDS, MAP_GRID, mapPlaces } from "@/content/map";
import { GUADELOUPE_OFFSET_HOURS, sunPosition } from "@/lib/sun";

// One unit is one kilometre: x runs east, z runs south, y is the altitude.
const WIDTH = (MAP_BOUNDS.east - MAP_BOUNDS.west) * 106.8;
const DEPTH = (MAP_BOUNDS.north - MAP_BOUNDS.south) * 111.2;
// Heights are doubled: at true scale the mountains of Basse-Terre barely read from above.
export const EXAGGERATION = 2;
const SEA = "#0e344a";
const ROUTE_LIFT = 0.12;
const HOME_ID = "home";

export interface MarkerPosition {
  x: number;
  y: number;
  isVisible: boolean;
}

export interface MapScene {
  select(id: string | null, isInstant: boolean): void;
  dispose(): void;
}

interface Options {
  canvas: HTMLCanvasElement;
  onFrame(positions: Record<string, MarkerPosition>): void;
  onReady(): void;
}

const worldX = (longitude: number) => ((longitude - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west) - 0.5) * WIDTH;
const worldZ = (latitude: number) => ((MAP_BOUNDS.north - latitude) / (MAP_BOUNDS.north - MAP_BOUNDS.south) - 0.5) * DEPTH;

export async function createMapScene({ canvas, onFrame, onReady }: Options): Promise<MapScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const isSmall = window.innerWidth < 768;
  const textureSize = renderer.capabilities.maxTextureSize >= 4096 ? 4096 : 2048;

  const [reliefBuffer, texture] = await Promise.all([
    fetch("/map/relief.bin").then((response) => response.arrayBuffer()),
    new THREE.TextureLoader().loadAsync(`/map/satellite-${textureSize}.jpg`),
  ]);
  const relief = new Uint16Array(reliefBuffer);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // Altitude in kilometres at a point, between the four nearest cells.
  const altitude = (longitude: number, latitude: number) => {
    const column = THREE.MathUtils.clamp(((longitude - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west)) * MAP_GRID - 0.5, 0, MAP_GRID - 1.001);
    const row = THREE.MathUtils.clamp(((MAP_BOUNDS.north - latitude) / (MAP_BOUNDS.north - MAP_BOUNDS.south)) * MAP_GRID - 0.5, 0, MAP_GRID - 1.001);
    const [c, r] = [Math.floor(column), Math.floor(row)];
    const [fc, fr] = [column - c, row - r];
    const at = (rr: number, cc: number) => relief[rr * MAP_GRID + cc];
    return ((at(r, c) * (1 - fc) + at(r, c + 1) * fc) * (1 - fr) + (at(r + 1, c) * (1 - fc) + at(r + 1, c + 1) * fc) * fr) / 1000;
  };
  const point = (latitude: number, longitude: number, lift = 0) =>
    new THREE.Vector3(worldX(longitude), altitude(longitude, latitude) * EXAGGERATION + lift, worldZ(latitude));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SEA);
  scene.fog = new THREE.Fog(SEA, 140, 420);

  // The land: one vertex per altitude cell on wide screens, one in two on phones.
  const step = isSmall ? 2 : 1;
  const segments = (MAP_GRID - 1) / step;
  const cells = Math.floor(segments);
  const ground = new THREE.PlaneGeometry(WIDTH * (1 - 1 / MAP_GRID), DEPTH * (1 - 1 / MAP_GRID), cells, cells);
  ground.rotateX(-Math.PI / 2);
  const positions = ground.attributes.position;
  for (let row = 0; row <= cells; row++) {
    for (let column = 0; column <= cells; column++) {
      const cell = Math.min(row * step, MAP_GRID - 1) * MAP_GRID + Math.min(column * step, MAP_GRID - 1);
      positions.setY(row * (cells + 1) + column, (relief[cell] / 1000) * EXAGGERATION);
    }
  }
  ground.computeVertexNormals();
  const land = new THREE.Mesh(ground, new THREE.MeshStandardMaterial({ map: texture, roughness: 1, metalness: 0 }));
  scene.add(land);
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: SEA, roughness: 1, metalness: 0 }),
  );
  sea.position.y = -0.02;
  scene.add(sea);

  // The sun of Sainte-Anne at 8 in the morning, today.
  const today = new Date();
  const morning = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 8 - GUADELOUPE_OFFSET_HOURS));
  const sun = sunPosition(morning, HOME);
  const [azimuth, elevation] = [THREE.MathUtils.degToRad(sun.azimuth), THREE.MathUtils.degToRad(Math.max(sun.elevation, 12))];
  const sunlight = new THREE.DirectionalLight("#ffffff", 2.2);
  sunlight.position.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimuth) * Math.cos(elevation));
  scene.add(sunlight, new THREE.HemisphereLight("#ffffff", "#35506a", 1.6));

  // The roads, laid on the land every 150 m or so.
  const resolution = new THREE.Vector2(1, 1);
  const routes = new Map<string, { line: Line2; path: THREE.Vector3[]; lengths: number[] }>();
  for (const place of mapPlaces) {
    const stops = place.route.length > 1 ? place.route : ([[HOME.latitude, HOME.longitude], [place.latitude, place.longitude]] as [number, number][]);
    const path: THREE.Vector3[] = [];
    stops.forEach(([latitude, longitude], index) => {
      if (index === 0) return path.push(point(latitude, longitude, ROUTE_LIFT));
      const [fromLatitude, fromLongitude] = stops[index - 1];
      const pieces = Math.max(1, Math.round(Math.hypot((latitude - fromLatitude) * 111.2, (longitude - fromLongitude) * 106.8) / 0.15));
      for (let piece = 1; piece <= pieces; piece++) {
        const share = piece / pieces;
        path.push(point(fromLatitude + (latitude - fromLatitude) * share, fromLongitude + (longitude - fromLongitude) * share, ROUTE_LIFT));
      }
    });
    const lengths = [0];
    for (let index = 1; index < path.length; index++) lengths.push(lengths[index - 1] + path[index].distanceTo(path[index - 1]));
    const geometry = new LineGeometry().setPositions(path.flatMap(({ x, y, z }) => [x, y, z]));
    const material = new LineMaterial({ color: "#ffffff", linewidth: 1.5, transparent: true, opacity: 0.45, depthTest: false, resolution });
    const line = new Line2(geometry, material);
    line.renderOrder = 2;
    scene.add(line);
    routes.set(place.id, { line, path, lengths });
  }

  const anchors = new Map<string, THREE.Vector3>([[HOME_ID, point(HOME.latitude, HOME.longitude, ROUTE_LIFT)]]);
  for (const place of mapPlaces) anchors.set(place.id, point(place.latitude, place.longitude, ROUTE_LIFT));
  const home = anchors.get(HOME_ID)!;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 900);
  const target = new THREE.Vector3(-3, 0, 6);
  const wantedTarget = target.clone();
  const wantedPosition = new THREE.Vector3();
  let overviewDistance = 1;
  const overview = () => {
    wantedTarget.set(-3, 0, 6);
    wantedPosition.set(-3 + 3 * overviewDistance, 62 * overviewDistance, 6 + 86 * overviewDistance);
  };

  let selected: string | null = null;
  let flightStart = 0;
  let flightSeconds = 0;
  let yaw = 0;
  let frame = 0;
  let previous = 0;
  let isDisposed = false;

  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    // From 1024px the list covers the left of the view: the picture is centred in what remains.
    if (clientWidth >= 1024) camera.setViewOffset(clientWidth, clientHeight, -190, 0, clientWidth, clientHeight);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    resolution.set(clientWidth, clientHeight);
    // Upright screens step back so Basse-Terre and Grande-Terre stay in view.
    overviewDistance = THREE.MathUtils.clamp(1.3 / camera.aspect, 1, 2.6);
    if (!selected) overview();
    request();
  };

  const along = (id: string, share: number) => {
    const { path, lengths } = routes.get(id)!;
    const distance = share * lengths[lengths.length - 1];
    let index = 1;
    while (index < lengths.length - 1 && lengths[index] < distance) index++;
    const span = lengths[index] - lengths[index - 1] || 1;
    return { head: path[index - 1].clone().lerp(path[index], (distance - lengths[index - 1]) / span), index };
  };

  const project = () => {
    const positions: Record<string, MarkerPosition> = {};
    const { clientWidth, clientHeight } = canvas;
    for (const [id, anchor] of anchors) {
      const screen = anchor.clone().project(camera);
      positions[id] = {
        x: (screen.x * 0.5 + 0.5) * clientWidth,
        y: (-screen.y * 0.5 + 0.5) * clientHeight,
        isVisible: screen.z < 1 && Math.abs(screen.x) < 1 && Math.abs(screen.y) < 1,
      };
    }
    onFrame(positions);
  };

  const tick = (time: number) => {
    frame = 0;
    if (isDisposed) return;
    const elapsed = Math.min((time - previous) / 1000, 0.05);
    previous = time;
    let isMoving = false;

    if (selected) {
      const route = routes.get(selected)!;
      const total = route.lengths[route.lengths.length - 1];
      const progress = flightSeconds ? Math.min((time - flightStart) / 1000 / flightSeconds, 1) : 1;
      const eased = progress * progress * (3 - 2 * progress);
      const { head, index } = along(selected, eased);
      route.line.geometry.instanceCount = Math.max(index, 1);
      // The camera follows the head of the road from behind, on the straight line from the house to the place.
      const end = route.path[route.path.length - 1];
      const heading = end.clone().sub(home).setY(0);
      if (heading.lengthSq() < 0.01) heading.set(0, 0, -1);
      heading.normalize().applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
      // Never closer than 12 km: one pixel of the picture covers 20 m of land. Upright screens step further back.
      const reach = THREE.MathUtils.clamp(total * 0.3, 12, 20) * (camera.aspect < 1 ? 1.3 : 1);
      wantedTarget.copy(head);
      wantedPosition.copy(head).addScaledVector(heading, -reach * (1.3 - 0.2 * eased)).setY(head.y + reach * (0.7 - 0.1 * eased));
      isMoving = progress < 1;
    } else if (yaw) {
      overview();
      wantedPosition.sub(wantedTarget).applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw).add(wantedTarget);
    }

    const ease = flightSeconds || !previous ? 1 - Math.exp(-elapsed * 3.2) : 1;
    target.lerp(wantedTarget, ease);
    camera.position.lerp(wantedPosition, ease);
    camera.lookAt(target);
    renderer.render(scene, camera);
    project();
    if (isMoving || camera.position.distanceTo(wantedPosition) > 0.02 || target.distanceTo(wantedTarget) > 0.02) request();
  };
  const request = () => {
    if (!frame && !isDisposed) frame = requestAnimationFrame(tick);
  };

  // Mouse and pen turn the view around what is looked at. Touch is left to the page scroll.
  let dragFrom: number | null = null;
  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    dragFrom = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (dragFrom === null) return;
    yaw -= ((event.clientX - dragFrom) / canvas.clientWidth) * Math.PI;
    dragFrom = event.clientX;
    request();
  };
  const onPointerUp = () => (dragFrom = null);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  resize();
  overview();
  camera.position.copy(wantedPosition);
  camera.lookAt(target);
  renderer.render(scene, camera);
  project();
  onReady();

  return {
    select(id, isInstant) {
      selected = id && routes.has(id) ? id : null;
      yaw = 0;
      for (const [routeId, { line, path }] of routes) {
        const isSelected = routeId === selected;
        line.material.linewidth = isSelected ? 3.5 : 1.5;
        line.material.opacity = isSelected ? 1 : selected ? 0.2 : 0.45;
        line.renderOrder = isSelected ? 3 : 2;
        line.geometry.instanceCount = path.length - 1;
      }
      if (selected) {
        const { lengths } = routes.get(selected)!;
        flightSeconds = isInstant ? 0 : THREE.MathUtils.clamp(2.6 + lengths[lengths.length - 1] * 0.05, 3, 7);
        flightStart = performance.now();
      } else {
        flightSeconds = isInstant ? 0 : 1;
        overview();
      }
      previous = performance.now();
      request();
    },
    dispose() {
      isDisposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof Line2) {
          object.geometry.dispose();
          (object.material as THREE.Material).dispose();
        }
      });
      texture.dispose();
      renderer.dispose();
    },
  };
}
