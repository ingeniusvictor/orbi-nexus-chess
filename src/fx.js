let ctx,enabled=false
export function toggleFX(){
 try{
 ctx??=new AudioContext()
 ctx.resume().catch(()=>{})
 enabled=!enabled
 }catch{return null}
 return enabled
}
// Synthesized effects only. No audio downloads.
export function fx(kind,x=0){
 if(!enabled||ctx?.state!=='running')return
 const now=ctx.currentTime,hit=kind==='impact',step=kind==='step'
 const time=step?.12:hit?.59:.4
 const amp=ctx.createGain(),pan=ctx.createStereoPanner()
 pan.pan.value=Math.max(-.7,Math.min(.7,x))
 amp.connect(pan);pan.connect(ctx.destination)
 amp.gain.setValueAtTime(.0001,now)
 amp.gain.exponentialRampToValueAtTime(hit?.16:.065,now+(step||hit?.006:.12))
 amp.gain.exponentialRampToValueAtTime(.0001,now+time)
 const osc=ctx.createOscillator()
 osc.frequency.setValueAtTime(step?430:hit?164:60,now)
 osc.frequency.exponentialRampToValueAtTime(step?100:hit?33:350,now+time*.72)
 osc.connect(amp);osc.start();osc.stop(now+time)
 const buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*time),ctx.sampleRate)
 const data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
 const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 noise.buffer=buf;filter.type='bandpass'
 filter.frequency.setValueAtTime(hit?3900:step?2000:360,now)
 filter.frequency.exponentialRampToValueAtTime(hit?100:step?650:3400,now+time)
 noise.connect(filter);filter.connect(amp);noise.start()
}
