import {decode,inspect} from './rig.mjs';
import {jointPositions} from './preview.mjs';
const $=id=>document.getElementById(id);
let data, report, seq=0;
const setOptions=(select, options)=>select.replaceChildren(...options.map(([value,label])=>{const o=new Option(label,value);return o;}));
function load(b,name){
 const d=decode(b), r=inspect(d);data=d;report=r;
 const errors=r.findings.filter(x=>x.level==='error').length, warnings=r.findings.length-errors, vertices=r.skins.reduce((a,s)=>a+s.vertices,0);
 $('summary').textContent=name+': '+errors+' errors, '+warnings+' warnings, '+vertices.toLocaleString()+' vertices checked.';
 const lines=r.findings.map(f=>[f.level,f.code+': '+f.message]);
 for(const s of r.skins)if(s.optionalMissing.length)lines.push(['info','Skin '+s.skin+' optional controls not mapped: '+s.optionalMissing.join(', ')+'.']);
 if(!lines.length)lines.push(['info','No issues detected by the checks that ran. Visual review is still required.']);
 $('findings').replaceChildren(...lines.map(([level,m])=>{const li=document.createElement('li');li.className=level;li.textContent=m;return li;}));
 setOptions($('skin'),r.skins.map(s=>[s.skin,'Skin '+s.skin+' ('+s.joints+' joints)']));
 $('save').disabled=false;
 controls();
}
function controls(){
 const s=report?.skins.find(s=>s.skin===Number($('skin').value));
 setOptions($('joint'),[['','Select a control'],...Object.entries(s?.mapped??{}).map(([role,i])=>[i,role])]); $('angle').value='0';draw();
}
function draw(){
 const cv=$('stage'), c=cv.getContext('2d'), w=cv.width,h=cv.height;
 c.clearRect(0,0,w,h);$('value').textContent=$('angle').value+'°';
 const s=report?.skins.find(s=>s.skin===Number($('skin').value)), g=data?.gltf;
 if(!s||!g)return;
 const selected=$('joint').value===''?-1:Number($('joint').value);
 const nodes=g.nodes??[], js=g.skins[s.skin].joints.filter(i=>nodes[i]), parent=report.parent;
 const points=jointPositions(nodes,parent,selected,Number($('angle').value)*Math.PI/180);
 const neutral=jointPositions(nodes,parent,-1,0);
 const project=([x,y,z])=>[$('view').value==='Side'?z:$('view').value==='Back'?-x:x,y];
 const ref=js.map(i=>project(neutral[i])).filter(p=>p.every(Number.isFinite));if(!ref.length)return;
 const lo=[Math.min(...ref.map(p=>p[0])),Math.min(...ref.map(p=>p[1]))],hi=[Math.max(...ref.map(p=>p[0])),Math.max(...ref.map(p=>p[1]))];
 const scale=Math.min((w-48)/Math.max(hi[0]-lo[0],.01),(h-50)/Math.max(hi[1]-lo[1],.01));
 const screen=i=>{const [x,y]=project(points[i]);if(!Number.isFinite(x) || !Number.isFinite(y))return null;return [w/2+(x-(lo[0]+hi[0])/2)*scale,h/2-(y-(lo[1]+hi[1])/2)*scale];};
 const linked=new Set(js);c.lineWidth=3;c.strokeStyle='#6f9bb7';
 for(const i of js)if(linked.has(parent[i])){const a=screen(parent[i]),b=screen(i);if(a&&b){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}}
 for(const i of js){const p=screen(i);if(!p)continue;c.beginPath();c.fillStyle=i===selected?'#ffd47b':'#b1ebff';c.arc(...p,i===selected?6:3,0,2*Math.PI);c.fill();}
}
function fail(e){data=report=null;setOptions($('skin'),[]);setOptions($('joint'),[]);$('save').disabled=true;$('summary').textContent='Could not check this model: '+e.message;$('findings').replaceChildren();draw();}
async function accept(file){const id=++seq;try{if(!file)return;if(file.size>32*1024*1024)throw Error('The browser checker accepts GLBs up to 32 MiB.');const b=await file.arrayBuffer();if(id===seq)load(b,file.name);}catch(e){if(id===seq)fail(e);}}
$('file').onchange=e=>accept(e.target.files[0]);
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('drag');};
$('drop').ondragleave=()=>$('drop').classList.remove('drag');
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('drag');accept(e.dataTransfer.files[0]);};
$('example').onclick=async()=>{const id=++seq,name=$('fixture').value;try{const r=await fetch('fixtures/'+name+'.glb');if(!r.ok)throw Error('Example is unavailable.');const b=await r.arrayBuffer();if(id===seq)load(b,name);}catch(e){if(id===seq)fail(e);}};
$('skin').onchange=controls;
for(const id of ['view','joint','angle'])$(id).oninput=draw;
$('reset').onclick=()=>{$('angle').value='0';draw();};
$('save').onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='pendragon-rig-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
