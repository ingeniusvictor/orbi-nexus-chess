import {resonance} from './resonance.js'
import {relative} from './stature.js'
import * as T from 'three'
const ease=T.MathUtils.smoothstep
export function counterPose(attacker,defender,u,pivot=false){
 const beat=(a,b,c,d)=>ease(u,a,b)-ease(u,c,d)
 const wind=beat(.01,.22,.22,.35),drive=beat(.22,.39,.49,.76)
 const catchArm=beat(.235,.408,.48,.69)
 const rebound=beat(.445,.55,.55,.78)
 const close='pn'.includes(defender),jump=!pivot&&attacker==='n',heavy='kr'.includes(attacker)
 const slip=pivot||'bq'.includes(attacker)?beat(.26,.425,.57,.848):0
 const f=T.MathUtils.clamp((u-.274)/.4,0,1)
 const leap=jump?4*f*(1-f):0
 const reset=beat(.65,.79,.79,1)
 return {pivot,slip,wind,drive,catchArm,rebound,leap,reset,jump,heavy,close,
  dx:.17*wind-(close?.61:.26)*drive+.17*rebound,
  dy:defender==='n'?.28*beat(.21,.327,.327,.444):'bq'.includes(defender)?.24*wind:0,
  ax:pivot?.26*slip-.09*reset:jump?.23*leap-.14*reset:-(heavy?.095:.29)*rebound+.07*catchArm,
  ay:.76*leap,az:pivot?-.91*slip:jump?.15*leap:heavy?0:-.21*rebound-.65*slip,
  pitch:jump?-.32*leap:.16*catchArm-.27*rebound,
  bank:jump?-.19*leap:.14*catchArm-.15*rebound}
}
export function counter(group,attacker,defender,color,enemy,id,pivot=false){
 const bloom=resonance(group,id, color)
 function make(geo,tone){
  const mat=new T.MeshBasicMaterial({color:tone,transparent:true,depthWrite:false,side:T.DoubleSide})
  const mesh=new T.Mesh(geo,mat)
  mesh.owned=true;mesh.visible=false;group.add(mesh);return mesh
 }
 const from=new T.Vector3(),orientation=new T.Quaternion()
 const saved=new Map()
 function blendPose(actor,attack,u,p,mix){
  if(!actor.pose||mix===0)return
  let state=saved.get(actor)
  if(!state){
   const joints=actor.getObjectByProperty('isSkinnedMesh',true)?.skeleton.bones||[]
   state=joints.map(b=>[b,new T.Quaternion()])
   saved.set(actor,state)
  }
  for(const [b,q] of state)q.copy(b.quaternion)
  actor.pose(.28,attack,'counter',u,p)
  if(mix<1)for(const [b,q] of state)b.quaternion.slerp(q,1-mix)
 }
 const guard=make(new T.RingGeometry(.37,.4,6),color)
 const glass=make(new T.CircleGeometry(.37,6),color)
 const shot=make(new T.OctahedronGeometry(1),enemy)
 const edge=make(new T.TorusGeometry(.155,.019,5,36),0xfff2da)
 const flare=make(new T.RingGeometry(.94,1,40),color)
 const all=[guard,glass,shot,edge,flare]
 return (u,l,r,cam,t)=>{
  for(const m of all)m.visible=false
  if(u===undefined)return bloom(u,shot,t,r)
  const p=counterPose(attacker,defender,u,pivot)
  l.position.add(new T.Vector3(p.ax,p.ay,p.az))
  r.position.add(new T.Vector3(p.dx,p.dy,0))
  l.rotation.z+=p.bank;l.rotation.y-=1.12*p.slip;l.rotation.y+=p.leap*.9-.23*p.catchArm
  r.rotation.z+=.21*p.drive-.15*p.wind-.19*p.rebound
  r.rotation.y+=.42*p.wind-.26*p.drive
  const mix=ease(u,0,.14)-ease(u,.81,1)
  blendPose(l,true,u,p,mix)
  blendPose(r,false,u,p,mix)
  const evade=pivot||p.jump||'bq'.includes(attacker)
  const y=(p.jump?.37:defender==='b'?1.12:.88)*relative(attacker)
  const hit=.445
  const approach=ease(u,.272,hit),away=ease(u,hit,.668)
  const charge=ease(u,.075,.27)-ease(u,.57,.658)
  const x=T.MathUtils.lerp(r.position.x-.18,-.39,approach)
  shot.visible=edge.visible=charge>0
  shot.position.set(x+(evade?-1.45:.64)*away,y+p.dy*(1-approach)+(evade?0:1.45*away),.15)
  shot.scale.set(p.close?.23:.36,.089,.085).multiplyScalar(charge)
  shot.rotation.z=evade?0:away*1.25
  edge.position.copy(shot.position);edge.rotation.set(.35,u*11,u*4);edge.scale.setScalar(charge)
  for(const m of [guard,glass]){
   m.visible=!evade&&p.catchArm>0
   m.position.set(-.39-.12*p.rebound,y,.15)
   m.rotation.set(0,-1.04,u*.8)
   m.scale.setScalar(p.catchArm*(p.heavy?1.32:1))
   m.material.opacity=m===glass?.2:.95
  }
  flare.visible=!evade&&away>0&&away<1
  flare.position.set(-.39,y,.15);flare.scale.setScalar(.08+.52*away)
  flare.material.opacity=(1-away)**2
  bloom(u,shot,t,r)
  const angle= Math.sin(Math.PI*u)
  const offset=new T.Vector3(-.32*angle+.94*p.slip,1.08+.24*p.leap+.86*p.slip,4.6*Math.max(1,1.3/cam.aspect))
  from.copy(cam.position);orientation.copy(cam.quaternion)
  cam.position.copy(group.localToWorld(offset))
  cam.lookAt(group.localToWorld(new T.Vector3(-.05,.82+.31*p.leap,0)))
  const restore=ease(u,.64,1)
  cam.position.lerp(from,restore);cam.quaternion.slerp(orientation,restore)
 }
}

// Clone only materials for the defeated guardian. World-space fragments
// retain their animated pose while the luminous front passes through them.
export function dissolve(actor,color,core=color,role='p',low=false){
 const centers=[new T.Vector3(9,9,9),new T.Vector3(9,9,9)],clock={value:-1}
 const wear={value:new T.Vector3()}
 const fracture={value:0},plasma={value:new T.Color(core)}
 const materials=[],front={value:-2},tint={value:new T.Color(color)}
 actor.traverse(m=>{
  if(!m.isMesh||!m.material?.isMeshStandardMaterial)return
  const mat=m.material=m.material.clone()
  materials.push(mat)
  mat.customProgramCacheKey=()=> 'orbi-breakup-v6'
  mat.onBeforeCompile=s=>{
   s.uniforms.wearState=wear
   s.uniforms.lowHit={value:low}
   s.uniforms.plateCenters={value:centers};s.uniforms.damageAge=clock
   s.uniforms.breakType={value:"pnbrkq".indexOf(role)};s.uniforms.fracture=fracture;s.uniforms.plasmaTint=plasma
   s.uniforms.cutHeight=front;s.uniforms.cutTint=tint
   s.vertexShader='varying vec3 shellPoint;varying vec3 arenaPoint;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nshellPoint=position;arenaPoint=(modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader='varying vec3 shellPoint;varying vec3 arenaPoint;uniform bool lowHit;uniform vec3 wearState;uniform vec3 plateCenters[2];uniform float damageAge;uniform int breakType;uniform vec3 plasmaTint;uniform float fracture;uniform float cutHeight;uniform vec3 cutTint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    // Rest-space scars stay attached to the moving armour. The initial
    // heat fades, but each scar survives until the end of this duel.
    if(wearState.x+wearState.y>0.){
     vec2 uvScar=vec2(shellPoint.x+.22*shellPoint.z,shellPoint.y);
     for(int j=0;j<2;j++){
      float force=j==0?wearState.x:wearState.y;
      vec2 d=uvScar-(lowHit?vec2(.14,.30):(j==0?vec2(.19,.56):vec2(-.04,.62)));
      float radius=length(d);
      float angle=atan(d.y,d.x+.000001);
      float edge=abs(sin(angle*3.+radius*12.+.38*sin(radius*120.)))*radius;
      float zone=1.-smoothstep(force*.20,force*.31+.001,radius);
      float split=1.-smoothstep(.001,.009,edge);
      outgoingLight*=1.-zone*force*.63;
      outgoingLight+=plasmaTint*zone*split*force*(1.7+3.*wearState.z);
     }
    }
    // Bind the fissures to rest coordinates so they bend with the armour.
    if(fracture>0.){
     vec2 delta=vec2(shellPoint.x+.38*shellPoint.z,shellPoint.y-.57);
     float radius=length(delta);
     float angle=atan(delta.y,delta.x+.00001);
     float bend=.34*sin(48.*radius+angle*3.)+.14*sin(109.*radius);
     float seam=abs(sin(4.*angle+bend))*max(radius,.033);
     float split=abs(sin(7.*angle-bend+radius*9.))*max(radius,.033);
     float path=min(seam,split+.003);
     // The fracture follows the strike in bind space, including during recoil.
     if(breakType==1)path=min(path*1.55,abs(delta.x+.17*delta.y+.015*bend));
     if(breakType==2)path=min(path*2.,abs(delta.y-.68*delta.x+.005*bend));
     if(breakType==3)path=min(path,abs(delta.y+.09+.022*bend));
     if(breakType==4)path=min(path,abs(abs(delta.x)-.22*radius-.024*bend));
     if(breakType==5)path=min(path*1.7,abs(radius-.18-.024*sin(3.*angle+radius*26.)));
     float reach=1.-smoothstep(fracture*.53,fracture*.53+.05,radius);
     float glow=1.-smoothstep(.001,.015,path);
     outgoingLight=mix(outgoingLight,plasmaTint*2.6+vec3(.25),reach*glow);
    }
    for(int i=0;i<2;i++){
     float age=damageAge-(i==0?.085:.185);
     if(age>=0.){
      float d=distance(shellPoint,plateCenters[i]);
      float rim=1.-smoothstep(.001,.009,abs(d-.087));
      outgoingLight=mix(outgoingLight,plasmaTint*.07,1.-smoothstep(.081,.087,d));
      outgoingLight+=plasmaTint*rim*(.65+1.7*exp(-age*6.));
     }
    }
    vec3 cell=floor(arenaPoint*29.);
    float grain=fract(sin(dot(cell,vec3(12.9898,78.233,45.164)))*4375.5453);
    float dist=arenaPoint.y+.21*grain-cutHeight;
    if(dist<0.)discard;
    outgoingLight+=cutTint*(1.-smoothstep(.0,.112,dist))*2.;
    #include <opaque_fragment>`)
  }
 })
 return {centers,active:materials.length>0,paint(t,age=(t-.518)*4,marks){
  if(marks)wear.value.copy(marks)
  else wear.value.setScalar(0)
  clock.value=age
  fracture.value=ease(age,0,.28)
  front.value=t<0?-100:-.22+2.84*ease(t,.57,.765)
  actor.visible=t<.765
 },dispose(){for(const m of materials)m.dispose()}}
}
