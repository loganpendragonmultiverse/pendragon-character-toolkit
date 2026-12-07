export const VERSION='0.3.0';
const I=[0,0,0,1], O=[0,0,0];
const finite=(x,n)=>{if(typeof x!=='number'||!Number.isFinite(x))throw new TypeError(n+' must be finite');return x;};
const vec=(a,n,label)=>{if(a?.length!==n)throw new TypeError(label+' must have '+n+' components');return Array.from(a,x=>finite(x,label));};
const add=(a,b)=>a.map((x,i)=>x+b[i]), scale=(a,s)=>a.map(x=>x*s);
const mul=([x,y,z,w],[a,b,c,d])=>[w*a+x*d+y*c-z*b,w*b-x*c+y*d+z*a,w*c+x*b-y*a+z*d,w*d-x*a-y*b-z*c];
const inv=([x,y,z,w])=>[-x,-y,-z,w];
const qnorm=(a)=>{const s=Math.hypot(...a);if(!(s>1e-12))throw new RangeError('zero rotation quaternion');return scale(a,1/s);};
export const rotateVector=(q,v)=>mul(mul(q,[...v,0]),inv(q)).slice(0,3);
export function axisAngle(axis, angle){
 const a=vec(axis,3,'axis'), n=Math.hypot(...a);
 if(!(n>1e-12))throw new RangeError('zero rotation axis');
 const half=finite(angle,'angle')/2;return [...scale(a,Math.sin(half)/n),Math.cos(half)];
}
const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
function slerp(a,b,t){
 let dot=a.reduce((s,x,i)=>s+x*b[i],0);
 if(dot<0){b=scale(b,-1);dot=-dot;}
 if(dot>.9995)return qnorm(lerp(a,b,t));
 const t0=Math.acos(Math.min(1,dot)), den=Math.sin(t0);
 return add(scale(a,Math.sin((1-t)*t0)/den),scale(b,Math.sin(t*t0)/den));
}
export function prepareRig(rig){
 if(!Array.isArray(rig?.bones)||!rig.bones.length)throw new TypeError('Rig requires a parent-first bone array');
 const known=new Set(), roles=new Set(), worlds=new Map();
 const bones=rig.bones.map(b=>{
  if(typeof b?.id!=='string'||!b.id||known.has(b.id))throw new TypeError('Bone IDs must be unique and nonempty');
  if(b.parent!=null&&!known.has(b.parent))throw new RangeError('Rig parents must appear before children');
  if(b.role!=null&&(typeof b.role!=='string'||!b.role||roles.has(b.role)))throw new TypeError('Rig roles must be unique and nonempty');
  const rotation=qnorm(vec(b.rotation??I,4,'rest rotation')), position=vec(b.position,3,'rest position');
  const world=mul(worlds.get(b.parent)??I,rotation);
  known.add(b.id);if(b.role!=null)roles.add(b.role);worlds.set(b.id,world);
  return {id:b.id,parent:b.parent??null,role:b.role??null,position,rotation,world};
 });
 const units=finite(rig.motionScale??1,'motionScale');if(units<=0)throw new RangeError('motionScale must be positive');
 return {bones,units};
}
function readTracks(tracks,duration,validRoles,dim){
 const out=new Map();
 for(const track of tracks??[]){
  if(!validRoles.has(track.role)||out.has(track.role))throw new RangeError('Unknown or duplicate source role: '+track.role);
  if(!Array.isArray(track.keys)||!track.keys.length)throw new TypeError('Track needs keyframes');
  let prev=-1;
  const keys=track.keys.map(([t,value])=>{
   finite(t,'key time');if(t<0||t>duration||t<=prev)throw new RangeError('Key times must strictly increase within the clip');prev=t;
   const v=vec(value,dim,'key value');return [t,dim===4?qnorm(v):v];
  });
  out.set(track.role,keys);
 }
 return out;
}
function at(keys,t,blend){
 if(t<=keys[0][0])return keys[0][1];
 if(t>=keys.at(-1)[0])return keys.at(-1)[1];
 let lo=0,hi=keys.length-1;
 while(hi-lo>1){const m=(lo+hi)>>1;if(t>=keys[m][0])lo=m;else hi=m;}
 return blend(keys[lo][1],keys[hi][1],(t-keys[lo][0])/(keys[hi][0]-keys[lo][0]));
}
export function compileMotion(library,sourceRig,targetRig){
 if(library?.schema!=='pendragon-motion-1'||!Array.isArray(library.clips)||!library.clips.length)throw new TypeError('Expected pendragon-motion-1 manifest with clips');
 const src=prepareRig(sourceRig),dst=prepareRig(targetRig);
 const sourceByRole=new Map(src.bones.filter(b=>b.role).map(b=>[b.role,b]));
 const targetRoles=new Set(dst.bones.map(b=>b.role));
 const clips=new Map();
 for(const c of library.clips){
  if(typeof c?.id!=='string'||!c.id||clips.has(c.id))throw new TypeError('Clip IDs must be unique and nonempty');
  const duration=finite(c.duration,'duration');if(duration<=0)throw new RangeError('Clip duration must be positive');
  const rotation=readTracks(c.rotation,duration,sourceByRole,4), translation=readTracks(c.translation,duration,sourceByRole,3);
  if(!rotation.size&&!translation.size)throw new RangeError('Clip has no motion tracks');
  const mapped=Array.from(new Set([...rotation.keys(),...translation.keys()])).filter(x=>targetRoles.has(x));
  const missing=Array.from(new Set([...rotation.keys(),...translation.keys()])).filter(x=>!targetRoles.has(x));
  const markers=(c.markers??[]).map(m=>{
   if(typeof m?.label!=='string'||!m.label.trim()||finite(m.time,'marker time')<0||m.time>duration)throw new TypeError('Invalid clip marker');
   return {time:m.time,label:m.label};
  }).sort((a,b)=>a.time-b.time);
  clips.set(c.id,{duration,loop:c.loop===true,label:String(c.label??c.id),id:c.id,rotation,translation,mapped,missing,markers});
 }
 const info=({id,label,duration,loop,mapped,missing,markers})=>({id,label,duration,loop,mapped:[...mapped],missing:[...missing],markers:markers.map(x=>({...x}))});
 const find=id=>{if(!clips.has(id))throw new RangeError('Unknown clip: '+id);return clips.get(id);};
 function sample(id,seconds,{loop}={}){
  const c=find(id),t0=finite(seconds,'sample time'),t=(loop??c.loop)?((t0%c.duration)+c.duration)%c.duration:Math.min(c.duration,Math.max(0,t0));
  return {clip:c.id,time:t,bones:dst.bones.map(b=>{
   const a=sourceByRole.get(b.role), r=c.rotation.get(b.role), p=c.translation.get(b.role);
   let rotation=b.rotation.slice(),position=b.position.slice();
   if(a&&r){
    const basis=mul(inv(b.world),a.world);
    rotation=qnorm(mul(b.rotation,mul(mul(basis,at(r,t,slerp)),inv(basis))));
   }
   if(a&&p){
    const sourceParentWorld=src.bones.find(x=>x.id===a.parent)?.world??I;
    const targetParentWorld=dst.bones.find(x=>x.id===b.parent)?.world??I;
    position=add(position,scale(rotateVector(mul(inv(targetParentWorld),sourceParentWorld),at(p,t,lerp)),dst.units/src.units));
   }
   return {id:b.id,parent:b.parent,role:b.role,position,rotation};
  })};
 }
 return Object.freeze({clips:()=>Array.from(clips.values(),info),info:id=>info(find(id)),sample});
}
export function createPlayer(motion,initial){
 let id=initial,t=0,speed=1,playing=false;motion.info(id);
 const draw=()=>motion.sample(id,t);
 return Object.freeze({play:(next=id)=>{motion.info(next);if(id!==next){id=next;t=0;}playing=true;return draw();},pause:()=>{playing=false;return draw();},seek:time=>{t=finite(time,'seek time');return draw();},speed:value=>{speed=finite(value,'speed');return speed;},tick:dt=>{finite(dt,'seconds');if(dt<0)throw new RangeError('tick requires nonnegative elapsed time');if(playing){t+=dt*speed;const c=motion.info(id);if(!c.loop&&t>=c.duration){t=c.duration;playing=false;}if(!c.loop&&t<0){t=0;playing=false;}}return draw();},sample:draw,state:()=>({id,time:t,speed,playing})});
}
export function worldPose(pose){
 const result=new Map();
 for(const b of pose.bones){
  const parent=result.get(b.parent), position=parent?add(parent.position,rotateVector(parent.rotation,b.position)):b.position.slice();
  result.set(b.id,{...b,position,rotation:parent?mul(parent.rotation,b.rotation):b.rotation.slice()});
 }
 return Array.from(result.values());
}
