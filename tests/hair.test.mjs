import {test} from 'node:test';
import assert from 'node:assert/strict';
import {anchorFrame,createHairFit} from '../packages/modular-hair/hair.mjs';
import {hairstyles,scalpAnchors} from '../packages/modular-hair/styles.mjs';
test('two original indexed meshes have valid layouts and fit onto the exact source anchors',()=>{
 for(const s of hairstyles){
  assert.equal(s.positions.length,s.flex.length*3);assert.ok(s.triangles.every(i=>i>=0&&i<s.flex.length));
  const output=createHairFit(s,s.anchors).read();
  assert.ok(output.every((v,i)=>Math.abs(v-s.positions[i])<2e-7));
 }
 assert.notDeepEqual(hairstyles[0].positions,hairstyles[1].positions);
});
test('fitting scales via anchors and spring resets do not leak between actors',()=>{
 const s=hairstyles[1],a=createHairFit(s,scalpAnchors(.88,1,1)),b=createHairFit(s,scalpAnchors(1.16,1,1));
 const basicA=a.read(),restB=b.read();assert.notDeepEqual(basicA,restB);
 a.update(.1,[3,0,2]);assert.notDeepEqual(a.read(),basicA);assert.deepEqual(b.read(),restB);
 const moved=a.read();for(let i=0;i<s.flex.length;i++)if(s.flex[i]===0)assert.equal(moved[i*3],basicA[i*3]);
 assert.deepEqual(a.reset(),basicA);assert.deepEqual(a.state().sway,[0,0,0]);
 assert.notDeepEqual(a.reanchor(scalpAnchors(1.09,1,1)),basicA);
});
test('bad anchor geometry, bad weights and invalid update intervals fail',()=>{
 assert.throws(()=>anchorFrame({left:[0,0,0],right:[1,0,0],front:[2,0,0]}),/collinear/);
 const s=hairstyles[0];
 assert.throws(()=>createHairFit({...s,flex:[2,...s.flex.slice(1)]},s.anchors),/Flex weights/);
 assert.throws(()=>createHairFit(s,s.anchors).update(-1),/nonnegative/);
});
