import {checkStarterAsset,createStarterScene,duration,hairOptions} from '../packages/starter-scene/scene.mjs';
import {drawHead} from './head-render.mjs';
const $=id=>document.getElementById(id);
let scene;
const canvas=$('scene'), g=canvas.getContext('2d');
const heads=[document.createElement('canvas'),document.createElement('canvas')];
for(const h of heads){h.width=144;h.height=144;}
const state={t:0,playing:false,forceBlink:false,last:0,frame:0};
const headKeys=[];
const narrow=window.matchMedia('(max-width:630px)');
const time=$('timeline'), play=$('play'), blink=$('blink'), out=$('diagnostics');
const hairControls=['compact','tall'].map(id=>{
 const s=$('hair-'+id);
 for(const {id,label} of hairOptions)s.add(new Option(label,id));
 s.onchange=()=>{scene.setHair(id,s.value);render();};return [id,s];
});
function hairMenus(){const hair=scene.readHair();for(const [id,s] of hairControls)s.value=hair[id];}
function line(a,b,color,width){g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();}
function polygon(p,fill,stroke,width=1){g.beginPath();g.moveTo(...p[0]);for(const v of p.slice(1))g.lineTo(...v);g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}}
function dot(p,r,fill){g.fillStyle=fill;g.beginPath();g.arc(...p,r,0,2*Math.PI);g.fill();}
function label(s,x,y,color,size=15){g.fillStyle=color;g.font=size+'px system-ui';g.fillText(s,x,y);}
function stage(a,i,frame){
 const x0=213, y0=369, scale=151;
 g.save();g.translate(narrow.matches?0:450*i,narrow.matches?450*i:0);
 const project=([x,y,z])=>[x0+scale*(x+.50*z),y0-scale*(y-.14*z)];
 // Project the original floor and door in the same coordinates as the mannequin.
 polygon([[-.95,0,-.88],[.99,0,-.88],[.99,0,.82],[-.95,0,.82]].map(project),'#263743','#354d58');
 for(let z=-.8;z<.9;z+=.2)line(project([-.94,0,z]),project([.98,0,z]),'#314553',1);
 const {door:d,joints:p,contact:c}=a, board=[d.hinge,d.freeEdge,d.freeEdge.map((v,k)=>k===1?d.top:v),d.hinge.map((v,k)=>k===1?d.top:v)];
 polygon(board.map(project),'#3c4b49','#91a39a',2);line(project(board[0]),project(board[3]),'#c3c9ad',5);
 dot(project(c.target),5,'#ffd382');
 // Pelvis, chest and both chains are projected from the shared pose.
 const at=key=>project(p[key]), both=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 for(const s of ['R','L']){
  line(at('thigh'+s),at('shin'+s),'#314553',19);
  line(at('shin'+s),at('foot'+s),'#314553',15);
  const f=p['foot'+s];line(at('foot'+s),project([f[0],f[1]-.026,f[2]+.086]),'#adc2c1',8);
  dot(at('shin'+s),4,'#586d75');
 }
 const hip=both(at('thighL'),at('thighR')), shoulders=both(at('armL'),at('armR'));
 line(hip,shoulders,a.profile.color,27);
 line(at('armL'),at('armR'),a.profile.color,17);
 line(shoulders,at('head'),'#9d6754',9);
 for(const s of ['L','R']){
  line(at('arm'+s),at('fore'+s),a.profile.color,12);
  line(at('fore'+s),at('hand'+s),'#c5927c',9);
  dot(at('hand'+s),5,'#dbab94');
 }
 if(c.active){g.strokeStyle='#f4d89b';g.lineWidth=1.6;g.beginPath();g.arc(...project(c.target),8,0,2*Math.PI);g.stroke();}
 const head=at('head'), pitch=a.profile.height, size=76*pitch;
 const key=a.hair+':'+frame.blink.toFixed(2);
 if(key!==headKeys[i]){
  drawHead(heads[i],frame.parts,frame.palette,{angle:-.14,weights:a.faceWeights,headScale:a.profile.head,hair:a.fittedHair});
  headKeys[i]=key;
 }
 g.drawImage(heads[i],head[0]-size*.5,head[1]-size*.72,size,size);
 label(a.profile.label,30,37,'#f4eee4',19);
 label(a.walk.mapped.length+' shared walk channels',30,61,'#9db6be',14);
 const desc=c.active?(c.reachable?'Handle held':'Handle out of reach'):'Approaching the handle';
 label(desc,30,432,c.active?'#ffd382':'#c9d8dd',15);
 g.restore();
}
function render(){
 const width=narrow.matches?450:900,height=narrow.matches?900:460;
 if(canvas.width!==width||canvas.height!==height){
  canvas.width=width;canvas.height=height;canvas.style.aspectRatio=width+'/'+height;
 }
 const f=scene.sample(state.t,{forceBlink:state.forceBlink});
 g.fillStyle='#17232e';g.fillRect(0,0,canvas.width,canvas.height);
 if(narrow.matches)line([15,450],[435,450],'#334653',1);else line([450,15],[450,444],'#334653',1);
 f.actors.forEach((a,i)=>stage(a,i,f));
 time.value=String(state.t);$('time').value=state.t.toFixed(2)+' s';
 out.dataset.contact=f.actors.every(a=>a.contact.active&&a.contact.reachable)?'held':'approach';
 out.dataset.blink=f.blink.toFixed(2);
 const actorText=f.actors.map((a,i)=>(i?'Rowan':'Juniper')+': '+(a.contact.active?(a.contact.displayError*1000).toFixed(2)+' mm handle error':'walking/reaching')+' · '+hairOptions.find(h=>h.id===a.hair).label);
 out.textContent=actorText.join(' | ')+' · Blink '+Math.round(f.blink*100)+'%';
}
function stop(){state.playing=false;cancelAnimationFrame(state.frame);play.textContent='Play';}
function tick(stamp){
 if(!state.playing)return;
 state.t=Math.min(duration,state.t+Math.max(0,Math.min(.05,(stamp-state.last)/1000)));state.last=stamp;render();
 if(state.t===duration)stop();else state.frame=requestAnimationFrame(tick);
}
play.onclick=()=>{if(state.playing){stop();return;}if(state.t===duration)state.t=0;state.playing=true;state.last=performance.now();play.textContent='Pause';state.frame=requestAnimationFrame(tick);};
time.oninput=()=>{stop();state.t=Number(time.value);render();};
blink.onclick=()=>{state.forceBlink=!state.forceBlink;blink.setAttribute('aria-pressed',String(state.forceBlink));blink.textContent=state.forceBlink?'Release blink':'Hold blink';render();};
$('reset').onclick=()=>{stop();state.t=0;state.forceBlink=false;blink.setAttribute('aria-pressed','false');blink.textContent='Hold blink';scene.reset();hairMenus();render();};
const controls=[play,time,blink,$('reset'),...hairControls.map(([,s])=>s)];
for(const c of controls)c.disabled=true;
g.fillStyle='#17232e';g.fillRect(0,0,canvas.width,canvas.height);
label('Checking the bundled rig before starting the scene…',30,65,'#f4eee4',22);
narrow.addEventListener('change',()=>{if(scene)render();});
const fixture=$('fixture');
try{
 const response=await fetch(new URL('../fixtures/mannequin.glb',import.meta.url));
 if(!response.ok)throw new Error('Fixture request returned '+response.status);
 const result=checkStarterAsset(await response.arrayBuffer()), skin=result.skins[0], counts=result.findings.reduce((n,f)=>n+Number(f.level==='warning'||f.level==='warn'),0);
 fixture.dataset.state=result.passed?'passed':'failed';
 fixture.textContent=(result.passed?'Passed':'Needs review')+' · mannequin.glb · '+result.nodeCount+' nodes · '+(skin?.joints??0)+' joints · '+(skin?Object.keys(skin.mapped).length:0)+' mapped roles · '+counts+' warnings';
 if(!result.passed){
  if(result.missingRoles.length)fixture.textContent+=' · roles missing: '+result.missingRoles.join(', ');
  throw new Error('Starter controls are disabled until the bundled rig passes.');
 }
 scene=createStarterScene(result);hairMenus();render();for(const c of controls)c.disabled=false;
}catch(error){fixture.dataset.state='failed';if(!fixture.textContent.startsWith('Needs review'))fixture.textContent='Could not check mannequin.glb: '+error.message;
 out.textContent=error.message;
 g.fillStyle='#17232e';g.fillRect(0,0,canvas.width,canvas.height);
 label('Starter scene unavailable. See the bundled rig check below.',30,65,'#f4eee4',22);}
