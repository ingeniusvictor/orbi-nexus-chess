import {Chess} from 'chess.js'
import assert from 'node:assert/strict'
import {record,summarize} from './src/career.js'
const game=new Chess(),data={}
assert.equal(record(data,'a',4,'b',game),null)
for(const m of ['f3','e5','g4','Qh4#'])game.move(m)
for(const ai of [0,1,2,3])assert.equal(record(data,'a',ai,'b',game),null)
assert.equal(record(data,'a',4,'b',game),'✦ Raíz de GAIA · +90 XP')
game.undo()
game.move('Qh4#')
assert.equal(record(data,'a',4,'b',game),null)
assert.equal(record(JSON.parse(JSON.stringify(data)),'a',4,'b',game),null)
assert.equal(record(data,'b',4,'b',game),'+40 XP')
assert.equal(record(data,'c',4,'w',game),'+5 XP')
const draw=new Chess('7k/8/8/8/8/8/8/4K3 w - - 0 1')
assert.equal(record(data,'d',4,'w',draw),'+15 XP')
assert.deepEqual(data.gaia,{win:2,draw:1,loss:1})
assert.equal(data.xp,150)
for(let i=5;i<=8;i++)record(data,'a'+i,i,'b',game)
const stats=summarize(data,{worlds:5,seals:5},10)
assert.equal(stats.xp,150+115*4+425)
assert.ok(stats.achievements.every(([,earned])=>earned))
assert.equal(summarize({}, {worlds:2,seals:0},3).name,'Pulso')
console.log('Perfil · premios, repetición, tablas, logros y progreso heredado OK')
