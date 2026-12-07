import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mockProfiles, seededScenes } from '../data/mockData.ts';
import { createInitialDemo, discoverProfiles } from './demoState.ts';
import { sceneMoods, sceneSettings } from '../data/scenes.ts';
import { isBlockedText, limitedUntil, SCENE_LINE_MAX, nextScene, offeredSettings, rankScenes, sceneNeeds, scenesToMake, sharedLabel } from './scenes.ts';

const locals = mockProfiles.filter((profile) => !profile.isExplorer);
const day = (text: string) => new Date(`${text}T12:00:00`).getTime();

describe('scene data', () => {
  it('gives every local a scene from the catalog', () => {
    const moods = sceneMoods.map((option) => option.name);
    const settings = sceneSettings.map((option) => option.name);
    for (const profile of locals) {
      assert.ok(profile.scene, profile.name);
      assert.ok(profile.scene && moods.includes(profile.scene.mood), profile.name);
      assert.ok(profile.scene && settings.includes(profile.scene.setting), profile.name);
      assert.ok(profile.scene && !isBlockedText(profile.scene.line), profile.name);
    }
  });
});

describe('scene prompts', () => {
  it('give every setting a question and an example line that passes the guard', () => {
    for (const option of sceneSettings) {
      assert.ok(option.prompt && option.example, option.name);
      assert.ok(option.example && option.example.length <= SCENE_LINE_MAX, option.name);
      assert.ok(option.example && !isBlockedText(option.example), option.name);
    }
  });
});

describe('limited-time scenes', () => {
  it('are offered only inside their dates', () => {
    const december = offeredSettings(day('2026-12-06')).map((option) => option.name);
    assert.ok(december.includes('Holiday Chalet'));
    assert.ok(december.includes("New Year's Sparkle"));
    const november = offeredSettings(day('2026-11-20')).map((option) => option.name);
    assert.ok(!november.includes("New Year's Sparkle"));
    const january = offeredSettings(day('2027-01-04')).map((option) => option.name);
    assert.ok(!january.includes("New Year's Sparkle"));
    assert.ok(january.includes('Holiday Chalet'));
    const spring = offeredSettings(day('2027-03-01')).map((option) => option.name);
    assert.ok(!spring.includes('Holiday Chalet'));
    assert.ok(spring.includes('A free Saturday'));
  });

  it('show a badge date only while running', () => {
    assert.equal(limitedUntil('Holiday Chalet', day('2026-12-06')), 'Until Jan 5');
    assert.equal(limitedUntil('Holiday Chalet', day('2027-02-01')), null);
    assert.equal(limitedUntil('Ideal 1st date', day('2026-12-06')), null);
  });
});

describe('isBlockedText', () => {
  it('blocks body, skin, background, and type words', () => {
    for (const text of ['with a curvy girl', 'skin tone', 'Asian', 'black men', 'my type', 'exotic', 'muscular']) {
      assert.ok(isBlockedText(text), text);
    }
  });

  it('allows everyday scene words', () => {
    for (const text of ['Hot coffee, slow walk', 'a short walk', 'feet up by the fire', 'black coffee', 'a beautiful view', '']) {
      assert.ok(!isBlockedText(text), text);
    }
  });
});

describe('rankScenes', () => {
  it('shows nobody until you make a scene', () => {
    assert.deepEqual(rankScenes(locals, []), []);
  });

  it('shows only people in settings you made, grouped by your scenes, same mood first', () => {
    const groups = rankScenes(locals, [
      { mood: 'Intimate', setting: 'Ideal 1st date', line: '' },
      { mood: 'Electric', setting: "New Year's Sparkle", line: '' },
    ]);
    assert.deepEqual(
      groups.map((group) => group.mine.setting),
      ['Ideal 1st date', "New Year's Sparkle"],
    );
    for (const group of groups) {
      assert.ok(group.matches.length > 0, group.mine.setting);
      for (const match of group.matches) {
        assert.equal(match.scene.setting, group.mine.setting);
      }
      const moods = group.matches.map((match) => match.sharesMood);
      assert.deepEqual(moods, [...moods].sort((left, right) => Number(right) - Number(left)));
    }
    const first = groups[0]?.matches[0];
    assert.ok(first && first.sharesMood);
    assert.equal(first && sharedLabel(first), 'Same mood as yours');
  });

  it('gives every catalog setting at least one local to see', () => {
    for (const option of sceneSettings.filter((setting) => !setting.name.startsWith('Summer'))) {
      assert.ok(locals.some((profile) => profile.scene?.setting === option.name), option.name);
    }
  });
});

describe('starter scenes', () => {
  it('leave every scene on offer with someone you can find at the start', () => {
    const pool = discoverProfiles({ ...createInitialDemo(), activeTrack: 'Make a Scene' });
    for (const option of sceneSettings.filter((setting) => !setting.name.startsWith('Summer'))) {
      assert.ok(pool.some((profile) => profile.scene?.setting === option.name), option.name);
    }
  });

  it('each show someone you can find, with a matching mood', () => {
    const pool = discoverProfiles({ ...createInitialDemo(), activeTrack: 'Make a Scene' });
    for (const group of rankScenes(pool, seededScenes)) {
      assert.ok(group.matches[0]?.sharesMood, group.mine.setting);
    }
  });
});

describe('scenes to make', () => {
  const pool = discoverProfiles({ ...createInitialDemo(), activeTrack: 'Make a Scene' });
  const december = day('2026-12-07');

  it('lists every scene on offer you have not made, limited-time first', () => {
    const list = scenesToMake(pool, seededScenes, december);
    const offered = offeredSettings(december).map((option) => option.name);
    assert.equal(list.length, offered.length - seededScenes.length);
    assert.ok(list.every((item) => !seededScenes.some((scene) => scene.setting === item.setting)));
    const limited = list.map((item) => item.limited);
    assert.deepEqual(limited, [...limited].sort((left, right) => Number(right) - Number(left)));
  });

  it('never offers a limited-time scene outside its dates', () => {
    assert.ok(scenesToMake(pool, [], day('2027-03-01')).every((item) => !item.limited));
  });

  it('points the callout at the scene with the most people waiting', () => {
    const next = nextScene(pool, seededScenes, december);
    assert.ok(next && next.waiting > 0);
    const most = Math.max(...scenesToMake(pool, seededScenes, december).map((item) => item.waiting));
    assert.equal(next && next.waiting, most);
  });

  it('flags a scene with no line, and a limited-time scene that ended', () => {
    assert.equal(sceneNeeds({ mood: 'Playful', setting: 'After work', line: '' }, december), 'line');
    assert.equal(sceneNeeds({ mood: 'Playful', setting: 'After work', line: 'Tacos' }, december), null);
    assert.equal(sceneNeeds({ mood: 'Electric', setting: "New Year's Sparkle", line: 'Toast' }, day('2027-02-01')), 'ended');
  });
});
