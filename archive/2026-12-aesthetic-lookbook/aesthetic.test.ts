import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mockProfiles } from '../data/mockData.ts';
import { allStyleWords, isBlockedSearch, isStyleWord, matchesStyleText, rankAesthetic } from './aesthetic.ts';

const locals = mockProfiles.filter((profile) => !profile.isExplorer);

describe('Aesthetic style words', () => {
  it('has the 14 curated words, and every local chose one to three of them', () => {
    assert.equal(allStyleWords.length, 14);
    for (const profile of locals) {
      assert.ok(profile.styleWords.length >= 1 && profile.styleWords.length <= 3, profile.name);
      assert.ok(profile.styleWords.every(isStyleWord), profile.name);
      assert.ok(profile.styleQuote && profile.photoPrompt, profile.name);
    }
  });
});

describe('isBlockedSearch', () => {
  it('blocks body, skin, background, and type words', () => {
    for (const text of ['tall', 'Short guys', 'curvy', 'skin tone', 'Asian', 'pacific islander', 'black men', 'my type', 'exotic', 'muscular']) {
      assert.ok(isBlockedSearch(text), text);
    }
  });

  it('allows style words, including colors of clothes', () => {
    for (const text of ['Minimalist', 'tailored', 'black hoodie', 'Alt & Inked', 'dressed up', 'thrifted coats', '']) {
      assert.ok(!isBlockedSearch(text), text);
    }
  });
});

describe('rankAesthetic', () => {
  it('shows every local in A to Z order before anything is picked', () => {
    const ranked = rankAesthetic(locals, [], '');
    assert.equal(ranked.length, locals.length);
    const names = ranked.map((match) => match.profile.name);
    assert.deepEqual(names, [...names].sort((left, right) => left.localeCompare(right)));
  });

  it('ranks the most shared style words first and keeps only people with one', () => {
    const ranked = rankAesthetic(locals, ['Minimalist', 'Tailored', 'Monochrome'], '');
    assert.equal(ranked[0]?.profile.id, 'andre-brooks');
    assert.equal(ranked[0]?.shared.length, 3);
    assert.ok(ranked.every((match) => match.shared.length > 0));
  });

  it('searches only what people said about their look', () => {
    const felix = locals.find((profile) => profile.id === 'felix-navarro');
    assert.ok(felix && matchesStyleText(felix, 'thrifted'));
    assert.ok(felix && !matchesStyleText(felix, 'wardrobe assistant'));
    assert.ok(rankAesthetic(locals, [], 'dressed up').length > 0);
  });

  it('returns nobody for a blocked search, even with styles picked', () => {
    assert.equal(rankAesthetic(locals, ['Athletic'], 'tall').length, 0);
  });
});
