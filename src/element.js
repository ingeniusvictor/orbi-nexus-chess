import * as T from 'three'
// Name, core, corona and camera height at full charge.
export const elements={
 wn:['Cometa cinético',0xffb432,0xff5036,.44],
 bn:['Fisura de inercia',0xbb80ff,0x614fff,.19],
 wp:['Brote solar',0x69ffd9,0xaaff32,-.19],
 bp:['Espina de vacío',0xea72ff,0x8130fa,-.31],
 wr:['Falla de plasma',0x5bdfff,0x347bff,.76],
 br:['Colapso de plasma',0xad86ff,0xff3579,.98],
 wb:['Prisma de luz',0x83faff,0xffcf63,.18],
 bb:['Relámpago oscuro',0xab88ff,0x545dff,-.25],
 wk:['Raíces de GAIA',0x72ff9f,0xe7ff60,.68],
 bk:['Eclipse de GAIA',0xd184ff,0xff5878,.86],
 wq:['Trenza cuántica',0xe699ff,0x46ffff,.33],
 bq:['Singularidad Null',0xff85dc,0x8952ff,.51]
}
const ease=T.MathUtils.smoothstep
// Three travelling ribbons with a luminous spine and feathered edges.
// All strands converge at the shield just before recoil.
export function cast(group,id){
 const [,core,edge]=elements[id],kind=id[1],dark=id[0]==='b'
 const geo=new T.BufferGeometry(),pos=[],colors=[],indices=[]
 const N=48
 for(let j=0;j<3;j++)for(let i=0;i<=N;i++){
  for(let k=0;k<5;k++){
   const n=pos.length/3
   pos.push(0,0,0)
   const color=new T.Color(j===1?edge:core)
   if(k===2)color.lerp(new T.Color(0xffffff),.58)
   colors.push(...color.multiplyScalar([0,.34,1,.34,0][k]).toArray())
   if(i&&k)indices.push(n-6,n-5,n,n-6,n,n-1)
  }
 }
 const attr=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
 geo.setIndex(indices);geo.setAttribute('position',attr);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
 mesh.owned=true;mesh.frustumCulled=false;mesh.material.forceSinglePass=true;group.add(mesh)
 return (t,l,r)=>{
  mesh.visible=t>.31&&t<.63
  if(!mesh.visible)return
  const head=ease(t,.31,.515),tail=ease(t,.5,.63)
  mesh.material.opacity=.7*ease(t,.31,.385)*(1-ease(t,.536,.63))
  for(let j=0;j<3;j++)for(let i=0;i<=N;i++){
   const u=i/N,s=tail+(head-tail)*u,b=Math.sin(s*Math.PI)
   const phase=j*2.0944+(dark?-1:1)*(s*8-t*19)
   let x=T.MathUtils.lerp(l.position.x+.13,r.position.x-.14,s)
   let y=T.MathUtils.lerp(l.position.y+(l.userData?.height??1.6)*.57,r.position.y+(r.userData?.height??1.6)*.54,s),z=.16
   switch(kind){
    case 'n':y+=b*(.57+j*.15);z+=b*(j-1)*.21;break
    case 'p':y+=b*(j-1)*.37;z+=b*.29;break
    case 'r':y-=b*(.97-j*.13);z+=b*(j-1)*.54;break
    case 'b':y+=b*(j-1)*.52;z+=b*.1;break
    case 'k':y+=b*Math.sin(phase*.45)*.67;z+=b*Math.cos(phase*.45)*.77;break
    case 'q':y+=b*Math.sin(phase)*.44;z+=b*Math.cos(phase)*.44;break
   }
   if(dark)y+=b*.076*Math.sin(s*62+3*j+31*t)
   const w=.062*Math.sin(Math.PI*u)**.65
   for(let k=0;k<5;k++)attr.setXYZ((j*(N+1)+i)*5+k,x,y+(k-2)*w,z)
  }
  attr.needsUpdate=true
 }
}
