import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  allowDM,
  beginChallenge,
  createInitialDemo,
  disallowDM,
  discoverProfiles,
  reciprocateLike,
  sendLike,
  simulateIncomingLike,
} from './demoState.ts';
import { DAY_MS, ENERGY_LIKE, ENERGY_NOTE } from './energy.ts';

const now = 1_700_000_000_000;

describe('first download', () => {
  it('lands on a paid demo with two likes and no chats', () => {
    const initial = createInitialDemo(now);
    assert.equal(initial.activeScreen, 'Intro');
    assert.equal(initial.energyTokens, 8);
    assert.equal(initial.isPaidMember, true);
    assert.equal(initial.isIncognito, false);
    assert.equal(initial.blindAudition, false);
    assert.equal(initial.displaySize, 'default');
    assert.equal(initial.reduceMotion, false);
    assert.equal(initial.activeTrack, 'Commonalities');
    assert.deepEqual(
      initial.incomingLikes.map((profile) => profile.id),
      ['jordan-hale', 'andre-brooks'],
    );
    assert.equal(initial.learningStageQueue.length, 0);
    assert.equal(initial.activeChats.length, 0);
    assert.equal(initial.lastChallengeIssuedTimestamp, null);
    assert.equal(initial.vibe, null);
  });
});

describe('learning stage', () => {
  it('moves a reciprocated like into learning and keeps messaging closed', () => {
    const initial = createInitialDemo(now);
    const incoming = initial.incomingLikes[0];
    assert.ok(incoming);
    const step = reciprocateLike(initial, incoming.id, now);
    assert.equal(step.ok, true);
    assert.equal(step.data.energyTokens, initial.energyTokens);
    assert.equal(step.data.activeChats.length, 0);
    assert.equal(step.data.learningStageQueue[0]?.id, incoming.id);
    assert.equal(
      step.data.incomingLikes.some((profile) => profile.id === incoming.id),
      false,
    );
  });

  it('spends more energy for a note and still does not open a chat', () => {
    const initial = createInitialDemo(now);
    const step = sendLike(initial, 'sam-ellis', 'Sunday noodles?', now);
    assert.equal(step.ok, true);
    assert.equal(step.data.energyTokens, initial.energyTokens - ENERGY_NOTE);
    assert.equal(step.data.activeChats.length, 0);
    assert.equal(step.data.learningStageQueue.some((profile) => profile.id === 'sam-ellis'), true);
  });

  it('allows a chat only from the learning stage', () => {
    const initial = createInitialDemo(now);
    const liked = reciprocateLike(initial, 'jordan-hale', now);
    const opened = allowDM(liked.data, 'jordan-hale', now);
    assert.equal(opened.ok, true);
    assert.equal(opened.data.activeChats.length, 1);
    assert.equal(opened.data.learningStageQueue.length, 0);
  });

  it('disallow resets two people to strangers', () => {
    const initial = createInitialDemo(now);
    const liked = reciprocateLike(initial, 'andre-brooks', now);
    const cleared = disallowDM(liked.data, 'andre-brooks');
    assert.equal(cleared.ok, true);
    assert.equal(cleared.data.learningStageQueue.length, 0);
    assert.equal(cleared.data.activeChats.length, 0);
  });
});

describe('challenges', () => {
  it('refuses a second challenge inside 24 hours', () => {
    const initial = createInitialDemo(now);
    const first = beginChallenge(initial, 'sam-ellis', now);
    assert.equal(first.ok, true);
    const second = beginChallenge(first.data, 'noa-kealoha', now + DAY_MS - 1);
    assert.equal(second.ok, false);
    const later = beginChallenge(first.data, 'noa-kealoha', now + DAY_MS);
    assert.equal(later.ok, true);
  });
});

describe('track picks', () => {
  it('start empty for every search style', () => {
    assert.deepEqual(createInitialDemo(0).trackPicks, {});
    assert.equal(createInitialDemo(0).guildRequest, '');
  });
});

describe('after a like', () => {
  it('Exploring first puts them in Exploring, Direct contact opens a chat', () => {
    const base = createInitialDemo(now);
    const target = discoverProfiles({ ...base, activeTrack: 'Commonalities' })[0];
    assert.ok(target);
    const exploring = sendLike({ ...base, likePlusExploration: true }, target.id, null, now);
    assert.ok(exploring.data.learningStageQueue.some((item) => item.id === target.id));
    assert.equal(exploring.data.activeChats.length, base.activeChats.length);

    const direct = sendLike({ ...base, likePlusExploration: false }, target.id, null, now);
    assert.ok(direct.data.activeChats.some((chat) => chat.profile.id === target.id));
    assert.ok(!direct.data.learningStageQueue.some((item) => item.id === target.id));
  });

  it('Allow always opens a chat: there is no chat cap', () => {
    const base = createInitialDemo(now);
    const people = discoverProfiles({ ...base, activeTrack: 'Commonalities' }).slice(0, 4);
    let data = { ...base, learningStageQueue: people };
    for (const person of people) {
      const step = allowDM(data, person.id, now);
      assert.equal(step.ok, true);
      data = step.data;
    }
    assert.equal(data.activeChats.length, base.activeChats.length + people.length);
    assert.equal(data.isIncognito, false);
  });
});

describe('invisible', () => {
  it('turns finding off: likes from discovery are refused', () => {
    const base = { ...createInitialDemo(now), isIncognito: true };
    const target = discoverProfiles({ ...base, activeTrack: 'Commonalities' })[0];
    assert.ok(target);
    const result = sendLike(base, target.id, null, now);
    assert.equal(result.ok, false);
    assert.equal(result.data.energyTokens, base.energyTokens);
  });
});

describe('pacing', () => {
  it('is off by default, so likes keep coming', () => {
    const base = { ...createInitialDemo(now), maxDailyLikes: 1, incomingLikes: [] };
    assert.equal(base.pacingEnabled, false);
    const first = simulateIncomingLike(base, now);
    const second = simulateIncomingLike(first.data, now + 1);
    assert.equal(second.ok, true);
    assert.equal(second.data.incomingLikes.length, 2);
  });

  it('when on, caps the likes you receive in a day, not the ones you send', () => {
    const base = { ...createInitialDemo(now), pacingEnabled: true, maxDailyLikes: 1, incomingLikes: [] };
    const first = simulateIncomingLike(base, now);
    assert.equal(first.ok, true);
    const second = simulateIncomingLike(first.data, now + 1);
    assert.equal(second.ok, false);
    assert.equal(second.data.incomingLikes.length, 1);
    const tomorrow = simulateIncomingLike(first.data, now + DAY_MS);
    assert.equal(tomorrow.ok, true);

    const people = discoverProfiles({ ...base, activeTrack: 'Commonalities' }).slice(0, 2);
    let data = { ...base, energyTokens: 10 };
    for (const person of people) {
      const step = sendLike(data, person.id, null, now);
      assert.equal(step.ok, true);
      data = step.data;
    }
  });
});
