import {Chess} from 'chess.js'
import {record,describe} from './study.js'
export function reviewUI(replay,flat){
 const $=id=>document.getElementById(id)
 let frames,pgn,cursor,reverse,timer
 const dialog=$('review')
 function stop(){clearInterval(timer);timer=null;$('auto').textContent='Reproducir'}
 function seek(i){
  cursor=Math.max(0,Math.min(frames.length-1,i))
  const {fen,move,es}=frames[cursor],position=new Chess(fen)
  $('timeline').value=cursor
  $('number').textContent=cursor+' / '+(frames.length-1)+(move?' · '+es:'')
  $('note').textContent=describe(move)
  $('reviewFight').hidden=flat||!move?.captured
  $('first').disabled=$('prior').disabled=cursor===0
  $('next').disabled=$('last').disabled=cursor===frames.length-1
  const board=$('diagram')
  board.replaceChildren()
  for(let i=0;i<64;i++){
   const n=reverse?63-i:i,x=n%8,y=n>>3,s='abcdefgh'[x]+(8-y),p=position.get(s),cell=document.createElement('div')
   cell.className=(x+y)%2?'dim':'lit'
   if(move?.from===s||move?.to===s)cell.classList.add('recent')
   if(p){
    cell.classList.add(p.color)
    if(position.inCheck()&&p.color===position.turn()&&p.type==='k')cell.classList.add('check')
    cell.textContent='♟♞♝♜♛♚'['pnbrqk'.indexOf(p.type)]
   }
   cell.dataset.rank=i%8?'':s[1]
   cell.dataset.file=i>=56?s[0]:''
   board.append(cell)
  }
  if(cursor===frames.length-1)stop()
 }
 for(const [id,delta] of [['first',-Infinity],['prior',-1],['next',1],['last',Infinity]])$(id).onclick=()=>{stop();seek(cursor+delta)}
 $('timeline').oninput=e=>{stop();seek(+e.target.value)}
 $('auto').onclick=()=>{
  if(timer)return stop()
  if(cursor===frames.length-1)seek(0)
  $('auto').textContent='Pausa'
  timer=setInterval(()=>seek(cursor+1),1150)
 }
 dialog.onclose=stop
 $('reviewFight').onclick=async()=>{
  stop()
  const {move:m}=frames[cursor]
  dialog.close()
  await replay(m.color+m.piece,(m.color==='w'?'b':'w')+m.captured,m.to)
  if(!dialog.open)dialog.showModal()
 }
 $('export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([pgn],{type:'application/x-chess-pgn'}))
  const link=document.createElement('a');link.href=url;link.download='ORBI-Nexus-Chess.pgn';link.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
 }
 return (moves,flip)=>{
  ;({frames,pgn}=record(moves));reverse=flip
  $('timeline').max=frames.length-1
  $('auto').disabled=frames.length===1
  seek(frames.length-1);dialog.showModal()
 }
}
