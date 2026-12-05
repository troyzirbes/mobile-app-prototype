// An invented neighborhood for the Location search style. Nothing here is a real place.
// Coordinates are in "world" units on a WORLD × WORLD square; the map scales and pans them.

export const WORLD = 1000;

export type Point = { x: number; y: number };

export type Landmark = Point & { id: string; name: string };

export const yourSpot: Point = { x: 500, y: 560 };

export const landmarks: Landmark[] = [
  { id: 'bakery', name: '5th St Bakery', x: 430, y: 470 },
  { id: 'park', name: 'Riverside Park', x: 735, y: 300 },
  { id: 'market', name: 'Night Market', x: 285, y: 705 },
  { id: 'gym', name: 'Climbing Gym', x: 660, y: 655 },
  { id: 'records', name: 'Record Shop', x: 575, y: 385 },
];

export const avenues: string[] = [
  'M 0 250 C 300 320 620 560 1000 820',
  'M 0 600 C 260 590 520 610 1000 640',
  'M 360 0 C 380 300 330 640 380 1000',
  'M 700 0 C 690 300 720 640 690 1000',
];

export const streets: string[] = [
  'M 0 140 L 1000 170',
  'M 0 420 L 1000 450',
  'M 0 780 L 1000 760',
  'M 0 900 L 1000 915',
  'M 120 0 L 140 1000',
  'M 230 0 L 250 1000',
  'M 520 0 L 540 1000',
  'M 840 0 L 860 1000',
];

export const river = 'M 560 0 C 600 120 760 180 820 260 C 880 340 930 380 1000 420 L 1000 470 C 920 430 860 400 800 320 C 740 240 590 170 520 0 Z';

export const park = 'M 640 230 L 800 210 L 830 360 L 690 385 Z';

function hash(text: string, multiplier = 31): number {
  let value = 7;
  for (const char of text) {
    value = (value * multiplier + char.charCodeAt(0)) % 100003;
  }
  return value;
}

// Each person sits somewhere inside a soft circle, never at an exact point.
export function approximateArea(profileId: string): Point & { radius: number } {
  const seed = hash(profileId);
  const x = 110 + (hash(profileId, 37) % 780);
  const y = 110 + (hash(profileId, 53) % 780);
  // Keep a little room around your own dot.
  const tooClose = Math.hypot(x - yourSpot.x, y - yourSpot.y) < 110;
  return { x: tooClose ? x + 150 : x, y, radius: 42 + (seed % 34) };
}

// A rough, rounded distance from you, in miles. The whole map is about 2.5 miles across.
export function milesFrom(point: Point, from: Point = yourSpot): number {
  const units = Math.hypot(point.x - from.x, point.y - from.y);
  return Math.max(0.1, Math.round((units / WORLD) * 2.5 * 10) / 10);
}
