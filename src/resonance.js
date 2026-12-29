import * as T from 'three'
import {elements} from './element.js'
import {stature} from './stature.js'
const ease=T.MathUtils.smoothstep
// A single instanced mesh serves the counter and the capture. Absolute time
// keeps the spiral intact when playback is paused or frames are skipped.
export function resonance(group,id,energy){
 const [,core,edge]=elements[id],role=id[1],sign=id[0]==='w'?1:-1
 const shards=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending
 }),84)
 shards.owned=true;shards.frustumCulled=false;group.add(shards)
 const o=new T.Object3D(),c=new T.Color()
 function put(i,x,y,z,length,width,angle,tint){
  o.position.set(x,y,z);o.rotation.set(0,0,angle);o.scale.set(length,width,width)
  o.updateMatrix();shards.setMatrixAt(i,o.matrix);shards.setColorAt(i,c.set(tint))
 }
 return (u,shot,t,r)=>{
  shards.visible=false
  if(u!==undefined&&shot.visible){
   shards.count=30;shards.material.opacity=.9
   const {x,y,z}=shot.position,scale=shot.scale.y/.089
   for(let i=0;i<30;i++){
    const f=(i%10)/10,j=Math.floor(i/10)-1,a=sign*(u*25-f*5)+j*2.094
    let dx=f*.68,dy=0,dz=0,len=.072,w=.016,rot=0
    switch(role){
     case 'p': // Bloom or contracting void thorns
      dx=f*.41;dy=j*f*(sign>0?.32:.16);rot=j*sign*.39;len=.11*(1-f);break
     case 'n': // Three swept kinetic wakes
      dy=j*.13+sign*.23*f*f;rot=sign*f*.6;len=.1;break
     case 'r': // Concentric plasma pulses
      dx=j*.17;dy=.19*Math.cos(f*6.283+u*13);dz=.19*Math.sin(f*6.283+u*13);w=.029;break
     case 'b': // Faceted prism or forked lightning
      dy=j*.17*f+(sign>0?0:.055*(i%2?1:-1));rot=sign>0?j*.24:(i%2?-.83:.83);break
     case 'k': // Rising roots or eclipse crown
      dx=j*.16+f*.25;dy=sign*(f*f*.51-.19);rot=sign*f*1.6;w=.038*(1-f);break
     case 'q':
      dy=.17*Math.cos(a);dz=.17*Math.sin(a);rot=.68*Math.sin(a);break
    }
    put(i,x+scale*dx,y+scale*dy,z+scale*dz,len*scale,w*scale,rot,i%4?edge:core)
   }
  }else if(u===undefined&&t>.57&&t<.79){
   shards.count=84
   const v=ease(t,.57,.79)
   shards.material.opacity=1-v*v
   for(let i=0;i<84;i++){
    const h=(i+.5)/84,age=ease(v,.49*h,.49*h+.5)
    const radius=(.21+.045*(i%5))*(1-age)+.72*Math.sin(age*Math.PI)
    const a=i*2.4+sign*age*3.8,size=.026*Math.sin(age*Math.PI)
    put(i,r.position.x+radius*Math.cos(a),r.position.y+h*stature[role]+age*.65,r.position.z+radius*Math.sin(a),size*2,size,a,i%3?core:energy)
   }
  }else return
  shards.visible=true;shards.instanceMatrix.needsUpdate=true;shards.instanceColor.needsUpdate=true
 }
}
