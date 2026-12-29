import {profile,preference} from './rivals.js'
import {Chess} from 'chess.js'
const value={p:100,n:320,b:330,r:500,q:900,k:0}
function evaluate(g){
 let score=0
 for(const row of g.board())for(const p of row)if(p){
  const x=p.square.charCodeAt(0)-97,y=p.color==='w'?+p.square[1]-1:8-p.square[1]
  const center=7-Math.abs(3.5-x)-Math.abs(3.5-y)
  const positional=p.type==='p'?y*6+center*3:p.type==='k'?(y===0&&(x===6||x===2)?36:-center*4):'nb'.includes(p.type)?center*7+(y?12:0):center
  score+=(p.color===g.turn()?1:-1)*(value[p.type]+positional)
 }
 return score
}
const priority=m=>m.san.includes('#')?100000:(m.promotion?900:0)+(m.captured?value[m.captured]*10-value[m.piece]:0)+(m.san.includes('+')?60:0)
export function choose(history,ms,ai=3){
 const rival=profile(ai)
 ms??=rival?.[4]??1150
 const game=new Chess()
 for(const san of history)game.move(san)
 const deadline=performance.now()+ms,timeout=Symbol()
 function search(depth,alpha,beta,ply){
  if(performance.now()>deadline)throw timeout
  if(game.isCheckmate())return [-100000+ply]
  if(game.isDraw())return [0]
  if(depth===0)return [evaluate(game)]
  let best=-Infinity,selected
  for(const m of game.moves({verbose:true}).sort((a,b)=>priority(b)-priority(a))){
   const bias=ply===0&&rival?preference(rival[0],m,game):0
   game.move(m)
   let score
   try{
    score=-search(depth-1,bias-beta,bias-alpha,ply+1)[0]
    if(bias&&Math.abs(score)<99000&&!game.isDraw())score+=bias
   }finally{game.undo()}
   if(score>best){best=score;selected=m.san}
   alpha=Math.max(alpha,best)
   if(alpha>=beta||best>=99999-ply)break
  }
  return [best,selected]
 }
 let pick=game.moves()[0]
 for(let d=1;d<=(rival?.[3]??4);d++){
  try{const [score,san]=search(d,-Infinity,Infinity,0);pick=san;if(score>99000)break}
  catch(e){if(e!==timeout)throw e;break}
 }
 return pick
}
if(typeof self!=='undefined')self.onmessage=e=>self.postMessage(Array.isArray(e.data)?choose(e.data):choose(e.data.history,undefined,e.data.ai))
