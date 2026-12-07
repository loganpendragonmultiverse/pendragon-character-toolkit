import {axisAngle,rotateVector} from '../packages/shared-motion/motion.mjs';
export function drawHead(canvas,parts,palette,{angle=0,weights={},gaze=[0,0],headScale=[1,1,1],hair=null}={}){
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=Math.min(w,h)*.41,center=[w*.50,h*.53];
 const cos=Math.cos(angle),sin=Math.sin(angle),faces=[],pivots=new Map(parts.map(p=>[p.id,p.t]));
 const yaw=axisAngle([0,1,0],gaze[0]*Math.PI/180),pitch=axisAngle([1,0,0],-gaze[1]*Math.PI/180);
 function enqueue(pts,idx,color){
  const p=pts.map(([x,y,z])=>[center[0]+k*(x*cos+z*sin),center[1]-k*y,z*cos-x*sin]);
  for(let i=0;i<idx.length;i+=3){
   const a=p[idx[i]],b=p[idx[i+1]],c=p[idx[i+2]];
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=(b[2]-a[2])*k,ex=c[0]-a[0],ey=c[1]-a[1],ez=(c[2]-a[2])*k;
   const u=[dy*ez-dz*ey,dz*ex-dx*ez,dx*ey-dy*ex],n=Math.hypot(...u);if(n<.001)continue;
   const light=.80+.26*Math.abs(dot(u,[-.25,-.35,.9]))/n;
   faces.push([(a[2]+b[2]+c[2])/3,a,b,c,color.map(x=>Math.max(0,Math.min(255,Math.round((x*light)**.78*255))))]);
  }
 }
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 for(const part of parts){
  const xyz=[];
  for(let i=0;i<part.p.length;i+=3){
   let q=[part.p[i],part.p[i+1],part.p[i+2]];
   for(const [key,delta] of Object.entries(part.targets)){
    const amount=weights[key]??0;if(amount)q=q.map((n,j)=>n+amount*delta[i+j]);
   }
   if(part.parent?.startsWith('eye'))q=rotateVector(yaw,rotateVector(pitch,q));
   const t=part.parent?pivots.get(part.parent):part.t;
   xyz.push(q.map((n,j)=>(n+t[j])*headScale[j]));
  }
  enqueue(xyz,part.idx,palette[part.material].slice(0,3));
 }
 if(hair){
  const xyz=[];for(let i=0;i<hair.positions.length;i+=3)xyz.push(Array.from(hair.positions.slice(i,i+3)));
  enqueue(xyz,hair.triangles,hair.color);
 }
 g.clearRect(0,0,w,h);faces.sort((a,b)=>a[0]-b[0]);
 for(const [,a,b,c,color] of faces){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.closePath();g.fillStyle='rgb('+color.join(',')+')';g.strokeStyle=g.fillStyle;g.lineWidth=.7;g.fill();g.stroke();}
}
