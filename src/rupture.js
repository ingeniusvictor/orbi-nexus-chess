import * as T from 'three'

// A one-shot ballistic burst. Positions are evaluated from impact time so
// slowing down or pausing never changes the distance travelled.
export function rupture(group,actor,color){
 const material=new T.MeshBasicMaterial({transparent:true,depthWrite:false})
 const chips=new T.InstancedMesh(new T.OctahedronGeometry(1),material,48)
 chips.frustumCulled=false;chips.visible=false;chips.owned=true
 group.add(chips)
 const o=new T.Object3D(),origin=new T.Vector3(),tone=new T.Color()
 for(let i=0;i<chips.count;i++){
  tone.set(i%4===0?0x525970:i%4===1?0xfffaff:color)
  chips.setColorAt(i,tone)
 }
 const bone=actor.getObjectByProperty('isSkinnedMesh',true)?.skeleton.bones[1]
 let started=false
 return age=>{
  chips.visible=age>=0&&age<1.12
  if(age<0)started=false
  if(!chips.visible)return
  if(!started){
   if(bone)group.worldToLocal(bone.getWorldPosition(origin))
   else origin.copy(actor.position)
   origin.y+=(bone?.11:.57)*actor.userData.height
   origin.z+=.14
   started=true
  }
  material.opacity=1-T.MathUtils.smoothstep(age,.72,1.12)
  for(let i=0;i<chips.count;i++){
   const a=i*2.39996,t=Math.max(0,age-.014*(i%9))
   const speed=.64+(i%7)*.24,vy=1.7*Math.sin(a)+.93
   const vx=speed*Math.cos(a)+.39,vz=.34+.14*(i%5)
   const floor=.051,g=8.8
   const impact=(vy+Math.sqrt(vy*vy+2*g*Math.max(0,origin.y-floor)))/g
   const bounce=Math.max(0,t-impact),travel=Math.min(t,impact)+.39*bounce
   const y=bounce?floor+Math.max(0,.29*(g*impact-vy)*bounce-g*bounce*bounce/2):origin.y+vy*t-g*t*t/2
   o.position.set(origin.x+vx*travel,y,origin.z+vz*travel)
   const plate=i%4===0
   if(plate)o.rotation.set(a+travel*11,travel*7,a)
   else o.rotation.set(0,0,Math.atan2(vy-g*t,vx))
   const size=T.MathUtils.smoothstep(t,0,.045)*(1-T.MathUtils.smoothstep(t,.62,1))
   o.scale.set(plate?.064:.052,plate?.032:.011,.014).multiplyScalar(size)
   o.updateMatrix();chips.setMatrixAt(i,o.matrix)
  }
  chips.instanceMatrix.needsUpdate=true
 }
}
