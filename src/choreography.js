import {MathUtils} from 'three'
// Local joint offsets. Each row is wind-up, release and defensive parry.
// Columns are torso pitch, twist, bank, leading arm, elbow and off arm.
const moves={
 n:[[-.19,-.43,.12,.34,-.19,-.25],[.13,.36,-.17,-.12,.08,.31],[.13,-.31,.16,-.41,-.27,.18]],
 p:[[.12,.29,-.06,.24,-.35,-.48],[.07,-.31,.09,.3,-.16,-1.12],[.08,.22,-.1,.06,-.2,-.58]],
 r:[[-.14,.05,0,-.86,-.17,-.87],[.15,-.2,0,.42,.28,-.55],[.14,.02,0,-.59,-.24,-.5]],
 b:[[.02,-.51,-.16,-.29,.2,.22],[-.07,.28,.18,-.45,-.13,-.5],[-.1,.35,-.19,-.36,-.17,-.18]],
 q:[[-.17,.36,.13,-.74,-.2,-.73],[-.14,-.35,-.13,-.31,-.1,-.61],[-.13,-.39,.18,-.18,-.14,-.41]],
 k:[[-.16,-.17,0,0,0,0],[.11,.11,0,0,0,0],[.08,.17,.04,0,0,0]]
}
export function exchange(id,t,attack,opponent){
 const kind=id[1],side=id[0]==='w'?1:-1
 const beat=(a,b,c,d)=>MathUtils.smoothstep(t,a,b)-MathUtils.smoothstep(t,c,d)
 const probe=beat(.22,.296,.296,.374)
 const load=beat(.292,.394,.394,.492)
 const release=beat(.403,.513,.54,.712)
 const parry=beat(.25,.327,.327,.412)
 const brace=beat(.35,.493,.516,.573)
 const shock=beat(.516,.573,.573,.715)
 const [wind,hit,block]=moves[kind]
 const high=opponent==='n'||opponent==='q'
 const [pitch,yaw,bank,arm,elbow,shield]=wind.map((v,i)=>attack?
  v*load+hit[i]*(release+.43*probe):block[i]*(parry+.73*brace))
 const tuck=kind==='n'&&attack?beat(.355,.444,.449,.518):0
 return {pitch:pitch+(attack?0:.085*brace-.11*shock),
  yaw:side*yaw,bank:side*bank,arm,elbow,shield,
  gaze:attack?-.4*side*yaw:(high?-.26:.055)*brace,
  knee:tuck,stagger:attack?0:shock}
}
// A short feint draws a response before the main dash. Both return to
// their original marks before the energy ribbons reach the shield.
export function footwork(kind,defender,t){
 const step=(a,b,c)=>MathUtils.smoothstep(t,a,b)-MathUtils.smoothstep(t,b,c)
 const feint=step(.221,.294,.376),answer=step(.264,.332,.406)
 const close=kind==='p'||kind==='n'
 const agile=defender==='n'||defender==='b'
 return {advance:feint*(close?.29:.095),pivot:feint*(close?.19:-.26),
  retreat:answer*(agile?.15:defender==='r'?.015:.07),
  sidestep:answer*(agile?.19:.04),turn:answer*(close?.25:-.17)}
}
