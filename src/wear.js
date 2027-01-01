import {arrivals} from './prism.js'
import {undercut} from './undercut.js'
import {MathUtils,Vector3} from 'three'

// Absolute cinematic milliseconds. A pause, a skipped frame or half speed
// must never add a second hit. Channels are guard, chest and heat.
export function wearTrack({pilot,pivot,melee,role,defender,hold}){
 const left=new Vector3(),right=new Vector3()
 const events=[]
 const hit=(target,time,guard,chest)=>events.push({target,time,guard,chest})
 if(pilot){
  hit(right,2776+855,.92,.15)
  hit(left,2776+1840,.23,.68)
 }else{
  if(!pivot&&!'nbq'.includes(role))hit(left,2776+2120*.445,.55,0)
  if(melee){
   if(role==='r'&&defender){
    hit(left,4896+710,.39,0)
    hit(right,4896+1480,.58,.56)
   }else if(role==='b'&&defender)arrivals.forEach((time,i)=>hit(right,4896+time*1000,.29,i===1?.48:.12))
   else if(role==='n'&&defender)hit(right,4896+1480,.28,.82)
   else if(undercut(role,defender))hit(right,4896+(pivot?710:1480),.68,.17)
   else{
   hit(pivot?left:right,4896+710,.75,.14)
   hit(pivot?right:left,4896+1480,.86,.33)
   }
   if(hold)hit(right,2300+3600+5400*(.21+(.425-.25)*.28/.24),.12,.52)
  }
 }
 return ms=>{
  left.setScalar(0);right.setScalar(0)
  for(const {target,time,guard,chest} of events){
   const age=ms-time
   if(age<0)continue
   const grow=MathUtils.smoothstep(age,0,155)
   target.x=Math.min(1,target.x+guard*grow)
   target.y=Math.min(1,target.y+chest*grow)
   target.z=Math.max(target.z,Math.exp(-age/235))
  }
  return {left,right}
 }
}
