import {decode,inspect} from '../../rig.mjs';
import {compileMotion,worldPose} from '../shared-motion/motion.mjs';
import {makeMannequin,sampleLibrary} from '../shared-motion/samples.mjs';
import {createFaceControls} from '../face-controls/controls.mjs';
import {faceParts,palette} from '../face-controls/head.mjs';
import {createHairFit} from '../modular-hair/hair.mjs';
import {hairstyles,scalpAnchors} from '../modular-hair/styles.mjs';
import {followHandle,doorHandle,solveArm} from '../contact-examples/contact.mjs';

export const profiles=Object.freeze([
 Object.freeze({id:'compact',label:'Juniper · compact build',height:.89,width:.91,legs:.92,head:Object.freeze([.93,1,.96]),color:'#82bcca'}),
 Object.freeze({id:'tall',label:'Rowan · taller build',height:1.14,width:1.17,legs:1.06,head:Object.freeze([1.11,1.04,1.04]),color:'#d89a7d'}),
]);
export const duration=3.75;
export const hairOptions=Object.freeze([{id:'bald',label:'Bald base'},...hairstyles.map(({id,label})=>({id,label}))]);
const clamp=(x)=>Math.min(1,Math.max(0,x));
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
const source=makeMannequin();
const rigs=profiles.map(p=>{
 const rig=makeMannequin({...p,namespace:p.id+'/'});
 return {rig,animation:compileMotion(sampleLibrary,source,rig)};
});
const fixtureRoles=['hips','spine','head','leftthigh','rightthigh','leftshin','rightshin','leftfoot','rightfoot','leftarm','rightarm','leftforearm','rightforearm','lefthand','righthand'];
export function checkStarterAsset(bytes){
 const doc=decode(bytes), audit=inspect(doc);
 const extensions=doc.gltf.extensionsRequired??[];
 const external=[...(doc.gltf.buffers??[]),...(doc.gltf.images??[])].filter(x=>x.uri&&!x.uri.startsWith('data:'));
 const relevant=audit.skins.find(s=>fixtureRoles.every(role=>Object.hasOwn(s.mapped,role)))??audit.skins[0];
 const missingRoles=fixtureRoles.filter(role=>!Object.hasOwn(relevant?.mapped??{},role));
 return {...audit,extensions,externalCount:external.length,missingRoles,passed:!missingRoles.length&&!external.length&&!audit.findings.some(f=>f.level==='error')};
}
export function createStarterScene(fixture){
 if(!fixture?.passed)throw new Error('Starter requires a checked, self-contained GLB with the shared walk and contact roles.');

 const parts=faceParts(), faceWeights={}, authored=['eyeBlinkLeft','eyeBlinkRight'];
 const face=createFaceControls(Object.fromEntries(authored.map(k=>[k,v=>faceWeights[k]=v])));
 const actors=profiles.map((profile,i)=>{
  const {rig,animation}=rigs[i], fits=new Map(hairstyles.map(h=>[h.id,{
   positions:createHairFit(h,scalpAnchors(...profile.head)).read(), triangles:h.triangles,color:h.color
  }]));
  return {profile,rig,animation,fits,hair:i?'sweep':'crop'};
 });
 const readHair=()=>Object.fromEntries(actors.map(a=>[a.profile.id,a.hair]));
 function setHair(id,hair){
  const a=actors.find(a=>a.profile.id===id);
  if(!a||(hair!=='bald'&&!a.fits.has(hair)))throw new RangeError('Unknown actor or hairstyle');
  a.hair=hair;return readHair();
 }
 const reset=()=>{actors[0].hair='crop';actors[1].hair='sweep';face.reset();return sample(0);};
 function sample(seconds,{forceBlink=false}={}){
  if(!Number.isFinite(seconds))throw new TypeError('Sample time must be finite.');
  const t=Math.max(0,Math.min(duration,seconds));
  const blink=forceBlink?1:Math.max(0,1-Math.abs(t-1.93)/.13);
  face.animate({eyeBlinkLeft:blink,eyeBlinkRight:blink});
  const angle=.56*smooth(1.65,3.25,t);
  const approach=.45*(1-smooth(0,1.27,t));
  return {time:t,blink,angle,parts,palette,actors:actors.map(a=>{
   const {profile,rig,animation}=a;
   const walk=animation.sample('walk',Math.min(t,1.25));
   const settle=smooth(.92,1.27,t);
   for(const b of walk.bones){
    const q=lerp(b.rotation,[0,0,0,1],settle), n=Math.hypot(...q);
    b.rotation=q.map(x=>x/n);
   }
   const pose=worldPose(walk), feet=pose.filter(b=>b.role==='footL'||b.role==='footR');
   const floorLift=.042-Math.min(...feet.map(b=>b.position[1]));
   const joints=Object.fromEntries(pose.map(b=>[b.role,b.position.map((x,i)=>x+(i===2?-approach:i===1?floorLift:0))]));
   const meta=animation.info('walk');
   const shoulder=joints.armR, h=profile.height;
   const door={hinge:[.69*profile.width,0,.095],axis:[0,1,0],handleOffset:[-.44*profile.width,1.09*h,0]};
   const upper=dist(joints.foreR,shoulder),lower=dist(joints.handR,joints.foreR);
   const blend=smooth(1.25,1.65,t);
   const pole=lerp(joints.foreR,[.03,.77*h,.39],blend);
   const arm={shoulder,upper,lower,pole,fallbackDirection:[0,0,1]};
   const result=followHandle(arm,door,angle);
   if(blend>0){
    const rendered=blend===1?result:solveArm(arm,lerp(joints.handR,result.wrist,blend));
    joints.foreR=rendered.elbow;joints.handR=rendered.wrist;
   }
   return {
    id:profile.id,profile,rig,joints,walk:meta,hair:a.hair,fittedHair:a.fits.get(a.hair)??null,
    faceWeights:{...faceWeights},door:{...door,top:1.88*h,freeEdge:doorHandle({...door,handleOffset:[-.49*profile.width,0,0]},angle)},
    contact:{...result,upper,lower,active:blend===1,displayError:dist(joints.handR,result.target)}
   };
  })};
 }
 return Object.freeze({sample,setHair,reset,readHair});
}
