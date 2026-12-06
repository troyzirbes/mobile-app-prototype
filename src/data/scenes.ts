// The Make a Scene catalog: the moods and settings people build a dream date moment from.
//
// In a real app this list would come from a server, so the team could add seasonal and
// limited-time scenes without an app update. Spark is an on-device demo with no server,
// so the catalog lives here, and limited-time entries carry the dates they're offered.

export type SceneOption = {
  name: string;
  // Limited-time scenes are offered only inside these dates (inclusive, YYYY-MM-DD, local time).
  limited?: { startDate: string; endDate: string };
};

export const sceneMoods: SceneOption[] = [
  { name: 'Unhurried' },
  { name: 'Playful' },
  { name: 'Intimate' },
  { name: 'Electric' },
  { name: 'Adventurous' },
];

export const sceneSettings: SceneOption[] = [
  { name: 'Candlelit Booth' },
  { name: 'Rooftop Dusk' },
  { name: 'Late-Night Diner' },
  { name: 'Mountain Morning' },
  { name: 'Rainy Day Vinyl' },
  { name: 'Holiday Chalet', limited: { startDate: '2026-12-01', endDate: '2027-01-05' } },
  { name: "New Year's Sparkle", limited: { startDate: '2026-12-26', endDate: '2027-01-02' } },
  { name: 'Summer Solstice Picnic', limited: { startDate: '2027-06-14', endDate: '2027-06-24' } },
];
