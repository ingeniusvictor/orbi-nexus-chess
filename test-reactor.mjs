import assert from 'node:assert/strict'
import * as T from 'three'
import {nexus} from './src/nexus.js'
import {palettes} from './src/reactor.js'
const motion={matches:false}
globalThis.matchMedia=()=>motion
globalThis.document={body:{dataset:{world:'gaia'}}}
const board=new T.Group()
const tiles=['a1','b1'].map((name,i)=>{
 const tile=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
 tile.name=name;tile.position.x=i;board.add(tile);return tile
})
const update=nexus(board,tiles)
const state={fixed:new Set(['a1']),key:'start'}
for(const world of Object.keys(palettes)){
 document.body.dataset.world=world
 update(0,'a1',false,state)
 update(446,'a1',false,state)
 assert.equal(tiles[0].position.y,-.085)
 assert.ok(tiles[1].position.y>-.01)
 assert.equal(update(500,'a1',true,state),false)
 assert.equal(tiles[1].position.y,-.085)
}
motion.matches=true
assert.equal(update(600,'b1',false,state),false)
assert.equal(tiles[1].position.y,-.085)
console.log('5 mundos · anclaje, onda, vista táctica y movimiento reducido OK')
