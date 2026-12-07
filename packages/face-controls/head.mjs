export const palette={skin:[.67,.39,.29,1],lid:[.58,.31,.21,1],brow:[.12,.060,.044,1],lip:[.42,.16,.16,1],mouth:[.10,.025,.03,1],eye:[.91,.94,.96,1],iris:[.14,.36,.42,1],pupil:[.026,.037,.046,1]};
const PI=Math.PI;
function grid(n,m,fn){
 const p=[],idx=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.push(...fn(i/n,j/m));
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;idx.push(a,a+1,b,b,a+1,b+1);}
 return {p,idx};
}
const sphere=(rx,ry,rz)=>grid(24,16,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI,c=Math.cos(b);return [rx*c*Math.sin(a),ry*Math.sin(b),rz*c*Math.cos(a)];});
const strip=(fn,n=28)=>grid(n,2,(u,v)=>fn(u*2-1,v));
const delta=(base,shape)=>shape.p.map((x,i)=>x-base.p[i]);
const part=(id,material,geo,t=[0,0,0],shapes={},parent=null)=>({id,material,...geo,t,targets:Object.fromEntries(Object.entries(shapes).map(([k,s])=>[k,delta(geo,s)])),parent});
export function faceParts(){
 const parts=[part('head','skin',sphere(.65,.86,.50)),part('nose','skin',sphere(.096,.132,.103),[0,-.04,.49])];
 for(const [side,sgn] of [['Left',1],['Right',-1]]){
  const eye='eye'+side,t=[sgn*.262,.215,.453];parts.push(part(eye,'eye',sphere(.165,.096,.087),t));
  const disc=(rx,ry,z)=>grid(20,3,(u,v)=>{const a=u*2*PI;return [Math.sin(a)*rx*v,Math.cos(a)*ry*v,z+.014*(1-v*v)];});
  parts.push(part('iris'+side,'iris',disc(.055,.063,.082),[0,0,0],{},eye),part('pupil'+side,'pupil',disc(.027,.033,.098),[0,0,0],{},eye));
  const lid=(amount)=>strip((x,y)=>{const edge=Math.sqrt(Math.max(0,1-x*x));const top=.107*edge,bottom=(.104-amount*.210)*edge;return [x*.167,bottom+(top-bottom)*y,.011+.101*edge];});
  parts.push(part('lid'+side,'lid',lid(.10),t,{['eyeBlink'+side]:lid(1),['eyeSquint'+side]:lid(.48)}));
  const brow=(inner,down)=>strip((u,v)=>{
   const x=u*.174, isInner=(1-u*sgn)/2,y=.375+.046*(1-u*u)+inner*isInner-down*(.3+.7*isInner);
   return [x+t[0],y+.030*v,.451-.065*Math.abs(u*sgn+t[0])];
  });
  parts.push(part('brow'+side,'brow',brow(0,0),[0,0,0],{browInnerUp:brow(.11,0),['browDown'+side]:brow(0,.077)}));
 }
 const lip=(b,mL,mR,jaw)=>strip((x,v)=>{
  const y=-.35+.032*x*x+Math.max(0,x)*mL+Math.max(0,-x)*mR-(b?jaw*(.5+.5*(1-x*x)):jaw*.13);
  return [x*.212,y+(b?-1:1)*(.012+.030*(1-x*x))*v,.476-.047*x*x+(1-x*x)*.021];
 });
 const configure=b=>({
  mouthSmileLeft:lip(b,.093,0,0),mouthSmileRight:lip(b,0,.093,0),
  mouthFrownLeft:lip(b,-.086,0,0),mouthFrownRight:lip(b,0,-.086,0),jawOpen:lip(b,0,0,.136),
 });
 const opening=(mL,mR,jaw)=>strip((x,v)=>[x*.208,-.35+.032*x*x+Math.max(0,x)*mL+Math.max(0,-x)*mR-.005-v*(.014+jaw*(.40+.50*(1-x*x))),.468-.048*x*x]);
 parts.push(part('mouth','mouth',opening(0,0,0),[0,0,0],{mouthSmileLeft:opening(.093,0,0),mouthSmileRight:opening(0,.093,0),mouthFrownLeft:opening(-.086,0,0),mouthFrownRight:opening(0,-.086,0),jawOpen:opening(0,0,.136)}));
 parts.push(part('topLip','lip',lip(false,0,0,0),[0,0,0],configure(false)),part('lowerLip','lip',lip(true,0,0,0),[0,0,0],configure(true)));
 return parts;
}
