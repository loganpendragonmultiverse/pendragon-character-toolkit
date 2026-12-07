import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSliderRig,bindNamedMorphs} from '../packages/shape-sliders/sliders.mjs';
import {mannequinProfile} from '../packages/shape-sliders/profile.mjs';
function actor(){
 const mesh={morphTargetDictionary:{abdomen:0,upperStomach:1,chest:2,waist:3,hips:4},morphTargetInfluences:[0,0,0,0,0]};
 let vertical=1;
 return {mesh,rig:createSliderRig(mannequinProfile,{morph:bindNamedMorphs(mesh),driver:{read:()=>vertical,write:(_,v)=>{vertical=v;}}}),height:()=>vertical};
}
test('labels, both endpoints, combined abdomen correction, and calibrated height reset',()=>{
 const {rig,mesh,height}=actor();
 assert.deepEqual(rig.controls().map(x=>x.label),['Abdomen','Chest','Waist','Hips','Height']);
 rig.set('abdomen',-1.4);assert.deepEqual(mesh.morphTargetInfluences.slice(0,2),[-.8,-.3]);
 rig.setMany({abdomen:1.8,bust:1.3,waist:1.6,hips:1.4,height:2});assert.deepEqual(mesh.morphTargetInfluences,[1.2,.7,1,1,1]);assert.equal(height(),1.14);
 rig.set('waist',-1.3);assert.equal(mesh.morphTargetInfluences[3],-.8);assert.equal(mesh.morphTargetInfluences[0],1.2);
 rig.reset();assert.deepEqual(mesh.morphTargetInfluences,[0,0,0,0,0]);assert.equal(height(),1);
});
test('shared targets add relative to their starting value and instance state is independent',()=>{
 let x=.25;const binding={type:'morph',target:'shared',minDelta:-.2,maxDelta:.8,clampMin:0,clampMax:1};
 const row=(id)=>({id,label:id,min:-1,neutral:0,max:1,bindings:[binding]});
 const rig=createSliderRig({controls:[row('a'),row('b')]},{morph:{read:()=>x,write:(_,v)=>{x=v;}}});
 rig.setMany({a:.25,b:.25});assert.equal(x,.65);
 rig.set('a',1);assert.equal(x,1);
 rig.reset();assert.equal(x,.25);
 const a=actor(),b=actor();a.rig.set('abdomen',1.8);assert.equal(b.mesh.morphTargetInfluences[0],0);
});
test('invalid values do not change controls or targets, and broken writes are rolled back',()=>{
 const a=actor();assert.throws(()=>a.rig.setMany({abdomen:1,waist:NaN}),/finite/);
 assert.deepEqual(a.mesh.morphTargetInfluences,[0,0,0,0,0]);
 const state={one:0,two:0};const bind=(target)=>({type:'morph',target,minDelta:-1,maxDelta:1});
 const rig=createSliderRig({controls:[{id:'a',label:'A',min:-1,max:1,neutral:0,bindings:[bind('one'),bind('two')]}]}, {morph:{read:k=>state[k],write:(k,v)=>{if(k==='two'&&v===1)throw Error('no');state[k]=v;}}});
 assert.throws(()=>rig.set('a',1),/no/);assert.deepEqual(state,{one:0,two:0});assert.equal(rig.snapshot().values.a,0);
});
