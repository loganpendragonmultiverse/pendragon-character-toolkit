import {fits,contactScene,door} from '../packages/contact-examples/scenes.mjs';
import {doorHandle} from '../packages/contact-examples/contact.mjs';
import {equipmentScene,stationModes} from '../packages/contact-examples/stations.mjs';
import {scan,readSuite,jointSurface} from '../packages/contact-examples/strain.mjs';
const by=id=>document.getElementById(id);
let time=0,playing=false,previous=null;
const cm=v=>(v*100).toFixed(2)+' cm';
function draw(canvas,scene){
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=h*.67;
 const equipment=!!scene.joints;
 const center=scene.mode==='climb'?1.6:.85;
 const scale=scene.mode==='climb'?h*.27:h*.42;
 const point=([x,y,z])=>equipment?[w*.47+scale*(x+.70*z),h*.51-scale*(y-center-.18*z)]:[w*.50+k*(x+.44*z),h*.56-k*(y-1.15-.22*z)];
 const line=(a,b,color,weight,dashed=false)=>{
  g.beginPath();g.moveTo(...point(a));g.lineTo(...point(b));g.strokeStyle=color;g.lineWidth=weight;g.lineCap='round';g.setLineDash(dashed?[6,4]:[]);g.stroke();g.setLineDash([]);
 };
 const mark=(p,r,color,solid=true)=>{
  g.beginPath();g.arc(...point(p),r,0,Math.PI*2);g.fillStyle=g.strokeStyle=color;g.lineWidth=2;if(solid)g.fill();else g.stroke();
 };
 const hits=[];
 canvas.onclick=e=>{
  const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height;
  const hit=hits.findLast(item=>g.isPointInPath(item.path,x,y));
  if(hit){playing=false;by('joint').textContent=hit.label;by('blend').focus({preventScroll:true});}
 };
 g.clearRect(0,0,w,h);
 if(equipment){
  const roles={frame:'#8394a8',seat:'#b1c1d4',grip:'#a07d43',foot:'#668f73'};
  for(const p of scene.prop)line(p.from,p.to,roles[p.role],p.role==='frame'?3:7);
  line(scene.hips,scene.shoulders,'#8098b3',7);
  const top=[scene.shoulders[0],scene.shoulders[1]+.12,scene.shoulders[2]];
  line(scene.shoulders,top,'#8098b3',4);mark(top,8,'#c2d1de');
  for(const [i,j] of scene.joints.entries()){
   const a=j.hand,l=j.foot, hand=i?'#ffad86':'#7edbff', foot=i?'#ffd1a9':'#9bedbd';
   line(scene.shoulders,a.shoulder,'#8098b3',3);line(scene.hips,l.hip,'#8098b3',3);
   line(a.shoulder,a.elbow,hand,6);line(a.elbow,a.wrist,hand,5);
   line(l.hip,l.knee,foot,6);line(l.knee,l.ankle,foot,5);
   if(by('heat').checked){
    for(const [name,chain] of [['elbow',[a.shoulder,a.elbow,a.wrist]],['knee',[l.hip,l.knee,l.ankle]]]){
     for(const face of jointSurface(...chain,Number(by('blend').value)/100)){
      const path=new Path2D();
      for(const [n,p] of face.corners.entries())path[n?'lineTo':'moveTo'](...point(p));
      path.closePath();
      const diff=face.ratio-1;
      const hue=145+Math.min(1,Math.abs(diff)*2)*(diff<0?78:-120);
      g.fillStyle='hsl('+hue+',80%,55%)';g.fill(path);
      g.strokeStyle='#0c1420';g.lineWidth=.4;g.stroke(path);
      hits.push({path,label:[scene.fit,i?'right':'left',name,(face.ratio*100).toFixed(1)+'% of rest area'].join(' · ')});
     }
    }
   }
   mark(a.elbow,3,'#f4f7ff');mark(l.knee,3,'#f4f7ff');
   if(!a.reachable)line(a.wrist,a.target,'#ffd5a0',2,true);
   if(!l.reachable)line(l.ankle,l.target,'#ffd5a0',2,true);
   mark(a.target,8,'#f2e28b',false);mark(l.target,8,'#f2e28b',false);
   mark(a.wrist,4,hand);mark(l.ankle,4,foot);
  }
  return;
 }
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
 const mode=by('scene').value, equipment=stationModes.includes(mode);
 by('motion-audit').hidden=!equipment;
 by('weight').textContent=by('blend').value+'%';
 by('joint').textContent='';
 const explain={
  meet:'Two wrists try to meet at one moving point.',
  door:'One wrist follows a handle as a door swings around a hinge.',
  row:'The seat moves along the rail, the hands follow the pull bar, and both feet target fixed points on the footboard.',
  climb:'Both hands and feet follow alternating paths in front of the wall. The bars give depth cues; this does not snap to fixed holds or check whether a grip bears weight.',
  sled:'The handles move with a tethered resistance sled as the feet alternate. This is not a free-moving sled or a ground-contact simulation.',
 };
 by('scene-note').textContent=explain[mode];
 for(const fit of fits){
  const options={outOfReach:by('far').checked};
  const scene=equipment?equipmentScene(fit.id,mode,time,options):contactScene(fit,mode,time,options);
  draw(by(fit.id),scene);
  if(equipment){
   const errors=all=>all.map(a=>cm(a.error)+' ('+a.status.replaceAll('-',' ')+')').join(' / ');
   by(fit.id+'-error').textContent='Hands L / R: '+errors(scene.joints.map(j=>j.hand))+' · Feet L / R: '+errors(scene.joints.map(j=>j.foot));
   continue;
  }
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
let review;
const resetReview=()=>{review=null;by('peaks').replaceChildren();by('save-audit').disabled=true;by('audit-note').textContent='';};
function reviewMotion(report){
 resetReview();
 review=report;
 by('save-audit').disabled=false;
 by('audit-note').textContent='Peak error in cm · frames over limit · select to jump';
 for(const p of report.results){
  const button=document.createElement('button');
  button.textContent=[p.id,p.side,p.kind,p.cm.toFixed(2)+' cm',p.exceeded+' over', 'frame '+p.frame].join(' · ');
  button.onclick=()=>{playing=false;time=p.frame/report.fps;show();};
  by('peaks').append(button);
 }
}
for(const key of ['scene','far','fps','limit']) by(key).addEventListener('input',resetReview);
by('heat').onchange=show;
by('blend').oninput=show;
by('audit').onclick=()=>{
 try{reviewMotion(scan({mode:by('scene').value,far:by('far').checked,tolerance:by('limit').valueAsNumber,fps:Number(by('fps').value)}));}
 catch(e){by('audit-note').textContent=e.message;}
};
by('save-audit').onclick=()=>{
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([JSON.stringify(review)],{type:'application/json'}));
 link.download=review.mode+'-contact.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
by('load-audit').onchange=async event=>{
 try{
  const file=event.target.files[0];if(!file)return;
  if(file.size>250000)throw new Error('Contact reports must fit in 250 KB.');
  const r=readSuite(JSON.parse(await file.text()));
  by('scene').value=r.mode;by('far').checked=r.far;
  by('limit').value=r.tolerance;by('fps').value=r.fps;
  playing=false;time=0;show();reviewMotion(r);
 }catch(e){resetReview();by('audit-note').textContent=e.message;}
};
show();requestAnimationFrame(step);
