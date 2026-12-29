import * as T from 'three'
const clamp=x=>T.MathUtils.clamp(x,0,1)
export function flight(t){
 const u=clamp((t-.36)/.156)
 return 4*u*(1-u)
}
export function compression(t){
 const load=T.MathUtils.smoothstep(t,.28,.345)-T.MathUtils.smoothstep(t,.345,.38)
 const land=T.MathUtils.smoothstep(t,.5,.54)-T.MathUtils.smoothstep(t,.54,.624)
 return .62*load+land
}
// Painted in arena coordinates so the expanding wake stays at touchdown.
export function ground(group,color,defender=false){
 const uniforms={tone:{value:new T.Color(color)},centre:{value:new T.Vector2()},height:{value:0},
  strength:{value:0},origin:{value:new T.Vector2()},phase:{value:0}}
 const shader=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 p;
   void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;
   uniform vec3 tone;uniform vec2 centre,origin;
   uniform float height,strength,phase;
   void main(){
    vec2 delta=(p-centre)*vec2(1.,1.27);
    float shadow=.86*exp(-dot(delta,delta)/(0.107+.27*height))/(1.+4.*height);
    vec2 q=p-origin;
    float a=atan(q.y,q.x+.00001);
    float d=length(q)-(.13+.98*phase);
    float rim=exp(-abs(d)*54.)+.27*exp(-abs(d)*9.);
    float echo=exp(-abs(d+.115)*75.)*smoothstep(.12,.65,sin(12.*a));
    float glow=(rim+.72*echo)*smoothstep(0.,.1,phase)*(1.-phase);
    float alpha=clamp(shadow+glow,0.,1.);
    gl_FragColor=vec4(mix(vec3(.001,.003,.01),tone,clamp(glow*1.7,0.,1.)),strength*alpha);
    #include <colorspace_fragment>
   }`})
 const plane=new T.Mesh(new T.CircleGeometry(1.92,72),shader)
 plane.owned=true;plane.rotation.x=-Math.PI/2;plane.position.y=.024;plane.renderOrder=1
 group.add(plane)
 return (actor,t,kind,reduced)=>{
  const u=uniforms
  u.centre.value.set(actor.position.x,actor.position.z)
  u.height.value=Math.max(0,actor.position.y-.03)
  u.strength.value=clamp(actor.scale.x)
  plane.visible=u.strength.value>.01
  u.origin.value.set(defender?.82:-.41,0)
  u.phase.value=reduced?0:defender?clamp((t-.522)/.16):kind==='n'?clamp((t-.516)/.174):0
 }
}
