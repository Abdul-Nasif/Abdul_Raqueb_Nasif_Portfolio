
import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Cloud, Clouds, Sky, useProgress } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import Ground from './components/Ground';
import Character from './components/Charecter';
import MedievalVillage from './components/MedievalVillage';
import './App.css';

const keyControls = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'backward',
  ArrowDown: 'backward',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
  Space: 'jump',
  KeyE: 'interact',
  Enter: 'interact',
};

const movementButtons = [
  { direction: 'forward', label: 'Move forward', glyph: '↑', row: 1, column: 2 },
  { direction: 'left', label: 'Move left', glyph: '←', row: 2, column: 1 },
  { direction: 'right', label: 'Move right', glyph: '→', row: 2, column: 3 },
  { direction: 'backward', label: 'Move backward', glyph: '↓', row: 3, column: 2 },
];

const SHADOW_GRID_SIZE = 8;

const portfolioSections = [
  {
    id: 'about',
    heading: 'About me',
    description: "Hello, I'm Abdul Raqueb Nasif! I'm an engineering student, developer, and technology enthusiast passionate about building things that make a difference.My interests lie at the intersection of Artificial Intelligence, Machine Learning, and Software Development. I enjoy turning ideas into practical solutions, experimenting with emerging technologies, and exploring how technology can solve real-world problems.From developing intelligent applications to building interactive web experiences, I'm always curious to learn, create, and push beyond what I already know.I believe every great idea deserves to be built.",
    highlights: [
      'Artificial Intelligence & Machine Learning',
      'Exploring intelligent systems, developing machine learning models, and experimenting with AI-powered applications to solve real-world problems.',
      'Software & Web Development',

      'Building functional, interactive, and user-focused applications. I enjoy working across the development process, from designing interfaces to implementing application logic.',
      'Exploration & Innovation',

      'Experimenting with emerging technologies, exploring new ideas, and continuously finding ways to improve how things are built.',
      'Add a short personal note that helps visitors remember you.',
      'Leadership & Collaboration',

      'As the President of my college\'s AI Club, I enjoy creating learning opportunities, collaborating with students, sharing knowledge, and encouraging others to explore technology.'
    ],
  },
  {
    id: 'projects',
    heading: 'Projects',
    description: 'Show visitors the projects that best represent your skills and interests.',
    highlights: [
      'Project name, a one-line summary, and your contribution.',
      'Tools used, key decisions, and a challenge you solved.',
      'Add a live demo or source-code link for each project.',
    ],
  },
  {
    id: 'skills',
    heading: 'Skills',
    description: 'Group your technical strengths so visitors can quickly understand your toolkit.',
    highlights: [
      'Languages and frameworks you use with confidence.',
      'Tools, workflows, and platforms you have worked with.',
      'Add a short example of how you apply these skills.',
    ],
  },
  {
    id: 'experience',
    heading: 'Experience',
    description: 'Outline the roles, collaborations, and practical experience behind your work.',
    highlights: [
      'Role, organization, and dates for each position.',
      'Your responsibilities and the impact of your contribution.',
      'Include internships, freelance work, or team projects.',
    ],
  },
  {
    id: 'education',
    heading: 'Education',
    description: 'Share the learning experiences and credentials that shaped your journey.',
    highlights: [
      'Program or qualification, institution, and completion date.',
      'Relevant coursework, certifications, or awards.',
      'Mention what you are currently learning, if applicable.',
    ],
  },
  {
    id: 'contact',
    heading: 'Contact',
    description: 'Make it easy for visitors to reach you about work, collaboration, or opportunities.',
    highlights: [
      'Add a professional email address.',
      'Link your professional profile and code portfolio.',
      'Tell visitors what kinds of conversations you welcome.',
    ],
  },
];

const cloudField = Array.from({ length: 32 }, (_, index) => {
  let seed = index + 29;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const progress = index / 31;

  return {
    position: [
      random() * 190 - 95,
      20 + random() * 18,
      15 - progress * 440 + random() * 28 - 14,
    ],
    color: random() > 0.68 ? '#fff5e5' : '#f1f5ff',
    opacity: 0.24 + random() * 0.18,
    speed: 0.035 + random() * 0.055,
    bounds: [32 + random() * 20, 7 + random() * 6, 10 + random() * 8],
    segments: 3 + Math.floor(random() * 2),
  };
});

function StartupScreen({ ready, progress, errors, onStart }) {
  const progressValue = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div className="startup-screen">
      <section
        className="startup-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="startup-title"
      >
        {/* <span className="startup-eyebrow">THE DEVELOPER&apos;S VILLAGE</span> */}
        {ready ? (
          <>
            <h1 id="startup-title">Before you set out</h1>
            <p className="startup-intro">
              Wander the village, find its landmarks, and open each house to explore the archive.
            </p>
            <div className="instruction-grid">
              <div><kbd>W A S D</kbd><span>Move around (arrow keys work too)</span></div>
              <div><kbd>Shift</kbd><span>Hold while moving to sprint</span></div>
              <div><kbd>Space</kbd><span>Jump while on the ground</span></div>
              <div><kbd>E</kbd><span>Visit a nearby building</span></div>
              <div><kbd>Click + drag</kbd><span>Look around with your mouse</span></div>
              <div><kbd>Touch</kbd><span>Drag to look; use the on-screen controls to move</span></div>
            </div>
            {errors.length > 0 && (
              <p className="startup-error" role="alert">
                Some scenery could not be loaded: {errors[0]}
              </p>
            )}
            <button className="startup-button" type="button" onClick={onStart}>
              Enter the village
            </button>
          </>
        ) : (
          <>
            <h1 id="startup-title">Preparing your journey</h1>
            <p className="startup-intro">Loading the village and its surroundings…</p>
            <div
              className="loading-track"
              role="progressbar"
              aria-label="Loading village"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressValue}
            >
              <span style={{ width: `${progressValue}%` }} />
            </div>
            <span className="loading-value">{progressValue}%</span>
            {errors.length > 0 && (
              <p className="startup-error" role="alert">
                Loading issue: {errors[0]}
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function VillageSunlight({ playerPosition }) {
  const lightRef = useRef(null);
  const shadowCenter = useRef({ x: Number.NaN, z: Number.NaN });

  useFrame(() => {
    const light = lightRef.current;
    if (!light) return;

    light.shadow.autoUpdate = false;
    const x = Math.round(playerPosition.x / SHADOW_GRID_SIZE) * SHADOW_GRID_SIZE;
    const z = Math.round(playerPosition.z / SHADOW_GRID_SIZE) * SHADOW_GRID_SIZE;

    if (shadowCenter.current.x === x && shadowCenter.current.z === z) return;

    // Refresh static-scene shadows only when the snapped area follows the player.
    light.position.set(x + 38, 50, z + 4);
    light.target.position.set(x, 0, z);
    light.target.updateMatrixWorld();
    light.shadow.needsUpdate = true;
    shadowCenter.current = { x, z };
  });

  return (
    <directionalLight
      ref={lightRef}
      position={[40, 28, 25]}
      intensity={2}
      castShadow
      shadow-mapSize={[512, 512]}
      shadow-camera-left={-82}
      shadow-camera-right={82}
      shadow-camera-top={82}
      shadow-camera-bottom={-82}
      shadow-camera-far={170}
      shadow-radius={2}
    />
  );
}

function Scene({
  paused,
  onNearbyPlaceChange,
  onVisitPlace,
  onPlayerPositionChange,
  playerPosition,
  inputRef,
  cameraOrbitRef,
}) {
  return (
    <>
      <fog attach="fog" args={['#c8ddeb', 55, 145]} />
      <Sky
        distance={450000}
        sunPosition={[40, 28, 25]}
        turbidity={7}
        rayleigh={1.8}
        mieCoefficient={0.004}
        mieDirectionalG={0.8}
      />
      <Clouds limit={160}>
        {cloudField.map((cloud, index) => (
          <Cloud key={index} {...cloud} />
        ))}
      </Clouds>
      <hemisphereLight args={['#e9f4ff', '#56683c', 1.8]} />
      <ambientLight intensity={0.45} />
      <VillageSunlight playerPosition={playerPosition} />

      <Physics gravity={[0, -9.81, 0]}>
        <Ground />
        <Suspense fallback={null}>
          <MedievalVillage playerPosition={playerPosition} />
          <Character
            paused={paused}
            inputRef={inputRef}
            onNearbyPlaceChange={onNearbyPlaceChange}
            onVisitPlace={onVisitPlace}
            onPlayerPositionChange={onPlayerPositionChange}
            cameraOrbitRef={cameraOrbitRef}
          />
        </Suspense>
      </Physics>
    </>
  );
}

function adjustCameraOrbit(cameraOrbit, deltaX, deltaY, sensitivity) {
  cameraOrbit.yaw -= deltaX * sensitivity;
  cameraOrbit.pitch = Math.max(
    0.12,
    Math.min(1.05, cameraOrbit.pitch + deltaY * sensitivity),
  );
}

export default function App() {
  const { active: loadingActive, progress, total, errors } = useProgress();
  const [nearbyPlace, setNearbyPlace] = useState(null);
  const [activeSection, setActiveSection] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [cameraLocked, setCameraLocked] = useState(false);
  const [cameraMouseActive, setCameraMouseActive] = useState(false);
  const [cameraLockFailed, setCameraLockFailed] = useState(false);
  const [playerPosition, setPlayerPosition] = useState({ x: 0, y: 0.8, z: 0 });
  const [touchInput, setTouchInput] = useState({});
  const inputRef = useRef({});
  const cameraOrbitRef = useRef({ yaw: 0, pitch: Math.atan(5.4 / 11) });
  const cameraDragRef = useRef(null);
  const cameraCanvasRef = useRef(null);
  const cameraLockedRef = useRef(false);
  const cameraMouseActiveRef = useRef(false);

  useEffect(() => {
    if (!initialLoadComplete && total > 0 && !loadingActive && progress >= 100) {
      const completionTimer = window.setTimeout(
        () => setInitialLoadComplete(true),
        600,
      );
      return () => window.clearTimeout(completionTimer);
    }

    return undefined;
  }, [initialLoadComplete, loadingActive, progress, total]);

  useEffect(() => {
    function updateKeyboardInput(event, pressed) {
      if (!gameStarted) return;
      const control = keyControls[event.code];
      if (!control || event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target;
      if (
        target instanceof HTMLElement
        && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      ) {
        return;
      }

      event.preventDefault();
      inputRef.current[control] = pressed;
    }

    function releaseControls() {
      inputRef.current = {};
      cameraDragRef.current = null;
      setTouchInput({});
    }

    function handleKeyDown(event) {
      updateKeyboardInput(event, true);
    }

    function handleKeyUp(event) {
      updateKeyboardInput(event, false);
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', releaseControls);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', releaseControls);
    };
  }, [gameStarted]);

  useEffect(() => {
    function handlePointerLockChange() {
      const locked = Boolean(cameraCanvasRef.current)
        && document.pointerLockElement === cameraCanvasRef.current;
      const wasLocked = cameraLockedRef.current;
      cameraLockedRef.current = locked;
      setCameraLocked(locked);
      if (locked) {
        cameraMouseActiveRef.current = true;
        setCameraMouseActive(true);
        setCameraLockFailed(false);
      } else if (wasLocked) {
        cameraMouseActiveRef.current = false;
        setCameraMouseActive(false);
      }
    }

    function handlePointerLockError() {
      setCameraLockFailed(true);
    }

    function handleMouseMove(event) {
      const locked = document.pointerLockElement === cameraCanvasRef.current;
      const hoveringCanvas = cameraMouseActiveRef.current
        && event.target === cameraCanvasRef.current;
      if (!locked && !hoveringCanvas) return;
      adjustCameraOrbit(cameraOrbitRef.current, event.movementX, event.movementY, 0.0028);
    }

    document.addEventListener('pointerlockchange', handlePointerLockChange);
    document.addEventListener('pointerlockerror', handlePointerLockError);
    document.addEventListener('mousemove', handleMouseMove);
    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      document.removeEventListener('pointerlockerror', handlePointerLockError);
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  function openPlace(place) {
    const section = portfolioSections.find((item) => item.id === place.id);
    if (section) setActiveSection(section);
  }

  function togglePlace(place) {
    if (activeSection) {
      setActiveSection(null);
    } else if (place) {
      openPlace(place);
    }
  }

  function setTouchDirection(direction, pressed) {
    inputRef.current[direction] = pressed;
    setTouchInput((current) => ({ ...current, [direction]: pressed }));
  }

  function startGame() {
    inputRef.current = {};
    setGameStarted(true);
  }

  function startCameraControl(event) {
    if (!(event.target instanceof HTMLCanvasElement) || !event.isPrimary) return;
    if (event.pointerType === 'mouse') {
      if (event.button !== 0 || document.pointerLockElement === event.target) return;
      if (cameraMouseActiveRef.current) {
        cameraMouseActiveRef.current = false;
        setCameraMouseActive(false);
        setCameraLockFailed(false);
        return;
      }

      cameraMouseActiveRef.current = true;
      setCameraMouseActive(true);
      setCameraLockFailed(false);
      try {
        const request = event.target.requestPointerLock();
        if (request && typeof request.catch === 'function') {
          request.catch(() => setCameraLockFailed(true));
        }
      } catch {
        setCameraLockFailed(true);
      }
      return;
    }

    if (event.pointerType !== 'touch') return;
    cameraDragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function rotateCamera(event) {
    const drag = cameraDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.x;
    const deltaY = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    adjustCameraOrbit(cameraOrbitRef.current, deltaX, deltaY, 0.006);
  }

  function stopCameraDrag(event) {
    if (cameraDragRef.current?.pointerId === event.pointerId) {
      cameraDragRef.current = null;
    }
  }

  return (
    <div
      className="game-container"
      onPointerDown={startCameraControl}
      onPointerMove={rotateCamera}
      onPointerUp={stopCameraDrag}
      onPointerCancel={stopCameraDrag}
      onLostPointerCapture={stopCameraDrag}
    >
      <Canvas
        onCreated={({ gl }) => {
          cameraCanvasRef.current = gl.domElement;
        }}
        shadows
        dpr={0.75}
        frameloop={gameStarted ? 'always' : 'demand'}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{
          position: [0, 5, 8],
          fov: 48,
          near: 0.1,
          far: 320,
        }}
      >
        <Scene
          paused={!gameStarted || Boolean(activeSection)}
          onNearbyPlaceChange={setNearbyPlace}
          onVisitPlace={togglePlace}
          onPlayerPositionChange={setPlayerPosition}
          playerPosition={playerPosition}
          inputRef={inputRef}
          cameraOrbitRef={cameraOrbitRef}
        />
      </Canvas>

      {!gameStarted && (
        <StartupScreen
          ready={initialLoadComplete}
          progress={progress}
          errors={errors}
          onStart={startGame}
        />
      )}

      <div className="game-hud">
        <div className="game-title">
          <h1>THE DEVELOPER&apos;S VILLAGE</h1>
          <p>Explore the village and discover my portfolio</p>
        </div>
        <div className="game-controls">
          <strong>TRAVEL</strong>
          <p>W A S D <span>or</span> arrow keys to move</p>
          <p>Shift sprint · Space jump</p>
          <p><kbd>E</kbd> visit a nearby house</p>
          <p>Click the scene to enable mouse look</p>
        </div>
        <div className="camera-hint" aria-live="polite">
          <span className="camera-hint-mouse">
            {cameraLockFailed
              ? 'Mouse look active · keep cursor over scene'
              : cameraLocked
                ? 'Mouse look active · Esc to release'
                : cameraMouseActive
                  ? 'Mouse look active · click to disable'
                  : 'Click to enable mouse look'}
          </span>
          <span className="camera-hint-touch">Touch and drag to look</span>
        </div>
        <div className="touch-controls" aria-label="Touch movement controls">
          <div className="touch-dpad">
            {movementButtons.map((button) => (
              <button
                key={button.direction}
                type="button"
                aria-label={button.label}
                aria-pressed={Boolean(touchInput[button.direction])}
                className={touchInput[button.direction] ? 'is-pressed' : ''}
                style={{
                  gridRow: button.row,
                  gridColumn: button.column,
                }}
                onPointerDown={(event) => {
                  event.preventDefault();
                  event.currentTarget.setPointerCapture(event.pointerId);
                  setTouchDirection(button.direction, true);
                }}
                onPointerUp={() => setTouchDirection(button.direction, false)}
                onPointerCancel={() => setTouchDirection(button.direction, false)}
                onLostPointerCapture={() => setTouchDirection(button.direction, false)}
              >
                {button.glyph}
              </button>
            ))}
          </div>
          <button
            className="touch-visit-button"
            type="button"
            disabled={!nearbyPlace && !activeSection}
            onClick={() => {
              if (activeSection) setActiveSection(null);
              else if (nearbyPlace) openPlace(nearbyPlace);
            }}
          >
            {activeSection ? 'CLOSE' : nearbyPlace ? 'VISIT' : 'E'}
          </button>
        </div>
        {nearbyPlace && !activeSection && (
          <div className="visit-prompt" role="status">
            <div className="visit-prompt-copy">

              <strong>{nearbyPlace.name}</strong>
            </div>
            <button type="button" onClick={() => openPlace(nearbyPlace)}>
              <kbd>E</kbd>
              <span>Open {nearbyPlace.title}</span>
            </button>
          </div>
        )}
        {activeSection && (
          <div className="portfolio-modal-backdrop">
            <section
              className="portfolio-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="portfolio-modal-title"
            >
              <header className="portfolio-modal-header">
                <h2 id="portfolio-modal-title">{activeSection.heading}</h2>
                <button
                  type="button"
                  aria-label="Close portfolio panel"
                  onClick={() => setActiveSection(null)}
                >
                  ×
                </button>
              </header>

              <p>{activeSection.description}</p>
              <ul className="portfolio-highlights">
                {activeSection.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>

              <button
                className="return-button"
                type="button"
                onClick={() => setActiveSection(null)}
              >
                Return to the village
              </button>
            </section>
          </div>
        )}
        <div className="orientation-notice" role="status">
          <span aria-hidden="true">↻</span>
          <strong>Rotate your device</strong>
          <p>This adventure is best played in landscape.</p>
        </div>
      </div>
    </div>
  );
}
