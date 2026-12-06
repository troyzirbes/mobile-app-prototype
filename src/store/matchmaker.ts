import type { DemoUser, MockProfile, StyleWord } from '../types/demo';
import { overlapScore } from './matching';

// "Find your guild": read a plain-language request and gather the five people who fit it best.
// Everything runs on the device with simple word matching; nothing is sent anywhere.

export type Match = {
  profile: MockProfile;
  score: number;
  reasons: string[];
};

export type MatchResult = {
  matches: Match[];
  understood: string[];
};

const interestWords: Record<string, string[]> = {
  'live music': ['music', 'band', 'bands', 'concert', 'concerts', 'gig', 'gigs', 'musician', 'drummer', 'records', 'vinyl'],
  climbing: ['climb', 'climbs', 'climbing', 'climber', 'boulder', 'bouldering'],
  cooking: ['cook', 'cooks', 'cooking', 'chef', 'food', 'foodie', 'kitchen', 'dinner', 'baking'],
  'night markets': ['market', 'markets', 'street food', 'lanterns', 'night market'],
  museums: ['museum', 'museums', 'art', 'artsy', 'gallery', 'galleries', 'exhibit', 'exhibits'],
};

// Everyday words for each style. Style and presentation only, never bodies or backgrounds.
const styleWords: Record<StyleWord, string[]> = {
  Minimalist: ['minimal', 'minimalist', 'simple', 'understated'],
  Tailored: ['tailored', 'suit', 'suits', 'sharp', 'blazer'],
  Streetwear: ['streetwear', 'sneakers', 'hoodie', 'hoodies', 'skater'],
  Vintage: ['vintage', 'thrifted', 'thrift', 'retro', 'secondhand'],
  Eclectic: ['eclectic', 'quirky', 'colorful', 'playful'],
  Workwear: ['workwear', 'boots', 'denim', 'rugged'],
  'Alt & Inked': ['alternative', 'alt', 'punk', 'tattoo', 'tattoos', 'tattooed', 'inked', 'edgy', 'grunge'],
  Polished: ['polished', 'put together', 'well dressed', 'groomed', 'neat'],
  Monochrome: ['monochrome', 'all black', 'neutral', 'neutrals'],
  'Bold Color': ['bold', 'bright', 'bright colors'],
  Outdoorsy: ['outdoors', 'outdoorsy', 'nature', 'hike', 'hiking', 'hiker', 'beach', 'camping', 'trail'],
  Athletic: ['athletic', 'sporty', 'active', 'runner', 'runs', 'gym'],
  'Cozy Homebody': ['cozy', 'homebody', 'comfy', 'sweaters'],
  'Night-Out Ready': ['dressed up', 'night out', 'going out', 'stylish', 'fashion', 'fashionable', 'chic'],
};

const nowWords = ['tonight', 'now', 'today', 'spontaneous', 'right away'];

const stopWords = new Set(
  'a an and are as at be but by for from guy guys has have he her him his i im in into is it its like likes love loves man men me my of on or person people really same she so some someone somebody that the their them they this to who with want wants looking would someone'.split(
    ' ',
  ),
);

type AgeRule = { label: string; phrase: string; fits: (age: number) => boolean };

function readAge(text: string): AgeRule | null {
  const decade = text.match(/\b([2-5])0s\b/);
  if (decade?.[1]) {
    const start = Number(decade[1]) * 10;
    return { label: `${start}s`, phrase: `in their ${start}s`, fits: (age) => age >= start && age < start + 10 };
  }
  const under = text.match(/\b(?:under|younger than|below)\s+(\d{2})\b/);
  if (under?.[1]) {
    const limit = Number(under[1]);
    return { label: `under ${limit}`, phrase: `under ${limit}`, fits: (age) => age < limit };
  }
  const over = text.match(/\b(?:over|older than|above)\s+(\d{2})\b/);
  if (over?.[1]) {
    const limit = Number(over[1]);
    return { label: `over ${limit}`, phrase: `over ${limit}`, fits: (age) => age > limit };
  }
  if (/\bolder\b/.test(text)) {
    return { label: 'older', phrase: 'on the older side', fits: (age) => age >= 33 };
  }
  if (/\byounger\b/.test(text)) {
    return { label: 'younger', phrase: 'on the younger side', fits: (age) => age <= 29 };
  }
  return null;
}

function hasWord(text: string, word: string): boolean {
  return new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(text);
}

function sharedReason(profile: MockProfile, user: DemoUser): string {
  const shared = profile.interests.filter((item) => user.interests.includes(item));
  return shared.length > 0 ? `Also into ${shared.join(', ')}` : 'Wildcard pick';
}

export function findYourGuild(request: string, pool: MockProfile[], user: DemoUser, count = 5): MatchResult {
  const text = request.toLowerCase().replace(/[’']/g, '').trim();
  const interests = Object.entries(interestWords)
    .filter(([interest, words]) => hasWord(text, interest) || words.some((word) => hasWord(text, word)))
    .map(([interest]) => interest);
  const styles = (Object.entries(styleWords) as Array<[StyleWord, string[]]>)
    .filter(([style, words]) => hasWord(text, style.toLowerCase()) || words.some((word) => hasWord(text, word)))
    .map(([style]) => style);
  const age = readAge(text);
  const saidNow = nowWords.filter((word) => hasWord(text, word));
  const wantsNow = saidNow.length > 0;
  const phrases = [
    ...Object.keys(interestWords),
    ...Object.values(interestWords).flat(),
    ...Object.keys(styleWords).map((style) => style.toLowerCase()),
    ...Object.values(styleWords).flat(),
    ...nowWords,
  ];
  const known = new Set(phrases.flatMap((phrase) => phrase.split(/[^a-z]+/)));
  const extraWords = Array.from(
    new Set(text.split(/[^a-z]+/).filter((word) => word.length >= 4 && !stopWords.has(word) && !known.has(word))),
  );

  const understood = [
    ...interests,
    ...styles,
    ...(age ? [age.label] : []),
    ...(wantsNow ? ['free now'] : []),
  ];

  const scored: Match[] = pool.map((profile) => {
    const reasons: string[] = [];
    let score = 0;
    for (const interest of interests) {
      if (profile.interests.includes(interest)) {
        score += 3;
        reasons.push(`Into ${interest}`);
      }
    }
    const theirStyles = profile.styleWords;
    for (const style of styles) {
      if (theirStyles.includes(style)) {
        score += 3;
        reasons.push(`${style} style`);
      }
    }
    if (age) {
      if (age.fits(profile.age)) {
        score += 2;
        reasons.push(`${profile.age}, ${age.phrase}`);
      } else {
        score -= 2;
      }
    }
    if (wantsNow && profile.vibe) {
      const vibe = profile.vibe.toLowerCase();
      score += saidNow.some((word) => hasWord(vibe, word)) ? 3 : 2;
      reasons.push(`Free now: “${profile.vibe}”`);
    }
    const story = `${profile.bio} ${profile.bounty} ${profile.vibe ?? ''}`.toLowerCase();
    const said = extraWords.filter((word) => hasWord(story, word)).slice(0, 2);
    for (const word of said) {
      score += 1;
      reasons.push(`Mentions “${word}”`);
    }
    return { profile, score, reasons };
  });

  const overlap = (profile: MockProfile) => overlapScore(user.interests, profile.interests);
  const byFit = [...scored].sort((a, b) => b.score - a.score || overlap(b.profile) - overlap(a.profile));
  const fits = byFit.filter((match) => match.score > 0);
  const fill = byFit
    .filter((match) => match.score <= 0)
    .map((match) => ({
      ...match,
      reasons: [sharedReason(match.profile, user)],
    }));
  return { matches: [...fits, ...fill].slice(0, count), understood };
}
