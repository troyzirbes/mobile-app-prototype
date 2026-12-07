import { seededScenes } from '../data/mockData';

// Carries older saved demos forward when the shape of saved state changes.
// Version 1 (Dec 5, 2026): "learningStageQueue" became "exploringQueue".
// Version 2 (Dec 5, 2026): your own "vibe" status was removed (no screen set it).
// Version 3 (Dec 6, 2026): Commonalities and Activities merged into Common Ground.
// Version 4 (Dec 6, 2026): Aesthetic moved to 14 self-chosen style words; the unused style filter was removed.
// Version 5 (Dec 6, 2026): Make a Scene replaced Aesthetic; its picks and view setting were dropped.
// Version 6 (Dec 6, 2026): you can make several scenes, so "myScene" became the list "myScenes".
// Version 7 (Dec 6, 2026): everyday scenes became occasions (Ideal 1st date, After work, ...);
// your scenes in the retired settings were dropped, since they can't be edited any more.
// Version 8 (Dec 7, 2026): the demo starts with two scenes (Ideal 1st date, After work);
// saved demos with no scenes get them once.
export const SAVE_VERSION = 8;

const retiredSettings = ['Candlelit Booth', 'Rooftop Dusk', 'Late-Night Diner', 'Mountain Morning', 'Rainy Day Vinyl'];

// Old Aesthetic tags that became or were folded into one of the new style words.
const renamedStyles: Record<string, string> = { Alternative: 'Alt & Inked', 'High-Fashion': 'Tailored' };
const keptStyles = ['Athletic', 'Minimalist', 'Outdoorsy'];

type Picks = { selected?: string[]; typed?: string };

const MAX_PICKS = 3;

function mergedTrack(value: unknown): unknown {
  return value === 'Commonalities' || value === 'Activities' ? 'Common Ground' : value;
}

export function migrateSave(persisted: unknown, version: number): Record<string, unknown> {
  const saved: Record<string, unknown> = typeof persisted === 'object' && persisted !== null ? { ...persisted } : {};
  if (version < 1 && 'learningStageQueue' in saved) {
    saved.exploringQueue = saved.learningStageQueue;
    delete saved.learningStageQueue;
  }
  if (version < 2) {
    delete saved.vibe;
  }
  if (version < 3) {
    saved.activeTrack = mergedTrack(saved.activeTrack);
    saved.activeScreen = mergedTrack(saved.activeScreen);
    const picks = saved.trackPicks;
    if (typeof picks === 'object' && picks !== null) {
      const old: Record<string, Picks | undefined> = { ...picks };
      const both = [old.Commonalities, old.Activities];
      const selected = [...new Set(both.flatMap((entry) => entry?.selected ?? []))].slice(0, MAX_PICKS);
      const typed = both.map((entry) => entry?.typed ?? '').find((text) => text.trim()) ?? '';
      delete old.Commonalities;
      delete old.Activities;
      if (selected.length > 0 || typed) {
        old['Common Ground'] = { selected, typed };
      }
      saved.trackPicks = old;
    }
  }
  if (version < 4) {
    delete saved.aestheticStyle;
    const picks = saved.trackPicks;
    if (typeof picks === 'object' && picks !== null) {
      const all: Record<string, Picks | undefined> = { ...picks };
      const aesthetic = all.Aesthetic;
      if (aesthetic) {
        const selected = (aesthetic.selected ?? [])
          .map((tag) => renamedStyles[tag] ?? (keptStyles.includes(tag) ? tag : null))
          .filter((tag): tag is string => tag !== null);
        all.Aesthetic = { selected: [...new Set(selected)].slice(0, MAX_PICKS), typed: aesthetic.typed ?? '' };
      }
      saved.trackPicks = all;
    }
  }
  if (version < 5) {
    saved.activeTrack = saved.activeTrack === 'Aesthetic' ? 'Make a Scene' : saved.activeTrack;
    saved.activeScreen = saved.activeScreen === 'Aesthetic' ? 'Make a Scene' : saved.activeScreen;
    delete saved.aestheticView;
    const picks = saved.trackPicks;
    if (typeof picks === 'object' && picks !== null) {
      const all: Record<string, Picks | undefined> = { ...picks };
      delete all.Aesthetic;
      saved.trackPicks = all;
    }
  }
  if (version < 6) {
    const single = saved.myScene;
    saved.myScenes = typeof single === 'object' && single !== null ? [single] : [];
    delete saved.myScene;
  }
  if (version < 7 && Array.isArray(saved.myScenes)) {
    saved.myScenes = saved.myScenes.filter(
      (scene: unknown) =>
        !(typeof scene === 'object' && scene !== null && 'setting' in scene && retiredSettings.includes(String(scene.setting))),
    );
  }
  if (version < 8 && (!Array.isArray(saved.myScenes) || saved.myScenes.length === 0)) {
    saved.myScenes = seededScenes.map((scene) => ({ ...scene }));
  }
  return saved;
}
