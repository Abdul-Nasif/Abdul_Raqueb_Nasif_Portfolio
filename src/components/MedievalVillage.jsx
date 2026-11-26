import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { portfolioPlaces } from './portfolioPlaces';

const MODEL_ROOT = '/models/medieval';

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
];

const trees = [
  { type: 'pine', position: [-9, 0, -9] },
  { type: 'birch', position: [10, 0, -15] },
  { type: 'oak', position: [-10, 0, -29] },
  { type: 'apple-tree', position: [10, 0, -36] },
  { type: 'pine', position: [-10, 0, -48] },
  { type: 'oak', position: [14, 0, -55] },
  { type: 'birch', position: [30, 0, -62] },
  { type: 'pine', position: [9, 0, -73] },
  { type: 'apple-tree', position: [30, 0, -87] },
  { type: 'oak', position: [29, 0, -105] },
  { type: 'birch', position: [8, 0, -116] },
  { type: 'pine', position: [25, 0, -124] },
  { type: 'dead-tree', position: [-24, 0, -136] },
  { type: 'apple-tree', position: [1, 0, -148] },
  { type: 'birch', position: [-30, 0, -158] },
  { type: 'pine', position: [-7, 0, -178] },
  { type: 'oak', position: [-29, 0, -185] },
  { type: 'apple-tree', position: [2, 0, -192] },
  { type: 'birch', position: [27, 0, -202] },
  { type: 'pine', position: [8, 0, -218] },
  { type: 'oak', position: [30, 0, -233] },
  { type: 'pine', position: [5, 0, -246] },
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
  { src: 'bridge-plank', position: [-5, 0, -136], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -161], rotation: [0, Math.PI / 2, 0] },
  { src: 'fence', position: [-25, 0, -165], rotation: [0, Math.PI / 2, 0] },
  { src: 'apple-tree', position: [30, 0, -226], scale: 1.1 },
  { src: 'bench', position: [25, 0, -228], rotation: [0, -Math.PI / 2, 0] },
  { src: 'signpost', position: [12, 0, -218] },
  { src: 'barrel', position: [12, 0, -238] },
];

function Model({
  src,
  position,
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = false,
}) {
  const { scene } = useGLTF(`${MODEL_ROOT}/${src}.glb`);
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

function ProceduralHouse({ style }) {
  const palette = useMemo(() => {
    const colors = {
      workshop: {
        walls: '#a66f45',
        roof: '#54392e',
        stone: '#797363',
        door: '#493021',
      },
      tower: {
        walls: '#8b7660',
        roof: '#53664e',
        stone: '#615d54',
        door: '#392b21',
      },
      guildhall: {
        walls: '#d2bd8e',
        roof: '#74463d',
        stone: '#807769',
        door: '#493021',
      },
    }[style];

    return {
      walls: new THREE.MeshStandardMaterial({ color: colors.walls, roughness: 0.95 }),
      roof: new THREE.MeshStandardMaterial({ color: colors.roof, roughness: 1 }),
      stone: new THREE.MeshStandardMaterial({ color: colors.stone, roughness: 1 }),
      door: new THREE.MeshStandardMaterial({ color: colors.door, roughness: 1 }),
      wood: new THREE.MeshStandardMaterial({ color: '#49372a', roughness: 1 }),
      glass: new THREE.MeshStandardMaterial({
        color: '#e8b864',
        emissive: '#6f4a1f',
        emissiveIntensity: 0.25,
      }),
    };
  }, [style]);

  useEffect(
    () => () => Object.values(palette).forEach((material) => material.dispose()),
    [palette],
  );

  if (style === 'tower') {
    return (
      <group>
        <mesh position={[0, 3, 0]} castShadow material={palette.walls}>
          <cylinderGeometry args={[3.3, 3.8, 6, 8]} />
        </mesh>
        <mesh position={[0, 7.1, 0]} castShadow material={palette.roof}>
          <coneGeometry args={[4.2, 3, 8]} />
        </mesh>
        <mesh position={[0, 1.25, 3.45]} material={palette.door}>
          <boxGeometry args={[1.3, 2.5, 0.16]} />
        </mesh>
        <mesh position={[-1.35, 4, 3.05]} material={palette.glass}>
          <boxGeometry args={[0.65, 0.9, 0.18]} />
        </mesh>
        <mesh position={[1.35, 4, 3.05]} material={palette.glass}>
          <boxGeometry args={[0.65, 0.9, 0.18]} />
        </mesh>
        <mesh position={[0, 0.35, 0]} material={palette.stone}>
          <cylinderGeometry args={[3.85, 3.85, 0.7, 8]} />
        </mesh>
      </group>
    );
  }

  const guildhall = style === 'guildhall';
  const width = guildhall ? 9 : 7.5;
  const depth = guildhall ? 7 : 6;
  const wallHeight = guildhall ? 4.7 : 4;

  return (
    <group>
      <mesh position={[0, 0.35, 0]} castShadow material={palette.stone}>
        <boxGeometry args={[width + 0.5, 0.7, depth + 0.5]} />
      </mesh>
      <mesh position={[0, wallHeight / 2 + 0.6, 0]} castShadow material={palette.walls}>
        <boxGeometry args={[width, wallHeight, depth]} />
      </mesh>
      <mesh
        position={[-width * 0.24, wallHeight + 1.15, 0]}
        rotation={[0, 0, 0.52]}
        castShadow
        material={palette.roof}
      >
        <boxGeometry args={[width * 0.62, 0.3, depth + 0.5]} />
      </mesh>
      <mesh
        position={[width * 0.24, wallHeight + 1.15, 0]}
        rotation={[0, 0, -0.52]}
        castShadow
        material={palette.roof}
      >
        <boxGeometry args={[width * 0.62, 0.3, depth + 0.5]} />
      </mesh>
      <mesh position={[0, 1.85, depth / 2 + 0.08]} material={palette.door}>
        <boxGeometry args={[1.35, 2.5, 0.18]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={`window-${side}`}
          position={[side * width * 0.28, 2.75, depth / 2 + 0.1]}
          material={palette.glass}
        >
          <boxGeometry args={[0.85, 0.9, 0.16]} />
        </mesh>
      ))}
      <mesh position={[width * 0.3, wallHeight + 2.3, -depth * 0.2]} material={palette.stone}>
        <boxGeometry args={[0.8, 2.7, 0.9]} />
      </mesh>
      <mesh position={[0, 0.6, depth / 2 + 0.15]} material={palette.wood}>
        <boxGeometry args={[width * 0.88, 0.16, 0.18]} />
      </mesh>
      {guildhall && (
        <mesh position={[0, wallHeight + 0.15, 0]} castShadow material={palette.walls}>
          <boxGeometry args={[width * 0.54, 1.7, depth * 0.48]} />
        </mesh>
      )}
    </group>
  );
}

function House({ place }) {
  const isCottage = place.model === 'cottage';
  const halfWidth = isCottage ? 3.4 : place.model === 'guildhall' ? 5 : 4;
  const halfDepth = isCottage ? 3.5 : place.model === 'tower' ? 3.8 : 3.8;
  const halfHeight = isCottage ? 3.65 : place.model === 'tower' ? 5 : 3.5;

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
      {isCottage ? (
        <Model
          src="cottage"
          position={[-3, 0, 3]}
          castShadow
        />
      ) : (
        <ProceduralHouse style={place.model} />
      )}
    </RigidBody>
  );
}

function Tree({ type, position }) {
  const heights = {
    pine: 7,
    oak: 4.5,
    birch: 7,
    'apple-tree': 5,
    'dead-tree': 7,
  };
  const height = heights[type] ?? 5;

  return (
    <RigidBody type="fixed" colliders={false} position={position}>
      <CuboidCollider
        args={[0.35, height / 2, 0.35]}
        position={[0, height / 2, 0]}
      />
      <Model src={type} position={[0, 0, 0]} castShadow />
    </RigidBody>
  );
}

export default function MedievalVillage({ playerPosition }) {
  const visiblePlace = useMemo(
    () => portfolioPlaces.reduce((closest, place) => {
      const distance = Math.hypot(
        playerPosition.x - place.position[0],
        playerPosition.z - place.position[2],
      );
      if (!closest || distance < closest.distance) return { place, distance };
      return closest;
    }, null)?.place,
    [playerPosition],
  );
  return (
    <group>
      <Trail />
      {visiblePlace && <House key={visiblePlace.id} place={visiblePlace} />}

      {trees.map((tree, index) => (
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
          position={prop.position}
          rotation={prop.rotation}
          scale={prop.scale}
        />
      ))}
    </group>
  );
}
