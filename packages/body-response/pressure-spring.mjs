// The regional Body Field's existing damped pressure step, isolated from Studio.
// goal, raw, velocity and max are expressed in the same model units.
export function stepPressure({raw, velocity, goal, max, slow = false, spring = 1, wobble = .5, firmness = 1}, dt) {
  if (![raw, velocity, goal, max, spring, wobble, firmness, dt].every(Number.isFinite)
      || max <= 0 || spring <= 0 || wobble < 0 || wobble > 1 || dt < 0) {
    throw new RangeError('Use finite pressure parameters, positive depth and spring, and a nonnegative time step.');
  }
  const soft = Math.min(1, Math.max(0, firmness / 1.2));
  const stiff = (goal ? (slow ? 110 : 2400) : 220) * spring;
  const damp = (goal ? (slow ? 21 : 80) : 22 + (2.5 - 22) * wobble * soft) * Math.sqrt(spring);
  for (let n = 0; n < 10; n++) {
    velocity += ((goal - raw) * stiff - velocity * damp) * dt / 10;
    raw += velocity * dt / 10;
  }
  raw = Math.min(max * 1.35, Math.max(-.4 * max, raw));
  if (!goal && Math.abs(raw) < 1e-4 && Math.abs(velocity) < 1e-3) {
    raw = velocity = 0;
  }
  return { raw, velocity };
}
