import {test} from 'node:test';
import assert from 'node:assert/strict';
import {solveArm,meetHands,doorHandle} from '../packages/contact-examples/contact.mjs';
import {fits,contactScene} from '../packages/contact-examples/scenes.mjs';
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' != '+b);
const rig={shoulder:[0,0,0],upper:.6,lower:.4,pole:[0,1,0]};
test('full extension, folded limits, and fixed segment lengths',()=>{
 for(const [step,status,targetDistance] of [[2,'too-far',1],[.01,'too-close',.2],[.53,'reachable',.53],[1,'reachable',1],[0,'too-close',.2]]){
  const a=solveArm(rig,[step,0,0]);
  assert.equal(a.status,status);near(distance(a.shoulder,a.wrist),targetDistance);
  near(distance(a.shoulder,a.elbow),rig.upper);near(distance(a.elbow,a.wrist),rig.lower);
  near(a.error,Math.abs(step-targetDistance));
 }
 const a=solveArm({...rig,upper:.4},[0,0,0]);
 near(distance(a.elbow,a.wrist),.4);near(a.error,0);
 assert.ok(a.elbow.every(Number.isFinite));
 const tiny=solveArm({...rig,upper:.4},[Number.MIN_VALUE,0,0]);
 assert.ok([...tiny.elbow,...tiny.wrist].every(Number.isFinite));near(tiny.error,0);
});
test('both rig proportions maintain meeting and hinge contact with continuous finite movement',()=>{
 for(const f of fits)for(const mode of ['meet','door']){
  let last;
  for(let i=0;i<=240;i++){
   const scene=contactScene(f,mode,i/30);
   assert.ok(scene.arms.every(a=>a.reachable));if(mode==='meet')near(scene.separation,0);
   for(const [j,a] of scene.arms.entries()){
    near(a.error,0);near(distance(a.shoulder,a.elbow),f.upper);near(distance(a.elbow,a.wrist),f.lower);
    assert.ok([...a.elbow,...a.wrist].every(Number.isFinite));
    if(last)assert.ok(distance(a.elbow,last[j].elbow)<.04&&distance(a.wrist,last[j].wrist)<.04);
   }
   last=scene.arms;
  }
 }
});
test('out-of-reach examples report nonzero gaps without scaling, including a two-hand miss',()=>{
 for(const f of fits)for(const mode of ['meet','door']){
  const s=contactScene(f,mode,1,{outOfReach:true});assert.ok(s.arms.some(a=>!a.reachable&&a.error>.1));
 }
 const a=meetHands(rig,{...rig,shoulder:[3,0,0]},[1.5,0,0]);near(a.separation,1);assert.equal(a.reachable,false);
});
test('axis rotation keeps hinge radius and rejects invalid data',()=>{
 const p=doorHandle({hinge:[1,2,3],axis:[0,2,0],handleOffset:[.8,1.1,0]},Math.PI/2);
 near(p[0],1);near(p[1],3.1);near(p[2],2.2);
 assert.throws(()=>doorHandle({hinge:[0,0,0],axis:[0,0,0],handleOffset:[1,0,0]},0),/nonzero/);
 assert.throws(()=>solveArm(rig,[Infinity,0,0]),/finite/);
 assert.throws(()=>solveArm({...rig,lower:0},[1,0,0]),/segment/);
 const a=solveArm({...rig,pole:[1,0,0]},[.7,0,0]);assert.ok(a.elbow.every(Number.isFinite));
});
