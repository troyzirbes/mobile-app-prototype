import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { blockProfile, closeChat, createInitialDemo } from './demoState';
import { endPrivateLine, openPrivateLine, relayNumber, stagePrivateLine } from './privateLine';

const now = 1_800_000_000_000;

describe('private line', () => {
  it('uses a fictional 555-01xx number that stays the same for the same line', () => {
    const number = relayNumber('sam-ellis', 1);
    assert.match(number, /^\(555\) 555-01\d\d$/);
    assert.equal(relayNumber('sam-ellis', 1), number);
  });

  it('turning it on keeps the texts in your Spark chat', () => {
    const data = createInitialDemo(now);
    const chat = data.activeChats[0];
    assert.ok(chat);
    const step = openPrivateLine(data, chat.profile.id, now);
    assert.equal(step.ok, true);
    assert.equal(step.data.privateLines[chat.profile.id]?.on, true);
    const after = step.data.activeChats.find((item) => item.id === chat.id);
    assert.equal(after?.messages.length, chat.messages.length + 3);
    // The last text is yours, so the chat doesn't look like it's waiting on you.
    assert.equal(after?.messages[after.messages.length - 1]?.from, 'you');
  });

  it('ending it retires the number; turning it on again gets a new one', () => {
    const data = createInitialDemo(now);
    const id = data.activeChats[0]?.profile.id ?? '';
    const first = openPrivateLine(data, id, now).data;
    const ended = endPrivateLine(first, id).data;
    assert.equal(ended.privateLines[id]?.on, false);
    const again = openPrivateLine(ended, id, now + 1000).data.privateLines[id];
    assert.equal(again?.opened, 2);
    assert.equal(again?.number, relayNumber(id, 2));
  });

  it('needs a connection, and blocking ends it', () => {
    const data = createInitialDemo(now);
    assert.equal(openPrivateLine(data, 'nobody', now).ok, false);
    const id = data.activeChats[0]?.profile.id ?? '';
    const on = openPrivateLine(data, id, now).data;
    assert.equal(blockProfile(on, id).data.privateLines[id], undefined);
    assert.equal(closeChat(on, on.activeChats[0]?.id ?? '').privateLines[id], undefined);
  });

  it('the staged demo shows both people turning it on before any text', () => {
    const beats = stagePrivateLine('Sam', '(555) 555-0142');
    assert.equal(beats[0]?.who, 'note');
    assert.equal(beats[1]?.who, 'note');
    assert.ok(beats.some((beat) => beat.who === 'them'));
  });
});
