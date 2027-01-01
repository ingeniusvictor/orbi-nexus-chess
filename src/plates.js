import * as T from 'three'
const V=()=>new T.Vector3()
const cache=new WeakMap()
// Select a surface patch near each shoulder in bind space. Cache only
// triangle references, never animated vertices or per-duel transforms.
function patches(geometry,bones){
 if(cache.has(geometry))return cache.get(geometry)
 const {position}=geometry.attributes,index=geometry.index
 const result=[-1,1].map(sign=>{
  const goal=bones[sign<0?3:7].position.clone().add(bones[1].position).add(bones[0].position)
  goal.x+=sign*.053;goal.z+=.082
  const center=V(),p=V(),q=V()
  let best=Infinity
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i)
   const d=p.distanceToSquared(goal)
   if(d<best){best=d;center.copy(p)}
  }
  const ids=[]
  for(let i=0;i<index.count;i+=3){
   p.setScalar(0)
   for(let j=0;j<3;j++)p.add(q.fromBufferAttribute(position,index.getX(i+j)))
   if(p.multiplyScalar(1/3).distanceToSquared(center)<.087**2)
    ids.push(index.getX(i),index.getX(i+1),index.getX(i+2))
  }
  return {center,ids,sign}
 })
 cache.set(geometry,result)
 return result
}
export function plates(group,actor,color,damage){
 const skin=actor.getObjectByProperty('isSkinnedMesh',true)
 if(!skin?.geometry.index||!skin.geometry.attributes.uv)return null
 const pieces=patches(skin.geometry,skin.skeleton.bones).map(({center,ids,sign},i)=>{
  damage.centers[i].copy(center)
  const geometry=new T.BufferGeometry(),uv=skin.geometry.attributes.uv
  const pos=new T.BufferAttribute(new Float32Array(ids.length*3),3)
  geometry.setAttribute('position',pos)
  geometry.setAttribute('uv',new T.Float32BufferAttribute(ids.flatMap(k=>[uv.getX(k),uv.getY(k)]),2))
  const mat=new T.MeshStandardMaterial({map:skin.material.map,color:skin.material.color,side:T.DoubleSide,
   metalness:.48,roughness:.39,emissive:color})
  const plate=new T.Mesh(geometry,mat)
  plate.visible=false;plate.owned=true;group.add(plate)
  const origin=V(),p=V()
  let released=false
  return age=>{
   const t=age-(i?.185:.085)
   plate.visible=t>=0&&t<1.14
   if(t<0)released=false
   if(!plate.visible)return
   if(!released){
    skin.updateWorldMatrix(true,true)
    skin.bindMatrixInverse.copy(skin.matrixWorld).invert()
    const local=new T.Matrix4().copy(group.matrixWorld).invert().multiply(skin.matrixWorld)
    for(let j=0;j<ids.length;j++){
     skin.getVertexPosition(ids[j],p).applyMatrix4(local)
     pos.setXYZ(j,p.x,p.y,p.z)
    }
    geometry.computeBoundingBox();geometry.boundingBox.getCenter(origin)
    geometry.translate(-origin.x,-origin.y,-origin.z)
    geometry.computeVertexNormals();geometry.computeBoundingSphere()
    released=true
   }
   const floor=.036+geometry.boundingSphere.radius
   const vy=i?1.91:1.26,g=9.81
   const impact=(vy+Math.sqrt(vy*vy+2*g*Math.max(0,origin.y-floor)))/g
   const after=Math.max(0,t-impact),travel=Math.min(t,impact)+after*.21
   const h=after?floor+Math.max(0,.33*(g*impact-vy)*after-g*after*after/2):origin.y+vy*t-g*t*t/2
   plate.position.set(origin.x+sign*travel*1.36,h,origin.z+travel*(i?.82:1.33))
   plate.rotation.set(sign*travel*7,travel*5,sign*travel*3)
   plate.scale.setScalar(1-T.MathUtils.smoothstep(t,.85,1.14))
   mat.emissiveIntensity=.13+1.22*Math.exp(-7*t)
  }
 })
 return age=>pieces.forEach(p=>p(age))
}
