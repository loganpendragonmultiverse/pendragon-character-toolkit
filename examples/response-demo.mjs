import {createBodyResponse} from '../packages/body-response/response.mjs';
import {sampleTorso,drawTorso} from './surface.mjs';
const rest=sampleTorso(), body=[...document.querySelectorAll('[data-actor]')].map(panel=>{
 const local=createBodyResponse({restPositions:rest.positions,regions:[{id:'abdomen',center:[0,-.12,.205],normal:[0,0,1],radius:.31,depth:.085,back:.16},{id:'shoulder',center:[.20,.27,.157],normal:[.45,0,1],radius:.21,depth:.06,back:.13}],maxDepth:.10});
 const cvs=panel.querySelector('canvas'), output=new Float32Array(rest.positions.length), region=panel.querySelector('select');
 const button=(id,fn)=>{panel.querySelector('[data-action="'+id+'"]').onclick=fn;};
 button('press',()=>local.press('demo',region.value,{strength:Number(panel.querySelector('input').value)}));button('release',()=>local.release('demo'));button('reset',()=>local.reset());
 return {local,cvs,output,status:panel.querySelector('output')};
});
let prev;
function frame(ms){
 const dt=prev===undefined?0:Math.min(.2,(ms-prev)/1000);prev=ms;
 for(const a of body){
  a.local.advance(dt);a.local.apply({output:a.output});
  drawTorso(a.cvs,{...rest,positions:a.output},1);
  const contact=a.local.inspect()[0];a.status.value=contact?contact.region+' '+Math.round(contact.amount*100)+'%':'Neutral';
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
