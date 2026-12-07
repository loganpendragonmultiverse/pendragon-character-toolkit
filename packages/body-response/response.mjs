export const VERSION='0.2.0';
const num=(v,label)=>{if(typeof v!=='number'||!Number.isFinite(v))throw new TypeError(label+' must be finite');return v;};
function vec3(v,label){
 if(v?.length!==3)throw new TypeError(label+' must have 3 components.');
 return [num(v[0],label),num(v[1],label),num(v[2],label)];
}
const unit=(v,label)=>{const a=vec3(v,label), length=Math.hypot(...a);if(!(length>1e-10))throw new RangeError(label+' cannot be zero.');return a.map(x=>x/length);};
const bound=(v,max)=>Math.min(max,Math.max(0,v));
const tauAlpha=(dt,tau)=>-Math.expm1(-dt/tau);
function checkPositions(input,label){if(!(input instanceof Float32Array || input instanceof Float64Array)||!input.length||input.length%3)throw new TypeError(label+' requires typed xyz positions.');for(const v of input)num(v,label);}
export function createBodyResponse({restPositions,regions,maxDepth=.08,attack=.09,recovery=.36,maxContacts=16}){
 checkPositions(restPositions,'restPositions');
 if(!(num(maxDepth,'maxDepth')>0)||!(num(attack,'attack')>0)||!(num(recovery,'recovery')>0)||!Number.isInteger(maxContacts)||maxContacts<1||maxContacts>64)throw new RangeError('Invalid time constants, depth, or contact limit.');
 const rest=new Float64Array(restPositions), profiles=new Map(), contacts=new Map();
 if(!Array.isArray(regions)||!regions.length)throw new TypeError('A model needs a region profile.');
 for(const r of regions){
  if(!r||typeof r.id!=='string'||!r.id||profiles.has(r.id))throw new TypeError('Region IDs must be unique and nonempty.');
  const center=vec3(r.center,'center'),normal=unit(r.normal,'normal'),radius=num(r.radius,'radius'),depth=num(r.depth,'depth'),back=num(r.back??radius*.7,'back');
  if(radius<=0||depth<=0||back<=0)throw new RangeError('Region radius, depth and thickness must be positive.');
  profiles.set(r.id,{id:r.id,center,normal,radius,depth:Math.min(depth,maxDepth),back});
 }
 function press(id,region,{strength=1,point,normal}={}){
  if(typeof id!=='string'||!id)throw new TypeError('Contact id must be a nonempty string.');
  const profile=profiles.get(region);if(!profile)throw new RangeError('Unknown contact region '+region);
  const old=contacts.get(id);
  if(!old&&contacts.size>=maxContacts)throw new RangeError('Contact capacity reached.');
  const center=point===undefined?profile.center:vec3(point,'point'),dir=normal===undefined?profile.normal:unit(normal,'normal');
  if(Math.hypot(center[0]-profile.center[0],center[1]-profile.center[1],center[2]-profile.center[2])>profile.radius)throw new RangeError('Point lies outside the contact region.');
  const goal=bound(num(strength,'strength'),1);
  contacts.set(id,{id,profile,center,dir,goal,amount:old?.amount??0});
 }
 function release(id){const c=contacts.get(id);if(c)c.goal=0;}
 function advance(dt){
  if(num(dt,'step seconds')<0)throw new RangeError('Step must be nonnegative.');
  if(dt===0)return;
  for(const [id,c] of contacts){
   c.amount+=(c.goal-c.amount)*tauAlpha(dt,c.goal>c.amount?attack:recovery);
   if(c.goal===0&&c.amount<1e-5)contacts.delete(id);
  }
 }
 function apply({positions=rest,output=new Float32Array(rest.length)}={}){
  if(positions!==rest)checkPositions(positions,'positions');
  if(!(output instanceof Float32Array||output instanceof Float64Array)||positions.length!==rest.length||output.length!==rest.length)throw new RangeError('Output and source must match the rest vertex layout.');
  if(positions===output)throw new TypeError('Use a separate output buffer to prevent cumulative deformation.');
  if(positions.buffer===output.buffer)throw new TypeError('Input and output buffers must not overlap.');
  for(let i=0;i<rest.length;i+=3){
   let dx=0,dy=0,dz=0;
   for(const c of contacts.values()){
    const x=positions[i]-c.center[0],y=positions[i+1]-c.center[1],z=positions[i+2]-c.center[2], [nx,ny,nz]=c.dir;
    const axis=x*nx+y*ny+z*nz;
    const tangent2=Math.max(0,x*x+y*y+z*z-axis*axis);
    const k=1-tangent2/(c.profile.radius*c.profile.radius)-axis*axis/(c.profile.back*c.profile.back);
    if(k<=0)continue;
    const d=c.profile.depth*c.amount*k*k;
    dx-=nx*d;dy-=ny*d;dz-=nz*d;
   }
   const len=Math.hypot(dx,dy,dz), cap=len>maxDepth?maxDepth/len:1;
   output[i]=positions[i]+dx*cap;output[i+1]=positions[i+1]+dy*cap;output[i+2]=positions[i+2]+dz*cap;
  }
  return output;
 }
 return Object.freeze({press,release,advance,apply,reset:()=>contacts.clear(),inspect:()=>Array.from(contacts.values(),c=>({id:c.id,region:c.profile.id,amount:c.amount,goal:c.goal}))});
}
