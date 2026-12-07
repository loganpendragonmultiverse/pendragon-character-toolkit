import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createBodyResponse} from '../packages/body-response/response.mjs';
const positions=new Float64Array([0,0,0,.2,0,0,0,0,-.45]);
const region={id:'front',center:[0,0,0],normal:[0,0,1],radius:.4,depth:.1,back:.25};
function actor(){return createBodyResponse({restPositions:positions,regions:[region],maxDepth:.09,attack:.1,recovery:.3});}
const xyz=a=>a.apply({output:new Float64Array(positions.length)});
test('deformation is local, actors do not share resets and recovery returns toward neutral',()=>{
 const a=actor(),b=actor();a.press('a','front');a.advance(.2);
 const out=xyz(a);assert.ok(out[2]<out[5]&&out[5]<0);assert.equal(out[8],positions[8]);
 assert.deepEqual(xyz(b),positions);
 b.press('b','front',{strength:.6});b.advance(.2);const snapshot=xyz(b);a.reset();assert.deepEqual(xyz(a),positions);assert.deepEqual(xyz(b),snapshot);
 b.release('b');b.advance(.3);assert.ok(xyz(b)[2]>snapshot[2]);b.advance(8);assert.deepEqual(xyz(b),positions);
});
test('attack and recovery are stable across time-step subdivision and overlap is capped',()=>{
 const a=actor(),b=actor();
 for(const x of [a,b]){x.press('a','front');x.press('b','front');}
 a.advance(.4);for(let i=0;i<8;i++)b.advance(.05);
 assert.ok(Math.abs(a.inspect()[0].amount-b.inspect()[0].amount)<1e-14);
 assert.ok(Math.abs(xyz(a)[2])<=.0900000000001);
});
test('independent output cannot alias the input and invalid contact points fail',()=>{
 const a=actor();
 assert.throws(()=>a.apply({positions,output:positions}),/separate/);
 assert.throws(()=>a.press('no','front',{point:[.6,0,0]}),/outside/);
 assert.throws(()=>a.apply({positions:new Float64Array([0,0,NaN])}),/finite/);
 assert.throws(()=>a.advance(-1),/nonnegative/);
});
