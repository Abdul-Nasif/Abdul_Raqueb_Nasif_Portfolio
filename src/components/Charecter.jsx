import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import { CapsuleCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getNearbyPlace } from './portfolioPlaces';

const MOVE_SPEED = 5;
const SPRINT_MULTIPLIER = 1.8;
const JUMP_SPEED = 5.8;
const CAMERA_DISTANCE = 11;
const CAMERA_LOOK_AHEAD = 3.5;
const MOVE_ACCELERATION = 22;
const MOVE_BRAKING = 28;
const CAMERA_RESPONSE = 8;

export default function Character({
  onNearbyPlaceChange,
  onVisitPlace,
  onPlayerPositionChange,
  inputRef,
  cameraOrbitRef,
  paused = false,
}) {
  const { scene, animations } = useGLTF('/models/Rogue.glb');
  const body = useRef(null);
  const visual = useRef(null);
  const activeAction = useRef(null);
  const nearbyPlaceId = useRef(null);
  const previousInteract = useRef(false);
  const previousJump = useRef(false);
  const lastReportedPosition = useRef(new THREE.Vector3(0, 0, 0));
  const { actions } = useAnimations(animations, visual);
  const shadowTexture = useMemo(() => {
    const size = 64;
    const data = new Uint8Array(size * size * 4);

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const distance = Math.hypot((x - 31.5) / 31.5, (y - 31.5) / 31.5);
        const alpha = Math.round(150 * Math.max(0, 1 - distance) ** 2);
        const offset = (y * size + x) * 4;
        data[offset] = 255;
        data[offset + 1] = 255;
        data[offset + 2] = 255;
        data[offset + 3] = alpha;
      }
    }

    const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    return texture;
  }, []);

  useEffect(() => () => shadowTexture.dispose(), [shadowTexture]);

  useFrame((state, delta) => {
    if (!body.current) return;

    const frameDelta = Math.min(delta, 0.05);
    const {
      forward = false,
      backward = false,
      left = false,
      right = false,
      sprint = false,
      jump = false,
      interact = false,
    } = inputRef.current;
    const position = body.current.translation();
    const nearbyPlace = getNearbyPlace(position);
    const nextPlaceId = nearbyPlace?.id ?? null;
    const jumpPressed = jump && !previousJump.current;

    previousJump.current = jump;

    if (lastReportedPosition.current.distanceToSquared(position) > 2.25) {
      lastReportedPosition.current.set(position.x, position.y, position.z);
      onPlayerPositionChange({ x: position.x, y: position.y, z: position.z });
    }

    if (nearbyPlaceId.current !== nextPlaceId) {
      nearbyPlaceId.current = nextPlaceId;
      onNearbyPlaceChange(nearbyPlace);
    }

    if (interact && !previousInteract.current) {
      onVisitPlace(nearbyPlace);
    }
    previousInteract.current = interact;

    if (jumpPressed && !paused) {
      const velocity = body.current.linvel();
      if (position.y <= 0.86 && Math.abs(velocity.y) < 0.15) {
        body.current.setLinvel(
          { x: velocity.x, y: JUMP_SPEED, z: velocity.z },
          true,
        );
      }
    }

    if (paused) {
      if (actions.Idle && activeAction.current !== actions.Idle) {
        activeAction.current?.fadeOut(0.2);
        actions.Idle.reset().fadeIn(0.2).play();
        activeAction.current = actions.Idle;
      }

      const velocity = body.current.linvel();
      body.current.setLinvel(
        {
          x: THREE.MathUtils.damp(velocity.x, 0, MOVE_BRAKING, frameDelta),
          y: velocity.y,
          z: THREE.MathUtils.damp(velocity.z, 0, MOVE_BRAKING, frameDelta),
        },
        true,
      );
    } else {
      const direction = new THREE.Vector3(
        Number(right) - Number(left),
        0,
        Number(backward) - Number(forward),
      );

      const isMoving = direction.lengthSq() > 0;
      const nextAction = isMoving
        ? actions.Running_A ?? actions.Walking_A
        : actions.Idle;

      if (nextAction && activeAction.current !== nextAction) {
        activeAction.current?.fadeOut(0.2);
        nextAction.reset().fadeIn(0.2).play();
        activeAction.current = nextAction;
      }

      if (isMoving) {
        direction.normalize();
        const yaw = cameraOrbitRef.current.yaw;
        const localX = direction.x;
        const localZ = direction.z;
        direction.set(
          localX * Math.cos(yaw) + localZ * Math.sin(yaw),
          0,
          -localX * Math.sin(yaw) + localZ * Math.cos(yaw),
        );
      }

      const velocity = body.current.linvel();
      const speed = MOVE_SPEED * (sprint ? SPRINT_MULTIPLIER : 1);
      const targetX = isMoving ? direction.x * speed : 0;
      const targetZ = isMoving ? direction.z * speed : 0;
      const response = isMoving ? MOVE_ACCELERATION : MOVE_BRAKING;
      body.current.setLinvel(
        {
          x: THREE.MathUtils.damp(velocity.x, targetX, response, frameDelta),
          y: velocity.y,
          z: THREE.MathUtils.damp(velocity.z, targetZ, response, frameDelta),
        },
        true,
      );
      body.current.wakeUp();

      if (isMoving && visual.current) {
        const targetRotation = Math.atan2(direction.x, direction.z);
        visual.current.rotation.y = THREE.MathUtils.damp(
          visual.current.rotation.y,
          targetRotation,
          14,
          frameDelta,
        );
      }
    }

    const target = new THREE.Vector3(
      position.x,
      position.y + 0.7,
      position.z,
    );
    const { yaw, pitch } = cameraOrbitRef.current;
    const cameraOffset = new THREE.Vector3(
      Math.sin(yaw) * CAMERA_DISTANCE,
      Math.tan(pitch) * CAMERA_DISTANCE,
      Math.cos(yaw) * CAMERA_DISTANCE,
    );
    state.camera.position.lerp(
      target.clone().add(cameraOffset),
      1 - Math.exp(-CAMERA_RESPONSE * frameDelta),
    );
    state.camera.lookAt(
      target.clone().add(
        new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw))
          .multiplyScalar(CAMERA_LOOK_AHEAD),
      ),
    );
  });

  return (
    <RigidBody
      ref={body}
      type="dynamic"
      position={[0, 0.8, 0]}
      colliders={false}
      canSleep={false}
      enabledRotations={[false, false, false]}
      linearDamping={0}
      mass={1}
    >
      <CapsuleCollider args={[0.48, 0.28]} />
      <mesh
        position={[0, -0.75, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1}
      >
        <planeGeometry args={[1.35, 0.95]} />
        <meshBasicMaterial
          map={shadowTexture}
          color="#21190f"
          transparent
          opacity={0.75}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <group ref={visual} position={[0, -0.8, 0]}>
        <primitive object={scene} scale={0.8} />
      </group>
    </RigidBody>
  );
}

useGLTF.preload('/models/Rogue.glb');
