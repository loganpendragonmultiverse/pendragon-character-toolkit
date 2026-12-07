import { stepPressure } from '../packages/body-response/pressure-spring.mjs';

const byId = id => document.getElementById(id);
const button = byId('press'), pad = byId('pad'), surface = byId('surface');
const max = .045, dt = 1 / 60;
let held = false, state = {raw: 0, velocity: 0}, prior, remaining = 0;
function showHeld() {
  button.textContent = held ? 'Release pad' : 'Press pad';
  button.setAttribute('aria-pressed', String(held));
}
function draw() {
  const y = 75 + 380 * state.raw;
  pad.setAttribute('y', held ? String(y - 16) : '20');
  surface.setAttribute('d', `M20 75 H88 C114 75 118 ${y} 144 ${y} H176 C202 ${y} 206 75 232 75 H300`);
  byId('amount').textContent = (state.raw * 1000).toFixed(1) + ' mm';
}
button.addEventListener('click', () => { held = !held; showHeld(); });
byId('reset').addEventListener('click', () => { held = false; state = {raw: 0, velocity: 0}; showHeld(); draw(); });
function tick(time) {
  if (prior !== undefined) remaining += Math.min(.1, (time - prior) / 1000);
  prior = time;
  while (remaining >= dt) {
    state = stepPressure({...state, goal: held ? .025 : 0, max, wobble: Number(byId('wobble').value), slow: true}, dt);
    remaining -= dt;
  }
  draw();
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
