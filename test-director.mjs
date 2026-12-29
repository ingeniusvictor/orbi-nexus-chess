import assert from 'node:assert/strict'
import {timeline,motion,techniques} from './src/director.js'
const signatures=new Set()
for(const kind of Object.keys(techniques)){
 let last=0
 for(let i=0;i<=500;i++){
  const t=timeline(i/500),p=motion(kind,t)
  assert(t>=last&&t<=1)
  assert(Object.values(p).every(Number.isFinite)&&p.y>=.02&&p.x<0)
  last=t
 }
 signatures.add(JSON.stringify(motion(kind,.44)))
}
assert.equal(signatures.size,6)
console.log('6 trayectorias · 3006 muestras')
import {footwork} from './src/choreography.js'
import {reaction} from './src/barrier.js'
for(const kind of Object.keys(techniques))for(const defender of Object.keys(techniques)){
 for(let i=0;i<=100;i++){
  const t=i/100,s=footwork(kind,defender,t)
  const gap=reaction(defender,t).x+s.retreat-motion(kind,t).x-s.advance
  assert.ok(gap>1.13)
  if(t>=.41)assert.ok(Object.values(s).every(v=>v===0))
 }
}
