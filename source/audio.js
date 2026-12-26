// Performance synthesis: a bounded pool of reusable oscillators/filter/envelope nodes.
// No network, samples, or native dependencies. AudioParam automation is scheduled against
// the audio clock; software envelope interpolation avoids reading unreliable AudioParam.value.
let audioCtx=null,master=null,softLimit=null,compressor=null,compMix=null,dryMix=null,reverbNode=null,reverbSend=null,reverbWet=null,resumePending=null;
const playingVoices=new Set(),audioPool=[],heldSources=new Map(),heldNotes=new Map(),selectedNotes=new Set();
const AUDIO_MAX=32;
let selectMode=false,audioSteals=0,audioErrors=0,peakVoices=0;
let audioConfig={volume:72,attack:5,release:45,mode:'performance',compress:false,patch:'classic',reverb:18};
function audioError(msg){audioErrors++;const el=$('keyboard-status');if(el)el.textContent=msg;const d=$('diag-error');if(d)d.textContent=msg;}
function buildStereoIR(ctx,seconds=1.35,decay=2.4){
 const len=Math.max(1,Math.floor(ctx.sampleRate*seconds));
 const buf=ctx.createBuffer(2,len,ctx.sampleRate);
 for(let ch=0;ch<2;ch++){
  const data=buf.getChannelData(ch);let lp=0;
  for(let i=0;i<len;i++){
   const env=Math.pow(1-i/len,decay),white=(Math.random()*2-1)*(ch===0?1:.96);
   lp=lp*.72+white*.28;data[i]=lp*env*.35;
  }
 }
 return buf;
}
function ensureReverb(ctx){
 if(reverbSend||!softLimit)return;
 reverbSend=ctx.createGain();reverbSend.gain.value=audioConfig.reverb/100*.55;
 master.connect(reverbSend);
 if(typeof ctx.createConvolver==='function'&&typeof ctx.createBuffer==='function'){
  reverbNode=ctx.createConvolver();reverbNode.buffer=buildStereoIR(ctx);
  reverbWet=ctx.createGain();reverbWet.gain.value=audioConfig.reverb/100;
  reverbSend.connect(reverbNode);reverbNode.connect(reverbWet);reverbWet.connect(softLimit);
 }
}
function ensureAudio(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw Error('AudioContext unavailable');
  if(!audioCtx){
   try{audioCtx=new AC({latencyHint:'interactive'});}catch(e){audioCtx=new AC();}
   master=audioCtx.createGain();master.gain.value=audioConfig.volume/100*.68;
   // A zero-lookahead, smoothly saturating safety stage, not a hard clipper.
   softLimit=audioCtx.createWaveShaper();const curve=new Float32Array(4097);
   for(let i=0;i<curve.length;i++){const x=2*i/(curve.length-1)-1,a=Math.abs(x);curve[i]=Math.sign(x)*(a<=.72?a:.72+.27*Math.tanh((a-.72)/.27));}
   softLimit.curve=curve;softLimit.oversample='none';
   compressor=audioCtx.createDynamicsCompressor();compressor.threshold.value=-12;compressor.knee.value=8;compressor.ratio.value=5;
   dryMix=audioCtx.createGain();compMix=audioCtx.createGain();dryMix.gain.value=audioConfig.compress?0:1;compMix.gain.value=audioConfig.compress?1:0;
   // Only the selected path is audible; switching is smoothly crossfaded.
   master.connect(dryMix);master.connect(compressor);compressor.connect(compMix);dryMix.connect(softLimit);compMix.connect(softLimit);softLimit.connect(audioCtx.destination);
   ensureReverb(audioCtx);
   setInterval(trimAudioPool,10000);
  }
  if(audioCtx.state==='suspended'&&!resumePending){resumePending=audioCtx.resume().catch(()=>audioError('Audio could not start. Tap a key again.')).finally(()=>resumePending=null);}
  return audioCtx;
 }catch(e){audioError('Audio is unavailable: '+(e.message||e));return null;}
}
const midiToFreq=midi=>440*Math.pow(2,(midi-69)/12);
function envelopeAt(points,t){
 if(!points.length||t<=points[0][0])return points[0]?.[1]||0;
 for(let i=1;i<points.length;i++){
  const [end,b]=points[i],[start,a]=points[i-1];
  if(t<=end)return end<=start?b:a+(b-a)*(t-start)/(end-start);
 }
 return points.at(-1)[1];
}
function setEnvelope(v,points){
 v.points=points;const g=v.slot.gain.gain;
 g.setValueAtTime(points[0][1],points[0][0]);
 for(let i=1;i<points.length;i++)g.linearRampToValueAtTime(points[i][1],points[i][0]);
}
function pruneAudio(now=audioCtx?.currentTime||0){for(const v of playingVoices)if(v.slot.owner!==v||v.slot.until<=now)playingVoices.delete(v);}
function trimAudioPool(){
 if(!audioCtx)return;const now=audioCtx.currentTime;pruneAudio(now);
 for(let i=audioPool.length-1;i>=0&&audioPool.length>8;i--){const s=audioPool[i];if(s.until+20>now)continue;
  try{s.osc.stop();s.osc2.stop();for(const node of [s.osc,s.osc2,s.harm,s.filter,s.gain])node.disconnect();}catch(e){}audioPool.splice(i,1);
 }
}
function activeVoiceCount(){pruneAudio();return playingVoices.size;}
function newAudioSlot(ctx){
 const osc=ctx.createOscillator(),osc2=ctx.createOscillator(),harm=ctx.createGain(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 osc.type='triangle';osc2.type='sine';harm.gain.value=.22;filter.type='lowpass';filter.frequency.value=1700;gain.gain.value=0;
 osc.connect(filter);osc2.connect(harm);harm.connect(filter);filter.connect(gain);gain.connect(master);
 osc.start();osc2.start();
 const slot={osc,osc2,harm,filter,gain,owner:null,until:0};audioPool.push(slot);return slot;
}
function applyPatchToSlot(slot,midi,t,atk,rel,peak){
 const f=midiToFreq(midi),patch=audioConfig.patch||'classic';
 const {osc,osc2,harm,filter,gain}=slot;
 osc.frequency.cancelScheduledValues(t);osc2.frequency.cancelScheduledValues(t);
 harm.gain.cancelScheduledValues(t);filter.frequency.cancelScheduledValues(t);gain.gain.cancelScheduledValues(t);
 if(patch==='epiano'){
  osc.type='sine';osc2.type='sine';
  osc.frequency.setValueAtTime(f,t);
  osc2.frequency.setValueAtTime(f*(midi>=76?14:7),t);
  harm.gain.setValueAtTime(peak*2.4,t);harm.gain.exponentialRampToValueAtTime(.001,t+.14);
  filter.type='lowpass';filter.frequency.setValueAtTime(Math.min(7500,f*8),t);filter.frequency.exponentialRampToValueAtTime(Math.max(900,f*2.2),t+.45);
  return {atk:Math.min(atk,.008),decay:.28,hold:peak*.42,endBoost:0};
 }
 if(patch==='pad'){
  osc.type='sawtooth';osc2.type='triangle';
  osc.frequency.setValueAtTime(f*.994,t);osc2.frequency.setValueAtTime(f*1.006,t);
  harm.gain.setValueAtTime(.55,t);
  filter.type='lowpass';filter.frequency.setValueAtTime(420,t);filter.frequency.linearRampToValueAtTime(1650,t+Math.max(.35,atk*6));
  return {atk:Math.max(atk,.09),decay:.4,hold:peak*.78,endBoost:Math.max(rel,.22)};
 }
 osc.type='triangle';osc2.type='sine';
 osc.frequency.setValueAtTime(f,t);osc2.frequency.setValueAtTime(f*2,t);
 harm.gain.setValueAtTime(.22,t);
 filter.type='lowpass';filter.frequency.setValueAtTime(2400,t);filter.frequency.linearRampToValueAtTime(950,t+.15);
 return {atk,decay:.16,hold:peak*.65,endBoost:0};
}
function createVoice(midi,startTime,gainPeak,duration=null,group='audition'){
 const ctx=ensureAudio();if(!ctx)return null;
 try{
  const now=ctx.currentTime;pruneAudio(now);
  let slot=audioPool.find(s=>s.until<=now);
  if(!slot&&audioPool.length<AUDIO_MAX)slot=newAudioSlot(ctx);
  if(!slot){
   // Fade a released/old voice before reuse. Never hard-cut an audible waveform.
   slot=[...audioPool].sort((a,b)=>Number(!a.owner?.done)-Number(!b.owner?.done)||a.until-b.until)[0];
   if(slot.owner){releaseVoice(slot.owner,true,true);playingVoices.delete(slot.owner);audioSteals++;}
  }
  const t=Math.max(now,startTime,Number.isFinite(slot.until)&&slot.until>now?slot.until+.001:now),atk=audioConfig.attack/1000,rel=audioConfig.release/1000;
  const peak=Math.min(.16,Math.max(.001,gainPeak));
  // Bound scheduled note times and ownership so stale note-off events cannot cut new voices.
  const v={slot,ctx,startTime:t,points:[],done:false,group};slot.owner=v;
  const p=applyPatchToSlot(slot,midi,t,atk,rel,peak);
  const points=[[t,0],[t+p.atk,peak],[t+p.atk+p.decay,p.hold]];
  if(duration!==null){
   const end=t+Math.max(p.atk+.01,duration+(p.endBoost||0)),releaseStart=Math.max(t+p.atk,end-rel);
   const g=envelopeAt(points,releaseStart);while(points.at(-1)[0]>releaseStart)points.pop();
   if(points.at(-1)[0]<releaseStart)points.push([releaseStart,g]);points.push([end,0]);slot.until=end;
  }else slot.until=Infinity;
  setEnvelope(v,points);playingVoices.add(v);peakVoices=Math.max(peakVoices,playingVoices.size);return v;
 }catch(e){audioError('Could not play note: '+(e.message||e));return null;}
}
function releaseVoice(v,fast=false,force=false){
 if(!v||v.slot.owner!==v||(!force&&v.done))return;
 v.done=true;
 const now=v.ctx.currentTime,g=v.slot.gain.gain,fade=fast?.008:audioConfig.release/1000;
 if(v.slot.until<=now){playingVoices.delete(v);return;}
 try{
  if(v.startTime>now){
   // Keep a preceding steal fade intact if the new scheduled note is cancelled.
   g.cancelScheduledValues(v.startTime);g.setValueAtTime(0,v.startTime);v.slot.until=v.startTime;v.points=[[v.startTime,0]];
  }else{
   const current=Math.max(0,envelopeAt(v.points,now));
   g.cancelScheduledValues(now);setEnvelope(v,[[now,current],[now+fade,0]]);v.slot.until=now+fade;
  }
 }catch(e){audioError('Note release failed: '+(e.message||e));}
}
function playTone(midi,startTime,duration=1.4,gainPeak=.14){return createVoice(midi,startTime,gainPeak,duration,'audition');}
function playVoices(voiceList,arpMs=0){
 const ctx=ensureAudio();if(!ctx)return;const now=ctx.currentTime+.008,vol=Math.min(.15,.37/Math.max(1,voiceList.length));
 voiceList.forEach((v,idx)=>playTone(v.midi,now+(idx*arpMs)/1000,arpMs?1.35:1.75,vol));
}
function updateAudioSettings(){
 audioConfig={
  volume:Number($('audio-volume').value),attack:Number($('audio-attack').value),release:Number($('audio-release').value),
  mode:$('audio-mode').value,compress:$('audio-compressor').checked,
  patch:$('audio-patch')?.value||'classic',reverb:Number($('audio-reverb')?.value??18)
 };
 if(audioCtx){
  const t=audioCtx.currentTime;
  master.gain.setTargetAtTime(audioConfig.volume/100*.68,t,.025);
  dryMix.gain.setTargetAtTime(audioConfig.compress?0:1,t,.02);compMix.gain.setTargetAtTime(audioConfig.compress?1:0,t,.02);
  if(reverbSend)reverbSend.gain.setTargetAtTime(audioConfig.reverb/100*.55,t,.025);
  if(reverbWet)reverbWet.gain.setTargetAtTime(audioConfig.reverb/100,t,.025);
 }
 $('volume-value').textContent=audioConfig.volume+'%';$('attack-value').textContent=audioConfig.attack+' ms';$('release-value').textContent=audioConfig.release+' ms';
 if($('reverb-value'))$('reverb-value').textContent=audioConfig.reverb+'%';
}
