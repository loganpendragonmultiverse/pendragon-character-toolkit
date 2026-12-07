export const VERSION='0.2.0';
const finite=(v,label)=>{if(typeof v!=='number'||!Number.isFinite(v))throw new TypeError(label+' must be finite');return v};
const budget=(a,b,v)=>Math.min(b,Math.max(a,v));
function record(v,label){if(!v||typeof v!=='object'||Array.isArray(v))throw new TypeError(label+' must be an object');return v;}
const knownTypes=new Set(['morph','bone','driver']);
export function createSliderRig(profile,adapters){
 record(profile,'profile');record(adapters,'adapters');
 if(!Array.isArray(profile.controls)||!profile.controls.length)throw new TypeError('At least one control is required.');
 const controls=new Map(), channels=new Map();
 for(const c0 of profile.controls){
  const c=record(c0,'control');
  if(typeof c.id!=='string'||!c.id||controls.has(c.id))throw new TypeError('Control IDs must be unique and nonempty.');
  if(typeof c.label!=='string'||!c.label.trim())throw new TypeError('Every control needs a readable label.');
  const min=finite(c.min,c.id+'.min'),max=finite(c.max,c.id+'.max'),neutral=finite(c.neutral,c.id+'.neutral');
  if(!(min<neutral&&neutral<max))throw new RangeError(c.id+' requires min < neutral < max.');
  if(!Array.isArray(c.bindings)||!c.bindings.length)throw new TypeError(c.id+' requires bindings.');
  const refs=[];
  for(const b0 of c.bindings){
   const b=record(b0,'binding');
   if(!knownTypes.has(b.type)||typeof b.target!=='string'||!b.target)throw new TypeError(c.id+' has an unknown binding or empty target.');
   const adapter=Object.hasOwn(adapters,b.type)?adapters[b.type]:null;
   if(typeof adapter?.read!=='function'||typeof adapter?.write!=='function')throw new TypeError('Missing '+b.type+' adapter.');
   const key=b.type+':'+b.target;
   if(refs.some(x=>x.key===key))throw new TypeError('Duplicate target '+key+' on '+c.id+'.');
   const lo=b.clampMin===undefined?-Infinity:finite(b.clampMin,'clampMin'),hi=b.clampMax===undefined?Infinity:finite(b.clampMax,'clampMax');
   if(lo>hi)throw new RangeError('Target clamp must have min <= max: '+key);
   const previous=channels.get(key);
   if(previous&&(previous.lo!==lo||previous.hi!==hi))throw new RangeError('Shared target bounds must match: '+key);
   if(!previous){const base=finite(adapter.read(b.target),key+' baseline');if(base<lo||base>hi)throw new RangeError('Target neutral lies outside its clamp: '+key);channels.set(key,{base,adapter,target:b.target,lo,hi});}
   refs.push({key,low:finite(b.minDelta,'minDelta'),high:finite(b.maxDelta,'maxDelta')});
  }
  controls.set(c.id,{id:c.id,label:c.label,min,max,neutral,refs});
 }
 let values=new Map(Array.from(controls,([id,c])=>[id,c.neutral]));
 function calculate(proposed){
  const sums=new Map(Array.from(channels,([key,r])=>[key,r.base]));
  for(const [id,c] of controls){
   const v=proposed.get(id), upper=v>=c.neutral;
   const t=upper?(v-c.neutral)/(c.max-c.neutral):(c.neutral-v)/(c.neutral-c.min);
   for(const r of c.refs)sums.set(r.key,sums.get(r.key)+t*(upper?r.high:r.low));
  }
  return new Map(Array.from(sums,([key,v])=>[key,budget(channels.get(key).lo,channels.get(key).hi,finite(v,key+' output'))]));
 }
 function snapshot(){return {values:Object.fromEntries(values),targets:Object.fromEntries(calculate(values))};}
 function commit(changes){
  const next=new Map(values);
  for(const [id,value] of Object.entries(record(changes,'changes'))){
   const c=controls.get(id);if(!c)throw new RangeError('Unknown slider: '+id);next.set(id,budget(c.min,c.max,finite(value,id)));
  }
  const results=calculate(next), original=new Map(), changed=[];
  for(const [key,r] of channels)original.set(key,finite(r.adapter.read(r.target),key+' current'));
  try{for(const [key,r] of channels){const value=results.get(key);if(original.get(key)===value)continue;changed.push(key);r.adapter.write(r.target,value);}}
  catch(e){for(const key of changed.reverse()){const r=channels.get(key);try{r.adapter.write(r.target,original.get(key));}catch{/* an adapter can fail independently of the profile */}}throw e;}
  values=next;return snapshot();
 }
 return Object.freeze({controls:()=>Array.from(controls.values(),({id,label,min,max,neutral})=>({id,label,min,max,neutral})),set:(id,value)=>commit({[id]:value}),setMany:commit,reset:()=>commit(Object.fromEntries(Array.from(controls,([id,c])=>[id,c.neutral]))),snapshot});
}
export function bindNamedMorphs(mesh){
 const dict=record(mesh?.morphTargetDictionary,'morph dictionary'), values=mesh?.morphTargetInfluences;
 if(!values||typeof values.length!=='number')throw new TypeError('Mesh has no morph influences.');
 function find(name){const i=Object.hasOwn(dict,name)?dict[name]:-1;if(!Number.isInteger(i)||i<0||i>=values.length)throw new RangeError('Morph not found: '+name);return i;}
 return Object.freeze({read:name=>values[find(name)],write:(name,value)=>{values[find(name)]=value;}});
}
