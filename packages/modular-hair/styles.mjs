export const anchors=Object.freeze({left:[-.54,.48,0],right:[.54,.48,0],front:[0,.48,.45]});
function cap(kind){
 const cols=42,rows=17,positions=[],triangles=[],flex=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const a=i/cols*2*Math.PI,t=j/rows,front=(1+Math.cos(a))*.5;
  const end=kind==='crop'?.92+.52*(1-front):.94+1.06*(1-front)+.25*Math.sin(2*a);
  const theta=.007+t*end,crest=kind==='crop'?.035:.10+.032*Math.sin(a*4+t*9);
  const x=(.67+crest)*Math.sin(theta)*Math.sin(a)+(kind==='sweep'?.23*(1-t)*Math.sin(theta):0);
  const y=(.90+crest)*Math.cos(theta)+.015*Math.sin(a*16+t*5)*Math.sin(theta);
  const z=(.52+crest)*Math.sin(theta)*Math.cos(a);
  positions.push(x,y,z);
  flex.push(kind==='crop'?.20*t*t:Math.max(0,t-.31)**2*1.7);
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+cols+1;triangles.push(a,b,a+1,a+1,b,b+1);}
 return {id:kind,label:kind==='crop'?'Close crop':'Side sweep',anchors,positions,triangles,flex,color:kind==='crop'?[.13,.077,.055]:[.24,.102,.061]};
}
export const hairstyles=Object.freeze([cap('crop'),cap('sweep')]);
export function scalpAnchors(width=1,height=1,depth=1){
 return {left:[-.54*width,.48*height,0],right:[.54*width,.48*height,0],front:[0,.48*height,.45*depth]};
}
