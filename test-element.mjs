import assert from 'node:assert/strict'
import {Group} from 'three'
import {elements,cast} from './src/element.js'
import {motion} from './src/director.js'
import {labels} from './src/rig.js'
const paths=new Set()
for(const id of [...Object.keys(labels),'wq']){
 const group=new Group(),update=cast(group,id)
 const mesh=group.children[0],attr=mesh.geometry.attributes.position
 for(let i=0;i<=100;i++){
  const t=i/100
  update(t,{position:motion(id[1],t)},{position:{x:.77,y:.03}})
  assert.equal(mesh.visible,t>.31&&t<.63)
  if(mesh.visible)assert.ok(attr.array.every(Number.isFinite))
  if(i===47)paths.add(attr.array.join(','))
  if(i===52)assert.ok(Math.abs(attr.getX(242)-.63)<.001)
 }
 assert.ok(mesh.owned)
 assert.ok(elements[id][0])
}
assert.equal(paths.size,12)
console.log('12 trayectorias elementales verificadas')
