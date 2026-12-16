import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanTerm, cleanCase, cleanLesson, pickTopics, mergeItems, slug } from '../scripts/content-lib.mjs';

const longs = 'x'.repeat(40);
test('slug', () => assert.equal(slug('P/E & EV/EBITDA!'), 'p-e-and-ev-ebitda'));
test('cleanTerm accepts good, rejects short def, fixes category', () => {
  assert.equal(cleanTerm({ term: 'Goodwill', def: 'short' }), null);
  const t = cleanTerm({ term: 'Goodwill', cat: 'Nope', def: longs, ex: 'e.g.' }, 'Goodwill');
  assert.equal(t.cat, 'Markets');
  assert.equal(t.id, 'goodwill');
  assert.equal(t.ai, true);
});
test('cleanCase requires valid year, facts and timeline', () => {
  const base = { title: 'Some case', year: 2008, kind: 'Crash', blurb: longs, cause: longs, broke: longs, lesson: longs, facts: [['a', 'b'], ['c', 'd']], timeline: [['1', 'x'], ['2', 'y']] };
  assert.ok(cleanCase(base, 't'));
  assert.equal(cleanCase({ ...base, year: 'soon' }, 't'), null);
  assert.equal(cleanCase({ ...base, facts: [['a']] }, 't'), null);
});
test('cleanLesson needs 3 valid quiz questions', () => {
  const q = { q: 'What is this question?', opts: ['a', 'b', 'c', 'd'], a: 1, why: 'Because of reasons.' };
  const base = { title: 'A lesson', md: 'y'.repeat(500), quiz: [q, q, q] };
  assert.ok(cleanLesson(base, 't'));
  assert.equal(cleanLesson({ ...base, quiz: [q, q, { ...q, a: 9 }] }, 't'), null);
});
test('pickTopics skips done; mergeItems keeps existing and curated first', () => {
  assert.deepEqual(pickTopics(['a', 'b', 'c'], ['a'], 5), ['b', 'c']);
  const m = mergeItems([{ id: 'x', v: 1 }], [{ id: 'x', v: 2 }, { id: 'y' }, { id: 'z' }], new Set(['z']));
  assert.deepEqual(m.map((i) => i.id), ['x', 'y']);
  assert.equal(m[0].v, 1);
});
