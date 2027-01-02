import {kinetic} from './kinetic.js'
import * as T from 'three'
import {timeline} from './director.js'
import {sequence} from './sequence.js'
import {fx} from './fx.js'
const vec=(...args)=>new T.Vector3(...args)
const ease=T.MathUtils.smoothstep
export const duration=9700
// Preserve the transformation and individual portraits. The exchange has its own
// clock, including two short holds at contact. No frame-to-frame integration.
export function pilotTime(u){
 const ms=u*duration
 if(ms<2776)return sequence(ms/9000,true)
 if(ms>=8376)return {t:.76+.24*(ms-8376)/(duration-8376)}
 const s=(ms-2776)/1000
 return {s,t:timeline(.24)+(.76-timeline(.24))*s/5.6}
}
export function beats(s){
 const pulse=(a,b,c,d)=>ease(s,a,b)-ease(s,c,d)
 const air=T.MathUtils.clamp((s-3.04)/1.32,0,1)
 return {
  blend:pulse(0,.23,5.18,5.6),
  feint:pulse(.06,.42,.42,.7),guard:pulse(.32,.79,1.18,1.58),
  punch:pulse(.56,.854,.956,1.31),block:pulse(.855,1.01,1.04,1.43),
  ram:pulse(1.26,1.83,1.94,2.59),stun:pulse(1.8,2.06,2.15,2.72),
  load:pulse(2.42,2.967,2.967,3.23),leap:4*air*(1-air),
  chamber:pulse(3.04,3.39,3.41,3.68),
  kick:pulse(3.385,3.648,3.85,4.21),smash:ease(s,3.78,4.37),
  land:pulse(4.24,4.46,4.52,5.11),recover:pulse(4.44,4.77,4.92,5.48),
  flight:pulse(3.04,3.7,4.35,5.58),
  fade:ease(s,4.64,5.29)
 }
}
// Aim a two-link limb in its parent's bind space, preserving segment lengths.
// Clamp unreachable targets and choose the bend plane using an elbow/knee pole.
export function aimChain(root,mid,tip,worldTarget,pole,weight){
 if(weight<=0)return
 const out=root.parent.worldToLocal(worldTarget.clone()).sub(root.position)
 const a=mid.position.length(),b=tip.position.length()
 const d=T.MathUtils.clamp(out.length(),Math.abs(a-b)+.0001,a+b-.0001)
 const axis=out.normalize(),bend=pole.clone().addScaledVector(axis,-pole.dot(axis)).normalize()
 const x=(a*a-b*b+d*d)/(2*d)
 const joint=axis.clone().multiplyScalar(x).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-x*x)))
 const q1=new T.Quaternion().setFromUnitVectors(mid.position.clone().normalize(),joint.clone().normalize())
 const lower=axis.multiplyScalar(d).sub(joint).applyQuaternion(q1.clone().invert())
 const q2=new T.Quaternion().setFromUnitVectors(tip.position.clone().normalize(),lower.normalize())
 root.quaternion.slerp(q1,weight)
 mid.quaternion.slerp(q2,weight)
}
const skeleton=o=>o.getObjectByProperty('isSkinnedMesh',true)?.skeleton
// Track a small set of bind-pose sole vertices instead of evaluating the
// entire skinned model on each frame. An airborne actor keeps its authored arc.
export function groundFeet(actor,group,body=false){
 const skin=actor.getObjectByProperty('isSkinnedMesh',true)
 const positions=skin.geometry.attributes.position,indices=[]
 for(let i=0;i<positions.count;i++)if(body||positions.getY(i)<.028)indices.push(i)
 const sample=vec()
 return strength=>{
  if(!strength||!indices.length)return
  actor.updateWorldMatrix(true,true)
  skin.bindMatrixInverse.copy(skin.matrixWorld).invert()
  const matrix=new T.Matrix4().copy(group.matrixWorld).invert().multiply(skin.matrixWorld)
  let y=Infinity
  for(let j=0;j<indices.length;j+=Math.ceil(indices.length/(body?1800:72))){
   skin.getVertexPosition(indices[j],sample).applyMatrix4(matrix)
   y=Math.min(y,sample.y)
  }
  actor.position.y+=strength*(body?.044-y:T.MathUtils.clamp(.032-y,-.16,.16))
 }
}
export function breakthrough(group,l,r){
 const left=skeleton(l),right=skeleton(r)
 if(!left||!right||left.bones.length!==15||right.bones.length!==15)return null
 const A=left.bones,B=right.bones
 const groundA=groundFeet(l,group),groundB=groundFeet(r,group),support=groundFeet(r,group,true)
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffdc83}),22)
 sparks.owned=true;sparks.frustumCulled=false;sparks.visible=false;group.add(sparks)
 const tr=new T.Object3D()
 const energy=kinetic(group)
 let sound=0
 return (s,cam)=>{
  sparks.visible=false
  for(const b of [...A.slice(11),...B.slice(11)])b.rotation.set(0,0,0)
  if(s===undefined){energy();return}
  const p=beats(s),w=p.blend
  const {feint,guard,punch,block,ram,stun,load,leap,chamber,kick,smash,land,flight,recover}=p
  // Heel leaves the floor after contact. The back plate hits first,
  // then the head and shield settle with different delays.
  const fall=ease(s,3.91,4.4)
  const air=T.MathUtils.clamp((s-3.78)/.62,0,1)
  const rebound=T.MathUtils.clamp((s-4.4)/.177,0,1)
  const bounce=4*rebound*(1-rebound)
  const tuck=ease(s,3.84,4.17)-ease(s,4.38,4.72)
  const brace=ease(s,4.23,4.4)-ease(s,4.4,4.62)
  const settle=ease(s,4.4,4.73)
  l.position.lerp(vec(-1.17-.15*feint+1.16*punch-.12*stun+.85*flight-.095*recover,.03+.51*leap-.145*kick,.06-.11*punch+.16*leap),w)
  r.position.lerp(vec(.77-.12*guard+.17*block-1.32*ram-.14*kick+.13*smash-.12*fall+.12*settle,.03+.47*ram,.05-.11*smash),w)
  l.rotation.set(0,T.MathUtils.lerp(l.rotation.y,1.26+.24*punch+.29*flight-.36*load,w),-.15*leap+.07*stun,'ZXY')
  r.rotation.set(0,T.MathUtils.lerp(r.rotation.y,-1.59-.25*guard-.47*ram+.41*smash,w),.14*ram-.46*smash-.99*fall+.11*bounce,'ZXY')
  const stance=(bones,i,x,y=0,z=0)=>{
   const q=new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
   bones[i].quaternion.slerp(q,w)
  }
  stance(A,1,.09-.18*feint+.47*punch-.39*stun+.38*load-.35*kick+.42*land,-.5*feint+.53*punch+.3*stun-.42*load+.5*chamber,-.22*kick+.11*land)
  stance(A,2,-.11-.17*punch+.17*stun-.14*load+.21*kick-.24*land,.21*feint-.24*punch-.2*chamber)
  stance(A,3,-.69+.42*feint+.51*load-.53*chamber+.42*kick,-.2,-.22-.48*kick)
  stance(A,4,-1.01+.58*kick)
  stance(A,7,-.53-.61*feint-.51*stun+.78*punch-.61*kick,.12,.29+.35*leap)
  stance(A,8,-.88+.62*punch+.47*leap)
  const crouch=.37*punch+.32*load+.35*land+.11*feint
  stance(A,5,-crouch-1.31*chamber-.68*kick)
  stance(A,6,1.92*crouch+1.78*chamber+.25*kick)
  stance(A,9,-crouch+.32*leap-.32*punch)
  stance(A,10,1.88*crouch+.99*leap+.29*punch)
  stance(A,11,-.92*crouch-.22*chamber-.88*kick)
  stance(A,12,-.88*crouch-.46*leap)
  stance(A,13,.14*feint-.08*punch)
  stance(B,1,.08+.16*guard-.31*block+.21*ram-.28*smash+.27*fall+.17*brace,-.18*guard-.12*ram+.19*smash)
  stance(B,2,-.11*guard-.2*block+.18*ram-.24*smash+.35*fall+.16*brace-.12*settle,-.13*guard)
  stance(B,3,-.48+.56*ram-.52*smash+.68*settle,0,-.2-.6*smash)
  stance(B,4,-.56+.22*ram)
  stance(B,7,-.15-.86*guard+.29*block-.45*kick-.68*ram+.63*smash-.54*brace+.29*settle,0,.13+.33*smash)
  stance(B,8,-.15)
  for(const [i,k] of [[5,-1],[9,1]]){
   const bend=.18*guard+.23*block+.13*ram+(.39+.14*k)*tuck+.12*settle
   stance(B,i,-bend+k*(.45*ram-.28*smash))
   stance(B,i+1,1.8*bend+.3*smash)
   stance(B,i===5?11:12,-.8*bend)
  }
  // Shift the support leg for the lunge, shield rush and recovery step.
  const step=(a,b,c)=>ease(s,a,b)-ease(s,b,c)
  const lead=step(.45,.71,.93)+step(4.59,4.88,5.25)
  const trailStep=step(1.016,1.23,1.49)+step(2.04,2.26,2.51)
  const rush=step(1.28,1.59,1.85),retreat=step(2,2.32,2.65)
  A[9].rotation.x-=.39*lead;A[10].rotation.x+=.58*lead
  A[5].rotation.x-=.38*trailStep;A[6].rotation.x+=.67*trailStep
  B[9].rotation.x-=.48*rush;B[10].rotation.x+=.77*rush
  B[5].rotation.x-=.33*retreat;B[6].rotation.x+=.62*retreat
  groundA(w*(1-ease(leap,0,.15)))
  groundB(w*(1-ease(ram,0,.4))*(1-ease(smash,0,.16)))
  if(s>3.78){
   support(w*ease(s,3.78,3.92))
   r.position.y+=.224*4*air*(1-air)+.048*bounce
  }
  // The contact point is fixed to the actual shield shoulder, not the camera.
  const contact=B[7].localToWorld(vec(.036,-.078+.23*punch,.259+.12*punch))
  aimChain(A[3],A[4],A[13],contact,vec(-.5,-1,0),punch)
  aimChain(A[5],A[6],A[11],contact,vec(-.35,1,.2),kick)
  const local=group.worldToLocal(contact.clone())
  const times=[.855,1.84,3.68,4.4]
  while(sound<times.length&&s>=times[sound]){
   fx(sound===0?'step':'impact',sound===1?-.28:.25);sound++
  }
  const event=s<1.84?0:s<3.68?1:2
  const age=(s-times[event])/(event===2?.55:.29)
  if(age>=0&&age<1){
   sparks.visible=true
   sparks.material.color.set(event===1?0xc586ff:0xffcf63)
   for(let i=0;i<sparks.count;i++){
    const a=i*2.4,d=age*(.32+(i%7)*.093)
    tr.position.copy(local).add(vec(d*Math.cos(a),d*Math.sin(a)-.31*age*age,.09+d*.29))
    tr.rotation.z=a;tr.scale.set(.083,.012,.012).multiplyScalar(1-age)
    tr.updateMatrix();sparks.setMatrixAt(i,tr.matrix)
   }
   sparks.instanceMatrix.needsUpdate=true
  }
  energy(s,local,A)
  const push=ease(s,.26,.79)-ease(s,1.04,1.64)
  const wide=4.42+.58*leap+1.13*smash-.28*push
  const pos=vec(-.44+.63*Math.sin(2*s),1.19+.24*stun-.35*leap,wide*Math.max(1,1.29/cam.aspect))
  cam.position.lerp(group.localToWorld(pos),w)
  const aim=group.localToWorld(vec(-.09-.2*ram+.51*smash,.85+.35*leap-.18*fall,0))
  const q=cam.quaternion.clone();cam.lookAt(aim);cam.quaternion.slerp(q,1-w)
  return local
 }
}
