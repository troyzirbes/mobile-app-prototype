import { styleWordGroups, type MockProfile, type StyleWord } from '../types/demo';

// Aesthetic finds people by the style they chose: never by bodies, features, or backgrounds.
// See docs/briefs/aesthetic.md for the guardrails this file enforces.

export const allStyleWords: StyleWord[] = styleWordGroups.flatMap((group) => [...group.words]);

// Words that ask about someone's body or background rather than their style.
// A search containing any of them returns nobody, with a gentle note instead.
const blockedWords = [
  // Body, height, weight, and physical features
  'tall', 'short', 'height', 'heights', 'weight', 'weighs', 'thin', 'skinny', 'slim', 'slender', 'lean', 'fat',
  'chubby', 'curvy', 'curves', 'thick', 'petite', 'plus size', 'plus-size', 'muscle', 'muscles', 'muscular',
  'buff', 'ripped', 'jacked', 'abs', 'six pack', 'dad bod', 'body', 'bodies', 'build', 'figure', 'physique',
  'chest', 'legs', 'butt', 'booty', 'breasts', 'boobs', 'hips', 'waist', 'feet', 'lips', 'face', 'eyes',
  'blue eyes', 'blonde', 'blond', 'brunette', 'redhead', 'ginger', 'bald', 'hairy',
  'hot', 'sexy', 'attractive', 'beautiful', 'handsome', 'pretty', 'cute', 'ugly',
  // Skin tone
  'skin', 'skin tone', 'complexion', 'pale', 'tan', 'tanned', 'dark skinned', 'light skinned', 'fair skinned',
  // Race, ethnicity, nationality, and background
  'race', 'racial', 'ethnic', 'ethnicity', 'nationality', 'heritage', 'background', 'descent', 'origin',
  'asian', 'latino', 'latina', 'latinx', 'hispanic', 'african', 'caucasian', 'european', 'arab', 'indian',
  'middle eastern', 'native', 'indigenous', 'islander', 'pacific islander', 'mixed race', 'biracial',
  // Fetish and "type" language
  'exotic', 'fetish', 'kink', 'kinky', 'my type', 'lookalike', 'looks like',
];

// Color words are fine for clothes ("black hoodie"), but not as a way to describe people.
const peopleWords = 'man|men|woman|women|guy|guys|girl|girls|boy|boys|people|person|dude|dudes|lady|ladies';
const colorOfPeople = new RegExp(`\\b(black|white|brown|yellow|red|dark|light)\\s+(${peopleWords})\\b`);

function normalize(text: string): string {
  return text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z&\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function hasPhrase(text: string, phrase: string): boolean {
  return new RegExp(`(^|[\\s-])${phrase.replace(/[-]/g, '\\-')}($|[\\s-])`).test(text);
}

// True when a search asks about bodies or backgrounds instead of style.
export function isBlockedSearch(text: string): boolean {
  const query = normalize(text);
  if (!query) {
    return false;
  }
  return colorOfPeople.test(query) || blockedWords.some((word) => hasPhrase(query, word));
}

// Aesthetic search reads only what a person chose to say about their look:
// their style words, their photo caption, and their style quote.
export function matchesStyleText(profile: MockProfile, text: string): boolean {
  const query = normalize(text);
  if (!query) {
    return true;
  }
  const said = [...profile.styleWords, profile.photoPrompt ?? '', profile.styleQuote ?? ''].map(normalize);
  return said.some((phrase) => phrase.includes(query));
}

export type StyleMatch = {
  profile: MockProfile;
  // The picked style words they chose for themselves, in pick order.
  shared: StyleWord[];
};

// Calm order: no popularity or attractiveness, just first names A to Z.
function calmOrder(left: MockProfile, right: MockProfile): number {
  return left.name.localeCompare(right.name);
}

// Who appears for the picked style words and typed text, best overlap first.
// No picks and no text shows everyone in calm order.
export function rankAesthetic(pool: MockProfile[], picked: StyleWord[], typed: string): StyleMatch[] {
  if (isBlockedSearch(typed)) {
    return [];
  }
  return pool
    .filter((profile) => matchesStyleText(profile, typed))
    .map((profile) => ({ profile, shared: picked.filter((word) => profile.styleWords.includes(word)) }))
    .filter((match) => picked.length === 0 || match.shared.length > 0)
    .sort((left, right) => right.shared.length - left.shared.length || calmOrder(left.profile, right.profile));
}

export function isStyleWord(word: string): word is StyleWord {
  return allStyleWords.some((style) => style === word);
}
