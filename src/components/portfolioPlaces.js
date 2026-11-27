const INTERACTION_RADIUS = 8;

const MODEL_FOLDER = '/models/trees';

export const portfolioPlaces = [
  {
    id: 'about',
    name: 'The Adventurer’s Inn',
    title: 'About me',
    model: 'Fantasy Inn',
    modelFolder: MODEL_FOLDER,
    modelScale: 3,
    position: [0, 0, -34],
    rotation: 0,
    interactionPoint: [0, 0, -30.5],
    collider: [3.7, 3.2, 3.7],
  },
  {
    id: 'projects',
    name: 'The Village Sawmill',
    title: 'Projects',
    model: 'Fantasy Sawmill',
    modelFolder: MODEL_FOLDER,
    modelScale: 3,
    position: [20, 0, -100],
    rotation: -Math.PI / 2,
    interactionPoint: [13, 0, -100],
    collider: [4.1, 2.7, 3.1],
  },
  {
    id: 'skills',
    name: 'The Bell Tower',
    title: 'Skills',
    model: 'Bell Tower',
    modelFolder: MODEL_FOLDER,
    modelScale: 3.5,
    position: [-18, 0, -168],
    rotation: Math.PI / 2,
    interactionPoint: [-12, 0, -168],
    collider: [2.4, 4.4, 2.7],
  },
  {
    id: 'experience',
    name: 'The Village Stable',
    title: 'Experience',
    model: 'Fantasy Stable',
    modelFolder: MODEL_FOLDER,
    modelScale: 3.5,
    position: [32, 0, -236],
    rotation: 0,
    interactionPoint: [18, 0, -230],
    collider: [4.4, 2.4, 3.2],
  },
  {
    id: 'education',
    name: 'The Old Homestead',
    title: 'Education',
    model: 'House',
    modelFolder: MODEL_FOLDER,
    modelScale: 1.25,
    modelOffset: [0, 5.57, 0],
    position: [-18, 0, -304],
    rotation: Math.PI / 2,
    interactionPoint: [-12, 0, -304],
    collider: [6.4, 6.2, 5.2],
  },
  {
    id: 'contact',
    name: 'The Hamlet',
    title: 'Contact',
    model: 'Houses',
    modelFolder: MODEL_FOLDER,
    modelScale: 9,
    position: [5, 0, -372],
    rotation: -Math.PI / 2,
    interactionPoint: [3, 0, -369],
    collider: [5.8, 2.8, 5.8],
  },
];

export function getNearbyPlace(position) {
  let closestPlace = null;
  let closestDistance = INTERACTION_RADIUS;

  for (const place of portfolioPlaces) {
    const dx = position.x - place.interactionPoint[0];
    const dz = position.z - place.interactionPoint[2];
    const distance = Math.hypot(dx, dz);

    if (distance < closestDistance) {
      closestPlace = place;
      closestDistance = distance;
    }
  }

  return closestPlace;
}
