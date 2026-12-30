import { equipmentScene, stationFits, stationModes } from './stations.mjs';

const sub = (a,b) => a.map((v,i) => v-b[i]);
const cross = ([x,y,z],[u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u];
const length = a => Math.hypot(...a);
const unit = a => a.map(v=>v/length(a));
function area([a,b,c]) { return length(cross(sub(b,a),sub(c,a)))/2; }

// Indexed meshes must share topology. A collapsed pose has ratio zero.
export function areaRatios(rest, posed, faces) {
 if (rest.length!==posed.length || [...rest,...posed].some(p=>p.length!==3||!p.every(Number.isFinite)))
  throw new RangeError('Expected paired XYZ positions.');
 return faces.map(face=>{
  if(face.length!==3 || !face.every(i=>Number.isInteger(i)&&i>=0&&i<rest.length))
   throw new RangeError('Invalid triangle.');
  const baseline=area(face.map(i=>rest[i]));
  if(!(baseline>0)) throw new RangeError('Degenerate rest triangle.');
  return area(face.map(i=>posed[i]))/baseline;
 });
}

// Three rings either side of the pivot and a two-bone weighted seam.
// Build in the bend plane so the inner and outer edges are distinguishable.
export function jointSurface(a,pivot,b,weight=.5) {
 if (!(weight>=0 && weight<=1)) throw new RangeError('Expected a blend weight.');
 const left=unit(sub(pivot,a)),right=unit(sub(b,pivot));
 let axis=cross(left,right);
 if(length(axis)<1e-7) axis=cross(left,Math.abs(left[0])<.9?[1,0,0]:[0,1,0]);
 const n=unit(axis),normalA=cross(n,left),normalB=cross(n,right);
 const rest=[],posed=[],faces=[];
 for(const [row,d] of [-length(sub(pivot,a)),-.125,-.065,0,.065,.125,length(sub(pivot,b))].entries()){
  const mix=d<0?0:d>0?1:weight;
  for(const side of [-.043,0,.043]){
   rest.push([d,side,0]);
   posed.push(pivot.map((v,i)=>v+d*(d<0?left[i]:right[i])+side*((1-mix)*normalA[i]+mix*normalB[i])));
   const j=posed.length-1;
   if(row && j%3) faces.push([j-4,j-3,j],[j-4,j,j-1]);
  }
 }
 const ratios=areaRatios(rest,posed,faces);
 return faces.map((indices,i)=>({corners:indices.map(j=>posed[j]),ratio:ratios[i]}));
}

export function scan({mode,far=false,tolerance=1,fps=30}){
 if(!stationModes.includes(mode)||typeof far!=='boolean'||!Number.isFinite(tolerance)||tolerance<0||tolerance>250||![24,30,60].includes(fps))
  throw new RangeError('Choose a station, sample rate and tolerance from 0 to 250 cm.');
 const results=[];
 for(const id of Object.keys(stationFits)){
  for(const kind of ['hand','foot']){
   const peaks={id,kind,frame:0,cm:-1,mean:0,exceeded:0};
   for(let frame=0; frame<12*fps; frame++){
    const pose=equipmentScene(id,mode,frame/fps,{outOfReach:far});
    const pair=pose.joints.map(j=>j[kind].error*100);
    const cm=Math.max(...pair);
    if(cm>peaks.cm) Object.assign(peaks,{frame,cm,side:pair[0]>=pair[1]?'left':'right'});
    if(cm>tolerance+1e-8) peaks.exceeded++;
    peaks.mean+=cm/(12*fps);
   }
   results.push(peaks);
  }
 }
 // Store target tracks only. Never serialize the character or its geometry.
 const targetClip=Array.from({length:fps*2},(_,frame)=>{
  const pose=equipmentScene('compact',mode,frame/fps,{outOfReach:far});
  return pose.joints.map(j=>({hand:j.hand.target,foot:j.foot.target}));
 });
 return {format:'pendragon-contact/1',seconds:12,mode,far,fps,tolerance,results,targetClip};
}

export function readSuite(report){
 if(report?.format!=='pendragon-contact/1') throw new Error('Choose a contact report.');
 // Recompute from trusted sample stations instead of displaying imported results.
 return scan(report);
}
