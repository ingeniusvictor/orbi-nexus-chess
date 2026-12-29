import {Chess} from 'chess.js'
import {danger,record,describe} from './src/study.js'
import assert from 'node:assert/strict'
const game=new Chess()
for(const m of ['e4','d5'])game.move(m)
const fen=game.fen()
assert(danger(game,game.moves({square:'e4',verbose:true})).has('d5'))
assert.equal(game.fen(),fen)
const ep=new Chess('4k3/8/8/8/3p4/8/4P3/4K3 w - - 0 1')
assert(danger(ep,ep.moves({square:'e2',verbose:true})).has('e4'))
for(const line of [['e4','d5','exd5'],['e4','a6','e5','d5','exd6'],['e4','e5','Nf3','Nc6','Bc4','Nf6','O-O'],['f3','e5','g4','Qh4#']]){
 const {frames,pgn}=record(line),other=new Chess()
 other.loadPgn(pgn)
 assert.equal(other.fen(),frames.at(-1).fen)
 assert.equal(frames.length,line.length+1)
 console.log(describe(frames.at(-1).move))
}
