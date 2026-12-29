import assert from 'node:assert/strict'
import {Chess} from 'chess.js'
import {choose} from './src/engine.js'
import {rivals,profile,preference} from './src/rivals.js'
const fork=new Chess('7k/3q1r2/8/8/8/3N4/8/7K w - - 0 1')
const target=fork.moves({verbose:true}).find(m=>m.to==='e5')
assert.equal(preference('quantum',target,fork),55)
for(const i of [0,1,2,3,9,-1,'4'])assert.equal(profile(i),undefined)
for(let i=0;i<5;i++){
 const id=i+4
 assert.equal(profile(id)[3],i+1)
 assert.equal(choose(['f3','e5','g4'],500,id),'Qh4#')
 assert.equal(choose(['e4','e5','Bc4','Nc6','Qh5','Nf6'],500,id),'Qxf7#')
 const game=new Chess()
 for(const san of ['d4','d5','c4'])game.move(san)
 assert.ok(game.moves().includes(choose(game.history(),110,id)))
}
assert.equal(new Set(rivals.map(r=>r[0])).size,5)
console.log('Cinco perfiles · jugadas legales y mates con ambos colores OK')
