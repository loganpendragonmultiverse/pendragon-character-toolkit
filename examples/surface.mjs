// Analytic torso sample with no third-party model or texture.
export function sampleTorso({abdomen=0,upperStomach=0,chest=0,waist=0,hips=0,verticalScale=1}={}){
 const rows=32, cols=36, positions=new Float32Array((rows+1)*cols*3);
 const bell=(y,mu,w)=>Math.exp(-(((y-mu)/w)**2));
 for(let r=0;r<=rows;r++){
  const y=r/rows, h=y-.5;
  const width=.27+.13*bell(y,.83,.23)+.06*bell(y,.17,.2)-.07*bell(y,.5,.16)+.1*waist*bell(y,.46,.14)+.106*hips*bell(y,.18,.16)+.05*chest*bell(y,.76,.12);
  for(let j=0;j<cols;j++){
   const a=j*2*Math.PI/cols, f=Math.max(0,Math.cos(a)), p=(r*cols+j)*3;
   positions[p]=width*Math.sin(a);positions[p+1]=h*verticalScale;
   positions[p+2]=(.20+.035*bell(y,.76,.20))*Math.cos(a)+(.125*abdomen*bell(y,.37,.17)+.10*upperStomach*bell(y,.56,.15)+.08*chest*bell(y,.76,.10))*f*f;
  }
 }
 return {positions,rows,cols};
}
export function drawTorso(canvas,body,angle=.65){
 const {positions:p,rows,cols}=body,g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 g.clearRect(0,0,w,h);
 const cs=Math.cos(angle),sn=Math.sin(angle),scale=Math.min(w*.69,h*.8),points=[];
 for(let i=0;i<p.length;i+=3){const x=p[i],z=p[i+2];points.push([w/2+(x*cs+z*sn)*scale,h/2-p[i+1]*scale,z*cs-x*sn]);}
 const quads=[];
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const n=(j+1)%cols, a=[points[i*cols+j],points[i*cols+n],points[(i+1)*cols+n],points[(i+1)*cols+j]];
  const d=a.reduce((s,x)=>s+x[2],0)/4;quads.push([d,a]);}
 quads.sort((a,b)=>a[0]-b[0]);
 for(const [d,pts] of quads){
  const shade=Math.max(20,Math.min(72,39+d*120));g.beginPath();g.moveTo(...pts[0].slice(0,2));for(let i=1;i<4;i++)g.lineTo(...pts[i].slice(0,2));g.closePath();g.fillStyle='hsl(199 68% '+shade+'%)';g.strokeStyle='rgba(11,38,66,.58)';g.lineWidth=.7;g.fill();g.stroke();
 }
}
