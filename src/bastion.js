import * as T from 'three'
const ease=T.MathUtils.smoothstep
export function bastion(make,color,role,reverse){
 const weight={p:1,n:.79,b:.78,q:.63,r:.36,k:.3}[role]
 const pane=make(new T.CircleGeometry(.47,6))
 const edge=make(new T.RingGeometry(.445,.48,6))
 const wake=make(new T.RingGeometry(.88,1,48))
 for(const m of [pane,edge,wake])m.material.color.set(color)
 wake.rotation.x=-Math.PI/2
 function pose(s,i,actor,bones){
  const brace=ease(s,.28,.61)-ease(s,.89,1.27)
  const drive=ease(s,1.19,1.48)-ease(s,1.68,2.18)
  const recoil=ease(s,1.48,1.72)-ease(s,1.78,2.24)
  if(!i){
   actor.position.x+=.29*drive-.09*brace
   actor.position.z+=(reverse?-.15:.15)*drive
   bones[1].rotation.x+=.28*drive+.14*brace
   bones[5].rotation.x-=.36*brace+.28*drive
   bones[6].rotation.x+=.68*brace+.51*drive
   bones[7].rotation.x-=.65*brace
   actor.rotation.y-=.31*drive
   return 0
  }
  const push=recoil*weight
  actor.position.x+=.56*push
  actor.rotation.z-=.41*push
  bones[1].rotation.x-=.28*push
  bones[2].rotation.x-=.18*weight*(ease(s,1.54,1.76)-ease(s,1.87,2.16))
  bones[9].rotation.x-=.55*push
  bones[10].rotation.x+=.91*push
  return .21*weight*4*recoil*(1-recoil)*(1-ease(s,1.72,1.78))
 }
 function draw(s,pad){
  pane.visible=edge.visible=wake.visible=false
  if(s===undefined)return
  const guard=ease(s,.29,.614)-ease(s,.91,1.072)
  for(const m of [pane,edge]){
   m.visible=guard>0;m.position.copy(pad);m.rotation.y=1.03
   m.scale.setScalar(guard)
  }
  pane.material.opacity=.16+.46*(ease(s,.69,.72)-ease(s,.72,.88))
  const surge=ease(s,1.48,1.986)
  wake.visible=surge>0&&surge<1
  wake.position.set(.36,.038,0)
  wake.material.opacity=(1-surge)*.85
  wake.scale.setScalar(.12+surge*1.64)
 }
 return {pose,draw}
}
