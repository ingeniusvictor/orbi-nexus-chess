import * as T from 'three'
const smooth=T.MathUtils.smoothstep
const mass={p:1,n:.85,r:1.75,b:.93,q:1.1,k:1.48}
export function reaction(kind,t,reduce=false){
 const inertia=mass[kind]||1
 const brace=smooth(t,.26,.45)-smooth(t,.517,.583)
 const push=smooth(t,.518,.66)
 const arc=4*push*(1-push)
 const weight=(reduce?.48:1)/inertia
 return {x:.86-.09*brace+weight*(.36*push+.085*arc),y:.03+weight*.16*arc,
  z:-.05*brace,roll:.12*brace-weight*(.49*push+.12*arc),yaw:-1.23-.18*brace+.14*push}
}
// Keep the original triangles. The rupture travels from the incoming side
// to the back of the shell, then each fragment tumbles about its own centre.
export function barrier(make,plasma,enemy,tint,reduce,scale=1){
 const geo=new T.IcosahedronGeometry(1,1)
 const shell=make(geo,plasma(enemy,.1))
 const edges=make(geo.clone(),plasma(enemy,.28))
 edges.material.wireframe=true
 const pos=geo.attributes.position
 const original=pos.clone(),v=new T.Vector3(),rotation=new T.Quaternion()
 const faces=[]
 for(let i=0;i<pos.count;i+=3){
  const centre=new T.Vector3()
  for(let j=0;j<3;j++)centre.add(v.fromBufferAttribute(pos,i+j))
  centre.divideScalar(3)
  faces.push({i,centre,axis:new T.Vector3(Math.sin(i),Math.cos(i*3),.56).normalize()})
 }
 const base=new T.Color(enemy),hot=new T.Color(tint).lerp(new T.Color(0xffffff),.52)
 for(const m of [shell,edges]){m.frustumCulled=false;m.material.forceSinglePass=true}
 return t=>{
  const grow=smooth(t,.29,.4),fade=1-smooth(t,.558,reduce?.6:.735)
  const hit=smooth(t,.473,.516)-smooth(t,.516,.582)
  const size=(.68+.32*grow)*scale
  for(const m of [shell,edges]){
   m.visible=grow*fade>0
   m.material.color.copy(base).lerp(hot,hit*.74)
   m.material.opacity=grow*fade*(m===shell?.056+.075*hit:.28+.24*hit)
  }
  if(!shell.visible)return
  for(const {i,centre:c,axis} of faces){
   const delay=.516+.026*(c.x+1)
   const u=reduce?0:smooth(t,delay,delay+.178)
   const spread=u*(.61+.19*Math.sin(i*13))
   rotation.setFromAxisAngle(axis,u*(2.8+Math.sin(i)))
   for(let j=0;j<3;j++){
    v.fromBufferAttribute(original,i+j).sub(c).applyQuaternion(rotation).multiplyScalar(1-.94*u).addScaledVector(c,1+spread)
    const dent=reduce?0:hit*.16*Math.max(0,-v.x)**3
    pos.setXYZ(i+j,.86-.09*grow+v.x*.696*size+dent+.48*u,
     Math.max(.03,.03+.76*scale+v.y*.89*size+.33*u-.55*u*u),-.05*grow+v.z*.74*size)
   }
  }
  pos.needsUpdate=true
  const wire=edges.geometry.attributes.position
  wire.array.set(pos.array);wire.needsUpdate=true
 }
}
