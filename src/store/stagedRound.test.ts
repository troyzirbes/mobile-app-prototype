import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { activities, guessQuestions, speedQuestions } from '../data/exploreGames';
import { mockProfiles } from '../data/mockData';
import { summarizeRound } from './exploreRound';
import { stageRound } from './stagedRound';

const profile = mockProfiles[0];

describe('staged rounds', () => {
  it('every activity has a script that plays out', () => {
    assert.ok(profile);
    for (const activity of activities) {
      const staged = stageRound(activity.id, profile, 0);
      assert.ok(staged.beats.length >= 4, activity.id);
    }
  });

  it('is the same every time for the same person and round', () => {
    assert.ok(profile);
    assert.deepEqual(stageRound('coop', profile, 1), stageRound('coop', profile, 1));
  });

  it('question rounds give a mix of same and different answers', () => {
    assert.ok(profile);
    const speed = stageRound('speed', profile, 0).record.lastRound ?? [];
    assert.equal(speed.length, speedQuestions.length);
    assert.deepEqual(summarizeRound(speed), { answered: 3, same: 2, percent: 67, guesses: 0, rightGuesses: 0 });
    const guess = stageRound('guess', profile, 0).record.lastRound ?? [];
    assert.equal(guess.length, guessQuestions.length);
    const summary = summarizeRound(guess);
    assert.equal(summary.same, 2);
    assert.equal(summary.rightGuesses, 3);
  });

  it('the board keeps everything nobody pulled, and they lock in first', () => {
    assert.ok(profile);
    const board = stageRound('coop', profile, 0).record.lastBoard;
    assert.ok(board);
    assert.equal(board.lockedBy, 'them');
    assert.equal(board.pulledByYou.length, 1);
    assert.ok(board.pulledByThem.length >= 2);
    const pulled = [...board.pulledByYou, ...board.pulledByThem];
    assert.ok(board.kept.every((option) => !pulled.includes(option)));
    assert.ok([...board.kept, ...pulled].includes('Night swim'));
    assert.ok(!board.pulledByYou.includes('Night swim'));
  });
});
