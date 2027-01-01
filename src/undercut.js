import {MathUtils} from 'three'
export const undercut=(a,b)=>a==='p'&&(b==='r'||b==='k')
export function footSweep(s,reverse){
 const high=reverse?1.48:.71,low=reverse?.71:1.48
 const pulse=(at,a,b,c,d)=>MathUtils.smoothstep(s-at,a,b)-MathUtils.smoothstep(s-at,c,d)
 const slip=pulse(high,-.29,-.047,.093,.354)
 const sweep=pulse(low,-.31,-.012,.07,.39)
 const stumble=pulse(low,0,.144,.181,.52)
 const turn=pulse(high,-.31,.075,.11,.39)
 return {slip,sweep,stumble,turn}
}
export function lowStance(i,actor,bones,p){
 const {slip,sweep,stumble,turn}=p
 if(i===0){
  // Drop below the arc, step toward camera, drive off the back leg.
  actor.position.z+=.54*slip+.09*sweep
  actor.position.x+=.15*slip+.12*sweep
  actor.rotation.y-=.73*slip
  bones[1].rotation.x+=.48*slip+.24*sweep
  bones[2].rotation.x-=.3*slip
  bones[5].rotation.x-=.79*slip+.47*sweep
  bones[6].rotation.x+=1.31*slip+.81*sweep
  bones[9].rotation.x-=.49*slip
  bones[10].rotation.x+=1.12*slip+.44*sweep
  bones[7].rotation.z+=.48*slip
 }else{
  actor.rotation.y+=.72*turn
  actor.rotation.z-=.12*stumble
  bones[1].rotation.y+=.49*turn
  bones[1].rotation.x+=.28*stumble
  bones[2].rotation.y-=.51*turn
  bones[9].rotation.x-=.61*stumble
  bones[10].rotation.x+=1.12*stumble
  bones[7].rotation.z+=.53*stumble
 }
}
