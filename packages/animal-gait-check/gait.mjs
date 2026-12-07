export const VERSION = '0.7.0';
const limit = 1e9;
const numeric = x => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= limit;
const plain = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const point = p => Array.isArray(p) && p.length === 3 && p.every(numeric);
const defaultWarning = .045;
function position(x, where) {
 if (!plain(x) || !point(x.position) || typeof x.stance !== 'boolean') {
  throw new TypeError(where + ': expected position [x, y, z] and boolean stance.');
 }
 return x;
}
/**
 * Measure explicitly labeled stance/walking samples. X/Z is the ground plane.
 * Flags a stance interval by total horizontal path, not only net displacement.
 * A change between samples is bracketed by the samples; its estimate is their midpoint.
 */
export function analyzeGait(samples, {slideWarning = defaultWarning, maxGap = .25} = {}) {
 if (!Array.isArray(samples) || samples.length < 2 || samples.length > 50000)
  throw new RangeError('Provide 2 to 50,000 samples.');
 if (!numeric(slideWarning) || slideWarning < 0 || !numeric(maxGap) || maxGap <= 0)
  throw new RangeError('Slide warning must be nonnegative and maximum gap must be positive.');
 const first = samples[0];
 if (!plain(first?.feet)) throw new TypeError('Sample 1: expected a feet object.');
 const names = Object.keys(first.feet);
 if (!names.length || names.length > 32 || names.some(x => !x.trim() || x.length > 60))
  throw new RangeError('Provide 1 to 32 named feet; names must be nonempty and at most 60 characters.');
 let time = -Infinity;
 for (let i = 0; i < samples.length; i++) {
  const row = samples[i];
  if (!numeric(row?.time) || row.time <= time)
   throw new RangeError('Sample ' + (i + 1) + ': timestamps must be finite and strictly increasing.');
  time = row.time;
  if (!plain(row.feet) || Object.keys(row.feet).length !== names.length || names.some(k => !Object.hasOwn(row.feet, k)))
   throw new TypeError('Sample ' + (i + 1) + ': the same named feet are required in each sample.');
  for (const k of names) position(row.feet[k], 'Sample ' + (i + 1) + ', ' + k);
 }
 const start = first.time, end = samples.at(-1).time;
 const gaps = [];
 const feet = names.map(foot => {
  let prev = samples[0], v0 = prev.feet[foot], stanceTime = 0, swingTime = 0, slideDistance = 0;
  let measuredStanceTime = 0, peakSlideSpeed = 0, observations = 1;
  const transitions = [], runs = [];
  const open = (time, position, clipped) => ({start: time, end: time, duration: 0, distance: 0,
   maxOffset: 0, samples: 0, startClipped: clipped, endClipped: false, anchor: position});
  let run = v0.stance ? open(start, v0.position, true) : null;
  if (run) run.samples = 1;
  function close(t, clipped) {
   run.end = t; run.duration = t - run.start; run.endClipped = clipped;
   const {anchor, ...summary} = run;
   runs.push({...summary, flagged: run.distance > slideWarning}); run = null;
  }
  for (let i = 1; i < samples.length; i++) {
   const row = samples[i], v1 = row.feet[foot], dt = row.time - prev.time;
   if (dt > maxGap) {
    if (foot === names[0]) gaps.push({start: prev.time, end: row.time, duration: dt});
    if (run) close(prev.time, true);
    if (v1.stance) {run = open(row.time, v1.position, true);run.samples = 1;}
   } else if (v0.stance === v1.stance) {
    if (v1.stance) {
     const dx = v1.position[0] - v0.position[0], dz = v1.position[2] - v0.position[2];
     const distance = Math.hypot(dx, dz);
     const speed = distance / dt;
     if (!Number.isFinite(speed)) throw new RangeError('Sample spacing is too small to measure slide speed.');
     run.distance += distance; run.samples++; slideDistance += distance;
     run.maxOffset = Math.max(run.maxOffset, Math.hypot(v1.position[0] - run.anchor[0], v1.position[2] - run.anchor[2]));
     peakSlideSpeed = Math.max(peakSlideSpeed, speed);
     stanceTime += dt; measuredStanceTime += dt;
    } else swingTime += dt;
   } else {
    const boundary = prev.time + dt / 2;
    transitions.push({type: v1.stance ? 'touchdown' : 'liftoff', time: boundary, earliest: prev.time, latest: row.time});
    stanceTime += dt / 2; swingTime += dt / 2;
    if (v1.stance) {run = open(boundary, v1.position, false);run.samples = 1;}
    else close(boundary, false);
   }
   prev = row;v0 = v1;observations++;
  }
  if (run) close(end, true);
  const observedTime = stanceTime + swingTime;
  return {foot, observations, stanceTime, swingTime, observedTime, dutyCycle: observedTime ? stanceTime / observedTime : null,
   slideDistance, measuredStanceTime, meanSlideSpeed: measuredStanceTime ? slideDistance / measuredStanceTime : null,
   peakSlideSpeed: measuredStanceTime ? peakSlideSpeed : null, transitions, stances: runs, flagged: runs.filter(x=>x.flagged).length};
 });
 return {version: VERSION, start, end, duration: end - start, slideWarning, maxGap, gaps, feet,
  flagged: feet.reduce((sum,x)=>sum+x.flagged,0)};
}
