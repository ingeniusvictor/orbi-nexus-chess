import {Chess} from 'chess.js'
const names={p:'Peón',n:'Caballo',b:'Alfil',r:'Torre',q:'Reina',k:'Rey'}
export function describe(m){
 if(!m)return 'Posición inicial. Las blancas juegan primero.'
 const action=m.isKingsideCastle()?'Enroque corto':m.isQueensideCastle()?'Enroque largo':names[m.piece]+' · '+m.from+' → '+m.to
 let result=m.san.includes('#')?' Jaque mate.':m.san.includes('+')?' Jaque.':''
 return action+(m.captured?' · Captura de '+names[m.captured].toLowerCase()+(m.isEnPassant()?' al paso':''):'')+(m.promotion?' · Promoción a '+names[m.promotion].toLowerCase():'')+result
}
export function danger(game,moves,lines=[]){
 const risky=new Set()
 const scratch=new Chess(game.fen())
 for(const m of moves){
  if(risky.has(m.to))continue
  scratch.move(m)
  if(!scratch.isGameOver())for(const r of scratch.moves({verbose:true})){
   if(!r.captured)continue
   const ep=r.isEnPassant()&&m.isBigPawn()&&r.to[0]===m.to[0]
   if(r.to!==m.to&&!ep)continue
   risky.add(m.to)
   lines.push({from:r.from,to:r.to,piece:r.piece,ep,after:m.to})
  }
  scratch.undo()
 }
 return risky
}
export function explain(game,m){
 const probe=new Chess(game.fen())
 probe.move(m)
 let why=''
 if(probe.isCheckmate())why='El rey rival no tiene ninguna defensa legal.'
 else if(probe.isDraw())why='La posición termina en tablas.'
 else if(m.isKingsideCastle()||m.isQueensideCastle())why='Proteges al rey y activas la torre en la misma jugada.'
 else if(probe.inCheck())why='El rival tendrá que responder al jaque.'
 else if(m.isEnPassant())why='La captura al paso solo está disponible en este turno.'
 else if(m.captured)why='Antes de capturar, comprueba si otra pieza puede responder.'
 else if(['e4','d4','e5','d5'].includes(m.to))why='Ocupas el centro y disputas espacio al rival.'
 else if('nb'.includes(m.piece)&&'18'.includes(m.from[1]))why='Desarrollas una pieza menor de la primera fila.'
 else why='Compara qué casillas controlas antes y después de mover.'
 return describe(m)+' · '+why
}
export function record(sans){
 const game=new Chess()
 const frames=[{fen:game.fen()}]
 const letters={p:'',n:'C',b:'A',r:'T',q:'D',k:'R'}
 for(const san of sans){
  const move=game.move(san)
  frames.push({fen:game.fen(),move,es:san.replace(/^[NBRQK]|(?<==)[NBRQ]/g,c=>letters[c.toLowerCase()])})
 }
 const result=game.isCheckmate()?(game.turn()==='b'?'1-0':'0-1'):game.isDraw()?'1/2-1/2':'*'
 game.header('Event','ORBI Nexus Chess','Site','ORBI','White','ORBI','Black','THE BLACKOUT','Result',result)
 return {frames,pgn:game.pgn()}
}
