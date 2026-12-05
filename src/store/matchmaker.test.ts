import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { demoUser, mockProfiles } from '../data/mockData.ts';
import { findYourGuild } from './matchmaker.ts';

const locals = mockProfiles.filter((profile) => !profile.isExplorer);
const names = (request: string) => findYourGuild(request, locals, demoUser).matches.map((match) => match.profile.name);

describe('findYourGuild', () => {
  it('always gathers five people when the pool has them', () => {
    assert.equal(findYourGuild('someone kind', locals, demoUser).matches.length, 5);
    assert.equal(findYourGuild('', locals, demoUser).matches.length, 5);
  });

  it('puts people who share the asked-for interest first, with a reason', () => {
    const result = findYourGuild('a guy who loves museums and art', locals, demoUser);
    assert.deepEqual(result.understood, ['museums']);
    for (const match of result.matches.slice(0, 3)) {
      assert.ok(match.profile.interests.includes('museums'));
      assert.ok(match.reasons.includes('Into museums'));
    }
  });

  it('reads style words and ages', () => {
    const result = findYourGuild('sporty, in his 30s', locals, demoUser);
    assert.deepEqual(result.understood, ['Athletic', '30s']);
    const top = result.matches[0];
    assert.ok(top);
    assert.ok(top.profile.age >= 30 && top.profile.age < 40);
    assert.ok(top.reasons.includes('Athletic style'));
  });

  it('favors people with a live status when you want to meet tonight', () => {
    const top = findYourGuild('live music tonight', locals, demoUser).matches[0];
    assert.equal(top?.profile.name, 'Chris Lang');
  });

  it('fills the guild with shared interests when nothing matches the words', () => {
    const result = findYourGuild('zzzz', locals, demoUser);
    assert.deepEqual(result.understood, []);
    assert.equal(result.matches.length, 5);
    assert.ok(result.matches.every((match) => match.reasons.length === 1));
  });

  it('never includes anyone outside the pool it was given', () => {
    const pool = locals.slice(0, 3);
    assert.equal(findYourGuild('climbing', pool, demoUser).matches.length, 3);
    assert.ok(!names('climbing').includes('Rafael Ortiz'));
  });
});
