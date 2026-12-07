import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { seededScenes } from '../data/mockData.ts';
import { migrateSave, SAVE_VERSION } from './migrateSave.ts';

describe('migrateSave', () => {
  it('moves Commonalities and Activities saves onto Common Ground', () => {
    const saved = migrateSave(
      {
        activeTrack: 'Activities',
        activeScreen: 'Commonalities',
        trackPicks: {
          Aesthetic: { selected: ['Athletic'], typed: '' },
          Commonalities: { selected: ['climbing', 'cooking'], typed: '' },
          Activities: { selected: ['cooking', 'museums', 'live music'], typed: 'tonight' },
        },
      },
      2,
    );
    assert.equal(saved.activeTrack, 'Common Ground');
    assert.equal(saved.activeScreen, 'Common Ground');
    assert.deepEqual(saved.trackPicks, {
      'Common Ground': { selected: ['climbing', 'cooking', 'museums'], typed: 'tonight' },
    });
  });

  it('leaves current saves alone', () => {
    const current = { activeTrack: 'Location', activeScreen: 'Home', trackPicks: {} };
    assert.deepEqual(migrateSave(current, SAVE_VERSION), current);
  });
});

describe('migrateSave to Make a Scene', () => {
  it('moves Aesthetic saves onto Make a Scene and drops the look-book settings', () => {
    const saved = migrateSave(
      {
        activeTrack: 'Aesthetic',
        activeScreen: 'Aesthetic',
        aestheticStyle: 'Athletic',
        aestheticView: 'grid',
        trackPicks: { Aesthetic: { selected: ['High-Fashion'], typed: 'coat' }, Location: { selected: [], typed: 'park' } },
      },
      3,
    );
    assert.equal(saved.activeTrack, 'Make a Scene');
    assert.equal(saved.activeScreen, 'Make a Scene');
    assert.equal('aestheticStyle' in saved, false);
    assert.equal('aestheticView' in saved, false);
    assert.deepEqual(saved.trackPicks, { Location: { selected: [], typed: 'park' } });
  });
});

describe('migrateSave to several scenes', () => {
  it('turns your one saved scene into a list', () => {
    const scene = { mood: 'Intimate', setting: 'Holiday Chalet', line: 'One candle' };
    assert.deepEqual(migrateSave({ myScene: scene }, 5), { myScenes: [scene] });
  });
});

describe('migrateSave to starter scenes', () => {
  it('gives a saved demo with no scenes the two starter scenes, once', () => {
    assert.deepEqual(migrateSave({ myScenes: [] }, 7), { myScenes: seededScenes });
    assert.deepEqual(migrateSave({ myScene: null }, 5), { myScenes: seededScenes });
    assert.deepEqual(migrateSave({ myScenes: [] }, 8), { myScenes: [] });
  });

  it('keeps scenes you already made', () => {
    const mine = { mood: 'Electric', setting: "New Year's Sparkle", line: '' };
    assert.deepEqual(migrateSave({ myScenes: [mine] }, 7), { myScenes: [mine] });
  });
});

describe('migrateSave to occasions', () => {
  it('drops your scenes in retired settings and keeps the rest', () => {
    const kept = { mood: 'Electric', setting: "New Year's Sparkle", line: '' };
    const retired = { mood: 'Intimate', setting: 'Candlelit Booth', line: '' };
    assert.deepEqual(migrateSave({ myScenes: [retired, kept] }, 6), { myScenes: [kept] });
  });
});
