import {fits,contactScene,door} from '../packages/contact-examples/scenes.mjs';
import {doorHandle} from '../packages/contact-examples/contact.mjs';
const by=id=>document.getElementById(id);
let time=0,playing=false,previous=null;
const cm=v=>(v*100).toFixed(2)+' cm';
function draw(canvas,scene){
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=h*.67;
 const point=([x,y,z])=>[w*.50+k*(x+.44*z),h*.56-k*(y-1.15-.22*z)];
 const line=(a,b,color,weight,dashed=false)=>{
  g.beginPath();g.moveTo(...point(a));g.lineTo(...point(b));g.strokeStyle=color;g.lineWidth=weight;g.lineCap='round';g.setLineDash(dashed?[6,4]:[]);g.stroke();g.setLineDash([]);
 };
 const mark=(p,r,color,solid=true)=>{
  g.beginPath();g.arc(...point(p),r,0,Math.PI*2);g.fillStyle=g.strokeStyle=color;g.lineWidth=2;if(solid)g.fill();else g.stroke();
 };
 g.clearRect(0,0,w,h);
 if(scene.angle!==undefined){
  const a=door.hinge,b=[a[0],a[1]+1.39,a[2]],c=doorHandle({...door,handleOffset:[-.73,1.39,0]},scene.angle),d=doorHandle({...door,handleOffset:[-.73,0,0]},scene.angle);
  g.beginPath();g.moveTo(...point(a));for(const p of [b,c,d])g.lineTo(...point(p));g.closePath();g.fillStyle='#20354b';g.strokeStyle='#7e98ae';g.lineWidth=2;g.fill();g.stroke();
 }
 for(const [i,arm] of scene.arms.entries()){
  const color=i?'#ffad86':'#7edbff';
  line(arm.shoulder,arm.elbow,color,8);line(arm.elbow,arm.wrist,color,6);
  mark(arm.shoulder,5,'#f4f7ff');mark(arm.elbow,5,'#f4f7ff');
  if(!arm.reachable)line(arm.wrist,scene.target,'#ffd5a0',2,true);
 }
 mark(scene.target,11,'#f2e28b',false);
 // concentric outlines keep both wrists legible at an exact meeting.
 for(const [i,arm] of [...scene.arms].reverse().entries())mark(arm.wrist,scene.arms.length-i+3,scene.arms.length===2&&i===0?'#ffad86':'#7edbff');
}
function show(){
 by('time').value=time;by('seconds').textContent=time.toFixed(2)+' s';
 for(const fit of fits){
  const scene=contactScene(fit,by('scene').value,time,{outOfReach:by('far').checked});
  draw(by(fit.id),scene);
  const errors=scene.arms.map(a=>cm(a.error)+' ('+a.status.replaceAll('-',' ')+')');
  by(fit.id+'-error').textContent=(scene.arms.length===2?'Left / right wrist → target: ':'Wrist → handle: ')+errors.join(' / ')+(scene.separation===undefined?'':' · Wrists apart: '+cm(scene.separation));
 }
}
by('scene').onchange=show;by('far').onchange=show;
by('time').oninput=()=>{playing=false;time=Number(by('time').value);show();};
by('play').onclick=()=>{playing=true;previous=null;};
by('pause').onclick=()=>{playing=false;};
by('reset').onclick=()=>{time=0;previous=null;show();};
function step(ms){
 if(playing){
  if(previous!==null)time=(time+Math.min(.08,(ms-previous)/1000))%12;
  previous=ms;show();
 }
 requestAnimationFrame(step);
}
show();requestAnimationFrame(step);
