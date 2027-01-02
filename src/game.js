import {undercut} from './undercut.js'
import {wearTrack} from './wear.js'
import {plates} from './plates.js'
import {finisher} from './finisher.js'
import {grip,holds} from './grip.js'
import {clash,clashTime,clashDuration} from './clash.js'
import {knockdown,fallClock} from './fall.js'
import {rupture} from './rupture.js'
import {stature} from './stature.js'
import {breakthrough,pilotTime,duration,beats} from './breakthrough.js'
import {counter,dissolve} from './counter.js'
import {record,summarize,showProfile} from './career.js'
import {profile,preference,rivals as opponents} from './rivals.js'
import {weather,realms,phenomena} from './weather.js'
import {showcase,rivals} from './portal.js'
import {sequence,portrait,mateScene} from './sequence.js'
import {ground} from './ground.js'
import {radar,checkLines,defenses} from './radar.js'
import {cast,elements} from './element.js'
import {gesture} from './personality.js'
import {director} from './director.js'
import {installGallery} from './gallery.js'
import {reviewUI} from './review.js'
import {danger,explain} from './study.js'
let mentor=false,risks=new Set(),coachWorker=null,advice=null
import {victory,signature} from './finish.js'
import {chapters,trials,missionsByWorld,rewardKey,progress,available} from './campaign.js'
let campaign=false,chapter=0,worker=null
const earned={}
function trophies(){try{return {...JSON.parse(localStorage.getItem('orbi.medals')),...earned}}catch{return {...earned}}}
import {toggleFX,fx} from './fx.js'
import {awakening} from './awakening.js'
import {nexus,routes} from './nexus.js'
import {rig,labels} from './rig.js'
import {arena,badge,finish,burst} from './arena.js'
import missions from './missions.json'
let index=0, hint=false, parked=null
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {Chess} from 'chess.js'
const $=id=>document.getElementById(id),stage=$('stage'),game=new Chess(),names={p:'Peón',r:'Torre',n:'Caballo',b:'Alfil',q:'Reina',k:'Rey'},tips={p:'Avanza una casilla o dos al salir. Captura en diagonal.',n:'Salta en L, dos casillas y una hacia un lado. Puede pasar sobre otras piezas.',b:'Recorre diagonales libres. Siempre se queda en el mismo color.',r:'Avanza en línea recta por filas y columnas libres.',q:'Combina torre y alfil. Se mueve en rectas y diagonales.',k:'Da un paso en cualquier dirección sin entrar en jaque. También puede enrocar.'}
for(let k in names)$('kind').add(new Option(names[k],k))
for(let i=0;i<125;i++)$('stars').insertAdjacentHTML('beforeend','<span style="width:2px;height:2px;top:'+Math.random()*100+'%;left:'+Math.random()*100+'%;opacity:'+Math.random()*.65+'"></span>')
let renderer,flat=false,stepSize,ox,oy
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch{
flat=true
renderer={domElement:document.createElement('canvas'),setPixelRatio(){},setSize(w,h){this.domElement.width=w*2;this.domElement.height=h*2},setAnimationLoop(){}}
$('demo').parentElement.innerHTML='<p>Vista 2D · Para ver los guardianes y sus duelos, abre el juego con WebGL 2 activo.</p><button hidden id=demo></button><select hidden id=mode><option>2D</option></select>'
$('assets').hidden=true
}
function planar(){
let c=renderer.domElement,g=c.getContext('2d'),w=c.width/2,h=c.height/2,d=stepSize=Math.min((w-22)/8,(h-115)/8)
ox=(w-d*8)/2;oy=(h-d*8)/2
g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,w,h)
g.translate(ox,oy);g.scale(d,d)
g.shadowColor='#24daff77';g.shadowBlur=50;g.fillStyle='#132137';g.fillRect(-.1,-.1,8.2,8.2);g.shadowBlur=0
g.strokeStyle='#77eaff';g.lineWidth=.012;g.strokeRect(-.09,-.09,8.18,8.18)
let moves=selected?game.moves({square:selected,verbose:true}):[],last=game.history({verbose:true}).at(-1)
for(let i=0;i<64;i++){
let x=i%8,y=i>>3,s=tiles[(flipped?7-x:x)*8+(flipped?7-y:y)].name,p=game.get(s),m=moves.find(a=>a.to==s)
g.fillStyle=s==selected?'#088a99':risks.has(s)?'#b45919':advice?.move.to===s?'#057a47':m?.captured?'#ab4155':p?.type=='k'&&game.inCheck()&&game.turn()==p.color?'#a33145':[last?.from,last?.to].includes(s)?'#927445':(x+y)%2?'#1b304a':'#566f89'
g.fillRect(x,y,.99,.99)
g.font='.15px sans-serif';g.fillStyle='#c5e2fb';g.textAlign='left'
if(!x)g.fillText(s[1],x+.03,y+.17)
if(y==7)g.fillText(s[0],x+.87,y+.95)
if(p){g.textAlign='center';g.font='.79px serif';g.fillStyle=p.color=='w'?'#c2fbff':'#260e43';g.strokeStyle=p.color=='w'?'#0b3142':'#ddaaff';g.lineWidth=.035;let a='♟♜♞♝♛♚'['prnbqk'.indexOf(p.type)];g.strokeText(a,x+.5,y+.77);g.fillText(a,x+.5,y+.77)}
if(m&&!p){g.fillStyle='#58ffff';g.beginPath();g.arc(x+.5,y+.5,.105,0,Math.PI*2);g.fill()}
}}
stage.prepend(renderer.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.05,100),ray=new T.Raycaster(),loader=new GLTFLoader(),models={},custom={},pieces=new T.Group(),marks=new T.Group(),duel=new T.Group(),tiles=[],cyan=0x49eeff,violet=0xb279ff
scene.add(pieces,marks,duel,new T.HemisphereLight(0xf1f6ff,0x829cdf,2))
function sun(x,y,z,c,p){let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)}
sun(3,4,-6,0xb6caff,3)
function mesh(g,c,x,y,z,parent=scene,lit=true){
let m=new T.Mesh(g,lit?new T.MeshStandardMaterial({color:c,metalness:.28,roughness:.36}):new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);m.owned=true;parent.add(m);return m}
const box=(a,b,c)=>new T.BoxGeometry(a,b,c),disc=(r,h)=>new T.CylinderGeometry(r,r,h,40)
function ring(p,r,c,y){let m=mesh(new T.TorusGeometry(r,.014,6,48),c,0,y,0,p,false);m.rotation.x=Math.PI/2;return m}
let board=new T.Group();scene.add(board)
const xyz=s=>new T.Vector3(s.charCodeAt(0)-100.5,0,4.5-Number(s[1]))
for(let x=0;x<8;x++)for(let z=0;z<8;z++){
let m=mesh(box(.985,.1,.985),(x+z)%2?0x20314c:0x8098ae,x-3.5,-.05,z-3.5,board);m.name='abcdefgh'[x]+(8-z);tiles.push(m)}
let updateArena,signal=""
if(!flat){arena(scene,board,renderer,tiles);updateArena=nexus(board,tiles)}
if(!flat)for(let i=0;i<8;i++)for(let dir of [-1,1])for(let axis of [0,1]){
let c=document.createElement('canvas');c.width=c.height=96;let ctx=c.getContext('2d');ctx.font='bold 72px sans-serif';ctx.textAlign='center';ctx.fillStyle='#e5faff';ctx.fillText(axis?8-i:'abcdefgh'[i],48,73)
let o=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));o.renderOrder=2;o.scale.setScalar(.24);o.position.set(axis?dir*4.16:i-3.5,.02,axis?i-3.5:dir*4.16);scene.add(o)}
let overhead=false,lesson=false,selected=null,flipped=false,busy=false,ai=1,human='w',serial=0,skip=false
const atmosphere=flat?null:weather(scene)
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)')
lowMotion.addEventListener("change",renderSoon)
let effects=true
try{effects=localStorage.getItem('orbi.effects')!=='off'}catch{}
const toggle=$('effects')
toggle.hidden=flat
toggle.setAttribute('aria-pressed',String(effects))
toggle.onclick=()=>{
 effects=!effects
 toggle.setAttribute('aria-pressed',String(effects))
 try{localStorage.setItem('orbi.effects',effects?'on':'off')}catch{}
 renderSoon()
}
let cover
let field={fixed:new Set()},frame=0,idleTimer
function renderSoon(){
 if(flat||frame)return
 clearTimeout(idleTimer)
 frame=requestAnimationFrame(now=>{
  frame=0
  if(!$('portal').hidden&&cover?.paint(renderer,cam.aspect,now)){
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)idleTimer=setTimeout(renderSoon,40)
   return
  }
  const active=updateArena(now,signal,overhead,{...field,busy})
  atmosphere(document.body.dataset.world,now,cam.aspect,effects&&!overhead&&pieces.visible,lowMotion.matches)
  renderer.render(scene,cam)
  if(active)idleTimer=setTimeout(renderSoon,32)
 })
}
const worlds=realms
$('audio').onclick=()=>{
 const on=toggleFX()
 $('audio').setAttribute('aria-pressed',String(!!on))
 $('audio').textContent=on===null?'Sin audio':on?'Audio ✓':'Audio'
 if(on)setTimeout(()=>fx('step'),100)
}
function world(id,persist=true){
 if(!worlds.includes(id))id='quantum'
 document.body.dataset.world=id
 toggle.title=phenomena[worlds.indexOf(id)]+' · Solo en vista orbital'
 for(const w of worlds)$(w).setAttribute('aria-pressed',String(w===id))
 if(persist)try{localStorage.setItem('orbi.world',id)}catch{}
 renderSoon()
}
for(const id of worlds)$(id).onclick=()=>{world(id);fx('warp')}
let preferred='quantum'
try{const last=localStorage.getItem('orbi.world');if(worlds.includes(last))preferred=last}catch{}
world(preferred)
function camera(){
renderSoon()
let w=stage.clientWidth,h=stage.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(w,h,false);if(flat){planar();return}cam.aspect=w/h;cam.updateProjectionMatrix()
if(overhead){cam.position.set(0,15.6,flipped?-.01:.01).multiplyScalar(Math.max(1,1/cam.aspect));cam.lookAt(0,0,0);return}
cam.position.set(0,10.3,flipped?-10.7:10.7).multiplyScalar(Math.max(1.06,1.28/cam.aspect));cam.lookAt(0,0,flipped?-.4:.4)}
new ResizeObserver(camera).observe(stage);camera()
function load(key){
return models[key]??=loader.loadAsync('/models/'+key+'.glb'+(key.endsWith('g')?'?evo2=47':'')).catch(()=>{$('info').textContent='Error GLB · '+key;return null})}
const heights={p:.62,r:.81,n:.87,b:.92,q:1.04,k:1.15}
function body(key,data,pilot=false){
let group=new T.Group(),c=key[0]=='w'?cyan:violet,ht=key[2]=='g'?stature[key[1]]:heights[key[1]];group.userData.height=ht
if(data){
let obj=clone(data.scene)
if(key.endsWith('g')&&!custom[key])group.pose=rig(obj,key,pilot)
let bounds=new T.Box3().setFromObject(obj,true),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),scale=Math.min(ht/size.y,(key[2]=='g'?2:.85)/Math.max(size.x,size.z))
obj.scale.multiplyScalar(scale);obj.position.add(new T.Vector3(-center.x,-bounds.min.y,-center.z).multiplyScalar(scale));obj.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(!custom[key])finish(m,key[0])}})
group.add(obj)
if(data.animations.length){group.mixer=new T.AnimationMixer(obj);group.clips=data.animations}
}else{
let q=key[1]=='q'
mesh(new T.CylinderGeometry(.105,.29,ht*.63,12),0xffcb64,0,ht*.35,0,group)
mesh(new T.OctahedronGeometry(.2),c,0,ht*.76,0,group,false)
if(q)for(let i=-2;i<=2;i++)mesh(new T.ConeGeometry(.072,.25,5),0xffd375,i*.1,ht*.91,0,group)
}
return group}
let gen=0
function clear(group){group.traverse(m=>{if(m.owned){if(m.isInstancedMesh)m.dispose();m.geometry.dispose();m.material.dispose()}});group.clear()}
function completed(){
 try{return JSON.parse(localStorage.getItem('orbi.academy')||'{}')||{}}catch{return {}}
}
const newMatchId=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random()
let career={},stored=true,matchId=newMatchId()
try{
 const data=JSON.parse(localStorage.getItem('orbi.career'))
 if(data&&typeof data==='object'&&!Array.isArray(data))career=data
}catch{stored=false}
const lessonCount=()=>{const solved=completed();return missions.filter(m=>solved[m[1]]).length}
$('profileOpen').onclick=()=>showProfile(career,progress(trophies()),lessonCount(),stored)
function draw(){
const movesNow=mentor&&!lesson&&selected?game.moves({square:selected,verbose:true}):[]
const threats=[]
risks=movesNow.length?danger(game,movesNow,threats):new Set()
if(advice&&(advice.fen!==game.fen()||advice.move.from!==selected||lesson))advice=null
$('study').hidden=lesson
$('mentor').setAttribute('aria-pressed',String(mentor))
$('suggest').disabled=busy||lesson||computer()||game.isGameOver()
$('inspect').disabled=busy||lesson||computer()

if(!game.isCheckmate())stage.querySelector(".victory")?.remove()
if(!lesson)try{localStorage.setItem('orbi.save',JSON.stringify({matchId,moves:game.history(),ai,human,flipped,overhead,mode:$('mode').selectedIndex}))}catch{}

renderSoon()
let g=++gen;clear(pieces);clear(marks)
const guided=mentor&&!lesson&&!computer()&&!game.isGameOver()
const checks=guided&&game.inCheck()&&!selected?checkLines(game):[]
radar($('radar'),marks,xyz,guided?(checks.length?checks:threats):[],checks.length?'Jaque · '+defenses(game):'Posible respuesta rival',flat,renderSoon)
let moves=selected?game.moves({square:selected,verbose:true}):[],last=game.history({verbose:true}).at(-1)
signal=selected||last?.to||"e4"
field={key:game.fen(),black:game.turn()==='b',capture:!!last?.captured,check:game.inCheck(),
 fixed:new Set([...tiles.filter(t=>game.get(t.name)).map(t=>t.name),...moves.map(m=>m.to)])}
if(!flat&&!overhead&&selected)routes(marks,selected,moves,xyz)
if(flat)planar();else for(let t of tiles){
let s=t.name,p=game.get(s),m=moves.find(a=>a.to==s)
t.material.emissive.set(s==selected?0x009999:risks.has(s)?0x995212:advice?.move.to===s?0x00873b:m?.captured?0x9f2333:m?0x006464:p?.type=='k'&&p.color==game.turn()&&game.inCheck()?0xba1020:[last?.from,last?.to].includes(s)?0x605521:0)
if(m){let d=mesh(disc(p?.43:.097,.02),m.captured?0xff764f:cyan,t.position.x,.01,t.position.z,marks,false);if(p){d.visible=false;let h=ring(marks,.44,0xff6432,.02);h.position.x=d.position.x;h.position.z=d.position.z}}
if(risks.has(s)){
 let warn=ring(marks,.397,0xffaf43,.045);warn.position.x=t.position.x;warn.position.z=t.position.z
}
if(!p)continue
let holder=new T.Group();holder.position.copy(xyz(s));holder.name=s;pieces.add(holder)
mesh(disc(.36,.05),0x111928,0,.032,0,holder);ring(holder,.34,p.color=='w'?cyan:violet,.06)
if(overhead){holder.add(badge(p.color+p.type));continue}
let key=p.color+p.type+'t'
Promise.resolve(custom[key]||load(key)).then(data=>{if(g!==gen)return;let o=body(key,data);o.position.y=.061;o.rotation.y=p.color=='w'?Math.PI:0;holder.add(o);renderSoon()})
}
document.body.dataset.turn=game.turn()
let turn=game.turn()=='w'?'ORBI':'Blackout'
$('status').textContent=game.isCheckmate()?'Mate · '+(game.turn()=='w'?'Blackout':'ORBI')+' gana':game.isDraw()?'Tablas':game.inCheck()?'Jaque · '+turn:'Turno de '+turn
$('tip').textContent=selected?(({wn:'KINETRIX · Caballo',wp:'SEED · Peón',wk:'GAIA · Rey',wq:'QUANTUM · Reina',bn:'Fracture Rider · Caballo',bp:'Null Seed · Peón',bk:'Null GAIA · Rey',bq:'Null QUANTUM · Reina'})[game.get(selected).color+game.get(selected).type]||names[game.get(selected).type])+' · '+tips[game.get(selected).type]:game.isGameOver()?'Partida terminada':game.history().length?'':'Toca una pieza para descubrir sus movimientos'
if(!lesson&&game.isGameOver()&&career.last===matchId)$('tip').textContent=career.finalPosition===game.fen()?'Partida terminada · '+career.receipt:'Repetición · Resultado ya registrado'
if(!lesson&&mentor&&!game.isGameOver()&&!computer()){
 const detail=risks.size?' Naranja · el rival puede capturar la pieza.':''
 if(advice)$('tip').textContent=explain(game,advice.move)+detail
 else if(selected)$('tip').textContent+=detail
 else if(checks.length)$('tip').textContent='Tu rey está en jaque. Elige una pieza para ver las respuestas legales.'
 else $('tip').textContent='Elige una pieza. El naranja avisa de una posible captura rival.'
}
$('light').textContent=ai==2?'J1':human=='w'?'Tú':'IA';$('dark').textContent=ai==2?'J2':human=='b'?'Tú':'IA'
$('rival').textContent=lesson?'Entrenamiento':$('opponent').options[ai].text
let hist=game.history(),done=lesson&&hist.length,[title,fen,from,to,goal,why]=missions[index]
$('academy').hidden=!lesson
const solved=completed()
if(done&&!campaign){solved[fen]=true;try{localStorage.setItem('orbi.academy',JSON.stringify(solved))}catch{}}
$('learn').textContent=lesson?'↩ Volver a mi partida':'✦ Academia ORBI · '+missions.filter(m=>solved[m[1]]).length+'/'+missions.length
$('levels').replaceChildren(...missions.map(([label,key],i)=>new Option((solved[key]?'✓ ':'')+(i+1)+' · '+label,i,false,i===index)))
$('log').hidden=lesson
$('teams').hidden=lesson
if(lesson&&!campaign){
 $('status').textContent=done?(game.isCheckmate()?'¡Jaque mate!':'¡Lo lograste!'):title
 $('tip').textContent=done?why:hint?'Toca '+from+' y luego '+to+'.':goal
 $('level').textContent='MISIÓN '+(index+1)+' / '+missions.length+'   '+(done?'✓':'')
 $('goal').textContent=done?why:goal
 $('assist').textContent=done?(index===missions.length-1?'Finalizar academia':'Siguiente misión  ›'):hint?'Ocultar pista':'Ver pista'
 $('path').textContent=done?from+' → '+to:hint?from+' → '+to+' · '+tips[game.get(from).type]:''
 $('prev').disabled=index==0
}
$('count').textContent=hist.length+' jugadas';$('moves').textContent=hist.map((a,i)=>i%2?a+'\n':(1+i/2)+'.  '+a.padEnd(11)).join('')||'El centro es clave.\nPrueba e4 o d4.';$('moves').scrollTop=999999
$('undo').disabled=!hist.length||busy||campaign
$('worlds').hidden=campaign
$('levels').hidden=campaign
$('journey').hidden=lesson
$('returnMap').hidden=!campaign
$('journey').textContent='Campaña · '+progress(trophies()).worlds+'/5'
if(campaign){
 const [realm,headline,,line,task,why]=missionsByWorld[chapter],won=game.isCheckmate(),next=line[hist.length]
 const trial=chapter>=chapters.length
 if(won){earned[rewardKey(chapter)]=true;const medals=trophies();try{localStorage.setItem('orbi.medals',JSON.stringify(medals))}catch{}}
 $('level').textContent=realm.toUpperCase()+(trial?' · PRUEBA DEL GUARDIÁN':' · '+(chapter+1)+' de 5')
 $('status').textContent=won?(trial?'¡Sello obtenido!':'¡Mundo liberado!'):headline
 $('tip').textContent=won?why:hist.length?'Encuentra el mate en una.':task
 $('goal').textContent=won?(trial?'✦ '+missionsByWorld[chapter][6]+' · ': 'Prueba desbloqueada · ')+why:task
 $('path').textContent=!won&&hint&&next?next.slice(0,2)+' → '+next.slice(2):''
 $('assist').textContent=won?(trial?'Ver sellos':'Desafiar al guardián'):hint?'Ocultar pista':'Ver pista'
 $('prev').disabled=false
 $('prev').textContent='Reiniciar'
 $('prev').setAttribute('aria-label','Reiniciar capítulo')
}else{$('prev').textContent='‹';$('prev').setAttribute('aria-label','Anterior')}
}
function animate(ms,fn){return new Promise(resolve=>{let start=performance.now();function step(now){let u=skip?1:Math.max(0,Math.min(1,(now-start)/ms));fn(u);renderSoon();if(u>=1)resolve();else requestAnimationFrame(step)}requestAnimationFrame(step)})}
function lock(v){busy=v;for(let id of ['mentor','suggest','inspect','journey','levels','lab','view','assets','newGame','flip','undo','learn'])$(id).disabled=v;$('demo').textContent=v?'Omitir  ›':'▷　KINETRIX vs Null Seed';skip=false}
let cinema=null
const orbitControl=$('orbitControl')
function aimPaused(){
 if(!cinema?.paused)return
 const {origin,rotation}=cinema
 const axis=new T.Vector3(0,1,0)
 const angle=Number(orbitControl.value)*Math.PI/180
 cam.position.copy(origin).sub(duel.position).applyAxisAngle(axis,angle).add(duel.position)
 cam.quaternion.copy(rotation).premultiply(new T.Quaternion().setFromAxisAngle(axis,angle))
 renderSoon()
}
orbitControl.oninput=aimPaused

function pauseDuel(){
 if(!cinema)return
 cinema.paused=!cinema.paused
 if(cinema.paused){
  cinema.origin=cam.position.clone();cinema.rotation=cam.quaternion.clone()
 }else{
  cam.position.copy(cinema.origin);cam.quaternion.copy(cinema.rotation)
 }
 orbitControl.value=0
 $('orbitTools').hidden=!cinema.paused
 $('freeze').textContent=cinema.paused?'Seguir':'Pausa'
 cinema.last=performance.now()
}
$('freeze').onclick=pauseDuel
$('exitFight').onclick=()=>{skip=true}
$('rate').onclick=()=>{
 if(!cinema)return
 cinema.rate=cinema.rate===1?.5:1
 $('rate').textContent=cinema.rate===1?'1×':'0,5×'
}
function film(ms,slow,paint,portraits,pilot,fall){
 const state=cinema={last:performance.now(),time:0,rate:slow?.5:1,paused:false}
 $('freeze').textContent='Pausa';$('rate').textContent=slow?'0,5×':'1×'
 return new Promise((resolve,reject)=>{
  function step(now){
   try{
    const dt=Math.max(0,now-state.last)
    state.last=now
    if(skip){resolve();return}
    if(!state.paused){
     state.time+=Math.min(dt,50)*state.rate
     const u=Math.min(1,state.time/ms)
     $('progressFilm').style.transform='scaleX('+u+')'
     paint(ms===clashDuration?clashTime(u):pilot?pilotTime(u):sequence(fall?fallClock(u):u,portraits),u*ms)
     // Draw this pose now. A second RAF was displaying the previous pose.
     if(frame){cancelAnimationFrame(frame);frame=0}
     if(!flat){
      updateArena(now,signal,overhead,{...field,busy})
      atmosphere(document.body.dataset.world,now,cam.aspect,false,lowMotion.matches)
      renderer.render(scene,cam)
     }
     if(u>=1){resolve();return}
    }
    requestAnimationFrame(step)
   }catch(err){reject(err)}
  }
  requestAnimationFrame(step)
 })
}
const pivots=new Set()
async function fight(a,b,target,slow=false){
let impact,breakup,scars
try{
$('tip').textContent='Materializando guardianes…'

let keys=[a+'g',b+'g'],data=await Promise.all(keys.map(k=>custom[k]||load(k)));if(skip)return
const reducedDuel=matchMedia('(prefers-reduced-motion: reduce)').matches
const fast=!slow&&$('mode').selectedIndex===1
const portraits=!fast&&!reducedDuel
const special=portraits&&a==='wn'&&b==='bp'&&keys.every((key,i)=>!custom[key]&&data[i])
let [l,r]=keys.map((k,i)=>body(k,data[i],special)),sign=flipped?-1:1,base=cam.position.clone(),focus=xyz(target)
duel.position.copy(focus);duel.rotation.y=flipped?Math.PI:0;duel.add(l,r);l.rotation.y=Math.PI/2-.33;r.rotation.y=-Math.PI/2+.36
scene.children.forEach(o=>{if(o.isSprite)o.visible=false});pieces.visible=false;marks.visible=false
const [title,energy,,height]=elements[a],ribbons=cast(duel,a)
const stones=await Promise.all([a,b].map(async id=>body(id+'t',custom[id+'t']||await load(id+'t'))))
const awaken=awakening(duel,stones,a[0],energy,a[1])
const power=signature(duel,a[1],energy)
impact=burst(duel,energy)
const leftContact=ground(duel,energy),rightContact=ground(duel,b[0]==='w'?cyan:violet,true)
const direct=director(duel,a[1],energy,b[0]==='w'?cyan:violet,base,focus,sign,overhead,reducedDuel,b[1])
$('sceneTitle').textContent=title+' · '+target.toUpperCase()
$('film').hidden=false;stage.classList.add('cinematic')

let halo=ring(duel,.82,energy,.8),wave=ring(duel,.7,energy,.04)
$('tip').textContent=({wn:'KINETRIX',wk:'GAIA',wq:'QUANTUM',wp:'SEED',bn:'FRACTURE RIDER',bp:'NULL SEED',bk:'NULL GAIA',bq:'NULL QUANTUM'}[a]||names[a[1]])+'   ✦   '+target.toUpperCase()
let aura=ring(duel,1.48,energy,.035),bolt=mesh(new T.OctahedronGeometry(1),0xffffff,0,1,0,duel,false),light=new T.PointLight(energy,0,5);light.position.set(0,1,1);duel.add(light)
for(let [i,o] of [l,r].entries())if(o.mixer)o.mixer.clipAction(o.clips.find(c=>(i?/hit/i:/attack/i).test(c.name))||o.clips[0]).play()
let sparks=Array.from({length:38},(_,i)=>mesh(new T.OctahedronGeometry(.038),i%2?energy:0xfff9da,0,0,0,duel,false))
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
$('tip').textContent=(labels[a]||'QUANTUM')+'   ×   '+(labels[b]||'QUANTUM')
let phase=0
const pilot=special?breakthrough(duel,l,r):null
const pivot=pivots.has(a+b)
if(portraits&&!pilot){if(pivot)pivots.delete(a+b);else pivots.add(a+b)}
const exchange=portraits&&!pilot?counter(duel,a[1],b[1],energy,elements[b][1],b,pivot):null
if(portraits&&labels[b]&&!custom[b+'g'])breakup=dissolve(r,energy,elements[b][1],pilot?'n':a[1],undercut(a[1],b[1]))
const armor=breakup?.active?plates(duel,r,elements[b][1],breakup):null
const debris=breakup?.active?rupture(duel,r,elements[b][1]):null
const fall=exchange&&r.pose&&breakup?.active?knockdown(duel,r,b[1]):null
const melee=fall&&l.pose?clash(duel,l,r,[energy,elements[b][1]],pivot,[a[1],b[1]],a[0]==='w'?1:-1):null
const bind=melee?grip(duel,l,r,a,b[1]):null
const finishMove=melee?finisher(l,r,a):null
if(portraits&&l.pose)scars=dissolve(l,elements[b][1],energy,b[1])
const wear=wearTrack({pilot,pivot,melee,role:a[1],defender:b[1],hold:bind})
let landed=false,parried=false
await film(pilot?duration:fast?1200:melee?clashDuration:fall?9600:portraits?9000:5400,slow,({t,index,u:shotTime,counterTime,s,clash:beat},elapsedMs)=>{
const inClash=s!==undefined
const sceneTime=inClash?.275:t
const close=index!==undefined
$('sceneTitle').textContent=close?(labels[index?b:a]||'QUANTUM')+' · '+(index?'Defensa':'Ataque'):title+' · '+target.toUpperCase()
if(!skip&&phase===0&&t>.09){fx('warp',-.35);phase++}
if(!skip&&phase===1&&!pilot&&t>=.518){fx('impact',.32);phase++}
impact.update(pilot?0:t)
let u=smooth(t*4)*smooth((1-t)*6),hit=clamp((t-.52)*4),rush=smooth((t-.37)*7)-smooth((t-.55)*5)
direct(cam,l,r,sceneTime,height)
if(t<.76)l.pose?.(t,true,'duel',0,reducedDuel?null:b[1])
else l.pose?.(clamp((t-.76)/.16),true,'victory')
if(t>.77&&labels[a])$('sceneTitle').textContent=gesture(a)
r.pose?.(t,false,'duel',0,reducedDuel?null:a[1],!!exchange)
l.scale.setScalar(u);r.scale.setScalar(breakup?.active?u:u*(1-smooth((t-.59)*6)))
if(bind?.(sceneTime)>.15)$('sceneTitle').textContent=a==='wq'?'Órbita de luz':holds[a[1]]
const moveTitle=finishMove?.(sceneTime)
if(moveTitle)$('sceneTitle').textContent=moveTitle
ribbons(sceneTime,l,r)
const landing=fall?.(t,cam)
if(landing&&landing.elapsed>=0&&!landed){landed=true;fx('impact',.34)}
const damageAge=pilot?(inClash?s-3.68:t<.76?-1:2):(elapsedMs-6573.6-(melee?clashDuration-9600:0))/1000
const marks=wear(elapsedMs)
scars?.paint(-1,-1,marks.left)
breakup?.paint(inClash?.56+.215*beats(s).fade:(landing?.fade??t),damageAge,marks.right)
awaken(sceneTime,l,r);power(sceneTime,l,r)
pilot?.(s,cam)
armor?.(damageAge)
debris?.(damageAge)
if(inClash)$('sceneTitle').textContent=(s<.85?'Puño cinético':s<2.43?'Espina de vacío':s<4.45?'Cometa cinético':'Ruptura de inercia')+' · '+target.toUpperCase()
exchange?.(counterTime,l,r,cam,landing?.fade??t)
const contactTitle=melee?.(beat,cam)?.title
if(beat!==undefined)$('sceneTitle').textContent=contactTitle??(beat<.43?'Finta':beat<1.075?'Choque de guardias':'Réplica')
if(counterTime!==undefined){
 $('sceneTitle').textContent=counterTime<.445?elements[b][0]:pivot?'Esquiva en giro':a[1]==='n'?'Evasión aérea':'bq'.includes(a[1])?'Paso lateral':'Bloqueo'
 if(!parried&&counterTime>=.445){fx('step',-.3);parried=true}
}
leftContact(l,inClash?.516+(s-4.36)*.28:t,a[1],reducedDuel)
rightContact(r,inClash?.522+(s-4.4)*.28:landing ? .522+landing.elapsed*1.9 : t,b[1],reducedDuel)
l.mixer?.setTime(t*3);r.mixer?.setTime(t*3)
halo.visible=aura.visible=!portraits&&!close
if(close){
 const actor=index?r:l
 portrait(cam,duel,actor,index,shotTime)
 actor.scale.setScalar(1)
}
halo.position.x=l.position.x;halo.rotation.set(t*6,t*4,0);halo.scale.setScalar(u*(1-hit));wave.scale.setScalar(hit*3.6);wave.visible=!pilot&&hit>0&&hit<1
aura.scale.setScalar(u)
bolt.position.set(.24,.89,0)
bolt.scale.setScalar(pilot?0:Math.max(0,1-Math.abs(t-.52)*19)*.15)
light.intensity=bolt.scale.x*13
sparks.forEach((p,i)=>{p.visible=!pilot;p.position.set(.44+hit*Math.sin(i*23)*1.55,1+hit*Math.cos(i)*1.4,hit*Math.sin(i)*1.3);p.scale.setScalar(hit>0?1-hit:0)})
},portraits,pilot,fall)

} catch(error){console.error(error);$('info').textContent='Error de duelo'} finally{
cinema=null;$('orbitTools').hidden=true;$('film').hidden=true;stage.classList.remove('cinematic');impact?.dispose();breakup?.dispose();scars?.dispose()
duel.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()})
scene.children.forEach(o=>{if(o.isSprite)o.visible=true});clear(duel);pieces.visible=marks.visible=true;camera()}}
let computer=()=>ai!=2&&game.turn()!=human&&!game.isGameOver()
function think(){
worker?.terminate();worker=null
let id=++serial;if(!computer())return
if((ai===3||profile(ai))&&typeof Worker!=='undefined'){
 try{
 const engine=worker=new Worker('/engine.js')
 $('tip').textContent=(profile(ai)?.[0].toUpperCase()||'IA')+' · Calculando…'
 const finish=san=>{
  if(engine!==worker||id!==serial){engine.terminate();return}
  engine.terminate();worker=null
  const moves=game.moves({verbose:true})
  move(moves.find(m=>m.san===san)||moves.find(m=>m.san.includes('#'))||moves[0])
 }
 engine.onmessage=e=>finish(e.data)
 engine.onerror=()=>finish(null)
 engine.postMessage({history:game.history(),ai})
 setTimeout(()=>{if(worker===engine)finish(null)},6000)
 return
 }catch{}
}
setTimeout(()=>{
if(id!==serial)return
let val={p:1,n:3,b:3.2,r:5,q:9,k:100},best=-Infinity,pick
for(let m of game.moves({verbose:true})){
let score=(val[m.captured]||0)+(m.promotion?8:0)+(m.san.includes('#')?200:m.san.includes('+')?.4:0)+(/[de][45]/.test(m.to)?.29:0)+Math.random()*(ai?.18:2)
if(profile(ai))score+=preference(profile(ai)[0],m,game)/100
if(ai){game.move(m);let loss=Math.max(0,...game.moves({verbose:true}).map(n=>n.san.includes('#')?150:(val[n.captured]||0)+(n.promotion?8:0)));game.undo();score-=loss}
if(score>best){pick=m;best=score}
}if(pick)move(pick)
},530)}
async function move(m){
lock(true);selected=null
try{
if(flat){}else if(m.captured&&$('mode').selectedIndex!=2)await fight(m.color+m.piece,(m.color=='w'?'b':'w')+m.captured,m.to)
else{const o=pieces.getObjectByName(m.from),knight=m.piece==='n',rank=m.from[1]
const castle=m.isKingsideCastle()||m.isQueensideCastle(),right=m.isKingsideCastle()
const rook=castle?pieces.getObjectByName((right?'h':'a')+rank):null
const from=xyz(m.from),to=xyz(m.to)
await animate(matchMedia('(prefers-reduced-motion: reduce)').matches?1:castle?760:knight?550:330,t=>{
 const u=t*t*(3-2*t),arc=Math.sin(Math.PI*u)
 o.position.lerpVectors(from,to,u);o.position.y=arc*(knight?.87:castle?.42:.14)
 if(knight)o.rotation.z=.13*Math.sin(2*Math.PI*u)
 if(rook){
  let v=Math.max(0,(u-.16)/.84)
  rook.position.y=0;rook.position.lerpVectors(xyz((right?'h':'a')+rank),xyz((right?'f':'d')+rank),v)
 }
})}
game.move(m)
if(!lesson&&record(career,matchId,ai,human,game)){
 try{localStorage.setItem('orbi.career',JSON.stringify(career));stored=true}catch{stored=false}
}
if(campaign&&game.turn()==='b'&&!game.isGameOver()){
 const reply=game.moves({verbose:true})[0]
 draw()
 if(!flat&&!skip)await animate(350,()=>{})
 if(!flat&&!skip&&reply.captured&&$('mode').selectedIndex!==2)await fight('b'+reply.piece,'w'+reply.captured,reply.to)
 game.move(reply)
}
if(game.isCheckmate()){
 if(!flat&&!skip&&$('mode').selectedIndex===0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  draw()
  const lines=checkLines(game)
  const finale=new T.Group()
  scene.add(finale)
  try{
   const paint=mateScene(finale,lines,xyz)
   $('tip').textContent='Jaque mate · '+lines.map(m=>m.from+' → '+m.to).join(' · ')
   await animate(1850,paint)
  }finally{clear(finale);scene.remove(finale)}
 }
 victory(stage,'Jaque mate',campaign?(chapter>=chapters.length?'✦ '+missionsByWorld[chapter][6]:missionsByWorld[chapter][0].toUpperCase()+' · Mundo liberado'):(game.turn()==='w'?'THE BLACKOUT':'ORBI')+' · Victoria')
 fx('warp')
}
if(!m.captured||flat||$('mode').selectedIndex===2)fx('step',xyz(m.to).x/5)
}finally{lock(false);draw();think()}}
let hovered
renderer.domElement.onpointermove=e=>{
 if(flat||busy||computer()||game.isGameOver()||e.pointerType!=='mouse')return
 const rect=renderer.domElement.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-2*(e.clientY-rect.top)/rect.height),cam)
 const tile=ray.intersectObjects(tiles,false)[0]?.object
 if(hovered===tile)return
 renderer.domElement.onpointerleave()
 if(!tile)return
 hovered=tile;tile.base=tile.material.color.clone();tile.material.color.lerp(new T.Color(0x96faff),.21)
 renderer.domElement.style.cursor=game.get(tile.name)?.color===game.turn()||selected?'pointer':'default'
 renderSoon()
}
renderer.domElement.onpointerleave=()=>{if(hovered){hovered.material.color.copy(hovered.base);hovered=null;renderSoon()}}
renderer.domElement.onclick=e=>{
coachWorker?.terminate();coachWorker=null
renderer.domElement.onpointerleave()

if(busy||computer()||game.isGameOver())return
let rect=renderer.domElement.getBoundingClientRect()
ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-2*(e.clientY-rect.top)/rect.height),cam)
let s=ray.intersectObjects(tiles,false)[0]?.object.name
if(!flat&&!overhead&&!selected){let hit=ray.intersectObjects(pieces.children,true)[0]?.object;if(hit){while(hit.parent&&hit.parent!==pieces)hit=hit.parent;if(game.get(hit.name)?.color===game.turn())s=hit.name}}
if(flat){let x=Math.floor((e.clientX-rect.left-ox)/stepSize),y=Math.floor((e.clientY-rect.top-oy)/stepSize);if(x<0||y<0||x>7||y>7)return;s=tiles[(flipped?7-x:x)*8+(flipped?7-y:y)].name}
if(!s)return
let ms=selected?game.moves({square:selected,verbose:true}).filter(m=>m.to==s):[]
if(campaign){
 const line=missionsByWorld[chapter][3],ply=game.history().length
 if(ms.length){
  const m=ms[0]
  if(line[ply]!==m.from+m.to&&!m.san.includes('#')){$('tip').textContent='Es legal, pero busca un mate más directo.';return}
  hint=false;move(m);return
 }
 selected=game.get(s)?.color===game.turn()&&s!==selected?s:null;draw();return
}
if(lesson&&game.history().length)return
if(lesson&&s!=missions[index][2]&&!ms.some(m=>m.to==missions[index][3])){$('tip').textContent=ms.length?'Esa jugada es legal. Busca otra que cumpla la misión.':'Inténtalo de nuevo. Puedes pedir una pista.';return}
if(ms.length>1){$('prom').innerHTML='<h2>Promoción</h2>';for(let m of ms){let b=document.createElement('button');b.textContent=names[m.promotion];b.onclick=()=>{$('prom').close();move(m)};$('prom').append(b)}$('prom').showModal()}
else if(ms.length)move(ms[0])
else{selected=game.get(s)?.color==game.turn()&&s!=selected?s:null;draw()}}
$('lab').hidden=flat
for(const [key,name] of Object.entries(labels))for(const id of ['atk','def'])$(id).add(new Option(id==='atk'?name+' · '+elements[key][0]:name,key))
$('def').value='bp'
$('atk').onchange=()=>{
 const c=$('atk').value[0]
 for(const o of $('def').options)o.disabled=o.value[0]===c
 if($('def').value[0]===c)$('def').value=c==='w'?'bp':'wn'
}
$('atk').onchange()
$('lab').onclick=()=>{if(!busy&&!computer())$('arena').showModal()}
$('watch').onclick=()=>{$('arena').close();preview($('atk').value,$('def').value,$('slow').checked)}
$('demo').onclick=()=>preview('wn','bp',false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&busy)skip=true;if(e.code==='Space'&&cinema&&e.target.tagName!=='BUTTON'){e.preventDefault();pauseDuel()}})
async function preview(a,b,slow,square='e4'){if(busy){skip=true;return}if(computer())return;lock(true);try{await fight(a,b,square,slow)}finally{lock(false);draw()}}
$('view').hidden=flat
$('view').onclick=()=>{overhead=!overhead;$('view').textContent=overhead?'Vista orbital':'Vista táctica';camera();draw()}
$('flip').onclick=()=>{flipped=!flipped;camera();draw()}
$('undo').onclick=()=>{serial++;game.undo();if(computer())game.undo();selected=null;draw();think()}
const rivalList=$('opponent')
const energies=document.createElement('optgroup')
energies.label='Guardianes de energía'
opponents.forEach(([id,style],i)=>energies.append(new Option((i+1)+' · '+id.toUpperCase()+' · '+style,id)))
rivalList.append(energies)
function previewRival(){
 const rival=profile(rivalList.selectedIndex),panel=$('rivalCard')
 panel.hidden=!rival
 if(!rival)return
 const [id,style,tip]=rival
 panel.style.backgroundImage='linear-gradient(90deg,#06091bf5,#081024a6),url(/'+(id==='gaia'?'orbit':id)+'.webp)'
 $('rivalLevel').textContent=id.toUpperCase()+' · Nivel '+(rivalList.selectedIndex-3)+' de 5'
 $('rivalStyle').textContent=style
 $('rivalTip').textContent=tip
}
rivalList.onchange=previewRival
$('newGame').onclick=()=>{rivalList.selectedIndex=lesson?parked.ai:ai;previewRival();$('setup').showModal()}
$('challenge').onclick=()=>{
 rivalList.selectedIndex=profile(ai)?ai:4
 previewRival()
 $('setup').showModal()
}
$('start').onclick=()=>{if(busy)return;
 if(!$('portal').hidden)portal(false)
 matchId=newMatchId();campaign=false;lesson=false;game.reset();ai=$('opponent').selectedIndex;if(profile(ai))world(profile(ai)[0]);human=$('side').selectedIndex?'b':'w';flipped=human=='b';selected=null;$('setup').close();camera();draw();think()}
$('assets').onclick=()=>$('imports').showModal()
const getKey=()=>$('faction').value+$('kind').value+$('form').value
$('file').onchange=async e=>{let k=getKey(),f=e.target.files[0];if(!f)return;try{let data=await loader.parseAsync(await f.arrayBuffer(),'');if(new T.Box3().setFromObject(data.scene).isEmpty())throw Error();custom[k]=data;$('msg').textContent='Modelo cargado · '+f.name;draw()}catch{$('msg').textContent='No se pudo leer el modelo.'}e.target.value=''}
$('remove').onclick=()=>{delete custom[getKey()];draw();$('msg').textContent='Diseño restaurado'}
function enter(i){
 serial++;index=i;lesson=true;hint=false;ai=2;human='w';flipped=false;selected=null;game.load(missions[i][1]);camera();draw()
}
const inspect=reviewUI((a,b,square)=>preview(a,b,true,square),flat)
$('inspect').onclick=()=>{if(!busy&&!lesson&&!computer())inspect(game.history(),flipped)}
$('mentor').onclick=()=>{
 mentor=!mentor;advice=null;coachWorker?.terminate();coachWorker=null
 try{localStorage.setItem('orbi.mentor',String(mentor))}catch{}
 draw()
}
try{mentor=localStorage.getItem('orbi.mentor')==='true'}catch{}
$('suggest').onclick=()=>{
 if(busy||computer()||lesson||game.isGameOver())return
 const fen=game.fen(),id=serial
 coachWorker?.terminate()
 $('tip').textContent='Buscando una jugada para explorar…'
 function show(san){
  if(id!==serial||busy||lesson||fen!==game.fen()||!$('portal').hidden)return
  const legal=game.moves({verbose:true})
  const move=legal.find(m=>m.san===san)||legal.find(m=>m.san.includes('#'))||legal.find(m=>m.captured)||legal[0]
  if(!move)return
  mentor=true;advice={fen,move};selected=move.from;draw()
 }
 try{
  const engine=coachWorker=new Worker('/engine.js')
  function finish(san){
   if(coachWorker!==engine)return
   engine.terminate();coachWorker=null;show(san)
  }
  engine.onmessage=e=>finish(e.data);engine.onerror=()=>finish(null)
  engine.postMessage(game.history())
  setTimeout(()=>finish(null),5000)
 }catch{show(null)}
}
function openMap(){
 if(busy)return
 const medals=trophies(),{worlds,seals}=progress(medals)
 $('scoreMap').textContent=worlds+'/5 mundos · '+seals+'/5 sellos'+(seals===5?' · Guardián del Nexus':'')
 $('chapters').replaceChildren()
 chapters.forEach(([realm,title],i)=>{
  const row=document.createElement('div')
  row.className='realmRow'
  row.style.setProperty('--art','url(/'+(realm==='gaia'?'orbit':realm)+'.webp)')
  for(const j of [i,i+chapters.length]){
   const b=document.createElement('button'),trial=j!==i,won=medals[rewardKey(j)]
   const heading=document.createElement('strong'),caption=document.createElement('span')
   b.disabled=!available(j,medals)
   heading.textContent=trial?(won?'✦ '+trials[i][6]:'Prueba del guardián'):(won?'✓ ':'0'+(i+1)+' · ')+realm.toUpperCase()
   caption.textContent=b.disabled?'Libera '+realm.toUpperCase():missionsByWorld[j][1]
   b.append(heading,caption)
   b.classList.toggle('earned',!!won)
   b.onclick=()=>{
    $('map').close()
    if(!$('portal').hidden)portal(false)
    if(!lesson)parked={hist:game.history(),ai,human,flipped}
    if(!campaign)parked.world=document.body.dataset.world
    loadChapter(j)
   }
   row.append(b)
  }
  $('chapters').append(row)
 })
 $('map').showModal()
}
function loadChapter(i){
 if(!available(i,trophies()))return
 serial++;worker?.terminate();worker=null
 chapter=i;campaign=true;lesson=true;ai=2;human='w';flipped=false;selected=null;hint=false
 game.load(missionsByWorld[i][2]);world(missionsByWorld[i][0],false);camera();draw()
}
$('returnMap').onclick=$('journey').onclick=$('story').onclick=openMap
function back(){
 if(campaign){campaign=false;world(parked.world||'gaia')}
 serial++;lesson=false;game.reset();for(let m of parked.hist)game.move(m);ai=parked.ai;human=parked.human;flipped=parked.flipped;selected=null;camera();draw();think()
}
$('learn').onclick=()=>{if(busy)return;if(lesson)return back();parked={hist:game.history(),ai,human,flipped};enter(Math.max(0,missions.findIndex(m=>!completed()[m[1]])))}
$('levels').onchange=()=>{if(lesson&&!busy)enter(Number($('levels').value))}
$('prev').onclick=()=>{if(busy)return;if(campaign)loadChapter(chapter);else if(index)enter(index-1)}
$('assist').onclick=()=>{if(busy)return
if(campaign){
 if(game.isCheckmate())return chapter>=chapters.length?openMap():loadChapter(chapter+chapters.length)
 hint=!hint;selected=hint?missionsByWorld[chapter][3][game.history().length].slice(0,2):null;draw();return
}
if(game.history().length)return index===missions.length-1?back():enter(index+1);hint=!hint;selected=hint?missions[index][2]:null;draw()}
$('info').textContent=flat?'2D':'3D · WebGL 2'
$('mode').onchange=()=>{if(!busy)draw()}
try{
 const saved=JSON.parse(localStorage.getItem('orbi.save'))
 if(saved&&([0,1,2,3].includes(saved.ai)||profile(saved.ai))&&['b','w'].includes(saved.human)){
  for(const move of saved.moves)game.move(move)
  if(typeof saved.matchId==='string'&&saved.matchId)matchId=saved.matchId
  ai=saved.ai;human=saved.human;flipped=!!saved.flipped;overhead=!!saved.overhead
  $('mode').selectedIndex=saved.mode
  $('opponent').selectedIndex=ai;$('side').selectedIndex=human==='b'?1:0
  $('view').textContent=overhead?'Vista orbital':'Vista táctica'
 }
}catch{game.reset()}
function portal(open){
 $('portal').hidden=!open
 document.body.classList.toggle('intro',open)
 document.querySelector('main').inert=open
 $('story').hidden=lesson;$('show').disabled=computer();$('train').textContent=lesson?'Volver a misión':'Academia';$('play').textContent=game.history().length?'Continuar partida　 →':'Entrar al tablero　 →'
 if(open){
  if(!flat){
   cover??=showcase(scene,load,body,renderSoon)
   cover.open()
  }
  const stats=summarize(career,progress(trophies()),lessonCount())
  $('profileOpen').textContent='Mi perfil · '+stats.name+' · '+stats.xp+' XP'
  $('progressHome').textContent=progress(trophies()).worlds+'/5 mundos · '+progress(trophies()).seals+'/5 sellos'
  worker?.terminate();worker=null;serial++;$('play').focus({preventScroll:true})}
 else if(!lesson)think()
 camera()
}
$('show').hidden=flat
$('home').onclick=()=>{if(!busy)portal(true)}
$('home').onkeydown=e=>{if(e.key==='Enter')$('home').click()}
$('play').onclick=()=>portal(false)
$('train').onclick=()=>{portal(false);if(!lesson)$('learn').click()}
$('show').onclick=()=>{portal(false);if(!computer())preview(...rivals,false)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('career').open&&!$('setup').open&&!$('map').open&&!$('gallery').open&&!$('portal').hidden)portal(false)})
installGallery({load,body,tips,names,flat,fx})
draw();portal(true)
