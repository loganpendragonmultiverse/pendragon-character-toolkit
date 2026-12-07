import {analyzeGait} from '../packages/animal-gait-check/gait.mjs';
import {syntheticQuadruped,trotAt,demoOptions} from '../packages/animal-gait-check/samples.mjs';
const $ = id=>document.getElementById(id);
const view = $('gait-view'), g = view.getContext('2d');
const colors = ['#ffa774','#70dff3','#ace98a','#d3a1f7','#ffe48e','#ed91b8'];
let rows=[], result, events=[], index=0, playback=null, uploadEpoch=0, demo=true;
const sec = x=>x.toFixed(2)+' s';
const reportError = message=>{$('gait-error').textContent=message;};
function runAnalysis(candidate, isDemo) {
 const threshold = $('threshold').valueAsNumber;
 const next = analyzeGait(candidate,{...demoOptions,slideWarning:threshold});
 rows=candidate; result=next; demo=isDemo; index=0; playback=null;
 events=result.feet.flatMap(x=>x.transitions.map(t=>({...t,foot:x.foot}))).sort((a,b)=>a.time-b.time);
 $('timeline').max=rows.length-1; $('timeline').value=0;
 $('gait-result').textContent = result.flagged + (result.flagged===1 ? ' flagged stance' : ' flagged stances') +
  ' across '+result.feet.length+' feet. '+result.gaps.length+' sampling '+(result.gaps.length===1?'gap.':'gaps.');
 $('feet-summary').replaceChildren(...result.feet.map(r=>{
  const tr=document.createElement('tr');
  for (const [i,value] of [r.foot,r.slideDistance.toFixed(3),sec(r.stanceTime),r.dutyCycle===null?'—':(r.dutyCycle*100).toFixed(1)+'%',r.flagged].entries()) {
   const td=document.createElement(i===0?'th':'td');if(i===0)td.scope='row';td.textContent=value;tr.append(td);
  }
  return tr;
 }));
 reportError(''); render();
}
function choose() {
 try {runAnalysis(syntheticQuadruped({sliding:$('trace').value==='slipping'}),true);}
 catch (e) {reportError(e.message);}
}
function render() {
 if(!result)return;
 const row=rows[index], names=result.feet.map(x=>x.foot);
 const list=names.map(k=>row.feet[k].position);
 const center=demo?row.body[0]:list.reduce((sum,v)=>sum+v[0],0)/list.length;
 const zCenter=demo?0:list.reduce((sum,v)=>sum+v[2],0)/list.length;
 const groundY=demo?0:Math.min(...list.map(v=>v[1]));
 const span=Math.max(1.9,...list.map(v=>Math.abs(v[0]-center)+.32*Math.abs(v[2]-zCenter)));
 const zoom=Math.min(185,290/span);
 const project=([x,y,z])=>[325+(x-center+.32*(z-zCenter))*zoom,305-(y-groundY-.28*(z-zCenter))*zoom];
 const path=(a,b,color,width)=>{
  const p=project(a),q=project(b);g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();
 };
 const dot=(p,c,r,solid)=>{g.beginPath();g.arc(...project(p),r,0,Math.PI*2);g.fillStyle=c;g.strokeStyle=c;g.lineWidth=2;solid?g.fill():g.stroke();};
 g.clearRect(0,0,view.width,view.height);
 for(let i=-7;i<=7;i++){
  const x=Math.floor(center*2)/2+i*.5;path([x,groundY,zCenter-.75],[x,groundY,zCenter+.75],'#304358',1);
 }
 for(let i=-3;i<=3;i++)path([center-3.5,groundY,zCenter+i*.25],[center+3.5,groundY,zCenter+i*.25],'#304358',1);
 if(demo){
  const [x,y]=row.body;path([x-.47,y,0],[x+.44,y,0],'#a5cce3',13);
  path([x+.37,y,0],[x+.62,y+.15,0],'#a5cce3',9);dot([x+.66,y+.15,0],'#cee9fa',10,true);
  path([x-.45,y,0],[x-.73,y-.11,0],'#a5cce3',5);
  for(const [i,k] of names.entries()){
   const p=row.feet[k].position,b=[x+(i<2?.40:-.43),y-.03,i%2?.17:-.17];
   const joint=[(b[0]+p[0])/2+(i<2?-.09:.09),(b[1]+p[1])/2+.04,p[2]];
   path(b,joint,colors[i%colors.length],5);path(joint,p,colors[i%colors.length],4);
  }
 }
 for (const [i,k] of names.entries()) {
  const c=colors[i%colors.length], p=row.feet[k];
  if(p.stance){
   for(let j=index;j>0&&rows[j].feet[k].stance&&rows[j-1].feet[k].stance&&rows[j].time-rows[j-1].time<=result.maxGap;j--){
    if(row.time-rows[j].time>.8)break;
    path(rows[j-1].feet[k].position,rows[j].feet[k].position,c,4);
   }
  }
  dot(p.position,c,6,p.stance);
 }
 $('playhead').textContent = sec(row.time) + (demo?(row.time<trotAt?' · slower cadence':' · faster cadence'):'') +
  ' · '+ names.filter(k=>row.feet[k].stance).length+' planted';
 $('timeline').value=index;
 let low=0, high=events.length;
 while(low<high){const mid=(low+high)>>>1;if(events[mid].time<=row.time)low=mid+1;else high=mid;}
 const recent=events.slice(Math.max(0,low-5),low).reverse();
 $('transitions').replaceChildren(...recent.map(t=>{
  const li=document.createElement('li');li.textContent=t.foot+' '+t.type+' ≈ '+sec(t.time)+' ('+sec(t.earliest)+' to '+sec(t.latest)+')';return li;
 }));
}
function play(ms, token) {
 if (playback !== token) return;
 if(playback.begin===null)playback.begin=ms;
 const t=playback.time+(ms-playback.begin)/1000;
 while(index+1<rows.length&&rows[index+1].time<=t)index++;
 render();
 if(index<rows.length-1)requestAnimationFrame(ms=>play(ms,token));
 else playback=null;
}
$('trace').onchange=()=>{uploadEpoch++;$('file').value='';choose();};
$('threshold').onchange=()=>{try {runAnalysis(rows,demo);}catch(e){reportError(e.message);}};
$('timeline').oninput=()=>{playback=null;index=Number($('timeline').value);render();};
$('play').onclick=()=>{if(playback||!rows.length)return;if(index===rows.length-1)index=0;const token={begin:null,time:rows[index].time};playback=token;requestAnimationFrame(ms=>play(ms,token));};
$('pause').onclick=()=>{playback=null;};
$('reset').onclick=()=>{playback=null;index=0;render();};
$('file').onchange=async()=>{
 const f=$('file').files?.[0];if(!f)return;
 const epoch=++uploadEpoch;
 try {if(f.size>4*1024*1024)throw new RangeError('Use a JSON trace smaller than 4 MiB.');
  const data=JSON.parse(await f.text());if(epoch===uploadEpoch)runAnalysis(data,false);
 }catch(e){if(epoch===uploadEpoch)reportError('Could not open gait trace: '+e.message);}
};
choose();
