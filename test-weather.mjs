import assert from 'node:assert/strict'
import * as T from 'three'
import {weather,realms,phenomena} from './src/weather.js'
const scene=new T.Scene(),update=weather(scene)
const [layer,rim]=scene.children
const hues=new Set()
assert.equal(phenomena.length,5)
for(const id of realms){
 update(id,2000,1.6,true,false)
 const peak=rim.intensity
 update(id,4000,1.6,true,false)
 assert.ok(rim.intensity<peak)
 hues.add(rim.color.getHex())
 update(id,5000,.5,true,true)
 const fixed=rim.position.clone()
 update(id,8600,.5,true,true)
 assert.ok(fixed.equals(rim.position))
 assert.equal(layer.children[0].material.uniforms.time.value,0)
 assert.equal(layer.children[0].material.uniforms.realm.value,realms.indexOf(id))
 update(id,9000,1,false,false)
 assert.equal(layer.visible,false)
 assert.equal(rim.intensity,0)
}
assert.equal(hues.size,5)
assert.equal(scene.children.length,2)
console.log('5 ambientes · luz, cambio de mundo, movimiento reducido y desactivación OK')
