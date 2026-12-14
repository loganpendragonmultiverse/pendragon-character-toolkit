import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentScene, stationModes, stationFits} from '../packages/contact-examples/stations.mjs';

for(const fit of Object.keys(stationFits)) for(const mode of stationModes){
 test(fit+' '+mode+' stays synchronized across display rates',()=>{
  for(const hz of [24,30,60,90,120]){
   let elapsed=0;
   for(let frame=1;frame<=hz*12;frame++){
    elapsed+=1/hz;
    if(frame%(hz/2)) continue;
    const ref=equipmentScene(fit,mode,frame/hz);
    const actual=equipmentScene(fit,mode,elapsed);
    actual.joints.forEach((joint,i)=>{
      for(const [part,point] of [['hand','wrist'],['foot','ankle']]){
       const distance=Math.hypot(...joint[part][point].map((x,j)=>x-ref.joints[i][part][point][j]));
       assert.ok(distance<1e-6,mode+' '+hz+' Hz frame '+frame+' drift '+distance);
      }
    });
   }
  }
 });
}
