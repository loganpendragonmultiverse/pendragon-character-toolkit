// MIT. Pendragon Character Toolkit contributors.
// Isolated digit sweeps, combination checks, and return-to-neutral from the
// existing Studio intake procedure. This module does not load Studio assets.
export const SIDES = Object.freeze(['left','right']);
export const DIGITS = Object.freeze(['thumb','index','middle','ring','pinky']);
export const HAND_REGIONS = Object.freeze(SIDES.flatMap(side => DIGITS.map(digit=>side+'.'+digit)));
const DEFAULT = Object.freeze({minMotion:.002,maxCrossTalk:.001,maxReset:.0005});
const ID = /^[a-z][a-z0-9.-]{0,39}$/;
const plain = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const delta = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const maxDelta = (a,b) => a.reduce((best,p,i)=>Math.max(best,delta(p,b[i])),0);
const quality = (n,name) => {
 if(!Number.isFinite(n)||n<=0||n>1) throw RangeError(name+' must be a positive distance of at most 1 meter.');
 return n;
};

export function diagnosticPlan({toes=[]}={}){
 if(!Array.isArray(toes)||toes.length>2||new Set(toes).size!==toes.length||toes.some(s=>!SIDES.includes(s))) throw Error('toes must contain zero, one, or both distinct side names.');
 const sweeps=[];
 for(const side of SIDES){
  for(const digit of DIGITS) sweeps.push({id:side+'-'+digit+'-curl',active:[side+'.'+digit]});
  sweeps.push({id:side+'-thumb-opposition',active:[side+'.thumb']});
  for(const choice of [['index','middle'],['thumb','index','middle']])
   sweeps.push({id:side+(choice.length===2?'-pair':'-triple'),active:choice.map(d=>side+'.'+d)});
 }
 for(const side of SIDES) if(toes.includes(side)) sweeps.push({id:side+'-toe-flex',active:[side+'.toe']});
 return {regions:[...HAND_REGIONS,...SIDES.filter(s=>toes.includes(s)).map(s=>s+'.toe')],sweeps};
}

function observeFrame(frame,regions,counts,label){
 if(!plain(frame)||Object.keys(frame).length!==regions.length) throw Error(label+' must contain exactly the configured regions.');
 for(const region of regions){
  const samples=frame[region];
  if(!Array.isArray(samples)||samples.length<2||samples.length>128||samples.some(p=>!Array.isArray(p)||p.length!==3||p.some(x=>!Number.isFinite(x)||Math.abs(x)>1e3))) throw Error(label+' has invalid landmarks for '+region+'.');
  if(counts?.[region]!==undefined&&samples.length!==counts[region]) throw Error(label+' changes the landmark count for '+region+'.');
 }
}
const cloneFrame = (frame,regions) => Object.fromEntries(regions.map(k=>[k,frame[k].map(p=>[...p])]));

export function analyzeRigDiagnostics(trace,options={}){
 const limits=Object.fromEntries(Object.entries(DEFAULT).map(([k,v])=>[k,quality(options[k]??v,k)]));
 if(!plain(trace)||trace.units!=='m'||!Array.isArray(trace.runs)) throw Error('Expected a diagnostic trace with units "m" and a runs array.');
 const {regions,sweeps}=diagnosticPlan({toes:trace.toes??[]});
 const expected=new Map(sweeps.map(s=>[s.id,s]));
 if(trace.runs.length>sweeps.length) throw Error('Unexpected sweeps in trace.');
 const byId=new Map();
 for(const r of trace.runs){
  if(!plain(r)||!ID.test(r.id??'')||!expected.has(r.id)||byId.has(r.id)) throw Error('Unknown or repeated sweep ID.');
  byId.set(r.id,r);
 }
 const findings=[], results=[];
 const report=(code,id,region,distance,limit)=>findings.push({code,id,...(region&&{region}),...(distance!==undefined&&{distance,limit})});
 for(const sweep of sweeps){
  const run=byId.get(sweep.id);
  if(!run){report('DIAGNOSTIC_SWEEP_MISSING',sweep.id);continue;}
  observeFrame(run.neutral,regions,null,sweep.id+' neutral');
  const counts=Object.fromEntries(regions.map(k=>[k,run.neutral[k].length]));
  if(!Array.isArray(run.sweep)||run.sweep.length<3||run.sweep.length>128) throw Error(sweep.id+' must have 3–128 measured sweep frames.');
  run.sweep.forEach((f,i)=>observeFrame(f,regions,counts,sweep.id+' frame '+i));
  observeFrame(run.reset,regions,counts,sweep.id+' reset');
  const movement={}, reset={}, active=new Set(sweep.active);
  for(const region of regions){
   const d=Math.max(...run.sweep.map(frame=>maxDelta(frame[region],run.neutral[region])));
   const r=maxDelta(run.reset[region],run.neutral[region]);
   movement[region]=d;reset[region]=r;
   if(active.has(region)&&d<limits.minMotion) report('DIAGNOSTIC_NO_MOTION',sweep.id,region,d,limits.minMotion);
   if(!active.has(region)&&d>limits.maxCrossTalk) report('DIAGNOSTIC_CROSS_TALK',sweep.id,region,d,limits.maxCrossTalk);
   if(r>limits.maxReset) report('DIAGNOSTIC_RESET',sweep.id,region,r,limits.maxReset);
  }
  results.push({id:sweep.id,active:sweep.active,movement,reset});
 }
 return {status:findings.length?'fail':'pass',units:'m',planned:sweeps.length,measured:results.length,scope:{handDigits:true,toes:[...(trace.toes??[])],limitations:['landmarks-only','no-visual-joint-or-mesh-qualification']},limits,findings,results};
}

// The caller supplies actual posed vertex/marker observations. Copies avoid
// interpolator or renderer buffer reuse altering earlier recorded frames.
export async function captureRigDiagnostics(adapter,{toes=[]}={}){
 if(!adapter||['reset','pose','observe'].some(k=>typeof adapter[k]!=='function')) throw TypeError('Adapter must implement reset(), pose(id, amount, active), and observe().');
 const options={toes:[...toes]};
 const {regions,sweeps}=diagnosticPlan(options);
 const trace={units:'m',toes:options.toes,runs:[]};
 async function capture(label){
  const f=await adapter.observe();
  observeFrame(f,regions,null,label);
  return cloneFrame(f,regions);
 }
 for(const plan of sweeps){
  await adapter.reset();
  const neutral=await capture(plan.id+' neutral'),sweep=[];
  try{
   for(const amount of [.33,.67,1]){
    await adapter.pose(plan.id,amount,[...plan.active]); sweep.push(await capture(plan.id+' pose'));
   }
  }finally{await adapter.reset();}
  trace.runs.push({id:plan.id,neutral,sweep,reset:await capture(plan.id+' reset')});
 }
 return trace;
}
