import * as T from 'three'
function platform(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const g=canvas.getContext('2d')
 g.translate(512,512)
 g.fillStyle='#071126';g.fillRect(-512,-512,1024,1024)
 const tone=g.createLinearGradient(-360,0,360,0)
 tone.addColorStop(0,'#50e8ff');tone.addColorStop(.5,'#ffdb99');tone.addColorStop(1,'#d590ff')
 g.strokeStyle=g.fillStyle=tone
 for(const r of [364,375,419,428,477,486]){
  g.lineWidth=r===428?5:2;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()
 }
 g.save()
 for(let i=0;i<144;i++){
  g.rotate(Math.PI/72)
  g.fillRect(436,-2,i%6===0?34:12,3)
  if(i%12===0){
   g.lineWidth=8;g.beginPath();g.arc(0,0,397,.03,.44);g.stroke()
  }
 }
 g.restore()
 for(const x of [-201,201]){
  const shade=g.createRadialGradient(x,0,15,x,0,164)
  shade.addColorStop(0,'#000');shade.addColorStop(.6,'#010410');shade.addColorStop(1,'#07112600')
  g.fillStyle=shade;g.fillRect(x-165,-165,330,330)
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export const rivals=['wn','bq']
export function showcase(boardScene,load,body,refresh){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.05,40)
 scene.environment=boardScene.environment;scene.environmentIntensity=.72
 scene.add(new T.HemisphereLight(0xe6f7ff,0x756497,1.75))
 const sun=new T.DirectionalLight(0xfff4dc,2.4)
 sun.position.set(-2,4,4);scene.add(sun)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const dials=[],actors=[]
 let ready=false,opened=0
 const base=new T.Mesh(new T.CylinderGeometry(1.84,1.68,.14,12),[new T.MeshStandardMaterial({color:0x0c1732,metalness:.68,roughness:.37}),new T.MeshBasicMaterial({map:platform()}),new T.MeshBasicMaterial({color:0x06102a})])
 base.position.y=-.1;scene.add(base)
 const rim=new T.Mesh(new T.CylinderGeometry(1.78,1.77,.018,12,1,true),new T.MeshBasicMaterial({color:0x779cff}))
 rim.position.y=-.09;scene.add(rim)
 for(const sign of [-1,1]){
  const color=sign<0?0x36deff:0xce78ff
  const light=new T.PointLight(color,6,4)
  light.position.set(1.35*sign,1.24,-.55);scene.add(light)
  const dial=new T.Group()
  dial.position.set(.78*sign,.95,-.78)
  scene.add(dial);dials.push(dial)
  for(const [radius,width,arc] of [[.94,.006,6.284],[1.02,.021,4.3],[1.08,.006,5.3],[.87,.009,2.18]]){
   const ring=new T.Mesh(new T.RingGeometry(radius,radius+width,120,1,radius*27,arc),new T.MeshBasicMaterial({color,transparent:true,opacity:.68}))
   dial.add(ring)
  }
  const ticks=new T.InstancedMesh(new T.BoxGeometry(.009,.04,.006),new T.MeshBasicMaterial({color}),90)
  for(let j=0;j<90;j++){
   const a=j*2*Math.PI/90
   ticks.setMatrixAt(j,new T.Matrix4().makeRotationZ(a).setPosition(-.985*Math.sin(a),.985*Math.cos(a),0))
  }
  dial.add(ticks)
  for(const radius of [.53,.62]){
   const pad=new T.Mesh(new T.RingGeometry(radius,radius+.012,80),new T.MeshBasicMaterial({color}))
   pad.rotation.x=-Math.PI/2;pad.position.set(.72*sign,.002,0);scene.add(pad)
  }
 }
 return {
  async open(){
   opened=performance.now()
   if(ready)return
   const models=await Promise.all(rivals.map(id=>load(id+'g')))
   if(ready||models.some(m=>!m))return
   models.forEach((data,i)=>{
    const actor=body(rivals[i]+'g',data)
    scene.add(actor);actors.push(actor)
   })
   ready=true;refresh()
  },
  paint(renderer,aspect,now){
   if(!ready)return false
   const t=reduced.matches?5:Math.max(0,(now-opened)/1000)
   const entry=T.MathUtils.smoothstep(t,0,1.55)
   cam.aspect=aspect;cam.updateProjectionMatrix()
   cam.position.set(.13*Math.sin(t*.42),1.21+.75*(1-entry),Math.max(4.32,5.85/aspect)+.9*(1-entry))
   cam.lookAt(0,.81,0)
   actors.forEach((actor,i)=>{
    const side=i?1:-1
    actor.position.set(side*(.72+.4*(1-entry)),i?.065+.046*Math.sin(2*t):.012,side*.08)
    actor.rotation.y=-side*(.53+.09*Math.sin(1.17*t)+.43*(1-entry))
    actor.pose?.(.32,false,'guard',t+i)
    dials[i].rotation.z=side*t*.17
   })
   renderer.render(scene,cam)
   return true
  }
 }
}
