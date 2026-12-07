const feet = [
 ['front-left', .48, -.26, 0], ['front-right', .48, .26, .5],
 ['rear-left', -.48, -.26, .75], ['rear-right', -.48, .26, .25],
];
export const tracks = Object.freeze(feet.map(row => row[0]));
export const trotAt = 2.65;
export const demoOptions = Object.freeze({slideWarning: .045, maxGap: .25});
export function syntheticQuadruped({sliding = false} = {}) {
 const duration = 5.2, sampleSteps = [.041,.063,.052,.078], rows = [];
 for (let t=0,i=0;;i++) {
  const cycle = Math.min(t,trotAt)/.96 + Math.max(0,t-trotAt)/.66;
  const body = [cycle * .53, .76 + .025 * Math.sin(cycle * Math.PI * 4), 0];
  const row = {time:t, body, feet:{}};
  for (const [name,x,z,phase] of feet) {
   const clock = cycle + phase, lap = Math.floor(clock), f = clock - lap, stance = f < .61;
   const u = Math.max(0,(f-.61)/.39), ease = u*u*(3-2*u);
   const slip = sliding && name === 'front-left' ? .23 : 0;
   const displacement = stance ? slip * f/.61 : .53*ease+slip*(1-ease);
   row.feet[name] = {stance, position:[(lap-phase)*.53 + x + displacement, stance ? 0 : .17*Math.sin(Math.PI*u), z]};
  }
  rows.push(row);
  if (t >= duration) return rows;
  t = Math.min(duration, t+sampleSteps[i%sampleSteps.length]);
 }
}
