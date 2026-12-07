import {createHairFit} from '../packages/modular-hair/hair.mjs';
import {hairstyles,scalpAnchors} from '../packages/modular-hair/styles.mjs';
import {faceParts,palette} from '../packages/face-controls/head.mjs';
import {drawHead} from './head-render.mjs';
const heads=faceParts(), actors=Array.from(document.querySelectorAll('[data-head]')).map((panel,i)=>{
 const cvs=panel.querySelector('canvas'), choose=panel.querySelector('select'),width=panel.querySelector('input'),turn=panel.querySelectorAll('input')[1];
 for(const s of hairstyles)choose.append(new Option(s.label,s.id));choose.value=hairstyles[i].id;
 width.value=i?.92:1.06;let fit,style,epoch=0;const scale=()=>[Number(width.value),i?1.06:1,i?.91:1];
 const select=()=>{epoch++;style=hairstyles.find(x=>x.id===choose.value);fit=style?createHairFit(style,scalpAnchors(...scale())):null;draw();};
 function draw(positions=fit?.read()){
  drawHead(cvs,heads,palette,{angle:Number(turn.value)*Math.PI/180,headScale:scale(),hair:fit?{positions,triangles:style.triangles,color:style.color}:null});
 }
 choose.onchange=select;
 width.oninput=()=>{fit?.reanchor(scalpAnchors(...scale()));draw();};
 turn.oninput=()=>draw();
 panel.querySelector('[data-sway]').onclick=()=>{
  if(!fit)return;const current=fit,token=++epoch;let start,previous;
  const frame=t=>{
   if(current!==fit||token!==epoch)return;
   if(start===undefined){start=t;previous=t;}
   const d=(t-start)/1000,q=(t-previous)/1000;previous=t;
   draw(fit.update(q,d<.48?[2.1*Math.sin(d*15),0,.7]:[0,0,0]));
   if(d<.95)requestAnimationFrame(frame);else draw(fit.reset());
  };requestAnimationFrame(frame);
 };
 panel.querySelector('[data-reset]').onclick=()=>{epoch++;fit?.reset();draw();};select();return {draw};
});
