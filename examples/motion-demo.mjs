import {compileMotion,createPlayer,worldPose} from '../packages/shared-motion/motion.mjs';
import {makeMannequin,sampleLibrary} from '../packages/shared-motion/samples.mjs';
const s=makeMannequin(), tall=makeMannequin({height:1.17,width:.90,legs:1.11,namespace:'tall_'});
const motions=[s,tall].map(rig=>compileMotion(sampleLibrary,s,rig)), players=motions.map(m=>createPlayer(m,'walk'));
const $=id=>document.getElementById(id), canvases=[$('a'),$('b')];
for(const c of motions[0].clips())$('motion').append(new Option(c.label,c.id));
function draw(canvas,pose,angle){
 const joints=worldPose(pose),g=canvas.getContext('2d'),w=canvas.width,h=canvas.height, p=new Map();
 const k=h*.37, x0=w/2,floor=h*.91;
 g.clearRect(0,0,w,h);g.strokeStyle='#34506e';g.lineWidth=1;g.beginPath();g.moveTo(10,floor);g.lineTo(w-10,floor);g.stroke();
 for(const n of joints){const [x,y,z]=n.position;p.set(n.id,[x0+(Math.cos(angle)*x+Math.sin(angle)*z)*k,floor-y*k]);}
 for(const n of joints){
  if(n.parent!=null&&n.role!=='hip'){g.strokeStyle=n.role?.endsWith('L')?'#7bc8ff':n.role?.endsWith('R')?'#ffa47a':'#c2dfff';g.lineWidth=/thigh|torso/.test(n.role)?8:5;g.lineCap='round';g.beginPath();g.moveTo(...p.get(n.parent));g.lineTo(...p.get(n.id));g.stroke();}
  if(n.role!=='root'){g.fillStyle='#e6f6ff';g.beginPath();g.arc(...p.get(n.id),n.role==='head'?10:3,0,Math.PI*2);g.fill();}
 }
}
function show(poses=players.map(p=>p.sample())){
 const info=motions[0].info(poses[0].clip);
 $('time').max=info.duration;$('time').value=poses[0].time;$('seconds').value=poses[0].time.toFixed(2)+' s';
 const marker=info.markers.filter(x=>x.time<=poses[0].time).at(-1);
 $('report').textContent=info.mapped.length+' animated roles mapped on each rig'+(marker?' · '+marker.label:'')+'.';
 for(let i=0;i<2;i++)draw(canvases[i],poses[i],Number($('view').value));
}
$('motion').onchange=()=>{for(const p of players){p.play($('motion').value);p.seek(0);p.pause();}show();};
$('play').onclick=()=>{for(const [i,p] of players.entries()){const c=motions[i].info(p.state().id);if(!c.loop&&p.state().time>=c.duration)p.seek(0);p.play();}};
$('pause').onclick=()=>{players.forEach(p=>p.pause());show();};
$('restart').onclick=()=>{players.forEach(p=>p.seek(0));show();};
$('view').onchange=()=>show();
$('time').oninput=e=>{const t=Number(e.target.value);for(const p of players){p.pause();p.seek(t);}show();};
let previous;
function frame(ms){
 if(previous!==undefined&&players.some(p=>p.state().playing))show(players.map(p=>p.tick(Math.min(.1,(ms-previous)/1000))));
 previous=ms;requestAnimationFrame(frame);
}
show();requestAnimationFrame(frame);
