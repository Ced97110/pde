import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { HOME, MAP_BOUNDS, MAP_GRID, mapPlaces } from "@/content/map";
import {
  ARRIVAL_FOV,
  ARRIVAL_PITCH,
  FALL_SECONDS,
  LIFT_SECONDS,
  NO_OPTICS,
  SHAKE_SECONDS,
  fallPose,
  mix,
  mixOptics,
  mixPose,
  offsetOf,
  opticsAt,
  shake,
  smoothstep,
  type Optics,
  type Pose,
  GLIDE_SECONDS,
  isNeighbour,
} from "./dive";
import { EDGES, createOptics } from "./optics";

// One unit is one kilometre: x runs east, z runs south, y is the altitude.
const WIDTH = (MAP_BOUNDS.east - MAP_BOUNDS.west) * 106.8;
const DEPTH = (MAP_BOUNDS.north - MAP_BOUNDS.south) * 111.2;
// Heights are doubled: at true scale the mountains of Basse-Terre barely read from above.
export const EXAGGERATION = 2;
// The relief used on wide screens: twice as fine as MAP_GRID, about 90 m per cell.
const FINE_GRID = 1024;
// The colour of the open sea in the aerial pictures, and of the far haze.
const PICTURE_SEA = "#0e344a";
const HAZE = "#b58a86";
// The bottom of the map is covered by the strip of places and a small card.
const COVERED = 130;
// The strip of places stands on the bare page: above it the map comes up out of the page over this distance, in pixels.
const STRIP = 76;
const EMERGENCE = 110;
const ROUTE_LIFT = 0.12;
// Roads at dusk: the gold of headlights, a paler gold for the lights that travel, and the pale blue of the distance arcs.
const ROAD_GOLD = "#ff9d2e";
const TRAFFIC_GOLD = "#ffe2a0";
const ARC_BLUE = "#8feaff";
const ARC_ID = "arc";
const HOME_ID = "home";
// The field of view of the whole island, in degrees. A place is seen through a wider one (ARRIVAL_FOV).
const ISLAND_FOV = 32;
const RETURN_SECONDS = 1.4;
// The dive looks north, as maps do, then turns towards the road it came by, but never by more than this: a spin
// on top of the fall makes people sick.
const WIDEST_TURN = Math.PI / 3;
// The haze stays a little longer over a place whose fine picture is still loading, but not for ever.
const LATE_SECONDS = 1.5;
// Of a fall led by hand, the share spent rising over the place before going down.
const SCRUB_LIFT = 0.2;
// The share of that fall covered in a second for its rush to show whole.
const SCRUB_PACE = 0.3;

export interface MarkerPosition {
  x: number;
  y: number;
  isVisible: boolean;
}

export interface MapScene {
  select(id: string | null, isInstant: boolean): void;
  // Brings out the distance arc of a place while the whole island is in view.
  point(id: string | null): void;
  // The height, in pixels, that the card hides at the top of the canvas (phones).
  cover(top: number): void;
  // For pictures and checks only: every dive stops at this share of the fall until null lets it go on.
  hold(progress: number | null): void;
  // The fall on a place led by hand (the opening leads it with the scroll): 0 is the whole island, 1 the place.
  // No optics and no ring: only the eye moves. A null id gives the view back to the map.
  scrub(id: string | null, share: number): void;
  // Stops drawing while something else covers the map.
  sleep(isAsleep: boolean): void;
  state(): "moving" | "held" | "resting";
  dispose(): void;
}

interface Options {
  canvas: HTMLCanvasElement;
  onFrame(positions: Record<string, MarkerPosition>): void;
  onReady(): void;
  // The camera has reached the place.
  onArrive(id: string): void;
  // The whole island seen from straight above, north up, in the middle of the canvas (the opening asks for it).
  isFacing?: boolean;
}

const worldX = (longitude: number) => ((longitude - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west) - 0.5) * WIDTH;
const worldZ = (latitude: number) => ((MAP_BOUNDS.north - latitude) / (MAP_BOUNDS.north - MAP_BOUNDS.south) - 0.5) * DEPTH;

// The points the overview must hold: the outline of Basse-Terre and Grande-Terre, then the other islands.
const MAIN_OUTLINE: [number, number][] = [
  [16.515, -61.465],
  [16.248, -61.175],
  [15.95, -61.69],
  [16.33, -61.795],
  [16.17, -61.805],
  [16.25, -61.555],
];
const OTHER_ISLANDS: [number, number][] = [
  [15.875, -61.21],
  [15.855, -61.62],
];

const VERTEX = /* glsl */ `
  uniform vec4 uCrop;
  varying vec3 vWorld;
  varying vec2 vPhoto;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    #ifdef LAND
      vPhoto = uv * uCrop.xy + uCrop.zw;
    #endif
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// One shader for the land and for the open sea, so that the two meet without a seam.
const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uTerrain;
  uniform sampler2D uCoast;
  uniform sampler2D uShade;
  uniform vec3 uSun;
  uniform vec3 uHaze;
  uniform vec3 uPictureSea;
  uniform vec2 uSize;
  uniform vec2 uAir; // distance where the haze starts, and how far it takes to thicken
  varying vec3 vWorld;
  varying vec2 vPhoto;

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  // Smooth noise and its slope, for the waves.
  vec3 noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    vec2 du = 6.0 * f * (1.0 - f);
    float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
    float k = a - b - c + d;
    return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, du * (vec2(b - a, c - a) + k * u.yx));
  }

  vec3 sea(vec3 photo, float offshore, float depth, vec3 view) {
    vec2 p = vWorld.xz;
    float pixel = length(fwidth(p));
    // Swell and ripples. Each fades out before it gets smaller than a few pixels, so nothing shimmers.
    vec2 slope = vec2(0.0);
    slope += noise(p * 0.55).yz * 0.028 * clamp(1.0 - pixel * 0.55 * 2.5, 0.0, 1.0);
    slope += noise(mat2(0.8, -0.6, 0.6, 0.8) * p * 1.7).yz * 0.03 * clamp(1.0 - pixel * 1.7 * 2.5, 0.0, 1.0);
    slope += noise(mat2(0.6, 0.8, -0.8, 0.6) * p * 6.0).yz * 0.025 * clamp(1.0 - pixel * 6.0 * 2.5, 0.0, 1.0);
    vec3 normal = normalize(vec3(-slope.x, 1.0, -slope.y));
    float wind = noise(p * 0.09 + 7.0).x * 0.6 + noise(p * 0.23).x * 0.4;

    // Water takes the light away with depth: turquoise over a shallow floor, then blue, then the deep blue
    // of the open sea. The floor is patchy, as sand, seagrass and reef are.
    float patches = noise(p * 0.32 + 3.0).x * 0.65 + noise(p * 1.1).x * 0.35;
    float floorSeen = exp(-depth / 5.5) * mix(0.55, 1.0, smoothstep(0.25, 0.75, patches));
    vec3 colour = mix(vec3(0.004, 0.03, 0.075), vec3(0.008, 0.065, 0.11), exp(-depth / 22.0));
    colour = mix(colour, vec3(0.02, 0.15, 0.16), floorSeen);
    colour *= 0.88 + 0.24 * wind;
    // Reefs and sand seen in the aerial pictures. Where the picture is plain sea, this adds nothing.
    vec3 seen = clamp(photo - uPictureSea, vec3(-0.02), vec3(0.16));
    colour = max(colour + seen * vec3(0.5, 1.15, 0.95), vec3(0.0));
    colour *= 1.0 + dot(slope, uSun.xz) * 2.5;

    float fresnel = 0.02 + 0.98 * pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 5.0);
    colour = mix(colour, uHaze, fresnel * 0.85);
    float glint = max(dot(normal, normalize(uSun + view)), 0.0);
    colour += vec3(1.0, 0.6, 0.3) * (pow(glint, 180.0) * 0.6 + pow(glint, 24.0) * 0.05);
    // A broken white line where the sea meets the shore, only where it is wide enough to be seen.
    float foam = (1.0 - smoothstep(0.012, 0.04, offshore)) * smoothstep(0.35, 0.8, noise(p * 3.0).x);
    return mix(colour, vec3(0.42, 0.4, 0.42), foam * 0.4);
  }

  void main() {
    vec2 place = vec2(vWorld.x / uSize.x + 0.5, 0.5 - vWorld.z / uSize.y);
    bool isInside = all(equal(place, clamp(place, 0.0, 1.0)));
    vec3 coast = isInside ? texture2D(uCoast, place).rgb : vec3(0.0, 0.0, 1.0);
    vec3 view = normalize(cameraPosition - vWorld);
    float land = 0.0;
    vec3 photo = uPictureSea;
    #ifdef LAND
      #ifdef PATCH
        if (any(notEqual(vPhoto, clamp(vPhoto, 0.0, 1.0)))) discard;
      #endif
      photo = texture2D(uMap, vPhoto).rgb;
      // Raised ground is land too, unless the picture shows plain sea there.
      float notSea = 1.0 - smoothstep(0.012, 0.03, photo.b - photo.r);
      land = max(smoothstep(0.25, 0.6, coast.r), smoothstep(0.03, 0.09, vWorld.y) * notSea);
    #endif

    #ifdef PATCH
      // The sea is left to the sheet below: the patch's own water would show its square edges.
      if (land < 0.02) discard;
    #endif

    // The depth of the sea floor in metres; past the edge of the map, the open sea.
    float depth = isInside ? coast.g * coast.g * 40.0 : 40.0;
    vec3 colour = land < 1.0 ? sea(photo, coast.b, depth, view) : vec3(0.0);
    if (land > 0.0) {
      vec3 ground = texture2D(uTerrain, place).rgb;
      vec2 slope = ground.rg * 2.0 - 1.0;
      vec3 normal = vec3(slope.x, sqrt(max(1.0 - dot(slope, slope), 0.04)), slope.y);
      // The pictures were taken through humid air: open the shadows and give the plants back their green.
      float light = dot(photo, vec3(0.2126, 0.7152, 0.0722));
      vec3 albedo = max(mix(vec3(light), photo, 1.3), vec3(0.0));
      float plant = smoothstep(-0.08, 0.12, (photo.g - photo.b) / max(photo.g, 0.001)) * (1.0 - smoothstep(0.16, 0.4, light));
      albedo *= mix(vec3(1.04, 1.02, 0.98), vec3(0.86, 1.3, 0.72), plant);
      albedo = pow(albedo, vec3(0.9)) * (1.04 - 0.18 * smoothstep(0.18, 0.55, light));
      // The last sun, low in the west, and the blue light of the whole sky; less of it at the bottom of the valleys.
      float open = ground.b;
      // In the shadow of a mountain where the ground towards the sun stands higher than the sun itself.
      float sunTangent = uSun.y / length(uSun.xz);
      float lit = smoothstep(-0.05, 0.07, sunTangent - texture2D(uShade, place).r * 1.2);
      vec3 sunlight = vec3(1.0, 0.56, 0.26) * 3.4 * max(dot(normal, uSun), 0.0) * mix(0.55, 1.0, open) * mix(0.1, 1.0, lit);
      vec3 skylight = mix(vec3(0.1, 0.1, 0.13), vec3(0.22, 0.26, 0.4), normal.y * 0.5 + 0.5) * mix(0.4, 1.0, open);
      vec3 lighted = albedo * (sunlight + skylight);
      // Towns and villages switch their lights on: pale, built ground near the sea level glows warm.
      float spread = max(photo.r, max(photo.g, photo.b)) - min(photo.r, min(photo.g, photo.b));
      float built = smoothstep(0.33, 0.55, light) * (1.0 - smoothstep(0.1, 0.24, spread)) * (1.0 - smoothstep(0.35, 0.7, vWorld.y));
      lighted += vec3(1.0, 0.68, 0.32) * built * (0.5 + 0.5 * noise(vWorld.xz * 24.0).x) * 1.7;
      colour = mix(colour, lighted, land);
    }

    // Air between the eye and the land: far things turn paler and bluer.
    float far = max(distance(cameraPosition, vWorld) - uAir.x, 0.0) / uAir.y;
    colour = mix(colour, uHaze, 1.0 - exp(-pow(far, 1.4)));
    gl_FragColor = vec4(colour, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Laid over the finished map: lets the page show through near the top and the bottom.
const EDGES_VERTEX = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;
const EDGES_FRAGMENT = /* glsl */ `
  ${EDGES}
  void main() {
    gl_FragColor = vec4(shown());
  }
`;

export async function createMapScene({ canvas, onFrame, onReady, onArrive, isFacing = false }: Options): Promise<MapScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, stencil: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const isSmall = window.innerWidth < 768;
  const canHoldLarge = renderer.capabilities.maxTextureSize >= 4096;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const loader = new THREE.TextureLoader();
  const prepare = (loaded: THREE.Texture) => {
    loaded.colorSpace = THREE.SRGBColorSpace;
    loaded.anisotropy = renderer.capabilities.getMaxAnisotropy();
    loaded.wrapS = loaded.wrapT = THREE.ClampToEdgeWrapping;
    return loaded;
  };
  const data = (url: string) =>
    loader.loadAsync(url).then((loaded) => {
      loaded.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return loaded;
    });
  const coarseRelief = () => fetch("/map/relief.bin").then((response) => response.arrayBuffer());
  // The fine relief is stored compressed. Browsers that cannot unpack it keep the coarse one.
  const fineRelief = async () => {
    const response = await fetch("/map/relief-1024.bin.gz");
    if (!response.ok) throw new Error("relief");
    const packed = await response.arrayBuffer();
    const head = new Uint8Array(packed, 0, 2);
    // Some servers unpack it on the way.
    if (head[0] !== 0x1f || head[1] !== 0x8b) return packed;
    return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  };
  // A light picture of the whole archipelago first; the sharp quarters replace it once the map is shown.
  // The slopes that carry the light: about 22 m per pixel on wide screens, 45 m on phones.
  const [reliefBuffer, texture, terrain, coast, shade] = await Promise.all([
    isSmall ? coarseRelief() : fineRelief().catch(coarseRelief),
    loader.loadAsync("/map/satellite-2048.jpg").then(prepare),
    data(isSmall || !canHoldLarge ? "/map/terrain.jpg" : "/map/terrain-4096.jpg"),
    data("/map/coast.png"),
    data("/map/shade-dusk.jpg"),
  ]);
  const relief = new Uint16Array(reliefBuffer);
  const grid = relief.length === FINE_GRID * FINE_GRID ? FINE_GRID : MAP_GRID;

  // Altitude in kilometres at a point, between the four nearest cells.
  const altitude = (longitude: number, latitude: number) => {
    const column = THREE.MathUtils.clamp(((longitude - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west)) * grid - 0.5, 0, grid - 1.001);
    const row = THREE.MathUtils.clamp(((MAP_BOUNDS.north - latitude) / (MAP_BOUNDS.north - MAP_BOUNDS.south)) * grid - 0.5, 0, grid - 1.001);
    const [c, r] = [Math.floor(column), Math.floor(row)];
    const [fc, fr] = [column - c, row - r];
    const at = (rr: number, cc: number) => relief[rr * grid + cc];
    return ((at(r, c) * (1 - fc) + at(r, c + 1) * fc) * (1 - fr) + (at(r + 1, c) * (1 - fc) + at(r + 1, c + 1) * fc) * fr) / 1000;
  };
  const point = (latitude: number, longitude: number, lift = 0) =>
    new THREE.Vector3(worldX(longitude), altitude(longitude, latitude) * EXAGGERATION + lift, worldZ(latitude));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(HAZE);

  // Shared by every surface: change a value here and all of them follow.
  const shared = {
    uTerrain: { value: terrain },
    uCoast: { value: coast },
    uShade: { value: shade },
    uSun: { value: new THREE.Vector3(0, 1, 0) },
    uHaze: { value: new THREE.Color(HAZE) },
    uPictureSea: { value: new THREE.Color(PICTURE_SEA) },
    uSize: { value: new THREE.Vector2(WIDTH, DEPTH) },
    uAir: { value: new THREE.Vector2(100, 200) },
  };
  const surface = (map: THREE.Texture | null, crop: THREE.Vector4, defines: Record<string, string>) =>
    new THREE.ShaderMaterial({
      uniforms: { ...shared, uMap: { value: map }, uCrop: { value: crop } },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      defines,
    });

  // The land, in four quarters so each can carry its own sharp picture. One vertex per altitude cell on wide
  // screens, one in two on phones. The light comes from a picture of the slopes, so the quarters join without a seam.
  const step = isSmall ? 2 : 1;
  const half = grid / 2;
  const cellWidth = WIDTH / grid;
  const cellDepth = DEPTH / grid;
  const height = (row: number, column: number) => (relief[row * grid + column] / 1000) * EXAGGERATION;

  // A sheet over the given cells. Large flat stretches, which are sea, take two triangles instead of many.
  const sheet = (rows: number[], columns: number[], uv: (row: number, column: number) => [number, number]) => {
    const vertices = new Float32Array(rows.length * columns.length * 3);
    const uvs = new Float32Array(rows.length * columns.length * 2);
    const indices: number[] = [];
    rows.forEach((row, r) =>
      columns.forEach((column, c) => {
        const at = r * columns.length + c;
        vertices.set([(column + 0.5) * cellWidth - WIDTH / 2, height(row, column), (row + 0.5) * cellDepth - DEPTH / 2], at * 3);
        uvs.set(uv(row, column), at * 2);
      }),
    );
    const BLOCK = 8;
    const quad = (top: number, left: number, bottom: number, right: number) => {
      const a = top * columns.length + left;
      const b = bottom * columns.length + left;
      indices.push(a, b, a + right - left, a + right - left, b, b + right - left);
    };
    for (let top = 0; top < rows.length - 1; top += BLOCK) {
      const bottom = Math.min(top + BLOCK, rows.length - 1);
      for (let left = 0; left < columns.length - 1; left += BLOCK) {
        const right = Math.min(left + BLOCK, columns.length - 1);
        let isFlat = true;
        for (let r = top; r <= bottom && isFlat; r++)
          for (let c = left; c <= right && isFlat; c++) isFlat = vertices[(r * columns.length + c) * 3 + 1] === 0;
        if (isFlat) quad(top, left, bottom, right);
        else for (let r = top; r < bottom; r++) for (let c = left; c < right; c++) quad(r, c, r + 1, c + 1);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    return geometry;
  };
  const cells = (from: number, to: number) => {
    const list: number[] = [];
    for (let cell = from; cell < to; cell += step) list.push(cell);
    list.push(to);
    return list;
  };

  const quarters: { material: THREE.ShaderMaterial; row: number; column: number }[] = [];
  for (const quarterRow of [0, 1]) {
    for (const quarterColumn of [0, 1]) {
      // The first quarter of each pair reaches the first cell of the next one.
      const ground = sheet(
        cells(quarterRow * half, quarterRow ? grid - 1 : half),
        cells(quarterColumn * half, quarterColumn ? grid - 1 : half),
        (row, column) => [((column + 0.5) / grid) * 2 - quarterColumn, 1 - (((row + 0.5) / grid) * 2 - quarterRow)],
      );
      const material = surface(texture, new THREE.Vector4(0.5, 0.5, quarterColumn * 0.5, (1 - quarterRow) * 0.5), { LAND: "" });
      scene.add(new THREE.Mesh(ground, material));
      quarters.push({ material, row: quarterRow, column: quarterColumn });
    }
  }
  // Around each place, a patch of the same ground carries a picture four times finer. It loads when the place is chosen.
  // The span is counted in cells of the coarse grid, as in the script that cuts the pictures.
  const DETAIL_SPAN = 40;
  const PATCH = { LAND: "", PATCH: "" };
  const details = new Set<string>();
  const sharpened = new Set<string>();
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
        // The picture's edges as shares of the map. The patch takes the same vertices as the land below and
        // cuts off what lies outside the picture.
        const [left, top] = [(firstColumn + 0.5) / MAP_GRID, (firstRow + 0.5) / MAP_GRID];
        const span = DETAIL_SPAN / MAP_GRID;
        const around = (from: number) => {
          const start = Math.max(Math.floor((from * grid - 0.5) / step) * step, 0);
          const end = Math.min(Math.ceil(((from + span) * grid - 0.5) / step) * step, grid - 1);
          return cells(start, end);
        };
        const ground = sheet(around(top), around(left), (row, column) => [
          ((column + 0.5) / grid - left) / span,
          1 - ((row + 0.5) / grid - top) / span,
        ]);
        const material = surface(prepare(picture), new THREE.Vector4(1, 1, 0, 0), PATCH);
        // Same vertices as the land below: the offset keeps the patch in front.
        material.polygonOffset = true;
        material.polygonOffsetFactor = -2;
        material.polygonOffsetUnits = -2;
        const patch = new THREE.Mesh(ground, material);
        patch.renderOrder = 1;
        scene.add(patch);
        // Sent to the graphics card at once, rather than in the middle of the next picture.
        renderer.initTexture(picture);
        sharpened.add(id);
        request();
      })
      .catch(() => details.delete(id));
  };

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), surface(null, new THREE.Vector4(), {}));
  sea.position.y = -0.02;
  scene.add(sea);

  // At rest the edges cost one flat sheet that multiplies what is already drawn, so the canvas is see-through there and
  // takes the colour of the page whatever it is. During a dive the optics do the same at the end of their own pass.
  const edges = { value: new THREE.Vector4(1, 0, 1, 1) };
  const melt = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: { uEdges: edges },
      vertexShader: EDGES_VERTEX,
      fragmentShader: EDGES_FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.ZeroFactor,
      blendDst: THREE.SrcAlphaFactor,
    }),
  );
  melt.frustumCulled = false;
  melt.renderOrder = 100;
  scene.add(melt);

  // Dusk: the sun is about to set, due west, 10 degrees above the sea.
  const [azimuth, elevation] = [THREE.MathUtils.degToRad(270), THREE.MathUtils.degToRad(10)];
  shared.uSun.value.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimuth) * Math.cos(elevation));

  // The roads, laid on the land every 150 m or so.
  const resolution = new THREE.Vector2(1, 1);
  // A see-through line is drawn once per pixel, so that its joints and the roads shared by several routes do not add up.
  const once = (material: LineMaterial, bit: number) => {
    material.stencilWrite = true;
    material.stencilFunc = THREE.NotEqualStencilFunc;
    material.stencilRef = material.stencilFuncMask = material.stencilWriteMask = bit;
    material.stencilZPass = THREE.ReplaceStencilOp;
    return material;
  };
  const routes = new Map<string, { line: Line2; glow: Line2; traffic: Line2; arc: Line2 | null; apex: THREE.Vector3 }>();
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
    const geometry = new LineGeometry().setPositions(path.flatMap(({ x, y, z }) => [x, y, z]));
    const light = (color: string, linewidth: number, opacity: number) =>
      new LineMaterial({ color, linewidth, transparent: true, opacity, depthTest: false, resolution, toneMapped: false, blending: THREE.AdditiveBlending });
    const line = new Line2(geometry, once(light(ROAD_GOLD, 1.75, 0.8), 1));
    line.renderOrder = 2;
    // A wide, faint halo around the road, as lit roads have from far away.
    const glow = new Line2(geometry, once(light(ROAD_GOLD, 7, 0.16), 4));
    glow.renderOrder = 1.5;
    // Lights that travel along the road: short bright strokes, far apart, sliding towards the place.
    const moving = light(TRAFFIC_GOLD, 2.25, 0.9);
    moving.dashed = true;
    moving.dashSize = 0.7;
    moving.gapSize = 3.3;
    moving.dashOffset = -routes.size * 1.3;
    const traffic = new Line2(geometry, moving);
    traffic.computeLineDistances();
    traffic.renderOrder = 3.5;
    scene.add(glow, line, traffic);

    // The straight distance from the house, drawn as a thin arc that rises above the land.
    const [from, to] = [path[0], path[path.length - 1]];
    const span = Math.hypot(to.x - from.x, to.z - from.z);
    const apex = from.clone().lerp(to, 0.5);
    let arc: Line2 | null = null;
    if (span > 3) {
      const rise = THREE.MathUtils.clamp(span * 0.2, 1.5, 9);
      const points: number[] = [];
      for (let piece = 0; piece <= 64; piece++) {
        const share = piece / 64;
        const at = from.clone().lerp(to, share);
        points.push(at.x, at.y + rise * 4 * share * (1 - share), at.z);
      }
      apex.y += rise;
      const thin = new LineMaterial({ color: ARC_BLUE, linewidth: 1, transparent: true, opacity: 0.3, depthWrite: false, resolution, toneMapped: false, blending: THREE.AdditiveBlending });
      thin.dashed = true;
      thin.dashSize = span / 90;
      thin.gapSize = span / 180;
      arc = new Line2(new LineGeometry().setPositions(points), thin);
      arc.computeLineDistances();
      arc.renderOrder = 4;
      scene.add(arc);
    }
    routes.set(place.id, { line, glow, traffic, arc, apex });
  }

  const anchors = new Map<string, THREE.Vector3>([[HOME_ID, point(HOME.latitude, HOME.longitude, ROUTE_LIFT)]]);
  for (const place of mapPlaces) anchors.set(place.id, point(place.latitude, place.longitude, ROUTE_LIFT));
  const home = anchors.get(HOME_ID)!;

  const camera = new THREE.PerspectiveCamera(ISLAND_FOV, 1, 0.5, 1500);
  const target = new THREE.Vector3();
  // The whole island in view. `resize` fills it in.
  const overview: Pose = { x: -3, y: 0, z: 6, distance: 150, pitch: Math.PI / 4, azimuth: 0, fov: ISLAND_FOV, top: 0 };
  // Finds where the camera must stand for the islands to fill what is left free of the map.
  const frameOverview = (width: number, height: number, covered: number) => {
    const isUpright = width < height;
    // Upright screens look down more steeply, so the islands take more of the height.
    const tilt = THREE.MathUtils.degToRad(isFacing ? 90 : isUpright ? 56 : 45);
    const away = isFacing ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0.03, Math.sin(tilt), Math.cos(tilt)).normalize();
    const outline = (width < 768 ? MAIN_OUTLINE : [...MAIN_OUTLINE, ...OTHER_ISLANDS]).map(([latitude, longitude]) => point(latitude, longitude));
    const side = isUpright ? (isFacing ? 28 : 14) : 48;
    const margin = isUpright ? 24 : 36;
    const probe = new THREE.PerspectiveCamera(ISLAND_FOV, width / height, camera.near, camera.far);
    probe.setViewOffset(width, height, 0, covered / 2, width, height);
    // Looking straight down, north is at the top of the picture.
    if (isFacing) probe.up.set(0, 0, -1);
    const centre = new THREE.Vector3(-3, 0, 6);
    let distance = 150;
    for (let pass = 0; pass < 16; pass++) {
      probe.position.copy(centre).addScaledVector(away, distance);
      probe.lookAt(centre);
      probe.updateMatrixWorld();
      const box = new THREE.Box2();
      for (const corner of outline) {
        const screen = corner.clone().project(probe);
        box.expandByPoint(new THREE.Vector2((screen.x * 0.5 + 0.5) * width, (-screen.y * 0.5 + 0.5) * height));
      }
      const middle = box.getCenter(new THREE.Vector2());
      const size = box.getSize(new THREE.Vector2());
      const perPixel = (2 * distance * Math.tan(THREE.MathUtils.degToRad(probe.fov / 2))) / height;
      centre.x += (middle.x - width / 2) * perPixel;
      centre.z += ((middle.y - (height - covered) / 2) * perPixel) / Math.sin(tilt);
      distance *= Math.max(size.x / (width - 2 * side), size.y / (height - covered - 2 * margin));
    }
    Object.assign(overview, { x: centre.x, y: centre.y, z: centre.z, distance, pitch: Math.asin(away.y), azimuth: isFacing ? 0 : Math.atan2(away.x, away.z) });
    // Facing, nothing is kept free at the foot of the canvas: the picture is centred in all of it.
    overview.top = isFacing ? Math.min(COVERED, height * 0.2) : 0;
  };

  let selected: string | null = null;
  // The view drawn now, and the optics it is seen through.
  let pose: Pose = { ...overview };
  let optics: Optics = NO_OPTICS;
  // How strongly the circle of light shows, and when it was lit.
  let ring = 0;
  let ringStart = 0;
  // A flight under way: a dive on the selected place, or the way back to the whole island.
  let flight: { from: Pose; fromOptics: Optics; start: number; isGlide?: boolean } | null = null;
  let arrival = -Infinity;
  let late = 0;
  let cardTop = 0;
  let held: number | null = null;
  let scrubbed: { id: string; share: number; before: number; rush: number } | null = null;
  let isAsleep = false;
  let isHeld = false;
  // Under reduced motion the view is simply where it should be.
  let isEased = false;
  let yaw = 0;
  let frame = 0;
  let previous = 0;
  let isDisposed = false;
  let isLive = false;
  let isOnScreen = true;
  let isSettled = false;
  let lens: ReturnType<typeof createOptics> | null = null;

  // Above a place, on the side of the house so that the road comes from the front of the picture.
  const placePose = (id: string): Pose => {
    const { x, y, z } = anchors.get(id)!;
    const isDoorstep = Math.hypot(x - home.x, z - home.z) < 0.3;
    const side = isDoorstep ? 0 : THREE.MathUtils.clamp(Math.atan2(home.x - x, home.z - z), -WIDEST_TURN, WIDEST_TURN);
    // Never much closer: around a place, one pixel of the picture covers 3.5 m of land. Upright screens step further back.
    return { x, y, z, distance: camera.aspect < 1 ? 8 : 6, pitch: ARRIVAL_PITCH, azimuth: side, fov: ARRIVAL_FOV, top: cardTop };
  };
  // Where the camera rests now, turned by hand or not.
  const restPose = (): Pose => {
    const rest = selected ? placePose(selected) : { ...overview };
    rest.azimuth += yaw;
    return rest;
  };
  // The start of the fall: straight above the place, higher than the view of the whole island.
  const topPose = (end: Pose): Pose => ({ ...end, distance: overview.distance * 1.2, pitch: Math.PI / 2, azimuth: 0, fov: ISLAND_FOV, top: 0 });

  // The canvas starts above the view, behind the title, so that the sea can fade there without hiding the north of the
  // island. The camera is set for the view alone: the extra height only shows more of the same picture.
  const viewSize = () => {
    const above = Math.max(-canvas.offsetTop, 0);
    return { width: canvas.clientWidth, height: canvas.clientHeight - above, above };
  };

  const stand = (jolt: { x: number; y: number; roll: number }) => {
    const { width, height, above } = viewSize();
    const offset = offsetOf(pose);
    target.set(pose.x, pose.y, pose.z);
    camera.position.set(pose.x + offset.x, pose.y + offset.y, pose.z + offset.z);
    // Looking straight down, "up" in the picture is where the camera faces, not the sky.
    camera.up.set(-Math.sin(pose.azimuth), 0, -Math.cos(pose.azimuth));
    camera.lookAt(target);
    camera.translateX(jolt.x * pose.distance);
    camera.translateY(jolt.y * pose.distance);
    camera.rotateZ(jolt.roll);
    camera.fov = pose.fov;
    // The picture is centred in the part that the strip of places and the card leave free.
    camera.setViewOffset(width, height, 0, (Math.min(COVERED, height * 0.2) - pose.top) / 2 - above, width, height + above);
    camera.updateMatrixWorld();
  };

  const resize = () => {
    const { width, height, above } = viewSize();
    if (!width || height <= 0) return;
    renderer.setSize(width, height + above, false);
    camera.aspect = width / height;
    const covered = Math.min(COVERED, height * 0.2);
    resolution.set(width, height + above);
    const scale = renderer.getPixelRatio();
    edges.value.set(Math.max(above, 1), STRIP, STRIP + EMERGENCE, height + above).multiplyScalar(scale);
    frameOverview(width, height, isFacing ? 0 : covered);
    request();
  };

  const project = () => {
    const positions: Record<string, MarkerPosition> = {};
    const { width, height, above } = viewSize();
    const isDiving = Boolean(flight && selected);
    for (const [id, anchor] of anchors) {
      const screen = anchor.clone().project(camera);
      const y = (-screen.y * 0.5 + 0.5) * (height + above) - above;
      positions[id] = {
        x: (screen.x * 0.5 + 0.5) * width,
        y,
        // Pins do not blur: during a dive only the one that is aimed at stays, to hold the eye.
        isVisible: (!isDiving || id === selected) && screen.z < 1 && Math.abs(screen.x) < 1 && y > 0 && y < height,
      };
    }
    onFrame(positions);
  };

  const draw = (time: number) => {
    // The haze starts around what is looked at, whether it is near or far.
    shared.uAir.value.set(pose.distance * 0.9 + 6, pose.distance + 90);
    const isThroughLens = hasOptics();
    melt.visible = !isThroughLens;
    if (isThroughLens) {
      lens ??= createOptics(renderer, isSmall, edges);
      const { height, above } = viewSize();
      lens.render(scene, camera, target, optics, { strength: ring, age: (time - ringStart) / 1000 }, (height + above) / height);
    } else {
      // At rest the map goes straight to the canvas, as if the dive did not exist.
      lens?.rest();
      renderer.render(scene, camera);
    }
  };
  const hasOptics = () => ring > 0.003 || Object.values(optics).some((value) => value > 0.003);
  const arrive = (time: number, isSoft = false) => {
    flight = null;
    // A glide stops gently: its arrival is dated early enough for the shake to be over.
    arrival = isSoft ? time - SHAKE_SECONDS * 1000 : time;
    onArrive(selected!);
  };

  const tick = (time: number) => {
    frame = 0;
    if (isDisposed || isAsleep) return;
    // With nothing but the traffic moving, 30 pictures a second are enough.
    if (isLive && isSettled && time - previous < 30) return request();
    const elapsed = Math.min(Math.max(time - previous, 0) / 1000, 0.05);
    previous = time;
    const rest = restPose();
    const fade = Math.exp(-elapsed * 8);
    isHeld = false;

    if (scrubbed) {
      // The same path as a dive, first up over the place and then down, at the pace of the hand.
      const end = placePose(scrubbed.id);
      const top = topPose(end);
      const progress = (scrubbed.share - SCRUB_LIFT) / (1 - SCRUB_LIFT);
      pose = progress > 0 ? fallPose(top, end, Math.min(progress, 1)) : mixPose({ ...overview }, top, smoothstep(0, SCRUB_LIFT, scrubbed.share));
      // Past the place the fall does not stop: the eye goes on down to the sea in front of the beach, faster and faster.
      const beyond = Math.max(scrubbed.share - 1, 0);
      if (beyond) {
        // The aim leaves the shore for open water, 1.6 km out, and the eye comes within a kilometre of it.
        const out = smoothstep(0, 0.45, beyond);
        pose.distance *= 0.03 ** beyond;
        pose.z += 1.6 * out;
        pose.pitch = mix(pose.pitch, 1.35, out);
      }
      // The rush of the fall (blur, fringe, dark edges, blue air, haze) shows as long as the hand keeps it going,
      // and clears when it stops. The clouds crossed on the way down are the dive's own; no ring.
      const pace = elapsed > 0 ? Math.abs(scrubbed.share - scrubbed.before) / elapsed / SCRUB_PACE : 0;
      scrubbed.rush = mix(scrubbed.rush, Math.min(pace, 1), 1 - Math.exp(-elapsed * 5));
      scrubbed.before = scrubbed.share;
      const full = opticsAt(THREE.MathUtils.clamp(progress, 0, 1));
      const rush = scrubbed.rush < 0.004 ? 0 : scrubbed.rush;
      // Towards the water the streaks come back, stronger than on the way down.
      const plunge = Math.min(beyond * 3, 1);
      optics = { blur: Math.max(full.blur, plunge) * rush, fringe: Math.max(full.fringe, plunge * 0.6) * rush, vignette: Math.max(full.vignette, plunge * 0.7) * rush, veil: full.veil * rush * 0.6, clouds: full.clouds * rush, haze: full.haze * rush };
      ring = late = 0;
    } else if (flight && selected && flight.isGlide) {
      // Between two neighbours the camera stays low and slides from one to the other, with no optics.
      const seconds = (time - flight.start) / 1000;
      const progress = isOnScreen ? smoothstep(0, GLIDE_SECONDS, seconds) : 1;
      pose = mixPose(flight.from, rest, progress);
      optics = NO_OPTICS;
      ring = 1 - smoothstep(0.86, 1, progress);
      late *= fade;
      if (progress === 1) arrive(time, true);
    } else if (flight && selected) {
      const seconds = (time - flight.start) / 1000;
      const lift = smoothstep(0, LIFT_SECONDS, seconds);
      // Off screen nobody sees the fall: go straight to its end.
      let progress = isOnScreen ? THREE.MathUtils.clamp((seconds - LIFT_SECONDS) / FALL_SECONDS, 0, 1) : 1;
      if (held !== null && lift === 1 && progress >= held) {
        progress = held;
        isHeld = true;
      }
      const top = topPose(rest);
      if (lift < 1 && progress < 1) {
        pose = mixPose(flight.from, top, lift);
        optics = mixOptics(flight.fromOptics, opticsAt(0), lift);
      } else {
        pose = fallPose(top, rest, progress);
        optics = opticsAt(progress);
      }
      ring = 1 - smoothstep(0.86, 1, progress);
      // The haze waits for the fine picture.
      late = progress > 0.66 && !sharpened.has(selected) ? 1 : late * fade;
      if (progress === 1) arrive(time);
    } else if (flight) {
      const seconds = (time - flight.start) / 1000;
      pose = mixPose(flight.from, rest, smoothstep(0, RETURN_SECONDS, seconds));
      optics = mixOptics(flight.fromOptics, NO_OPTICS, smoothstep(0, 0.35, seconds));
      ring *= fade;
      late = 0;
      if (seconds >= RETURN_SECONDS) flight = null;
    } else {
      // At rest the view follows the hand, and the size of the card.
      const share = isEased ? 1 - Math.exp(-elapsed * 3.2) : 1;
      for (const key of Object.keys(pose) as (keyof Pose)[]) pose[key] = mix(pose[key], rest[key], share);
      const isWaiting = selected && isEased && !sharpened.has(selected) && time - arrival < LATE_SECONDS * 1000;
      if (!isWaiting) late = late < 0.01 ? 0 : late * fade;
      ring = 0;
      optics = NO_OPTICS;
    }
    if (late) optics = { ...optics, haze: Math.max(optics.haze, 0.6 * late) };

    stand(isEased ? shake((time - arrival) / 1000) : { x: 0, y: 0, roll: 0 });
    // The lights travel at the same pace on every road, seen from near or far.
    if (isLive) for (const { traffic } of routes.values()) traffic.material.dashOffset -= elapsed * 1.6;
    draw(time);
    project();
    const isShaking = isEased && time - arrival < SHAKE_SECONDS * 1000;
    isSettled = !flight && !isShaking && !hasOptics() && (Object.keys(pose) as (keyof Pose)[]).every((key) => Math.abs(pose[key] - rest[key]) < (key === "top" ? 0.5 : 0.005));
    if (!isHeld && (isLive || !isSettled)) request();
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
    // The hand does not steer a flight.
    if (flight) return void (dragFrom = event.clientX);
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
  // The traffic moves only while the map is on screen, and not at all for people who asked for less motion.
  const stillness = window.matchMedia("(prefers-reduced-motion: reduce)");
  const watcher = new IntersectionObserver(([entry]) => {
    isOnScreen = entry.isIntersecting;
    isLive = isOnScreen && !stillness.matches;
    previous = performance.now();
    request();
  });
  watcher.observe(canvas);

  resize();
  pose = restPose();
  stand({ x: 0, y: 0, roll: 0 });
  draw(0);
  project();
  onReady();

  // Built ahead of time so that the first dive does not stutter: its optics, and the shader of the fine pictures.
  const rehearsal = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), surface(texture, new THREE.Vector4(1, 1, 0, 0), PATCH));
  if (!stillness.matches) {
    lens = createOptics(renderer, isSmall, edges);
    void lens.warm();
    void renderer.compileAsync(rehearsal, camera, scene);
  }

  // 10 m per pixel on wide screens, 20 m on phones and on graphics cards with small textures.
  if (canHoldLarge) {
    for (const { material, row, column } of quarters) {
      loader
        .loadAsync(isSmall ? `/map/satellite-4096-${row}${column}.jpg` : `/map/satellite-8192-${row}${column}.jpg`)
        .then((sharp) => {
          if (isDisposed) return sharp.dispose();
          material.uniforms.uMap.value = prepare(sharp);
          material.uniforms.uCrop.value.set(1, 1, 0, 0);
          request();
        })
        .catch(() => undefined);
    }
  }

  return {
    select(id, isInstant) {
      if (id) sharpen(id);
      // Resting on a place, with the next one close by: no need to fall from the sky again.
      const next = id && routes.has(id) ? anchors.get(id) : null;
      const isGlide = Boolean(selected && !flight && next && isNeighbour(pose, next));
      selected = id && routes.has(id) ? id : null;
      anchors.delete(ARC_ID);
      yaw = 0;
      for (const [routeId, { line, glow, traffic, arc }] of routes) {
        const isSelected = routeId === selected;
        line.material.linewidth = isSelected ? 3.5 : 1.75;
        line.material.opacity = isSelected ? 1 : selected ? 0.25 : 0.8;
        line.renderOrder = isSelected ? 3 : 2;
        // The chosen road is drawn over the others, on its own count.
        once(line.material, isSelected ? 2 : 1);
        once(glow.material, isSelected ? 8 : 4);
        glow.material.linewidth = isSelected ? 14 : 7;
        glow.material.opacity = isSelected ? 0.3 : selected ? 0.05 : 0.16;
        glow.renderOrder = isSelected ? 2.5 : 1.5;
        traffic.material.opacity = isSelected ? 1 : selected ? 0.2 : 0.9;
        traffic.material.linewidth = isSelected ? 3.5 : 2.25;
        // The arcs belong to the view of the whole island: along a road the eye stands under them.
        if (arc) arc.visible = !selected;
      }
      isEased = !isInstant;
      arrival = -Infinity;
      if (isInstant) {
        flight = null;
        optics = NO_OPTICS;
        ring = late = 0;
        pose = restPose();
        if (selected) onArrive(selected);
      } else {
        const start = performance.now();
        // The shorter way round, after the view was turned by hand.
        const turn = 2 * Math.PI;
        const azimuth = pose.azimuth - turn * Math.round((pose.azimuth - (selected ? 0 : overview.azimuth)) / turn);
        flight = { from: isGlide ? { ...pose } : { ...pose, azimuth }, fromOptics: optics, start, isGlide };
        ringStart = start;
      }
      previous = performance.now();
      request();
    },
    point(id) {
      anchors.delete(ARC_ID);
      for (const [routeId, { arc, apex }] of routes) {
        if (!arc) continue;
        const isPointed = routeId === id && !selected;
        arc.material.opacity = isPointed ? 0.95 : 0.3;
        arc.material.linewidth = isPointed ? 1.75 : 1;
        // The distance is written at the top of the arc.
        if (isPointed) anchors.set(ARC_ID, apex);
      }
      request();
    },
    cover(top) {
      cardTop = top;
      request();
    },
    scrub(id, share) {
      if (id && anchors.has(id)) {
        if (!scrubbed) sharpen(id);
        scrubbed = { id, share, before: scrubbed?.before ?? share, rush: scrubbed?.rush ?? 0 };
        flight = null;
        isEased = false;
      } else if (scrubbed) {
        scrubbed = null;
        optics = NO_OPTICS;
        pose = restPose();
      }
      request();
    },
    sleep(asleep) {
      // Asked at every picture by the opening: only a change counts, or the clock below would never advance.
      if (asleep === isAsleep) return;
      isAsleep = asleep;
      previous = performance.now();
      if (!asleep) request();
    },
    hold(progress) {
      held = progress;
      request();
    },
    state: () => (isHeld ? "held" : flight || !isSettled ? "moving" : "resting"),
    dispose() {
      isDisposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      watcher.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof Line2) {
          object.geometry.dispose();
          const material = object.material as THREE.ShaderMaterial;
          (material.uniforms?.uMap?.value as THREE.Texture | null)?.dispose();
          material.dispose();
        }
      });
      lens?.dispose();
      rehearsal.geometry.dispose();
      rehearsal.material.dispose();
      texture.dispose();
      terrain.dispose();
      coast.dispose();
      shade.dispose();
      renderer.dispose();
    },
  };
}
