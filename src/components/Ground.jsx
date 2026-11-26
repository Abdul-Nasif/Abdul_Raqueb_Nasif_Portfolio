import { CuboidCollider, RigidBody } from '@react-three/rapier';

const WALL_HEIGHT = 8;
const WORLD_CENTER_Z = -200;
const WORLD_HALF_WIDTH = 92;
const WORLD_HALF_DEPTH = 225;

export default function Ground() {
  return (
    <>
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, WORLD_CENTER_Z]}
      >
        <planeGeometry args={[WORLD_HALF_WIDTH * 2, WORLD_HALF_DEPTH * 2]} />
        <meshStandardMaterial color="#748d50" roughness={1} />
      </mesh>

      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          args={[WORLD_HALF_WIDTH, 0.1, WORLD_HALF_DEPTH]}
          position={[0, -0.06, WORLD_CENTER_Z]}
        />
        <CuboidCollider
          args={[0.5, WALL_HEIGHT, WORLD_HALF_DEPTH]}
          position={[-WORLD_HALF_WIDTH, WALL_HEIGHT, WORLD_CENTER_Z]}
        />
        <CuboidCollider
          args={[0.5, WALL_HEIGHT, WORLD_HALF_DEPTH]}
          position={[WORLD_HALF_WIDTH, WALL_HEIGHT, WORLD_CENTER_Z]}
        />
        <CuboidCollider
          args={[WORLD_HALF_WIDTH, WALL_HEIGHT, 0.5]}
          position={[0, WALL_HEIGHT, WORLD_CENTER_Z - WORLD_HALF_DEPTH]}
        />
        <CuboidCollider
          args={[WORLD_HALF_WIDTH, WALL_HEIGHT, 0.5]}
          position={[0, WALL_HEIGHT, WORLD_CENTER_Z + WORLD_HALF_DEPTH]}
        />
      </RigidBody>
    </>
  );
}
