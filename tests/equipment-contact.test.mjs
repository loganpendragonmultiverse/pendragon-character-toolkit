import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentScene,stationModes,stationFits} from '../packages/contact-examples/stations.mjs';

const gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} is not ${b}`);
const same=(a,b)=>near(gap(a,b),0);

test('all three calibrated station trajectories keep both rigs reachable and segment lengths unchanged',()=>{
 for(const [id,fit] of Object.entries(stationFits))for(const mode of stationModes)for(let i=0;i<=1440;i++){
  const s=equipmentScene(id,mode,i/120);
  for(const j of s.joints){
   assert.equal(j.hand.reachable,true,`${id} ${mode} frame ${i} hand`);
   assert.equal(j.foot.reachable,true,`${id} ${mode} frame ${i} foot`);
   near(gap(j.hand.elbow,j.hand.shoulder),fit.upper);near(gap(j.hand.wrist,j.hand.elbow),fit.lower);
   near(gap(j.foot.knee,j.foot.hip),fit.thigh);near(gap(j.foot.ankle,j.foot.knee),fit.shin);
   same(j.hand.wrist,j.hand.target);same(j.foot.ankle,j.foot.target);
  }
 }
});
test('row catch/finish moves the seat and bar while targets stay on the footboard',()=>{
 for(const id of Object.keys(stationFits)){
  const a=equipmentScene(id,'row',0),b=equipmentScene(id,'row',1.25),c=equipmentScene(id,'row',2.5);
  assert.ok(b.seat[2]<a.seat[2]);same(a.seat,c.seat);
  assert.ok(b.joints[0].hand.target[2]<a.joints[0].hand.target[2]);
  same(a.board,b.board);
  for(let i=0;i<2;i++)same(a.joints[i].foot.target,b.joints[i].foot.target);
  near(a.hips[2],a.seat[2]);near(b.hips[2],b.seat[2]);
 }
});
test('climb opposites trade high targets; feet and hands stay in wall planes',()=>{
 for(const id of Object.keys(stationFits)){
  const hi=equipmentScene(id,'climb',Math.PI/4.8),lo=equipmentScene(id,'climb',Math.PI*3/4.8);
  assert.ok(hi.joints[0].hand.target[1]>hi.joints[1].hand.target[1]);
  assert.ok(lo.joints[0].hand.target[1]<lo.joints[1].hand.target[1]);
  assert.ok(hi.joints[0].foot.target[1]<hi.joints[1].foot.target[1]);
  assert.ok(lo.joints[0].foot.target[1]>lo.joints[1].foot.target[1]);
  assert.ok(lo.climbHeight>hi.climbHeight);
  for(const j of [...hi.joints,...lo.joints]){near(j.hand.target[2],.5);near(j.foot.target[2],.41);}
 }
});
test('sled translates the two post targets as one prop and reverses foot swing',()=>{
 for(const [id,f] of Object.entries(stationFits)){
  const a=equipmentScene(id,'sled',.1),b=equipmentScene(id,'sled',.1+.5/.84);
  for(const s of [a,b]){
   for(const j of s.joints)near(s.sled[2]-j.hand.target[2],.3*f.depth);
   near(gap(s.joints[0].hand.target,s.joints[1].hand.target),.5);
  }
  assert.ok(a.joints[0].foot.target[1]>a.joints[1].foot.target[1]);
  assert.ok(b.joints[0].foot.target[1]<b.joints[1].foot.target[1]);
  assert.notEqual(a.sled[2],equipmentScene(id,'sled',.21).sled[2]);
 }
});
test('unreachable grip is reported while feet remain reachable; input validation is explicit',()=>{
 for(const id of Object.keys(stationFits))for(const mode of stationModes){
  const s=equipmentScene(id,mode,1,{outOfReach:true});
  for(const j of s.joints){
   assert.equal(j.hand.status,'too-far');
   assert.ok(j.hand.error>.1);
   assert.equal(j.foot.reachable,true);
  }
 }
 assert.throws(()=>equipmentScene('toString','row',0),/Unknown equipment rig/);
 assert.throws(()=>equipmentScene('compact','bad',0),/Unknown equipment scene/);
 assert.throws(()=>equipmentScene('compact','row',NaN),/Equipment time/);
});
