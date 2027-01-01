import {character,gesture} from './personality.js'
import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {labels} from './rig.js'

export function installGallery({load,body,tips,names,flat,fx}){
 const el=id=>document.getElementById(id)
 const entry=el('galleryOpen'),dialog=el('gallery'),stage=el('showroom')
 if(flat){entry.hidden=true;return}
 const select=el('hero'),mode=el('pose'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 for(const [id,name] of Object.entries(labels)) select.add(new Option(name,id))
 let renderer,scene,camera,model,ring,lamp,request=0,seq=0,last=0,start=0,angle=-.35,drag=null,playing=false,form='g',spin=false
 function resize(){
  if(!renderer||!dialog.open||!stage.clientHeight)return
  renderer.setSize(stage.clientWidth,stage.clientHeight,false)
  camera.aspect=stage.clientWidth/stage.clientHeight
  camera.position.set(0,1.16,3.85/Math.min(1,camera.aspect))
  camera.lookAt(0,.76,0);camera.updateProjectionMatrix()
 }
 function setup(){
  renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  stage.append(renderer.domElement)
  scene=new T.Scene();camera=new T.PerspectiveCamera(31,1,.05,30)
  const room=new RoomEnvironment(),env=new T.PMREMGenerator(renderer)
  scene.environment=env.fromScene(room,.06).texture
  scene.environmentIntensity=.74
  room.dispose();env.dispose()
  const key=new T.DirectionalLight(0xffefdb,2.5)
  key.position.set(3,5,4)
  lamp=new T.DirectionalLight(0x8affff,5);lamp.position.set(-3,2,-3)
  scene.add(lamp,key,new T.HemisphereLight(0xe3f4ff,0x9288ce,1.6))
  const base=new T.Mesh(new T.CylinderGeometry(.74,.79,.11,64),new T.MeshStandardMaterial({color:0x132238,metalness:.65}))
  base.position.y=-.06;scene.add(base)
  ring=new T.Group()
  for(let i=0;i<8;i++){
   const band=new T.Mesh(new T.TorusGeometry(.72,.008,6,32,.67),new T.MeshBasicMaterial())
   band.rotation.set(-Math.PI/2,0,i*Math.PI/4);ring.add(band)
  }
  scene.add(ring)
  new ResizeObserver(resize).observe(stage)
 }
 function release(){
  if(!model)return
  model.traverse(m=>{if(m.isSkinnedMesh)m.skeleton.dispose()})
  scene.remove(model);model=null
 }
 function tick(now){
  if(!dialog.open)return
  request=requestAnimationFrame(tick)
  if(!model||document.hidden||now-last<32)return
  const dt=Math.min(.05,(now-last)*.001);last=now
  const seconds=(now-start)*.001
  if(spin&&drag===null)angle+=dt*.55
  const breath=reduced.matches?0:Math.sin(seconds*2)
  const id=select.value
  const duration=mode.value==='victory'?2.9:2.25
  if(playing&&seconds>=duration){
   playing=false;mode.value='idle'
  }
  const t=Math.max(0,Math.min(1,seconds/duration))
  const action=mode.value
  const phase=action==='hit'?(t<.68?t:.68*(1-t)/.32):t
  const pose=character(id,t,action,reduced.matches?0:seconds)
  model.pose?.(phase,action!=='hit',action==='attack'||action==='hit'?'duel':action,reduced.matches?0:seconds)
  model.rotation.y=angle+(form==='g'&&action==='victory'&&id[1]==='q'?(id==='wq'?-1:1)*Math.PI*2*t*t*(3-2*t):0)
  model.position.y=.007+(form==='g'?pose.lift:0)+(action==='attack'&&id==='wn'?.15*Math.sin(Math.PI*t):0)
  lamp.intensity=5+(action==='victory'?4*Math.sin(Math.PI*t):0)
  ring.rotation.y=angle*.2+breath*.09
  renderer.render(scene,camera)
 }
 async function choose(){
  const id=select.value,token=++seq
  release()
  start=performance.now();playing=false;mode.value='idle';mode.disabled=true
  el('heroTip').textContent=(form==='g'?gesture(id)+' · ':'')+names[id[1]]+' · '+tips[id[1]]
  el('factionTag').textContent=(id[0]==='w'?'ORBI':'THE BLACKOUT')+' / '+(form==='g'?'GUARDIÁN':'TÓTEM')
  el('swap').textContent=form==='g'?'Ver tótem':'Ver guardián'
  el('loading').textContent='Materializando…'
  const data=await load(id+form)
  if(token!==seq||!dialog.open)return
  if(!data){el('loading').textContent='No se pudo cargar el modelo';return}
  model=body(id+form,data);scene.add(model)
  if(form==='t')model.scale.setScalar(1.28/new T.Box3().setFromObject(model).getSize(new T.Vector3()).y)
  mode.disabled=form==='t'
  const color=id[0]==='w'?0x74faff:0xd58aff
  lamp.color.set(color);ring.children.forEach(m=>m.material.color.set(color))
  el('loading').textContent=''
 }
 entry.onclick=()=>{
  if(!renderer)setup()
  dialog.showModal();resize();choose()
  cancelAnimationFrame(request);request=requestAnimationFrame(tick)
 }
 select.onchange=choose
 el('swap').onclick=()=>{form=form==='g'?'t':'g';choose()}
 el('spin').onclick=()=>{spin=!spin;el('spin').textContent=spin?'Detener giro':'Girar 360°'}
 mode.onchange=()=>{playing=['attack','hit','victory'].includes(mode.value);start=performance.now();if(playing)fx('warp')}
 stage.onpointerdown=e=>{drag=e.clientX;stage.setPointerCapture(e.pointerId)}
 stage.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.013;drag=e.clientX}}
 stage.onpointerup=stage.onlostpointercapture=()=>{drag=null}
 stage.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowLeft'?-.2:.2}
 dialog.onclose=()=>{seq++;cancelAnimationFrame(request);release()}
}
