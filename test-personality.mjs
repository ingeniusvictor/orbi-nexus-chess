import assert from 'node:assert/strict'
import {labels} from './src/rig.js'
import {character,gesture} from './src/personality.js'
const ids=Object.keys(labels)
assert.equal(ids.length,12)
assert.equal(new Set(ids.map(gesture)).size,ids.length)
const poses=new Set()
for(const id of ids){
 for(const action of ['idle','guard','victory']){
  for(let i=0;i<=60;i++){
   const pose=character(id,i/60,action,i/30)
   assert.ok(Object.values(pose).every(Number.isFinite),id+' '+action)
  }
 }
 const start=character(id,0,'victory',0)
 const peak=character(id,.5,'victory',1)
 const end=character(id,1,'victory',2)
 const keys=['tilt','turn','head','chin','arm','shield','bank','lift']
 assert.ok(keys.every(k=>Math.abs(end[k]-start[k])<1e-8),id)
 assert.ok(keys.some(k=>Math.abs(peak[k]-start[k])>.08),id)
 poses.add(JSON.stringify(keys.map(k=>peak[k])))
}
assert.equal(poses.size,ids.length)
console.log('12 gestos distintos y regreso a postura base OK')
