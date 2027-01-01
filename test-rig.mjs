import {plates} from './src/plates.js'
import {finisher,titles} from './src/finisher.js'
import {grip,holds} from './src/grip.js'
import {clash,clashTime,clashDuration} from "./src/clash.js"
const fighters={}
import {knockdown,fallClock} from './src/fall.js'
import {stature} from './src/stature.js'
import {reaction} from './src/barrier.js'
import {counterPose} from './src/counter.js'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {rig,labels} from './src/rig.js'
for(const key of Object.keys(labels)){
 const b=readFileSync('public/models/'+key+'g.glb'),len=b.readUInt32LE(12)
 const j=JSON.parse(b.subarray(20,20+len))
 const a=j.accessors[j.meshes[0].primitives[0].attributes.POSITION],v=j.bufferViews[a.bufferView]
 const pos=new Float32Array(3*a.count)
 for(let i=0;i<a.count;i++)for(let k=0;k<3;k++)pos[i*3+k]=b.readFloatLE(28+len+(v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||12)+4*k)
 const geo=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(pos,3))
 const index=j.accessors[j.meshes[0].primitives[0].indices],view=j.bufferViews[index.bufferView]
 const Type=index.componentType===5123?Uint16Array:Uint32Array
 const offset=b.byteOffset+28+len+(view.byteOffset||0)+(index.byteOffset||0)
 geo.setIndex(new T.BufferAttribute(new Type(b.buffer,offset,index.count),1))
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(2*a.count),2))
 const parent=new T.Group();parent.add(new T.Mesh(geo))
 const pose=rig(parent,key+'g'),mesh=parent.children[0]
 assert.equal(mesh.skeleton.bones.length,15)
 parent.updateMatrixWorld(true)
 const pt=new T.Vector3(),weights=new T.Vector4()
 const rest=Array.from({length:a.count},(_,i)=>{
  weights.fromBufferAttribute(mesh.geometry.attributes.skinWeight,i)
  assert(Math.abs(weights.manhattanLength()-1)<1e-5,key)
  return mesh.getVertexPosition(i,new T.Vector3())
 })
 for(const joint of mesh.skeleton.bones.slice(3)){
  const original=joint.rotation.x
  joint.rotation.x+=.4
  parent.updateMatrixWorld(true)
  let moved=0
  for(let i=0;i<a.count;i++)if(mesh.getVertexPosition(i,pt).distanceTo(rest[i])>.003)moved++
  joint.rotation.x=original
  assert(moved>20,key+' '+joint.name+' displaced '+moved+' vertices')
 }
 parent.updateMatrixWorld(true)
 if(key[1]==='q'){
  // Track sculpted palm vertices in chest space, independent of bone names.
  for(const side of [-1,1]){
   const ids=[]
   for(let i=0;i<a.count;i++){
    const x=side*pos[i*3],y=pos[i*3+1],z=pos[i*3+2]
    if(side<0?x>.119&&z>.127&&y>.63&&y<.715:x>.158&&x<.193&&y>.475&&y<.52&&z>-.065&&z<-.023)ids.push(i)
   }
   assert(ids.length>10)
   for(const attack of [true,false]){
    const path=[.12,.35,.5,.56].map(t=>{
     pose(t,attack,'duel',0,'n')
     parent.updateMatrixWorld(true)
     const center=new T.Vector3()
     for(const i of ids)center.add(mesh.getVertexPosition(i,pt))
     return mesh.skeleton.bones[1].worldToLocal(center.divideScalar(ids.length))
    })
    const distance=path[1].distanceTo(path[2])
    assert(distance>(side<0?.13:.075),key+" palm travel "+distance)
    assert(path[0].distanceTo(path[2])>.10)
   }
  }
 }
 if(['wn','bq','wq'].includes(key)){
  const opponent=key==='wn'?'q':'n'
  const arms=[3,4,7,8]
  const frames=[.26,.39,.5,.56,.65].map(t=>{
   pose(t,key==='wn','duel',0,opponent)
   return arms.map(i=>mesh.skeleton.bones[i].quaternion.clone())
  })
  arms.forEach((id,i)=>assert(Math.max(...frames.map(f=>f[i].angleTo(frames[0][i])))>.25,key+' arm '+id))
 }
 for(const attack of [true,false]){
 // Sample actual boot surfaces relative to the pelvis, excluding body sway.
 const boots=[[],[]]
 const attrs=mesh.geometry.attributes
 for(let i=0;i<a.count;i++){
  if(attrs.position.getY(i)>.1)continue
  const side=key[1]==='q'?Number(attrs.position.getZ(i)>.004):attrs.skinIndex.getX(i)-11
  if(boots[side])boots[side].push(i)
 }
 const gait=[.08,.207,.31,.421,.586].map(t=>{
  pose(t,attack,'duel',0,'n')
  parent.updateMatrixWorld(true)
  return boots.map(ids=>{
   const center=new T.Vector3()
   for(const i of ids)center.add(mesh.getVertexPosition(i,pt))
   return mesh.skeleton.bones[0].worldToLocal(center.divideScalar(ids.length))
  })
 })
 for(const side of [0,1]){
  const travel=Math.max(...gait.map(frame=>frame[side].distanceTo(gait[0][side])))
  assert(boots[side].length>10&&travel>(key[1]==="q"?.10:.045),key+" boot "+side+" travel "+travel)
 }
 pose(attack?.49:.65,attack,'duel',0,'n');parent.updateMatrixWorld(true)
 let count=0
 for(let i=0;i<a.count;i++){
 const p=mesh.getVertexPosition(i,new T.Vector3())
 const d=p.distanceTo(new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i))
 assert(Number.isFinite(d)&&d<1,key)
 if(d>.001)count++
 }
 assert(count>100,key)
 const rotations=()=>mesh.skeleton.bones.flatMap(b=>b.quaternion.toArray())
 pose(.5,true,'victory')
 const victory=rotations()
 const pivot=counterPose("n","p",.45,true)
 pose(.28,true,"counter",.45,pivot)
 const once=rotations()
 for(let i=0;i<120;i++)pose(.28,true,"counter",.45,pivot)
 assert.deepEqual(rotations(),once)
 pose(.67,false,"duel",0,"p",true)
 assert.ok(rotations().every(Number.isFinite))
 for(const rival of 'pnbrqk'){
  for(const u of [0,.22,.39,.445,.55,.78,1]){
   const p=counterPose(attack?key[1]:rival,attack?rival:key[1],u)
   pose(.28,attack,"counter",u,p)
   assert.ok(rotations().every(Number.isFinite),key)
  }
  for(const t of [.22,.296,.327,.394,.444,.516,.573,.71]){
   pose(t,attack,'duel',0,rival)
   assert.ok(rotations().every(Number.isFinite),key)
  }
 }
 pose(.5,true,'victory')
 assert.deepEqual(rotations(),victory)

 }
 const arena=new T.Group(),actor=new T.Group(),cam=new T.PerspectiveCamera()
 arena.add(actor);actor.add(parent)
 const bounds=new T.Box3().setFromObject(parent,true)
 parent.scale.setScalar(stature[key[1]]/bounds.getSize(new T.Vector3()).y)
 const panels=plates(arena,actor,0x55bbff,{centers:[new T.Vector3(),new T.Vector3()]})
 const pieces=arena.children.slice(-2)
 for(const age of [-1,.1,.3,.86,1.4]){
  panels(age)
  assert.equal(pieces.filter(o=>o.visible).length,age<0||age>1.3?0:age<.18?1:2)
  for(const o of pieces){
   assert.ok(o.geometry.attributes.position.count>12,key)
   if(o.visible){
    assert.ok(o.geometry.boundingSphere.radius>0&&Number.isFinite(o.position.y))
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
   }
  }
 }
 fighters[key]={actor,pose}
 const fall=knockdown(arena,actor,key[1])
 for(const t of [.657,.692,.71]){
  pose(t,false,'duel',0,'p',true)
  const h=reaction(key[1],t)
  actor.position.set(h.x,h.y,h.z);actor.rotation.set(0,h.yaw,h.roll,'ZXY')
  const frame=fall(t,cam)
  assert.ok(frame.elapsed>0&&cam.quaternion.toArray().every(Number.isFinite))
  arena.updateMatrixWorld(true)
  const v=new T.Vector3()
  let low=Infinity
  for(let i=0;i<a.count;i++)low=Math.min(low,mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).y)
  assert.ok(low>.02&&low<.11,key+" suelo "+low)
 }

}
console.log('12 guardianes verificados en ataque y reacción')


for(let i=1;i<=9600;i++)assert.ok(fallClock(i/9600)>fallClock((i-1)/9600))
assert.equal(fallClock(1),1)
let previous=0
for(let ms=0;ms<=clashDuration;ms++){
 const {t}=clashTime(ms/clashDuration)
 assert.ok(t>=previous-1e-10)
 previous=t
}
assert.equal(previous,1)
let pairs=0
for(const [a,left] of Object.entries(fighters))for(const [b,right] of Object.entries(fighters)){
 if(a[0]===b[0]||a==='wn'&&b==='bp')continue
 for(const reverse of [false,true]){
  const group=new T.Group(),cam=new T.PerspectiveCamera()
  group.rotation.y=reverse?Math.PI:0
  group.add(left.actor,right.actor)
  const play=clash(group,left.actor,right.actor,[0x33ffaa,0xff44ff],reverse,[a[1],b[1]],a[0]==='w'?1:-1)
  for(const s of [0,.25,.71,1.075,1.29,1.48,1.67,1.8,2.3]){
   for(const [i,f] of [left,right].entries()){
    f.actor.position.set(i?.85:-.94,.03,0)
    f.actor.rotation.set(0,i?-1.23:1.21,0,'ZXY')
    f.pose(.276,!i,'duel',0,i?a[1]:b[1])
   }
   const {gap,index,evade}=play(s,cam)
   assert.ok(Number.isFinite(gap))
   if(a[1]==='b'&&[1.29,1.48,1.67].includes(s))assert.ok(gap<.00001)
   if(a[1]==='n'){
    const p=left.actor.position,q=right.actor.position
    if(s===.71)assert.ok(p.y>.45&&Math.abs(p.z)>.6)
    if(s===1.48)assert.ok(p.x>q.x+.8)
    if(s===2.3)assert.ok(p.x<q.x&&Math.abs(p.z)<.001)
   }
   if(s===.71||s===1.48){
    const low=a[1]==='p'&&'rk'.includes(b[1])
    const aerial='nb'.includes(a[1])
    assert.equal(index,Number((s===1.48)!==(aerial||a[1]==='r'?true:low?!reverse:reverse)))
    assert.equal(evade,(aerial||low)&&index===1)
    if(evade)assert.ok(gap>.32,a+b+' clearance '+gap)
    else assert.ok(gap<.00001)
   }
  }
  left.actor.userData.height=stature[a[1]]
  right.actor.userData.height=stature[b[1]]
  const finish=finisher(left.actor,right.actor,a)
  for(const t of [.37,.455,.518,.543,.559,.621,.67]){
   for(const [i,f] of [left,right].entries()){
    f.actor.position.set(i?.85:-.94,.03,0)
    f.actor.rotation.set(0,i?-1.23:1.21,0,'ZXY')
    f.pose(t,!i,'duel',0,i?a[1]:b[1])
   }
   const title=finish(t)
   if(t===.518)assert.equal(title,titles[a])
   group.updateMatrixWorld(true)
   group.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
  const hold=grip(group,left.actor,right.actor,a,b[1])
  assert.equal(!!hold,!!holds[a[1]])
  if(hold){
   const size=right.actor.scale.clone()
   for(const t of [.33,.38,.425,.484,.52,.557]){
    left.pose(t,true,'duel',0,b[1]);right.pose(t,false,'duel',0,a[1])
    right.actor.position.set(.84,.03,0);right.actor.rotation.set(0,-1.23,0)
    const strength=hold(t)
    const links=group.children.at(-1)
    assert.equal(links.visible,t>.36&&t<.556)
    assert.ok(links.instanceMatrix.array.every(Number.isFinite))
    assert.ok(right.actor.scale.equals(size))
    if(t===.484)assert.ok(strength===1&&right.actor.position.y>.12)
    if(t===.557)assert.equal(right.actor.position.y,.03)
   }
  }
  pairs++
 }
}
console.log(pairs,'variantes de intercambio con escudo proyectado OK')
import {bastion} from './src/bastion.js'
const distance=role=>{
 const tower=bastion(geo=>new T.Mesh(geo),0x88ffff,role,false)
 const defender=new T.Group()
 tower.pose(1.72,1,defender,Array.from({length:11},()=>new T.Bone()))
 return defender.position.x
}
assert.ok(distance('p')>distance('q')&&distance('q')>distance('r'))
