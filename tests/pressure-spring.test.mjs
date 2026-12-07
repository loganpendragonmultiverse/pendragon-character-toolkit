import test from 'node:test';
import assert from 'node:assert/strict';
import {stepPressure} from '../packages/body-response/pressure-spring.mjs';

const max = .045, dt = 1/60, held = .025;
const neutral = () => ({raw: 0, velocity: 0});
const walk = (first, goal, wobble, seconds) => {
  const path = [];
  for (let i = 0; i < 60 * seconds; i++) {
    first = stepPressure({...first, goal, max, wobble, slow: true}, dt);
    path.push(first);
  }
  return path;
};
test('existing spring reaches a held pressure and releases past neutral', () => {
  const loaded = walk(neutral(), held, .85, 2).at(-1);
  assert.ok(Math.abs(loaded.raw - held) < 1e-5);
  const released = walk(loaded, 0, .85, 5);
  assert.ok(released.some(({raw}) => raw < -.001));
  assert.deepEqual(released.at(-1), neutral());
  const firmer = walk(loaded, 0, 0, 5);
  assert.ok(Math.min(...released.map(s => s.raw)) < Math.min(...firmer.map(s => s.raw)));
});
test('pressure is bounded and stepping one pad does not move another', () => {
  const other = neutral();
  for (const {raw} of walk(neutral(), 10, .85, 1)) assert.ok(raw <= max * 1.35 && raw >= -.4 * max);
  assert.deepEqual(other, neutral());
  assert.throws(() => stepPressure({...other, goal: 0, max}, -dt), RangeError);
});
