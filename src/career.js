import {profile,rivals} from './rivals.js'
export const ranks=[[0,'Chispa'],[80,'Pulso'],[220,'Órbita'],[450,'Estrella'],[800,'Supernova'],[1250,'Nexus']]
export const emblems=['Raíz de GAIA','Perla de HYDRO','Llama de TERMO','Prisma de FOTON','Vórtice de QUANTUM']
export function record(data,id,ai,human,game){
 const rival=profile(ai)
 if(!id||!rival||!game.isGameOver()||data.last===id)return null
 const key=rival[0],stats=data[key]??={win:0,loss:0,draw:0}
 const result=game.isDraw()?'draw':game.turn()===human?'loss':'win'
 const first=result==='win'&&!stats.win
 const points=result==='win'?30+10*rival[3]+(first?50:0):result==='draw'?15:5
 stats[result]++
 data.xp=(data.xp||0)+points
 data.last=id
 data.finalPosition=game.fen()
 data.receipt=(first?'✦ '+emblems[ai-4]+' · ':'')+'+'+points+' XP'
 return data.receipt
}
export function summarize(data,progress,lessons){
 const {worlds,seals}=progress
 const xp=(data.xp||0)+lessons*10+worlds*25+seals*40
 const level=ranks.filter(([limit])=>xp>=limit).length-1
 const [base,name]=ranks[level],next=ranks[level+1]
 const totals={win:0,draw:0,loss:0}
 const badges=rivals.map(([key])=>{
  for(const result of Object.keys(totals))totals[result]+=data[key]?.[result]||0
  return !!data[key]?.win
 })
 return {xp,name,base,next,totals,badges,achievements:[
  ['Primer pulso',totals.win>=1],['Academia completa',lessons===10],
  ['Cinco mundos',worlds===5],['Guardián del Nexus',seals===5],
  ['Maestría multiversal',badges.every(Boolean)]
 ]}
}
export function showProfile(data,campaign,lessons,stored){
 const $=id=>document.getElementById(id)
 const {xp,name,base,next,totals,badges,achievements}=summarize(data,campaign,lessons)
 $('rankName').textContent=name+' · '+xp+' XP'
 $('rankMeter').max=next?next[0]-base:1
 $('rankMeter').value=next?xp-base:1
 $('nextRank').textContent=next?'Faltan '+(next[0]-xp)+' XP para '+next[1]:'Rango máximo'
 const plural=(n,word)=>n+' '+word+(n===1?'':'s')
 $('careerStats').textContent=plural(totals.win,'victoria')+' · '+totals.draw+' tablas · '+plural(totals.loss,'derrota')
 $('careerPath').textContent=lessons+'/10 misiones · '+campaign.worlds+'/5 mundos · '+campaign.seals+'/5 sellos'
 $('emblems').replaceChildren(...rivals.map(([key],i)=>{
  const row=document.createElement('div'),label=document.createElement('strong'),score=document.createElement('span')
  const s=data[key]
  label.textContent=badges[i]?'✦ '+emblems[i]:'◇ '+key.toUpperCase()
  score.textContent=(s?.win||0)+' / '+(s?.draw||0)+' / '+(s?.loss||0)
  row.classList.toggle('earned',badges[i])
  row.append(label,score)
  return row
 }))
 $('achievements').replaceChildren(...achievements.map(([label,unlocked])=>{
  const tag=document.createElement('span')
  tag.classList.toggle('earned',unlocked)
  tag.textContent=(unlocked?'✓ ':'◇ ')+label
  return tag
 }))
 $('careerStorage').textContent=stored?'Progreso guardado en este navegador.':'No se pudo guardar el progreso local.'
 $('career').showModal()
}
