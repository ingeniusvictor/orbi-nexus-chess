import assert from 'node:assert/strict'
import * as T from 'three'
import {reaction,barrier} from './src/barrier.js'
for(const reduce of [false,true]){
 const list=[]
 const tick=barrier((g,m)=>{const o=new T.Mesh(g,m);list.push(o);return o},
 color=>new T.MeshBasicMaterial({color}),0xaa66ff,0x33ffff,reduce)
 const [shell,wire]=list
 const p=shell.geometry.attributes.position
 assert.equal(p.count/3,80)
 tick(.42)
 const before=p.array.slice()
 tick(.516)
 if(!reduce)assert.notDeepEqual(before,p.array)
 tick(.61)
 if(reduce)assert.deepEqual(before,p.array)
 else assert.notDeepEqual(before,p.array)
 for(let i=0;i<=200;i++){
  const t=i/200
  tick(t)
  assert.ok(p.array.every(Number.isFinite))
  assert.deepEqual(p.array,wire.geometry.attributes.position.array)
  for(const kind of 'pnbrqk')assert.ok(Object.values(reaction(kind,t,reduce)).every(Number.isFinite))
 }
 assert.ok(!shell.visible&&!wire.visible)
 tick(.42)
 assert.deepEqual(p.array,before)
}
assert.ok(reaction('r',.65).x<reaction('n',.65).x)
console.log('Escudo · 80 caras, 6 defensas, repetición y movimiento reducido OK')
