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
  const canHoldLarge = renderer.capabilities.maxTextureSize >= 4096;

  const loader = new THREE.TextureLoader();
  const prepare = (loaded: THREE.Texture) => {
    loaded.colorSpace = THREE.SRGBColorSpace;
    loaded.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return loaded;
  };
  // A light picture of the whole archipelago first; the sharp quarters replace it once the map is shown.
  const [reliefBuffer, texture] = await Promise.all([
    fetch("/map/relief.bin").then((response) => response.arrayBuffer()),
    loader.loadAsync("/map/satellite-2048.jpg").then(prepare),
  ]);
  const relief = new Uint16Array(reliefBuffer);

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

  // The land, in four quarters so each can carry its own sharp picture. One vertex per altitude cell on wide
  // screens, one in two on phones. Normals come from the altitudes, so the quarters join without a seam.
  const step = isSmall ? 2 : 1;
  const half = MAP_GRID / 2;
  const cellWidth = WIDTH / MAP_GRID;
  const cellDepth = DEPTH / MAP_GRID;
  const height = (row: number, column: number) =>
    (relief[THREE.MathUtils.clamp(row, 0, MAP_GRID - 1) * MAP_GRID + THREE.MathUtils.clamp(column, 0, MAP_GRID - 1)] / 1000) * EXAGGERATION;
  const quarters: { material: THREE.MeshStandardMaterial; row: number; column: number }[] = [];
  for (const quarterRow of [0, 1]) {
    for (const quarterColumn of [0, 1]) {
      const rows: number[] = [];
      const columns: number[] = [];
      for (let cell = quarterRow * half; cell < (quarterRow + 1) * half; cell += step) rows.push(cell);
      for (let cell = quarterColumn * half; cell < (quarterColumn + 1) * half; cell += step) columns.push(cell);
      // The first quarter of each pair reaches the first cell of the next one.
      rows.push(quarterRow ? MAP_GRID - 1 : half);
      columns.push(quarterColumn ? MAP_GRID - 1 : half);
      const vertices: number[] = [];
      const normals: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];
      for (const row of rows) {
        for (const column of columns) {
          vertices.push((column + 0.5) * cellWidth - WIDTH / 2, height(row, column), (row + 0.5) * cellDepth - DEPTH / 2);
          const normal = new THREE.Vector3(
            (height(row, column - 1) - height(row, column + 1)) / (2 * cellWidth),
            1,
            (height(row - 1, column) - height(row + 1, column)) / (2 * cellDepth),
          ).normalize();
          normals.push(normal.x, normal.y, normal.z);
          uvs.push(((column + 0.5) / MAP_GRID) * 2 - quarterColumn, 1 - (((row + 0.5) / MAP_GRID) * 2 - quarterRow));
        }
      }
      for (let row = 0; row < rows.length - 1; row++) {
        for (let column = 0; column < columns.length - 1; column++) {
          const corner = row * columns.length + column;
          indices.push(corner, corner + columns.length, corner + 1, corner + 1, corner + columns.length, corner + columns.length + 1);
        }
      }
      const ground = new THREE.BufferGeometry();
      ground.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
      ground.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
      ground.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      ground.setIndex(indices);
      const whole = texture.clone();
      whole.repeat.set(0.5, 0.5);
      whole.offset.set(quarterColumn * 0.5, (1 - quarterRow) * 0.5);
      const material = new THREE.MeshStandardMaterial({ map: whole, roughness: 1, metalness: 0 });
      scene.add(new THREE.Mesh(ground, material));
      quarters.push({ material, row: quarterRow, column: quarterColumn });
    }
  }
  // Around each place, a patch of the same ground carries a picture four times finer. It loads when the place is chosen.
  const DETAIL_SPAN = 40;
  const details = new Set<string>();
  const sharpen = (id: string) => {
    const place = mapPlaces.find((entry) => entry.id === id);
    if (!place || details.has(id)) return;
    details.add(id);
    const first = (cell: number) => THREE.MathUtils.clamp(2 * Math.floor((cell - DETAIL_SPAN / 2) / 2 + 0.5), 0, MAP_GRID - DETAIL_SPAN - 2);
    const firstColumn = first(((place.longitude - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west)) * MAP_GRID - 0.5);
    const firstRow = first(((MAP_BOUNDS.north - place.latitude) / (MAP_BOUNDS.north - MAP_BOUNDS.south)) * MAP_GRID - 0.5);
    loader
      .loadAsync(`/map/detail-${id}.jpg`)
      .then((picture) => {
        if (isDisposed) return picture.dispose();
        const vertices: number[] = [];
        const normals: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];
        const side = DETAIL_SPAN / step + 1;
        for (let row = 0; row < side; row++) {
          for (let column = 0; column < side; column++) {
            const cellRow = firstRow + row * step;
            const cellColumn = firstColumn + column * step;
            vertices.push((cellColumn + 0.5) * cellWidth - WIDTH / 2, height(cellRow, cellColumn), (cellRow + 0.5) * cellDepth - DEPTH / 2);
            const normal = new THREE.Vector3(
              (height(cellRow, cellColumn - 1) - height(cellRow, cellColumn + 1)) / (2 * cellWidth),
              1,
              (height(cellRow - 1, cellColumn) - height(cellRow + 1, cellColumn)) / (2 * cellDepth),
            ).normalize();
            normals.push(normal.x, normal.y, normal.z);
            uvs.push(column / (side - 1), 1 - row / (side - 1));
          }
        }
        for (let row = 0; row < side - 1; row++) {
          for (let column = 0; column < side - 1; column++) {
            const corner = row * side + column;
            indices.push(corner, corner + side, corner + 1, corner + 1, corner + side, corner + side + 1);
          }
        }
        const ground = new THREE.BufferGeometry();
        ground.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
        ground.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
        ground.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
        ground.setIndex(indices);
        // Same vertices as the land below: the offset keeps the patch in front.
        const patch = new THREE.Mesh(
          ground,
          new THREE.MeshStandardMaterial({ map: prepare(picture), roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
        );
        patch.renderOrder = 1;
        scene.add(patch);
        request();
      })
      .catch(() => details.delete(id));
  };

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
      // Never closer than 5 km: around a place, one pixel of the picture covers 3.5 m of land. Upright screens step further back.
      const reach = THREE.MathUtils.clamp(total * 0.25, 5, 14) * (camera.aspect < 1 ? 1.3 : 1);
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

  // 10 m per pixel on wide screens, 20 m on phones and on graphics cards with small textures.
  if (canHoldLarge) {
    for (const { material, row, column } of quarters) {
      loader
        .loadAsync(isSmall ? `/map/satellite-4096-${row}${column}.jpg` : `/map/satellite-8192-${row}${column}.jpg`)
        .then((sharp) => {
          if (isDisposed) return sharp.dispose();
          sharp.wrapS = sharp.wrapT = THREE.ClampToEdgeWrapping;
          material.map?.dispose();
          material.map = prepare(sharp);
          request();
        })
        .catch(() => undefined);
    }
  }

  return {
    select(id, isInstant) {
      if (id) sharpen(id);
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
          (object.material as THREE.MeshStandardMaterial).map?.dispose();
          (object.material as THREE.Material).dispose();
        }
      });
      texture.dispose();
      renderer.dispose();
    },
  };
}
