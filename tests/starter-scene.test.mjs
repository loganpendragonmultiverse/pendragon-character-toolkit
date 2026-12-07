import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {checkStarterAsset,createStarterScene,duration,profiles} from '../packages/starter-scene/scene.mjs';

const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const bundledAsset=await readFile(new URL('../fixtures/mannequin.glb',import.meta.url));
const checked=checkStarterAsset(bundledAsset);
const almost=(a,b,precision=1e-8)=>assert.ok(Math.abs(a-b)<precision,`${a} vs ${b}`);

test('check the real bundled, self-contained GLB bytes',async()=>{
 const asset=bundledAsset, out=checked;
 assert.ok(out.passed);
 assert.equal(out.externalCount,0);
 assert.ok(out.skins[0].vertices>0);
 for(const role of ['hips','head','lefthand','righthand'])assert.ok(Object.hasOwn(out.skins[0].mapped,role));
 assert.throws(()=>checkStarterAsset(asset.subarray(0,16)));
});
test('reject a fixture with a required contact role removed',()=>{
 const copy=Buffer.from(bundledAsset);
 const offset=copy.indexOf(Buffer.from('RightHand'));
 assert.ok(offset>=0,'fixture contains the expected hand name');
 copy.write('TestXHand',offset);
 const broken=checkStarterAsset(copy);
 assert.deepEqual(broken.missingRoles,['righthand']);
 assert.equal(broken.passed,false);
 assert.throws(()=>createStarterScene(broken),/requires a checked/);
 assert.throws(()=>createStarterScene(),/requires a checked/);
});
test('run the same authored walk on two differently proportioned, independent rigs',()=>{
 const s=createStarterScene(checked), first=s.sample(0), next=s.sample(.31);
 assert.deepEqual(first.actors.map(a=>a.id),profiles.map(a=>a.id));
 assert.deepEqual(first.actors[0].walk.mapped, first.actors[1].walk.mapped);
 assert.notEqual(first.actors[0].rig.bones[0].id,first.actors[1].rig.bones[0].id);
 assert.notEqual(first.actors[0].contact.upper,first.actors[1].contact.upper);
 for(let i=0;i<2;i++)assert.ok(distance(first.actors[i].joints.footL,next.actors[i].joints.footL)>.03);
});
for(const {id} of profiles){
 test(`${id}: preserve limb length throughout the reach and keep contact on a moving door`,()=>{
  const s=createStarterScene(checked),actor=t=>s.sample(t).actors.find(a=>a.id===id);
  assert.equal(actor(0).contact.active,false);
  const start=actor(1.65),end=actor(duration);
  assert.ok(distance(start.contact.target,end.contact.target)>.10);
  for(let i=0;i<=225;i++){
   const t=i*duration/225,{contact:c,joints:p}=actor(t);
   almost(distance(p.armR,p.foreR),c.upper);
   almost(distance(p.foreR,p.handR),c.lower);
   if(t>=1.65){assert.ok(c.active);assert.ok(c.reachable);almost(c.displayError,0);}
  }
 });
 test(`${id}: move evaluated eyelid vertices and switch fitted hair without changing body pose`,()=>{
  const s=createStarterScene(checked), find=f=>f.actors.find(a=>a.id===id);
  const open=s.sample(1.75), closed=s.sample(1.75,{forceBlink:true});
  for(const side of ['Left','Right']){
   const key='eyeBlink'+side, part=closed.parts.find(p=>p.id==='lid'+side);
   const n=part.targets[key].findIndex(d=>Math.abs(d)>.03);
   assert.ok(n>=0);
   const vertex=f=>part.p[n]+part.targets[key][n]*find(f).faceWeights[key];
   assert.notEqual(vertex(open),vertex(closed));
  }
  const at=s.sample(1.93),target=find(at);
  assert.equal(target.faceWeights.eyeBlinkLeft,1);
  assert.equal(target.faceWeights.eyeBlinkRight,1);
  const other=at.actors.find(a=>a.id!==id),positions=target.fittedHair.positions;
  s.setHair(id,'bald');
  assert.equal(find(s.sample(1.93)).fittedHair,null);
  s.setHair(id,target.hair==='crop'?'sweep':'crop');
  const swapped=s.sample(1.93);
  assert.notDeepEqual(find(swapped).fittedHair.positions,positions);
  assert.deepEqual(find(swapped).joints,target.joints);
  assert.equal(swapped.actors.find(a=>a.id!==id).hair,other.hair);
  assert.deepEqual(s.reset().actors.map(a=>a.hair),['crop','sweep']);
 });
}
