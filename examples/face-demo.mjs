import {channels,presets,createFaceControls} from '../packages/face-controls/controls.mjs';
import {faceParts,palette} from '../packages/face-controls/head.mjs';
import {drawHead} from './head-render.mjs';
const $=id=>document.getElementById(id), parts=faceParts(), current={}, sliders=new Map();
const rig=createFaceControls(Object.fromEntries(channels.map(k=>[k,v=>current[k]=v])),(yaw,pitch)=>look=[yaw,pitch]);
let look=[0,0];
function render(){
 drawHead($('face'),parts,palette,{angle:Number($('view').value)*Math.PI/180,weights:current,gaze:look});
 for(const [k,[el,out]] of sliders){el.value=current[k]??0;out.value=Number(el.value).toFixed(2);}
 $('yaw').value=look[0];$('pitch').value=look[1];
}
const label=n=>n.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,x=>x.toUpperCase());
for(const k of Object.keys(presets))$('preset').append(new Option(label(k),k));
for(const k of channels){const box=document.createElement('label'),span=document.createElement('span'),input=document.createElement('input'),end=document.createElement('output');span.textContent=label(k);input.type='range';input.min=0;input.max=1;input.step=.01;input.id=k;end.htmlFor=k;box.append(span,input,end);$('channels').append(box);sliders.set(k,[input,end]);input.oninput=()=>{rig.animate({[k]:Number(input.value)});render();};}
$('preset').onchange=()=>{rig.applyPreset($('preset').value);render();};
$('reset').onclick=()=>{rig.reset();$('preset').value='neutral';render();};
for(const id of ['yaw','pitch'])$(id).oninput=()=>{rig.look(Number($('yaw').value),Number($('pitch').value));render();};
$('view').oninput=render;render();
