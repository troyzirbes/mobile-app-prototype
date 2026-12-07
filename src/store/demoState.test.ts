import assert from 'node:assert/strict';
import { summarizeRound } from './exploreRound';
import { describe, it } from 'node:test';
import {
  allowDM,
  beginChallenge,
  createInitialDemo,
  disallowDM,
  connectFromExploring,
  discoverProfiles,
  finishRound,
  hubNews,
  isYourTurn,
  markHubSeen,
  reciprocateLike,
  saveConnectionNote,
  sendLike,
  simulateIncomingLike,
} from './demoState.ts';
import { seededIncomingIds } from '../data/mockData.ts';
import { DAY_MS, ENERGY_LIKE, ENERGY_NOTE } from './energy.ts';

const now = 1_700_000_000_000;

describe('first download', () => {
  it('lands on a paid demo with likes waiting, people in Exploring, and two connections', () => {
    const initial = createInitialDemo(now);
    assert.equal(initial.activeScreen, 'Intro');
    assert.equal(initial.energyTokens, 8);
    assert.equal(initial.isPaidMember, true);
    assert.equal(initial.isIncognito, false);
    assert.equal(initial.blindAudition, false);
    assert.equal(initial.displaySize, 'default');
    assert.equal(initial.reduceMotion, false);
    assert.equal(initial.activeTrack, 'Common Ground');
    assert.deepEqual(
      initial.myScenes.map((scene) => scene.setting),
      ['Ideal 1st date', 'After work'],
    );
    assert.deepEqual(
      initial.incomingLikes.map((profile) => profile.id),
      seededIncomingIds,
    );
    assert.equal(initial.exploringQueue.length, 3);
    assert.deepEqual(initial.activeChats.map((chat) => chat.profile.id), ['sam-ellis']);
    assert.equal(isYourTurn(initial, 'theo-park'), true);
    assert.equal(isYourTurn(initial, 'jonah-reed'), false);
    assert.equal(initial.lastChallengeIssuedTimestamp, null);
  });
});

describe('exploring', () => {
  it('moves a reciprocated like into Exploring and keeps messaging closed', () => {
    const initial = createInitialDemo(now);
    const incoming = initial.incomingLikes[0];
    assert.ok(incoming);
    const step = reciprocateLike(initial, incoming.id, now);
    assert.equal(step.ok, true);
    assert.equal(step.data.energyTokens, initial.energyTokens);
    assert.equal(step.data.activeChats.length, initial.activeChats.length);
    assert.ok(step.data.exploringQueue.some((profile) => profile.id === incoming.id));
    // They liked you first, so they've already proposed an activity: it's your turn.
    assert.equal(isYourTurn(step.data, incoming.id), true);
    assert.equal(
      step.data.incomingLikes.some((profile) => profile.id === incoming.id),
      false,
    );
  });

  it('spends more energy for a note and still does not open a chat', () => {
    const initial = createInitialDemo(now);
    const step = sendLike(initial, 'noa-kealoha', 'Sunday noodles?', now);
    assert.equal(step.ok, true);
    assert.equal(step.data.energyTokens, initial.energyTokens - ENERGY_NOTE);
    assert.equal(step.data.activeChats.length, initial.activeChats.length);
    assert.equal(step.data.exploringQueue.some((profile) => profile.id === 'noa-kealoha'), true);
    // You reached out, so it's on you to start something.
    assert.equal(isYourTurn(step.data, 'noa-kealoha'), false);
  });

  it('allows a chat only from Exploring', () => {
    const initial = createInitialDemo(now);
    const liked = reciprocateLike(initial, 'jordan-hale', now);
    const opened = allowDM(liked.data, 'jordan-hale', now);
    assert.equal(opened.ok, true);
    assert.equal(opened.data.activeChats.length, initial.activeChats.length + 1);
    assert.equal(opened.data.exploringQueue.length, initial.exploringQueue.length);
  });

  it('disallow resets two people to strangers', () => {
    const initial = createInitialDemo(now);
    const liked = reciprocateLike(initial, 'andre-brooks', now);
    const cleared = disallowDM(liked.data, 'andre-brooks');
    assert.equal(cleared.ok, true);
    assert.equal(cleared.data.exploringQueue.length, initial.exploringQueue.length);
    assert.equal(cleared.data.activeChats.length, initial.activeChats.length);
    assert.equal(cleared.data.explorations['andre-brooks'], undefined);
  });
});

describe('exploring activities', () => {
  it('a finished round asks what you think, then a connection opens a chat with that intent', () => {
    const initial = createInitialDemo(now);
    const played = finishRound(initial, 'jonah-reed', 'never');
    assert.equal(played.explorations['jonah-reed']?.rounds, 1);
    assert.equal(isYourTurn(played, 'jonah-reed'), true);
    const connected = connectFromExploring(played, 'jonah-reed', 'Dates', now);
    assert.equal(connected.ok, true);
    assert.ok(connected.data.activeChats.some((chat) => chat.profile.id === 'jonah-reed'));
    assert.equal(connected.data.connectionIntents['jonah-reed'], 'Dates');
    assert.equal(connected.data.explorations['jonah-reed'], undefined);
  });

  it('keeps the last round answers for "What do you think?" and tallies them', () => {
    const answers = [
      { prompt: 'Weekend plan?', mine: 'Out', theirs: 'Out', guess: 'Out' },
      { prompt: 'Text or call?', mine: 'Text', theirs: 'Call', guess: 'Text' },
      { prompt: 'Early or late?', mine: null, theirs: 'Late', guess: null },
    ];
    const played = finishRound(createInitialDemo(now), 'jonah-reed', 'guess', { lastRound: answers });
    assert.deepEqual(played.explorations['jonah-reed']?.lastRound, answers);
    assert.deepEqual(summarizeRound(answers), { answered: 2, same: 1, percent: 50, guesses: 2, rightGuesses: 1 });
    assert.equal(summarizeRound([]).percent, null);
  });

  it('voice Q&A and co-op scenes reveal photos under Speed Running', () => {
    const base = { ...createInitialDemo(now), blindAudition: true };
    assert.ok(finishRound(base, 'jonah-reed', 'voice').voiceHeardIds.includes('jonah-reed'));
    assert.ok(finishRound(base, 'jonah-reed', 'coop').coOpCompletedIds.includes('jonah-reed'));
  });

  it('keeps private notes per connection, and an empty note clears it', () => {
    const noted = saveConnectionNote(createInitialDemo(now), 'sam-ellis', ' Loves the river ');
    assert.equal(noted.connectionNotes['sam-ellis'], 'Loves the river');
    assert.equal(saveConnectionNote(noted, 'sam-ellis', '').connectionNotes['sam-ellis'], undefined);
  });
});

describe("what's buzzing", () => {
  it('counts everything as new on the first visit, then only what arrived since', () => {
    const first = hubNews(createInitialDemo(now));
    assert.equal(first.newLikes.length, seededIncomingIds.length);
    assert.equal(first.newTurns, 2);
    assert.equal(first.newReplies, 1);
    const seen = markHubSeen(createInitialDemo(now));
    const later = simulateIncomingLike(seen, now);
    const news = hubNews(later.data);
    assert.equal(news.newLikes.length, 1);
    assert.equal(news.newTurns, 0);
    assert.equal(news.waitingLikes, seededIncomingIds.length + 1);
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
    const target = discoverProfiles({ ...base, activeTrack: 'Common Ground' })[0];
    assert.ok(target);
    const exploring = sendLike({ ...base, likePlusExploration: true }, target.id, null, now);
    assert.ok(exploring.data.exploringQueue.some((item) => item.id === target.id));
    assert.equal(exploring.data.activeChats.length, base.activeChats.length);

    const direct = sendLike({ ...base, likePlusExploration: false }, target.id, null, now);
    assert.ok(direct.data.activeChats.some((chat) => chat.profile.id === target.id));
    assert.ok(!direct.data.exploringQueue.some((item) => item.id === target.id));
  });

  it('Allow always opens a chat: there is no chat cap', () => {
    const base = createInitialDemo(now);
    const people = discoverProfiles({ ...base, activeTrack: 'Common Ground' }).slice(0, 4);
    let data = { ...base, exploringQueue: people };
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
    const target = discoverProfiles({ ...base, activeTrack: 'Common Ground' })[0];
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

    const people = discoverProfiles({ ...base, activeTrack: 'Common Ground' }).slice(0, 2);
    let data = { ...base, energyTokens: 10 };
    for (const person of people) {
      const step = sendLike(data, person.id, null, now);
      assert.equal(step.ok, true);
      data = step.data;
    }
  });
});
