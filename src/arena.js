import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function arena(scene,board,renderer,tiles){
 const room=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer)
 scene.environment=pm.fromScene(room,.055).texture
 scene.environmentIntensity=.65
 pm.dispose();room.dispose()
 const light=new T.DirectionalLight(0xfff2dc,2.6)
 light.position.set(-4,8,5);scene.add(light)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 light.castShadow=true;light.shadow.mapSize.set(1024,1024)
 Object.assign(light.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.3,far:25})
 light.shadow.camera.updateProjectionMatrix()
 light.shadow.bias=-.0004;light.shadow.normalBias=.014
}
const symbols={}
export function badge(code){
 if(!symbols[code]){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d'),light=code[0]==='w'
 ctx.fillStyle=light?'#c3fcff':'#26093c';ctx.strokeStyle=light?'#155276':'#e8acff';ctx.lineWidth=6
 ctx.beginPath();ctx.arc(64,64,59,0,2*Math.PI);ctx.fill();ctx.stroke()
 ctx.fillStyle=light?'#042038':'#f4e2ff';ctx.font='90px "Segoe UI Symbol",serif';ctx.textAlign='center'
 ctx.fillText('♟♜♞♝♛♚'['prnbqk'.indexOf(code[1])],64,95)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 symbols[code]=new T.SpriteMaterial({map,depthTest:false,depthWrite:false})
 }
 let icon=new T.Sprite(symbols[code]);icon.scale.setScalar(.63);icon.position.y=.12;icon.renderOrder=5
 return icon
}

// Materiales por bando. No se alteran las texturas originales de los GLB.
const finishes=new WeakMap()
export function finish(m,side){
 if(!m.isMesh||!m.material.isMeshStandardMaterial)return
 const src=m.material
 if(!finishes.has(src)){
  const mat=src.clone()
  mat.emissive.set(side==='w'?0x09485c:0x4d1263)
  mat.emissiveIntensity=.32
  mat.color.multiply(side==='w'?new T.Color(1.32,1.58,1.65):new T.Color(1.06,.8,1.24))
  if(m.isSkinnedMesh&&side==="w")mat.color.setRGB(.85,.91,1)
  mat.envMapIntensity=side==='w'?1:.67
  finishes.set(src,mat)
 }
 m.material=finishes.get(src)
}
export function burst(duel,color){
 const n=96,attr=new T.BufferAttribute(new Float32Array(n*6),3)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',attr)
 const mat=new T.LineBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const streaks=new T.LineSegments(geo,mat)
 streaks.owned=true;streaks.frustumCulled=false
 duel.add(streaks)
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),glow=ctx.createRadialGradient(64,64,1,64,64,64)
 glow.addColorStop(0,'white');glow.addColorStop(.16,'rgba(255,255,255,.75)');glow.addColorStop(.55,'rgba(255,255,255,.14)');glow.addColorStop(1,'transparent')
 ctx.fillStyle=glow;ctx.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(c)
 const flash=new T.Sprite(new T.SpriteMaterial({map:tex,color,blending:T.AdditiveBlending,depthWrite:false,depthTest:false}))
 flash.renderOrder=7;flash.position.set(.24,.89,0);duel.add(flash)
 return {update(t){
 const h=Math.max(0,Math.min(1,(t-.5)*3.8))
 const size=Math.max(0,1-Math.abs(t-.53)*10)
 flash.scale.set(2.65*size,1.35*size,1);flash.material.opacity=.52*size
 mat.opacity=h>0?(1-h)**2:0
 for(let i=0;i<n;i++){
 let a=i*2.4,v=.7+Math.abs(Math.cos(i*77))*2.4
 for(let j=0;j<2;j++){
 let k=Math.max(0,h-j*.12)*v
 attr.setXYZ(i*2+j,.36+Math.cos(a)*k,1+Math.sin(a)*k-h*h*.77,Math.sin(i*43)*k)
 }}
 attr.needsUpdate=true
 },dispose(){tex.dispose();flash.material.dispose()}}
}


