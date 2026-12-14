import {writeFileSync} from 'node:fs';
import {faceParts,palette} from './head.mjs';
const align=n=>(n+3)&~3, chunks=[], bufferViews=[], accessors=[], meshes=[],nodes=[],materials=[];
const gltf={asset:{version:'2.0',generator:'Pendragon Face Controls'},scene:0,scenes:[{nodes:[]}],nodes,meshes,materials,accessors,bufferViews,buffers:[{}]};
let size=0;
function accessor(input,type,componentType,{bounds=false,target}={}){
 const dim={SCALAR:1,VEC3:3,VEC4:4}[type];
 const a=componentType===5126?new Float32Array(input):new Uint16Array(input);
 const view={buffer:0,byteOffset:size,byteLength:a.byteLength};if(target)view.target=target;
 chunks.push({offset:size,bytes:new Uint8Array(a.buffer)});size+=align(a.byteLength);
 const ref=bufferViews.push(view)-1,row={bufferView:ref,componentType,type,count:a.length/dim};
 if(bounds){
  row.min=Array(dim).fill(Infinity);row.max=Array(dim).fill(-Infinity);
  for(let i=0;i<a.length;i++){const j=i%dim;row.min[j]=Math.min(row.min[j],a[i]);row.max[j]=Math.max(row.max[j],a[i]);}
 }
 return accessors.push(row)-1;
}
const refs=new Map();
for(const [name,color] of Object.entries(palette))refs.set(name,materials.push({name,doubleSided:true,pbrMetallicRoughness:{baseColorFactor:color,metallicFactor:0,roughnessFactor:.8}})-1);
const ids=new Map(),parts=faceParts();
for(const p of parts){
 const names=Object.keys(p.targets), primitive={attributes:{POSITION:accessor(p.p,'VEC3',5126,{bounds:true,target:34962})},indices:accessor(p.idx,'SCALAR',5123,{target:34963}),material:refs.get(p.material)};
 if(names.length)primitive.targets=names.map(name=>({POSITION:accessor(p.targets[name],'VEC3',5126,{bounds:true,target:34962})}));
 const mesh={name:p.id,primitives:[primitive]};if(names.length){mesh.weights=names.map(()=>0);mesh.extras={targetNames:names};}
 const n={name:p.id,mesh:meshes.push(mesh)-1,translation:p.t};
 const i=nodes.push(n)-1;ids.set(p.id,i);
 if(p.parent===null)gltf.scenes[0].nodes.push(i);else(nodes[ids.get(p.parent)].children??=[]).push(i);
}
const secs=[0,.6,.78,.96,1.7,2.4], times=accessor(secs,'SCALAR',5126,{bounds:true});
const samplers=[],channels=[];
function key(node,path,output,type){const s=samplers.push({input:times,output:accessor(output,type,5126),interpolation:'LINEAR'})-1;channels.push({sampler:s,target:{node:ids.get(node),path}});}
for(const name of ['Left','Right']){
 key('lid'+name,'weights',[0,0,0,0,1,0,0,0,0,0,0,0],'SCALAR');
 const yaw=[0,17,17,17,-17,0];
 key('eye'+name,'rotation',yaw.flatMap(x=>[0,Math.sin(x*Math.PI/360),0,Math.cos(x*Math.PI/360)]),'VEC4');
}
gltf.animations=[{name:'Look and blink',samplers,channels}];gltf.buffers[0].byteLength=size;
const json=Buffer.from(JSON.stringify(gltf)),jsonLen=align(json.length);
const out=Buffer.alloc(12+8+jsonLen+8+size);
out.writeUInt32LE(0x46546c67,0);out.writeUInt32LE(2,4);out.writeUInt32LE(out.length,8);
out.writeUInt32LE(jsonLen,12);out.writeUInt32LE(0x4e4f534a,16);out.fill(32,20,20+jsonLen);json.copy(out,20);
const bin=20+jsonLen;out.writeUInt32LE(size,bin);out.writeUInt32LE(0x004e4942,bin+4);
for(const c of chunks)Buffer.from(c.bytes).copy(out,bin+8+c.offset);
writeFileSync(new URL('portable-face.glb',import.meta.url),out);
