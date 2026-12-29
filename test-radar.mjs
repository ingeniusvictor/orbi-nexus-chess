import assert from 'node:assert/strict'
import {Chess} from 'chess.js'
import {danger} from './src/study.js'
import {checkLines,defenses} from './src/radar.js'
const g=new Chess()
for(const m of ['e4','e5','f4','exf4','Nf3','Qh4+'])g.move(m)
assert.deepEqual(checkLines(g),[{from:'h4',to:'e1',piece:'q'}])
assert.match(defenses(g),/bloquear/)
assert.match(defenses(g),/capturar/)
const double=new Chess('4r2k/8/8/8/1b6/8/8/4K3 w - - 0 1')
assert.equal(checkLines(double).length,2)
assert.equal(defenses(double),'mover el rey')
const ep=new Chess('7k/8/8/8/3p4/8/4P3/K7 w - - 0 1')
const fen=ep.fen(),lines=[]
assert.ok(danger(ep,ep.moves({square:'e2',verbose:true}),lines).has('e4'))
assert.ok(lines.some(l=>l.ep&&l.after==='e4'&&l.to==='e3'&&l.from==='d4'))
assert.equal(ep.fen(),fen)
console.log('Radar · jaque, defensa, jaque doble y captura al paso OK')
