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
 const parent=new T.Group();parent.add(new T.Mesh(geo))
 const pose=rig(parent,key+'g'),mesh=parent.children[0]
 assert.equal(mesh.skeleton.bones.length,11)
 for(const attack of [true,false]){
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
}
console.log('11 guardianes verificados en ataque y reacción')

