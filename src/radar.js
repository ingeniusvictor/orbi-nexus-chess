import * as T from 'three'
const names={p:'Peón',n:'Caballo',b:'Alfil',r:'Torre',q:'Reina',k:'Rey'}
export function checkLines(game){
 if(!game.inCheck())return []
 const to=game.board().flat().find(p=>p?.type==='k'&&p.color===game.turn()).square
 return game.attackers(to,game.turn()==='w'?'b':'w').map(from=>({from,to,piece:game.get(from).type}))
}
export function defenses(game){
 const moves=game.moves({verbose:true}),groups=new Set()
 for(const m of moves)groups.add(m.piece==='k'?'mover el rey':m.captured?'capturar':'bloquear')
 return [...groups].join(' · ')
}
export function radar(panel,group,xyz,lines,summary,flat,render){
 panel.hidden=!lines.length
 panel.replaceChildren()
 if(!lines.length)return
 const layer=new T.Group()
 group.add(layer)
 let index=0
 const caption=document.createElement('small'),label=document.createElement('strong'),next=document.createElement('button')
 caption.textContent=summary
 next.textContent='Siguiente ›'
 next.hidden=lines.length===1
 panel.append(caption,label,next)
 const paths=flat?[]:lines.map(({from,to})=>{
  const path=new T.Group(),a=xyz(from),b=xyz(to)
  a.y=b.y=.19
  const mid=a.clone().lerp(b,.5)
  mid.y=.59+Math.min(.65,a.distanceTo(b)*.14)
  const curve=new T.QuadraticBezierCurve3(a,mid,b)
  function add(geo,color,opacity){
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,depthTest:false}))
   mesh.owned=true;mesh.renderOrder=12;path.add(mesh);return mesh
  }
  add(new T.TubeGeometry(curve,40,.049,6),0xff5425,.15)
  add(new T.TubeGeometry(curve,40,.014,6),0xffba58,.92)
  const arrow=add(new T.ConeGeometry(.095,.25,12),0xffdf96,1)
  arrow.position.copy(curve.getPoint(.69))
  arrow.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),curve.getTangent(.69))
  layer.add(path);return path
 })
 function show(){
  const m=lines[index]
  label.textContent=(m.after?'Si vas a '+m.after+' · ':'')+names[m.piece]+' '+m.from+' → '+m.to+(m.ep?' al paso':'')+(lines.length>1?'  ('+(index+1)+'/'+lines.length+')':'')
  paths.forEach((p,i)=>p.visible=i===index)
  render()
 }
 next.onclick=()=>{index=(index+1)%lines.length;show()}
 show()
}
