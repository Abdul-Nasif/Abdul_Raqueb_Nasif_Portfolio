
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
    description: "[Guild Master]\n'Welcome, traveller. Come in, have a seat.'\n'You're new around here, aren't you?'\n'Well, you've arrived at an interesting place. There's quite a bit to explore in this kingdom, and I might have just the adventure for you.'\n'But first, let me tell you whose world you've stepped into.'\n\n[The Guild Master points towards a parchment on the wall.]\n'His name is Abdul Raqueb Nasif. He's an engineering student with an interest in technology, particularly Artificial Intelligence, Machine Learning, and Software Development.'\n'He enjoys building things, experimenting with new ideas, and learning how technology can solve real-world problems.'\n\n'He's also involved in leading his college's AI Club and working on various projects.\n'[The Guild Master turns towards the map.]\n'Now, here's what I have in mind.\n'There are several places across this kingdom, and each one tells a different part of his story. You'll find information about his background, projects, skills, and achievements along the way.\nYour first stop should be the Village Sawmill. That's where his story begins.\nGo on, have a look around. I'll be here if you need anything.'\n\nQUEST: GET TO KNOW THE DEVELOPER\nYour Objective",
    highlights: [
      'Discover more about Abdul Raqueb Nasif.',
      'Learn about his background and education.',
      'Find out what drives him to build and create.',
      'Next Destination: The Scholars House',
      '[Guild Master]',
      'Good luck! Theres plenty more to discover.',
    ],
  },
  {
    id: 'education',
    heading: 'Education',
    description: "[Village Sawmill Keeper]\n'Ah, welcome! You must be the traveller the Guild Master mentioned.'\n'You've come to the right place. Every builder needs a strong foundation, and this is where Abdul's journey with education begins.'\n\n[The Sawmill Keeper gestures towards a wooden board displaying records and certificates.]\n'Abdul Raqueb Nasif is currently pursuing his Bachelor of Technology in Engineering at Vaagdevi College of Engineering.'\n'His academic journey has given him a foundation in computer science, programming, and problem-solving.'\n\n[The Keeper picks up a wooden log and places it on the workbench.]\n'Just like building something from raw timber, learning takes time, practice, and patience.'\n'Along the way, he's explored different areas of technology, worked on practical projects, and continued developing his skills.'\n\n'Education is only one part of the journey, though. There's much more to discover about what he has been building.'\n'Head towards the Inventor's Workshop next. You might find something interesting there.'",
    highlights: [
      'Schooling at Modern High School, Warangal.',
      'Intermidiate at S.R Junior College, Warangal.',
      'Learn about the foundations behind his technical interests.',
      'Next Destination: The Bell Tower',
      '[Village Sawmill Keeper]',
      'Keep learning, traveller. Every great creation starts with a solid foundation.',
    ],
  },
  {
    id: 'skills',
    heading: 'Skills',
    description: "[Bell Tower Keeper]\n'Well met, traveller! You've made it up to the Bell Tower.'\n'From up here, you can see how different parts of the kingdom come together. It's much the same with skills — each one has its own purpose, but they work best together.'\n\n[The Keeper points towards a board displaying different tools and symbols.]\n'Abdul Raqueb Nasif has been developing his skills across programming, web development, and Artificial Intelligence.'\n'He works with languages like Python, Java, C, and JavaScript, while exploring tools and technologies used to build modern applications.'\n\n[The Keeper points towards a collection of books and instruments.]\n'He's also familiar with technologies such as React, Next.js, HTML, CSS, NumPy, Pandas,flask, and Scikit-learn.'\n'Of course, learning never really stops. He's always exploring new tools, improving his abilities, and putting what he learns into practice.'\n\n'Now that you've seen the tools he works with, perhaps you'd like to see what he's accomplished using them.'\n'Head towards the Hall of Achievements. There's more to discover there.'",
    highlights: [
      'Next Destination: The Village Stable',
      '[Bell Tower Keeper]',
      'Keep sharpening your skills, traveller. There is always something new to learn.',
    ],
  },
  {
    id: 'experience',
    heading: 'Experience',
    description: "[Stable Keeper]\n'Welcome, traveller! Take a moment to rest. You've arrived at the Village Stable.'\n'Every journey offers lessons beyond the classroom. This place represents the experience Abdul has gained by putting his skills to work.'\n\n[The Stable Keeper gestures towards a wooden notice board displaying a record of service.]\n'Abdul worked as a Website Manager Intern at Vaagdevi Engineering College.'\n'During his internship, he was involved in managing and maintaining the college website, updating its content, and working on improvements to its structure and presentation.'\n\n[The Keeper looks around the stable.]\n'It was an opportunity to work on a real-world platform, take responsibility, and gain practical experience in website management.'\n\n'Experience is built one task at a time, traveller. And there's always another challenge waiting around the corner.'\n'Your journey through the village continues. Head towards the next destination to discover more.'",
    highlights: [
      'Gained practical experience in website management ,development and maintenance.',
      'Next Destination: The next stop on your adventure',
      '[Stable Keeper]',
      'Every experience teaches you something new. Make the most of every opportunity.',
    ],
  },
  {
    id: 'projects',
    heading: 'Projects',
    description: "[Homestead Keeper]\n'Welcome, traveller! This old homestead has seen quite a few things being built over the years.'\n'Every corner holds a different creation, each made to solve a problem or bring an idea to life.'\n\n[The Keeper opens a large book filled with sketches and project notes.]\n'Abdul Raqueb Nasif has worked on several projects across software development, web applications, and Machine Learning. Let me show you a few of them.'\n\n[The Keeper turns to the first page.]\n'ORION — A Python and Kivy-based healthcare application designed to support people living with dementia. It helps identify their needs, detect potential danger, and provide assistance.'\n\n[He turns another page.]\n'EVENTER — A Flask-based event registration platform, developed for managing event registrations, including the Dandiya Night event.'\n\n'HEMOSCAN — A Streamlit web application powered by a Machine Learning model for blood analysis.'\n\n'You will also find a Python and Kivy-based YouTube video downloader, built to make downloading videos simple.'\n\n[The Keeper points towards a page marked AI CLUB.]\n'There's also an online platform for his college AI Club, featuring blogs, events, learning resources, and group discussions. It was built using JavaScript and a Flask backend.'\n\n[The Keeper closes the book and points towards two architectural sketches.]\n'And finally, he has worked on websites for Vaagdevi Engineering College — one built with Next.js and another developed using WordPress.'\n\n'Quite a collection, isn't it? Each project represents an idea turned into something practical.'\n'Feel free to explore these creations. There is still more to discover in this kingdom.'",
    highlights: [
      'Explore projects in healthcare, event management, and Machine Learning.',
      'Discover ORION, EVENTER, and HEMOSCAN.',
      'Explore the AI Club platform and other Python applications.',
      'See the websites developed for Vaagdevi Engineering College.',
      'Next Destination: The hamlet of connections',
      '[Homestead Keeper]',
      'Every great project begins with an idea. What matters is bringing it to life.',
    ],
  },
  {
    id: 'contact',
    heading: 'Contact',
    contactLinks: [
      { label: 'Email', detail: 'The Enchanted Scroll', href: 'mailto:nasifabdul6@gmail.com', icon: 'scroll' },
      { label: 'LinkedIn', detail: 'The Crystal of Connection', href: 'https://www.linkedin.com/in/abdul-raqueb-nasif-14262b32b/', icon: 'crystal' },
      { label: 'GitHub', detail: 'The Git Repository Key', href: 'https://github.com/Abdul-Nasif', icon: 'key' },
    ],
    description: "[Hamlet Keeper]\n'Well, well! Look who made it all the way here! Welcome to the Hamlet, traveller.'\n'You've travelled through the village, explored its stories, discovered its creations, and uncovered the skills and experiences behind them.'\n\n[The Hamlet Keeper opens an ancient wooden chest. A soft magical glow emerges from within.]\n'And now, you've reached the final part of your journey. Inside this chest are a few special items. Each one holds a way to connect with Abdul Raqueb Nasif.'\n\n[The Keeper carefully lifts the glowing items and presents them to you.]\n'The Enchanted Scroll — his Email Address. Use it to send a message across the kingdom.'\n'The Crystal of Connection — his LinkedIn profile. A place to connect, share ideas, and build professional relationships.'\n'The Git Repository Key — his GitHub profile. It will lead you to his code, projects, and experiments.'\n\n[The Keeper closes the chest and smiles.]\n'And with that, your quest is complete! Congratulations, traveller. You've explored the kingdom and discovered the story of Abdul Raqueb Nasif.'\n\n'But every ending can be the beginning of another adventure.'\n'If you have an interesting idea, a project, an opportunity, or simply want to have a conversation, feel free to send him a quest. He'll be glad to hear from you.'\n\n'Choose one of the magical items to reach him. Who knows? Your next great adventure might begin with a simple message.'",
    highlights: [
      'Quest Complete: Get to Know the Developer.',
      'Congratulations! You have explored the entire village.',
      'Collect the Enchanted Scroll — Email.',
      'Collect the Crystal of Connection — LinkedIn.',
      'Collect the Git Repository Key — GitHub.',
      'Have a project, opportunity, or idea? Send Abdul a quest!',
      '[Hamlet Keeper]',
      'Every great adventure begins with a connection. Until we meet again, traveller!',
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
              <div><kbd>Touch</kbd><span>Drag to look; tap Sprint to toggle faster movement</span></div>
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

function ContactArtifactIcon({ icon }) {
  return (
    <svg
      className="contact-artifact-icon"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      {icon === 'scroll' && (
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
          <path d="M17 13h29a6 6 0 0 1 0 12H20a6 6 0 0 0 0 12h27a6 6 0 0 1 0 12H17a6 6 0 0 1 0-12" />
          <path d="M18 13v24m28-12v24M27 21h11m-14 8h13M25 45h13" />
          <path d="m14 13 3-4 3 4m25 36 3 4 3-4" />
        </g>
      )}
      {icon === 'crystal' && (
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
          <path d="m32 7 19 17-19 33L13 24 32 7Z" />
          <path d="m13 24 19 4 19-4M32 7v21m0 29V28m-9-13 9 13 9-14m-18 2 9 26 9-26" />
          <path d="m9 12 2 3m42 25 3 2m-47 4 3-2" />
        </g>
      )}
      {icon === 'key' && (
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
          <circle cx="20" cy="24" r="11" />
          <circle cx="20" cy="24" r="4" />
          <path d="m28 32 22 22m-8-8 6-6m-12 0 6-6M15 13l2-4 3 3 4-2 1 5" />
          <path d="m11 32-3 3 4 1 1 4 3-3" />
        </g>
      )}
    </svg>
  );
}

function VillageSunlight({ playerPosition, paused }) {
  const lightRef = useRef(null);
  const shadowCenter = useRef({ x: Number.NaN, z: Number.NaN });

  useFrame(() => {
    const light = lightRef.current;
    if (!light) return;

    light.shadow.autoUpdate = false;
    if (paused) return;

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
      <VillageSunlight playerPosition={playerPosition} paused={paused} />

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
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [fullscreenFailed, setFullscreenFailed] = useState(false);
  const [playerPosition, setPlayerPosition] = useState({ x: 0, y: 0.8, z: 0 });
  const [touchInput, setTouchInput] = useState({});
  const inputRef = useRef({});
  const cameraOrbitRef = useRef({ yaw: 0, pitch: Math.atan(5.4 / 11) });
  const cameraDragRef = useRef(null);
  const cameraCanvasRef = useRef(null);
  const gameContainerRef = useRef(null);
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
    function handleFullscreenChange() {
      const active = document.fullscreenElement === gameContainerRef.current;
      setFullscreenActive(active);
      if (active) setFullscreenFailed(false);
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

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

  function pressTouchControl(event, direction) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setTouchDirection(direction, true);
  }

  function releaseTouchControl(direction) {
    setTouchDirection(direction, false);
  }

  function toggleTouchSprint() {
    const sprint = !inputRef.current.sprint;
    inputRef.current.sprint = sprint;
    setTouchInput((current) => ({ ...current, sprint }));
  }

  function startGame() {
    inputRef.current = {};
    requestGameFullscreen();
    setGameStarted(true);
  }

  function requestGameFullscreen() {
    const container = gameContainerRef.current;
    if (!container || document.fullscreenElement === container) return;

    if (typeof container.requestFullscreen !== 'function') {
      setFullscreenFailed(true);
      return;
    }

    setFullscreenFailed(false);
    try {
      const request = container.requestFullscreen();
      if (request && typeof request.catch === 'function') {
        request.catch(() => setFullscreenFailed(true));
      }
    } catch {
      setFullscreenFailed(true);
    }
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
      ref={gameContainerRef}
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
        {gameStarted && !fullscreenActive && (
          <div className="fullscreen-control">
            <button type="button" onClick={requestGameFullscreen}>
              Enter fullscreen
            </button>
            {fullscreenFailed && (
              <span role="status">Fullscreen is unavailable in this browser.</span>
            )}
          </div>
        )}
        <div className="game-title">
          <h1>ABDUL RAQUEB NASIF</h1>
          <p>Explore my portfolio and discover my work</p>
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
                onPointerDown={(event) => pressTouchControl(event, button.direction)}
                onPointerUp={() => releaseTouchControl(button.direction)}
                onPointerCancel={() => releaseTouchControl(button.direction)}
                onLostPointerCapture={() => releaseTouchControl(button.direction)}
              >
                {button.glyph}
              </button>
            ))}
          </div>
          <div className="touch-action-controls">
            <button
              className={`touch-sprint-button${touchInput.sprint ? ' is-pressed' : ''}`}
              type="button"
              aria-label="Toggle sprint"
              aria-pressed={Boolean(touchInput.sprint)}
              onClick={toggleTouchSprint}
            >
              SPRINT
            </button>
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

              {activeSection.description.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
              {activeSection.contactLinks && (
                <nav className="contact-artifacts" aria-label="Contact links">
                  {activeSection.contactLinks.map((link) => (
                    <a
                      className="contact-artifact"
                      key={link.label}
                      href={link.href}
                      target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                      rel={link.href.startsWith('mailto:') ? undefined : 'noreferrer'}
                    >
                      <ContactArtifactIcon icon={link.icon} />
                      <span className="contact-artifact-title">{link.label}</span>
                      <span className="contact-artifact-detail">{link.detail}</span>
                      {link.href.startsWith('mailto:') && (
                        <span className="contact-artifact-address">
                          {link.href.slice('mailto:'.length)}
                        </span>
                      )}
                    </a>
                  ))}
                </nav>
              )}
              <ul className="portfolio-highlights">
                {activeSection.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
              <hr />
              <p>Press <kbd>E</kbd> to close the portfolio panel.</p>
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
