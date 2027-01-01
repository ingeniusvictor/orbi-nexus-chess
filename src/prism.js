import {transfer} from './footwork.js'
import * as T from 'three'
import {fx} from './fx.js'
const V=(...p)=>new T.Vector3(...p)
const ease=T.MathUtils.smoothstep
const up=V(0,1,0)
export const arrivals=[1.29,1.48,1.67]
export function refraction(group,actors,rigs,feet,make,colors,side,reverse,roles){
 const [l,r]=actors,[a,b]=rigs
 const dir=reverse?-side:side
 const all=[]
 function luminous(geo,color){
  const m=make(geo)
  m.material.color.set(color);m.material.blending=T.AdditiveBlending
  all.push(m);return m
 }
 const nodes=arrivals.map((_,i)=>{
  const color=(side>0?[0x49faff,0xffd765,0xb4ffef]:[0x8f6aff,0xff68e8,0x675cff])[i]
  return {crystal:luminous(new T.OctahedronGeometry(1),color),
   feed:luminous(new T.CylinderGeometry(1,1,1,6),color),
   beam:luminous(new T.CylinderGeometry(1,1,1,6),color),
   spark:luminous(new T.RingGeometry(.9,1,24),color)}
 })
 const miss=luminous(new T.OctahedronGeometry(1),colors[1])
 const delta=V()
 function ray(m,start,end,width){
  delta.subVectors(end,start)
  m.visible=width>0&&delta.lengthSq()>.00001
  if(!m.visible)return
  m.position.lerpVectors(start,end,.5);m.scale.set(width,delta.length(),width)
  m.quaternion.setFromUnitVectors(up,delta.normalize())
 }
 const local=(bone,offset)=>group.worldToLocal(bone.localToWorld(offset))
 let next=0
 return (s,cam)=>{
  for(const m of all)m.visible=false
  if(s===undefined)return
  const pulse=(x,y,z,w)=>ease(s,x,y)-ease(s,z,w)
  const mix=pulse(0,.38,1.9,2.3),slip=pulse(.36,.67,1.01,1.81)
  const thrust=pulse(.23,.68,.76,1.04),cast=pulse(.79,1.22,1.68,2.15)
  const arc=pulse(.34,.54,.61,.88)
  l.position.x-=.35*slip;l.position.z+=dir*1.01*slip
  l.rotation.y+=dir*.71*slip+.29*cast
  l.rotation.z+=.18*arc-.14*cast
  a[1].rotation.y-=dir*.41*slip
  a[2].rotation.y-=.22*cast
  a[3].rotation.x-=.93*cast;a[7].rotation.x-=.73*cast
  a[3].rotation.z-=.53*cast;a[7].rotation.z+=.43*cast
  a[5].rotation.x-=.48*arc;a[6].rotation.x+=.81*arc
  r.position.x-=.4*thrust;r.rotation.z+=.14*thrust
  b[1].rotation.y-=.48*thrust;b[3].rotation.x-=.93*thrust
  b[2].rotation.y+=dir*.47*slip
  transfer(a,"b",.54*arc,.68*cast,.49*slip)
  transfer(b,roles[1],thrust,pulse(1.28,1.52,1.66,2.04),.75*cast)
  let gap=Infinity
  const hand=local(b[4],V(0,-.12,.07))
  miss.visible=thrust>0
  miss.position.lerpVectors(hand,V(-1.65,.87,0),ease(s,.48,.82))
  miss.scale.set(.35,.075,.075).multiplyScalar(thrust)
  for(let i=0;i<3;i++){
   const t=arrivals[i]
   const stagger=pulse(t,t+.068,t+.078,t+.23)
   b[1].rotation.z+=(i-1)*.32*dir*stagger
   b[1].rotation.x-=.21*stagger;b[2].rotation.x-=.12*stagger
   r.position.x+=.11*stagger
  }
  feet[0](mix);feet[1](mix);l.position.y+=.23*arc+.14*cast
  const source=local(a[4],V(0,-.11,.06))
  for(let i=0;i<3;i++){
   const {crystal,feed,beam,spark}=nodes[i],t=arrivals[i]
   const power=pulse(.46+.12*i,.87+.11*i,t+.09,t+.36)
   const p=crystal.position
   p.set([-.32,.24,1.55][i],[1.62,2.02,1.14][i],dir*[.83,-.44,.64][i])
   p.y+=.075*Math.sin(s*6+i)
   crystal.visible=power>0;crystal.scale.set(.096,.203,.096).multiplyScalar(power)
   crystal.rotation.set(.24,s*4,i-.75)
   ray(feed,source,p,.009*power)
   const target=local(b[[7,1,3][i]],V(0,.022,.024))
   const head=p.clone().lerp(target,ease(s,t-.18,t))
   const tail=p.clone().lerp(target,ease(s,t+.035,t+.16))
   ray(beam,tail,head,.033*power)
   if(s<=t+.035)gap=Math.min(gap,head.distanceTo(target))
   const age=(s-t)/.22
   spark.visible=age>=0&&age<1
   spark.position.copy(target);spark.scale.setScalar(.06+.32*Math.max(0,age))
   spark.material.opacity=1-age
  }
  while(next<3&&s>=arrivals[next]){fx(next===2?'impact':'step',(next-1)*.4);next++}
  const q=cam.quaternion.clone()
  cam.position.lerp(group.localToWorld(V(dir*(.64-1.23*cast),1.5+.45*slip,5.68*Math.max(1,1.4/cam.aspect))),mix)
  cam.lookAt(group.localToWorld(V(.09,1,.02)));cam.quaternion.slerp(q,1-mix)
  const evade=s<1.075
  if(evade||!Number.isFinite(gap))gap=miss.position.distanceTo(local(a[1],V()))
  return {evade,index:Number(evade),gap,title:evade?'Paso diagonal':side>0?'Refracción solar':'Prisma de sombra'}
 }
}
