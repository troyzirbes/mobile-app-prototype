import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mockProfiles } from '../data/mockData.ts';
import { sceneMoods, sceneSettings } from '../data/scenes.ts';
import { allStyleWords } from '../types/demo.ts';
import { isBlockedText, limitedUntil, SCENE_LINE_MAX, offeredSettings, rankScenes, sharedLabel } from './scenes.ts';

const locals = mockProfiles.filter((profile) => !profile.isExplorer);
const day = (text: string) => new Date(`${text}T12:00:00`).getTime();

describe('scene data', () => {
  it('gives every local a scene from the catalog and one to three style words', () => {
    const moods = sceneMoods.map((option) => option.name);
    const settings = sceneSettings.map((option) => option.name);
    assert.equal(allStyleWords.length, 14);
    for (const profile of locals) {
      assert.ok(profile.scene, profile.name);
      assert.ok(profile.scene && moods.includes(profile.scene.mood), profile.name);
      assert.ok(profile.scene && settings.includes(profile.scene.setting), profile.name);
      assert.ok(profile.scene && !isBlockedText(profile.scene.line), profile.name);
      assert.ok(profile.styleWords.length >= 1 && profile.styleWords.length <= 3, profile.name);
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
  it('lists every local A to Z before you have a scene', () => {
    const ranked = rankScenes(locals, []);
    assert.equal(ranked.length, locals.length);
    const names = ranked.map((match) => match.profile.name);
    assert.deepEqual(names, [...names].sort((left, right) => left.localeCompare(right)));
  });

  it('puts your setting first, then your mood', () => {
    const ranked = rankScenes(locals, [{ mood: 'Intimate', setting: 'Ideal 1st date', line: '' }]);
    const first = ranked[0];
    assert.ok(first && first.sharesSetting && first.sharesMood);
    assert.equal(first && sharedLabel(first), 'Same scene as yours');
    const firstMoodOnly = ranked.findIndex((match) => !match.sharesSetting && match.sharesMood);
    const lastSetting = ranked.map((match) => match.sharesSetting).lastIndexOf(true);
    assert.ok(firstMoodOnly > lastSetting);
  });

  it('matches against the best of several scenes', () => {
    const ranked = rankScenes(locals, [
      { mood: 'Intimate', setting: 'Ideal 1st date', line: '' },
      { mood: 'Electric', setting: "New Year's Sparkle", line: '' },
    ]);
    const nico = ranked.find((match) => match.profile.id === 'nico-alvarez');
    assert.ok(nico && nico.sharesSetting && nico.sharesMood);
  });
});
