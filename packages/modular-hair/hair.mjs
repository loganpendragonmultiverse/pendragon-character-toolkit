export const VERSION='0.4.0';
const pos=(v)=>{if(v?.length!==3||Array.from(v).some(x=>!Number.isFinite(x)))throw new TypeError('Expected a finite three-component point');return Array.from(v);};
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mul=(a,x)=>a.map(n=>n*x),add=(a,b)=>a.map((x,i)=>x+b[i]),norm=a=>Math.hypot(...a);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const finite=(x,n)=>{if(!Number.isFinite(x))throw new TypeError(n+' must be finite');return x;};
export function anchorFrame(anchors){
 const left=pos(anchors?.left),right=pos(anchors?.right),front=pos(anchors?.front),origin=mul(add(left,right),.5);
 const w=norm(sub(right,left));if(w<1e-7)throw new RangeError('Scalp anchors have no width.');
 const x=mul(sub(right,left),1/w),v=sub(front,origin);
 const v0=sub(v,mul(x,dot(x,v))),depth=norm(v0);
 if(depth<1e-7)throw new RangeError('Front, left and right anchors cannot be collinear.');
 const z=mul(v0,1/depth),y=cross(z,x);
 return {origin,x,y,z,w,depth};
}
const local=(v,f)=>{const d=sub(v,f.origin);return [dot(d,f.x)/f.w,dot(d,f.y)/f.w,dot(d,f.z)/f.depth];};
const world=(v,f)=>add(f.origin,add(mul(f.x,v[0]*f.w),add(mul(f.y,v[1]*f.w),mul(f.z,v[2]*f.depth))));
const support='Hair mesh and flex weights must have the same vertex layout.';
export function createHairFit(style,targetAnchors,{maxSway=.12,smoothing=.13}={}){
 if(finite(maxSway,'maxSway')<0||finite(smoothing,'smoothing')<=0)throw new RangeError('Sway must be nonnegative and smoothing positive.');
 const from=anchorFrame(style?.anchors),to=anchorFrame(targetAnchors);
 if(!Array.isArray(style?.positions)||style.positions.length%3||!style.positions.length||!Array.isArray(style.flex)||style.flex.length*3!==style.positions.length)throw new TypeError(support);
 const weights=style.flex.map(x=>{if(finite(x,'flex')<0||x>1)throw new RangeError('Flex weights must be in [0,1].');return x;});
 const coordinates=[];
 for(let i=0;i<style.positions.length;i+=3)coordinates.push(local(pos(style.positions.slice(i,i+3)),from));
 let frame=to,sway=[0,0,0];
 function update(seconds,velocity=[0,0,0]){
  if(finite(seconds,'seconds')<0)throw new RangeError('Elapsed time must be nonnegative.');
  const v=pos(velocity),goal=[-v[0]*.10,0,-v[2]*.10],n=norm(goal),safe=n>maxSway?mul(goal,maxSway/n):goal;
  sway=add(sway,mul(sub(safe,sway),-Math.expm1(-seconds/smoothing)));
  return read();
 }
 function read(){
  const result=new Float32Array(coordinates.length*3);
  for(let i=0;i<coordinates.length;i++)result.set(world(add(coordinates[i],[sway[0]*weights[i],0,sway[2]*weights[i]]),frame),i*3);
  return result;
 }
 return Object.freeze({read,update,reanchor:anchors=>{frame=anchorFrame(anchors);return read();},reset:()=>{sway=[0,0,0];return read();},state:()=>({sway:[...sway]})});
}
