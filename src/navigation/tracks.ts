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
    id: 'Aesthetic',
    blurb: 'How they look, dress, and carry themselves.',
    line: 'Who attracts you',
    detail: 'Style tags: Athletic, Alternative, Minimalist, High-Fashion, Outdoorsy.',
  },
  {
    id: 'Commonalities',
    blurb: 'Shared hobbies, tastes, and core values.',
    line: 'Who intrigues you',
    detail: 'Overlap on hobbies and the interests already on your profile.',
  },
  {
    id: 'Activities',
    blurb: 'Things to do together tonight or this weekend.',
    line: 'What fulfills you',
    detail: 'Date bounties: an outing someone is already willing to do.',
  },
  {
    id: 'Adventure',
    blurb: 'Unfiltered serendipity outside your usual patterns.',
    line: 'Low-stakes excitement',
    detail: 'An opt-in wildcard round. A chat still waits until you Allow DMs.',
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
