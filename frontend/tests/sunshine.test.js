import test from 'node:test';
import assert from 'node:assert/strict';
import { answered, growth } from '../src/lib/progress.js';

test('zero scores count and blank or unselected values do not', () => {
  assert.deepEqual([0, 2, '', null, undefined, false, true].filter(answered), [0, 2, true]);
});
test('flower blooms only on completion and resets to seedling', () => {
  assert.deepEqual([0,2,4,6,7,8,0].map(n => growth(n,8)), [0,1,2,3,3,4,0]);
  assert.equal(growth(0,0), 0);
});
