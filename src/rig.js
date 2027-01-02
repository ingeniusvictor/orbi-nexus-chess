import * as T from 'three'
import {transfer} from './footwork.js'
import {compression} from './ground.js'
import {exchange} from './choreography.js'
import {character} from './personality.js'
export const labels={wq:'QUANTUM',wn:'KINETRIX',wp:'SEED',wk:'GAIA',wb:'Alfil ORBI',wr:'Torre ORBI',bn:'Fracture Rider',bp:'Null Seed',bk:'Null GAIA',bb:'Alfil Null',br:'Torre Null',bq:'Null QUANTUM'}
const fade=(v,m,r)=>{let t=T.MathUtils.clamp(.5+(v-m)/(2*r),0,1);return t*t*(3-2*t)}
const ranges={q:.87,n:.93,k:.68,p:.75,b:.83,r:.64}
export function rig(obj,key,pilot=false){
 const id=key.slice(0,2),skin=obj.getObjectByProperty('isSkinnedMesh',true)
 if(!labels[id]||!skin)return null
 const bones=skin.skeleton.bones,travel=ranges[id[1]]
 const articulated=pilot&&(id==='wn'||id==='bp')
 skin.frustumCulled=false
 return (t,attack,action='duel',seconds=0,opponent=null,fall=false)=>{
  // Reset every secondary axis before sampling. Pivot angles must never
  // accumulate when the same frame is sampled twice.
  bones[0].rotation.set(0,0,0)
  bones[5].rotation.z=bones[9].rotation.z=0
  const persona=character(id,t,action,seconds)
  const combat=action==='duel'||action==='counter'
  if(!combat)t=action==='guard'?.32:action==='idle'?.118:0
  const ramp=(a,b)=>fade(t,(a+b)/2,(b-a)/2)
  let guard=ramp(.08,.26)-ramp(.4,.54),swing=ramp(.397,.52)-ramp(.57,.76)
  guard*=persona.guard
  const hit=attack?0:ramp(.51,.61)*persona.recoil,strike=attack?swing:0
  const brace=attack?guard:guard+swing
  bones[1].rotation.set(.12*guard+.18*strike-.36*hit,.24*strike-.25*guard+.19*hit,hit*.1)
  bones[2].rotation.set(-.12*guard-.17*strike-.16*hit,.12*guard-.14*strike,0)
  bones[3].rotation.set(-travel*(.4*guard+1.45*strike),0,-travel*.22*guard)
  bones[4].rotation.x=-travel*(.92*guard+.09*strike)
  bones[7].rotation.set(travel*(-.65*brace+.33*strike),0,travel*.21*brace)
  bones[8].rotation.x=-travel*.5*brace
  const spine=bones[1].rotation,head=bones[2].rotation
  spine.x+=persona.tilt;spine.y+=persona.turn;spine.z+=persona.bank
  head.x+=persona.chin;head.y+=persona.head
  bones[3].rotation.x-=persona.arm*travel
  bones[4].rotation.x-=persona.arm*travel*.65
  bones[7].rotation.x-=persona.shield*travel

  const beat=action==='duel'&&opponent?exchange(id,t,attack,opponent):null
  if(beat){
   spine.x+=beat.pitch;spine.y+=beat.yaw;spine.z+=beat.bank
   head.x+=beat.gaze-.46*beat.pitch;head.y-=.38*beat.yaw
   bones[3].rotation.x+=travel*beat.arm
   bones[4].rotation.x+=travel*beat.elbow
   bones[7].rotation.x+=travel*beat.shield
  }
  const kick=beat?.knee||0,stagger=beat?.stagger||0
  bones[5].rotation.x=-.46*kick-.17*stagger
  bones[6].rotation.x=.57*kick+.26*stagger
  bones[9].rotation.x=.19*kick+.12*stagger
  bones[10].rotation.x=.33*kick
  if(id==='wn'){
   const bend=beat&&attack?compression(t):0
   spine.x+=.17*bend;head.x-=.13*bend
   bones[5].rotation.x-=.24*bend;bones[6].rotation.x+=.46*bend
   bones[9].rotation.x-=.21*bend;bones[10].rotation.x+=.4*bend
   bones[5].rotation.x-=.55*strike+.12*guard
   bones[6].rotation.x+=.28*strike+.2*guard
   bones[9].rotation.x+=.28*strike;bones[10].rotation.x+=.7*strike
  }
  if(!articulated){
   // Feet counter-rotate against shin flexion. Offset the wrist recoil
   // from shoulder drive, rather than locking forearms to the chest.
   const push=attack?ramp(.38,.49)-ramp(.54,.69):ramp(.48,.54)-ramp(.57,.67)
   const shift=attack?ramp(.22,.31)-ramp(.31,.4):ramp(.29,.35)-ramp(.35,.42)
   if(action==='idle'||action==='guard'){
    const breath=Math.sin(seconds*2.3),weight=.5+.5*Math.sin(seconds*1.68)
    bones[4].rotation.x-=.21+.12*breath
    bones[8].rotation.x-=.18-.08*breath
    bones[5].rotation.x-=.14*weight;bones[6].rotation.x+=.25*weight
    bones[9].rotation.x-=.14*(1-weight);bones[10].rotation.x+=.25*(1-weight)
   }
   if(combat&&opponent){
    bones[5].rotation.x-=.29*shift+.16*push
    bones[6].rotation.x+=.54*shift+.31*push
    bones[9].rotation.x-=.21*push
    bones[10].rotation.x+=.39*push
    bones[4].rotation.x-=.38*shift-.22*push
    bones[8].rotation.x-=.31*guard
   }
   // The queen catches with her left and brings the right forearm up
   // a beat later. The rider opens his free arm to balance the lunge.
   if(action==='duel'&&opponent&&(id[1]==='q'||(id==='wn'&&opponent==='q'))){
    const catchLeft=ramp(.26,.39)-ramp(.48,.61)
    const sweep=ramp(.36,.495)-ramp(.525,.66)
    const release=ramp(.49,.56)-ramp(.56,.71)
    const queen=id[1]==='q'
    bones[7].rotation.z+=(queen?.32:.34)*catchLeft+.22*release
    bones[7].rotation.x-=.36*catchLeft-(attack?.49:.18)*sweep
    bones[8].rotation.x-=(queen?.38:.53)*sweep+.21*release
    bones[14].rotation.z+=.38*sweep-.24*release
    if(queen){
     bones[3].rotation.z-=.29*catchLeft+.4*release
     if(!attack)bones[3].rotation.y+=-.83*catchLeft+.68*sweep
     bones[3].rotation.x-=attack?.24*sweep:.57*sweep
     bones[4].rotation.x-=.41*catchLeft+(attack?.12:.51)*sweep
     bones[13].rotation.z-=.38*catchLeft
    }
   }
   bones[11].rotation.set(-.58*(bones[5].rotation.x+bones[6].rotation.x),0,0)
   bones[12].rotation.set(-.58*(bones[9].rotation.x+bones[10].rotation.x),0,0)
   bones[13].rotation.set(-.23*guard+.16*push,0,.09*shift)
   bones[14].rotation.set(.13*guard-.15*push,0,0)
  }
  if(fall&&!attack){
   // Shoulder takes the hit, neck follows, then the supporting knee folds.
   const shock=ramp(.516,.544)-ramp(.544,.599)
   const lag=ramp(.532,.565)-ramp(.565,.635)
   const fold=ramp(.574,.677)
   spine.y+=.27*shock-.23*fold
   spine.x+=.65*fold-.17*shock
   head.x+=.24*fold-.21*lag
   bones[3].rotation.z-=travel*.48*lag
   bones[7].rotation.x+=travel*.72*fold
   bones[5].rotation.x-=.62*fold
   bones[6].rotation.x+=1.22*fold
   bones[9].rotation.x-=.24*fold
   bones[10].rotation.x+=.76*fold
  }
  if(action==='counter'){
   const p=opponent
   const reach=attack?p.catchArm:p.drive
   spine.x+=attack?p.pitch:.21*p.drive-.16*p.wind
   spine.y+=attack?.32*p.catchArm-.24*p.rebound:.54*p.wind-.44*p.drive
   head.y-=.45*spine.y;head.x-=.42*spine.x
   bones[3].rotation.x+=travel*(attack?-.72*reach:.65*p.wind-1.15*reach)
   bones[4].rotation.x+=travel*(attack?-.4*reach:-.48*p.wind+.58*reach)
   bones[7].rotation.x-=travel*(attack?.89*reach:.42*p.wind)
   bones[8].rotation.x-=travel*.42*reach
   if(attack&&p.pivot){
    // Plant, turn the shoulder out of the line of fire, then recover.
    spine.z-=.31*p.slip;head.y+=.62*p.slip
    bones[5].rotation.z+=.42*p.slip
    bones[6].rotation.x+=.54*p.slip
    bones[9].rotation.z-=.36*p.slip
    bones[10].rotation.x+=.48*p.reset
    bones[7].rotation.z+=.81*p.slip
   }else if(id==='wn'&&attack){
    bones[5].rotation.x-=1.15*p.leap+.24*p.reset
    bones[6].rotation.x+=1.22*p.leap+.46*p.reset
    bones[9].rotation.x+=.31*p.leap-.21*p.reset
    bones[10].rotation.x+=.84*p.leap+.4*p.reset
   }
  }
  if(!articulated&&combat&&opponent){
   const pulse=(a,b,c)=>ramp(a,b)-ramp(b,c)
   if(action==='counter'){
    const p=opponent
    transfer(bones,id[1],attack?p.catchArm:p.wind,attack?p.rebound:p.drive,p.reset)
   }else{
    const advance=pulse(.105,.207,.298)+.62*pulse(.35,.421,.49)
    const recover=pulse(.213,.31,.397)+.78*pulse(.515,.586,.702)
    transfer(bones,id[1],attack?advance:recover,attack?recover:advance,
      pulse(.292,.374,.454)+.63*pulse(.47,.53,.605))
   }
  }
  // Bring the arms in from the sculpted A pose. Rotate in the local
  // sagittal plane after closing the shoulders, retaining a free wrist.
  const ready=action==='idle'?.5:1
  for(const side of [-1,1]){
   const upper=bones[side<0?3:7],lower=bones[side<0?4:8]
   const reach=side<0?strike:0
   upper.rotation.z-=side*(id[1]==='r'?.22:.39)*ready
   upper.rotation.y-=side*(.21*ready-.18*reach)
   lower.rotation.z=-side*.16*ready
   lower.rotation.x-=.31*ready*(1-reach)
  }
 }
}
