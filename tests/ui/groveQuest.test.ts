import assert from 'node:assert/strict';
import test from 'node:test';
import { advance, createQuest, gateSong, playGateNote } from '../../components/home/grove/quest.ts';

test('a player can reach the portal and each crystal scores only once', () => {
  const q = createQuest();
  const events: number[] = [];
  q.update = (count, won) => events.push(won ? 4 : count);
  q.keys.add('up');
  for (let i = 0; i < 240; i++) advance(q, 1 / 60);
  assert.deepEqual(events, [1, 2, 3, 4]);
  assert.equal(q.won, true);
});

test('missing a crystal keeps the portal locked and backtracking recovers it', () => {
  const q = createQuest();
  q.keys.add('right');
  for (let i = 0; i < 30; i++) advance(q, 1 / 60);
  q.keys.clear();
  q.keys.add('up');
  for (let i = 0; i < 200; i++) advance(q, 1 / 60);
  assert.equal(q.won, false);
  q.keys.clear();
  q.keys.add('left');
  for (let i = 0; i < 17; i++) advance(q, 1 / 60);
  q.keys.clear();
  q.keys.add('down');
  for (let i = 0; i < 200; i++) advance(q, 1 / 60);
  assert.equal(q.collected.size, 3);
  assert.equal(q.won, false);
});

test('jump launches once and returns to the ground', () => {
  const q = createQuest();
  q.keys.add('jump');
  advance(q, .03);
  assert.ok(q.lift > 0);
  for (let i = 0; i < 60; i++) advance(q, 1 / 60);
  assert.equal(q.lift, 0);
  assert.equal(q.speedY, 0);
});

test('the door requires the melody at the gate and accepts a retry', () => {
  const q = createQuest();
  for (const tone of gateSong) playGateNote(q, tone);
  assert.equal(q.opened, false);
  q.won = true;
  for (const tone of [0, 1, 3]) playGateNote(q, tone);
  assert.equal(q.phrase, 0);
  for (const tone of gateSong) playGateNote(q, tone);
  assert.equal(q.opened, true);
  advance(q, .5);
  assert.equal(q.flash, 0);
});
