// Search budgets are ceilings, not ratings. Style scores are in centipawns.
export const rivals=[
 ['gaia','Fortaleza','Protege al rey, busca el enroque y sostiene el centro con peones.',1,300],
 ['hydro','Corriente','Desarrolla los alfiles y busca diagonales largas desde los flancos.',2,480],
 ['termo','Erupción','Presiona con jaques y capturas. Vigila las amenazas a tu rey.',3,760],
 ['foton','Iniciativa','Moviliza rápido sus piezas menores y disputa las casillas centrales.',4,1150],
 ['quantum','Bifurcación','Prefiere saltos de caballo y busca atacar dos piezas a la vez.',5,1700]
]
export const profile=ai=>Number.isInteger(ai)&&ai>=4?rivals[ai-4]:undefined
export function preference(id,m,game){
 const {piece:p,to,from,color}=m
 const y=color==='w'?+to[1]:9-to[1],file=to[0]
 const center=/^[de][45]$/.test(to)
 const develop='nb'.includes(p)&&from[1]===(color==='w'?'1':'8')
 switch(id){
 case 'gaia':
  return (m.isKingsideCastle()||m.isQueensideCastle()?65:0)+(p==='p'&&file==='d'&&y===4?36:0)+(p==='p'&&'fgh'.includes(file)&&y>=4?-30:0)+(develop?12:0)
 case 'hydro':
  return (p==='b'?26:0)+(p==='p'&&'bg'.includes(file)&&y===3?52:0)+(p==='b'&&'bg'.includes(file)&&y===2?28:0)+(develop?10:0)
 case 'termo':
  return (m.san.includes('+')?38:0)+(m.captured?23:0)+(p==='p'&&file==='e'&&y===4?35:0)
 case 'foton':
  return (develop?23:0)+(center?19:0)+(p==='n'&&file==='f'&&y===3?20:0)+(p==='q'&&game.moveNumber()<6?-28:0)
 case 'quantum':{
  if(p!=='n')return 0
  const x=file.charCodeAt(0)
  let targets=0
  for(const dx of [-2,-1,1,2])for(const sign of [-1,1]){
   const col=x+dx,row=+to[1]+sign*(3-Math.abs(dx))
   if(col<97||col>104||row<1||row>8)continue
   const victim=game.get(String.fromCharCode(col)+row)
   if(victim&&victim.color!==color&&victim.type!=='p')targets++
  }
  return (develop?22:0)+(file==='c'&&y===3?18:0)+(targets>=2?55:targets*10)
 }
 default:return 0
 }
}
