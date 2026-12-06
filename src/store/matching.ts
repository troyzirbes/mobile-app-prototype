import type { DateRange, DemoUser, MockProfile, SearchTrack, StyleCategory } from '../types/demo';

export function isAdult(age: number): boolean {
  return age >= 21;
}

export function isMutualMatch(user: DemoUser, profile: MockProfile): boolean {
  if (!isAdult(user.age) || !isAdult(profile.age)) {
    return false;
  }
  const agesFit =
    profile.age >= user.ageRange.min &&
    profile.age <= user.ageRange.max &&
    user.age >= profile.ageRange.min &&
    user.age <= profile.ageRange.max;
  const identitiesFit =
    profile.seeking.includes(user.identity) && user.seeking.includes(profile.identity);
  return agesFit && identitiesFit;
}

export function rangesOverlap(userRange: DateRange | null, profile: MockProfile): boolean {
  if (!profile.explorerWindow || !userRange?.startDate || !userRange.endDate) {
    return false;
  }
  const { startDate, endDate } = profile.explorerWindow;
  return userRange.startDate <= endDate && startDate <= userRange.endDate;
}

export function overlapScore(userInterests: string[], profileInterests: string[]): number {
  const universe = new Set([...userInterests, ...profileInterests]);
  if (universe.size === 0) {
    return 0;
  }
  const shared = profileInterests.filter((interest) => userInterests.includes(interest)).length;
  return Math.round((shared / universe.size) * 100);
}

export function hashString(value: string): number {
  let hash = 0;
  for (const char of value) {
    hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  }
  return hash;
}

export function seededOrder<T extends { id: string }>(items: T[], salt: number): T[] {
  return [...items].sort(
    (left, right) => hashString(`${salt}:${left.id}`) - hashString(`${salt}:${right.id}`),
  );
}

export function partnerChoice(profileId: string, questionIndex: number, optionCount: number): number {
  if (optionCount <= 0) {
    return 0;
  }
  return hashString(`${profileId}:${questionIndex}`) % optionCount;
}

export function profileStyles(profile: MockProfile): StyleCategory[] {
  const styles = profile.styleCategories ?? [profile.styleCategory];
  return styles.includes(profile.styleCategory) ? styles : [profile.styleCategory, ...styles];
}

export function filterProfilesForTrack(
  profiles: MockProfile[],
  user: DemoUser,
  track: SearchTrack,
  aestheticStyle: StyleCategory | 'All',
  explorerDateRange: DateRange | null,
  randomSalt: number,
  busyIds: string[],
): MockProfile[] {
  const busy = new Set(busyIds);
  let pool = profiles.filter(
    (profile) => isMutualMatch(user, profile) && !busy.has(profile.id),
  );
  if (track === 'Location') {
    pool = pool.filter(
      (profile) => profile.isExplorer && rangesOverlap(explorerDateRange, profile),
    );
  } else {
    pool = pool.filter((profile) => !profile.isExplorer);
  }
  if (track === 'Aesthetic' && aestheticStyle !== 'All') {
    pool = pool.filter((profile) => profileStyles(profile).includes(aestheticStyle));
  }
  if (track === 'Adventure') {
    return seededOrder(pool, randomSalt);
  }
  if (track === 'Common Ground') {
    return [...pool].sort(
      (left, right) =>
        overlapScore(user.interests, right.interests) -
        overlapScore(user.interests, left.interests),
    );
  }
  return pool;
}

// The hobbies Common Ground filters by. Bounty tags use the same words.
export const commonGroundHobbies = ['climbing', 'cooking', 'live music', 'night markets', 'museums'];

// A plan someone is already up for (their date bounty) that relates to this hobby.
export function planMatches(profile: MockProfile, hobby: string): boolean {
  return profile.bountyTags.includes(hobby);
}

// Common Ground: they share the hobby, or they have a plan that relates to it.
export function sharesGround(profile: MockProfile, hobby: string): boolean {
  return profile.interests.includes(hobby) || planMatches(profile, hobby);
}

// Free-text search across what someone has written and picked.
export function matchesText(profile: MockProfile, text: string): boolean {
  const query = text.trim().toLowerCase();
  if (!query) {
    return true;
  }
  return (
    profile.name.toLowerCase().includes(query) ||
    profile.bio.toLowerCase().includes(query) ||
    profile.styleCategory.toLowerCase().includes(query) ||
    profile.interests.some((interest) => interest.includes(query)) ||
    profile.bounty.toLowerCase().includes(query) ||
    profile.bountyTags.some((tag) => tag.includes(query))
  );
}

export type GroundMatch = {
  profile: MockProfile;
  // The picked hobbies they share, through their interests or their plan, in pick order.
  shared: string[];
  // Their date bounty relates to a picked hobby, or mentions the typed words.
  hasPlan: boolean;
  // They're online now (they've posted a live status).
  isLive: boolean;
};

// Common Ground feed: people who share at least one picked hobby (or, with none picked,
// who match the typed words), ranked by hobbies shared, then a matching plan, then live now.
export function rankCommonGround(pool: MockProfile[], hobbies: string[], text: string): GroundMatch[] {
  const query = text.trim().toLowerCase();
  if (hobbies.length === 0 && !query) {
    return [];
  }
  return pool
    .filter((profile) => matchesText(profile, query))
    .map((profile) => {
      const shared = hobbies.filter((hobby) => sharesGround(profile, hobby));
      const planByHobby = hobbies.some((hobby) => planMatches(profile, hobby));
      const planByText =
        query.length > 0 &&
        (profile.bounty.toLowerCase().includes(query) || profile.bountyTags.some((tag) => tag.includes(query)));
      return { profile, shared, hasPlan: planByHobby || planByText, isLive: Boolean(profile.vibe) };
    })
    .filter((match) => hobbies.length === 0 || match.shared.length > 0)
    .sort(
      (left, right) =>
        right.shared.length - left.shared.length ||
        Number(right.hasPlan) - Number(left.hasPlan) ||
        Number(right.isLive) - Number(left.isLive) ||
        left.profile.name.localeCompare(right.profile.name),
    );
}

// "night markets" → "Night Markets", for chips and labels.
export function hobbyLabel(hobby: string): string {
  return hobby.replace(/\b\w/g, (letter) => letter.toUpperCase());
}
