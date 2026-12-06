import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode, inspect} from '../rig.mjs';
const bytes=n=>readFileSync(new URL('../fixtures/'+n+'.glb',import.meta.url));
const load=n=>inspect(decode(bytes(n)));
test('clean mannequin has recognized major joints and independent controls',()=>{
 const r=load('mannequin');assert.deepEqual(r.findings,[]);const s=r.skins[0];assert.ok(s.vertices>200);assert.equal(s.unchecked,0);assert.deepEqual(s.optionalMissing,[]);assert.equal(new Set(Object.values(s.mapped)).size,Object.keys(s.mapped).length);
});
test('planted weight, sum and joint-index issues are caught',()=>{
 const codes=load('bad-weights').findings.map(x=>x.code);for(const c of ['VERTEX_JOINT_INDEX','INVALID_WEIGHT','WEIGHT_SUM'])assert.ok(codes.includes(c),c);
});
test('detached thumbs do not pass the hand chains',()=>assert.equal(load('detached-thumb').findings.filter(x=>x.code==='CHAIN').length,2));
test('low knee fixture has deliberately displaced joints and is for manual review',()=>{
 const {gltf}=decode(bytes('low-knee'));assert.equal(gltf.nodes.find(x=>x.name==='LeftLeg').translation[1],-.65);
});
test('truncation and invalid GLB magic fail safely',()=>{const b=bytes('mannequin');assert.throws(()=>decode(b.subarray(0,b.length-4)),/header/);b[0]=0;assert.throws(()=>decode(b),/header/);});
test('reports unsupported sparse weights as untested, not a clean pass',()=>{
 const d=decode(bytes('mannequin'));d.gltf.accessors[2].sparse={count:1}; assert.equal(inspect(d).skins[0].unchecked,1);
});
test('detects multiple parents and cyclic references',()=>{
 const d=decode(bytes('mannequin'));d.gltf.nodes[3].children=[0,2];const codes=inspect(d).findings.map(x=>x.code);assert.ok(codes.includes('CYCLE'));assert.ok(codes.includes('MULTI_PARENT'));
});
