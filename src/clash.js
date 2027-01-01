import {transfer} from './footwork.js'
import {bastion} from './bastion.js'
import {refraction} from './prism.js'
import {flyBy} from './vault.js'
import {undercut,footSweep,lowStance} from './undercut.js'
import * as T from 'three'
import {aimChain,groundFeet} from './breakthrough.js'
import {fallClock} from './fall.js'
import {sequence} from './sequence.js'
import {fx} from './fx.js'
const ease=T.MathUtils.smoothstep
const V=(...p)=>new T.Vector3(...p)
export const clashDuration=11900
export function clashTime(u){
 const ms=u*clashDuration,local=ms-4896
 const frame=sequence(fallClock((ms-T.MathUtils.clamp(local,0,2300))/9600),true)
 if(local>=0&&local<=2300)frame.clash=local/1000
 return frame
}
export function clash(group,left,right,colors,reverse,roles=[],side=1){
 const aerial=roles[0]==='n'&&!!roles[1]
 if(aerial){side*=reverse?-1:1;reverse=true}
 const low=undercut(...roles)
 reverse=low?!reverse:!!reverse
 const actors=[left,right]
 const rigs=actors.map(o=>o.getObjectByProperty('isSkinnedMesh',true).skeleton.bones)
 const feet=actors.map(o=>groundFeet(o,group))
 function make(geometry){
  const o=new T.Mesh(geometry,new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}))
  o.owned=true;o.visible=false;group.add(o);return o
 }
 if(roles[0]==="b")return refraction(group,actors,rigs,feet,make,colors,side,reverse,roles)
 const tower=roles[0]==='r'&&roles[1]?bastion(make,colors[0],roles[1],reverse):null
 if(tower)reverse=true
 const shield=make(new T.RingGeometry(.205,.226,8))
 const core=make(new T.OctahedronGeometry(.088))
 const shock=make(new T.RingGeometry(.94,1,40))
 const impacts=[.71,1.48]
 let sounds=0
 return (s,cam)=>{
  shield.visible=core.visible=shock.visible=false
  if(s===undefined){tower?.draw();return}
  const beat=(a,b,c,d)=>ease(s,a,b)-ease(s,c,d)
  const mix=beat(0,.38,1.79,2.3)
  const feint=beat(.06,.29,.29,.51)
  const change=ease(s,.91,1.18)
  const index=Number((s>1.075)!==reverse)
  const evade=(aerial||low)&&index===1
  const move=low?footSweep(s,!reverse):null
  const strike=beat(.44,.71,.78,1.06)+beat(1.1,1.48,1.57,1.94)
  const recoil=beat(.71,.82,.83,1.1)+beat(1.48,1.61,1.65,2.08)
  const guard=beat(.32,.63,.84,1.05)+beat(1.11,1.38,1.69,1.97)
  const first=reverse?1:0
  for(let i=0;i<2;i++){
   const actor=actors[i],bones=rigs[i],dir=i?-1:1
   const weight=i===first?1-change:change
   const hit=weight*strike,block=low||aerial?0:(1-weight)*guard,stun=low||aerial?0:(1-weight)*recoil
   const load=(i===first?feint:beat(.85,1.14,1.14,1.36))
   const step=beat(.02,.21,.21,.42)+beat(1.78,2.02,2.02,2.3)
   actor.position.x=T.MathUtils.lerp(actor.position.x,-dir*(.62-.176*hit+.15*stun+.085*load),mix)
   actor.position.z+=dir*.083*mix
   actor.rotation.y+=dir*(.3*mix+.48*hit-.43*load-.32*block)
   actor.rotation.z+=dir*(.13*load-.145*hit+.16*stun)
   bones[1].rotation.y+=.51*hit-.38*load-.32*block
   bones[1].rotation.x+=.21*hit-.28*stun+.09*block
   bones[2].rotation.y-=.38*hit-.28*load
   bones[2].rotation.x+=.18*stun-.14*hit
   bones[7].rotation.x-=.87*block
   bones[8].rotation.x-=.48*block
   bones[3].rotation.x+=.5*load
   bones[5].rotation.x-=.39*step+.25*hit
   bones[6].rotation.x+=.63*step+.39*hit
   bones[9].rotation.x-=.35*stun
   bones[10].rotation.x+=.67*stun
   // Each fighter initiates from a different stance, then returns to guard.
   const drive=hit*(1-stun)
   let lift=0
   switch(roles[i]){
    case 'n':
     lift=aerial?0:.29*drive
     bones[5].rotation.x-=.82*drive;bones[6].rotation.x+=1.04*drive
     bones[10].rotation.x+=.71*drive;actor.rotation.y+=dir*.35*drive
     break
    case 'p':
     bones[7].rotation.x-=.69*drive;actor.rotation.z-=dir*.14*drive
     actor.position.x+=dir*.073*drive
     break
    case 'b':
     actor.position.z-=.36*drive;actor.rotation.y-=dir*.62*drive
     bones[1].rotation.z+=.32*drive
     break
    case 'q':
     // Keep the free arm active during the spin and parry.
     bones[7].rotation.z+=.51*drive+.32*load
     bones[8].rotation.x-=.42*drive+.28*load
     bones[3].rotation.z-=.33*block
     bones[4].rotation.x-=.58*block
     lift=.19*drive;actor.position.z+=.34*drive
     actor.rotation.y+=dir*.79*drive
     break
    case 'r':
     bones[7].rotation.x-=.91*drive;bones[8].rotation.x-=.34*drive
     bones[1].rotation.x+=.23*drive
     break
    case 'k':
     bones[1].rotation.y-=.44*drive
     actor.rotation.z+=dir*.09*drive
     actor.position.x-=dir*.085*stun
     break
   }
   if(low)lowStance(i,actor,bones,move)
   if(tower)lift+=tower.pose(s,i,actor,bones)
   // Transfer weight onto the lead leg. Let the opposite arm trail the
   // hip and roll the sole under the ankle as the knee extends.
   const shift=beat(.17,.405,.51,.8)-beat(1.57,1.83,1.91,2.23)
   // Release the frozen approach pose before taking the next step.
   if(roles[i]==="q"){
    for(const j of [5,6,9,10,11,12])bones[j].rotation.x*=1-.86*mix
   }
   const stride=dir*shift*(roles[i]==="q"?.45:1)
   bones[5].rotation.x-=.31*stride
   bones[9].rotation.x+=.31*stride
   bones[6].rotation.x+=.36*Math.max(0,stride)
   bones[10].rotation.x+=.36*Math.max(0,-stride)
   bones[4].rotation.x-=.43*load
   bones[8].rotation.x+=.25*stride
   bones[11].rotation.x-=.23*stride
   bones[12].rotation.x+=.23*stride
   // The main duel clock pauses during the close-up. Use local
   // seconds to keep weight moving through the feint and response.
   const follow=beat(.33,.6,.62,.9)+beat(1.39,1.63,1.66,1.96)
   const plant=beat(.08,.29,.31,.54)+beat(.84,1.17,1.2,1.46)+beat(1.77,2,2,2.29)
   const amount=aerial&&i===0?.26:.82
   transfer(bones,roles[i],amount*(i?follow:plant),amount*(i?plant:follow),amount*(recoil+.47*guard))
   feet[i](mix)
   actor.position.y+=lift
  }
  if(aerial)flyBy(s,side,actors,rigs,feet)
  const arm=rigs[index],def=rigs[1-index],dir=index?-1:1
  const target=evade?group.localToWorld(V(-.56,1.19,-.1)):aerial?def[1].localToWorld(V(0,.08,-.18)):low?def[10].localToWorld(V(0,.04,.12)):def[7].localToWorld(V(0,-.07,.26))
  const tip=arm[13]
  aimChain(arm[3],arm[4],tip,target,V(-.4,-1,.1),strike)
  const fist=group.worldToLocal(arm[4].localToWorld(tip.position.clone()))
  const pad=group.worldToLocal(target)
  // The projected shield meets the gauntlet at full extension even for
  // mismatched arm lengths. Neither skeleton is scaled.
  if(!evade)pad.lerp(fist,strike)
  tower?.draw(s,pad)
  shield.position.copy(pad);shield.rotation.set(0,.98*dir,s*.7)
  shield.scale.setScalar(guard);shield.visible=!evade&&guard>0&&!(tower&&index===1)
  shield.material.color.set(colors[1-index])
  core.position.copy(fist);core.scale.setScalar(strike);core.visible=strike>0
  core.material.color.set(colors[index])
  const age=(s-impacts[Number(s>1.075)])/.26
  if(!evade&&age>=0&&age<1){
   shock.visible=true;shock.position.copy(pad);shock.rotation.y=.65*dir
   shock.scale.setScalar(.09+.41*age);shock.material.opacity=(1-age)**2
  }
  while(sounds<2&&s>=impacts[sounds]){if(!(low||aerial)||sounds===Number(reverse))fx(low||sounds?'impact':'step',dir*.15);sounds++}
  const q=cam.quaternion.clone()
  cam.position.lerp(group.localToWorld(V(-.54+change,aerial?2.03:1.05+.22*change,(aerial?5.95:tower?5.3:4.21-.24*strike)*Math.max(1,1.32/cam.aspect))),mix)
  cam.lookAt(group.localToWorld(V(aerial?.19:0,aerial?1.09:low?.83-.21*move.sweep:.8,0)));cam.quaternion.slerp(q,1-mix)
  return {gap:fist.distanceTo(evade?group.worldToLocal(def[2].getWorldPosition(V())):pad),index,evade,title:tower?(s<1.075?'Bastión de plasma':side>0?'Ariete de plasma':'Ariete de colapso'):aerial?(evade?'Salto orbital':s<1.74?'Golpe por la espalda':'Retorno cinético'):low?(evade?'Esquiva rasante':'Golpe al apoyo'):null}
 }
}
