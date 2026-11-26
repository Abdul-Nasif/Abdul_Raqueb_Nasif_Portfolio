import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import { CapsuleCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getNearbyPlace } from './portfolioPlaces';

const MOVE_SPEED = 5;
const CAMERA_DISTANCE = 11;
const CAMERA_HEIGHT = 5.4;
const MOVE_ACCELERATION = 22;
const MOVE_BRAKING = 28;
const CAMERA_RESPONSE = 8;

export default function Character({
  onNearbyPlaceChange,
  onVisitPlace,
  onPlayerPositionChange,
  inputRef,
  paused = false,
}) {
  const { scene, animations } = useGLTF('/models/Rogue.glb');
  const body = useRef(null);
  const visual = useRef(null);
  const activeAction = useRef(null);
  const nearbyPlaceId = useRef(null);
  const previousInteract = useRef(false);
  const lastReportedPosition = useRef(new THREE.Vector3(0, 0, 0));
  const lastMoveDirection = useRef(new THREE.Vector3(0, 0, -1));
  const cameraDirection = useRef(new THREE.Vector3(0, 0, -1));
  const { actions } = useAnimations(animations, visual);

  useEffect(() => {
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
      }
    });
  }, [scene]);

  useFrame((state, delta) => {
    if (!body.current) return;

    const frameDelta = Math.min(delta, 0.05);
    const {
      forward = false,
      backward = false,
      left = false,
      right = false,
      interact = false,
    } = inputRef.current;
    const position = body.current.translation();
    const nearbyPlace = getNearbyPlace(position);
    const nextPlaceId = nearbyPlace?.id ?? null;

    if (lastReportedPosition.current.distanceToSquared(position) > 64) {
      lastReportedPosition.current.set(position.x, position.y, position.z);
      onPlayerPositionChange({ x: position.x, y: position.y, z: position.z });
    }

    if (nearbyPlaceId.current !== nextPlaceId) {
      nearbyPlaceId.current = nextPlaceId;
      onNearbyPlaceChange(nearbyPlace);
    }

    if (interact && !previousInteract.current && nearbyPlace && !paused) {
      onVisitPlace(nearbyPlace);
    }
    previousInteract.current = interact;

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
        lastMoveDirection.current.copy(direction);
      }

      const velocity = body.current.linvel();
      const targetX = isMoving ? direction.x * MOVE_SPEED : 0;
      const targetZ = isMoving ? direction.z * MOVE_SPEED : 0;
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

    cameraDirection.current.lerp(
      lastMoveDirection.current,
      1 - Math.exp(-5 * frameDelta),
    ).normalize();

    const target = new THREE.Vector3(
      position.x,
      position.y + 0.7,
      position.z,
    );
    const cameraOffset = cameraDirection.current
      .clone()
      .multiplyScalar(-CAMERA_DISTANCE);
    cameraOffset.y = CAMERA_HEIGHT;
    state.camera.position.lerp(
      target.clone().add(cameraOffset),
      1 - Math.exp(-CAMERA_RESPONSE * frameDelta),
    );
    state.camera.lookAt(
      target.clone().addScaledVector(cameraDirection.current, 1.4),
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
      <group ref={visual} position={[0, -0.8, 0]}>
        <primitive object={scene} scale={0.8} />
      </group>
    </RigidBody>
  );
}

useGLTF.preload('/models/Rogue.glb');
