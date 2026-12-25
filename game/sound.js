// All sources are rendered recordings. Use one context so a single gesture
// unlocks music, spoken dialogue and simultaneous effects on mobile.
const mixer = {
  ctx:null, master:null, buffers:{}, pending:{}, music:[], speech:null,
  lastEffect:new Map(), events:[], enabled:false, mixKey:''
}
function decodeTrack(key){
  if(mixer.pending[key])return mixer.pending[key]
  const ctx=mixer.ctx
  return mixer.pending[key]=fetch(key+'.mp3?v=5').then(response=>{
    if(!response.ok)throw Error(key+' failed to load')
    return response.arrayBuffer()
  }).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
    mixer.buffers[key]=buffer
    return buffer
  }).catch(error=>{
    console.warn('Audio asset',key,error)
    delete mixer.pending[key]
    return null
  })
}
function prepareAudio(){
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context||mixer.ctx)return
  const ctx=mixer.ctx=new Context()
  mixer.master=ctx.createGain()
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-6
  limiter.ratio.value=8
  mixer.master.connect(limiter).connect(ctx.destination)
  for(const name of ['0','effects','1','2',...Object.keys(clips)])decodeTrack(name)
}
function unlock(){
  prepareAudio()
  const ctx=mixer.ctx
  if(!ctx)return
  if(ctx.state!=='running')ctx.resume().catch(()=>toast('Tap the game to enable sound'))
  mixer.enabled=true
  for(let i=0;i<3;i++){
    if(mixer.music[i])continue
    const gain=ctx.createGain()
    gain.gain.value=0
    gain.connect(mixer.master)
    mixer.music[i]=gain
    decodeTrack(String(i)).then(buffer=>{
      if(!buffer){mixer.music[i]=null;return}
      const source=ctx.createBufferSource()
      source.buffer=buffer
      source.loop=true
      source.connect(gain)
      source.start()
      mixer.mixKey=''
    })
  }
  mixAudio()
}
function mixAudio(){
  if(!mixer.enabled)return
  const intensity=mode==='title'?0:foes.some(f=>f.big&&dist(f,actors[0])<800)?2:
    dungeon()?.65+.22*(objective()?.act||0):0
  const key=[opt.music,opt.audio,intensity,cut>=0].join('/')
  if(key===mixer.mixKey)return
  mixer.mixKey=key
  const time=mixer.ctx.currentTime
  mixer.master.gain.setTargetAtTime(opt.audio?1:0,time,.01)
  mixer.music.forEach((gain,i)=>{
    if(!gain)return
    const target=opt.music?[1.32,.92,.59][i]*(cut>=0?.29:1)*Math.max(0,1-Math.abs(i-intensity)):0
    gain.gain.setTargetAtTime(target,time,!opt.music?.02:cut>=0?.08:time<1?.12:.55)
  })
}
function playSample(name,i,level,rate=1){
  const ctx=mixer.ctx,buffer=mixer.buffers[name]
  if(!ctx||!buffer||!mixer.enabled||!opt.audio)return
  const [start,duration]=clips[name][i]
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=buffer
  source.playbackRate.value=rate
  gain.gain.value=level
  source.connect(gain).connect(mixer.master)
  source.start(0,start,duration)
  return source
}
function stopSpeech(){
  if(mixer.speech)mixer.speech.stop()
  mixer.speech=null
}
function playVoice(){
  stopSpeech()
  if(cut<0)return
  const id=cut,{who,index,text}=cue(),name='lead'+who
  const clip=clips[name]?.[index]
  beatStart=performance.now()
  const rate=who===3?.99:1.11
  after=beatStart+(clip?clip[1]*1000/rate+135:Math.max(2400,text.length*47))
  if(!opt.audio||!mixer.ctx)return
  if(!clip){localEffect(who>=8&&who<12?16:21,self().x,self().y,.22);return}
  const started=beatStart
  decodeTrack(name).then(buffer=>{
    if(!buffer||cut!==id||started!==beatStart)return
    mixer.speech=playSample(name,index,1.06,rate)
    after=performance.now()+clip[1]*1000/rate+135
  })
}
function localEffect(index,x,y,volume){
  if(!opt.audio||!mixer.enabled)return
  const p=self(), distance=p?dist({x,y},p):0
  if(distance>840)return
  const time=performance.now(),last=mixer.lastEffect.get(index)??-Infinity
  if(time-last<(index>=12&&index<=16?960:105))return
  mixer.lastEffect.set(index,time)
  playSample('effects',index,volume*clamp(1-distance/900,.12,1),.96+.08*Math.random())
}
function soundAt(index,p,volume=.6){
  localEffect(index,p.x,p.y,volume)
  if(leader()&&ids.length>1)mixer.events.push([index,p.x,p.y,volume])
}
function creatureSound(f){
  const type=f.big?16:({8:14,9:15,10:13,11:12,15:13})[f.idArt]??14
  soundAt(type,f,f.big?.7:.48)
}
// Safari may suspend the context after audio focus changes.
for(const type of ['pointerup','keydown'])window.addEventListener(type,()=>{
  if(mixer.enabled&&mixer.ctx?.state!=='running')unlock()
})
