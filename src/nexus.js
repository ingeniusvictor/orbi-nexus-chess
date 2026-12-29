import {reactors,lift} from './reactor.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function nexus(board,tiles){
 const cosmos=new T.Group(),wheel=new T.Group()
 board.add(cosmos);cosmos.add(wheel)
 const cyan=0x54ebff,purple=0xd08aff,gold=0xffcd78
 const basic=color=>new T.MeshBasicMaterial({color})
 const metal=color=>new T.MeshStandardMaterial({color,metalness:.72,roughness:.26})
 const add=(parent,geometry,mat,x,y,z)=>{
  const obj=new T.Mesh(geometry,mat);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const plate=new RoundedBoxGeometry(.927,.17,.927,2,.048)
 const pulse={value:9},origin={value:new T.Vector2()},tactical={value:0},heat={value:0},realm={value:0}
 for(const tile of tiles){
  const {x,z}=tile.position
  tile.geometry.dispose();tile.geometry=plate;tile.position.y=-.085
  const dark=tile.material.color.getHex()===0x20314c
  tile.material.color.set(dark?0x081831:0x578899)
  tile.material.metalness=.4;tile.material.roughness=.29
  tile.receiveShadow=true
  tile.material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{pulse,origin,tactical,heat,realm})
   shader.vertexShader='varying vec3 pWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npWorld=(modelMatrix*vec4(position,1.)).xyz;')
   shader.fragmentShader=`varying vec3 pWorld;
   uniform float pulse,tactical,heat,realm;uniform vec2 origin;
   float hashN(vec2 p){return fract(sin(dot(p,vec2(42.75,19.83)))*4375.12);}
   float n(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hashN(a),hashN(a+vec2(1,0)),f.x),mix(hashN(a+vec2(0,1)),hashN(a+1.),f.x),f.y);}
   float clouds(vec2 p){return .55*n(p)+.26*n(2.1*p)+.13*n(4.3*p)+.06*n(9.*p);}
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 q=pWorld.xz,cell=abs(fract(q)-.5);
   float edge=max(cell.x,cell.y);
   vec3 flux=mix(vec3(.52,.13,1.),vec3(.01,.91,1.),smoothstep(-3.,3.,q.y));
   float vein=clouds(q*2.2+clouds(q*1.7)*3.);
   flux=mix(flux,vec3(1.,.23,.012),heat);
   float lava=1.-smoothstep(.0,.034,abs(vein-.48));
   outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.23,.66,.45)+vec3(.56,.056,.002)*lava,heat*(1.-tactical));
   float wave=1.-smoothstep(.0,.52,abs(length(q-origin)-pulse));
   float trim=(1.-smoothstep(.002,.012,abs(edge-.407)))*smoothstep(.23,.32,min(cell.x,cell.y));
   outgoingLight*=1.+(vein-.5)*.76*(1.-tactical);
   outgoingLight+=flux*(.11*pow(1.-abs(vein-.5),25.)+.46*trim+.32*smoothstep(.44,.463,edge)+.43*wave)*(1.-tactical);
   if(tactical<.5){
    if(realm==1.){
     float foam=pow(.5+.5*sin(q.y*12.+vein*22.+q.x*3.),9.);
     outgoingLight=outgoingLight*vec3(.38,1.,1.22)+vec3(.01,.19,.28)*foam;
    }
    if(realm==2.){
     float ray=pow(abs(cos(atan(q.y,q.x)*16.+vein)),32.);
     outgoingLight=outgoingLight*vec3(1.65,1.02,.53)+vec3(.29,.16,.03)*ray;
    }
    if(realm==3.){
     vec2 warped=fract((q+vec2(q.y,-q.x))*.82+vein*.13)-.5;
     float portal=1.-smoothstep(.0,.037,abs(length(warped)-.33));
     outgoingLight=outgoingLight*vec3(1.15,.52,1.28)+vec3(.17,.025,.33)*portal;
    }
   }
   #include <opaque_fragment>`)
  }
 }
 function batch(geo,material,items){
  const m=new T.InstancedMesh(geo,material,items.length)
  items.forEach(([x,y,z,a=0,k=1],i)=>{
   const tr=new T.Object3D();tr.position.set(x,y,z);tr.rotation.y=a;tr.scale.setScalar(k);tr.updateMatrix();m.setMatrixAt(i,tr.matrix)
  });cosmos.add(m);return m
 }
 const cells=y=>tiles.map(({position:p})=>[p.x,y,p.z])
 batch(new RoundedBoxGeometry(.91,.22,.91,1,.04),metal(0x182744),cells(-.31))
 batch(new RoundedBoxGeometry(.82,.11,.82,1,.03),metal(0x294253),cells(-.49))
 for(const s of [-1,1]){
  const tint=s===1?cyan:purple
  batch(new RoundedBoxGeometry(.908,.042,.908,1,.016),basic(tint),cells(-.184).filter(p=>s*p[2]>0))
  batch(new T.OctahedronGeometry(.16),basic(tint),cells(-.68).filter(p=>s*p[2]>0))
 }
 const arc=(radius,width,y,start,len,color,par=cosmos)=>{
  let o=add(par,new T.RingGeometry(radius,radius+width,Math.ceil(240*len/6.28)+2,1,start,len),basic(color),0,y,0)
  o.rotation.x=-Math.PI/2
 }
 const tau=2*Math.PI
 for(const r of [4.65,5.08,5.32,5.93])arc(r,.012,-.81,0,tau,0x819dbf)
 for(let i=0;i<12;i++){
  const a=i*tau/12
  arc(4.71,.32,-.86,a,.49,0x0e203c)
  arc(4.74,.043,-.79,a,.49,i>=6?cyan:purple)
  arc(5.2,.045,-.8,a,.34,gold,wheel)
  arc(5.65,.015,-.8,a,.41,0x7890b9,wheel)
 }
 batch(new T.BoxGeometry(.019,.02,.103),basic(gold),Array.from({length:180},(_,i)=>{
  let a=tau*i/180;return [Math.sin(a)*4.91,-.78,Math.cos(a)*4.91,a,i%5?1:1.72]
 }))
 const core=add(cosmos,new T.IcosahedronGeometry(2.6,2),new T.MeshBasicMaterial({color:cyan,wireframe:true,transparent:true,opacity:.78}),0,-3.4,0)
 add(cosmos,new T.SphereGeometry(2.44,40,24),basic(0x05284b),0,-3.4,0)
 const gems=[]
 for(const side of [-1,1])for(const sign of [-1,1]){
  const x=side*4.69,z=sign*2.1,c=sign>0?cyan:purple
  const gem=add(cosmos,new T.OctahedronGeometry(.235),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.39,metalness:.62,roughness:.18,flatShading:true}),x,.07,z)
  gem.scale.y=2.6;gems.push(gem)
  for(const y of [-.58,-.48,.01]){
   const hoop=add(cosmos,new T.TorusGeometry(y>0?.33:.395,.018,6,40),basic(y>0?gold:c),x,y,z)
   hoop.rotation.x=y>0?.89:Math.PI/2
  }
  add(cosmos,new T.CylinderGeometry(.4,.21,.32,8),metal(0x405770),x,-.78,z)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const flow=reactors(cosmos,gems)
 let start=-5000,prev='',angle=0
 return (time,focus,top,state)=>{
  const world=document.body.dataset.world
  realm.value=({hydro:1,foton:2,quantum:3})[world]||0
  heat.value=world==='termo'?1:0
  tactical.value=top?1:0;cosmos.visible=!top
  const key=world+focus+state.key
  if(prev!==key){
   prev=key
   const tile=tiles.find(o=>o.name===focus)
   if(tile){origin.value.set(tile.position.x,tile.position.z);start=time;angle=wheel.rotation.y}
  }
  const still=top||reduced.matches||state.busy
  const age=still?3:(time-start)/1000
  const u=Math.min(1,age/1.65)
  pulse.value=u*12
  wheel.rotation.y=angle+.42*(1-(1-u)**3)
  core.rotation.y=wheel.rotation.y
  for(const tile of tiles){
   const {x,z}=tile.position
   tile.position.y=-.085+(still||state.fixed.has(tile.name)?0:lift(Math.hypot(x-origin.value.x,z-origin.value.y),age))
  }
  flow(world,state,still?0:time*.001,Math.sin(u*Math.PI))
  return !still

 }
}

// One route per legal destination. Knights can jump across occupied squares.
export function routes(group,from,moves,xyz){
 const paths=[[],[]],seen=new Set()
 for(const m of moves){
  if(seen.has(m.to))continue
  seen.add(m.to)
  let a=xyz(from),b=xyz(m.to),points=[a]
  a.y=b.y=.049
  if(m.piece==='n'){
   const corner=a.clone()
   if(Math.abs(b.x-a.x)>1)corner.x=b.x
   else corner.z=b.z
   points.push(corner)
  }
  points.push(b)
  for(let i=1;i<points.length;i++){
   let p=points[i-1],q=points[i],count=Math.round(p.distanceTo(q)*6)
   for(let j=i===1?2:0;j<count;j++){
    paths[m.captured?1:0].push(p.clone().lerp(q,j/count),p.clone().lerp(q,(j+.70)/count))
   }
  }
 }
 paths.forEach((pts,i)=>{
  if(!pts.length)return
  const obj=new T.InstancedMesh(new T.BoxGeometry(1,.012,1),new T.MeshBasicMaterial({color:i?0xff6622:0x00e8ff,depthTest:false,depthWrite:false,transparent:true}),pts.length/2)
  for(let k=0;k<pts.length;k+=2){
   const a=pts[k],b=pts[k+1],m=new T.Matrix4().makeScale(Math.abs(a.x-b.x)||.042,1,Math.abs(a.z-b.z)||.042)
   obj.setMatrixAt(k/2,m.setPosition(a.clone().lerp(b,.5)))
  }
  obj.owned=true;obj.renderOrder=6;group.add(obj)
 })
}

