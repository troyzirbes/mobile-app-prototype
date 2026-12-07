import type { SearchTrack } from '../types/demo';

export type TrackMeta = {
  id: SearchTrack;
  line: string;
  // One short line for the Home focus card.
  blurb: string;
  detail: string;
};

export const searchTrackMeta: TrackMeta[] = [
  {
    // Replaced Aesthetic on Dec 6, 2026: connect over a dream date moment, not looks.
    id: 'Make a Scene',
    blurb: 'Dream date moments: a mood, a setting, a line.',
    line: 'Whose scene would you step into',
    detail: 'Build your own scene, then browse the moments other people dream up.',
  },
  {
    // Commonalities and Activities, merged Dec 6, 2026: both started from your hobbies.
    id: 'Common Ground',
    blurb: 'Shared hobbies, and plans people are already up for.',
    line: 'Who intrigues you',
    detail: 'Overlap on the interests on your profile, plus date bounties: outings someone is already willing to do.',
  },
  {
    id: 'Adventure',
    blurb: 'Unfiltered serendipity outside your usual patterns.',
    line: 'Low-stakes excitement',
    detail: 'An opt-in wildcard round. A chat still waits until you connect with an intent.',
  },
  {
    id: 'Location',
    blurb: 'Locals now, or Limited-Timers in town.',
    line: 'Now or later',
    detail: 'People who live here stay separate from Limited-Timers, who are in town for a Limited Time.',
  },
];

export function matchTrack(text: string): SearchTrack | null {
  const value = text.trim().toLowerCase();
  if (!value) {
    return null;
  }
  const found = searchTrackMeta.find(
    (item) => item.id.toLowerCase() === value || item.id.toLowerCase().startsWith(value),
  );
  return found?.id ?? null;
}
