export const VERSION = '0.1.0';
const width={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4};
const getter={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'};
const comp={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
export function decode(bytes){
 const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if(b.length<20||d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==b.length)throw Error('Expected a valid glTF 2.0 binary header.');
 let gltf, bin=new Uint8Array();
 for(let p=12;p<b.length;){
  if(p+8>b.length)throw Error('Incomplete GLB chunk header.');
  const len=d.getUint32(p,true),type=d.getUint32(p+4,true),start=p+8; p=start+len;
  if(p>b.length||len%4)throw Error('Invalid GLB chunk length.');
  if(start===20&&type!==0x4e4f534a)throw Error('GLB must start with JSON.');
  if(type===0x4e4f534a){if(gltf)throw Error('Duplicate JSON chunk.');gltf=JSON.parse(new TextDecoder().decode(b.subarray(start,p)));}
  if(type===0x004e4942){if(bin.length)throw Error('Duplicate BIN chunk.');bin=b.subarray(start,p);}
 }
 if(gltf?.asset?.version!=='2.0')throw Error('Expected glTF 2.0.');
 return {gltf,bin};
}
function accessor(g,bin,i){
 const a=g.accessors?.[i], v=g.bufferViews?.[a?.bufferView];
 const w=width[a?.componentType], n=comp[a?.type];
 if(!a||!v||!w||!n||a.sparse||v.buffer!==0||g.buffers?.[0]?.uri)throw Error('Not an inline dense accessor.');
 const base=v.byteOffset??0, off=a.byteOffset??0, stride=v.byteStride??n*w, count=a.count;
 if(![base,off,stride,count,v.byteLength].every(Number.isSafeInteger)||base<0||off<0||count<1||stride<n*w||off+(count-1)*stride+n*w>v.byteLength||base+v.byteLength>bin.length)throw Error('Accessor exceeds its buffer view.');
 const d=new DataView(bin.buffer,bin.byteOffset,bin.byteLength);
 return {a,count,n,at(j,k){const x=d[getter[a.componentType]](base+off+j*stride+k*w,true);return a.normalized?(a.componentType===5121?x/255:a.componentType===5123?x/65535:x):x;}};
}
const canonical=name=>String(name??'').toLowerCase().replace(/^.*[|:]/,'').replace(/^(mixamorig|bip001|armature)/,'').replace(/[^a-z0-9]/g,'');
const roles={hips:['hips','pelvis','hip'],spine:['spine','spine01'],head:['head'],neck:['neck','neck01']};
for(const [side,l] of [['left','l'],['right','r']]){
 for(const [role,names] of Object.entries({thigh:['upleg','thigh','upperleg'],shin:['leg','calf','shin','lowerleg'],foot:['foot','ankle'],toe:['toe','toebase'],arm:['arm','upperarm'],forearm:['forearm','lowerarm'],hand:['hand','wrist']}))
  roles[side+role]=names.flatMap(n=>[side+n,n+side,n+l]);
 for(const finger of ['thumb','index','middle','ring','pinky']){
  roles[side+finger]=[side+'hand'+finger+'1',side+finger+'1',finger+'01'+l,finger+'1'+l,side+finger];
 }
}
export function inspect({gltf:g,bin}){
 const nodes=g.nodes??[], meshes=g.meshes??[], skins=g.skins??[];
 if(!Array.isArray(nodes)||!Array.isArray(meshes)||!Array.isArray(skins)||nodes.length>20000)throw Error('Unsupported node, mesh or skin list.');
 const findings=[], emit=(level,code,message)=>findings.push({level,code,message});
 const parent=Array(nodes.length).fill(-1);
 nodes.forEach((n,i)=>{for(const j of n.children??[]){if(!Number.isInteger(j)||!nodes[j])emit('error','CHILD_INDEX','Invalid child on node '+i);else if(parent[j]!==-1)emit('error','MULTI_PARENT','Multiple parent references for node '+j);else parent[j]=i;}});
 const marks=new Uint8Array(nodes.length);for(let i=0;i<nodes.length;i++){let j=i, trail=[];while(j>=0&&!marks[j]){marks[j]=1;trail.push(j);j=parent[j];}if(j>=0&&marks[j]===1)emit('error','CYCLE','Cycle in node hierarchy.');for(const k of trail)marks[k]=2;}
 if(!skins.length)emit('error','NO_SKIN','No glTF skins found.');
 const reports=[];
 for(let k=0;k<skins.length;k++){
  const s=skins[k], joints=s.joints??[], mapped={}, by=new Map();
  if(!Array.isArray(joints)||!joints.length){emit('error','NO_JOINTS','Skin '+k+' has no joints.');continue;}
  if(new Set(joints).size!==joints.length)emit('error','DUPLICATE_JOINT','Repeated joint index in skin '+k+'.');
  for(const j of joints){if(!Number.isInteger(j)||!nodes[j]){emit('error','JOINT_INDEX','Invalid joint in skin '+k+'.');continue;}const key=canonical(nodes[j].name);if(key){const a=by.get(key)??[];a.push(j);by.set(key,a);}}
  for(const [role,aliases] of Object.entries(roles)){
   const matches=[...new Set(aliases.flatMap(x=>by.get(x)??[]))];
   if(matches.length===1)mapped[role]=matches[0];
   else if(matches.length>1)emit('warning','AMBIGUOUS_ROLE','Skin '+k+': '+role+' matches more than one joint.');
   else if(!/toe|thumb|index|middle|ring|pinky|neck/.test(role))emit('warning','UNMAPPED_ROLE','Skin '+k+': no recognized '+role+' joint. Check the rig naming.');
  }
  const ancestor=(p,c)=>{const seen=new Set();for(let q=parent[c];q>=0&&!seen.has(q);q=parent[q]){if(q===p)return true;seen.add(q);}return false;};
  for(const [a,b] of [['hips','spine'],['spine','head'],...['left','right'].flatMap(x=>[['thigh','shin'],['shin','foot'],['arm','forearm'],['forearm','hand'],...['thumb','index','middle','ring','pinky'].map(f=>['hand',f])].map(([m,n])=>[x+m,x+n]))]){
   if(mapped[a]!==undefined&&mapped[b]!==undefined&&!ancestor(mapped[a],mapped[b]))emit('warning','CHAIN','Skin '+k+': '+b+' is not below '+a+'.');
  }
  if(s.inverseBindMatrices!==undefined)try{const r=accessor(g,bin,s.inverseBindMatrices);if(r.a.componentType!==5126||r.n!==16||r.count!==joints.length)throw Error('Wrong matrix type or count.');for(let j=0;j<r.count;j++)for(let z=0;z<16;z++)if(!Number.isFinite(r.at(j,z)))throw Error('Nonfinite matrix.');}catch(e){emit('error','INVERSE_BIND',e.message);}
  let vertices=0, badIndex=0, badWeight=0, badSum=0, unchecked=0, primitives=0;
  for(const n of nodes)if(n.skin===k){
   if(!meshes[n.mesh]){emit('error','SKIN_MESH','A skinned node has no mesh.');continue;}
   for(const p of meshes[n.mesh].primitives??[]){
    primitives++;
    try{
     const attrs=p.attributes??{}, position=g.accessors?.[attrs.POSITION], sets=[];
     if(!Number.isInteger(position?.count))throw Error('Missing vertex count.');
     const keys=Object.keys(attrs).filter(x=>/^JOINTS_\d+$/.test(x));
     if(!keys.includes('JOINTS_0')||Object.keys(attrs).some(x=>/^WEIGHTS_\d+$/.test(x)&&!keys.includes(x.replace('WEIGHTS','JOINTS'))))throw Error('Missing paired skin attributes.');
     for(const x of keys){
      const j=accessor(g,bin,attrs[x]),w=accessor(g,bin,attrs[x.replace('JOINTS','WEIGHTS')]);
      if(j.count!==position.count||w.count!==position.count||j.n!==4||w.n!==4||![5121,5123].includes(j.a.componentType)||j.a.normalized||!(w.a.componentType===5126||([5121,5123].includes(w.a.componentType)&&w.a.normalized)))throw Error('Wrong joint/weight type or count.');
      sets.push([j,w]);
     }
     if(vertices+position.count>2000000)throw Error('Vertex check limit exceeded.');
     for(let i=0;i<position.count;i++){let total=0,invalid=false,negative=false;for(const [j,w] of sets)for(let c=0;c<4;c++){const x=j.at(i,c),v=w.at(i,c);if(x>=joints.length)invalid=true;if(!Number.isFinite(v)||v<0||v>1)negative=true;total+=v;}
      if(invalid)badIndex++; if(negative)badWeight++; if(!Number.isFinite(total)||Math.abs(total-1)>.02)badSum++;}
     vertices+=position.count;
    }catch(e){unchecked++;emit('warning','UNTESTED_PRIMITIVE','Skin '+k+': '+e.message);}
   }
  }
  if(!primitives)emit('warning','NO_SKINNED_MESH','Skin '+k+' is not attached to a mesh.');
  if(badIndex)emit('error','VERTEX_JOINT_INDEX',badIndex+' vertices use an out-of-range joint on skin '+k+'.');
  if(badWeight)emit('error','INVALID_WEIGHT',badWeight+' vertices have a nonfinite or out-of-range weight on skin '+k+'.');
  if(badSum)emit('error','WEIGHT_SUM',badSum+' vertices have weights that do not sum to one on skin '+k+'.');
  reports.push({skin:k,joints:joints.length,vertices,unchecked,mapped,optionalMissing:Object.keys(roles).filter(r=>/toe|thumb|index|middle|ring|pinky|neck/.test(r)&&mapped[r]===undefined)});
 }
 return {version:VERSION,findings,skins:reports,nodeCount:nodes.length,parent};
}
