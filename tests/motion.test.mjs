import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compileMotion,createPlayer,axisAngle,worldPose,rotateVector,prepareRig} from '../packages/shared-motion/motion.mjs';
import {makeMannequin,sampleLibrary} from '../packages/shared-motion/samples.mjs';
const a=makeMannequin(), b=makeMannequin({height:1.2,legs:1.15,namespace:'t_'});
test('two differently proportioned rigs share clips, angles and timing without changing rest lengths',()=>{
 const source=compileMotion(sampleLibrary,a,a),target=compileMotion(sampleLibrary,a,b);
 const pose=target.sample('walk',.42),original=source.sample('walk',.42);
 assert.equal(pose.time,original.time);
 assert.equal(pose.bones.find(n=>n.role==='shinL').id,'t_shinL');
 assert.ok(Math.abs(pose.bones.find(n=>n.role==='shinL').position[1])>Math.abs(original.bones.find(n=>n.role==='shinL').position[1]));
 const x=pose.bones.find(n=>n.role==='shinL').rotation,y=original.bones.find(n=>n.role==='shinL').rotation;
 assert.ok(x.every((n,i)=>Math.abs(n-y[i])<1e-12));
 assert.notDeepEqual(worldPose(pose).find(n=>n.role==='handL').position,worldPose(target.sample('walk',.65)).find(n=>n.role==='handL').position);
 assert.equal(target.info('walk').missing.length,0);
});
test('missing roles are explicit and an incompatible parent hierarchy errors',()=>{
 const alt={...b,bones:b.bones.filter(x=>x.role!=='handR')};
 assert.deepEqual(compileMotion(sampleLibrary,a,alt).info('wave').missing,['handR']);
 assert.throws(()=>prepareRig({bones:[{id:'x',parent:'none',position:[0,0,0]}]}),/parent/);
});
test('basis correction preserves the intended world-space rotation across differently oriented bones',()=>{
 const s={bones:[{id:'s',role:'bone',position:[0,0,0]}]};
 const d={bones:[{id:'d',role:'bone',position:[0,0,0],rotation:axisAngle([0,0,1],Math.PI/2)}]};
 const l={schema:'pendragon-motion-1',clips:[{id:'turn',duration:1,rotation:[{role:'bone',keys:[[0,axisAngle([1,0,0],0)],[1,axisAngle([1,0,0],Math.PI/2)]]}]}]};
 const r=compileMotion(l,s,d).sample('turn',1).bones[0].rotation;
 assert.ok(rotateVector(r,[1,0,0]).every((x,i)=>Math.abs(x-[0,0,1][i])<1e-10));
});
test('players isolate state, wrap loops, and stop at the end of one-shots',()=>{
 const c=compileMotion(sampleLibrary,a,b),p=createPlayer(c,'walk'),q=createPlayer(c,'walk');
 p.play();assert.ok(Math.abs(p.tick(1.5).time-.25)<1e-10);assert.equal(q.state().time,0);
 p.play('wave');p.tick(4);assert.equal(p.state().playing,false);assert.equal(p.state().time,1.8);
 const rest=p.sample().bones.find(x=>x.role==='handR');assert.deepEqual(rest.rotation,[0,0,0,1]);
});
test('bad time sequences and zero quaternions are rejected',()=>{
 const broken={schema:'pendragon-motion-1',clips:[{id:'test',duration:1,rotation:[{role:'head',keys:[[0,[0,0,0,0]]]}]}]};
 assert.throws(()=>compileMotion(broken,a,b),/zero/);
 broken.clips[0].rotation[0].keys=[[.5,[0,0,0,1]],[.2,[0,0,0,1]]];
 assert.throws(()=>compileMotion(broken,a,b),/strictly/);
});
