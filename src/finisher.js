import * as T from 'three'
const ease=T.MathUtils.smoothstep
export const titles={
 wp:'Ariete solar',bp:'Ariete del vacío',wn:'Talón meteórico',bn:'Quiebre orbital',
 wb:'Corte de luz',bb:'Corte umbrío',wr:'Martillo de plasma',br:'Martillo de colapso',
 wk:'Sentencia de GAIA',bk:'Sentencia del eclipse',bq:'Colapso orbital'
}
// Add offsets to the freshly sampled duel pose. Carry the direction of
// the strike through the victim's shoulders before transferring to the fall.
export function finisher(left,right,id){
 const bones=o=>o.getObjectByProperty('isSkinnedMesh',true).skeleton.bones
 const a=bones(left),b=bones(right),role=id[1],side=id[0]==='w'?1:-1
 const weight=1.16/right.userData.height
 return t=>{
  if(t<=.37||t>=.67)return
  const beat=(x,y,z,w)=>ease(t,x,y)-ease(t,z,w)
  const load=beat(.37,.455,.455,.511)
  const drive=beat(.451,.518,.531,.621)
  const follow=beat(.518,.553,.553,.67)
  const snap=beat(.518,.543,.543,.595)*weight
  const lag=beat(.53,.559,.559,.62)*weight
  const turn=drive+.35*follow
  switch(role){
   case 'p':
    left.position.x+=.115*drive-.09*load
    left.rotation.z+=.17*load-.13*drive
    a[7].rotation.x-=.65*drive;a[8].rotation.x+=.26*drive
    a[1].rotation.y-=.48*turn
    b[1].rotation.x-=.29*snap
    break
   case 'n':
    left.position.x+=.095*drive
    left.position.y+=.28*beat(.409,.478,.484,.53)
    a[5].rotation.x-=.89*load+1.05*drive
    a[6].rotation.x+=1.09*load-.2*drive
    a[1].rotation.x-=.31*drive
    b[1].rotation.x+=.42*snap
    break
   case 'b':
    left.position.z+=side*(.32*drive-.18*load)
    a[1].rotation.y+=side*(.74*turn-.51*load)
    a[3].rotation.z+=side*(.83*load-.46*turn)
    right.rotation.y-=side*.51*snap
    b[1].rotation.z+=side*.28*snap
    break
   case 'r':
    for(const j of [3,7])a[j].rotation.x-=.86*load-.27*follow
    a[1].rotation.x+=.29*drive-.21*load
    b[1].rotation.x+=.47*snap
    break
   case 'k':
    a[1].rotation.x+=.23*turn-.21*load
    a[1].rotation.y-=.37*load
    b[1].rotation.x-=.23*snap
    right.rotation.z-=.16*snap
    break
   case 'q':
    a[7].rotation.z+=.72*load-.28*drive
    a[1].rotation.y+=.56*turn
    right.rotation.y+=.48*drive+.36*follow
    b[1].rotation.z-=.32*snap
  }
  b[2].rotation.x-=.17*lag
  b[2].rotation.y+=side*.21*lag
  // Shoulder opens first, then the elbow folds as the plate breaks away.
  const brace=beat(.527,.55,.556,.615)*weight
  const fold=beat(.537,.568,.577,.64)*weight
  b[3].rotation.z-=.38*lag
  b[4].rotation.x-=.62*fold
  b[7].rotation.z+=.32*brace
  b[8].rotation.x-=.45*fold
  if(t>=.448&&t<.596)return titles[id]
 }
}
