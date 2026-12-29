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
