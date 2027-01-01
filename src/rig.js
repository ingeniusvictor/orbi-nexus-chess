import {transfer} from './footwork.js'
import {anatomy,smoothWeights} from './anatomy.js'
import {compression} from './ground.js'
import {exchange} from './choreography.js'
import {character} from './personality.js'
import * as T from 'three'
export const labels={wq:'QUANTUM',wn:'KINETRIX',wp:'SEED',wk:'GAIA',wb:'Alfil ORBI',wr:'Torre ORBI',bn:'Fracture Rider',bp:'Null Seed',bk:'Null GAIA',bb:'Alfil Null',br:'Torre Null',bq:'Null QUANTUM'}
// Hip, neck, shoulder half-span, shoulder and elbow heights, depth and arm travel.
const profiles={
 wn:[.49,.78,.14,.72,.58,0,1],bn:[.47,.76,.15,.71,.62,.055,.32],
 wp:[.34,.58,.18,.54,.43,-.074,.58],bp:[.35,.59,.18,.54,.42,-.057,.58],
 wr:[.41,.81,.24,.74,.53,0,.45],br:[.41,.73,.24,.72,.54,0,.21],
 wb:[.51,.79,.13,.72,.61,-.06,.24],bb:[.48,.77,.15,.72,.59,.08,.25],
 wk:[.47,.73,.13,.66,.52,.13,0],bk:[.48,.69,.13,.65,.53,.05,0],wq:[.45,.74,.11,.69,.56,-.05,.1],bq:[.45,.74,.11,.69,.56,-.05,.1]
}
const fade=(v,m,r)=>{let t=T.MathUtils.clamp(.5+(v-m)/(2*r),0,1);return t*t*(3-2*t)}
const cache=new Map()
export function rig(obj,key,pilot=false){
 const id=key.slice(0,2),src=obj.getObjectByProperty('isMesh',true)
 if(!profiles[id]||!src||src.isSkinnedMesh)return null
 const [hip,neck,sx,sy,ey,z,originalTravel]=profiles[id]
 const fit=anatomy(id)
 const travel=pilot?originalTravel:fit.travel
 const articulated=pilot&&(id==='wn'||id==='bp')
 const cacheKey=articulated?id+'-fight':id
 let geo=cache.get(cacheKey)
 if(!geo){
  geo=src.geometry.clone()
  if(id==='wn'){geo.rotateY(Math.PI/2);geo.translate(0,0,-.215)}
  const p=geo.attributes.position,ids=[],weights=[]
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),d=p.getZ(i),u=Math.abs(x),a=x<0?3:7
   let arm=fade(u,sx*.76+Math.max(0,sy-y)*.24,.034)*fade(y,Math.max(.23,ey-.196),.04)*(1-fade(y,sy+.07,.055))
   let head=fade(y,neck,.04)
   if(id[1]==='p'&&x>.17&&y>.21&&y<.64&&d>z)arm=1
   if(id==='wn'&&d<-.085){arm=0;head=0}
   if(id[1]==='k'&&(u>.08||y>.82))head=0
   let elbow=id[1]==='p'&&x>0?0:1-fade(y,ey,.055)
   const seed=articulated&&id==='bp'
   if(seed){
    // Exclude the left gauntlet and the rim of the right shield from the thighs.
    const plate=x>.17&&d>.085&&y>.195&&y<.68
    if(plate){arm=1;elbow=0;head=0}
    else arm*=fade(u,.203,.034)
   }
   const general=!articulated&&id!=='wn'
   const shape=general?fit.weights(x,y,d,hip,sy,ey):null
   if(shape){arm=shape.arm;elbow=shape.elbow}
   let w=Array(15).fill(0)
   w[a]=arm*(1-elbow);w[a+1]=arm*elbow;w[2]=(1-arm)*head
   let rem=(1-arm)*(1-head),legs=id==='wn'?(1-fade(y,hip,.07))*fade(u,.024,.03):0
   if(seed)legs=(1-fade(y,.345,.049))*fade(u,.029,.023)
   if(shape)legs=shape.leg
   let knee=fade(y,seed?.193:fit.knee,articulated?.045:.047)
   const legBase=id[1]==='q'?(d<.004?3:7):a
   w[legBase+2]=rem*legs*knee;w[legBase+3]=rem*legs*(1-knee)
   w[1]=rem*(1-legs)*fade(y,hip+.055,.09);w[0]=rem*(1-legs)-w[1]
   {
    const foot=legBase===3?11:12,hand=a===3?13:14
    w[foot]=w[legBase+3]*(1-fade(y,seed?.082:.078,.027))
    w[legBase+3]-=w[foot]
    w[hand]=(id[1]==="p"&&x>0&&!seed?.18:1)*w[a+1]*(shape?.hand??(1-fade(y,seed?.327:fit.wrist,.024)))
    w[a+1]-=w[hand]
   }
   const top=w.map((_,j)=>j).sort((a,b)=>w[b]-w[a]).slice(0,4)
   let sum=top.reduce((s,j)=>s+w[j],0)
   ids.push(...top);weights.push(...top.map(j=>Math.max(0,w[j])/sum))
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  if(!articulated)smoothWeights(geo)
  cache.set(cacheKey,geo)
 }
 const skin=new T.SkinnedMesh(geo,src.material),bones=[],positions=[]
 function bone(name,parent,x,y,d){
  const o=new T.Bone();o.name=name
  positions.push(new T.Vector3(x,y,d));o.position.copy(positions.at(-1))
  if(parent>=0)o.position.sub(positions[parent])
  ;(bones[parent]||skin).add(o);bones.push(o)
 }
 bone('Hips',-1,0,hip,z);bone('Spine',0,0,hip+.07,z);bone('Head',1,0,neck,z)
 for(const s of [-1,1]){
  let side=s<0?'R':'L',b=bones.length
  if(id[1]==='q'){
   bone(side+'Arm',1,s*.102,.782,-.035)
   bone(side+'Elbow',b,s*.152,s<0?.665:.654,s<0?-.012:-.046)
  }else{bone(side+'Arm',1,s*sx,sy,z);bone(side+'Elbow',b,s*(sx+.062),ey,z)}
  if(articulated&&id==='bp'){
   bone(side+'Thigh',0,s*.106,.35,s<0?-.116:.018)
   bone(side+'Shin',b+2,s*.139,.19,s<0?-.12:.025)
  }else{
   const [kx,kz]=fit.joint(s,false)
   bone(side+'Thigh',0,s*(id[1]==='q'?.052:.09),hip,id[1]==='q'?s*.052:z);bone(side+'Shin',b+2,articulated?s*.14:kx,fit.knee,articulated?z:kz)
  }
 }
 {
  const seed=articulated&&id==='bp'
  for(const s of [-1,1])bone(s<0?'RFoot':'LFoot',s<0?6:10,s*(seed?.146:articulated?.215:s*fit.joint(s,true)[0]),.078,seed?(s<0?-.195:.018):articulated?-.018:fit.joint(s,true)[1])
  if(id[1]==='q'){
   bone('RHand',4,-.157,.66,.098)
   bone('LHand',8,.164,.548,-.028)
  }else for(const s of [-1,1])bone(s<0?'RHand':'LHand',s<0?4:8,s*(seed?.284:articulated?.24:sx+.094),seed?.327:articulated?.48:fit.wrist,seed?(s<0?-.177:.14):articulated?.105:z+.075)
 }
 skin.bind(new T.Skeleton(bones));skin.frustumCulled=false
 src.parent.add(skin);src.removeFromParent()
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
  if(id[1]==='q'&&action==='duel'&&opponent){
   // The forearm already points forward at rest. Extend from the elbow
   // as the shoulder rises so the palm stays directed at the opponent.
   const lift=ramp(.19,.35)-ramp(.36,.48)
   const cast=ramp(.36,.505)-ramp(.53,.69)
   bones[3].rotation.x=-.22*lift-.88*cast
   bones[4].rotation.x=-.14*lift+.78*cast
   bones[3].rotation.z-=.38*lift
   bones[3].rotation.y=-.48*lift+.18*cast
   bones[13].rotation.x+=.28*lift-.32*cast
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
 }
}
