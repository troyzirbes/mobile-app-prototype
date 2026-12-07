import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { adventureQuestions } from '../data/adventureQuestions.ts';
import { compare, roundQuestions, scoreRound, simulatedAnswers, stageAdventure } from './adventure.ts';

describe('Adventure rounds', () => {
  it('ask three different questions per round, then repeat', () => {
    const first = roundQuestions(0);
    const second = roundQuestions(1);
    assert.equal(first.length, 3);
    assert.equal(second.length, 3);
    assert.ok(first.every((question) => !second.includes(question)));
    assert.deepEqual(roundQuestions(2), first);
    assert.ok(adventureQuestions.every((question) => question.options.length === 3));
  });

  it('show 80% in sync by default when you answer all three', () => {
    for (const mine of [[0, 0, 0], [2, 1, 0], [1, 2, 2]]) {
      const result = scoreRound(roundQuestions(0), mine, simulatedAnswers(mine));
      assert.equal(result.percent, 80, mine.join(','));
      assert.deepEqual(
        result.items.map((item) => item.comparison),
        ['same', 'same', 'close'],
      );
    }
  });

  it('score only what you answered, and nothing when you skip everything', () => {
    const mine = [0, null, 2];
    const result = scoreRound(roundQuestions(0), mine, [0, 1, 0]);
    assert.equal(result.percent, 50);
    assert.equal(result.items[1]?.comparison, 'skipped');
    assert.equal(scoreRound(roundQuestions(0), [null, null, null], [1, 1, 1]).percent, null);
  });

  it('call answers one step apart close, and opposite ends apart', () => {
    assert.equal(compare(1, 1), 'same');
    assert.equal(compare(0, 1), 'close');
    assert.equal(compare(0, 2), 'apart');
    assert.equal(compare(null, 2), 'skipped');
  });

  it('stages each round as a script that lands at 80% in sync', () => {
    for (const round of [0, 1, 2]) {
      const staged = stageAdventure(round);
      assert.equal(staged.result.percent, 80);
      assert.equal(staged.beats.length, 9);
      assert.deepEqual(
        staged.beats.filter((beat) => beat.tag).map((beat) => beat.tag),
        ['Same', 'Same', 'Close'],
      );
    }
  });
});
