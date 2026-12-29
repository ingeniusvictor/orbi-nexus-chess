import * as T from 'three'
import {palettes} from './reactor.js'

export const realms=['gaia','termo','hydro','foton','quantum']
export const phenomena=['Aurora boreal','Brasas volcánicas','Corrientes marinas','Corona solar','Órbitas cuánticas']

// Clip-space sky at the far plane. Opaque squares and characters occlude it.
const sky=`
varying vec2 uvSky;
uniform float time,aspect,pulse;
uniform int realm;
uniform vec3 tint,light;
float line(float x,float w){return w/(w+abs(x));}
void main(){
 vec2 p=uvSky;
 float t=time,x=p.x*aspect,y=p.y;
 float power=0.;
 vec3 c=tint;
 if(realm==0){
  float a=y-.61-.09*sin(6.*x+t*.57)-.06*sin(10.*x-t*.38);
  float curtains=.68+.18*sin(x*121.+t)+.14*sin(x*57.-t*1.8);
  power=curtains*exp(-abs(a)*(a>0.?5.:36.))+.24*line(a,.008);
  c=mix(tint,vec3(.13,.46,1.),smoothstep(.0,.21,a));
 }else if(realm==1){
  float f=x+.06*sin(t*.6+7.*y)+.033*cos(t+16.*y);
  power=(.56+.23*sin(22.*f-t)+.16*cos(58.*f+2.*t))*pow(1.-y,2.);
  c=mix(tint,light,.34+.25*sin(15.*f));
 }else if(realm==2){
  float a=x+.35*y+.025*sin(7.*y+t*.7);
  float rays=pow(.5+.5*cos(36.*a+t*.75+sin(13.*a-t)),4.);
  float caustic=sin(27.*a+t)+sin(y*49.+t*.81+cos(x*20.));
  power=.46*rays*y+.31*line(caustic,.068);
  c=mix(tint,light,y);
 }else if(realm==3){
  vec2 q=vec2(x-.19*aspect,y-.74);
  float a=atan(q.y,q.x+.0001),r=length(q);
  float flame=.191+.012*sin(a*11.+t)+.009*sin(a*19.-1.4*t);
  power=.78*line(r-flame,.009)+.32*exp(-5.*r)*pow(abs(sin(a*9.+.24*t)),8.);
  c=mix(light,tint,smoothstep(.17,.28,r));
 }else{
  vec2 q=vec2(x-.24*aspect,y-.64);
  for(int i=0;i<3;i++){
   float k=float(i),a=.3+k*.91+.13*sin(.5*t+k);
   vec2 u=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
   float d=length(u*vec2(1.,2.3))-.271;
   power+=line(d,.0025)*(.55+.42*sin(atan(u.y,u.x+.0001)*3.-1.2*t+k));
  }
  c=mix(tint,light,.45+.4*sin(t*.55+9.*y));
 }
 vec2 edge=smoothstep(vec2(0.),vec2(.055),min(p,1.-p));
 gl_FragColor=vec4(c,clamp(power*(.85+pulse)*edge.x*edge.y,0.,.85));
 #include <colorspace_fragment>
}`
export function weather(scene){
 const uniforms={time:{value:0},aspect:{value:1},pulse:{value:0},realm:{value:0},
  tint:{value:new T.Color()},light:{value:new T.Color()}}
 const layer=new T.Group()
 scene.add(layer)
 const shared={uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending}
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({...shared,
  vertexShader:'varying vec2 uvSky; void main(){uvSky=uv; gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:sky}))
 const seeds=new T.BufferGeometry()
 const xyz=new Float32Array(128*3)
 for(let i=0;i<xyz.length;i++)xyz[i]=(i*.618033989+i*i*.04131)%1
 seeds.setAttribute('position',new T.BufferAttribute(xyz,3))
 const dust=new T.Points(seeds,new T.ShaderMaterial({...shared,vertexShader:`
 uniform float time,aspect;uniform int realm;varying float alpha;
 void main(){
 float t=time,k=position.z;
 vec2 p=position.xy;
 p.y=fract(p.y+t*(.024+.047*k)*(realm==1?2.:1.));
 p.x+=.028*sin(6.*p.y+t+43.*k);
 if(realm==4||realm==3){
  float a=position.y*6.283+t*(.14+k*.25);
  vec2 center=realm==4?vec2(.24,.64):vec2(.19,.74);
  p=center+vec2(cos(a)/aspect,sin(a))*(.2+.23*k);
 }
 alpha=(.42+.38*sin(38.*k+t*1.5))*smoothstep(0.,.09,min(p.y,1.-p.y));
 gl_Position=vec4(2.*p-1.,1.,1.);
 gl_PointSize=(realm==2?13.:8.)*(.45+k);
 }`,fragmentShader:`
 uniform vec3 light;uniform int realm;varying float alpha;
 void main(){
 vec2 q=gl_PointCoord-.5;
 if(realm==1)q.x*=2.5;
 float r=length(q);
 float f=realm==2?exp(-abs(r-.32)*31.):realm==1?1.6*exp(-r*5.):exp(-r*8.);
 gl_FragColor=vec4(light,f*alpha);
 #include <colorspace_fragment>
 }`}))
 for(const o of [veil,dust]){o.frustumCulled=false;o.renderOrder=-20;layer.add(o)}
 const rim=new T.DirectionalLight(0xffffff,0)
 scene.add(rim)
 let previous='',start=0
 return (id,ms,aspect,enabled,reduced)=>{
  layer.visible=enabled
  if(!enabled){rim.intensity=0;return}
  if(previous!==id){previous=id;start=ms}
  const t=reduced?0:ms*.001
  const pulse=reduced?0:1-T.MathUtils.smoothstep(ms-start,0,1600)
  const [base,bright]=palettes[id]
  uniforms.time.value=t;uniforms.aspect.value=aspect;uniforms.pulse.value=pulse
  uniforms.realm.value=realms.indexOf(id);uniforms.tint.value.set(base);uniforms.light.value.set(bright)
  rim.color.set(base).lerp(uniforms.light.value,.27+.16*Math.sin(t*.8))
  rim.position.set(-5+2*Math.sin(t*.37),3,-4)
  rim.intensity=.86+.21*Math.cos(t*.91)+pulse*.68
 }
}
