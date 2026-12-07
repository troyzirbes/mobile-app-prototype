import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { coopBoards } from '../data/coopBoards';
import { boardForRound, checkAddition, lockBoard, theirAddition, theirPulls } from './coopBoard';

describe('co-op board', () => {
  it('rotates boards by round', () => {
    assert.equal(boardForRound(0).prompt, coopBoards[0]?.prompt);
    assert.equal(boardForRound(coopBoards.length).prompt, coopBoards[0]?.prompt);
    assert.equal(boardForRound(1).prompt, coopBoards[1]?.prompt);
  });

  it('checks added words: trimmed, short, new, and never about bodies or race', () => {
    assert.deepEqual(checkAddition('  Night   swim ', ['Tacos']), { ok: true, word: 'Night swim' });
    assert.equal(checkAddition('', []).ok, false);
    assert.equal(checkAddition('tacos', ['Tacos']).ok, false);
    assert.equal(checkAddition('x'.repeat(40), []).ok, false);
    assert.equal(checkAddition('skin tone', []).ok, false);
  });

  it('their add is new to the board, and their pulls are two or three distinct options', () => {
    const board = boardForRound(0);
    const added = theirAddition('jonah-reed', 0, board.options);
    assert.ok(added && board.theirAdds.includes(added));
    assert.equal(theirAddition('jonah-reed', 0, [...board.options, ...board.theirAdds]), null);
    const pulls = theirPulls('jonah-reed', 0, board.options);
    assert.ok(pulls.length >= 2 && pulls.length <= 3);
    assert.equal(new Set(pulls).size, pulls.length);
    assert.ok(pulls.every((option) => board.options.includes(option)));
  });

  it('locking keeps everything nobody pulled, and remembers who locked first', () => {
    const result = lockBoard('A first night out', ['A walk', 'Tacos', 'Karaoke'], { Karaoke: 'them', Tacos: 'you' }, 'them');
    assert.deepEqual(result, {
      prompt: 'A first night out',
      kept: ['A walk'],
      pulledByYou: ['Tacos'],
      pulledByThem: ['Karaoke'],
      lockedBy: 'them',
    });
  });
});
