/** Small geometric contact helpers for examples, never stretch arm segments. */
const plus=(a,b)=>a.map((x,i)=>x+b[i]);
const minus=(a,b)=>a.map((x,i)=>x-b[i]);
const times=(a,s)=>a.map(x=>x*s);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const length=(a)=>Math.hypot(...a);
const unit=(a)=>times(a,1/length(a));
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const vec=(v,label)=>{
 if(v?.length!==3||Array.from(v).some(x=>!Number.isFinite(x)))throw new TypeError(label+' must be a finite XYZ point.');
 return Array.from(v);
};
const segment=(v,label)=>{
 if(!Number.isFinite(v)||v<1e-6||v>1e6)throw new RangeError(label+' must be a positive segment length from 1e-6 to 1e6.');
 return v;
};
const reject=(v,n)=>minus(v,times(n,dot(v,n)));

/**
 * Two-bone solve in one coordinate system. pole is a point on the elbow side.
 * Endpoint is clamped to the physical reach annulus; error is distance to goal.
 * Optional fallbackDirection supplies a stable direction at a goal equal to the shoulder.
 */
export function solveArm({shoulder,upper,lower,pole,fallbackDirection=[1,0,0]},target){
 const s=vec(shoulder,'shoulder'),g=vec(target,'target'),p=vec(pole,'pole');
 upper=segment(upper,'upper');lower=segment(lower,'lower');
 const delta=minus(g,s),d=length(delta),fallback=vec(fallbackDirection,'fallbackDirection');
 if(!Number.isFinite(d)||length(fallback)<1e-10||!Number.isFinite(length(fallback)))throw new RangeError('Invalid target separation or fallback direction.');
 const dir=d>0?delta.map(x=>x/d):unit(fallback), near=Math.abs(upper-lower), far=upper+lower;
 const r=clamp(d,near,far);
 let side=reject(minus(p,s),dir);
 if(length(side)<1e-7||!Number.isFinite(length(side))){
  const choices=[[1,0,0],[0,1,0],[0,0,1]].sort((a,b)=>Math.abs(dot(a,dir))-Math.abs(dot(b,dir)));
  side=reject(choices[0],dir);
 }
 side=unit(side);
 // Factored length difference stays stable when equal-length arms fold completely.
 const along=r?(r+((upper-lower)/r)*(upper+lower))*.5:0;
 const bend=Math.sqrt(Math.max(0,(upper-along)*(upper+along)));
 const elbow=plus(s,plus(times(dir,along),times(side,bend)));
 const wrist=plus(s,times(dir,r));
 const error=length(minus(wrist,g));
 const status=d>far+1e-9?'too-far':d<near-1e-9?'too-close':'reachable';
 return {shoulder:s,elbow,wrist,target:g,error,status,reachable:status==='reachable'};
}
export function meetHands(left,right,target){
 const a=solveArm(left,target),b=solveArm(right,target);
 return {left:a,right:b,separation:length(minus(a.wrist,b.wrist)),reachable:a.reachable&&b.reachable};
}
/** Rotate a closed-position hinge-to-handle offset about a supplied world axis. */
export function doorHandle({hinge,axis=[0,1,0],handleOffset},angle){
 if(!Number.isFinite(angle))throw new TypeError('Hinge angle must be finite radians.');
 const h=vec(hinge,'hinge'),offset=vec(handleOffset,'handleOffset'),k=vec(axis,'axis');
 if(length(k)<1e-10||!Number.isFinite(length(k)))throw new RangeError('Door hinge axis must be nonzero.');
 const n=unit(k),c=Math.cos(angle),s=Math.sin(angle);
 return plus(h,plus(times(offset,c),plus(times(cross(n,offset),s),times(n,dot(n,offset)*(1-c)))));
}
export const followHandle=(rig,door,angle)=>solveArm(rig,doorHandle(door,angle));
