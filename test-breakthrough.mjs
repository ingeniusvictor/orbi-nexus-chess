import {stature} from './src/stature.js'
import * as T from 'three'
import {guardian} from './test-guardian.mjs'
import assert from 'node:assert/strict'
import {rig} from './src/rig.js'
import {pilotTime,duration,breakthrough} from './src/breakthrough.js'
assert.ok(Math.abs(stature.p/stature.n-.68)<.01)
assert.ok(stature.p<stature.r && stature.r<stature.b && stature.b<stature.n && stature.n<stature.q && stature.q<stature.k)
async function load(key){
 const parent=await guardian(key)
 const actor=new T.Group()
 actor.pose=rig(parent,key+'g',true)
 const bounds=new T.Box3().setFromObject(parent,true),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),scale=stature[key[1]]/size.y
 parent.scale.setScalar(scale);parent.position.set(-center.x,-bounds.min.y,-center.z).multiplyScalar(scale)
 actor.add(parent);actor.skin=parent.getObjectByProperty('isSkinnedMesh',true)
 assert.equal(actor.skin.skeleton.bones.length,15)
 return actor
}
const l=await load('wn'),r=await load('bp'),cam=new T.PerspectiveCamera(36,1,.05,100),duel=new T.Group()
duel.add(l,r)
const play=breakthrough(duel,l,r)
function sample(s){
 l.position.set(-.94,.03,0);r.position.set(.86,.03,0)
 l.rotation.set(0,1.21,0);r.rotation.set(0,-1.23,0)
 l.pose(.28,true);r.pose(.28,false)
 const contact=play(s,cam)
 duel.updateMatrixWorld(true)
 const point=s===1.84?l.skin.skeleton.bones[1].localToWorld(new T.Vector3(0,.036,.09)):l.skin.skeleton.bones[s<2?13:11].getWorldPosition(new T.Vector3())
 return {contact,point,distance:point.distanceTo(duel.localToWorld(contact.clone()))}
}
for(const t of [.855,.91,1.84,3.65,3.69,3.78]){
 const {contact,point,distance}=sample(t)
 assert.ok(distance<(t===1.84?.09:.001),'contact '+t+' '+distance)
}
for(const yaw of [0,Math.PI]){
 duel.rotation.y=yaw;duel.position.set(-3.5,0,2.5)
 let prev=0
 for(let i=0;i<=600;i++){
  const {t,s}=pilotTime(i/600)
  assert.ok(t>=prev&&t<=1);prev=t
  if(s===undefined)continue
  const {distance}=sample(s)
  assert.ok(Number.isFinite(distance))
  for(const actor of [l,r]){
   const skin=actor.skin
   for(let v=0;v<skin.geometry.attributes.position.count;v+=239){
    const p=skin.getVertexPosition(v,new T.Vector3())
    assert.ok(Number.isFinite(p.length())&&p.length()<2)
   }
  }
 }
 assert.ok(sample(.86).distance<.001&&sample(3.7).distance<.001)
}
console.log('Ruptura de inercia · contacto, esqueleto y dos orientaciones OK')
for(const t of [4.4,4.58,4.75,4.9]){
 sample(t)
 const pos=new T.Vector3()
 let low=Infinity
 for(let i=0;i<r.skin.geometry.attributes.position.count;i++){
  r.skin.getVertexPosition(i,pos).applyMatrix4(r.skin.matrixWorld)
  low=Math.min(low,pos.y)
 }
 assert.ok(low>.02&&low<.05,"contacto con suelo "+t+" "+low)
}
