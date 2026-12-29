import * as T from 'three'
import {elements} from './element.js'
const ease=T.MathUtils.smoothstep
const v=(...p)=>new T.Vector3(...p)
// Glowing filaments wind around the striking limb. All curves are evaluated
// from the current pose so pause, camera orbit and slow motion remain exact.
export function kinetic(group){
 const [,gold,ember]=elements.wn,[,violet,indigo]=elements.bp
 const add=(geo,color)=>{
  const o=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}))
  o.owned=true;o.material.forceSinglePass=true;group.add(o);return o
 }
 const N=28
 const ribbons=[gold,ember,0xfff1b4].map(color=>{
  const g=new T.BufferGeometry(),indices=[]
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(6*(N+1)),3).setUsage(T.DynamicDrawUsage))
  for(let i=0;i<N*2;i+=2)indices.push(i,i+1,i+2,i+2,i+1,i+3)
  g.setIndex(indices)
  const m=add(g,color);m.frustumCulled=false;return m
 })
 const vortex=[violet,indigo,0xffb9ff].map(c=>add(new T.TorusGeometry(1,.044,5,44,4.9),c))
 const spikes=Array.from({length:7},(_,i)=>add(new T.OctahedronGeometry(1),i%2?indigo:violet))
 const shock=[gold,0xfff8bc].map(c=>add(new T.RingGeometry(.95,1,64),c))
 const all=[...ribbons,...vortex,...spikes,...shock]
 const axis=v(),up=v(),cross=v(),pt=v(),normal=v()
 return (s,contact,bones)=>{
  for(const o of all)o.visible=false
  if(s===undefined)return
  const pulse=(a,b,c,d)=>ease(s,a,b)-ease(s,c,d)
  const punch=pulse(.21,.7,.91,1.19),kick=pulse(2.56,3.39,3.86,4.27)
  const charge=punch+kick
  if(charge>0){
   const anchor=group.worldToLocal(bones[kick?5:3].getWorldPosition(v()))
   const end=group.worldToLocal(bones[kick?11:13].getWorldPosition(v()))
   axis.subVectors(end,anchor).normalize()
   up.set(0,0,1)
   if(Math.abs(axis.z)>.94)up.set(0,1,0)
   cross.crossVectors(axis,up).normalize();up.crossVectors(cross,axis).normalize()
   ribbons.forEach((m,j)=>{
    m.visible=true;m.material.opacity=charge*.92
    const pos=m.geometry.attributes.position
    for(let i=0;i<=N;i++){
     const u=i/N,angle=u*6.8+j*2.094-s*12
     normal.copy(up).multiplyScalar(Math.cos(angle)).addScaledVector(cross,Math.sin(angle))
     pt.lerpVectors(anchor,end,u).addScaledVector(normal,(kick?.195:.134)*(.8+.22*Math.sin(u*Math.PI))*charge)
     const width=(.012+.018*kick)*Math.sin(Math.PI*u)
     pos.setXYZ(2*i,pt.x,pt.y,pt.z)
     pt.addScaledVector(normal,width)
     pos.setXYZ(2*i+1,pt.x,pt.y,pt.z)
    }
    pos.needsUpdate=true
   })
  }
  const absorb=pulse(.78,.96,1.83,2.13)
  const launch=ease(s,1.69,2.15)
  if(absorb>0){
   vortex.forEach((m,j)=>{
    m.visible=true;m.position.copy(contact);m.position.z+=.025*j
    m.rotation.set(.31*j,-.81+.19*j,3*j-7*s)
    m.scale.setScalar((.42-.085*j)*(1-.54*ease(s,1,1.69))+.35*launch)
    m.material.opacity=absorb
   })
   spikes.forEach((m,i)=>{
    const angle=i*2*Math.PI/7+s*2
    const radius=.13+.42*launch
    m.visible=true
    m.position.copy(contact).add(v(-.54*launch,.95*radius*Math.sin(angle),radius*Math.cos(angle)))
    m.scale.set(.028+.21*launch,.028,.032)
    m.rotation.set(angle,.45*Math.cos(angle),-.55*Math.sin(angle))
    m.material.opacity=absorb
   })
  }
  shock.forEach((m,i)=>{
   const t=(s-3.68-.064*i)/.57
   if(t<=0||t>=1)return
   m.visible=true;m.position.copy(contact)
   m.rotation.y=-.93+i*.32
   m.scale.setScalar(.09+1.14*(1-(1-t)**2))
   m.material.opacity=(1-t)**2
  })
 }
}
