import { sceneMoods, sceneSettings, type SceneOption } from '../data/scenes';
import type { MockProfile, Scene } from '../types/demo';

// Make a Scene: people connect over a dream date moment (a mood, a setting, and a line),
// not over how they look.

// Words that describe someone's body or background instead of the moment.
// A scene line containing any of them can't be saved; a gentle note explains why.
// Everyday words that are mostly about places ("hot coffee", "a short walk", "feet up") are left out.
const blockedWords = [
  // Body, height, weight, and physical features
  'height', 'weight', 'weighs', 'skinny', 'slim', 'slender', 'fat', 'chubby', 'curvy', 'curves', 'thick',
  'petite', 'plus size', 'plus-size', 'muscle', 'muscles', 'muscular', 'buff', 'ripped', 'jacked', 'abs',
  'six pack', 'dad bod', 'body', 'bodies', 'physique', 'chest', 'butt', 'booty', 'breasts', 'boobs', 'hips',
  'waist', 'blue eyes', 'blonde', 'blond', 'brunette', 'redhead', 'ginger', 'bald', 'hairy',
  // Skin tone
  'skin', 'skin tone', 'complexion', 'pale', 'dark skinned', 'light skinned', 'fair skinned',
  // Race, ethnicity, nationality, and background
  'race', 'racial', 'ethnic', 'ethnicity', 'nationality', 'heritage', 'descent',
  'asian', 'latino', 'latina', 'latinx', 'hispanic', 'african', 'caucasian', 'european', 'arab', 'indian',
  'middle eastern', 'indigenous', 'islander', 'pacific islander', 'mixed race', 'biracial',
  // Fetish and "type" language
  'exotic', 'fetish', 'kink', 'kinky', 'my type', 'lookalike',
];

// Color words are fine for things ("black coffee"), but not as a way to describe people.
const peopleWords = 'man|men|woman|women|guy|guys|girl|girls|boy|boys|people|person|dude|dudes|lady|ladies';
const colorOfPeople = new RegExp(`\\b(black|white|brown|yellow|red|dark|light)\\s+(${peopleWords})\\b`);

export const SCENE_LINE_MAX = 80;

function normalize(text: string): string {
  return text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z&\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function hasPhrase(text: string, phrase: string): boolean {
  return new RegExp(`(^|[\\s-])${phrase.replace(/[-]/g, '\\-')}($|[\\s-])`).test(text);
}

// True when text describes bodies or backgrounds instead of the moment.
export function isBlockedText(text: string): boolean {
  const value = normalize(text);
  if (!value) {
    return false;
  }
  return colorOfPeople.test(value) || blockedWords.some((word) => hasPhrase(value, word));
}

// Today's date as YYYY-MM-DD in local time, so date windows compare as plain strings.
function localDay(now: number): string {
  const date = new Date(now);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Everyday options are always offered; limited-time ones only inside their dates.
export function isOffered(option: SceneOption, now = Date.now()): boolean {
  if (!option.limited) {
    return true;
  }
  const today = localDay(now);
  return today >= option.limited.startDate && today <= option.limited.endDate;
}

export function offeredMoods(now = Date.now()): SceneOption[] {
  return sceneMoods.filter((option) => isOffered(option, now));
}

export function offeredSettings(now = Date.now()): SceneOption[] {
  return sceneSettings.filter((option) => isOffered(option, now));
}

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "Until Jan 5" when this setting is a limited-time scene running now; otherwise null.
export function limitedUntil(settingName: string, now = Date.now()): string | null {
  const option = sceneSettings.find((item) => item.name === settingName);
  if (!option?.limited || !isOffered(option, now)) {
    return null;
  }
  const [, month, day] = option.limited.endDate.split('-').map(Number);
  return `Until ${monthNames[(month ?? 1) - 1] ?? ''} ${day ?? ''}`.trim();
}

export type SceneMatch = {
  profile: MockProfile;
  scene: Scene;
  sharesMood: boolean;
};

// How well their scene meets your best-matching one: same setting counts most, then same mood.

// Balance: you see someone's scene only for a setting you've made yourself.
// Grouped by your scenes in your order; within each, the same mood first, then first names A to Z.
// Never popularity or looks.
export type SceneGroup = { mine: Scene; matches: SceneMatch[] };

export function rankScenes(pool: MockProfile[], mine: Scene[]): SceneGroup[] {
  return mine.map((own) => ({
    mine: own,
    matches: pool
      .flatMap((profile) =>
        profile.scene && profile.scene.setting === own.setting
          ? [{ profile, scene: profile.scene, sharesMood: profile.scene.mood === own.mood }]
          : [],
      )
      .sort(
        (left, right) =>
          Number(right.sharesMood) - Number(left.sharesMood) || left.profile.name.localeCompare(right.profile.name),
      ),
  }));
}

// What the card says about how their scene meets yours.
export function sharedLabel(match: SceneMatch): string | null {
  return match.sharesMood ? 'Same mood as yours' : null;
}

export type SceneSuggestion = { setting: string; waiting: number; limited: boolean };

// Your scenes tab, "Make a new scene": every scene on offer you haven't made, with how many people
// you'd see by making it. Limited-time ones first (they won't last), then most people, then catalog order.
export function scenesToMake(pool: MockProfile[], mine: Scene[], now = Date.now()): SceneSuggestion[] {
  const made = new Set(mine.map((scene) => scene.setting));
  return offeredSettings(now)
    .filter((option) => !made.has(option.name))
    .map((option) => ({
      setting: option.name,
      waiting: pool.filter((profile) => profile.scene?.setting === option.name).length,
      limited: Boolean(option.limited),
    }))
    .sort((left, right) => Number(right.limited) - Number(left.limited) || right.waiting - left.waiting);
}

// Your matches tab, the callout: the one scene that would show you the most new people.
// Ties go to limited-time scenes. None when every scene with people waiting is already yours.
export function nextScene(pool: MockProfile[], mine: Scene[], now = Date.now()): SceneSuggestion | null {
  const best = [...scenesToMake(pool, mine, now)]
    .filter((suggestion) => suggestion.waiting > 0)
    .sort((left, right) => right.waiting - left.waiting || Number(right.limited) - Number(left.limited));
  return best[0] ?? null;
}

// A nudge on one of your scenes, when it needs an update: no line yet, or a limited-time scene that ended.
export function sceneNeeds(scene: Scene, now = Date.now()): 'line' | 'ended' | null {
  const option = sceneSettings.find((item) => item.name === scene.setting);
  if (option?.limited && !isOffered(option, now)) {
    return 'ended';
  }
  return scene.line.trim() === '' ? 'line' : null;
}
