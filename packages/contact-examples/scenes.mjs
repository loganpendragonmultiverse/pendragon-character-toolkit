import {meetHands,followHandle} from './contact.mjs';
// Original synthetic references. Lengths and coordinates are in meters.
export const fits=Object.freeze([
 Object.freeze({id:'compact',label:'Compact arms',upper:.36,lower:.31,shoulderHeight:1.29,spread:.43}),
 Object.freeze({id:'long',label:'Longer arms',upper:.47,lower:.41,shoulderHeight:1.44,spread:.52}),
]);
export const door=Object.freeze({hinge:Object.freeze([.60,.14,.12]),axis:Object.freeze([0,1,0]),handleOffset:Object.freeze([-.61,.95,0])});
export function contactScene(fit,mode,t,{outOfReach=false}={}){
 if(!Number.isFinite(t))throw new TypeError('Demo time must be finite.');
 if(mode==='meet'){
  const make=side=>({shoulder:[side*fit.spread,fit.shoulderHeight,-.12],upper:fit.upper,lower:fit.lower,pole:[side*.65,fit.shoulderHeight-.58,.43],fallbackDirection:[-side,0,0]});
  const target=[.05*Math.sin(t),1.16+.09*Math.sin(t*.75),.20+(outOfReach?.82:0)];
  const result=meetHands(make(-1),make(1),target);
  return {target,arms:[result.left,result.right],separation:result.separation};
 }
 if(mode!=='door')throw new RangeError('Unknown contact scene.');
 const arm={shoulder:[-.20,fit.shoulderHeight,-.12-(outOfReach?.83:0)],upper:fit.upper,lower:fit.lower,pole:[-.48,.85,.31],fallbackDirection:[1,0,0]};
 const angle=.48*(.5+.5*Math.sin(t-.4));
 const result=followHandle(arm,door,angle);
 return {target:result.target,arms:[result],angle};
}
