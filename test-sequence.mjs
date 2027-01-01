import {Chess} from 'chess.js'
import * as T from 'three'
import assert from 'node:assert/strict'
import {checkLines} from './src/radar.js'
import {chapters} from './src/campaign.js'
import {timeline} from './src/director.js'
import {sequence,portrait,mateScene} from './src/sequence.js'
const xyz=s=>new T.Vector3(s.charCodeAt(0)-100.5,0,4.5-Number(s[1]))
const shots=new Set()
let last=0
for(let i=0;i<=7320;i++){
 const u=i/7320,s=sequence(u,true)
 assert.ok(s.t>=last&&s.t<=1)
 last=s.t
 if(s.index!==undefined)shots.add(s.index)
 assert.ok(Math.abs(sequence(u,false).t-timeline(u))<1e-10)
}
assert.deepEqual([...shots],[0,1])
for(const aspect of [.56,1,1.78])for(const index of shots){
 const cam=new T.PerspectiveCamera(36,aspect,.05,100)
 const group=new T.Group(),actor=new T.Group()
 group.rotation.y=Math.PI;group.position.copy(xyz('b7'));group.add(actor)
 actor.position.x=index?.86:-.94
 portrait(cam,group,actor,index,.5)
 cam.updateMatrixWorld()
 const point=group.localToWorld(actor.position.clone().add(new T.Vector3(0,1.1,0))).project(cam)
 assert.ok(Math.abs(point.x)<.35&&Math.abs(point.y)<.35)
}
for(const [world,,fen,moves] of chapters){
 const game=new Chess(fen)
 for(const m of moves)game.move(m)
 assert.ok(game.isCheckmate())
 const lines=checkLines(game),group=new T.Group()
 const paint=mateScene(group,lines,xyz)
 paint(.6)
 assert.ok(group.children[3].position.distanceTo(xyz(lines[0].to))<.4)
 paint(1)
 assert.ok(group.children.every(m=>m.material.opacity===0&&m.owned))
 console.log(world,lines.map(m=>m.from+' → '+m.to))
}
import {counterPose,dissolve} from './src/counter.js'
const at=sequence(.41,true)
assert.ok(at.counterTime>.4&&at.counterTime<.5)
assert.equal(sequence(.41,false).counterTime,undefined)
for(const a of 'pnbrqk')for(const b of 'pnbrqk'){
 const pose=counterPose(a,b,.445)
 if(a==='n')assert.ok(pose.ay>.7)
 else if('bq'.includes(a))assert.ok(pose.az<-.6)
 else assert.ok(pose.catchArm>.99)
 for(const u of [0,1]){
  const rest=counterPose(a,b,u)
  for(const k of ['ax','az','ay','dx','dy','bank','pitch'])assert.ok(Math.abs(rest[k])<1e-6)
 }
}
const original=new T.MeshStandardMaterial(),actor=new T.Mesh(new T.BoxGeometry(),original)
const effect=dissolve(actor,0xffccaa)
assert.notEqual(actor.material,original)
effect.paint(.8)
assert.equal(actor.visible,false)
effect.paint(.5)
assert.equal(actor.visible,true)
effect.dispose()
console.log('Contraataques · 36 cruces y material aislado OK')

import {counter as animateCounter} from './src/counter.js'
import {elements as profiles} from './src/element.js'
for(const [id,[,tone]] of Object.entries(profiles))for(const pivot of [false,true]){
 const scene=new T.Group(),camera=new T.PerspectiveCamera()
 const play=animateCounter(scene,'n',id[1],0xffb432,tone,id,pivot)
 const particles=scene.children.find(m=>m.isInstancedMesh)
 for(const u of [0,.24,.445,.57,.8,1,undefined]){
  const l=new T.Group(),r=new T.Group()
  play(u,l,r,camera,.66)
  if(u===.445){
   assert.equal(particles.count,30)
   assert.ok(pivot?l.position.z<-.8:l.position.y>.6)
  }
  assert.equal(particles.visible,u===undefined||u>.075&&u<.658)
  assert.ok(particles.instanceMatrix.array.every(Number.isFinite))
  if(u===undefined){
   assert.equal(particles.count,84)
   play(u,l,r,camera,.81)
   assert.equal(particles.visible,false)
  }
 }
}
console.log('12 energías · defensa, giro y dispersión OK')

import {rupture} from './src/rupture.js'
{
 const scene=new T.Group(),defender=new T.Group()
 defender.userData.height=1.16
 scene.add(defender)
 const burst=rupture(scene,defender,0x44ffff)
 const chips=scene.children.at(-1)
 burst(-.2)
 assert.equal(chips.visible,false)
 burst(.12)
 const frozen=chips.instanceMatrix.array.slice()
 defender.position.x+=.5
 burst(.12)
 assert.deepEqual(chips.instanceMatrix.array,frozen)
 for(let i=0;i<=110;i++){
  burst(i/100)
  assert.ok(chips.instanceMatrix.array.every(Number.isFinite))
  for(let j=0;j<chips.count;j++)assert.ok(chips.instanceMatrix.array[j*16+13]>.049)
 }
 burst(1.2)
 assert.equal(chips.visible,false)
 console.log('Ruptura · pausa, trayectoria y rebote OK')
}

import {wearTrack} from './src/wear.js'
for(const role of 'pnbqrk')for(const pivot of [false,true]){
 const wear=wearTrack({role,pivot,melee:true,hold:'krq'.includes(role)})
 assert.equal(wear(0).left.length(),0)
 assert.equal(wear(4100).left.x===0,pivot||'nbq'.includes(role))
 assert.equal(wear(5900).right.x===0,pivot)
 assert.ok(wear(6700).left.x>0&&wear(6700).right.x>0)
 const before=wear(7000).right.clone()
 const later=wear(8650).right.clone()
 assert.equal(later.y>before.y,'krq'.includes(role))
 assert.ok(later.z<.01||'krq'.includes(role))
 assert.deepEqual(wear(7000).right,before)
 assert.equal(wear(0).right.length(),0)
}
const track=wearTrack({pilot:true})
assert.equal(track(3630).right.length(),0)
assert.ok(track(4100).right.x>.9)
assert.equal(track(4615).left.length(),0)
assert.ok(track(5200).left.y>.6)
assert.equal(track(0).left.length(),0)
console.log('Desgaste · esquivas, impactos, presas, pausa y reinicio OK')
for(const defender of ['r','k'])for(const pivot of [true,false]){
 const damage=wearTrack({role:'p',defender,pivot,melee:true})
 const start=damage(4895).left.clone()
 assert.equal(damage(5900).right.x>0,pivot)
 assert.equal(damage(6800).left.x,start.x)
 assert.equal(damage(6800).right.x,.68)
}
for(const pivot of [false,true]){
 const aerial=wearTrack({role:'n',defender:'r',melee:true,pivot})
 assert.equal(aerial(6300).right.length(),0)
 assert.equal(aerial(6700).left.length(),0)
 assert.equal(aerial(6700).right.y,.82)
}
for(const pivot of [false,true]){
 const prism=wearTrack({role:'b',defender:'r',melee:true,pivot})
 let previous=0
 for(const ms of [6186,6376,6566]){
  const {left,right}=prism(ms+160)
  assert.equal(left.length(),0)
  assert.ok(right.x>previous)
  previous=right.x
 }
 assert.equal(prism(6185).right.length(),0)
}
for(const pivot of [false,true]){
 const tower=wearTrack({role:'r',defender:'p',melee:true,pivot})
 assert.equal(tower(6100).right.length(),0)
 assert.equal(tower(6800).right.y,.56)
}
