import {MathUtils} from 'three'
const ease=MathUtils.smoothstep
export function vault(s,side){
 const enter=ease(s,.29,.57),leave=ease(s,2.04,2.3)
 const arc=(start,end)=>{
  const f=MathUtils.clamp((s-start)/(end-start),0,1)
  return 4*f*(1-f)
 }
 const around=ease(s,.39,1.32),back=ease(s,1.6,2.24)
 const turn=side*Math.PI*(around+back)
 const hit=ease(s,1.21,1.48)-ease(s,1.57,1.8)
 const recoil=ease(s,1.48,1.6)-ease(s,1.66,2.02)
 const air=arc(.4,1.32),hop=arc(1.6,2.24)
 const land=ease(s,1.24,1.35)-ease(s,1.35,1.53)
 return {mix:enter-leave,turn,hit,recoil,air,hop,land}
}
export function flyBy(s,side,actors,rigs,feet){
 const {mix,turn,hit,recoil,air,hop,land}=vault(s,side)
 if(!mix)return
 const [l,r]=actors,[a,b]=rigs
 const radius=1.29-.45*hit
 r.position.x=MathUtils.lerp(r.position.x,.18-.33*recoil,mix)
 r.position.z*=1-mix
 l.position.x=MathUtils.lerp(l.position.x,r.position.x-radius*Math.cos(turn),mix)
 l.position.z=MathUtils.lerp(l.position.z,r.position.z+radius*Math.sin(turn),mix)
 l.rotation.y=MathUtils.lerp(l.rotation.y,1.42,mix)+turn
 l.rotation.z+=side*.52*air-.29*hop
 a[1].rotation.x+=.39*air+.25*land
 a[2].rotation.x-=.31*air
 a[5].rotation.x-=.76*air+.45*land
 a[6].rotation.x+=1.22*air+.81*land
 a[9].rotation.x-=.74*hop+.26*land
 a[10].rotation.x+=.75*air+1.13*hop+.54*land
 a[7].rotation.z+=side*.64*air
 // Follow the rider over the shoulder. The hips plant after the gaze
 // shifts, and the near arm rises before the opposite knee absorbs impact.
 const track=ease(s,.69,1.29)-ease(s,1.57,2.09)
 const pivot=ease(s,.88,1.4)-ease(s,1.66,2.19)
 const catchArm=ease(s,1.04,1.41)-ease(s,1.51,1.93)
 r.rotation.y+=side*.48*pivot
 b[2].rotation.y+=side*(.58*air+.66*track)
 b[2].rotation.x-=.29*air+.17*hop
 b[1].rotation.y+=side*(.42*track-.32*recoil)
 const near=side>0?7:3,far=10-near
 b[near].rotation.x-=.71*catchArm
 b[near+1].rotation.x-=.63*catchArm
 b[near].rotation.z+=side*(.49*track+.26*recoil)
 b[far].rotation.x+=.52*pivot-.38*recoil
 b[far+1].rotation.x-=.48*recoil
 b[5].rotation.x-=.24*land+.32*recoil
 b[6].rotation.x+=.43*land+.54*recoil
 b[11].rotation.x-=.19*land+.22*recoil
 b[1].rotation.x+=.29*recoil
 b[9].rotation.x-=.32*recoil
 b[10].rotation.x+=.52*recoil
 feet[0](mix);feet[1](mix)
 l.position.y+=air*(side>0?.87:.67)+hop*.49
}
