import {axisAngle} from './motion.mjs';
const degrees=(axis,a)=>axisAngle(axis,a*Math.PI/180);
const X=[1,0,0], Z=[0,0,1];
export function makeMannequin({height=1,width=1,legs=1,namespace=''}={}){
 const l=.40*legs*height, spine=.27*height, arm=.25*height;
 const f=(id,parent,role,x,y,z=0)=>({id:namespace+id,parent:parent?namespace+parent:null,role,position:[x,y,z]});
 const bones=[f('root',null,'root',0,0),f('hip','root','hip',0,l*2+.085),f('torso','hip','torso',0,spine),f('head','torso','head',0,.22*height)];
 for(const [side,sign] of [['L',-1],['R',1]]){
  const a=(id,parent,role,x,y,z)=>f(id+side,parent,role+side,x,y,z);
  bones.push(a('thigh','hip','thigh',sign*.11*width,0,0),a('shin','thigh'+side,'shin',0,-l,0),a('foot','shin'+side,'foot',0,-l,.06),a('arm','torso','arm',sign*.205*width,.055,0),a('fore','arm'+side,'fore',0,-arm,0),a('hand','fore'+side,'hand',0,-arm*.72,0));
 }
 return {motionScale:height,bones};
}
const rotation=(role,axis,duration,angles)=>({role,keys:angles.map((a,i)=>[i*duration/(angles.length-1),degrees(axis,a)])});
const root=(duration,values)=>[{role:'root',keys:values.map((v,i)=>[i*duration/(values.length-1),v])}];
const gait=(id,label,duration,amp,bob)=>({
 id,label,duration,loop:true,markers:[{time:0,label:'Left step cue'},{time:duration/2,label:'Right step cue'}],
 translation:root(duration,[[0,0,0],[0,bob,0],[0,0,0],[0,bob,0],[0,0,0]]),
 rotation:[
 rotation('thighL',X,duration,[-amp,0,amp,0,-amp]),rotation('thighR',X,duration,[amp,0,-amp,0,amp]),
 rotation('shinL',X,duration,[5,43,12,4,5]),rotation('shinR',X,duration,[12,4,5,43,12]),
 rotation('armL',X,duration,[amp*.5,0,-amp*.5,0,amp*.5]),rotation('armR',X,duration,[-amp*.5,0,amp*.5,0,-amp*.5]),
 rotation('torso',Z,duration,[0,-3,0,3,0]),
 ]});
export const sampleLibrary={schema:'pendragon-motion-1',clips:[
 gait('walk','Walk in place',1.25,27,.024),
 gait('run','Run in place',.78,48,.065),
 {id:'wave',label:'Wave',duration:1.8,loop:false,markers:[{time:.54,label:'Arm up'},{time:1.35,label:'Arm lowers'}],rotation:[
 rotation('armR',Z,1.8,[0,128,126,128,0]),
 rotation('foreR',Z,1.8,[0,-30,15,-35,0]),
 rotation('handR',Z,1.8,[0,15,-18,17,0]),
 ]},
]};
