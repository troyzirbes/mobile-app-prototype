// Carries older saved demos forward when the shape of saved state changes.
// Version 1 (Dec 5, 2026): "learningStageQueue" became "exploringQueue".
// Version 2 (Dec 5, 2026): your own "vibe" status was removed (no screen set it).
// Version 3 (Dec 6, 2026): Commonalities and Activities merged into Common Ground.
export const SAVE_VERSION = 3;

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
  return saved;
}
