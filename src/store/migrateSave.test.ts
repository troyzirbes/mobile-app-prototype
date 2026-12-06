import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { migrateSave } from './migrateSave.ts';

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
      Aesthetic: { selected: ['Athletic'], typed: '' },
      'Common Ground': { selected: ['climbing', 'cooking', 'museums'], typed: 'tonight' },
    });
  });

  it('leaves current saves alone', () => {
    const current = { activeTrack: 'Location', activeScreen: 'Home', trackPicks: {} };
    assert.deepEqual(migrateSave(current, 3), current);
  });
});
