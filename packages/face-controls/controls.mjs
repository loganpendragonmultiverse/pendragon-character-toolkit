export const VERSION='0.4.0';
export const channels=Object.freeze(['eyeBlinkLeft','eyeBlinkRight','eyeSquintLeft','eyeSquintRight','browInnerUp','browDownLeft','browDownRight','mouthSmileLeft','mouthSmileRight','mouthFrownLeft','mouthFrownRight','jawOpen']);
const pose=(x)=>Object.freeze(x);
export const presets=Object.freeze({neutral:pose({}),smile:pose({mouthSmileLeft:.9,mouthSmileRight:.9,browInnerUp:.16}),sad:pose({browInnerUp:.75,mouthFrownLeft:.8,mouthFrownRight:.8}),angry:pose({browDownLeft:.8,browDownRight:.8,eyeSquintLeft:.33,eyeSquintRight:.33}),winkLeft:pose({eyeBlinkLeft:1,mouthSmileLeft:.45}),winkRight:pose({eyeBlinkRight:1,mouthSmileRight:.45}),blink:pose({eyeBlinkLeft:1,eyeBlinkRight:1}),open:pose({jawOpen:1})});
const limit=x=>Math.max(0,Math.min(1,x));
export function createFaceControls(weights={},gaze){
 if(!weights||typeof weights!=='object'||Array.isArray(weights))throw new TypeError('Supply a map of face channel bindings.');
 const available=channels.filter(k=>Object.hasOwn(weights,k));
 for(const k of available)if(typeof weights[k]!=='function')throw new TypeError('Channel setter must be a function: '+k);
 if(gaze!==undefined&&typeof gaze!=='function')throw new TypeError('Eye direction setter must be a function.');
 let active=Object.fromEntries(available.map(x=>[x,0])), direction=[0,0];
 function animate(values,{replace=false}={}){
  if(!values||typeof values!=='object'||Array.isArray(values))throw new TypeError('Supply channel values as a map.');
  const next=replace?Object.fromEntries(available.map(x=>[x,0])):{...active};
  const missing=[];
  for(const [k,x] of Object.entries(values)){
   if(!channels.includes(k))throw new RangeError('Unknown named face channel: '+k);
   if(typeof x!=='number'||!Number.isFinite(x))throw new TypeError('Face values must be finite numbers.');
   if(!Object.hasOwn(next,k)){missing.push(k);continue;}
   next[k]=limit(x);
  }
  for(const k of available)weights[k](next[k]);active=next;
  return {applied:{...active},missing};
 }
 function look(yaw,pitch){
  if(!Number.isFinite(yaw)||!Number.isFinite(pitch))throw new TypeError('Eye direction must be finite.');
  const lim=(x,a)=>Math.max(-a,Math.min(a,x));direction=[lim(yaw,25),lim(pitch,18)];
  if(gaze)gaze(...direction);return {direction:[...direction],supported:!!gaze};
 }
 return Object.freeze({available:()=>[...available],animate,applyPreset:id=>{if(!Object.hasOwn(presets,id))throw new RangeError('Unknown face preset: '+id);return animate(presets[id],{replace:true});},look,reset:()=>{animate({},{replace:true});look(0,0);},read:()=>({weights:{...active},direction:[...direction]})});
}
export function bindNamedFaceMeshes(meshes){
 const setters={};
 for(const name of channels){
  const slots=[];
  for(const m of meshes){
   const d=m?.morphTargetDictionary,v=m?.morphTargetInfluences;
   if(!d||!v||!Object.hasOwn(d,name))continue;
   const i=d[name];if(!Number.isInteger(i)||i<0||i>=v.length)throw new RangeError('Invalid morph index: '+name);
   slots.push([v,i]);
  }
  if(slots.length)setters[name]=w=>{for(const [v,i] of slots)v[i]=w;};
 }
 return setters;
}
