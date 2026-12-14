import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode} from '../rig.mjs';
import {bindNamedFaceMeshes,channels,presets,createFaceControls} from '../packages/face-controls/controls.mjs';
const fixture=decode(readFileSync(new URL('../packages/face-controls/portable-face.glb',import.meta.url)));
test('GLB contains real finite nonzero POSITION deltas for each named channel and node rotations for both eyes',()=>{
 const g=fixture.gltf, all=new Set(), view=new DataView(fixture.bin.buffer,fixture.bin.byteOffset,fixture.bin.byteLength);
 for(const mesh of g.meshes){
  const names=mesh.extras?.targetNames??[];
  for(const p of mesh.primitives){
   assert.equal(p.targets?.length??0,names.length);
   names.forEach((name,i)=>{
    all.add(name);const target=g.accessors[p.targets[i].POSITION],base=g.accessors[p.attributes.POSITION], bv=g.bufferViews[target.bufferView];
    assert.equal(target.type,'VEC3');assert.equal(target.count,base.count);let sum=0;
    for(let j=0;j<target.count*3;j++){const d=view.getFloat32(bv.byteOffset+j*4,true);assert.ok(Number.isFinite(d));sum+=Math.abs(d);}
    assert.ok(sum>0,name);
   });
  }
 }
 assert.deepEqual([...all].sort(),[...channels].sort());
 const anim=g.animations[0], eye=anim.channels.filter(x=>x.target.path==='rotation').map(c=>g.nodes[c.target.node].name);
 assert.deepEqual(eye,['eyeLeft','eyeRight']);
 assert.deepEqual(anim.channels.filter(x=>x.target.path==='weights').map(c=>g.nodes[c.target.node].name),['lidLeft','lidRight']);
});
test('controls support separate eyes, correctly reset presets, and report unbound shapes',()=>{
 const left={morphTargetDictionary:{eyeBlinkLeft:0,mouthSmileLeft:1},morphTargetInfluences:[0,0]};
 const right={morphTargetDictionary:{eyeBlinkRight:0},morphTargetInfluences:[0]};
 let gaze;const ctl=createFaceControls(bindNamedFaceMeshes([left,right]),(...x)=>gaze=x);
 ctl.applyPreset('winkLeft');assert.deepEqual(left.morphTargetInfluences,[1,.45]);assert.deepEqual(right.morphTargetInfluences,[0]);
 ctl.applyPreset('winkRight');assert.deepEqual(left.morphTargetInfluences,[0,0]);assert.deepEqual(right.morphTargetInfluences,[1]);
 assert.ok(ctl.applyPreset('smile').missing.includes('mouthSmileRight'));
 ctl.look(90,-90);assert.deepEqual(gaze,[25,-18]);ctl.reset();assert.deepEqual(gaze,[0,0]);
 assert.throws(()=>ctl.animate({eyeBlinkLeft:Infinity}),/finite/);
 assert.equal(ctl.available().length,3);assert.ok(Object.isFrozen(presets.neutral));
});
