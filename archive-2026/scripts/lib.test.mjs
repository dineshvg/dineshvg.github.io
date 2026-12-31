import test from 'node:test';
import assert from 'node:assert/strict';
import { cosine, keepOld, nearest, problems } from './lib.mjs';

const texts = { a: '9 of 11 verdicts on 2026-10-30', b: 'A rename' };

test('cosine ignores length', () => assert.ok(Math.abs(cosine([1, 1], [5, 5]) - 1) < 1e-9));
test('nearest sorts by similarity', () =>
  assert.deepEqual(nearest([1, 0], [{ id: 'x', vector: [0, 1] }, { id: 'y', vector: [1, 0.1] }], 1), ['y']));
test('a grounded answer passes', () => assert.deepEqual(problems({ answer: 'It got 9 of 11.', sources: ['a'] }, ['a'], texts), []));
test('an invented number is rejected', () => assert.match(problems({ answer: 'It got 14 of 11.', sources: ['a'] }, ['a'], texts)[0], /14/));
test('a source it was not given is rejected', () => assert.match(problems({ answer: 'Renamed.', sources: ['b'] }, ['a'], texts)[0], /unknown/));
test('an answer without sources is rejected', () => assert.ok(problems({ answer: 'Yes.', sources: [] }, ['a'], texts).includes('no sources')));
test('an earlier answer is kept while it is still true', () => {
  const old = { question: 'Q', answer: 'It got 9 of 11.', sources: ['a'] };
  assert.equal(keepOld('Q', [old], texts), old);
  assert.equal(keepOld('Q', [old], { a: 'Rewritten' }), null);
  assert.equal(keepOld('Other', [old], texts), null);
});
