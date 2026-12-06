import {mkdirSync,writeFileSync} from 'node:fs';
const enc=new TextEncoder(), align=n=>(n+3)&~3;
function fixture(fault){
 const nodes=[], parents=[], world=[];
 function bone(name,parent,t){const i=nodes.length;nodes.push({name,translation:t});parents.push(parent);world.push(t.map((x,j)=>x+(world[parent]?.[j]??0)));if(parent>=0)(nodes[parent].children??=[]).push(i);return i;}
 const hip=bone('Hips',-1,[0,1,0]),spine=bone('Spine',hip,[0,.25,0]),neck=bone('Neck',spine,[0,.27,0]);bone('Head',neck,[0,.14,0]);
 for(const [side,sign] of [['Left',1],['Right',-1]]){
  const thigh=bone(side+'UpLeg',hip,[sign*.12,-.04,0]),shin=bone(side+'Leg',thigh,[0,fault==='knee'?-.65:-.43,0]),foot=bone(side+'Foot',shin,[0,fault==='knee'?-.21:-.43,0]);bone(side+'ToeBase',foot,[0,0,.12]);
  const arm=bone(side+'Arm',spine,[sign*.2,.2,0]), fore=bone(side+'ForeArm',arm,[sign*.3,0,0]),hand=bone(side+'Hand',fore,[sign*.25,0,0]);
  for(const [j,name] of ['Thumb','Index','Middle','Ring','Pinky'].entries()){
   const f=bone(side+'Hand'+name+'1',fault==='detached'&&name==='Thumb'?fore:hand,[sign*(.04+j*.01),0,(j-2)*.028]);
   const m=bone(side+'Hand'+name+'2',f,[sign*.04,0,0]);bone(side+'Hand'+name+'3',m,[sign*.035,0,0]);
  }
 }
 const jointCount=nodes.length, positions=[], jointData=[], weightData=[], indices=[], mats=[];
 for(let i=0;i<jointCount;i++){
  const [x,y,z]=world[i];
  mats.push(1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1);
  const p=parents[i], p0=world[p]??[x,y-.15,z], delta=[x-p0[0],y-p0[1],z-p0[2]], len=Math.hypot(...delta);
  const ax=delta.map(v=>v/len), vec=Math.abs(ax[1])>.85?[1,0,0]:[0,1,0];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const u0=cross(ax,vec), u=u0.map(v=>v/Math.hypot(...u0)), v=cross(ax,u), rad=Math.min(.09,Math.max(.009,len*.28)), off=positions.length/3;
  for(const end of [0,1])for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   positions.push(...[0,1,2].map(k=>p0[k]+delta[k]*end+rad*(a*u[k]+b*v[k])));
   jointData.push(end||p<0?i:p,0,0,0);weightData.push(1,0,0,0);
  }
  indices.push(...[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7].map(x=>x+off));
 }
 if(fault==='weights'){weightData[0]=0;weightData[4]=1.4;jointData[8]=255;}
 const blocks=[new Float32Array(positions),new Uint8Array(jointData),new Float32Array(weightData),new Uint16Array(indices),new Float32Array(mats)];
 let offset=0;
 const views=blocks.map(b=>{const o=offset;offset+=align(b.byteLength);return {buffer:0,byteOffset:o,byteLength:b.byteLength};});
 const extents=mode=>[0,1,2].map(i=>Math[mode](...positions.filter((_,j)=>j%3===i)));
 const g={asset:{version:'2.0',generator:'Pendragon Character Toolkit fixture generator'},scene:0,scenes:[{nodes:[0,jointCount]}],nodes:[...nodes,{name:'Synthetic mannequin',mesh:0,skin:0}],skins:[{skeleton:0,inverseBindMatrices:4,joints:nodes.map((_,i)=>i)}],meshes:[{primitives:[{attributes:{POSITION:0,JOINTS_0:1,WEIGHTS_0:2},indices:3}]}],buffers:[{byteLength:offset}],bufferViews:views,accessors:[[5126,'VEC3',positions.length/3],[5121,'VEC4',jointData.length/4],[5126,'VEC4',weightData.length/4],[5123,'SCALAR',indices.length],[5126,'MAT4',jointCount]].map(([componentType,type,count],bufferView)=>({componentType,type,count,bufferView} ))};
 Object.assign(g.accessors[0],{min:extents('min'),max:extents('max')});
 const json=enc.encode(JSON.stringify(g)), jl=align(json.length), out=new Uint8Array(28+jl+offset), d=new DataView(out.buffer);
 [0x46546c67,2,out.length,jl,0x4e4f534a].forEach((x,i)=>d.setUint32(i*4,x,true));out.fill(32,20,20+jl);out.set(json,20);
 d.setUint32(20+jl,offset,true); d.setUint32(24+jl,0x004e4942,true);
 blocks.forEach((b,i)=>out.set(new Uint8Array(b.buffer),28+jl+views[i].byteOffset));
 return out;
}
mkdirSync(new URL('./',import.meta.url),{recursive:true});
for(const [name,fault] of [['mannequin',null],['bad-weights','weights'],['detached-thumb','detached'],['low-knee','knee']])writeFileSync(new URL(name+'.glb',import.meta.url),fixture(fault));
