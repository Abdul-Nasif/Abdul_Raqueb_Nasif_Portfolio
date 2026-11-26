const INTERACTION_RADIUS = 8;

export const portfolioPlaces = [
  {
    id: 'about',
    name: 'The Adventurer’s Cottage',
    title: 'About me',
    model: 'cottage',
    position: [0, 0, -34],
    rotation: 0,
    interactionPoint: [0, 0, -30.5],
  },
  {
    id: 'projects',
    name: 'The Workshop',
    title: 'Projects',
    model: 'workshop',
    position: [20, 0, -100],
    rotation: -Math.PI / 2,
    interactionPoint: [13, 0, -100],
  },
  {
    id: 'skills',
    name: 'The Smithy',
    title: 'Skills',
    model: 'tower',
    position: [-18, 0, -168],
    rotation: Math.PI / 2,
    interactionPoint: [-12, 0, -168],
  },
  {
    id: 'contact',
    name: 'The Guildhall',
    title: 'Contact',
    model: 'guildhall',
    position: [18, 0, -236],
    rotation: 0,
    interactionPoint: [18, 0, -230],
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
