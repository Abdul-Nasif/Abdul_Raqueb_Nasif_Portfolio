import { Suspense, useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { portfolioPlaces } from './portfolioPlaces';

const MODEL_ROOT = '/models/medieval';
const TREES_ROOT = '/models/trees';
const GRASS_ROOT = '/models/grass';
const ROCKS_ROOT = '/models/rocks';
const HOUSE_RENDER_DISTANCE = 125;
const TREE_RENDER_DISTANCE = 85;
const ENVIRONMENT_RENDER_DISTANCE = 105;
const CHUNK_SIZE = 60;
const EARLY_TRAVEL_WARMUP_DISTANCE = 180;
const solidInstanceColliders = {
  Tree1: { halfExtents: [0.35, 3.2, 0.35], centerY: 3.2 },
  Tree2: { halfExtents: [0.35, 3.2, 0.35], centerY: 3.2 },
  Tree3: { halfExtents: [0.35, 3.2, 0.35], centerY: 3.2 },
  Rock: { halfExtents: [0.7, 0.7, 0.7], centerY: 0.7 },
  Rock2: { halfExtents: [0.7, 0.7, 0.7], centerY: 0.7 },
  Rock3glb: { halfExtents: [0.8, 0.7, 0.8], centerY: 0.7 },
  Mine: { halfExtents: [0.55, 0.5, 0.5], centerY: 0.5 },
  'Resource Gold': { halfExtents: [0.5, 0.45, 0.5], centerY: 0.45 },
  'Trees & Rocks': { halfExtents: [1.2, 1.2, 1.2], centerY: 1.2 },
};
const solidVillagePropColliders = {
  'Pine Trees': { halfExtents: [0.55, 1.4, 0.55], center: [0, 1.4, 0] },
  Mountainton: { halfExtents: [0.45, 0.4, 0.45], center: [0, 0, 0] },
};

const trailPoints = [
  [0, 18],
  [0, 0],
  [0, -18],
  [0, -27],
  [0, -40],
  [6, -52],
  [15, -63],
  [20, -76],
  [20, -89],
  [13, -100],
  [20, -111],
  [15, -123],
  [3, -136],
  [-10, -148],
  [-18, -160],
  [-12, -168],
  [-18, -181],
  [-8, -194],
  [7, -205],
  [17, -216],
  [18, -228],
  [18, -240],
  [12, -254],
  [4, -267],
  [-7, -279],
  [-14, -292],
  [-12, -305],
  [-6, -318],
  [-10, -332],
  [-18, -345],
  [-15, -358],
  [-7, -371],
  [3, -383],
  [12, -396],
];

const trees = [
  { type: 'pine', position: [-9, 0, -9] },
  { type: 'Pine', folder: TREES_ROOT, position: [-22, 0, -24] },
  { type: 'Pine', folder: TREES_ROOT, position: [22, 0, 0] },
  { type: 'Pine', folder: TREES_ROOT, position: [40, 0, -10] },
  { type: 'Pine', folder: TREES_ROOT, position: [55, 0, 0] },
  { type: 'birch', position: [10, 0, -15] },
  { type: 'oak', position: [-10, 0, -29] },
  { type: 'apple-tree', position: [10, 0, -36] },
  { type: 'pine', position: [-10, 0, -48] },
  { type: 'oak', position: [14, 0, -55] },
  { type: 'Pine', folder: TREES_ROOT, position: [28, 0, -47] },
  { type: 'birch', position: [30, 0, -62] },
  { type: 'pine', position: [9, 0, -73] },
  { type: 'Pine', folder: TREES_ROOT, position: [-25, 0, -83] },
  { type: 'apple-tree', position: [30, 0, -87] },
  { type: 'oak', position: [39, 0, -121], scale: 1.9 },
  { type: 'Pine', folder: TREES_ROOT, position: [35, 0, -116] },
  { type: 'birch', position: [8, 0, -116], scale: 1.5 },
  { type: 'pine', position: [25, 0, -124] },
  { type: 'dead-tree', position: [-24, 0, -136] },
  { type: 'Pine', folder: TREES_ROOT, position: [34, 0, -146] },
  { type: 'apple-tree', position: [1, 0, -148] },
  { type: 'birch', position: [-30, 0, -158] },
  { type: 'pine', position: [-7, 0, -178] },
  { type: 'oak', position: [-29, 0, -185] },
  { type: 'Pine', folder: TREES_ROOT, position: [-34, 0, -198] },
  { type: 'apple-tree', position: [2, 0, -192] },
  { type: 'birch', position: [27, 0, -202] },
  { type: 'pine', position: [8, 0, -218] },
  { type: 'oak', position: [40, 0, -233] },
  { type: 'pine', position: [5, 0, -246] },
  { type: 'Pine', folder: TREES_ROOT, position: [-15, 0, -259] },
  { type: 'pine', position: [17, 0, -270] },
  { type: 'birch', position: [-25, 0, -277] },
  { type: 'Pine', folder: TREES_ROOT, position: [17, 0, -289] },
  { type: 'oak', position: [-29, 0, -298] },
  { type: 'Pine', folder: TREES_ROOT, position: [5, 0, -313] },
  { type: 'apple-tree', position: [-26, 0, -326] },
  { type: 'birch', position: [8, 0, -338] },
  { type: 'Pine', folder: TREES_ROOT, position: [-29, 0, -350] },
  { type: 'oak', position: [8, 0, -361] },
  { type: 'Pine', folder: TREES_ROOT, position: [27, 0, -380] },
  { type: 'dead-tree', position: [-23, 0, -390], scale: 1.5 },
];

const details = [
  { src: 'bush', position: [-5, 0, -8], scale: 1.1 },
  { src: 'flowers', position: [5, 0, -12], scale: 1.1 },
  { src: 'flowers', position: [4, 0, -11], scale: 1.1 },
  { src: 'flowers', position: [3, 0, -13], scale: 1.1 },
  { src: 'flowers', position: [2, 0, -14], scale: 1.1 },
  { src: 'flowers', position: [1, 0, -13], scale: 1.1 },
  { src: 'flowers', position: [-1, 0, -10], scale: 1.1 },
  { src: 'rocks', position: [-5, 0, -20], scale: 1.2 },
  { src: 'mushrooms', position: [-11, 0, -18] },
  { src: 'bush', position: [5, 0, -37], scale: 1.2 },
  { src: 'flowers', position: [-5, 0, -44], scale: 1.2 },
  // { src: 'stump', position: [-11, 0, -53] },
  { src: 'rocks', position: [7, 0, -57] },
  { src: 'bush', position: [9, 0, -70], scale: 1.1 },
  { src: 'mushrooms', position: [29, 0, -74] },
  { src: 'flowers', position: [11, 0, -82], scale: 1.2 },
  { src: 'log', position: [30, 0, -91], rotation: [0, -0.5, 0] },
  { src: 'bush', position: [29, 0, -114], scale: 1.1 },
  { src: 'rocks', position: [7, 0, -127] },
  { src: 'mushrooms', position: [-5, 0, -125] },
  // { src: 'stump', position: [-24, 0, -128] },
  { src: 'flowers', position: [-7, 0, -141], scale: 1.1 },
  { src: 'bush', position: [-28, 0, -147], scale: 1.2 },
  { src: 'log', position: [0, 0, -158], rotation: [0, 0.6, 0], scale: 1.2 },
  { src: 'rocks', position: [-8, 0, -179] },
  { src: 'mushrooms', position: [-28, 0, -198] },
  { src: 'flowers', position: [0, 0, -215], scale: 1.2 },
  { src: 'bush', position: [29, 0, -185], scale: 1.1 },
  { src: 'stump', position: [27, 0, -216] },
  { src: 'rocks', position: [7, 0, -244] },
];

const villageProps = [
  { src: 'well', position: [5, 0, -8], scale: 1.2 },
  { src: 'bench', position: [6, 0, -31], rotation: [0, -Math.PI / 2, 0], scale: 1.5 },
  { src: 'signpost', position: [2, 0, -4] },
  { src: 'fence', position: [-7, 0, -31], rotation: [0, Math.PI / 2, 0], scale: 1.2 },
  { src: 'fence', position: [-7, 0, -32], rotation: [0, Math.PI / 2, 0], scale: 1.2 },
  { src: 'fence', position: [-7, 0, -33], rotation: [0, Math.PI / 2, 0], scale: 1.2 },
  { src: 'fence', position: [-7, 0, -34], rotation: [0, Math.PI / 2, 0], scale: 1.2 },
  { src: 'fence', position: [-7, 0, -35], rotation: [0, Math.PI / 2, 0], scale: 1.2 },
  { src: 'fence', position: [-7, 0, -36], rotation: [0, Math.PI / 2, 0], scale: 1.2 },
  { src: 'fence', position: [-7, 0, -37], rotation: [0, Math.PI / 2, 0], scale: 1.2 },
  { src: 'fence', position: [-7, 0, -38], rotation: [0, Math.PI / 2, 0], scale: 1.2 },
  { src: 'beehive', position: [28, 0, -72] },
  { src: 'hay-bale', position: [29, 0, -81], rotation: [0, 0.3, 0] },
  { src: 'scarecrow', position: [-32, 0, -151] },
  { src: 'hay-bale', position: [-29, 0, -157] },
  { src: 'beehive', position: [-30, 0, -175] },
  { src: 'barrel', position: [13, 0, -104], scale: 1.2 },
  { src: 'barrel', position: [14, 0, -107], rotation: [0, 0.4, 0], scale: 1.2 },
  { src: 'bench', position: [-9, 0, -166], rotation: [0, 3 * Math.PI / 2, 0], scale: 1.5 },
  { src: 'signpost', position: [17, 0, -119], rotation: [0, Math.PI, 0] },
  { src: 'fence', position: [-25, 0, -161], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -162], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -163], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -164], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -165], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -166], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -167], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -168], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -169], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -170], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -171], rotation: [0, Math.PI / 2, 0] },
  { src: 'apple-tree', position: [30, 0, -226], scale: 1.1 },
  { src: 'bench', position: [25, 0, -228], rotation: [0, -Math.PI / 2, 0], scale: 1.5 },
  { src: 'signpost', position: [12, 0, -218] },
  { src: 'barrel', position: [12, 0, -238], scale: 1.2 },
  { src: 'barrel', position: [11, 0, -238], scale: 1.2 },
  // { src: 'Old Bridge', folder: TREES_ROOT, position: [3, 0.75, -136], rotation: [0, Math.PI / 4, 0] },
  { src: 'Pond', folder: TREES_ROOT, position: [25, -0.2, -160], scale: 0.05 },
  { src: 'Pine Trees', folder: TREES_ROOT, position: [42, 0, -64], scale: 10 },
  { src: 'Pine Trees', folder: TREES_ROOT, position: [-44, 0, -165], scale: 10 },
  { src: 'Pine Trees', folder: TREES_ROOT, position: [43, 0, -266], scale: 10 },
  { src: 'Pine Trees', folder: TREES_ROOT, position: [-42, 0, -355], scale: 10 },
  // { src: 'Mountainton', folder: TREES_ROOT, position: [-68, 11, -75], scale: 38 },
  { src: 'Mountainton', folder: TREES_ROOT, position: [80, 9, -155], scale: 38, rotation: [0, 2 * Math.PI / 2, 0] },
  { src: 'Mountainton', folder: TREES_ROOT, position: [-70, 10, -235], scale: 38, rotation: [0, 3 * Math.PI / 2, 0] },
  { src: 'Mountainton', folder: TREES_ROOT, position: [80, 9.8, -310], scale: 45, rotation: [0, 2 * Math.PI / 2, 0] },
  { src: 'Mountainton', folder: TREES_ROOT, position: [-80, 4.5, -395], scale: 38, rotation: [0, 3 * Math.PI / 2, 0] },
];

function createRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function distanceToTrail(x, z) {
  let closestDistance = Infinity;

  for (let index = 0; index < trailPoints.length - 1; index += 1) {
    const [startX, startZ] = trailPoints[index];
    const [endX, endZ] = trailPoints[index + 1];
    const segmentX = endX - startX;
    const segmentZ = endZ - startZ;
    const segmentLengthSquared = segmentX ** 2 + segmentZ ** 2;
    const progress = THREE.MathUtils.clamp(
      ((x - startX) * segmentX + (z - startZ) * segmentZ) / segmentLengthSquared,
      0,
      1,
    );
    closestDistance = Math.min(
      closestDistance,
      Math.hypot(x - (startX + progress * segmentX), z - (startZ + progress * segmentZ)),
    );
  }

  return closestDistance;
}

function createScatter({
  count,
  seed,
  minX = -78,
  maxX = 78,
  minZ = -410,
  maxZ = -4,
  minScale,
  maxScale,
  trailClearance,
  placeClearance,
}) {
  const random = createRandom(seed);
  const placements = [];
  let attempts = 0;

  while (placements.length < count && attempts < count * 16) {
    attempts += 1;
    const x = minX + random() * (maxX - minX);
    const z = minZ + random() * (maxZ - minZ);

    if (distanceToTrail(x, z) < trailClearance) continue;
    if (portfolioPlaces.some((place) => (
      Math.hypot(x - place.position[0], z - place.position[2]) < placeClearance
    ))) {
      continue;
    }

    placements.push({
      position: [x, 0, z],
      rotation: [0, random() * Math.PI * 2, 0],
      scale: minScale + random() * (maxScale - minScale),
    });
  }

  return placements;
}

function chunkForPosition([x, , z]) {
  const column = Math.max(0, Math.min(2, Math.floor((x + 90) / CHUNK_SIZE)));
  const row = Math.max(0, Math.min(6, Math.floor(-z / CHUNK_SIZE)));
  return `${column}-${row}`;
}

const environmentAssets = [
  {
    src: 'Grass Patch',
    folder: GRASS_ROOT,
    placements: createScatter({
      count: 10, seed: 1, minScale: 0.45, maxScale: 0.8, trailClearance: 3, placeClearance: 5,
    }),
  },
  {
    src: 'Grass',
    folder: GRASS_ROOT,
    placements: createScatter({
      count: 200, seed: 2, minScale: 0.8, maxScale: 1.35, trailClearance: 2.5, placeClearance: 4,
    }),
  },
  {
    src: 'Tuft of grass',
    folder: GRASS_ROOT,
    placements: createScatter({
      count: 20, seed: 3, minScale: 0.035, maxScale: 0.05, trailClearance: 5, placeClearance: 8,
    }),
  },
  {
    src: 'grass green',
    folder: GRASS_ROOT,
    placements: createScatter({
      count: 500, seed: 4, minScale: 2, maxScale: 3, trailClearance: 2, placeClearance: 3,
    }),
  },
  {
    src: 'grass yellowing',
    folder: GRASS_ROOT,
    placements: createScatter({
      count: 120, seed: 5, minScale: 1.8, maxScale: 2.7, trailClearance: 2, placeClearance: 3,
    }),
  },
  {
    src: 'Tree1',
    folder: TREES_ROOT,
    placements: createScatter({
      count: 10, seed: 11, minScale: 0.65, maxScale: 0.9, trailClearance: 15, placeClearance: 14,
    }),
  },
  {
    src: 'Tree2',
    folder: TREES_ROOT,
    placements: createScatter({
      count: 10, seed: 12, minScale: 0.7, maxScale: 1, trailClearance: 16, placeClearance: 15,
    }),
  },
  {
    src: 'Tree3',
    folder: TREES_ROOT,
    placements: createScatter({
      count: 25, seed: 13, minScale: 0.55, maxScale: 0.8, trailClearance: 18, placeClearance: 17,
    }),
  },
  {
    src: 'Rock',
    folder: ROCKS_ROOT,
    placements: createScatter({
      count: 1, seed: 21, minScale: 0.55, maxScale: 1.15, trailClearance: 4, placeClearance: 6,
    }),
  },
  {
    src: 'Rock2',
    folder: ROCKS_ROOT,
    placements: createScatter({
      count: 1, seed: 22, minScale: 0.45, maxScale: 0.9, trailClearance: 5, placeClearance: 7,
    }),
  },
  {
    src: 'Rock3glb',
    folder: ROCKS_ROOT,
    placements: createScatter({
      count: 1, seed: 23, minScale: 1.2, maxScale: 2.5, trailClearance: 4, placeClearance: 6,
    }),
  },
  {
    src: 'Mine',
    folder: ROCKS_ROOT,
    placements: [
      { position: [-78, 0, -118], rotation: [0, 0.8, 0], scale: 25 },
      { position: [80, 0, -206], rotation: [0, -0.7, 0], scale: 25 },

    ],
  },
  {
    src: 'Resource Gold',
    folder: ROCKS_ROOT,
    placements: [
      { position: [-49, 0, -86], rotation: [0, 1.2, 0], scale: 2.5 },
      { position: [57, 0, -203], rotation: [0, 0.3, 0], scale: 2.8 },
      { position: [-45, 0, -332], rotation: [0, -0.6, 0], scale: 2.4 },
    ],
  },
  {
    src: 'Trees & Rocks',
    folder: ROCKS_ROOT,
    placements: [
      { position: [-60, -1.2, -160], rotation: [0, 0.35, 0], scale: 0.5 },
      { position: [80, 0, -285], rotation: [0, -0.5, 0], scale: 0.28 },
    ],
  },
  {
    src: 'Valley Terrain',
    folder: TREES_ROOT,
    placements: [
      ...[-25, -325].map((z) => ({
        position: [-108, -1.5, z],
        rotation: [0, 1, 0],
        scale: 0.2,
      })),
      ...[-75, -375].map((z) => ({
        position: [108, -1.5, z],
        rotation: [0, -0.06, 0],
        scale: 0.2,
      })),
    ],
  },
].flatMap((asset) => asset.placements.map((placement) => ({
  ...asset,
  ...placement,
  chunk: chunkForPosition(placement.position),
})));

const environmentBatches = Array.from(
  environmentAssets.reduce((batches, placement) => {
    const key = `${placement.folder}/${placement.src}|${placement.chunk}`;
    if (!batches.has(key)) {
      batches.set(key, {
        src: placement.src,
        folder: placement.folder,
        chunk: placement.chunk,
        placements: [],
      });
    }
    batches.get(key).placements.push(placement);
    return batches;
  }, new Map()).values(),
);

const earlyTravelAssetMap = new Map();
function addEarlyTravelAsset({ src, folder = MODEL_ROOT, prepareInstances = false }) {
  const key = `${folder}/${src}`;
  const asset = earlyTravelAssetMap.get(key) ?? { src, folder, prepareInstances: false };
  asset.prepareInstances ||= prepareInstances;
  earlyTravelAssetMap.set(key, asset);
}

environmentBatches
  .filter((batch) => batch.placements.some(({ position }) => (
    Math.hypot(position[0], position[2]) <= EARLY_TRAVEL_WARMUP_DISTANCE
  )))
  .forEach((batch) => addEarlyTravelAsset({ ...batch, prepareInstances: true }));

trees
  .filter((tree) => Math.hypot(tree.position[0], tree.position[2]) <= EARLY_TRAVEL_WARMUP_DISTANCE)
  .forEach((tree) => addEarlyTravelAsset({ src: tree.type, folder: tree.folder }));

portfolioPlaces
  .filter((place) => Math.hypot(place.position[0], place.position[2]) <= EARLY_TRAVEL_WARMUP_DISTANCE)
  .forEach((place) => addEarlyTravelAsset({ src: place.model, folder: place.modelFolder }));

const earlyTravelAssets = Array.from(earlyTravelAssetMap.values());
const instancedGeometryCache = new WeakMap();

function getInstancedGeometries(scene) {
  const cachedGeometries = instancedGeometryCache.get(scene);
  if (cachedGeometries) return cachedGeometries;

  scene.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(scene);
  const center = bounds.getCenter(new THREE.Vector3());
  const inverseRoot = scene.matrixWorld.clone().invert();
  const normalize = new THREE.Matrix4().makeTranslation(-center.x, -bounds.min.y, -center.z);
  const materials = new Map();
  const geometries = [];

  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;

    const relativeTransform = normalize
      .clone()
      .multiply(inverseRoot)
      .multiply(object.matrixWorld);
    const geometry = object.geometry.clone().applyMatrix4(relativeTransform);

    if (Array.isArray(object.material)) {
      geometries.push({ geometry, material: object.material });
      return;
    }

    if (!materials.has(object.material)) materials.set(object.material, []);
    materials.get(object.material).push(geometry);
  });

  for (const [material, sourceGeometries] of materials) {
    const mergedGeometry = mergeGeometries(sourceGeometries);
    if (mergedGeometry) {
      sourceGeometries.forEach((geometry) => geometry.dispose());
    }
    geometries.push({
      geometry: mergedGeometry ?? sourceGeometries[0],
      material,
    });
  }

  instancedGeometryCache.set(scene, geometries);
  return geometries;
}

function WarmupModel({ src, folder, prepareInstances }) {
  const { scene } = useGLTF(`${folder}/${src}.glb`);
  useMemo(() => (
    prepareInstances ? getInstancedGeometries(scene) : null
  ), [prepareInstances, scene]);
  return null;
}

function Model({
  src,
  folder = MODEL_ROOT,
  position,
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = true,
  collider,
}) {
  const { scene } = useGLTF(`${folder}/${src}.glb`);
  const model = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    model.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = castShadow;
        object.receiveShadow = true;
      }
    });
  }, [castShadow, model]);

  if (!collider) {
    return <primitive object={model} position={position} rotation={rotation} scale={scale} />;
  }

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={position}
      rotation={rotation}
    >
      <CuboidCollider
        args={collider.halfExtents.map((halfExtent) => halfExtent * scale)}
        position={collider.center.map((coordinate) => coordinate * scale)}
      />
      <primitive object={model} scale={scale} />
    </RigidBody>
  );
}

function InstancedAsset({ src, folder, placements }) {
  const { scene } = useGLTF(`${folder}/${src}.glb`);
  const collider = solidInstanceColliders[src];
  const instances = useMemo(() => {
    return getInstancedGeometries(scene).map(({ geometry, material }) => {
      const mesh = new THREE.InstancedMesh(geometry, material, placements.length);
      const transform = new THREE.Matrix4();
      const position = new THREE.Vector3();
      const rotation = new THREE.Quaternion();
      const scale = new THREE.Vector3();

      placements.forEach((placement, index) => {
        position.set(...placement.position);
        rotation.setFromEuler(new THREE.Euler(...placement.rotation));
        scale.setScalar(placement.scale);
        transform.compose(position, rotation, scale);
        mesh.setMatrixAt(index, transform);
      });

      mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      return mesh;
    });
  }, [placements, scene]);

  useEffect(() => () => {
    instances.forEach((instance) => {
      instance.dispose();
    });
  }, [instances]);

  return (
    <group>
      {instances.map((instance, index) => (
        <primitive key={`${src}-${index}`} object={instance} />
      ))}
      {collider && placements.map((placement, index) => (
        <RigidBody
          key={`${src}-collider-${index}`}
          type="fixed"
          colliders={false}
          position={placement.position}
          rotation={placement.rotation}
        >
          <CuboidCollider
            args={collider.halfExtents.map((halfExtent) => halfExtent * placement.scale)}
            position={[0, collider.centerY * placement.scale, 0]}
          />
        </RigidBody>
      ))}
    </group>
  );
}

function Trail() {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      trailPoints.map(([x, z]) => new THREE.Vector3(x, 0.035, z)),
      false,
      'catmullrom',
      0.12,
    );
    const segments = 360;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let index = 0; index <= segments; index += 1) {
      const progress = index / segments;
      const point = curve.getPointAt(progress);
      const tangent = curve.getTangentAt(progress);
      const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      positions.push(
        point.x + side.x * 1.8,
        point.y,
        point.z + side.z * 1.8,
        point.x - side.x * 1.8,
        point.y,
        point.z - side.z * 1.8,
      );
      uvs.push(0, progress * 24, 1, progress * 24);

      if (index < segments) {
        const first = index * 2;
        indices.push(
          first,
          first + 2,
          first + 1,
          first + 2,
          first + 3,
          first + 1,
        );
      }
    }

    const trailGeometry = new THREE.BufferGeometry();
    trailGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3),
    );
    trailGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    trailGeometry.setIndex(indices);
    trailGeometry.computeVertexNormals();
    return trailGeometry;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color="#806044" roughness={1} />
    </mesh>
  );
}

function House({ place, castShadow }) {
  const [halfWidth, halfHeight, halfDepth] = place.collider;

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={place.position}
      rotation={[0, place.rotation, 0]}
    >
      <CuboidCollider
        args={[halfWidth, halfHeight, halfDepth]}
        position={[0, halfHeight, 0]}
      />
      <Model
        src={place.model}
        folder={place.modelFolder}
        position={place.modelOffset ?? [0, 0, 0]}
        scale={place.modelScale ?? 1}
        castShadow={castShadow}
      />
    </RigidBody>
  );
}

function Tree({ type, folder = MODEL_ROOT, position, scale = 1, castShadow = false }) {
  const heights = {
    pine: 7,
    oak: 4.5,
    birch: 7,
    'apple-tree': 5,
    'dead-tree': 7,
    Pine: 7,
  };
  const height = heights[type] ?? 5;

  return (
    <RigidBody type="fixed" colliders={false} position={position}>
      <CuboidCollider
        args={[0.35 * scale, (height * scale) / 2, 0.35 * scale]}
        position={[0, (height * scale) / 2, 0]}
      />
      <Model
        src={type}
        folder={folder}
        position={[0, 0, 0]}
        scale={scale}
        castShadow={castShadow}
      />
    </RigidBody>
  );
}

export default function MedievalVillage({ playerPosition }) {
  const visiblePlaces = useMemo(
    () => portfolioPlaces.filter((place) => (
      Math.hypot(
        playerPosition.x - place.position[0],
        playerPosition.z - place.position[2],
      ) <= HOUSE_RENDER_DISTANCE
    )),
    [playerPosition],
  );
  const visibleTrees = useMemo(
    () => trees
      .map((tree, index) => ({ tree, index }))
      .filter(({ tree }) => (
        Math.hypot(
          playerPosition.x - tree.position[0],
          playerPosition.z - tree.position[2],
        ) <= TREE_RENDER_DISTANCE
      )),
    [playerPosition],
  );
  const shadowTreeIndices = useMemo(
    () => new Set(
      trees
        .map((tree, index) => ({
          index,
          distance: Math.hypot(
            playerPosition.x - tree.position[0],
            playerPosition.z - tree.position[2],
          ),
          isLowPoly: !tree.folder,
        }))
        .filter(({ distance, isLowPoly }) => isLowPoly && distance <= 38)
        .sort((first, second) => first.distance - second.distance)
        .slice(0, 2)
        .map(({ index }) => index),
    ),
    [playerPosition],
  );
  const shadowHouseId = useMemo(() => {
    const nearestPlace = portfolioPlaces.reduce((nearest, place) => {
      const distance = Math.hypot(
        playerPosition.x - place.position[0],
        playerPosition.z - place.position[2],
      );
      return distance < nearest.distance ? { id: place.id, distance } : nearest;
    }, { id: null, distance: 70 });

    return nearestPlace.id;
  }, [playerPosition]);
  const shadowMountainIndex = useMemo(() => {
    const nearestMountain = villageProps
      .map((prop, index) => ({
        index,
        distance: Math.hypot(
          playerPosition.x - prop.position[0],
          playerPosition.z - prop.position[2],
        ),
      }))
      .filter(({ index }) => villageProps[index].src === 'Mountainton')
      .sort((first, second) => first.distance - second.distance)[0];

    return nearestMountain?.distance <= 120 ? nearestMountain.index : -1;
  }, [playerPosition]);
  const visibleEnvironment = useMemo(
    () => environmentBatches.filter((batch) => batch.placements.some((placement) => (
      Math.hypot(
        playerPosition.x - placement.position[0],
        playerPosition.z - placement.position[2],
      ) <= ENVIRONMENT_RENDER_DISTANCE
    ))),
    [playerPosition],
  );

  return (
    <group>
      <Trail />
      {earlyTravelAssets.map((asset) => (
        <Suspense key={`${asset.folder}/${asset.src}`} fallback={null}>
          <WarmupModel {...asset} />
        </Suspense>
      ))}
      {visiblePlaces.map((place) => (
        <Suspense key={place.id} fallback={null}>
          <House place={place} castShadow={place.id === shadowHouseId} />
        </Suspense>
      ))}

      {visibleTrees.map(({ tree, index }) => (
        <Tree
          key={`${tree.type}-${index}`}
          {...tree}
          castShadow={shadowTreeIndices.has(index)}
        />
      ))}

      {visibleEnvironment.map((batch) => (
        <Suspense key={`${batch.src}-${batch.chunk}`} fallback={null}>
          <InstancedAsset
            src={batch.src}
            folder={batch.folder}
            placements={batch.placements}
          />
        </Suspense>
      ))}

      {details.map((prop, index) => (
        <Model
          key={`detail-${index}`}
          src={prop.src}
          position={prop.position}
          rotation={prop.rotation}
          scale={prop.scale}
        />
      ))}

      {villageProps.map((prop, index) => (
        <Model
          key={`village-prop-${index}`}
          src={prop.src}
          folder={prop.folder}
          position={prop.position}
          rotation={prop.rotation}
          scale={prop.scale}
          castShadow={index === shadowMountainIndex}
          collider={solidVillagePropColliders[prop.src]}
        />
      ))}
    </group>
  );
}
