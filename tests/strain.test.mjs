import {test} from 'node:test';
import assert from 'node:assert/strict';
import {areaRatios,jointSurface,scan,readSuite} from '../packages/contact-examples/strain.mjs';

test('triangle area detects collapse, stretch and rigid poses',()=>{
 const xyz=[[0,0,0],[1,0,0],[0,1,0]];
 for(const n of [0,1,2])assert.equal(areaRatios(xyz,[[2,0,0],[2,1,0],[2,0,n]],[[0,1,2]])[0],n);
 assert.throws(()=>areaRatios(xyz,xyz,[[0,1,3]]));
 const skin=jointSurface([-1,0,0],[0,0,0],[0,1,0]);
 assert.ok(skin.some(f=>f.ratio<.8)&&skin.some(f=>f.ratio>1.2));
});
test('contact suites carry no mesh and recompute peak errors',()=>{
 const clip=scan({mode:'climb',far:true,fps:24});
 assert.equal(clip.results.length,4);
 assert.ok(clip.results[0].exceeded>0);
 assert.equal(clip.targetClip.length,48);
 const replay=readSuite({...clip,results:[]});
 assert.deepEqual(replay,clip);
 assert.throws(()=>scan({mode:'row',fps:30000}));
});
