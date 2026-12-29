import assert from 'node:assert/strict'
import * as T from 'three'
import {flight,compression,ground} from './src/ground.js'
import {motion} from './src/director.js'
assert.equal(flight(.36),0)
assert.equal(flight(.516),0)
assert.ok(Math.abs(flight(.438)-1)<1e-8)
assert.equal(compression(.54),1)
assert.equal(compression(.63),0)
const scene=new T.Group(),actor=new T.Group()
const show=ground(scene,0xff9911),plane=scene.children[0],u=plane.material.uniforms
for(let i=0;i<=1000;i++){
 const t=i/1000,p=motion('n',t)
 actor.position.set(p.x,p.y,p.z)
 show(actor,t,'n',false)
 assert.equal(u.centre.value.x,p.x)
 assert.equal(u.centre.value.y,p.z)
 assert.ok(u.height.value>=0&&u.height.value<=.681)
 if(t>=.516)assert.equal(u.height.value,0)
 if(t<=.516)assert.equal(u.phase.value,0)
}
show(actor,.56,'n',false)
assert.ok(u.phase.value>0&&u.phase.value<1)
show(actor,.56,'n',true)
assert.equal(u.phase.value,0)
actor.scale.setScalar(0)
show(actor,.56,'n',false)
assert.equal(plane.visible,false)
console.log('Vuelo, aterrizaje y sombras · 1001 muestras OK')
