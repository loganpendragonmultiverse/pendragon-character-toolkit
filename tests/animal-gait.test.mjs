import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyzeGait} from '../packages/animal-gait-check/gait.mjs';
import {syntheticQuadruped,trotAt} from '../packages/animal-gait-check/samples.mjs';
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,'expected '+a+' ≈ '+b);
function trace(items) {
 return items.map(([time,x,y,stance])=>({time,feet:{paw:{position:[x,y,0],stance}}}));
}
test('original planted fixture is clean and the planted fault flags only front-left',()=>{
 const good=analyzeGait(syntheticQuadruped()),bad=analyzeGait(syntheticQuadruped({sliding:true}));
 assert.equal(good.flagged,0);assert.ok(good.feet.every(row=>row.slideDistance===0));
 assert.ok(bad.flagged>=4);assert.deepEqual(bad.feet.filter(row=>row.flagged).map(row=>row.foot),['front-left']);
 assert.deepEqual(bad.feet.map(row=>row.transitions),good.feet.map(row=>row.transitions));
 const f=good.feet[0];
 const early=f.stances.find(r=>!r.startClipped&&!r.endClipped&&r.end<trotAt);
 const late=f.stances.find(r=>!r.startClipped&&!r.endClipped&&r.start>trotAt);
 assert.ok(early.duration>late.duration);
});
test('irregular samples use time weighting and expose transition uncertainty',()=>{
 const f=analyzeGait(trace([[0,0,0,true],[.10,.03,.1,true],[.30,.01,.4,true],[.48,.20,.6,false],[.60,.3,.8,false]])).feet[0];
 approx(f.stanceTime,.39);approx(f.swingTime,.21);approx(f.dutyCycle,.65);approx(f.slideDistance,.05);
 approx(f.stances[0].maxOffset,.03);approx(f.meanSlideSpeed,.05/.30);approx(f.peakSlideSpeed,.3);
 assert.deepEqual(f.transitions,[{type:'liftoff',time:.39,earliest:.30,latest:.48}]);assert.equal(f.flagged,1);
 assert.ok(f.stances[0].startClipped&&!f.stances[0].endClipped);
});
test('only horizontal movement during consecutive stance samples counts',()=>{
 const f=analyzeGait(trace([[0,0,0,true],[.06,0,.4,true],[.1,.8,.8,false],[.2,1.5,0,true],[.3,1.5,0,true]])).feet[0];
 assert.equal(f.slideDistance,0);assert.equal(f.transitions.length,2);
 assert.ok(f.stances[1].endClipped);
});
test('long gaps cannot produce fake stance or slip or impact duty cycle',()=>{
 const r=analyzeGait(trace([[0,0,0,true],[.08,0,0,true],[.90,9,0,true],[1.04,9,0,true]]));
 assert.equal(r.gaps.length,1);assert.equal(r.feet[0].stances.length,2);
 assert.equal(r.feet[0].slideDistance,0);approx(r.feet[0].observedTime,.22);assert.equal(r.feet[0].dutyCycle,1);
 assert.ok(r.feet[0].stances.every(x=>x.startClipped&&x.endClipped));
 const blank=analyzeGait(trace([[0,0,0,true],[1,8,0,true]])).feet[0];
 assert.equal(blank.dutyCycle,null);assert.equal(blank.meanSlideSpeed,null);
});
test('malformed, nonfinite or reordered samples are rejected with useful messages',()=>{
 assert.throws(()=>analyzeGait([]),/2 to 50,000/);
 assert.throws(()=>analyzeGait(trace([[0,0,0,true],[0,0,0,true]])),/strictly increasing/);
 assert.throws(()=>analyzeGait(trace([[0,0,0,true],[.1,Infinity,0,true]])),/position/);
 assert.throws(()=>analyzeGait(trace([[0,0,0,true],[.1,0,0,'stance']])),/boolean stance/);
 assert.throws(()=>analyzeGait([{time:0,feet:{a:{position:[0,0,0],stance:true}}},{time:.1,feet:{b:{position:[0,0,0],stance:true}}}]),/same named feet/);
});
