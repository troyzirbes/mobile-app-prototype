import type { ExploreActivity } from '../types/demo';

// Wireframe 10bd: the activities you can propose in Exploring, and what each one asks of you.
// All of them are free (no charisma) and happen on this device; the other person's answers are simulated.

export type ActivityMeta = {
  id: ExploreActivity;
  label: string;
  // One line on the activity card.
  blurb: string;
  // The activity's own rule, shown under the shared Rules of engagement.
  rule: string;
  // Speed rounds only work when you're both online at the same time.
  needsOnline: boolean;
};

export const activities: ActivityMeta[] = [
  {
    id: 'speed',
    label: 'Speed Question Rounds',
    blurb: 'Three quick questions, ten seconds each.',
    rule: 'You both need to be online. Answer before the timer runs out.',
    needsOnline: true,
  },
  {
    id: 'guess',
    label: 'Read the Room',
    blurb: 'Pick your answer, then guess theirs.',
    rule: 'A mini game: each round asks for your answer and a guess at theirs.',
    needsOnline: false,
  },
  {
    id: 'never',
    label: 'Never Have I Ever',
    blurb: 'Four statements. Have you, or haven’t you?',
    rule: 'Answer honestly or skip the game. Nobody keeps score.',
    needsOnline: false,
  },
  {
    id: 'voice',
    label: 'Voice Q&A',
    blurb: 'Hear their voice notes, record one back.',
    rule: 'Voices before faces: with Speed Running on, this reveals photos.',
    needsOnline: false,
  },
  {
    id: 'coop',
    label: 'Co-op Board',
    blurb: 'Add options, then pull away what you’re not into.',
    rule: 'The first to lock in sets the boundary. With Speed Running on, finishing reveals photos.',
    needsOnline: false,
  },
];

export const rulesOfEngagement = [
  'Be kind. There are no wrong answers.',
  'Either of you can stop at any time.',
  'Nothing here is shared outside Exploring.',
];

export type GameQuestion = { prompt: string; options: string[] };

export const speedQuestions: GameQuestion[] = [
  { prompt: 'A perfect Sunday starts with…', options: ['A long breakfast', 'An early hike', 'Sleeping in'] },
  { prompt: 'Pick a weeknight', options: ['A live show', 'Cooking in', 'A night walk'] },
  { prompt: 'Plans or spontaneity?', options: ['Plans', 'Spontaneity', 'Depends on the snacks'] },
];

export const guessQuestions: GameQuestion[] = [
  { prompt: 'Sunrise hike or sunset rooftop?', options: ['Sunrise hike', 'Sunset rooftop'] },
  { prompt: 'Record store or bookstore?', options: ['Record store', 'Bookstore'] },
  { prompt: 'Street food or a reservation?', options: ['Street food', 'A reservation'] },
  { prompt: 'Text first or wait?', options: ['Text first', 'Wait'] },
];

export const neverStatements: string[] = [
  'skipped a reservation for a food truck',
  'danced in a kitchen',
  'left a show before the encore',
  'gotten lost on purpose in a new city',
];

export const neverOptions = ['I have', 'I haven’t'];

export function activityMeta(id: ExploreActivity): ActivityMeta {
  return activities.find((item) => item.id === id) ?? activities[1] ?? (activities[0] as ActivityMeta);
}
