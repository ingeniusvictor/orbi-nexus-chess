import * as T from 'three'
import {timeline} from './director.js'
const smooth=T.MathUtils.smoothstep
// Insert two portrait shots after materialisation. Keep the original combat clock.
export function sequence(ms,portraits){
 const cut=1296,shot=740
 const elapsed=ms*(portraits?9000:5400)
 if(!portraits||elapsed<cut)return {t:timeline(elapsed/5400)}
 const end=cut+2*shot
 if(elapsed>=end+2120)return {t:timeline((elapsed-3600)/5400)}
 if(elapsed>=end)return {t:timeline(cut/5400),counterTime:(elapsed-end)/2120}
 const local=(elapsed-cut)/shot
 return {t:timeline(cut/5400),index:Math.floor(local),u:local%1}
}
export function portrait(cam,duel,actor,index,u){
 const side=index===0?1:-1
 const look=smooth(u,.12,.76)
 const target=actor.position.clone()
 target.y+=(actor.userData.height??1.6)*.6375
 target.x+=side*.09
 const distance=Math.max(1,.93/cam.aspect)*(2.72-.38*look)*Math.max(.94,(actor.userData.height??1.6)/1.6)
 const offset=new T.Vector3(side*.53,.04+.17*(1-look),.85).multiplyScalar(distance)
 cam.position.copy(duel.localToWorld(target.clone().add(offset)))
 cam.lookAt(duel.localToWorld(target))
 actor.rotation.y=side*(.82+.39*look)
 actor.pose?.(.32,false,'guard',u*.72)
}
export function mateScene(group,lines,xyz){
 const add=(geo,color)=>{
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false}))
  m.owned=true;group.add(m);return m
 }
 const king=xyz(lines[0].to)
 const rings=[0,1].map(i=>{
  const ring=add(new T.TorusGeometry(.43,.018,6,64),i?0xffbd56:0xff526f)
  ring.rotation.x=Math.PI/2;ring.position.copy(king);return ring
 })
 const arcs=lines.map(line=>{
  const a=xyz(line.from),b=king.clone()
  a.y=b.y=.36
  const mid=a.clone().lerp(b,.5);mid.y=1.45+.13*a.distanceTo(b)
  const curve=new T.QuadraticBezierCurve3(a,mid,b)
  const trail=add(new T.TubeGeometry(curve,64,.023,6),0xffc35b)
  const spark=add(new T.OctahedronGeometry(.095),0xfff6bf)
  return {curve,trail,spark}
 })
 return t=>{
  const fade=1-smooth(t,.78,1)
  arcs.forEach(({curve,trail,spark})=>{
   const v=smooth(t,0,.56)
   trail.geometry.setDrawRange(0,36*Math.floor(64*v))
   trail.material.opacity=.86*fade
   spark.position.copy(curve.getPoint(v));spark.material.opacity=fade
  })
  rings.forEach((m,i)=>{
   const u=smooth(t,.41+.11*i,.9+.1*i)
   m.position.y=.06+u*(i?.94:.18)
   m.material.opacity=fade*smooth(t,.37,.53)
   m.scale.setScalar(1+u*(i?.23:1.43))
  })
 }
}
