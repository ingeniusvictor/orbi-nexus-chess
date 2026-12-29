import * as T from 'three'
export const palettes={
 gaia:[0x49ffb2,0xcfff62],termo:[0xff4b12,0xffc04b],hydro:[0x008aff,0x49ffff],
 foton:[0xffa418,0xfff7bb],quantum:[0xb44eff,0x56eaff]
}
// The plate never rises under a piece, a legal destination or a selection.
export function lift(d,age){
 const u=(age-d*.106)/.68
 return u<=0||u>=1?0:.085*Math.sin(Math.PI*u)**2
}
export function reactors(parent,gems){
 const uniforms={clock:{value:0},power:{value:0},tone:{value:new T.Color()},accent:{value:new T.Color()},turn:{value:1}}
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 p;
 void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec2 p;
 uniform float clock,power,turn;uniform vec3 tone,accent;
 float glow(float d,float w){return w*w/(w*w+d*d);}
 void main(){
  vec2 q=abs(p)-vec2(4.69,2.1);
  float r=length(q),a=atan(q.y,q.x+.00001),t=clock*turn;
  vec3 c=mix(tone,accent,.5+.5*sin(a*3.-t*2.));
  float rotor=.2+.8*smoothstep(-.5,.4,sin(a*6.-t*3.));
  float f=glow(r-.53,.013)*rotor+.48*glow(r-.61,.006)+.4*glow(r-.49,.05);
  f+=glow(r-.385,.021)+glow(r,.28)*.64;
  f+=glow(r-.57,.022)*step(.86,cos(48.*a))*.72;
  float z=p.y;
  for(int j=0;j<3;j++){
   float k=float(j);
   float path=q.x-.13*sin(3.*z-t*1.7+k*2.)*sin(1.496*z);
   float packet=pow(.5+.5*cos(z*4.-t*5.+k*2.),5.);
   float wire=(glow(path,.012)+.24*glow(path,.054))*(.16+packet);
   f+=wire*(1.-smoothstep(1.62,1.94,abs(z)));
  }
  f*=(1.-smoothstep(.61,.81,abs(q.x)))*(1.-smoothstep(2.71,2.91,abs(p.y)));
  gl_FragColor=vec4(c*f*f*(.46+power*.55),1.);
  #include <colorspace_fragment>
 }`})
 const strip=new T.PlaneGeometry(1.66,5.86)
 for(const side of [-1,1]){
  const plane=new T.Mesh(strip,mat)
  plane.rotation.x=-Math.PI/2;plane.position.set(side*4.69,-.18,0);parent.add(plane)
 }
 return (world,state,t,burst)=>{
  const [base,light]=palettes[world]||palettes.quantum
  uniforms.clock.value=t;uniforms.turn.value=state.black?-1:1
  uniforms.tone.value.set(state.check?0xff2148:base)
  uniforms.accent.value.set(state.check?0xff933d:light)
  uniforms.power.value=burst*(state.capture?.95:.48)+(state.check?.36:0)
  gems.forEach(g=>{
   const active=(g.position.z<0)===state.black
   g.material.emissive.copy(active?uniforms.accent.value:uniforms.tone.value)
   g.material.emissiveIntensity=(active?.68:.19)+burst*.52
   g.rotation.y=t*(active?1.25:-.56)
   g.position.y=.09+.08*Math.sin(t*2+g.position.z)+burst*.22
  })
 }
}
