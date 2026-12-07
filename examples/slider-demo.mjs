import {createSliderRig,bindNamedMorphs} from '../packages/shape-sliders/sliders.mjs';
import {mannequinProfile} from '../packages/shape-sliders/profile.mjs';
import {sampleTorso,drawTorso} from './surface.mjs';
const controls=document.getElementById('controls'), stage=document.getElementById('shape');
const mesh={morphTargetDictionary:{abdomen:0,upperStomach:1,chest:2,waist:3,hips:4},morphTargetInfluences:[0,0,0,0,0]};
let height=1;
const rig=createSliderRig(mannequinProfile,{morph:bindNamedMorphs(mesh),driver:{read:()=>height,write:(_,v)=>{height=v;}}});
const widgets=new Map();
function render(){
 const [abdomen,upperStomach,chest,waist,hips]=mesh.morphTargetInfluences;
 drawTorso(stage,sampleTorso({abdomen,upperStomach,chest,waist,hips,verticalScale:height}),Number(document.getElementById('angle').value));
 for(const [id,value] of Object.entries(rig.snapshot().values)){const [el,out]=widgets.get(id);el.value=value;out.value=Number(value).toFixed(2);}
}
for(const c of rig.controls()){
 const row=document.createElement('label'), name=document.createElement('span'), el=document.createElement('input'), out=document.createElement('output');
 name.textContent=c.label;el.type='range';el.min=c.min;el.max=c.max;el.step='any';el.id=c.id;out.htmlFor=c.id;
 el.oninput=()=>{rig.set(c.id,Number(el.value));render();};row.append(name,el,out);controls.append(row);widgets.set(c.id,[el,out]);
}
document.getElementById('reset').onclick=()=>{rig.reset();render();};
document.getElementById('angle').oninput=render;render();
