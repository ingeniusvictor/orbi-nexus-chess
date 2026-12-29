import * as T from 'three'
import {groundFeet} from './breakthrough.js'
const ease=T.MathUtils.smoothstep
// Hold the reaction longer, without stretching the portraits or victory.
export function fallClock(u){
 const ms=9600*u
 return (ms-600*ease(ms,6820,8410))/9000
}
export function knockdown(group,actor,role){
 const support=groundFeet(actor,group,true)
 const heavy='kr'.includes(role),swift='bn'.includes(role)
 const landing=heavy?.656:swift?.625:.64
 const joints=actor.getObjectByProperty('isSkinnedMesh',true).skeleton.bones
 const cameraPoint=new T.Vector3(),target=new T.Vector3(),q=new T.Quaternion()
 return (t,cam)=>{
  const elapsed=t-landing
  const frame={fade:.56+.215*ease(t,landing+.019,.757),elapsed}
  if(t<.52||t>.79)return frame
  const turn=ease(t,.535,landing)
  const curl=ease(t,.536,landing-.01)-ease(t,landing,landing+.053)
  const lift=T.MathUtils.clamp((t-.527)/(landing-.527),0,1)
  const bounce=T.MathUtils.clamp(elapsed/.026,0,1)
  const shock=4*bounce*(1-bounce)
  const brace=ease(t,landing-.018,landing)-ease(t,landing,landing+.035)
  // Heavy guardians drop onto a knee. Light ones roll onto the shoulder.
  actor.rotation.z=T.MathUtils.lerp(actor.rotation.z,heavy?-.04:-1.45,turn)+.11*shock
  actor.rotation.y+=(swift?.77:heavy?-.22:.25)*turn
  actor.rotation.x+=(swift?.41:heavy?.23:.12)*turn
  actor.position.x=T.MathUtils.lerp(actor.position.x,heavy?1.04:.53,turn)+.11*shock
  actor.position.z+=swift?.32*turn:0
  joints[1].rotation.x+=(heavy?.39:-.36)*turn+.19*brace
  joints[2].rotation.x+=.24*brace-.21*shock
  joints[7].rotation.z+=.49*curl
  joints[3].rotation.x-=.52*brace
  joints[5].rotation.x-=.34*curl
  joints[6].rotation.x+=.61*curl
  joints[9].rotation.x-=heavy?.63*turn:.31*curl
  joints[10].rotation.x+=heavy?1.14*turn:.79*curl
  support(ease(t,.52,.552))
  actor.position.y+=(swift?.014:0)*turn+(heavy?0:swift?.24:.14)*4*lift*(1-lift)+(heavy?.018:.056)*shock
  const mix=ease(t,.526,.61)-ease(t,.706,.79)
  cameraPoint.set(.22,1.19-.22*turn,5.94*Math.max(1,1.42/cam.aspect))
  cam.position.lerp(group.localToWorld(cameraPoint),mix)
  q.copy(cam.quaternion)
  cam.lookAt(group.localToWorld(target.set(.43,.77-.15*turn,0)))
  cam.quaternion.slerp(q,1-mix)
  return frame
 }
}
