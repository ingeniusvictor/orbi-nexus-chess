// Radians in local bone space. Heavy armour turns from the torso.
const traits={
 // tempo, head sweep, lean, twist, guard, recoil, gesture
 wn:[2.7,.21,.09,-.19,.83,.82,'Impulso de KINETRIX'],
 bn:[2.1,.26,.12,.22,.72,1.1,'Desafío de Fracture Rider'],
 wp:[2.5,.24,.035,-.08,.99,.87,'Saludo de SEED'],
 bp:[1.85,.13,.078,.15,1.17,.73,'Muralla de Null Seed'],
 wr:[1.18,.09,.025,-.05,.56,.57,'Anclaje ORBI'],
 br:[1.47,.12,.064,.13,.6,.55,'Bastión Null'],
 wb:[1.62,.19,.018,-.12,.46,.94,'Foco del alfil'],
 bb:[2.25,.22,.084,.16,.8,1.13,'Acecho del alfil'],
 wk:[1.07,.12,.01,-.07,.34,.59,'Juramento de GAIA'],
 bk:[1.32,.09,.05,.11,.4,.6,'Dominio de Null GAIA'],
 wq:[1.83,.23,.032,-.18,.46,.92,'Ascensión de QUANTUM'],
 bq:[1.55,.25,.025,.18,.42,.92,'Órbita de Null QUANTUM']
}
export const gesture=id=>traits[id][6]
export function character(id,t,action,seconds){
 const [tempo,sweep,lean,twist,guard,recoil]=traits[id]
 const phase=tempo*seconds
 const idle=action==='idle'||action==='guard'
 const salute=action==='victory'?Math.sin(Math.PI*t)**2:0
 const focus=action==='guard'?1:0
 const breath=idle?Math.sin(phase):0
 const scan=idle?Math.sin(phase*.53)*Math.cos(phase*.16):0
 let tilt=lean*(idle?1:0)+.028*breath,turn=twist*(focus+.25*scan),head=scan*sweep,chin=-tilt*.45,arm=0,shield=0,bank=0
 switch(id){
  case 'wn':tilt-=.14*salute;turn-=.27*salute;arm=.86*salute;bank=-.08*salute;break
  case 'bn':turn+=.44*salute;tilt+=.16*salute;head-=.24*salute;break
  case 'wp':arm=1.03*salute;chin-=.14*salute;turn-=.16*salute;break
  case 'bp':shield=.5*salute;turn+=.38*salute;tilt+=.11*salute;break
  case 'wr':arm=.65*salute;shield=.61*salute;tilt-=.16*salute;break
  case 'br':turn+=.33*salute;tilt+=.24*salute;head-=.15*salute;break
  case 'wb':tilt+=.21*salute;chin+=.12*salute;break
  case 'bb':bank=-.14*salute;turn-=.33*salute;head+=.17*salute;break
  case 'wk':tilt+=.19*salute;chin-=.09*salute;break
  case 'bk':turn+=.24*salute;tilt-=.12*salute;break
  case 'wq':turn-=.29*Math.sin(2*Math.PI*t)*salute;chin-=.21*salute;bank=-.14*salute;arm+=.49*salute;break
  case 'bq':turn+=.31*Math.sin(2*Math.PI*t)*salute;chin-=.25*salute;bank=.11*salute;break
 }
 const hover=id==='wq'||id==='bq'||id==='wb'||id==='bb'
 return {tilt,turn,head,chin,arm,shield,bank,guard,recoil,lift:hover?.075+.04*breath+.14*salute:0}
}
