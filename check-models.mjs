// Exercise the same function used by the browser's model comparison view.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('./dist/client/model-lab.js', import.meta.url), 'utf8');
const { fitLab, labOptions } = runInNewContext(script + '\n;({fitLab, labOptions})', {
  document: { addEventListener() {} }
});
const cases = [
  ['linear', [9.87, 0, 1.33]],
  ['curve', [8.58, 8.61, 2.18]]
];
for (const [pattern, expected] of cases) {
  const result = fitLab({ ...labOptions, pattern, noise: 0, k: 3, leverage: false });
  assert.equal(result.train.length, 15);
  assert.deepEqual(Array.from(result.test, row => row.x), [3, 7, 11, 15, 19]);
  const errors = Array.from(result.scores, s => Number(s.mae.toFixed(2)));
  assert.deepEqual(errors, expected);
  console.log(pattern, 'MAE:', errors);
}
