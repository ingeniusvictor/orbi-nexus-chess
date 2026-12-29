import * as T from 'three'
export function victory(stage,title,subtitle){
 stage.querySelector('.victory')?.remove()
 const el=document.createElement('div')
 el.className='victory'
 el.setAttribute('role','status')
 const caption=document.createElement('small')
 caption.textContent=subtitle
 const h=document.createElement('div')
 h.textContent=title
 el.append(caption,h)
 for(let j=0;j<32;j++){
  const p=document.createElement('span')
  p.style.setProperty('--x',Math.cos(j*2.4)*(80+3*j)+'px')
  p.style.setProperty('--y',Math.sin(j*2.4)*(70+2*j)+'px')
  el.append(p)
 }
 stage.append(el)
 setTimeout(()=>el.remove(),2800)
}
export function signature(duel,kind,color){
 const make=(geometry,mat)=>{
  const o=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,...mat}))
  o.owned=true;duel.add(o);return o
 }
 const runes=Array.from({length:kind==='n'?14:8},(_,j)=>make(
 kind==='r'?new T.BoxGeometry(.095,.46,.095):kind==='p'?new T.RingGeometry(.34,.37,6):new T.OctahedronGeometry(.055),{side:T.DoubleSide}))
 return (t,l,r)=>{
 const charge=T.MathUtils.smoothstep(t,.21,.42),fade=1-T.MathUtils.smoothstep(t,.54,.73)
 const u=T.MathUtils.smoothstep(t,.39,.57)
 runes.forEach((m,j)=>{
  const a=j*2*Math.PI/runes.length+t*4
  m.visible=t>.2&&t<.74
  m.material.opacity=.85*charge*fade
  if(kind==='n'){
   m.position.set(l.position.x-.11-j*.065,.83+l.position.y+.26*Math.sin(j*2.3+9*t),.23*Math.cos(a*3))
   m.scale.set(3+u*4,.65,.65)
  }else if(kind==='r'){
   m.position.set(r.position.x+.66*Math.cos(a),u*.58,.66*Math.sin(a))
   m.scale.y=3*u*fade
  }else if(kind==='p'){
   m.rotation.set(0,Math.PI*.39,t*3)
   m.position.set(l.position.x+.32+j*.025,.71,0)
   m.scale.setScalar(.48+.12*j)
  }else{
   const rad=.7*(1-u)+.05
   m.position.set(l.position.x+.35+u*(r.position.x-l.position.x-.35),.97+rad*Math.sin(a),rad*Math.cos(a))
   m.rotation.set(a,t*8,a)
   m.scale.set(1,3,1)
  }
 })
 }
}
