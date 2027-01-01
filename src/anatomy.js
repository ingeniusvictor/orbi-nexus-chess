import {MathUtils} from 'three'
// Coordinates in each sculpt's bind space. Knee height, stance half-width,
// ankle depth, inner arm edge, wrist height, shoulder travel.
const fit={
 wp:[.19,.13,-.06,.147,.321,.62],bp:[.19,.13,-.057,.16,.321,.6],
 wn:[.26,.17,0,.111,.483,1],bn:[.25,.207,-.04,.14,.485,.53],
 wb:[.26,.096,-.054,.107,.478,.52],bb:[.25,.12,.112,.117,.493,.48],
 wr:[.22,.16,.015,.21,.409,.62],br:[.22,.166,.02,.207,.411,.51],
 wk:[.254,.12,.19,.129,.418,.35],bk:[.25,.156,.062,.133,.432,.33],
 wq:[.229,.052,-.028,.104,.455,.48],bq:[.229,.052,-.028,.104,.455,.48]
}
const gate=(v,c,w)=>MathUtils.smoothstep(v,c-w,c+w)
export function anatomy(id){
 const [knee,width,depth,edge,wrist,travel]=fit[id]
 const role=id[1]
 function weights(x,y,z,hip,sy,ey){
  const u=Math.abs(x),side=x<0?-1:1
  const cape=role==='q'||role==='k'||role==='b'
  const shin=id==='bb'&&side>0?.343:role==='q'?.087:role==='k'?.183:role==='b'?.164:role==='n'?.37:.245
  let leg=(1-gate(y,hip,.077))*gate(u,role==='q'?.009:.024,.028)
  leg*=1-gate(u,shin,.063)
  if(cape)leg*=gate(z,depth-(role==='k'?.129:.144),.06)
  // Both queens were sculpted with the right palm up and left arm down.
  // Below the raised elbow the trailing blades belong to the costume.
  if(role==='q'){
   // The boots straddle x=0. Separate them by depth, keeping
   // hanging ornaments on the pelvis.
   leg=(1-gate(y,.444,.062))*(1-gate(u,.083+Math.max(0,y-.19)*.12,.014))
   const up=x<0
   const palm=up?gate(z,.073,.017)*gate(y,.61,.03)*gate(u,.082,.021)*(1-gate(y,.735,.018)):0
   const outer=gate(u,.096+Math.min(.052,Math.max(0,.77-y)*.24),.016)
   const arm=Math.max(palm,outer*gate(y,up?.631:.451,.012)*
    (1-gate(y,.818,.045))*gate(z,up?-.078:-.105,.021))
   const elbow=up?gate(z,.007,.043)*(1-gate(y,.719,.039)):1-gate(y,.654,.041)
   return {leg,arm,elbow,hand:up?gate(z,.098,.026):1-gate(y,.548,.025)}
  }
  let arm=gate(u,edge+Math.max(0,sy-y)*.106,.039)
  arm*=gate(y,wrist-.096,.062)*(1-gate(y,sy+.052,.056))
  if(id==='bb'&&x>0)arm*=gate(y,.485,.095)
  if(cape||id==='bn')arm*=gate(z,depth-(role==='q'?.14:.125),.052)
  if(role==='k')arm*=1-gate(u,.25,.05)
  if(role==='p'&&side>0&&z>depth)arm=Math.max(arm,gate(u,.163,.035)*gate(y,.202,.046)*(1-gate(y,.636,.055)))
  // Treat the forward shield as a rigid forearm extension.
  const plate=role==='p'&&side>0&&z>depth+.052&&u>.145
  if(plate)arm=Math.max(arm,gate(y,.17,.055)*(1-gate(y,.64,.045)))
  const elbow=plate?.77:1-gate(y,ey,.064)
  return {leg,arm,elbow}
 }
 function joint(s,foot){
  if(role==='q')return s<0?[foot?-.032:-.047,foot?-.131:-.122]:[foot?.009:.032,foot?.112:.104]
  if(id==='bb'&&s>0)return [foot?.265:.214,.105]
  if(id==='bn')return [s*(foot?.295:.229),s>0?.15:-.054]
  if(role==='p')return [s*(foot?.163:.121),s>0?.016:-.135]
  return [s*width,depth]
 }
 return {knee,width,depth,wrist,travel,weights,joint}
}
// Weld UV seams for weight smoothing only. Never change source positions.
export function smoothWeights(geo){
 const {position:p,skinIndex:ids,skinWeight:ws}=geo.attributes
 if(!geo.index)return
 const verts=new Map(),map=new Uint32Array(p.count)
 for(let i=0;i<p.count;i++){
  const key=[p.getX(i),p.getY(i),p.getZ(i)].map(n=>Math.round(n*10000)).join(',')
  if(!verts.has(key))verts.set(key,verts.size)
  map[i]=verts.get(key)
 }
 const n=verts.size,links=[],degree=new Uint32Array(n)
 const arr=geo.index.array
 for(let i=0;i<arr.length;i+=3)for(let k=0;k<3;k++){
  const a=map[arr[i+k]],b=map[arr[i+(k+1)%3]]
  links.push(a,b);degree[a]++;degree[b]++
 }
 let src=new Float32Array(n*15),dst=new Float32Array(n*15)
 for(let i=0;i<p.count;i++)for(let k=0;k<4;k++)src[15*map[i]+ids.array[i*4+k]]=ws.array[i*4+k]
 for(let pass=0;pass<3;pass++){
  dst.fill(0)
  for(let i=0;i<links.length;i+=2){
   const a=links[i]*15,b=links[i+1]*15
   for(let j=0;j<15;j++){dst[a+j]+=src[b+j];dst[b+j]+=src[a+j]}
  }
  for(let i=0;i<src.length;i++)dst[i]=.52*src[i]+.48*dst[i]/(degree[Math.floor(i/15)]||1)
  ;[src,dst]=[dst,src]
 }
 const rank=Array.from({length:15},(_,i)=>i)
 for(let i=0;i<p.count;i++){
  const off=map[i]*15
  rank.sort((a,b)=>src[off+b]-src[off+a])
  let sum=0
  for(let k=0;k<4;k++)sum+=src[off+rank[k]]
  for(let k=0;k<4;k++){ids.array[4*i+k]=rank[k];ws.array[4*i+k]=src[off+rank[k]]/sum}
 }
}
