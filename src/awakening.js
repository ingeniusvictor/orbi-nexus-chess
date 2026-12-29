import * as T from 'three'

// The two totems split into columns of light and the winner rematerializes.
export function awakening(group,totems,side,energy,kind){
 const mats=[]
 const make=(geometry,color,alpha=1)=>{
  const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
  const m=new T.Mesh(geometry,mat);m.owned=true;group.add(m);return m
 }
 const gates=totems.map((obj,i)=>{
  group.add(obj);obj.rotation.y=i?-1.25:1.25
  const col=(side==='w')!==Boolean(i)?0x48ffff:0xcb73ff
  return [make(new T.CylinderGeometry(.48,.36,1,32,1,true),col),make(new T.TorusGeometry(.44,.018,6,48),col)]
 })
 const beam=make(new T.CylinderGeometry(.04,.09,1,10),energy)
 const arc=make(new T.TorusGeometry(.72,.043,6,50,Math.PI*1.25),energy)
 const up=new T.Vector3(0,1,0)
 const ramp=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
 return (t,left,right)=>{
  const rise=ramp(t,.12,.27),back=ramp(t,.89,.975)
  for(let i=0;i<2;i++){
   const h=(i?right:left).userData.height
   const [pillar,ring]=gates[i],x=i?.86:-.94+.94*back
   const v=Math.sin(Math.PI*rise)+(i?0:Math.sin(Math.PI*back))
   const obj=totems[i]
   obj.position.set(x,.05,0)
   obj.scale.setScalar((1-rise+(i?0:back))*.98)
   pillar.position.set(x,.05+h*.5,0);pillar.scale.y=h+.06;pillar.material.opacity=.34*v
   ring.rotation.x=Math.PI/2;ring.position.set(x,.06+h*rise*(1-back),0)
   ring.material.opacity=v
  }
  left.scale.setScalar(rise*(1-back));right.scale.multiplyScalar(rise)
  const v=ramp(t,.38,.51)-ramp(t,.53,.63)
  const a=new T.Vector3(left.position.x+.12,left.position.y+.57*left.userData.height,.1),b=new T.Vector3(.76,right.position.y+.54*right.userData.height,0),d=b.clone().sub(a)
  beam.visible='bqkr'.includes(kind)&&v>0
  beam.quaternion.setFromUnitVectors(up,d.clone().normalize());beam.position.lerpVectors(a,b,v/2);beam.scale.set(v,d.length()*v,v)
  arc.visible=!beam.visible&&v>0;arc.material.opacity=.84*v
  arc.position.set(left.position.x+.3,left.userData.height*.6,.1);arc.rotation.set(.43,0,3.9-6*v)
 }
}
