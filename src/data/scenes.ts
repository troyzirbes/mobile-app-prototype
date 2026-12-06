// The Make a Scene catalog: the moods and settings people build a dream date moment from.
//
// In a real app this list would come from a server, so the team could add seasonal and
// limited-time scenes without an app update. Spark is an on-device demo with no server,
// so the catalog lives here, and limited-time entries carry the dates they're offered.

export type SceneOption = {
  name: string;
  // Limited-time scenes are offered only inside these dates (inclusive, YYYY-MM-DD, local time).
  limited?: { startDate: string; endDate: string };
  // The question a scene asks when you choose it.
  prompt?: string;
  // A sample line, shown as the placeholder when you write your own.
  example?: string;
};

export const sceneMoods: SceneOption[] = [
  { name: 'Unhurried' },
  { name: 'Playful' },
  { name: 'Intimate' },
  { name: 'Electric' },
  { name: 'Adventurous' },
];

export const sceneSettings: SceneOption[] = [
  // Everyday scenes are occasions (Troy's list, Dec 6, 2026); the place is yours to describe in your line.
  {
    name: 'Ideal 1st date',
    prompt: 'Where would you take someone the first time?',
    example: 'A small bar, two seats at the counter',
  },
  {
    name: 'Ideal 2nd date',
    prompt: 'What comes next, once you know you like them?',
    example: 'Cooking together, badly, with good music',
  },
  {
    name: 'Your birthday',
    prompt: 'How would you want to spend your birthday together?',
    example: 'Breakfast out, then no plans at all',
  },
  {
    name: 'A free Saturday',
    prompt: 'What does a free Saturday look like with them?',
    example: 'Farmers market, then a long lunch',
  },
  {
    name: 'After work',
    prompt: 'Where do you meet when the workday ends?',
    example: 'A walk by the water, then tacos',
  },
  {
    name: 'On payday',
    prompt: 'How would you treat the two of you on payday?',
    example: 'A tasting menu we pretend to understand',
  },
  {
    name: "New Year's Sparkle",
    limited: { startDate: '2026-12-01', endDate: '2027-01-02' },
    prompt: "What would you do for New Year's?",
    example: 'Sparklers, a rooftop, one good toast',
  },
  {
    name: 'Holiday Chalet',
    limited: { startDate: '2026-12-01', endDate: '2027-01-05' },
    prompt: 'Where would you hide out for the holidays?',
    example: 'Snowed in, cocoa, a terrible card game',
  },
  {
    name: 'Summer Solstice Picnic',
    limited: { startDate: '2027-06-14', endDate: '2027-06-24' },
    prompt: 'How would you spend the longest day of the year?',
    example: 'A blanket, cold fruit, and sun until ten',
  },
];
