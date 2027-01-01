// Alternating support. The leading thigh lifts first, then the shin
// swings through. Opposite shoulder and pelvis counter-rotate.
const stride={q:1,n:.69,r:.64,k:.72,b:.85,p:.86}
export function transfer(b,role,lead,trail,settle){
 const gain=stride[role]??.75
 const a=lead*gain,c=trail*gain,d=settle*gain
 const turn=.24*(a-c),roll=.095*(a-c)
 b[0].rotation.y+=turn
 b[0].rotation.z+=roll
 b[1].rotation.y-=turn*.72
 b[1].rotation.z-=roll*.82
 b[1].rotation.x+=.105*d
 b[2].rotation.x-=.074*d
 for(const side of [-1,1]){
  const i=side<0?5:9
  const lift=side<0?c:a,brace=side<0?a:c
  const flex=.66*lift+.15*brace+.31*d
  const bend=.91*lift+.32*brace+.63*d
  b[i].rotation.x-=flex
  b[i+1].rotation.x+=bend
  b[i].rotation.z+=side*(.18*lift+.081*d)-roll*.65
  b[side<0?11:12].rotation.x+=flex-bend+.16*lift
  b[side<0?3:7].rotation.x+=.21*(lift-brace)
 }
}
