import {relative} from './stature.js'
import {flight,compression} from './ground.js'
import {footwork} from './choreography.js'
import {barrier,reaction} from './barrier.js'
import * as T from 'three'
const v=(...p)=>new T.Vector3(...p)
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const windowed=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d)
export const techniques={
 n:'Salto orbital',r:'Cerco de pilares',p:'Carga de escudo',b:'Rayo diagonal',q:'Ruptura dimensional',k:'Pulso del núcleo'
}
// Normalized timeline. The apex of a strike is held briefly before recoil.
export function timeline(u){
 const times=[[0,0],[.21,.25],[.49,.49],[.62,.55],[.78,.77],[.94,.91],[1,1]]
 for(let i=1;i<times.length;i++){
  const [a,b]=times[i-1],[c,d]=times[i]
  if(u<=c)return b+(u-a)*(d-b)/(c-a)
 }
 return 1
}
export function motion(kind,t){
 const wind=windowed(t,.25,.38,.38,.49),dash=windowed(t,.38,.516,.56,.765)
 const leap=flight(t),release=windowed(t,.26,.48,.54,.73)
 const swing=Math.sin(Math.PI*dash)
 const pose={x:-.94,y:.03,z:0,yaw:1.21,pitch:0,roll:0}
 switch(kind){
 case 'n':
  pose.x+=-.15*wind+.53*dash;pose.y+=.68*leap
  pose.z+=.22*leap;pose.yaw+=.58*leap;pose.roll+=.22*wind-.37*leap-.12*compression(t);break
 case 'p':
  pose.x+=.56*dash-.16*wind;pose.y+=.065*swing
  pose.roll=.13*wind-.15*dash;pose.yaw+=.57*dash;break
 case 'r':
  pose.x+=.29*dash-.08*wind;pose.roll=.1*wind-.085*dash;pose.yaw+=.31*release;break
 case 'b':
  pose.x+=.27*dash;pose.y+=.23*release;pose.z-=.4*wind;pose.yaw+=.6*wind-.13*dash;break
 case 'q':
  pose.x+=.16*dash;pose.y+=.36*release;pose.yaw+=2*Math.PI*smooth(t,.25,.49);break
 case 'k':
  pose.y+=.09*release;pose.x+=.14*dash;pose.yaw+=.2*wind;pose.roll=.08*wind-.06*dash;break
 }
 return pose
}
const glyphs=new Map()
function sigil(tint){
 if(glyphs.has(tint))return glyphs.get(tint)
 const c=document.createElement('canvas');c.width=c.height=768
 const g=c.getContext('2d')
 g.translate(384,384)
 const tone='#'+new T.Color(tint).getHexString()
 g.strokeStyle=tone;g.lineWidth=2
 const orbit=(r,a=0,b=Math.PI*2)=>{g.beginPath();g.arc(0,0,r,a,b);g.stroke()}
 for(const r of [42,92,103,239,288,323,347])orbit(r)
 for(let i=0;i<12;i++){
  g.rotate(Math.PI/6)
  g.lineWidth=6;orbit(335,.07,.45)
  g.lineWidth=1.5
  g.beginPath();g.moveTo(77,72);g.lineTo(142,72);g.lineTo(197,20);g.lineTo(285,20);g.stroke()
  g.strokeRect(257,-7,14,14)
  for(let j=0;j<9;j++){
   g.rotate(Math.PI/54)
   g.fillStyle=j===0?'white':tone
   g.fillRect(301,-1,j===0?18:8,2)
  }
  g.rotate(-Math.PI/6)
 }
 g.fillStyle=tone;g.shadowColor=tone;g.shadowBlur=15
 g.beginPath();g.arc(0,0,35,0,Math.PI*2);g.fill()
 g.lineWidth=6;g.beginPath();g.ellipse(0,0,81,29,-.48,0,Math.PI*2);g.stroke()
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 glyphs.set(tint,tex);return tex
}
export function director(group,kind,tint,enemy,base,focus,sign,top,reduce,defender){
 const make=(geo,mat)=>{
  const o=new T.Mesh(geo,mat);o.owned=true;group.add(o);return o
 }
 const plasma=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
 const absorb=barrier(make,plasma,enemy,tint,reduce,relative(defender))
 const floor=make(new T.CylinderGeometry(1.93,1.97,.08,80),new T.MeshStandardMaterial({color:0x071023,metalness:.18,roughness:.78,envMapIntensity:.28}))
 floor.receiveShadow=true;floor.position.y=-.028
 const emblem=make(new T.PlaneGeometry(3.64,3.64),new T.MeshBasicMaterial({map:sigil(tint),transparent:true,opacity:.67,depthWrite:false}))
 emblem.rotation.x=-Math.PI/2;emblem.position.y=.018
 const rings=Array.from({length:3},(_,i)=>{
  const m=make(new T.RingGeometry(1.73+i*.09,1.75+i*.09,96),plasma(i===1?0xffffff:tint,i===1?.4:.9))
  m.rotation.x=-Math.PI/2;m.position.y=.02;return m
 })
 const rim=new T.PointLight(enemy,5,3)
 rim.position.set(1,1.3,-.8);group.add(rim)
 const key=new T.PointLight(tint,4,3);key.position.set(-1,1.7,.9);group.add(key)
 return (cam,l,r,t,height=0)=>{
  const zoom=windowed(t,0,.22,.895,1)
  const strike=windowed(t,.39,.51,.54,.72)
  const pose=motion(kind,t)
  l.position.set(pose.x,pose.y,pose.z);l.rotation.set(pose.pitch,pose.yaw,pose.roll,'ZXY')
  const hit=reaction(defender,t,reduce)
  r.position.set(hit.x,hit.y,hit.z)
  r.rotation.set(0,hit.yaw,hit.roll,'ZXY')
  if(!reduce){
   const step=footwork(kind,defender,t)
   l.position.x+=step.advance;l.rotation.y+=step.pivot
   r.position.x+=step.retreat;r.position.z-=step.sidestep;r.rotation.y+=step.turn
  }
  absorb(t)
  emblem.rotation.z=.18*Math.sin(t*5)
  const floorSize=windowed(t,.03,.2,.84,.985)
  for(const o of [floor,emblem,...rings])o.scale.setScalar(floorSize)
  const victory=windowed(t,.66,.765,.86,.97)
  const charge=reduce?0:windowed(t,.21,.39,.415,.54)
  const side=reduce?0:1.14*Math.sin(6*(t-.45))-.55*charge
  const radius=(4.95-.32*charge-.36*strike-.91*victory)*Math.max(1,1.38/cam.aspect)
  const offset=v(side*sign,(reduce?2.5:1.48+.64*Math.cos(t*8)+.43*strike+height*charge),sign*radius)
  cam.position.lerpVectors(base,focus.clone().add(offset),zoom)
  const aim=v(sign*(.18*strike+.21*windowed(t,.54,.62,.69,.76)-.21*charge-.68*victory),.82+(kind==='n'?.35*windowed(t,.34,.44,.45,.55):0),0)
  cam.lookAt(v(0,0,top?0:.4*sign).lerp(focus.clone().add(aim),zoom))
 }
}
