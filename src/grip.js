import * as T from 'three'
import {elements} from './element.js'
const ease=T.MathUtils.smoothstep
export const holds={k:'Presa de raíces',r:'Prensa de plasma',q:'Órbita cautiva'}
export function grip(group,left,right,id,defender){
 const role=id[1]
 if(!holds[role])return null
 const [,tone,rim]=elements[id]
 const heavy='kr'.includes(defender)
 const source=left.getObjectByProperty('isSkinnedMesh',true).skeleton.bones
 const victim=right.getObjectByProperty('isSkinnedMesh',true).skeleton.bones
 const count=72
 const links=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending
 }),count)
 links.owned=true;links.visible=false;links.frustumCulled=false;group.add(links)
 const color=new T.Color(),o=new T.Object3D(),up=new T.Vector3(0,1,0)
 const from=new T.Vector3(),to=new T.Vector3(),point=new T.Vector3(),last=new T.Vector3(),delta=new T.Vector3()
 for(let i=0;i<count;i++)links.setColorAt(i,color.set(i%3?tone:rim))
 return t=>{
  const catchUp=ease(t,.36,.425),release=ease(t,.516,.556)
  const tension=catchUp-release
  links.visible=tension>0
  if(!links.visible)return 0
  const pull=ease(t,.425,.484)-ease(t,.484,.543)
  const twist=role==='q'?1:role==='r'?.22:.48
  const lift=role==='r'?.16:role==='q'?.44:.29
  const weight=heavy?.64:1
  right.position.y+=lift*pull*weight
  right.position.x-=.21*pull*weight
  right.position.z+=twist*.29*pull
  right.rotation.y+=twist*pull
  right.rotation.z-=.21*pull
  victim[1].rotation.x-=.25*pull
  victim[2].rotation.x+=.19*pull
  victim[5].rotation.x-=.4*pull;victim[6].rotation.x+=.69*pull
  victim[9].rotation.x+=.28*pull;victim[10].rotation.x+=.33*pull
  source[1].rotation.x-=.23*pull
  source[7].rotation.x-=.74*tension
  source[8].rotation.x-=.54*pull
  group.worldToLocal(victim[1].getWorldPosition(to))
  to.y+=.09
  links.material.opacity=.9*tension
  for(let strand=0;strand<3;strand++){
   group.worldToLocal(source[strand===1?4:8].getWorldPosition(from))
   if(role==='k')from.set(right.position.x+.44*Math.sin(strand*2.094),.04,.44*Math.cos(strand*2.094))
   last.copy(from)
   for(let j=1;j<=24;j++){
    const u=j/24*catchUp
    const a=strand*2.094+u*6.28+(role==='q'?t*44:pull)
    const radius=ease(u,0,.6)*(.39-.16*tension)
    point.lerpVectors(from,to,Math.min(u*1.55,1))
    point.x+=radius*Math.cos(a)
    point.z+=radius*Math.sin(a)
    point.y+=radius*(u-.6)*2
    delta.subVectors(point,last)
    o.position.lerpVectors(point,last,.5)
    o.scale.set(.027,delta.length()*.74,.027)
    o.quaternion.setFromUnitVectors(up,delta.normalize())
    o.updateMatrix();links.setMatrixAt(strand*24+j-1,o.matrix)
    last.copy(point)
   }
  }
  links.instanceMatrix.needsUpdate=true
  return tension
 }
}
