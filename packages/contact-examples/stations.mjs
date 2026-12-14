import {solveArm} from './contact.mjs';

const TAU=2*Math.PI, lerp=(a,b,t)=>a+(b-a)*t;
const between=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const sway=(phase)=>.5-.5*Math.cos(phase);
const vec=(x,y,z)=>[x,y,z];

export const stationModes=Object.freeze(['row','climb','sled']);
export const stationFits=Object.freeze({
 compact:Object.freeze({upper:.36,lower:.31,thigh:.475,shin:.455,standingHip:.90,trunk:.51,shoulder:.177,hip:.12,depth:.58}),
 long:Object.freeze({upper:.47,lower:.41,thigh:.52,shin:.49,standingHip:.98,trunk:.56,shoulder:.222,hip:.145,depth:.64}),
});

/**
 * Active-cycle contact targets adapted from the Studio's three neutral prop
 * stations. Coordinates are meters, Y up. No Studio code, identities or assets.
 * Seat/post trajectories are the prop reference; hand or foot error is always
 * measured against its requested target, never a prop snapped to a solved joint.
 */
export function equipmentScene(id,mode,seconds,{outOfReach=false}={}){
 const fit=Object.hasOwn(stationFits,id)?stationFits[id]:null;
 if(!fit)throw new RangeError('Unknown equipment rig.');
 if(!stationModes.includes(mode))throw new RangeError('Unknown equipment scene.');
 if(!Number.isFinite(seconds)||seconds<0||seconds>1e6)throw new RangeError('Equipment time must be 0 to 1000000 seconds.');
 const {depth,standingHip,trunk}=fit;
 let hips,lean,phase,seat,bar,board,sled,climbHeight=0,stepZ=0;
 if(mode==='row'){
  // 24 strokes/minute, cosine catch to finish, seat translates down the rail.
  phase=seconds*24/60*TAU;
  const stroke=sway(phase);
  seat=vec(0,.34,depth*(-.05-.42*stroke));
  hips=vec(0,.40,seat[2]); lean=.4-.65*stroke;
  const chest=vec(0,hips[1]+trunk*Math.cos(lean),hips[2]+trunk*Math.sin(lean));
  bar=between(vec(0,.55,.92*depth),vec(0,chest[1]-.14,chest[2]+.2*depth),stroke);
  board=vec(0,.36,.98*depth);
 }else if(mode==='sled'){
  // 120 kg illustrative load normalized by the Studio's 300 kg scale.
  const kg=120/300;
  phase=seconds*TAU*(1-.4*kg);
  const slide=.1+.04*Math.sin(phase*2);
  sled=vec(0,0,.9*depth+slide);
  hips=vec(0,standingHip-.14,.8*slide); lean=.75;
  stepZ=slide*.8;
 }else{
  phase=seconds*2.4;
  // The original ascent follows a slowly eased oscillating height goal.
  // Analytic response of the same first-order spring approach, starting at zero.
  const w=2.4*.18,k=.8,den=k*k+w*w;
  climbHeight=.5*(1-(k*k*Math.cos(w*seconds)+k*w*Math.sin(w*seconds)+w*w*Math.exp(-k*seconds))/den);
  hips=vec(0,standingHip+climbHeight,.19); lean=-.12;
 }
 const shoulders=vec(0,hips[1]+trunk*Math.cos(lean),hips[2]+trunk*Math.sin(lean));
 const joints=[];
 for(const [i,side] of [1,-1].entries()){
  const shoulder=vec(side*fit.shoulder,shoulders[1],shoulders[2]);
  const hip=vec(side*fit.hip,hips[1],hips[2]);
  const shifted=outOfReach?1.25:0;
  let grip,foot;
  if(mode==='row'){
   grip=vec(side*.12,bar[1],bar[2]+shifted);
   foot=vec(side*.1,board[1],board[2]);
  }else if(mode==='sled'){
   // Left/right steps run half a cycle apart; palms follow the post frame.
   const step=Math.max(0,Math.sin(phase+i*Math.PI));
   grip=vec(side*.25,.98,sled[2]-.3*depth+shifted);
   foot=vec(side*.13,.035+.1*step,-.3*depth+.28*step*depth+stepZ);
  }else{
   const step=.5+.5*Math.sin(phase+i*Math.PI);
   grip=vec(side*.26,climbHeight+standingHip+trunk+.32+.22*step,.5+shifted);
   foot=vec(side*.17,climbHeight+.12+.22*(1-step),.41);
  }
  const hand=solveArm({shoulder,upper:fit.upper,lower:fit.lower,pole:vec(side*.78,shoulder[1]-.50,shoulder[2]-.25)},grip);
  const leg=solveArm({shoulder:hip,upper:fit.thigh,lower:fit.shin,pole:vec(side*.23,hip[1]-.2,hip[2]+.73)},foot);
  joints.push({hand,foot:{hip,knee:leg.elbow,ankle:leg.wrist,target:leg.target,error:leg.error,status:leg.status,reachable:leg.reachable}});
 }
 const [a,b]=joints;
 const line=(from,to,role)=>({from,to,role});
 let prop;
 if(mode==='row'){
  const rail=line(vec(0,.2,-.6*depth),vec(0,.2,1.45*depth),'frame');
  const pad=line(vec(-.17,.34,seat[2]),vec(.17,.34,seat[2]),'seat');
  const cable=line(bar,vec(0,.45,1.32*depth),'frame');
  prop=[rail,pad,cable,line(a.hand.target,b.hand.target,'grip'),line(a.foot.target,b.foot.target,'foot')];
 }else if(mode==='sled'){
  prop=[line(vec(-.32,.05,sled[2]),vec(.32,.05,sled[2]),'seat'),line(vec(0,.08,sled[2]),vec(0,.08,2.6*depth),'frame')];
  for(const [i,side] of [1,-1].entries()){
   const grip=joints[i].hand.target;
   prop.push(line(vec(side*.25,.05,grip[2]),grip,'grip'));
  }
 }else{
  prop=Array.from({length:10},(_,i)=>line(vec(-.45,.16+.32*i,.54),vec(.45,.16+.32*i,.54),'frame'));
 }
 return {mode,fit:id,phase,hips,shoulders,joints,prop,seat,sled,board,climbHeight};
}
