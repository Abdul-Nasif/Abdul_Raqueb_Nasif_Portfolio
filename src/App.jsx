
import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Cloud, Sky } from '@react-three/drei';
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
  KeyE: 'interact',
  Enter: 'interact',
};

const movementButtons = [
  { direction: 'forward', label: 'Move forward', glyph: '↑', row: 1, column: 2 },
  { direction: 'left', label: 'Move left', glyph: '←', row: 2, column: 1 },
  { direction: 'right', label: 'Move right', glyph: '→', row: 2, column: 3 },
  { direction: 'backward', label: 'Move backward', glyph: '↓', row: 3, column: 2 },
];

const portfolioSections = [
  {
    id: 'about',
    heading: 'About me',
    description: 'Add a short introduction, your background, and what you enjoy building.',
  },
  {
    id: 'projects',
    heading: 'Projects',
    description: 'Showcase selected projects with a short summary and links to demos or source.',
  },
  {
    id: 'skills',
    heading: 'Skills',
    description: 'List the languages, frameworks, tools, and strengths you want visitors to see.',
  },
  {
    id: 'contact',
    heading: 'Contact',
    description: 'Add your email and professional links so visitors can get in touch.',
  },
];

function Scene({
  paused,
  onNearbyPlaceChange,
  onVisitPlace,
  onPlayerPositionChange,
  playerPosition,
  inputRef,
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
      <Cloud
        position={[-18, 19, -20]}
        opacity={0.28}
        speed={0.08}
        width={15}
        depth={3}
        segments={12}
      />
      <Cloud
        position={[16, 22, -8]}
        opacity={0.24}
        speed={0.06}
        width={18}
        depth={3}
        segments={12}
      />
      <Cloud
        position={[-14, 24, -120]}
        opacity={0.2}
        speed={0.05}
        width={20}
        depth={3}
        segments={10}
      />
      <Cloud
        position={[22, 21, -210]}
        opacity={0.2}
        speed={0.05}
        width={18}
        depth={3}
        segments={10}
      />
      <hemisphereLight args={['#e9f4ff', '#56683c', 1.8]} />
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[40, 28, 25]}
        intensity={2}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
      />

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
          />
        </Suspense>
      </Physics>
    </>
  );
}

export default function App() {
  const [nearbyPlace, setNearbyPlace] = useState(null);
  const [activeSection, setActiveSection] = useState(null);
  const [playerPosition, setPlayerPosition] = useState({ x: 0, y: 0.8, z: 0 });
  const [touchInput, setTouchInput] = useState({});
  const inputRef = useRef({});

  useEffect(() => {
    function updateKeyboardInput(event, pressed) {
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
  }, []);

  useEffect(() => {
    if (!activeSection) return undefined;

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setActiveSection(null);
      }
    }

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [activeSection]);

  function openPlace(place) {
    const section = portfolioSections.find((item) => item.id === place.id);
    if (section) setActiveSection(section);
  }

  function setTouchDirection(direction, pressed) {
    inputRef.current[direction] = pressed;
    setTouchInput((current) => ({ ...current, [direction]: pressed }));
  }

  return (
    <div className="game-container">
      <Canvas
        shadows
        dpr={[1, 1.25]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{
          position: [0, 5, 8],
          fov: 48,
          near: 0.1,
          far: 320,
        }}
      >
        <Scene
          paused={Boolean(activeSection)}
          onNearbyPlaceChange={setNearbyPlace}
          onVisitPlace={openPlace}
          onPlayerPositionChange={setPlayerPosition}
          playerPosition={playerPosition}
          inputRef={inputRef}
        />
      </Canvas>

      <div className="game-hud">
          <div className="game-title">
            <h1>THE DEVELOPER&apos;S VILLAGE</h1>
            <p>Explore the village and discover my portfolio</p>
          </div>
          <div className="game-controls">
            <strong>TRAVEL</strong>
            <p>W A S D <span>or</span> arrow keys to move</p>
            <p><kbd>E</kbd> visit a nearby house</p>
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
              disabled={!nearbyPlace || Boolean(activeSection)}
              onClick={() => nearbyPlace && openPlace(nearbyPlace)}
            >
              {nearbyPlace ? 'VISIT' : 'E'}
            </button>
          </div>
          {nearbyPlace && !activeSection && (
            <div className="visit-prompt" role="status">
              <div className="visit-prompt-copy">
                <span>YOU FOUND</span>
                <strong>{nearbyPlace.name}</strong>
              </div>
              <button type="button" onClick={() => openPlace(nearbyPlace)}>
                <kbd>E</kbd>
                <span>Open {nearbyPlace.title}</span>
              </button>
            </div>
          )}
          {activeSection && (
            <div
              className="portfolio-modal-backdrop"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setActiveSection(null);
              }}
            >
              <section
                className="portfolio-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="portfolio-modal-title"
              >
                <header className="portfolio-modal-header">
                  <span>THE VILLAGE ARCHIVE</span>
                  <button
                    type="button"
                    aria-label="Close portfolio panel"
                    onClick={() => setActiveSection(null)}
                  >
                    ×
                  </button>
                </header>
                <h2 id="portfolio-modal-title">{activeSection.heading}</h2>
                <p>{activeSection.description}</p>
                <div className="portfolio-modal-note">
                  The scene is ready. Replace this guide text with your own portfolio
                  details in <code>portfolioSections</code> in <code>src/App.jsx</code>.
                </div>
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
