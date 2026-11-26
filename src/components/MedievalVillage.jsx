import { Suspense, useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { portfolioPlaces } from './portfolioPlaces';

const MODEL_ROOT = '/models/medieval';
const TREES_ROOT = '/models/trees';
const HOUSE_RENDER_DISTANCE = 160;
const TREE_RENDER_DISTANCE = 105;

portfolioPlaces.forEach(({ model, modelFolder }) => {
  useGLTF.preload(`${modelFolder}/${model}.glb`);
});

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
  { type: 'oak', position: [39, 0, -121] },
  { type: 'Pine', folder: TREES_ROOT, position: [35, 0, -116] },
  { type: 'birch', position: [8, 0, -116] },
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
  { type: 'oak', position: [30, 0, -233] },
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
  { type: 'dead-tree', position: [-23, 0, -390] },
];

const details = [
  { src: 'bush', position: [-5, 0, -8], scale: 1.1 },
  { src: 'flowers', position: [5, 0, -12], scale: 1.1 },
  { src: 'rocks', position: [-5, 0, -20], scale: 1.2 },
  { src: 'mushrooms', position: [-11, 0, -18] },
  { src: 'bush', position: [5, 0, -37], scale: 1.2 },
  { src: 'flowers', position: [-5, 0, -44], scale: 1.2 },
  { src: 'stump', position: [-11, 0, -53] },
  { src: 'rocks', position: [7, 0, -57] },
  { src: 'bush', position: [9, 0, -70], scale: 1.1 },
  { src: 'mushrooms', position: [29, 0, -74] },
  { src: 'flowers', position: [11, 0, -82], scale: 1.2 },
  { src: 'log', position: [30, 0, -91], rotation: [0, -0.5, 0] },
  { src: 'bush', position: [29, 0, -114], scale: 1.1 },
  { src: 'rocks', position: [7, 0, -127] },
  { src: 'mushrooms', position: [-5, 0, -125] },
  { src: 'stump', position: [-24, 0, -128] },
  { src: 'flowers', position: [-7, 0, -141], scale: 1.1 },
  { src: 'bush', position: [-28, 0, -147], scale: 1.2 },
  { src: 'log', position: [0, 0, -158], rotation: [0, 0.6, 0] },
  { src: 'rocks', position: [-8, 0, -179] },
  { src: 'mushrooms', position: [-28, 0, -198] },
  { src: 'flowers', position: [0, 0, -215], scale: 1.2 },
  { src: 'bush', position: [29, 0, -185], scale: 1.1 },
  { src: 'stump', position: [27, 0, -216] },
  { src: 'rocks', position: [7, 0, -244] },
];

const villageProps = [
  { src: 'well', position: [5, 0, -8], scale: 0.9 },
  { src: 'bench', position: [5, 0, -31], rotation: [0, -Math.PI / 2, 0] },
  { src: 'signpost', position: [2, 0, -4] },
  { src: 'fence', position: [-7, 0, -31], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-7, 0, -35], rotation: [0, Math.PI / 2, 0] },
  { src: 'beehive', position: [28, 0, -72] },
  { src: 'hay-bale', position: [29, 0, -81], rotation: [0, 0.3, 0] },
  { src: 'scarecrow', position: [-32, 0, -151] },
  { src: 'hay-bale', position: [-29, 0, -157] },
  { src: 'beehive', position: [-30, 0, -175] },
  { src: 'barrel', position: [13, 0, -104] },
  { src: 'barrel', position: [14, 0, -107], rotation: [0, 0.4, 0] },
  { src: 'bench', position: [-10, 0, -166], rotation: [0, Math.PI / 2, 0] },
  { src: 'signpost', position: [17, 0, -119], rotation: [0, Math.PI, 0] },
  { src: 'fence', position: [-25, 0, -161], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -165], rotation: [0, Math.PI / 2, 0] },
  { src: 'apple-tree', position: [30, 0, -226], scale: 1.1 },
  { src: 'bench', position: [25, 0, -228], rotation: [0, -Math.PI / 2, 0] },
  { src: 'signpost', position: [12, 0, -218] },
  { src: 'barrel', position: [12, 0, -238] },
  { src: 'Old Bridge', folder: TREES_ROOT, position: [3, 0.75, -136], rotation: [0, Math.PI / 4, 0] },
  { src: 'Pond', folder: TREES_ROOT, position: [25, -0.5, -160], scale: 0.09 },
  { src: 'Pine Trees', folder: TREES_ROOT, position: [42, 0, -64], scale: 10 },
  { src: 'Pine Trees', folder: TREES_ROOT, position: [-44, 0, -165], scale: 10 },
  { src: 'Pine Trees', folder: TREES_ROOT, position: [43, 0, -266], scale: 10 },
  { src: 'Pine Trees', folder: TREES_ROOT, position: [-42, 0, -355], scale: 10 },
  { src: 'Mountainton', folder: TREES_ROOT, position: [-68, 11, -75], scale: 38 },
  { src: 'Mountainton', folder: TREES_ROOT, position: [68, 11, -155], scale: 38 },
  { src: 'Mountainton', folder: TREES_ROOT, position: [-68, 11, -235], scale: 38 },
  { src: 'Mountainton', folder: TREES_ROOT, position: [68, 11, -315], scale: 38 },
  { src: 'Mountainton', folder: TREES_ROOT, position: [-68, 11, -395], scale: 38 },
];

function Model({
  src,
  folder = MODEL_ROOT,
  position,
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = false,
}) {
  const { scene } = useGLTF(`${folder}/${src}.glb`);
  const model = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    model.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = castShadow;
        object.receiveShadow = false;
      }
    });
  }, [castShadow, model]);

  return <primitive object={model} position={position} rotation={rotation} scale={scale} />;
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

function House({ place }) {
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
        castShadow
      />
    </RigidBody>
  );
}

function Tree({ type, folder = MODEL_ROOT, position }) {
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
        args={[0.35, height / 2, 0.35]}
        position={[0, height / 2, 0]}
      />
      <Model src={type} folder={folder} position={[0, 0, 0]} castShadow />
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
    () => trees.filter(({ position }) => (
      Math.hypot(playerPosition.x - position[0], playerPosition.z - position[2])
      <= TREE_RENDER_DISTANCE
    )),
    [playerPosition],
  );

  return (
    <group>
      <Trail />
      {visiblePlaces.map((place) => (
        <Suspense key={place.id} fallback={null}>
          <House place={place} />
        </Suspense>
      ))}

      {visibleTrees.map((tree, index) => (
        <Tree key={`${tree.type}-${index}`} {...tree} />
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
        />
      ))}
    </group>
  );
}
