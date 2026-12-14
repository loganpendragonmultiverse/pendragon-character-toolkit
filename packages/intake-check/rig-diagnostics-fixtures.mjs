// Original procedural landmarks, no production meshes or animation data.
import {diagnosticPlan,captureRigDiagnostics} from './rig-diagnostics.mjs';

export async function exampleTrace({fault=false,toes=[]}={}){
 const {regions}=diagnosticPlan({toes});
 const state={}; let last=null, dirt=false;
 function read(region,slot){
  const side=region.startsWith('left')?-1:1;
  const offset=regions.indexOf(region)%5;
  const w=(state[region]??0)*.9;
  const opposed=region.endsWith('.thumb')&&last?.endsWith('-opposition');
  const x=side*(.22+.018*offset);
  const points=slot===0?[.024,0]:[.038,.025];
  // Two segments describe a neutral digit and its flexion. Opposition gives
  // the thumb a different plane; flexion is not claimed to be anatomical QA.
  return [x+(opposed?.012*Math.sin(w):0),.93-points[0]*Math.sin(w)-points[1]*Math.sin(2*w),.14+points[0]*Math.cos(w)+points[1]*Math.cos(2*w)];
 }
 return captureRigDiagnostics({
  reset(){
   for(const k of regions) state[k]=0;
   if(fault&&last==='right-thumb-opposition'&&!dirt){state['right.thumb']=.2;dirt=true;}
   last=null;
  },
  pose(id,amount,active){
   last=id;
   for(const k of regions) state[k]=0;
   for(const k of active) state[k]=amount;
   if(fault&&id==='left-index-curl') state['left.middle']=amount*.28;
   if(fault&&id==='right-ring-curl') state['right.ring']=0;
  },
  observe(){return Object.fromEntries(regions.map(r=>[r,[read(r,0),read(r,1)]]));}
 },{toes});
}
