const ident=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const mul=(a,b)=>Array.from({length:16},(_,i)=>{const r=i%4,c=i-r;return a[r]*b[c]+a[r+4]*b[c+1]+a[r+8]*b[c+2]+a[r+12]*b[c+3];});
export function jointPositions(nodes, parents, selected, angle){
 const m=[], valid=(x,n)=>Array.isArray(x)&&x.length===n&&x.every(Number.isFinite);
 const cs=Math.cos(angle), sn=Math.sin(angle);
 const bend=selected>=0&&/leg|shin|calf|knee|head|neck/i.test(nodes[selected]?.name??'');
 const turn=bend?[1,0,0,0,0,cs,sn,0,0,-sn,cs,0,0,0,0,1]:[cs,0,-sn,0,0,1,0,0,sn,0,cs,0,0,0,0,1];
 function local(n){
  if(valid(n.matrix,16))return n.matrix;
  const [x,y,z,w]=valid(n.rotation,4)?n.rotation:[0,0,0,1], [a,b,c]=valid(n.scale,3)?n.scale:[1,1,1],[p,q,r]=valid(n.translation,3)?n.translation:[0,0,0];
  return [(1-2*y*y-2*z*z)*a,(2*x*y+2*z*w)*a,(2*x*z-2*y*w)*a,0,(2*x*y-2*z*w)*b,(1-2*x*x-2*z*z)*b,(2*y*z+2*x*w)*b,0,(2*x*z+2*y*w)*c,(2*y*z-2*x*w)*c,(1-2*x*x-2*y*y)*c,0,p,q,r,1];
 }
 for(let i=0;i<nodes.length;i++){
  let j=i;const trail=[],seen=new Set();while(j>=0&&!m[j]&&!seen.has(j)){trail.push(j);seen.add(j);j=parents[j];}
  let w=m[j]??ident;for(let k=trail.length-1;k>=0;k--){const n=trail[k];let l=local(nodes[n]);if(n===selected)l=mul(l,turn);m[n]=w=mul(w,l);}
 }
 return m.map(a=>a.slice(12,15));
}
