'use strict';
(() => {
const $ = id => document.getElementById(id);
const mod = (n,m=12) => ((n%m)+m)%m;
const NAT={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const LETTERS=Object.keys(NAT);
const SHARPS=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const FLATS=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const ROOTS=['C','C♯','D♭','D','D♯','E♭','E','F','F♯','G♭','G','G♯','A♭','A','A♯','B♭','B','C♭','E♯','F♭','B♯'];

const CHORDS = [
 ['maj','Major','', 'triads',[0,4,7],['1','3','5'],'Bright, stable triad.'],
 ['min','Minor','m','triads',[0,3,7],['1','♭3','5'],'Minor third gives a darker quality.'],
 ['dim','Diminished','dim','triads',[0,3,6],['1','♭3','♭5'],'Two minor thirds; tense, unstable quality.'],
 ['aug','Augmented','aug','triads',[0,4,8],['1','3','♯5'],'Two major thirds; ambiguous, open tension.'],
 ['sus2','Suspended 2nd','sus2','triads',[0,2,7],['1','2','5'],'Replaces the third with the second.'],
 ['sus4','Suspended 4th','sus4','triads',[0,5,7],['1','4','5'],'Replaces the third with the fourth.'],
 ['power','Power chord','5','triads',[0,7],['1','5'],'Root and fifth; neither major nor minor.'],
 ['maj6','Major 6th','6','sevenths',[0,4,7,9],['1','3','5','6'],'Major triad plus the sixth.'],
 ['min6','Minor 6th','m6','sevenths',[0,3,7,9],['1','♭3','5','6'],'Minor triad with a major sixth.'],
 ['maj7','Major 7th','maj7','sevenths',[0,4,7,11],['1','3','5','7'],'Smooth major color, useful in soul and jazz.'],
 ['min7','Minor 7th','m7','sevenths',[0,3,7,10],['1','♭3','5','♭7'],'Rounded minor color, common in soul and R&B.'],
 ['dom7','Dominant 7th','7','sevenths',[0,4,7,10],['1','3','5','♭7'],'Major third and minor seventh create tension.'],
 ['dim7','Diminished 7th','dim7','sevenths',[0,3,6,9],['1','♭3','♭5','♭♭7'],'Symmetrical stack of minor thirds.'],
 ['m7b5','Half-diminished 7th','m7♭5','sevenths',[0,3,6,10],['1','♭3','♭5','♭7'],'Diminished triad plus a minor seventh.'],
 ['minmaj7','Minor major 7th','m(maj7)','sevenths',[0,3,7,11],['1','♭3','5','7'],'Minor triad with a major seventh.'],
 ['aug7','Augmented 7th','7♯5','sevenths',[0,4,8,10],['1','3','♯5','♭7'],'Dominant seventh with raised fifth.'],
 ['augmaj7','Augmented major 7th','maj7♯5','sevenths',[0,4,8,11],['1','3','♯5','7'],'Augmented triad with a major seventh.'],
 ['7sus4','Dominant 7 suspended 4th','7sus4','sevenths',[0,5,7,10],['1','4','5','♭7'],'Suspended fourth with a minor seventh.'],
 ['add9','Major add 9','add9','extended',[0,4,7,14],['1','3','5','9'],'Major triad plus ninth, without a seventh.'],
 ['madd9','Minor add 9','m(add9)','extended',[0,3,7,14],['1','♭3','5','9'],'Minor triad plus ninth, without a seventh.'],
 ['69','Major 6/9','6/9','extended',[0,4,7,9,14],['1','3','5','6','9'],'Major sixth chord plus ninth.'],
 ['maj9','Major 9th','maj9','extended',[0,4,7,11,14],['1','3','5','7','9'],'Lush major extension for R&B and neo-soul.'],
 ['min9','Minor 9th','m9','extended',[0,3,7,10,14],['1','♭3','5','♭7','9'],'Minor seventh with a major ninth.'],
 ['dom9','Dominant 9th','9','extended',[0,4,7,10,14],['1','3','5','♭7','9'],'Dominant seventh plus ninth.'],
 ['7sus9','Dominant 9sus4 (Gospel)','9sus4','extended',[0,5,7,10,14],['1','4','5','♭7','9'],'Lush gospel / 90s R&B dominant suspension.'],
 ['7b9','Dominant 7 flat 9','7♭9','extended',[0,4,7,10,13],['1','3','5','♭7','♭9'],'Dominant seventh with a flat ninth.'],
 ['7s9','Dominant 7 sharp 9','7♯9','extended',[0,4,7,10,15],['1','3','5','♭7','♯9'],'Altered dominant with a sharp ninth.'],
 ['7b13','Dominant 7 flat 13','7♭13','extended',[0,4,7,10,20],['1','3','5','♭7','♭13'],'Soulful gospel/jazz turn-around dominant.'],
 ['7alt','Altered Dominant','7alt','extended',[0,4,10,13,15,20],['1','3','♭7','♭9','♯9','♭13'],'Maximum gospel/jazz pull to the tonic (♭9, ♯9, ♭13).'],
 ['maj11','Major 11th','maj11','extended',[0,4,7,11,14,17],['1','3','5','7','9','11'],'Full major extension; third and eleventh may clash.'],
 ['min11','Minor 11th','m11','extended',[0,3,7,10,14,17],['1','♭3','5','♭7','9','11'],'Spacious minor extension.'],
 ['minadd11','Minor add 11','m(add11)','extended',[0,3,7,17],['1','♭3','5','11'],'Open, moody minor color for 90s R&B and modern dancehall.'],
 ['dom11','Dominant 11th','11','extended',[0,4,7,10,14,17],['1','3','5','♭7','9','11'],'Full extension; third is often omitted in practice.'],
 ['9s11','Dominant 9 sharp 11','9♯11','extended',[0,4,7,10,14,18],['1','3','5','♭7','9','♯11'],'Bright Lydian-dominant tension for neo-soul and fusion.'],
 ['maj13','Major 13th','maj13','extended',[0,4,7,11,14,17,21],['1','3','5','7','9','11','13'],'Full theoretical major stack; simplify voicings as needed.'],
 ['min13','Minor 13th','m13','extended',[0,3,7,10,14,17,21],['1','♭3','5','♭7','9','11','13'],'Minor seventh extended up to major thirteenth.'],
 ['dom13','Dominant 13th','13','extended',[0,4,7,10,14,17,21],['1','3','5','♭7','9','11','13'],'Full dominant extension; fifth and eleventh often omitted.'],
 ['7s11','Dominant 7 sharp 11','7♯11','extended',[0,4,7,10,18],['1','3','5','♭7','♯11'],'Dominant seventh with raised eleventh.'],
 ['maj7s11','Major 7 sharp 11','maj7♯11','extended',[0,4,7,11,18],['1','3','5','7','♯11'],'Major seventh with Lydian color.'],
 ['maj9s11','Major 9 sharp 11','maj9♯11','extended',[0,4,7,11,14,18],['1','3','5','7','9','♯11'],'Dreamy 70s/neo-soul tonic or subdominant color.'],
].map(([id,name,symbol,family,intervals,degrees,desc])=>({id,name,symbol,family,intervals,degrees,desc}));

const FAMILIES={triads:'Triads & suspended',sevenths:'Sixths & sevenths',extended:'Extended & altered'};

// Data-driven lookup maps (clean, O(1), easy to extend)
const GENRE_PRESETS = {
  all: { label: 'All styles (40 chords)', chords: null },
  reggae: { label: 'Reggae / Lovers Rock', chords: ['maj','min','min7','maj7','dom7','sus4','7sus4','maj6','min6','add9','madd9'] },
  dancehall: { label: 'Dancehall (80s–2000s)', chords: ['min','maj','power','sus2','sus4','min7','dom7','minadd11','dim'] },
  rnb_neosoul: { label: 'R&B / Neo-Soul', chords: ['maj7','min7','maj9','min9','dom9','min11','maj13','min13','dom13','7sus9','69','maj9s11','m7b5'] },
  boom: { label: 'East Coast Boom-Bap', chords: ['maj7','min7','dom7','maj9','min9','dom9','dim7','m7b5','min11'] },
  trap: { label: 'Southern Trap / Trap Soul', chords: ['min','maj','sus2','sus4','madd9','min7','maj7','min9','7sus4'] },
  gospel: { label: 'Gospel / Church', chords: ['dom7','dom9','dom13','7sus9','7b9','7s9','7b13','7alt','dim7','m7b5','maj9','min9','min11'] },
  rock: { label: "Rock 'n' Roll (70s–2000s)", chords: ['power','maj','min','sus2','sus4','add9','dom7','7s9','maj6'] },
  decades: { label: '70s / 80s / 90s / 2000s Pop & Soul', chords: ['maj7','min7','dom7','add9','madd9','69','maj9','min9','dom9','sus4','7sus4','7sus9'] }
};

const DEGREE_ROLES = {
  '1': 'Root (Anchor)',
  '2': '2nd (Suspension)',
  '♭3': 'Minor 3rd (Dark)',
  '3': 'Major 3rd (Bright)',
  '4': '4th (Suspension)',
  '♭5': 'Dim 5th (Tension)',
  '5': 'Perfect 5th (Stable)',
  '♯5': 'Aug 5th (Lift)',
  '6': 'Major 6th (Warm)',
  '♭♭7': 'Dim 7th (Pull)',
  '♭7': 'Minor 7th (Guide)',
  '7': 'Major 7th (Lush)',
  '♭9': 'Flat 9th (Altered)',
  '9': '9th (Color)',
  '♯9': 'Sharp 9th (Blues/Gospel)',
  '11': '11th (Space)',
  '♯11': 'Sharp 11th (Lydian)',
  '♭13': 'Flat 13th (Soul Pull)',
  '13': '13th (Top Color)'
};

const FINGERING_TABLE = {
  RH: {
    2: ['1','5'], 3: ['1','3','5'], 4: ['1','2','3','5'],
    5: ['1','2','3','4','5'], 6: ['1','2','3','4','5','5'], 7: ['1','2','3','4','5','5','5']
  },
  LH: {
    2: ['5','1'], 3: ['5','3','1'], 4: ['5','3','2','1'],
    5: ['5','4','3','2','1'], 6: ['5','4','3','2','1','1'], 7: ['5','4','3','2','1','1','1']
  }
};

const SC = [
 ['major','Major / Ionian',[0,2,4,5,7,9,11]],
 ['minor','Natural minor / Aeolian',[0,2,3,5,7,8,10]],
 ['harmonic','Harmonic minor',[0,2,3,5,7,8,11]],
 ['melodic','Melodic minor (ascending)',[0,2,3,5,7,9,11]],
 ['dorian','Dorian',[0,2,3,5,7,9,10]],
 ['phrygian','Phrygian',[0,1,3,5,7,8,10]],
 ['lydian','Lydian',[0,2,4,6,7,9,11]],
 ['mixolydian','Mixolydian',[0,2,4,5,7,9,10]],
 ['locrian','Locrian',[0,1,3,5,6,8,10]],
].map(([id,name,notes])=>({id,name,notes}));

const getChord=id=>CHORDS.find(x=>x.id===id)||CHORDS[0];
const describeRole=deg=>DEGREE_ROLES[String(deg)]||'Extension';
const suggestFingering=(count,hand)=>hand==='off'?[]:(FINGERING_TABLE[hand]?.[count]||Array(count).fill('•'));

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

function visibleKey(midi,id='main-keyboard'){return $(id)?.querySelector('[data-midi="'+midi+'"]');}
function refreshKeyboardStatus(){
 const el=$('keyboard-status');if(!el)return;
 if(selectMode)el.textContent=selectedNotes.size+' selected. Tap keys to add/remove them, then Play selected.';
 else if(heldNotes.size)el.textContent=heldNotes.size+' held · release each finger independently.';
 else el.textContent='Ready to play · hold multiple keys together.';
}
function holdNote(source,midi,keyEl){
 if(heldSources.has(source))return;
 const ctx=ensureAudio();if(!ctx)return;
 let entry=heldNotes.get(midi);
 if(!entry){const v=createVoice(midi,ctx.currentTime,.095,null,'manual');if(!v)return;entry={voice:v,refs:new Set(),keys:new Set()};heldNotes.set(midi,entry);}
 entry.refs.add(source);if(keyEl){entry.keys.add(keyEl);keyEl.classList.add('pressed');}
 heldSources.set(source,{midi,keyEl});refreshKeyboardStatus();
}
function releaseNote(source){
 const s=heldSources.get(source);if(!s)return;heldSources.delete(source);
 const entry=heldNotes.get(s.midi);if(!entry)return;entry.refs.delete(source);
 if(s.keyEl&&![...heldSources.values()].some(x=>x.keyEl===s.keyEl))s.keyEl.classList.remove('pressed');
 if(!entry.refs.size){entry.keys.forEach(el=>el.classList.remove('pressed'));releaseVoice(entry.voice);heldNotes.delete(s.midi);}
 refreshKeyboardStatus();
}
function releaseHeld(){[...heldSources.keys()].forEach(releaseNote);}
function stopAuditions(){releaseHeld();[...playingVoices].filter(v=>v.group==='audition').forEach(v=>releaseVoice(v,true));}
function stopAll(){releaseHeld();[...playingVoices].forEach(v=>releaseVoice(v,true,true));}
function toggleSelected(midi,keyEl){
 if(selectedNotes.has(midi))selectedNotes.delete(midi);else selectedNotes.add(midi);
 keyEl.classList.toggle('latched',selectedNotes.has(midi));keyEl.setAttribute('aria-pressed',String(selectedNotes.has(midi)));
 $('play-selected').disabled=!selectedNotes.size;$('clear-selected').disabled=!selectedNotes.size;refreshKeyboardStatus();
}
function clearSelected(){
 selectedNotes.clear();document.querySelectorAll('#main-keyboard .latched').forEach(el=>{el.classList.remove('latched');el.setAttribute('aria-pressed','false');});
 $('play-selected').disabled=true;$('clear-selected').disabled=true;refreshKeyboardStatus();
}
// Pointer capture is per finger. Hit testing uses actual screen coordinates even when
// events are captured by the original key. Coalesced move events preserve fast rolls.
const touchRoutes=new Map();
function pointerRouteDown(e,key,keyboardId,down,up){
 if(e.pointerType==='mouse'&&e.button!==0)return;
 if(keyboardId==='main-keyboard'&&selectMode)return;
 e.preventDefault(); const id=e.pointerId;
 if(touchRoutes.has(id))endPointerRoute(id);
 touchRoutes.set(id,{keyboardId,down,up,midi:Number(key.dataset.midi),key});
 try{key.setPointerCapture(id);}catch(x){}
 down(Number(key.dataset.midi),key);
}
function pointerRouteMove(e){
 const route=touchRoutes.get(e.pointerId);if(!route)return;e.preventDefault();
 const samples=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];
 for(const point of [...samples,e]){
  const key=document.elementFromPoint(point.clientX,point.clientY)?.closest?.('[data-midi]');
  const target=key&&$(route.keyboardId).contains(key)?Number(key.dataset.midi):null;
  if(target===route.midi)continue;
  route.up();route.midi=target;route.key=key;
  if(target!==null&&Number.isInteger(target))route.down(target,key);
 }
}
function endPointerRoute(id){const route=touchRoutes.get(id);if(!route)return;touchRoutes.delete(id);route.up();}
function endPointerRoutes(keyboardId=null){for(const [id,r] of [...touchRoutes])if(!keyboardId||r.keyboardId===keyboardId)endPointerRoute(id);}
function installPointerKey(key,midi,keyboardId,down,up){
 key.addEventListener('pointerdown',e=>pointerRouteDown(e,key,keyboardId,(n,k)=>down(e.pointerId,n,k),()=>up(e.pointerId)));
 for(const name of ['pointerup','pointercancel','lostpointercapture'])key.addEventListener(name,e=>endPointerRoute(e.pointerId));
 key.addEventListener('contextmenu',e=>{if(!(keyboardId==='main-keyboard'&&selectMode))e.preventDefault();});
}
function registerPlayableKey(keyEl,midi,keyboardId){
 installPointerKey(keyEl,midi,keyboardId,(id,n,k)=>holdNote('pointer:'+id,n,k),id=>releaseNote('pointer:'+id));
 keyEl.addEventListener('click',event=>{
  if(keyboardId==='main-keyboard'&&selectMode){toggleSelected(midi,keyEl);return;}
  if(event.detail===0){const c=ensureAudio();if(c)playTone(midi,c.currentTime,.8,.12);}
 });
}
window.addEventListener('pointermove',pointerRouteMove,{passive:false});
window.addEventListener('pointerup',e=>endPointerRoute(e.pointerId));
window.addEventListener('pointercancel',e=>endPointerRoute(e.pointerId));
window.addEventListener('blur',()=>{endPointerRoutes();releaseHeld();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){endPointerRoutes();releaseHeld();}});
const keyboardCodes=['KeyA','KeyW','KeyS','KeyE','KeyD','KeyF','KeyT','KeyG','KeyY','KeyH','KeyU','KeyJ','KeyK'];
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,select,textarea,[contenteditable]'))return;
 const step=keyboardCodes.indexOf(e.code);if(step<0)return;
 const id=$('construct').classList.contains('active')?'main-keyboard':$('scales').classList.contains('active')?'scale-keyboard':null;
 if(!id)return;const first=$(id).querySelector('[data-midi]');if(!first)return;
 const midi=Number(first.dataset.midi)+step,key=visibleKey(midi,id);if(!key)return;
 e.preventDefault();holdNote('key:'+e.code,midi,key);
});
window.addEventListener('keyup',e=>{if(heldSources.has('key:'+e.code)){e.preventDefault();releaseNote('key:'+e.code);}});

function rawPitch(s){return NAT[s[0]]+[...s.slice(1)].reduce((a,v)=>a+(v==='♯'||v==='#'?1:v==='♭'||v==='b'?-1:0),0);}
function pc(s){return mod(rawPitch(s));}
function spell(root,semi,degree){const i=LETTERS.indexOf(root[0]);const num=Number(String(degree).match(/\d+/)[0]);const letter=LETTERS[mod(i+num-1,7)];let diff=mod(pc(root)+semi-NAT[letter]);if(diff>6)diff-=12;return letter+(diff>0?'♯'.repeat(diff):'♭'.repeat(-diff));}
function rootMidi(root,oct){return (Number(oct)+1)*12+rawPitch(root);}
function nameChord(root,c){return root+' '+c.name;}
function symbol(root,c){return root+c.symbol;}
function spelled(root,c){return c.intervals.map((n,i)=>spell(root,n,c.degrees[i]));}
function voices(root,c,oct,inv,voicing){let a=c.intervals.map((n,i)=>({n:voicing==='compact'?mod(n):n,name:spell(root,n,c.degrees[i]),degree:c.degrees[i],root:i===0})).sort((x,y)=>x.n-y.n);
 const k=Math.min(inv,a.length-1);
 const bassDegree=c.degrees[k];const pos=a.findIndex(x=>x.degree===bassDegree);a=a.slice(pos).concat(a.slice(0,pos));
 for(let i=1;i<a.length;i++)while(a[i].n<=a[i-1].n)a[i].n+=12;
 return a.map(x=>({...x,midi:rootMidi(root,oct)+x.n}));}
function setOptions(el,values){el.innerHTML='';values.forEach(([value,label])=>{const o=document.createElement('option');o.value=value;o.textContent=label;el.append(o);});}
function rootOptions(el,extras=[],random=false){setOptions(el,[...(random?[['random','Random roots']]:[]),...[...new Set([...ROOTS,...extras])].map(v=>[v,v])]);}
function ensureRoot(el,v){if(!Array.from(el.options).some(o=>o.value===v)){const o=new Option(v,v);el.add(o);}el.value=v;}
function make(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
function displayNote(root,midi,mode){return (mode==='flat'||(mode==='auto'&&(root.includes('♭')||root==='F'))?FLATS:SHARPS)[mod(midi)];}

const whitePC=[0,2,4,5,7,9,11];
function drawKeyboard(el,params){
 const {root,oct=3,active=[],bass=null,labels='all',spelling='auto',tap=null,range=null}=params;
 const playable=el.id==='main-keyboard'||el.id==='scale-keyboard';
 if(playable){endPointerRoutes(el.id);releaseHeld();}
 if(el.id==='main-keyboard')clearSelected();
 const oldScroll=el.parentElement.scrollLeft;
 const base=range?range[0]:Math.min(rootMidi(root,oct),...active.map(x=>x.midi));
 const top=range?range[1]:Math.max(rootMidi(root,oct)+12,...active.map(x=>x.midi));
 const start=base-mod(base),end=Math.max(start+23,top+11-mod(top));
 const totalWhites=((end-start+1)/12)*7;
 el.replaceChildren();el.style.setProperty('--key-min',Math.max(350,totalWhites*28)+'px');
 const byMidi=new Map(active.map(x=>[x.midi,x]));
 let whiteIndex=0;
 for(let midi=start;midi<=end;midi++){
  const p=mod(midi),white=whitePC.includes(p),info=byMidi.get(midi);
  const keyEl=make('button','key '+(white?'white':'black'));
  keyEl.type='button';keyEl.dataset.midi=midi;keyEl.classList.add('tap');
  if(playable)registerPlayableKey(keyEl,midi,el.id);
  else keyEl.addEventListener('click',()=>{
   const ctx=ensureAudio();if(ctx)playTone(midi,ctx.currentTime,.95,.14);
   if(tap)tap(midi);
  });
  if(info){keyEl.classList.add(info.root?'root-tone':'tone');keyEl.setAttribute('aria-pressed','true');}
  else keyEl.setAttribute('aria-pressed','false');
  if(el.id==='main-keyboard'&&selectMode)keyEl.setAttribute('aria-pressed','false');
  if(midi===bass)keyEl.classList.add('bass-tone');
  const kw=100/totalWhites;
  if(white){keyEl.style.left=whiteIndex*kw+'%';keyEl.style.width=kw+'%';whiteIndex++;}
  else{keyEl.style.left=(whiteIndex-.31)*kw+'%';keyEl.style.width=kw*.62+'%';}
  const noteName=info?.name||displayNote(root,midi,spelling);
  const octave=Math.round((midi-rawPitch(noteName))/12)-1;
  keyEl.setAttribute('aria-label',noteName+' octave '+octave+(info?' selected':''));
  if(labels==='all'||(labels==='active'&&info)){
   keyEl.append(make('span','',noteName));
   if(white||info)keyEl.append(make('small','',String(octave)));
  }else if(info&&tap)keyEl.append(make('span','','•'));
  if(info&&info.finger)keyEl.append(make('span','finger-badge',info.finger));
  el.append(keyEl);
 }
 el.parentElement.scrollLeft=oldScroll;
}

const storeKey='harmonic-studio-v2.6';
let persistent=true;
let state={saved:[],score:{correct:0,answered:0,streak:0},theme:'dark',history:[],completed:[],padMap:Array.from({length:16},(_,i)=>36+i)};
try{
 const item=JSON.parse(localStorage.getItem(storeKey)||localStorage.getItem('harmonic-studio-v2.5')||localStorage.getItem('harmonic-studio-v2')||localStorage.getItem('harmonic-studio-v1')||'null');
 if(item&&Array.isArray(item.saved))state={...state,...item};
 localStorage.setItem(storeKey,JSON.stringify(state));
}catch(e){persistent=false;}
function persist(){if(!persistent)return;try{localStorage.setItem(storeKey,JSON.stringify(state));}catch(e){persistent=false;$('storage-status').textContent='Offline · Storage unavailable';}}
if(!persistent)$('storage-status').textContent='Offline · Storage unavailable';
let toastTimer;
function toast(s){$('toast').textContent=s;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2200);}
function tab(id){stopAuditions();endPointerRoutes();if(id!=='midi')releaseManualInputs();document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===id);b.setAttribute('aria-current',b.dataset.tab===id?'page':'false');});if(id==='study'){renderStudy();renderAnalytics();}if(id==='quiz'&&!question)newQuestion();if(id==='midi')renderLive();if(id==='learn')renderLessons();if(id==='voice')renderVoicing();window.scrollTo(0,0);}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.tab)));
function theme(){document.documentElement.dataset.theme=state.theme;$('theme').setAttribute('aria-label','Switch to '+(state.theme==='dark'?'light':'dark')+' theme');}
$('theme').addEventListener('click',()=>{state.theme=state.theme==='dark'?'light':'dark';theme();persist();});
theme();

rootOptions($('root'));rootOptions($('scale-root'));rootOptions($('quiz-root'),[],true);
setOptions($('genre-filter'),Object.entries(GENRE_PRESETS).map(([k,v])=>[k,v.label]));
function populateChordSelect(keepId){
 const genre=$('genre-filter').value||'all';
 const allow=GENRE_PRESETS[genre]?.chords;
 const el=$('chord');el.innerHTML='';
 for(const [family,label] of Object.entries(FAMILIES)){
  const list=CHORDS.filter(c=>c.family===family&&(!allow||allow.includes(c.id)));
  if(!list.length)continue;
  const g=document.createElement('optgroup');g.label=label;
  list.forEach(c=>g.append(new Option(c.name,c.id)));
  el.append(g);
 }
 if(keepId&&Array.from(el.options).some(o=>o.value===keepId))el.value=keepId;
}
populateChordSelect('maj');
$('genre-filter').addEventListener('change',()=>{populateChordSelect($('chord').value);renderChord(true);});
setOptions($('scale-kind'),SC.map(s=>[s.id,s.name]));

function config(){return {root:$('root').value,chord:$('chord').value,oct:Number($('octave').value),inv:Number($('inversion').value)||0,voicing:$('voicing').value};}
function currentVoices(){const a=config(),c=getChord(a.chord);return voices(a.root,c,a.oct,a.inv,a.voicing);}
$('play-chord').addEventListener('click',()=>playVoices(currentVoices(),0));
$('play-arp').addEventListener('click',()=>playVoices(currentVoices(),115));
$('stop-audio').addEventListener('click',stopAll);
$('select-mode').addEventListener('change',()=>{
 releaseHeld();selectMode=$('select-mode').checked;clearSelected();
 $('play-selected').hidden=!selectMode;$('clear-selected').hidden=!selectMode;
 renderChord();
});
$('play-selected').addEventListener('click',()=>{if(selectedNotes.size)playVoices([...selectedNotes].sort((a,b)=>a-b).map(midi=>({midi})));});
$('clear-selected').addEventListener('click',clearSelected);
document.querySelectorAll('[data-scroll-keyboard]').forEach(b=>b.addEventListener('click',()=>{
 const wrapper=$(b.dataset.scrollKeyboard).parentElement;
 wrapper.scrollBy({left:Number(b.dataset.dir)*Math.max(120,wrapper.clientWidth*.65),behavior:'smooth'});
}));

function noteCard(n,degree,root,finger=null,showRole=false){
 const e=make('div','note-card'+(root?' root-card':''));
 e.append(make('span','degree',degree),make('strong','',n));
 if(showRole)e.append(make('div','role',describeRole(degree)));
 if(finger)e.append(make('span','finger-pill',($('fingering').value==='LH'?'LH ':'RH ')+finger));
 return e;
}

function renderChord(resetInv=false){
 const root=$('root').value,c=getChord($('chord').value);
 let inv=resetInv?0:Number($('inversion').value)||0;
 inv=Math.min(inv,c.intervals.length-1);
 setOptions($('inversion'),c.degrees.map((d,i)=>[String(i),i===0?'Root position':i===1?'1st · '+spell(root,c.intervals[i],d):i===2?'2nd · '+spell(root,c.intervals[i],d):i===3?'3rd · '+spell(root,c.intervals[i],d):i+'th · '+spell(root,c.intervals[i],d)]));
 $('inversion').value=String(inv);
 const a=config(),hand=$('fingering').value;
 const v=voices(a.root,c,a.oct,a.inv,a.voicing);
 const fingers=safeFingering(v,hand);
 const vWithFingers=v.map((n,i)=>({...n,finger:fingers[i]||null}));

 $('family').textContent=FAMILIES[c.family].toUpperCase();
 $('chord-name').textContent=nameChord(root,c);
 $('chord-symbol').textContent=symbol(root,c)+(inv?'/'+v[0].name:'');
 $('chord-desc').textContent=c.desc;
 drawKeyboard($('main-keyboard'),{root,oct:a.oct,active:vWithFingers,bass:v[0].midi,labels:$('labels').value,spelling:$('spelling').value});applyMidiOverlay();
 $('bass-label').textContent='Lowest note: '+v[0].name;
 $('note-cards').replaceChildren(...vWithFingers.map(n=>noteCard(n.name,n.degree,n.root,n.finger,true)));
 $('formula').textContent=c.intervals.join(' – ');
 $('degrees').textContent=c.degrees.join(' · ');

 const guides=v.filter(n=>['3','♭3','7','♭7','♭♭7'].includes(n.degree)).map(n=>`${n.name} (${n.degree})`);
 $('guide-tones').textContent=guides.length?guides.join(' · '):'—';

 const tip=$('producer-tip');
 const tips=[];
 if(v.length>=5&&v.some(n=>n.degree==='5'))tips.push('<strong>Omit 5th:</strong> Drop the 5th for cleaner R&amp;B, neo-soul, and gospel voicings without low-mid mud.');
 if(v.length>=6)tips.push('<strong>Two-hand option:</strong> Divide lower and upper notes between hands or omit less essential tones.');
 if(tips.length){tip.hidden=false;tip.innerHTML=tips.join(' ');}else tip.hidden=true;

 $('voicing-notice').textContent=(a.voicing==='stacked'?'Theoretical interval stack: extensions may span multiple octaves.':'Compact mode folds extensions into the closest octave before applying the selected bass.')+' The formula always describes root position. '+(hand!=='off'?(fingers.length?'Finger numbers are suggestions, not a verified hand position.':'Wide or dense voicing: use two hands or simplify; no one-hand fingering is assigned.'):'');
}
['root','chord','inversion','octave','voicing','fingering','spelling','labels'].forEach(id=>$(id).addEventListener('change',()=>renderChord(id==='chord')));
$('reset-chord').addEventListener('click',()=>{$('genre-filter').value='all';populateChordSelect('maj');ensureRoot($('root'),'C');$('chord').value='maj';$('octave').value='3';$('voicing').value='stacked';$('fingering').value='RH';$('spelling').value='auto';$('labels').value='all';renderChord(true);});
function loadChord(x){$('genre-filter').value='all';populateChordSelect(x.chord);ensureRoot($('root'),x.root);$('chord').value=x.chord;$('octave').value=String(x.oct??3);$('voicing').value=x.voicing||'stacked';renderChord(true);$('inversion').value=String(x.inv||0);renderChord();tab('construct');}

function scaleDegree(root,offset,index){return spell(root,offset,index+1);}
function roman(i,c){const r=['I','II','III','IV','V','VI','VII'][i];if(c.id==='dim'||c.id==='dim7')return r.toLowerCase()+'°';if(c.id==='m7b5')return r.toLowerCase()+'ø';if(c.id==='aug'||c.id==='augmaj7')return r+'+';return c.id.startsWith('min')?r.toLowerCase():r;}
function renderScale(){
 const r=$('scale-root').value,s=SC.find(s=>s.id===$('scale-kind').value)||SC[0],n=Number($('scale-stack').value);
 $('scale-title').textContent=r+' '+s.name;$('scale-steps').textContent='Semitones: '+s.notes.join(' – ');
 const sn=s.notes.map((v,i)=>scaleDegree(r,v,i));
 $('scale-notes').replaceChildren(...sn.map((v,i)=>noteCard(v,String(i+1),i===0)));
 drawKeyboard($('scale-keyboard'),{root:r,oct:3,active:s.notes.map((x,i)=>({midi:rootMidi(r,3)+x,name:sn[i],root:i===0}))});applyMidiOverlay();
 const cards=$('scale-chords');cards.replaceChildren();
 for(let i=0;i<7;i++){
  const offsets=Array.from({length:n},(_,j)=>{const t=i+2*j;return s.notes[t%7]+Math.floor(t/7)*12-s.notes[i];});
  const match=CHORDS.find(c=>c.intervals.join(',')===offsets.join(','));
  const notes=Array.from({length:n},(_,j)=>sn[(i+2*j)%7]);const b=make('button','scale-chord');
  b.append(make('b','',match?roman(i,match):String(i+1)),make('span','',match?symbol(sn[i],match):sn[i]+' · '+n+' notes'),make('small','',notes.join(' · ')));
  if(match)b.addEventListener('click',()=>loadChord({root:sn[i],chord:match.id}));else{b.disabled=true;b.title='Unmapped chord formula: '+offsets.join(' – ');}
  cards.append(b);
 }
}
['scale-root','scale-kind','scale-stack'].forEach(id=>$(id).addEventListener('change',renderScale));

let question=null,chosen=new Map();
const random=x=>x[Math.floor(Math.random()*x.length)];
function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function quizPool(){const f=$('quiz-family').value;return f==='all'?CHORDS:CHORDS.filter(c=>c.family===f);}
const INTERVALS=[{n:1,label:'Minor second'},{n:2,label:'Major second'},{n:3,label:'Minor third'},{n:4,label:'Major third'},{n:5,label:'Perfect fourth'},{n:6,label:'Tritone'},{n:7,label:'Perfect fifth'},{n:8,label:'Minor sixth'},{n:9,label:'Major sixth'},{n:10,label:'Minor seventh'},{n:11,label:'Major seventh'},{n:12,label:'Octave'}];
const CADENCES=[
 {id:'pop_1564',label:'I – V – vi – IV',steps:[[0,'maj'],[7,'maj'],[9,'min'],[5,'maj']]},
 {id:'jazz_251',label:'ii7 – V7 – Imaj7',steps:[[2,'min7'],[7,'dom7'],[0,'maj7']]},
 {id:'reg_145',label:'i – iv – v (Minor)',steps:[[0,'min'],[5,'min'],[7,'min']]},
 {id:'soul_4536',label:'IVmaj7 – V7 – iii7 – vi7',steps:[[5,'maj7'],[7,'dom7'],[4,'min7'],[9,'min7']]}
];
function weakFamilyWeights(){
 const stats=new Map();
 for(const h of (state.history||[])){
  if(!h||h.mode==='interval'||h.mode==='progression')continue;
  const s=stats.get(h.family)||{n:0,ok:0};s.n++;if(h.correct)s.ok++;stats.set(h.family,s);
 }
 return stats;
}
function pickWeightedChord(pool){
 if(!$('quiz-weak-spots')?.checked)return random(pool);
 const stats=weakFamilyWeights(),weighted=[];
 for(const c of pool){
  const s=stats.get(c.family),weak=s&&s.n>=2&&(s.ok/s.n)<.75,weight=weak?4:1;
  for(let i=0;i<weight;i++)weighted.push(c);
 }
 return weighted.length?random(weighted):random(pool);
}
function playCadence(root,cadence){
 const ctx=ensureAudio();if(!ctx)return;
 const t0=ctx.currentTime+.05,stepDur=.85;
 cadence.steps.forEach(([semi,chordId],idx)=>{
  const c=getChord(chordId),vs=voices(SHARPS[mod(pc(root)+semi)],c,3,0,'compact');
  const vol=Math.min(.12,.3/Math.max(1,vs.length));
  vs.forEach(v=>playTone(v.midi,t0+idx*stepDur,stepDur*.92,vol));
 });
}
function newQuestion(){
 const pool=quizPool(),fixed=$('quiz-root').value,root=fixed==='random'?random(SHARPS):fixed,c=pickWeightedChord(pool),mode=$('quiz-mode').value;
 question={root,c,mode,answered:false,started:performance.now(),options:shuffled([c,...shuffled(pool.filter(q=>q.id!==c.id)).slice(0,3)])};chosen=new Map();
 if(typeof resetQuizGrip==='function')resetQuizGrip();
 $('quiz-next').disabled=true;$('quiz-feedback').className='feedback';
 $('quiz-hear').hidden=!['ear','interval','progression'].includes(mode);
 $('quiz-keyboard-wrap').hidden=['ear','interval','progression'].includes(mode);
 $('quiz-actions').hidden=mode!=='build';$('quiz-check').disabled=false;$('quiz-clear').disabled=false;$('quiz-midi-check').disabled=false;
 const label={name:'RECOGNITION',build:'CONSTRUCTION',ear:'BLIND CHORD LISTENING',interval:'BLIND INTERVAL LISTENING',progression:'BLIND PROGRESSION LISTENING'};
 $('quiz-kicker').textContent=label[mode];
 $('quiz-prompt').textContent=mode==='build'?'Build '+nameChord(root,c):mode==='interval'?'Identify the interval':mode==='ear'?'Which chord quality do you hear?':mode==='progression'?'Which chord progression do you hear?':'What chord quality is shown?';
 $('quiz-instruction').textContent=mode==='build'?'Tap pitch classes or perform the chord on your connected MIDI device. Scoring ignores octave.':mode==='name'?'Root: '+root+' · Identify the highlighted notes.':mode==='ear'?'Press Hear question. The keyboard and root are hidden until grading.':mode==='progression'?'Listen to the 3–4 chord cadence and identify its Roman numeral movement.':'Listen to the two isolated notes and identify their distance.';
 $('quiz-feedback').textContent=mode==='build'?'Select notes or play the target, then check.':mode==='name'?'Choose the chord quality.':'Listen before choosing.';
 $('quiz-options').replaceChildren();
 if(mode==='interval'){
  const src=random(INTERVALS);question.interval=src;question.options=shuffled([src,...shuffled(INTERVALS.filter(x=>x.n!==src.n)).slice(0,3)]);
  question.options.forEach(x=>{const b=make('button','',x.label);b.dataset.id=x.n;b.addEventListener('click',()=>gradeChoice(x.n===src.n,String(x.n),String(src.n)));$('quiz-options').append(b);});
 }else if(mode==='progression'){
  const cad=random(CADENCES);question.cadence=cad;question.options=shuffled(CADENCES);
  question.options.forEach(x=>{const b=make('button','',x.label);b.dataset.id=x.id;b.addEventListener('click',()=>gradeChoice(x.id===cad.id,x.id,cad.id));$('quiz-options').append(b);});
 }else if(mode!=='build'){
  question.options.forEach(x=>{const b=make('button','',x.name);b.dataset.id=x.id;b.addEventListener('click',()=>gradeChoice(x.id===c.id,x.id,c.id));$('quiz-options').append(b);});
 }
 renderQuizKeyboard();
}
function renderQuizKeyboard(reveal=false){
 const q=question;if(!q||q.mode==='progression')return;
 if(['ear','interval'].includes(q.mode)&&!reveal)return;
 const root=q.root,oct=3,active=q.mode==='interval'?[{midi:rootMidi(root,oct),name:root,root:true},{midi:rootMidi(root,oct)+q.interval.n,name:midiName(rootMidi(root,oct)+q.interval.n).replace(/[0-9-]+$/,''),root:false}]:q.mode==='name'||reveal?voices(root,q.c,oct,0,'stacked'):[...chosen].map(([p,midi])=>({midi,name:displayNote(root,midi,'auto'),root:p===pc(root)}));
 drawKeyboard($('quiz-keyboard'),{root,oct,active,range:[rootMidi(root,oct),rootMidi(root,oct)+Math.max(12,...q.c.intervals)],labels:'all',tap:q.mode==='build'&&!q.answered?(midi)=>{const p=mod(midi);if(chosen.has(p))chosen.delete(p);else chosen.set(p,midi);renderQuizKeyboard();const el=$('quiz-keyboard').querySelector('[data-midi="'+midi+'"]');if(el)el.focus({preventScroll:true});}:null});
}
function gradeChoice(right,chosenId,correctId){if(!question||question.answered)return;document.querySelectorAll('#quiz-options button').forEach(b=>{b.disabled=true;if(String(b.dataset.id)===correctId)b.classList.add('right');else if(String(b.dataset.id)===chosenId)b.classList.add('wrong');});grade(right);}
function grade(right){
 if(question.answered)return;question.answered=true;const q=question,{root,c}=q;state.score.answered++;if(right){state.score.correct++;state.score.streak++;}else state.score.streak=0;
 addHistory({mode:q.mode,family:q.mode==='interval'?'intervals':q.mode==='progression'?'cadences':c.family,label:q.mode==='interval'?q.interval.label:q.mode==='progression'?q.cadence.label:nameChord(root,c),correct:right,response:Math.round(performance.now()-q.started)});
 persist();renderScore();$('quiz-feedback').className='feedback '+(right?'good':'bad');
 const progChords=q.mode==='progression'?q.cadence.steps.map(([s,id])=>symbol(SHARPS[mod(pc(root)+s)],getChord(id))).join(' – '):'';
 $('quiz-feedback').textContent=(right?'Correct. ':'Review: ')+(q.mode==='interval'?q.interval.label+' — '+q.interval.n+' semitones':q.mode==='progression'?q.cadence.label+' in '+root+' ('+progChords+')':nameChord(root,c)+' — '+spelled(root,c).join(' · ')+' (formula '+c.intervals.join(' – ')+')');
 $('quiz-next').disabled=false;$('quiz-check').disabled=true;$('quiz-clear').disabled=true;$('quiz-midi-check').disabled=true;
 if(q.mode!=='name'&&q.mode!=='progression'){$('quiz-keyboard-wrap').hidden=false;renderQuizKeyboard(true);}
}
$('hear-question').addEventListener('click',()=>{
 if(!question)return;stopAuditions();
 if(question.mode==='interval'){const ctx=ensureAudio();if(ctx){const root=rootMidi(question.root,3),t=ctx.currentTime+.04;playTone(root,t,.7,.13);playTone(root+question.interval.n,t+.83,.85,.13);}}
 else if(question.mode==='ear')playVoices(voices(question.root,question.c,3,0,'stacked'));
 else if(question.mode==='progression')playCadence(question.root,question.cadence);
});
$('quiz-check').addEventListener('click',()=>{if(!question||question.answered)return;const goal=new Set(question.c.intervals.map(x=>mod(pc(question.root)+x)));grade(chosen.size===goal.size&&[...chosen.keys()].every(x=>goal.has(x)));});
$('quiz-clear').addEventListener('click',()=>{chosen.clear();renderQuizKeyboard();resetQuizGrip();});
$('quiz-midi-check').addEventListener('click',()=>{if(!question||question.answered||question.mode!=='build')return;const grip=getQuizGrip();if(!grip.length){$('quiz-feedback').textContent='No new MIDI chord captured. Play and hold the chord or release it, then check.';return;}grade(gradeGrip(grip,voices(question.root,question.c,3,0,'stacked'),false,false).correct);});
$('quiz-weak-spots')?.addEventListener('change',newQuestion);

['quiz-mode','quiz-family','quiz-root'].forEach(id=>$(id).addEventListener('change',newQuestion));
$('new-question').addEventListener('click',newQuestion);$('quiz-next').addEventListener('click',newQuestion);
$('practice-this').addEventListener('click',()=>{$('quiz-family').value=getChord($('chord').value).family;ensureRoot($('quiz-root'),$('root').value);tab('quiz');newQuestion();});
function renderScore(){const s=state.score;$('accuracy').textContent=s.answered?Math.round(s.correct/s.answered*100)+'%':'—';$('correct').textContent=s.correct;$('answered').textContent=s.answered;$('streak').textContent=s.streak;}
$('reset-stats').addEventListener('click',()=>{state.score={correct:0,answered:0,streak:0};state.history=state.history.filter(h=>h.mode==='midi');persist();renderScore();renderAnalytics();toast('Quiz scores reset');});
function saveChord(){const a=config();if(state.saved.some(s=>JSON.stringify(s)===JSON.stringify(a))){toast('Already saved');return;}state.saved.push(a);persist();renderStudy();toast('Saved to your study list');}
$('save-chord').addEventListener('click',saveChord);
function renderStudy(){
 $('saved-count').textContent=state.saved.length;$('study-total').textContent=state.saved.length+' saved';$('empty-study').hidden=state.saved.length>0;$('export-study').disabled=state.saved.length===0;
 const list=$('study-items');list.replaceChildren();
 state.saved.forEach((item,i)=>{const c=getChord(item.chord);const v=voices(item.root,c,item.oct,item.inv,item.voicing),r=make('div','study-row'),text=make('div');text.append(make('h3','',symbol(item.root,c)+(item.inv?'/'+v[0].name:'')),make('p','',v.map(x=>x.name).join(' · ')+' | '+item.voicing+' | octave '+item.oct));const actions=make('div','study-buttons');const open=make('button','button secondary','Open'),remove=make('button','button secondary','Remove');open.addEventListener('click',()=>loadChord(item));remove.addEventListener('click',()=>{state.saved.splice(i,1);persist();renderStudy();});actions.append(open,remove);r.append(text,actions);list.append(r);});
}
$('go-construct').addEventListener('click',()=>tab('construct'));
$('export-study').addEventListener('click',()=>{const lines=['HARMONIC STUDIO v2.6.1 — Study list','',...state.saved.map((s,i)=>{const c=getChord(s.chord),v=voices(s.root,c,s.oct,s.inv,s.voicing);return (i+1)+'. '+nameChord(s.root,c)+(s.inv?' / '+v[0].name:'')+'\nNotes: '+v.map(n=>n.name).join(', ')+'\nFormula: '+c.intervals.join(' – ')+'\nDegrees: '+c.degrees.join(' · ')+'\nVoicing: '+s.voicing+' | octave '+s.oct;}),''];const u=URL.createObjectURL(new Blob([lines.join('\n\n')],{type:'text/plain;charset=utf-8'}));const a=make('a');a.href=u;a.download='Harmonic_Studio_v261_Study_List.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);toast('Study notes exported');});
let recordingURL=null;
$('recording').addEventListener('change',()=>{const f=$('recording').files[0];if(recordingURL)URL.revokeObjectURL(recordingURL);recordingURL=null;$('audio').pause();$('audio-error').textContent='';if(!f){$('audio').hidden=true;$('recording-name').textContent='No recording selected.';return;}recordingURL=URL.createObjectURL(f);$('audio').src=recordingURL;$('audio').hidden=false;$('recording-name').textContent=f.name;});
$('audio').addEventListener('error',()=>{$('audio-error').textContent='This browser could not play that recording. Try MP3, WAV, or another supported format.';});
// Pure theory, MIDI parsing and state helpers. No browser/device access.
const validMidi=n=>Number.isInteger(n)&&n>=0&&n<=127;
const intIn=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const uniq=a=>[...new Set(a)].sort((a,b)=>a-b);
const midiName=(n,flat=false)=>(flat?FLATS:SHARPS)[mod(n)]+(Math.floor(n/12)-1);
const pitchSet=a=>uniq(a.map(mod12));
function mod12(n){return mod(n,12);}
function sameSet(a,b){return a.length===b.length&&a.every((n,i)=>n===b[i]);}
function detectChords(notes,flat=false){
 const nn=uniq(notes.filter(validMidi));if(nn.length<2)return [];
 const pitches=pitchSet(nn),bass=mod(nn[0]);
 return CHORDS.flatMap(c=>Array.from({length:12},(_,r)=>{
  if(!sameSet(pitches,pitchSet(c.intervals.map(i=>r+i))))return null;
  const root=(flat?FLATS:SHARPS)[r],index=c.intervals.findIndex(n=>mod(r+n)===bass);
  const b=spell(root,c.intervals[index],c.degrees[index]);
  return {root,c,bass:b,inv:index,label:symbol(root,c)+(index?'/'+b:'')};
 })).filter(Boolean).sort((a,b)=>Number(a.inv!==0)-Number(b.inv!==0)||a.c.name.localeCompare(b.c.name));
}
function safeFingering(v,hand){
 if(hand==='off'||v.length>5||v.at(-1).midi-v[0].midi>12||(v.length===5&&v.at(-1).midi-v[0].midi>10))return [];
 return (FINGERING_TABLE[hand]?.[v.length]||[]).slice(0,v.length);
}
function alignVoices(a,b){
 const m=a.length,n=b.length,dp=Array.from({length:m+1},()=>Array(n+1).fill(0)),step=Array.from({length:m+1},()=>Array(n+1).fill(''));
 for(let i=1;i<=m;i++){dp[i][0]=12*i;step[i][0]='d';}
 for(let j=1;j<=n;j++){dp[0][j]=12*j;step[0][j]='i';}
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){
  const x=[{v:dp[i-1][j-1]+Math.abs(a[i-1]-b[j-1]),k:'m'},{v:dp[i-1][j]+12,k:'d'},{v:dp[i][j-1]+12,k:'i'}].sort((x,y)=>x.v-y.v)[0];
  dp[i][j]=x.v;step[i][j]=x.k;
 }
 let i=m,j=n;const rows=[];while(i||j){const k=step[i][j];if(k==='m')rows.push([a[--i],b[--j]]);else if(k==='d')rows.push([a[--i],null]);else rows.push([null,b[--j]]);}
 return {cost:dp[m][n],rows:rows.reverse(),common:a.filter(n=>b.includes(n)).length};
}
function closestVoicing(a,root,c){
 let best=null;
 for(let oct=2;oct<=4;oct++)for(let inv=0;inv<c.intervals.length;inv++){
  const v=voices(root,c,oct,inv,'compact'),score=alignVoices(a,v.map(n=>n.midi));
  if(!best||score.cost<best.cost||(score.cost===best.cost&&score.common>best.common))best={oct,inv,v,...score};
 }
 return best;
}
// State separates physically pressed keys from notes sustained by CC64.
class PerformanceState{
 constructor(){this.keys=new Map();this.pedal=new Map();this.peak=[];this.frameTime=0;}
 static id(ch,n){return ch+':'+n;}
 clear(){this.keys.clear();this.pedal.clear();this.peak=[];this.frameTime=0;}
 active(){return [...this.keys.values()].sort((a,b)=>a.note-b.note);}
 grip(){return this.peak.map(n=>({...n}));}
 consume(data,time){
  if(!data||data.length<3)return {changed:false,start:[],stop:[]};
  const [status,n,v]=data,ch=status&15,kind=status&240,stop=[],start=[];let changed=false;
  if(!intIn(n,0,127)||!intIn(v,0,127))return {changed:false,start,stop};
  const key=PerformanceState.id(ch,n);
  if(kind===144&&v>0){
   if(![...this.keys.values()].some(k=>k.down)){this.peak=[];this.frameTime=0;}
   if(this.keys.has(key))stop.push(key);const item={id:key,ch,note:n,velocity:v,down:true,time};
   this.keys.set(key,item);start.push(item);changed=true;
   const frame=this.active().filter(x=>x.down);
   if(uniq(frame.map(x=>x.note)).length>=uniq(this.peak.map(x=>x.note)).length){this.peak=frame.map(x=>({...x}));this.frameTime=time;}
  }else if(kind===128||(kind===144&&v===0)){
   const item=this.keys.get(key);if(item){item.down=false;changed=true;if(!this.pedal.get(ch)){this.keys.delete(key);stop.push(key);}}
  }else if(kind===176){
   if(n===64){this.pedal.set(ch,v>=64);changed=true;if(v<64)for(const [k,x] of this.keys)if(x.ch===ch&&!x.down){this.keys.delete(k);stop.push(k);}}
   if(n===120||n===123){for(const [k,x] of this.keys)if(x.ch===ch){this.keys.delete(k);stop.push(k);}this.pedal.delete(ch);changed=true;}
   if(n===121){this.pedal.delete(ch);for(const [k,x] of this.keys)if(x.ch===ch&&!x.down){this.keys.delete(k);stop.push(k);}changed=true;}
  }
  return {changed,start,stop};
 }
}
function gradeGrip(grip,target,exact=false,requireBass=true){
 const actual=uniq(grip.map(x=>x.note)),wanted=uniq(target.map(x=>x.midi)),a=exact?actual:pitchSet(actual),b=exact?wanted:pitchSet(wanted);
 const missing=b.filter(x=>!a.includes(x)),extra=a.filter(x=>!b.includes(x));
 const bass=actual.length>0&&mod(actual[0])===mod(wanted[0]);
 const timing=grip.length?Math.max(...grip.map(x=>x.time))-Math.min(...grip.map(x=>x.time)):null;
 const velocity=grip.length?[Math.min(...grip.map(x=>x.velocity)),Math.max(...grip.map(x=>x.velocity))]:null;
 return {correct:actual.length>0&&!missing.length&&!extra.length&&(!requireBass||bass),missing,extra,bass,velocity,timing};
}
// Standard MIDI File: deterministic type 0, PPQN=480 and fixed tempo=120 BPM.
function varlen(n){n=Math.max(0,Math.min(0x0fffffff,Math.round(n)));const a=[n&127];while((n>>>=7)>0)a.unshift((n&127)|128);return a;}
function u32(n){return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];}
function midiChannelData(d){return Array.isArray(d)&&d.length>=2&&d[0]>=0x80&&d[0]<0xf0&&d.slice(1).every(x=>intIn(x,0,127))&&d.length===(((d[0]&240)===192||(d[0]&240)===208)?2:3);}
function writeSMF(events){
 const track=[0,255,81,3,7,161,32];let prev=0;
 for(const e of events){if(!midiChannelData(e.data)||!Number.isFinite(e.ms))continue;const tick=Math.max(prev,Math.round(e.ms*.96));track.push(...varlen(tick-prev),...e.data);prev=tick;}
 track.push(0,255,47,0);
 return new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,...u32(track.length),...track]);
}
function parseSMF(bytes){
 const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if(b.length<14||String.fromCharCode(...b.slice(0,4))!=='MThd')throw Error('Not a standard MIDI file.');
 const hl=dv.getUint32(4),format=dv.getUint16(8),tracks=dv.getUint16(10),ppqn=dv.getUint16(12);
 if(hl<6||hl+8>b.length||!tracks||tracks>256||format>1||(format===0&&tracks!==1)||!ppqn||(ppqn&0x8000))throw Error('Only MIDI format 0/1 with PPQN timing is supported.');
 let offset=8+hl,events=[],tempos=[{tick:0,us:500000,order:-1}],serial=0,maxTick=0;
 for(let ti=0;ti<tracks;ti++){
  if(offset+8>b.length||String.fromCharCode(...b.slice(offset,offset+4))!=='MTrk')throw Error('Missing MIDI track.');
  const length=dv.getUint32(offset+4),end=offset+8+length;offset+=8;if(end>b.length)throw Error('Truncated MIDI track.');
  let tick=0,running=0,done=false;
  const get=()=>{if(offset>=end)throw Error('Truncated MIDI event.');return b[offset++];};
  const vl=()=>{let n=0;for(let i=0;i<4;i++){const x=get();n=n*128+(x&127);if(!(x&128))return n;}throw Error('Invalid variable-length value.');};
  while(offset<end&&!done){
   if(++serial>100000)throw Error('MIDI file contains too many events (100,000 limit).');
   tick+=vl();maxTick=Math.max(tick,maxTick);let status=get(),first=null;
   if(status<128){if(!running)throw Error('Invalid running status.');first=status;status=running;}
   if(status===255){running=0;const type=get(),size=vl();if(offset+size>end)throw Error('Invalid meta event.');if(type===81&&size===3){const us=b[offset]*65536+b[offset+1]*256+b[offset+2];if(us>0)tempos.push({tick,us,order:serial});}if(type===47)done=true;offset+=size;}
   else if(status===240||status===247){running=0;const size=vl();if(offset+size>end)throw Error('Invalid SysEx.');offset+=size;}
   else if(status>=128&&status<240){running=status;const kind=status&240,n=(kind===192||kind===208)?1:2;const d=[status,first===null?get():first];if(n===2)d.push(get());if(!midiChannelData(d))throw Error('Invalid MIDI channel data.');events.push({tick,track:ti,data:d,order:serial});}
   else throw Error('Unsupported system event.');
  }
  offset=end;
 }
 tempos.sort((a,b)=>a.tick-b.tick||a.order-b.order);
 // Build an elapsed-ms lookup once; binary search for each event.
 let lastTick=0,lastMs=0,lastUs=500000;const tempoMap=[];
 for(const t of tempos){lastMs+=(t.tick-lastTick)*lastUs/ppqn/1000;lastTick=t.tick;lastUs=t.us;tempoMap.push({...t,ms:lastMs});}
 const toMs=t=>{let l=0,h=tempoMap.length-1;while(l<h){const k=Math.ceil((l+h)/2);if(tempoMap[k].tick<=t)l=k;else h=k-1;}const p=tempoMap[l];return p.ms+(t-p.tick)*p.us/ppqn/1000;};
 return {format,tracks,ppqn,duration:toMs(maxTick),events:events.sort((a,b)=>a.tick-b.tick||a.order-b.order).map(e=>({...e,ms:toMs(e.tick)}))};
}
function analyzeSMF(parsed){
 const hits=parsed.events.filter(e=>(e.data[0]&240)===144&&e.data[2]>0),groups=[],last=new Map();
 for(const e of hits){const k=e.track+':'+(e.data[0]&15),old=last.get(k);if(old&&e.ms-old.ms<=45)old.notes.push(e.data[1]);else{const g={ms:e.ms,track:e.track,channel:(e.data[0]&15)+1,notes:[e.data[1]]};groups.push(g);last.set(k,g);}}
 const exact=groups.filter(g=>g.notes.length>=2).map(g=>({...g,notes:uniq(g.notes),matches:detectChords(g.notes)}));
 return {count:hits.length,groups:exact,matched:exact.filter(g=>g.matches.length).length,min:hits.length?hits.reduce((n,e)=>Math.min(n,e.data[1]),127):null,max:hits.length?hits.reduce((n,e)=>Math.max(n,e.data[1]),0):null};
}
// Progression voice-leading and multi-bar Standard MIDI File export.
const GROOVE_PATTERNS={
 whole:{label:'Whole-note hold (4 beats)',hits:[[0,3.85,92]]},
 reggae:{label:'Reggae skank (off-beats)',hits:[[0.5,0.28,84],[1.5,0.32,98],[2.5,0.28,84],[3.5,0.32,98]]},
 lovers:{label:'Lovers Rock / Neo-Soul',hits:[[0,1.4,90],[1.5,1.3,82],[3.0,0.9,86]]},
 boombap:{label:'Boom-Bap pocket (swung)',hits:[[0,1.2,96],[1.62,0.55,84],[2.5,1.1,88]]}
};
function voiceLeadProgression(slots){
 if(!Array.isArray(slots)||!slots.length)return [];
 const out=[{...slots[0]}];
 for(let i=1;i<slots.length;i++){
  const prevCfg=out[i-1],prevMidi=voices(prevCfg.root,getChord(prevCfg.chord),prevCfg.oct,prevCfg.inv,prevCfg.voicing||'compact').map(x=>x.midi);
  const cur=slots[i],best=closestVoicing(prevMidi,cur.root,getChord(cur.chord));
  out.push({...cur,oct:best?best.oct:cur.oct,inv:best?best.inv:cur.inv,voicing:'compact'});
 }
 return out;
}
function writeProgressionSMF(slots,bpm=90,groove='whole'){
 const safeBpm=Math.max(40,Math.min(220,Number(bpm)||90));
 const usPerBeat=Math.round(60000000/safeBpm);
 const pat=GROOVE_PATTERNS[groove]||GROOVE_PATTERNS.whole;
 const raw=[];
 slots.forEach((slot,bar)=>{
  const c=getChord(slot.chord),vs=voices(slot.root,c,slot.oct??3,slot.inv||0,slot.voicing||'compact');
  const barStartBeat=bar*4;
  for(const [offsetBeat,durBeat,vel] of pat.hits){
   const onTick=Math.round((barStartBeat+offsetBeat)*480);
   const offTick=Math.round((barStartBeat+offsetBeat+durBeat)*480);
   for(const v of vs){
    raw.push({tick:onTick,order:0,data:[144,v.midi,vel]});
    raw.push({tick:offTick,order:1,data:[128,v.midi,0]});
   }
  }
 });
 raw.sort((a,b)=>a.tick-b.tick||a.order-b.order);
 const track=[0,255,81,3,(usPerBeat>>>16)&255,(usPerBeat>>>8)&255,usPerBeat&255];
 let prev=0;
 for(const e of raw){track.push(...varlen(e.tick-prev),...e.data);prev=e.tick;}
 track.push(0,255,47,0);
 return new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,...u32(track.length),...track]);
}

// Untimed harmonic instruction based on the supplied Reggae & Lovers Rock guide.
const example=(root,chord,inv=0)=>({root,chord,inv,oct:3,voicing:'compact'});
const CURRICULUM=[
 {id:'reggae',name:'Reggae & Lovers Rock — 80s / 90s (8 lessons)',lessons:[
 {id:'keyboard',title:'Keyboard and finger fundamentals',body:'Finger numbers describe your hand: thumb 1, index 2, middle 3, ring 4, little finger 5. Scale degrees describe pitches relative to the root. They are independent systems.',items:['Locate C, F and G across the keyboard using the black-key groups.','Play each note separately, announce its name, then play the full triad.','Keep the hand adaptable; choose a comfortable position rather than forcing a fixed shape.'],examples:[example('C','maj'),example('F','maj'),example('G','maj')],family:'triads'},
 {id:'triads',title:'Major, minor and suspended triads',body:'The third is the key difference between major and minor. Suspensions replace the third. In reggae, simple upper-register chord shapes can leave room for bass.',items:['Compare the formulas 0–4–7 and 0–3–7.','Move to a different root and locate the third rather than memorizing only one shape.','Hear each isolated chord, sing the root, then rebuild it.'],examples:[example('A','min'),example('G','maj'),example('D','sus4')],family:'triads'},
 {id:'sevenths',title:'Seventh chord shapes',body:'Cmaj7, Fmaj7 and G7 are examples from the C-major scale. The root-position right-hand 1–2–3–5 suggestion can be useful for these shapes, but intervals and finger placement vary across keys.',items:['Identify 1–3–5–7, 1–3–5–♭7 and 1–♭3–5–♭7.','Compare the major and minor seventh sounds without relying on visual prompts.','Practice each shape on its own before moving among roots.'],examples:[example('C','maj7'),example('F','maj7'),example('G','dom7'),example('A','min7'),example('D','min7'),example('E','min7')],family:'sevenths'},
 {id:'vamps',title:'Harmonic relationships in two-chord vamps',body:'Study the supplied i–♭VII and I–IV relationships as untimed harmony references. A minor and G major illustrate i–♭VII; G and C illustrate I–IV. Harmonic movement differs from physical fingering.',items:['Identify both roots and shared tones.','Study Am7 and G6 as richer isolated colors.','Try upper-register chord voicings so bass and harmony can occupy distinct ranges.'],examples:[example('A','min'),example('G','maj'),example('C','maj'),example('A','min7'),example('G','maj6')],family:'sevenths'},
 {id:'inversions',title:'Inversions and voice leading',body:'Root position puts the root in the bass; first inversion puts the third in the bass; second puts the fifth in the bass. Seventh chords also have a third inversion. Inversions change the bass, not the chord pitch-class inventory.',items:['Compare C major with E and G in the bass.','Compare Am7 and G6/B; E and G can be retained with nearby voicings.','Use the Voicing lab to see movement rather than forcing a frozen hand shape.'],examples:[example('C','maj',0),example('C','maj',1),example('C','maj',2),example('A','min7'),example('G','maj6',1)],family:'triads',voice:true},
 {id:'turnaround',title:'Turnarounds and minor harmony',body:'The supplied generic relationships are I–vi–IV–V, I–V–vi–IV and i–♭VII–♭VI–V7. In G minor the last relationship includes a D7 with F♯, illustrating the raised leading tone associated with dominant function.',items:['Study the Roman numerals separately from the physical notes.','Compare the diatonic major triads and D7 as isolated chords.','Open Scale Explorer and compare natural minor with harmonic minor.'],examples:[example('C','maj'),example('A','min'),example('F','maj'),example('G','maj'),example('G','min'),example('F','maj'),example('E♭','maj'),example('D','dom7')],family:'sevenths'},
 {id:'colors',title:'Lovers rock extensions and guide tones',body:'Major and minor sevenths, sixths and ninths offer richer harmonic colors. The third and seventh convey much of the quality. Additional tones and root placement depend on the arrangement, bass line and the musician’s reach.',items:['Compare Cmaj7 with Cmaj9 and Am7 with Am9 as isolated chords.','Observe the labeled third and seventh.','Try compact versus stacked voicing; separate hands or omit nonessential tones when needed.'],examples:[example('C','maj7'),example('C','maj9'),example('A','min7'),example('A','min9'),example('G','maj6')],family:'extended'},
 {id:'apply',title:'Listening and DAW application',body:'The goal is to hear chord quality and reproduce it on demand. Rhythm, instrumentation and production choices are separate from chord identification. Study rhythmic placement using your own performances and source recordings.',items:['Use blind listening practice, then play the answer on your FLkey.','Record your own isolated chord studies; name the chord aloud in your DAW.','Review your practice history before selecting the next lesson.'],examples:[example('C','maj7'),example('A','min7'),example('G','dom7')],family:'sevenths',quiz:'ear'}
 ]},
 {id:'dancehall',name:'Dancehall — starter',lessons:[
 {id:'minor',title:'Minor-key foundations',body:'Study minor triads, perfect fifths and suspensions independently from rhythmic programming.',items:['Compare the minor third with a major third.','Practice naming the notes before pressing them.'],examples:[example('A','min'),example('A','power'),example('A','sus4')],family:'triads'},
 {id:'color',title:'Minor seventh and add11',body:'Compare minor chord quality with the color added by a seventh or eleventh.',items:['Play each shape in two registers.','Use MIDI to verify pitch classes.'],examples:[example('D','min7'),example('D','minadd11')],family:'extended'}]},
 {id:'boom',name:'East Coast Boom-Bap — starter',lessons:[
 {id:'sevenths',title:'Jazz-influenced seventh colors',body:'Study major, minor and dominant sevenths as harmonic vocabulary for sample-oriented production.',items:['Hear the third and seventh as guide tones.','Try a compact inversion without forcing your hand.'],examples:[example('C','maj7'),example('D','min7'),example('G','dom7')],family:'sevenths'},
 {id:'ninth',title:'Ninth extensions',body:'Compare ninths and sevenths, listening for the added color.',items:['Identify the nine from the root.','Use isolated chord auditions before completing an ear quiz.'],examples:[example('F','maj9'),example('A','min9')],family:'extended'}]},
 {id:'trap',name:'Southern Trap / Trap Soul — starter',lessons:[
 {id:'minor',title:'Minor, suspended and add9',body:'Use the minor third, suspensions and added ninth to study distinct harmonic colors.',items:['Build each shape in another root.','Keep bass note relationships separate from upper chord tones.'],examples:[example('A','min'),example('A','sus2'),example('A','madd9')],family:'triads'},
 {id:'soul',title:'Trap soul extensions',body:'A minor seventh and minor ninth are related but distinct colors.',items:['Identify the additional ninth.','Test blind recognition.'],examples:[example('A','min7'),example('A','min9')],family:'extended'}]},
 {id:'rnb',name:'1990s R&B / Neo-Soul — starter',lessons:[
 {id:'extended',title:'Sevenths and rich extensions',body:'Study stable guide tones and compact upper extensions. A full theoretical stack is not always the best performance voicing.',items:['Identify third and seventh.','Compare compact and stacked voicings.'],examples:[example('E♭','maj7'),example('A','min9'),example('F','maj13')],family:'extended'},
 {id:'movement',title:'Common-tone retention',body:'Find nearby inversions and let shared notes remain in place where practical.',items:['Open the Voicing lab and compare two seventh chords.','Practice the smaller motion on the FLkey.'],examples:[example('C','maj7'),example('F','maj7')],family:'sevenths',voice:true}]},
 {id:'gospel',name:'Gospel / Church — starter',lessons:[
 {id:'dominant',title:'Dominant and suspended qualities',body:'The dominant third and minor seventh provide tension; a suspension replaces the third.',items:['Compare each isolated sound.','Locate the guide tones, then test your ears.'],examples:[example('G','dom7'),example('G','7sus4'),example('G','7sus9')],family:'sevenths'},
 {id:'altered',title:'Altered dominants',body:'Altered extensions build different colors around a dominant core. The application displays fully spelled forms; simplify or divide across hands as appropriate.',items:['Compare flat and sharp ninths.','Observe the root and guide tones.'],examples:[example('G','7b9'),example('G','7s9'),example('G','7alt')],family:'extended'}]},
 {id:'soul',name:'Soul / Funk / Jazz — starter',lessons:[
 {id:'sixth',title:'Sixth and ninth chords',body:'Compare sixths, add9 and dominant ninths as isolated harmonic colors.',items:['Locate each extension.','Play a few root choices and identify the quality by ear.'],examples:[example('C','maj6'),example('C','69'),example('G','dom9')],family:'extended'}]}
];
let lessonIndex=0,courseIndex=0;
function lessonID(course,lesson){return course.id+':'+lesson.id;}
function currentLesson(){const course=CURRICULUM[courseIndex];return {course,lesson:course.lessons[lessonIndex]};}
function renderLessons(){
 const {course,lesson}=currentLesson(),list=$('lesson-list');list.replaceChildren();
 $('course-progress').textContent=course.lessons.filter(l=>state.completed.includes(lessonID(course,l))).length+' / '+course.lessons.length+' complete';
 course.lessons.forEach((l,i)=>{const b=make('button','lesson-row'+(i===lessonIndex?' active':''));b.append(make('span','',l.title),make('span','',state.completed.includes(lessonID(course,l))?'✓':'›'));b.addEventListener('click',()=>{lessonIndex=i;renderLessons();});list.append(b);});
 $('lesson-title').textContent=lesson.title;$('lesson-body').textContent=lesson.body;
 $('lesson-state').textContent=state.completed.includes(lessonID(course,lesson))?'Completed':'Study';
 $('lesson-items').replaceChildren(...lesson.items.map(x=>make('p','',x)));
 const cards=$('lesson-examples');cards.replaceChildren();lesson.examples.forEach(x=>{const c=getChord(x.chord),v=voices(x.root,c,x.oct,x.inv,x.voicing),b=make('button','lesson-card');b.append(make('strong','',symbol(x.root,c)+(x.inv?'/'+v[0].name:'')),make('small','',v.map(n=>n.name).join(' · ')));b.addEventListener('click',()=>loadChord(x));cards.append(b);});
 if(lesson.voice){const b=make('button','button secondary','Open voice leading');b.addEventListener('click',()=>tab('voice'));cards.append(b);}
 $('lesson-complete').textContent=state.completed.includes(lessonID(course,lesson))?'Undo completion':'Mark complete';
}
function initializeLessons(){
 setOptions($('course-select'),CURRICULUM.map((c,i)=>[String(i),c.name]));
 $('course-select').addEventListener('change',()=>{courseIndex=Number($('course-select').value);lessonIndex=0;renderLessons();});
 $('lesson-complete').addEventListener('click',()=>{const {course,lesson}=currentLesson(),id=lessonID(course,lesson),i=state.completed.indexOf(id);if(i<0)state.completed.push(id);else state.completed.splice(i,1);persist();renderLessons();});
 $('lesson-quiz').addEventListener('click',()=>{const {lesson}=currentLesson();$('quiz-family').value=lesson.family||'all';$('quiz-mode').value=lesson.quiz||'build';$('quiz-root').value='random';tab('quiz');newQuestion();});renderLessons();
}
// Compare two isolated chords, with ordered voice movement and exact common tones.
let bOct=3;
function voiceCfg(side){const root=$('voice-'+side+'-root').value,c=getChord($('voice-'+side+'-type').value),inv=Number($('voice-'+side+'-inv').value)||0;return {root,c,inv,oct:side==='a'?3:bOct};}
function refreshInv(side,reset=false){const x=voiceCfg(side),e=$('voice-'+side+'-inv');setOptions(e,x.c.degrees.map((d,i)=>[String(i),i===0?'Root position':'Inversion '+i]));e.value=String(reset?0:Math.min(x.inv,x.c.degrees.length-1));}
function voiceList(side){const a=voiceCfg(side);return voices(a.root,a.c,a.oct,a.inv,'compact');}
function renderVoicing(){
 const a=voiceList('a'),b=voiceList('b'),al=alignVoices(a.map(x=>x.midi),b.map(x=>x.midi));
 for(const [side,v] of [['a',a],['b',b]])$('voice-'+side+'-notes').replaceChildren(...v.map(n=>noteCard(midiName(n.midi),n.degree,n.root)));
 $('voice-common').textContent=al.common;$('voice-cost').textContent=al.cost+' pts';$('voice-oct').textContent=bOct;
 const rows=$('voice-rows');rows.replaceChildren();const h=make('div','voice-row');h.append(make('strong','','Chord A'),make('strong','','Movement'),make('strong','','Chord B'));rows.append(h);
 al.rows.forEach(([x,y])=>{const r=make('div','voice-row'+(x===y?' same':''));r.append(make('span','',x===null?'—':midiName(x)),make('span','',x===null?'Added':y===null?'Removed':x===y?'Retained':(y-x>0?'+':'')+(y-x)+' st'),make('span','',y===null?'—':midiName(y)));rows.append(r);});
}
function initializeVoicing(){
 for(const side of ['a','b']){
  rootOptions($('voice-'+side+'-root'));setOptions($('voice-'+side+'-type'),CHORDS.map(c=>[c.id,c.name]));
  $('voice-'+side+'-root').value=side==='a'?'A':'G';$('voice-'+side+'-type').value=side==='a'?'min7':'maj6';refreshInv(side,true);
  $('voice-'+side+'-root').addEventListener('change',()=>{if(side==='b')bOct=3;renderVoicing();});
  $('voice-'+side+'-type').addEventListener('change',()=>{if(side==='b')bOct=3;refreshInv(side,true);renderVoicing();});
  $('voice-'+side+'-inv').addEventListener('change',renderVoicing);
  $('voice-'+side+'-play').addEventListener('click',()=>{stopAuditions();playVoices(voiceList(side));});
  $('voice-'+side+'-open').addEventListener('click',()=>{const x=voiceCfg(side);loadChord({root:x.root,chord:x.c.id,oct:x.oct,inv:x.inv,voicing:'compact'});});
 }
 $('voice-optimize').addEventListener('click',()=>{const a=voiceList('a').map(x=>x.midi),b=voiceCfg('b'),best=closestVoicing(a,b.root,b.c);bOct=best.oct;$('voice-b-inv').value=String(best.inv);renderVoicing();});renderVoicing();
}

// Live MIDI device state, keyboard and pad monitor; audio events are independent of paint.
const hardware=new PerformanceState(),manual=new PerformanceState(),monitorVoices=new Map(),manualSources=new Map();
let midiAccess=null,midiInput=null,midiConnecting=false,midiGeneration=0,liveBase=36,chosenVoiceTarget=null,attemptStart=null,quizSince=0;
let liveSize=49,rangeLearn=null,livePaintQueued=false,rawHarmonyKey=null,harmonyTimer=null,stableHarmony=null,lastVelocity=0,lastMidiEvent='—',midiEvents=0,openTool=null,focusMode=false;
const SIZES=[25,37,49,61,76,88];
const STARTS={25:48,37:48,49:36,61:36,76:28,88:21};
let padLearn=-1,padDraft=null,recordingMidi=false,recordExported=false,recordStarted=0,recorded=[],recordHeld=new Map(),recordChannels=new Set(),recordTimer=null;
let noteStripSignature=null;
let liveDrawnBase='',importEpoch=0;
function currentProfile(){return $('midi-profile').value||'generic';}
function midiDetail(msg){$('midi-detail').textContent=msg;}
function setMidiStatus(msg){$('midi-status').textContent=msg;}
function activeCombined(){return [...hardware.active(),...manual.active()];}
function latestGrip(since=0){const frames=[hardware,manual].filter(s=>s.frameTime>=since&&s.peak.length).sort((a,b)=>b.frameTime-a.frameTime);return frames[0]?.grip()||[];}
function resetQuizGrip(){quizSince=performance.now();}
function getQuizGrip(){return hardware.frameTime>=quizSince?hardware.grip():[];}
function liveSettings(useDefaults=true){
 const p=currentProfile();$('pad-lab').hidden=p!=='mpc';padLearn=-1;padDraft=null;rangeLearn=null;$('pad-learn').textContent='Learn pad assignments';$('range-learn').textContent='Learn keyboard range';
 $('device-hint').textContent=p==='flkey'?'FLkey: choose the musical MIDI input, not the DAW control port. Channel 1 is a useful starting point. Disable chord/scale assist for unaided drills.':p==='mpc'?'MPC Live III: choose the MIDI port exposed by your MIDI track, then learn the 16 pad assignments.':'Generic standard MIDI behavior. Choose the port and channel; device labels are preferences, not proprietary integrations.';
 if(useDefaults){$('midi-channel').value=p==='flkey'?'0':'all';const size={flkey:49,mpkmini:25,mpkplus:37,piano:88}[p];if(size){$('live-size').value=String(size);setLiveSize(size);}}
 panicLive(false);savePerformanceSettings();
}
function channelAccept(data){const mode=$('midi-channel').value;return mode==='all'||Number(mode)===(data[0]&15);}
function monitorRelease(k,fast=false){const v=monitorVoices.get(k);if(v){releaseVoice(v,fast);monitorVoices.delete(k);}}
function stopMonitor(){[...monitorVoices.keys()].forEach(k=>monitorRelease(k,true));}
function processPerformance(source,data,t=performance.now()){
 const s=source==='hardware'?hardware:manual,change=s.consume(data,t);
 for(const k of change.stop)monitorRelease(source+':'+k);
 if($('midi-monitor').checked)for(const x of change.start){const ctx=ensureAudio();if(ctx){const v=createVoice(x.note,ctx.currentTime,.035+.082*x.velocity/127,null,'monitor');if(v)monitorVoices.set(source+':'+x.id,v);}}
 if(change.start.length)lastVelocity=change.start.at(-1).velocity;if(change.changed)queueLive();
}
function panicLive(recordPanic=true){
 if(typeof progPlaying!=='undefined'&&progPlaying)stopProgression();
 endPointerRoutes('live-keyboard');stopMonitor();hardware.clear();manual.clear();manualSources.clear();$('live-sustain').setAttribute('aria-pressed','false');$('live-sustain').textContent='Sustain off';lastVelocity=0;
 if(recordPanic&&recordingMidi)finishRecord('Stopped by all-notes-off');
 renderLive();applyMidiOverlay();
}
function selectBestPort(){// User explicitly selects a port to avoid accidental DAW or feedback routing.
 const available=[...(midiAccess?.inputs?.values()||[])].filter(p=>p.state!=='disconnected');
 const sel=$('midi-port'),prev=sel.value;
 setOptions(sel,[['','Select a MIDI input…'],...available.map(p=>[p.id,(p.name||'Unnamed input')+(p.manufacturer?' · '+p.manufacturer:'')])]);
 sel.disabled=!midiAccess;
 if(available.some(p=>p.id===prev))sel.value=prev;
 else if(midiInput){releaseInput();panicLive();setMidiStatus('Port disconnected');midiDetail('Input disappeared. Reconnect or choose another input.');}
 if(!midiInput&&available.length===0)midiDetail('No input ports found. Connect your controller and check its USB/MIDI settings.');
}
async function releaseInput(){
 const old=midiInput;midiInput=null;if(old){old.onmidimessage=null;try{await old.close();}catch(e){}}
}
async function connectMIDI(){
 if(midiConnecting||midiAccess)return;
 if(!navigator.requestMIDIAccess){setMidiStatus('Unavailable');midiDetail('This browser does not expose Web MIDI. Try current desktop Edge/Chrome or a localhost secure context. Offline visual and touch practice still work.');return;}
 const generation=++midiGeneration;midiConnecting=true;$('midi-connect').disabled=true;setMidiStatus('Requesting permission…');
 if($('midi-monitor').checked)ensureAudio();
 try{
  const access=await navigator.requestMIDIAccess({sysex:false});if(generation!==midiGeneration)return;
  midiAccess=access;midiAccess.onstatechange=()=>selectBestPort();$('midi-disconnect').disabled=false;selectBestPort();setMidiStatus('Select input');midiDetail('Permission granted. Choose the standard MIDI/music input. Avoid the dedicated FLkey DAW control port.');
 }catch(e){setMidiStatus('MIDI unavailable');midiDetail('Could not open MIDI: '+(e.message||'permission denied or unavailable')+'. Visual practice remains available.');}
 finally{if(generation===midiGeneration){midiConnecting=false;$('midi-connect').disabled=!!midiAccess;}}
}
async function chooseInput(){
 const desired=$('midi-port').value,generation=++midiGeneration;
 if(recordingMidi)finishRecord('Stopped on port change');stopMonitor();hardware.clear();await releaseInput();
 if(generation!==midiGeneration)return;
 const p=midiAccess?.inputs?.get(desired);if(!p){setMidiStatus('Select input');renderLive();return;}
 try{
  await p.open();if(generation!==midiGeneration){if(midiInput!==p)try{await p.close();}catch(e){}return;}
  midiInput=p;p.onmidimessage=handleMIDI;setMidiStatus('Connected');midiDetail('Listening to '+(p.name||p.id)+'. Individual note events are read locally. Turn local sound off if monitoring through a DAW.');
 }catch(e){setMidiStatus('Could not open input');midiDetail(String(e.message||e));}
 renderLive();
}
function disconnectMIDI(){
 midiGeneration++;midiConnecting=false;if(recordingMidi)finishRecord('Stopped on disconnect');
 if(midiAccess)midiAccess.onstatechange=null;midiAccess=null;releaseInput();panicLive(false);
 setOptions($('midi-port'),[['','Connect to scan']]);$('midi-port').disabled=true;$('midi-connect').disabled=false;$('midi-disconnect').disabled=true;setMidiStatus('Not connected');midiDetail('Disconnected. Visual and touchscreen practice remain available.');
}
function handleMIDI(event){
 const data=Array.from(event.data||[]);
 if(!midiChannelData(data)||!channelAccept(data))return;
 const now=performance.now(),ts=event.timeStamp,t=Number.isFinite(ts)&&ts>0&&Math.abs(ts-now)<10000?ts:now;
 midiEvents++;lastMidiEvent=data.map(n=>n.toString(16).padStart(2,'0')).join(' ').toUpperCase();
 if(recordingMidi)recordEvent(data,t);
 if(data.length===3&&(data[0]&240)===144&&data[2]>0&&rangeLearn!==null)learnRangeNote(data[1]);
 if(data.length===3){const kind=data[0]&240;if(kind===144&&data[2]>0&&padLearn>=0){if(padDraft.some((n,i)=>n===data[1]&&i<padLearn)){$('pad-status').textContent='That note is already learned. Press a different pad for pad '+(padLearn+1)+'.';}else{padDraft[padLearn++]=data[1];if(padLearn===16){state.padMap=[...padDraft];padDraft=null;padLearn=-1;persist();$('pad-learn').textContent='Learn pad assignments';$('pad-status').textContent='Pad mapping saved.';}else $('pad-status').textContent='Press pad '+(padLearn+1)+'.';}} processPerformance('hardware',data,t);}
}
function manualDown(source,n,velocity=100){
 if(!validMidi(n)||manualSources.has(source))return;const already=[...manualSources.values()].includes(n);manualSources.set(source,n);if(!already)processPerformance('manual',[144,n,velocity]);
}
function manualUp(source){
 if(!manualSources.has(source))return;const n=manualSources.get(source);manualSources.delete(source);
 if(![...manualSources.values()].includes(n))processPerformance('manual',[128,n,0]);
}
function releaseManualInputs(){
 endPointerRoutes('live-keyboard');[...manualSources.keys()].forEach(manualUp);
 if(manual.pedal.get(0)){processPerformance('manual',[176,64,0]);$('live-sustain').setAttribute('aria-pressed','false');$('live-sustain').textContent='Sustain off';}
}
function clampRange(base,size=liveSize){return Math.max(0,Math.min(128-size,Math.round(base)));}
function setLiveSize(size){
 if(!SIZES.includes(size))return;releaseManualInputs();liveSize=size;liveBase=STARTS[size];liveDrawnBase='';renderLive();savePerformanceSettings();
}
function learnRangeNote(n){
 if(rangeLearn==='first'){rangeLearn=n;$('range-learn-status').textContent='Lowest key captured: '+midiName(n)+'. Now press the highest key.';return;}
 if(typeof rangeLearn!=='number')return;
 const low=Math.min(rangeLearn,n),high=Math.max(rangeLearn,n),span=high-low+1;
 const size=SIZES.find(s=>s===span)||SIZES.find(s=>s>=span)||88;
 releaseManualInputs();liveSize=size;liveBase=clampRange(low,size);$('live-size').value=String(size);$('live-follow').checked=false;rangeLearn=null;
 $('range-learn').textContent='Learn keyboard range';$('range-learn-status').textContent='Measured '+span+' semitone positions, showing '+size+' keys'+(span!==size?' (nearest supported range)':'')+'.';liveDrawnBase='';savePerformanceSettings();queueLive();
}
function updateKeyboardRange(notes){
 if(!$('live-follow').checked||manualSources.size||touchRoutes.size||!notes.length)return;
 const lo=notes[0],hi=notes.at(-1),end=liveBase+liveSize-1;if(lo>=liveBase&&hi<=end)return;
 if(hi-lo>=liveSize){liveBase=clampRange(lo);return;}
 // Shift octaves where possible; clamp to the full MIDI domain without clipping the selected count.
 let b=liveBase;
 while(lo<b)b-=12;while(hi>b+liveSize-1)b+=12;
 if(lo<b)b=lo;
 liveBase=clampRange(b);
}
function render49(){
 const el=$('live-keyboard'),layout=$('live-layout').value,labels=$('live-labels').value,flats=$('live-flats').checked;
 const sig=[liveBase,liveSize,layout,labels,flats].join(':');if(liveDrawnBase===sig&&el.children.length)return;
 releaseManualInputs();liveDrawnBase=sig;const scroll=el.parentElement.scrollLeft;el.replaceChildren();
 const end=liveBase+liveSize-1,whiteCount=Array.from({length:liveSize},(_,i)=>liveBase+i).filter(n=>whitePC.includes(mod(n))).length;
 const leftExtra=whitePC.includes(mod(liveBase))?0:.31,rightExtra=whitePC.includes(mod(end))?0:.31;
 const w=100/(whiteCount+leftExtra+rightExtra);let index=0;
 el.style.setProperty('--live-min',layout==='scroll'?Math.ceil(whiteCount*32)+'px':'0px');
 el.style.setProperty('--live-label-size',layout==='scroll'?'11px':(liveSize<=37?'1.8vw':liveSize<=61?'1.15vw':'.86vw'));
 $('live-range').textContent=midiName(liveBase,flats)+' – '+midiName(end,flats);
 for(let n=liveBase;n<=end;n++){
  const white=whitePC.includes(mod(n)),key=make('button','key '+(white?'white':'black'));key.dataset.midi=n;key.type='button';
  if(white){key.style.left=(index+leftExtra)*w+'%';key.style.width=w+'%';index++;}
  else{key.style.left=(index+leftExtra-.31)*w+'%';key.style.width=w*.62+'%';}
  const name=midiName(n,flats);key.setAttribute('aria-label',name);
  if(labels==='all'||(labels==='octaves'&&mod(n)===0))key.append(make('span','',name));
  installPointerKey(key,n,'live-keyboard',(id,pitch)=>manualDown('p'+id,pitch),id=>manualUp('p'+id));
  key.addEventListener('click',e=>{if(e.detail===0){const context=ensureAudio();if(context&&$('midi-monitor').checked)playTone(n,context.currentTime,.65,.10);}});
  el.append(key);
 }
 el.parentElement.scrollLeft=layout==='scroll'?scroll:0;
 $('live-scroll-left').hidden=layout!=='scroll';$('live-scroll-right').hidden=layout!=='scroll';
}
function applyMidiOverlay(){
 const active=activeCombined(),sounding=new Set(active.map(n=>n.note)),physical=new Set(active.filter(n=>n.down).map(n=>n.note));
 const showTarget=$('live-target-highlight').checked&&!$('target-hide').checked&&chosenVoiceTarget;
 const targets=showTarget?new Set(voices(chosenVoiceTarget.root,getChord(chosenVoiceTarget.chord),chosenVoiceTarget.oct,chosenVoiceTarget.inv,chosenVoiceTarget.voicing).map(n=>$('target-register').checked?n.midi:mod(n.midi))):new Set();
 for(const id of ['main-keyboard','scale-keyboard','live-keyboard']){
  const el=$(id);if(!el)continue;el.querySelectorAll('[data-midi]').forEach(k=>{const n=Number(k.dataset.midi);k.classList.toggle('midi-lit',physical.has(n));k.classList.toggle('sustain-lit',sounding.has(n)&&!physical.has(n));if(id==='live-keyboard')k.classList.toggle('target-key',targets.has($('target-register').checked?n:mod(n)));});
 }
}
function updateReadout(id,value){
 const el=$(id);if(el.textContent!==value){el.textContent=value;el.title=value;el.scrollLeft=0;}
}
function commitHarmony(notes,flats){
 const matches=detectChords(notes,flats),label=matches.length?matches.slice(0,4).map(x=>x.label).join(' · '):notes.length===1?midiName(notes[0],flats):notes.length?'No exact match':'—';
 stableHarmony={label,desc:matches.length?matches.length+' exact pitch-class interpretation'+(matches.length===1?'':'s')+'.':notes.length===1?'Single note':notes.length?'Stable set; no exact library match.':'Play several notes together.'};
 updateReadout('detected-chord',label);updateReadout('detected-desc',stableHarmony.desc);
}
function updateHarmony(notes,flats){
 const delay=Number($('live-stability').value)||0,key=notes.join(',')+':'+flats+':'+delay;
 if(key===rawHarmonyKey)return;rawHarmonyKey=key;clearTimeout(harmonyTimer);
 if(!delay||(!notes.length&&!stableHarmony)){commitHarmony(notes,flats);return;}
 updateReadout('detected-chord',stableHarmony?.label||'—');updateReadout('detected-desc',notes.length?'Analyzing… · showing last settled result':'Releasing… · showing last settled result');
 harmonyTimer=setTimeout(()=>{if(rawHarmonyKey===key)commitHarmony(notes,flats);},delay);
}
function queueLive(){
 if(livePaintQueued)return;livePaintQueued=true;const run=()=>{livePaintQueued=false;renderLive();};
 if(!document.hidden&&typeof requestAnimationFrame==='function')requestAnimationFrame(run);else setTimeout(run,16);
}
function renderLive(){
 if(!$('midi-count'))return;
 const active=activeCombined(),notes=uniq(active.map(x=>x.note)),flats=$('live-flats').checked;updateKeyboardRange(notes);render49();applyMidiOverlay();
 $('midi-count').textContent=String(notes.length);$('midi-bass').textContent=notes.length?midiName(notes[0],flats):'—';
 $('live-velocity').textContent=lastVelocity?String(lastVelocity):'—';$('velocity-meter').value=lastVelocity;
 updateHarmony(notes,flats);
 const outside=notes.filter(n=>n<liveBase||n>=liveBase+liveSize);updateReadout('outside-range',outside.length?'Outside view: '+outside.map(n=>midiName(n,flats)).join(' · ')+' (still received)':'');
 const strip=notes.map(n=>[midiName(n,flats),active.some(x=>x.note===n&&x.down)?'Held':'Sustain']);
 const signature=JSON.stringify(strip);
 if(signature!==noteStripSignature){
  const el=$('midi-notes'),offset=el.scrollLeft||0;noteStripSignature=signature;
  el.replaceChildren(...strip.map(([name,kind],i)=>noteCard(name,kind,i===0)));
  el.scrollLeft=strip.length?offset:0;
 }
 const g=latestGrip();updateReadout('last-gesture','Last grip: '+(g.length?uniq(g.map(x=>x.note)).map(n=>midiName(n,flats)).join(' · '):'—'));
 if(currentProfile()==='mpc'&&openTool==='controller')renderPadGrid(notes);
 $('midi-record').disabled=recordingMidi||!midiInput||hardware.active().length>0;
 $('midi-stop').disabled=!recordingMidi;$('midi-export').disabled=recordingMidi||!recorded.length;$('midi-discard').disabled=recordingMidi||!recorded.length;
 $('record-indicator').hidden=!recordingMidi;updateReadout('record-indicator',recordingMidi?'REC · '+recorded.length:'Idle');
 $('compact-target').hidden=attemptStart===null;$('compact-target-name').textContent=$('target-name').textContent;$('compact-target-result').textContent=$('target-result').textContent;
 if(openTool==='diagnostics')renderDiagnostics();
}
function renderPadGrid(notes){
 const grid=$('pad-grid');grid.replaceChildren();
 for(let i=15;i>=0;i--){const n=(padDraft||state.padMap)[i],p=make('div','pad'+(notes.includes(n)?' on':'')+(padLearn===i?' learning':''));p.append(make('strong','',midiName(n)),make('small','','Pad '+(i+1)+' · '+n));grid.append(p);}
 // Layout learner uses numerical pad order, bottom row first: 1–4 left to right.
 // Reorder visual rows while preserving left-to-right order within each row.
 const ordered=[];for(let row=3;row>=0;row--)for(let col=0;col<4;col++)ordered.push(grid.children[15-(row*4+col)]);
 grid.replaceChildren(...ordered);
}
function liveOct(delta){releaseManualInputs();liveBase=clampRange(liveBase+delta);$('live-follow').checked=false;liveDrawnBase='';renderLive();savePerformanceSettings();}
function adoptTarget(cfg=config()){
 chosenVoiceTarget={...cfg};attemptStart=null;const c=getChord(cfg.chord),v=voices(cfg.root,c,cfg.oct,cfg.inv,cfg.voicing);
 $('target-name').textContent=symbol(cfg.root,c)+(cfg.inv?'/'+v[0].name:'');$('target-notes').textContent=v.map(x=>midiName(x.midi)).join(' · ');$('target-notes').hidden=$('target-hide').checked;
 $('target-result').className='feedback';$('target-result').textContent='Start a new attempt, then play the chord.';for(const id of ['target-time','target-spread','target-velocity'])$(id).textContent='—';renderLive();
}
function startAttempt(){
 if(hardware.active().length||manual.active().length){$('target-result').textContent='Release all keys and sustain first.';return;}
 attemptStart=performance.now();$('target-result').className='feedback';$('target-result').textContent='Attempt running. Play and hold the target; then release and check.';for(const id of ['target-time','target-spread','target-velocity'])$(id).textContent='—';renderLive();
}
function assessAttempt(){
 if(attemptStart===null){$('target-result').textContent='Start an attempt first.';return;}
 const grip=latestGrip(attemptStart);if(!grip.length){$('target-result').textContent='No chord played since the attempt began.';return;}
 const a=chosenVoiceTarget,c=getChord(a.chord),v=voices(a.root,c,a.oct,a.inv,a.voicing),exact=$('target-register').checked,requireBass=$('target-bass').checked,result=gradeGrip(grip,v,exact,requireBass);
 const elapsed=Math.max(0,Math.round(Math.max(...grip.map(n=>n.time))-attemptStart)),name=n=>exact?midiName(n):SHARPS[n];
 $('target-result').className='feedback '+(result.correct?'good':'bad');
 $('target-result').textContent=(result.correct?'Correct. ':'Try again. ')+'Missing: '+(result.missing.map(name).join(' · ')||'none')+' | Extra: '+(result.extra.map(name).join(' · ')||'none')+' | Bass: '+(result.bass?'matches':requireBass?'not target':'not scored');
 $('target-time').textContent=(elapsed/1000).toFixed(2)+' s';$('target-spread').textContent=Math.round(result.timing)+' ms';$('target-velocity').textContent=result.velocity.join('–');
 addHistory({mode:'midi',family:c.family,label:symbol(a.root,c),correct:result.correct,response:elapsed,spread:Math.round(result.timing),velocity:result.velocity,bass:result.bass,exact});persist();attemptStart=null;renderLive();
}
function recordEvent(data,t){
 if(!recordingMidi)return;
 if(recorded.length>=60000){finishRecord('Event limit reached; exported data is complete through the limit');return;}
 if(!midiChannelData(data))return;
 const ch=data[0]&15,kind=data[0]&240;recordChannels.add(ch);
 if(kind===144&&data[2]>0)recordHeld.set(ch+':'+data[1],{ch,note:data[1]});
 if(kind===128||(kind===144&&data[2]===0))recordHeld.delete(ch+':'+data[1]);
 if(kind===176&&(data[1]===120||data[1]===123))for(const [k,x] of recordHeld)if(x.ch===ch)recordHeld.delete(k);
 recorded.push({ms:Math.max(0,t-recordStarted),data:[...data]});
}
function recordIndicator(){
 const elapsed=Math.round((performance.now()-recordStarted)/1000);$('midi-record-detail').textContent=recorded.length+' events · '+elapsed+' s · capture in memory; export after stopping.';updateReadout('record-indicator','REC · '+elapsed+' s');
}
function beginRecord(){
 if(!midiInput||recordingMidi||hardware.active().length)return;
 if(recorded.length&&!recordExported&&!confirm('Replace the unsaved performance currently in memory?'))return;
 recordingMidi=true;recordExported=false;recorded=[];recordHeld.clear();recordChannels.clear();recordStarted=performance.now();
 $('record-status').textContent='Recording';$('record-status').classList.add('record-active');recordIndicator();recordTimer=setInterval(recordIndicator,500);renderLive();
}
function finishRecord(reason='Stopped'){
 if(!recordingMidi)return;const ms=Math.max(0,performance.now()-recordStarted);
 // Close notes and sustain on every captured channel to avoid hanging notes in the imported performance.
 for(const x of recordHeld.values())recorded.push({ms,data:[128|x.ch,x.note,0]});
 for(const ch of recordChannels)recorded.push({ms,data:[176|ch,64,0]},{ms,data:[176|ch,123,0]});
 recordHeld.clear();recordChannels.clear();recordingMidi=false;clearInterval(recordTimer);recordTimer=null;$('record-status').classList.remove('record-active');$('record-status').textContent='Stopped';
 $('midi-record-detail').textContent=reason+' · '+recorded.length+' events · ready to export at 120 BPM / 480 PPQN; relative performance timing retained.';renderLive();
}
function initializeLive(){
 setOptions($('midi-channel'),[['all','All channels'],...Array.from({length:16},(_,i)=>[String(i),'Channel '+(i+1)])]);$('midi-channel').value='0';
 $('midi-profile').addEventListener('change',()=>{if(recordingMidi)finishRecord('Stopped on profile change');liveSettings();});
 $('midi-channel').addEventListener('change',()=>{if(recordingMidi)finishRecord('Stopped on channel change');panicLive(false);savePerformanceSettings();});
 $('midi-port').addEventListener('change',chooseInput);$('midi-connect').addEventListener('click',connectMIDI);$('midi-disconnect').addEventListener('click',disconnectMIDI);
 $('midi-panic').addEventListener('click',()=>panicLive());$('stop-audio').addEventListener('click',()=>panicLive());
 $('midi-monitor').addEventListener('change',()=>{$('midi-monitor').checked?ensureAudio():stopMonitor();});
 $('live-down').addEventListener('click',()=>liveOct(-12));$('live-up').addEventListener('click',()=>liveOct(12));$('live-flats').addEventListener('change',()=>{liveDrawnBase='';rawHarmonyKey=null;renderLive();savePerformanceSettings();});
 $('pad-learn').addEventListener('click',()=>{if(padLearn>=0){padLearn=-1;padDraft=null;$('pad-learn').textContent='Learn pad assignments';$('pad-status').textContent='Learning canceled.';}else{if(!midiInput){$('pad-status').textContent='Connect the MPC MIDI input first.';return;}padLearn=0;padDraft=[...state.padMap];$('pad-learn').textContent='Cancel learning';$('pad-status').textContent='Press pad 1, then follow numerical order (bottom left to right, upward).';}renderLive();});
 $('target-use').addEventListener('click',()=>adoptTarget());$('target-open').addEventListener('click',()=>loadChord(chosenVoiceTarget));$('midi-target-from-chord').addEventListener('click',()=>{adoptTarget();tab('midi');});
 $('target-hide').addEventListener('change',()=>{$('target-notes').hidden=$('target-hide').checked;applyMidiOverlay();});$('target-register').addEventListener('change',applyMidiOverlay);
 $('target-start').addEventListener('click',startAttempt);$('target-grade').addEventListener('click',assessAttempt);
 $('midi-record').addEventListener('click',beginRecord);$('midi-stop').addEventListener('click',()=>finishRecord());
 $('midi-export').addEventListener('click',()=>{if(!recordingMidi&&recorded.length){downloadFile(writeSMF(recorded),'Harmonic_Studio_Performance.mid','audio/midi');recordExported=true;$('midi-record-detail').textContent='Export requested. Verify the downloaded .mid before discarding your recording.';}});
 $('midi-discard').addEventListener('click',()=>{if(!recordingMidi&&confirm('Discard the unsaved MIDI recording?')){recorded=[];$('record-status').textContent='Idle';$('midi-record-detail').textContent='Recording discarded.';renderLive();}});
 window.addEventListener('pointerup',e=>manualUp('p'+e.pointerId));window.addEventListener('pointercancel',e=>manualUp('p'+e.pointerId));
 window.addEventListener('keydown',e=>{if(!$('midi').classList.contains('active')||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,select,textarea,[contenteditable]'))return;const n=keyboardCodes.indexOf(e.code);if(n!==-1){e.preventDefault();manualDown('k'+e.code,liveBase+n);}});
 window.addEventListener('keyup',e=>{if(manualSources.has('k'+e.code)){e.preventDefault();manualUp('k'+e.code);}});
 window.addEventListener('blur',releaseManualInputs);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseManualInputs();else renderLive();});
 window.addEventListener('beforeunload',e=>{if(recordingMidi||(recorded.length&&!recordExported)){e.preventDefault();e.returnValue='';}});
 initializePerformanceControls();adoptTarget();liveSettings(false);initializeProgression();
}
// Workspace settings are separate from exported study data and survive normal reloads.
const PERF_KEY='harmonic-studio-v2.6-performance';
const PERF_TOOLS=['controller','instructor','recording','audio','keyboard','diagnostics','progression'];
const SETTING_SELECTS=['midi-profile','midi-channel','live-size','live-layout','live-highlight','live-stability','live-labels','audio-mode','audio-patch'];
const SETTING_CHECKS=['live-follow','live-flats','live-target-highlight','audio-compressor'];
const SETTING_RANGES={'audio-volume':[0,100],'audio-attack':[3,25],'audio-release':[15,220],'audio-reverb':[0,60]};
function savePerformanceSettings(){
 try{
  const settings={base:liveBase};
  for(const id of SETTING_SELECTS)settings[id]=$(id).value;
  for(const id of SETTING_CHECKS)settings[id]=$(id).checked;
  for(const id of Object.keys(SETTING_RANGES))settings[id]=Number($(id).value);
  localStorage.setItem(PERF_KEY,JSON.stringify(settings));
 }catch(e){}
}
function restorePerformanceSettings(){
 try{
 const settings=JSON.parse(localStorage.getItem(PERF_KEY)||'null');if(!settings)return;
 for(const id of SETTING_SELECTS)if(Array.from($(id).options).some(o=>o.value===settings[id]))$(id).value=settings[id];
 for(const id of SETTING_CHECKS)if(typeof settings[id]==='boolean')$(id).checked=settings[id];
 for(const [id,[min,max]] of Object.entries(SETTING_RANGES))if(Number.isFinite(settings[id])&&settings[id]>=min&&settings[id]<=max)$(id).value=String(settings[id]);
 liveSize=SIZES.includes(Number($('live-size').value))?Number($('live-size').value):49;liveBase=clampRange(Number.isFinite(settings.base)?settings.base:STARTS[liveSize]);
 }catch(e){}
}
function showTool(name){
 openTool=openTool===name?null:name;
 for(const p of PERF_TOOLS){$('tool-'+p).hidden=p!==openTool;$('tool-btn-'+p).setAttribute('aria-expanded',String(p===openTool));}
 if(openTool==='controller'&&currentProfile()==='mpc')renderPadGrid(uniq(activeCombined().map(x=>x.note)));
 if(openTool==='diagnostics')renderDiagnostics();
 if(openTool&&focusMode)$('tool-'+openTool).scrollIntoView?.({block:'nearest',behavior:'auto'});
}
function setFocus(on){
 focusMode=on;$('performance-workspace').classList.toggle('focus-mode',on);document.body.classList.toggle('performance-lock',on);
 $('perf-focus').setAttribute('aria-pressed',String(on));$('perf-focus').textContent=on?'Exit focus':'Focus';$('perf-exit').hidden=!on;
 if(on&&openTool)showTool(openTool);
 if(!on)$('performance-workspace').scrollTop=0;
}
async function toggleFullscreen(){
 const el=$('performance-workspace');
 if(document.fullscreenElement===el){try{await document.exitFullscreen();}catch(e){$('fullscreen-message').textContent='Could not exit browser fullscreen.';}setFocus(false);return;}
 if(!focusMode)setFocus(true);
 try{
  if(typeof el.requestFullscreen!=='function')throw Error('True fullscreen unavailable');
  await el.requestFullscreen();$('fullscreen-message').textContent='';
 }catch(e){$('fullscreen-message').textContent='Using in-page focus mode. This browser did not allow true fullscreen.';}
}
function audioPreset(){
 const p=$('audio-mode').value;
 if(p==='performance'){$('audio-attack').value='5';$('audio-release').value='45';$('audio-compressor').checked=false;}
 if(p==='balanced'){$('audio-attack').value='10';$('audio-release').value='100';$('audio-compressor').checked=true;}
 updateAudioSettings();savePerformanceSettings();
}
function updateHighlight(){
 const colors={blue:['#2563eb','#fff','#93c5fd'],cyan:['#22d3ee','#082f49','#0e7490'],amber:['#f59e0b','#18181b','#b45309']};
 const c=colors[$('live-highlight').value]||colors.blue;
 for(const el of [document.documentElement,$('performance-workspace')]){
  el.style.setProperty('--played',c[0]);el.style.setProperty('--played-label',c[1]);el.style.setProperty('--played-edge',c[2]);
 }
}
function renderDiagnostics(){
 const fmt=n=>Number.isFinite(n)?(n*1000).toFixed(1)+' ms':'Unavailable';
 $('diag-state').textContent=audioCtx?.state||'Not started';$('diag-base').textContent=audioCtx?fmt(audioCtx.baseLatency):'—';$('diag-output').textContent=audioCtx?fmt(audioCtx.outputLatency):'—';
 $('diag-rate').textContent=audioCtx?audioCtx.sampleRate+' Hz':'—';$('diag-voices').textContent=activeVoiceCount()+' / '+audioPool.length;
 $('diag-peak').textContent=peakVoices+' / '+audioSteals;$('diag-events').textContent=String(midiEvents);$('diag-last').textContent=lastMidiEvent;
 if(!audioErrors)$('diag-error').textContent='No audio errors reported.';
}
function initializePerformanceControls(){
 restorePerformanceSettings();updateHighlight();updateAudioSettings();
 for(const p of PERF_TOOLS)$('tool-btn-'+p).addEventListener('click',()=>showTool(p));
 $('perf-focus').addEventListener('click',()=>{if(document.fullscreenElement===$('performance-workspace'))toggleFullscreen();else setFocus(!focusMode);});
 $('perf-fullscreen').addEventListener('click',toggleFullscreen);$('perf-exit').addEventListener('click',()=>{if(document.fullscreenElement===$('performance-workspace'))toggleFullscreen();else setFocus(false);});
 document.addEventListener('fullscreenchange',()=>{const on=document.fullscreenElement===$('performance-workspace');$('perf-fullscreen').setAttribute('aria-pressed',String(on));$('perf-fullscreen').textContent=on?'Exit fullscreen':'⛶ Fullscreen';if(!on&&focusMode)setFocus(false);});
 window.addEventListener('keydown',e=>{if(e.code==='Escape'&&focusMode&&!document.fullscreenElement)setFocus(false);});
 for(const [id,dir] of [['live-scroll-left',-1],['live-scroll-right',1]])$(id).addEventListener('click',()=>{const w=$('live-keyboard-wrap');w.scrollBy({left:dir*Math.max(100,w.clientWidth*.65),behavior:'smooth'});});
 $('live-size').addEventListener('change',()=>setLiveSize(Number($('live-size').value)));
 for(const id of ['live-layout','live-labels'])$(id).addEventListener('change',()=>{liveDrawnBase='';renderLive();savePerformanceSettings();});
 $('live-follow').addEventListener('change',()=>{renderLive();savePerformanceSettings();});
 $('live-stability').addEventListener('change',()=>{rawHarmonyKey=null;renderLive();savePerformanceSettings();});
 $('live-highlight').addEventListener('change',()=>{updateHighlight();savePerformanceSettings();});
 $('live-target-highlight').addEventListener('change',()=>{applyMidiOverlay();savePerformanceSettings();});
 $('range-learn').addEventListener('click',()=>{if(rangeLearn!==null){rangeLearn=null;$('range-learn').textContent='Learn keyboard range';$('range-learn-status').textContent='Range learning canceled.';}else if(!midiInput){$('range-learn-status').textContent='Connect a MIDI controller first.';}else{rangeLearn='first';$('range-learn').textContent='Cancel learning';$('range-learn-status').textContent='Press the lowest physical key.';}});
 $('live-sustain').addEventListener('click',()=>{const on=!manual.pedal.get(0);processPerformance('manual',[176,64,on?127:0]);$('live-sustain').setAttribute('aria-pressed',String(on));$('live-sustain').textContent=on?'Sustain on':'Sustain off';});
 $('audio-mode').addEventListener('change',audioPreset);
 $('audio-patch')?.addEventListener('change',()=>{updateAudioSettings();savePerformanceSettings();});
 for(const id of Object.keys(SETTING_RANGES))$(id).addEventListener('input',()=>{if(id!=='audio-volume'&&id!=='audio-reverb')$('audio-mode').value='custom';updateAudioSettings();});
 for(const id of Object.keys(SETTING_RANGES))$(id).addEventListener('change',savePerformanceSettings);
 $('audio-compressor').addEventListener('change',()=>{$('audio-mode').value='custom';updateAudioSettings();savePerformanceSettings();});
 $('diag-refresh').addEventListener('click',renderDiagnostics);
 $('compact-grade').addEventListener('click',()=>{assessAttempt();if(openTool!=='instructor')showTool('instructor');});
}
// 4–8 Bar Progression Sequencer & Sample-Accurate Web Audio Groove Clock
const PROG_PRESETS={
 lovers:[{root:'A',chord:'min7',inv:0,oct:3,voicing:'compact'},{root:'G',chord:'maj6',inv:0,oct:3,voicing:'compact'},{root:'F',chord:'maj7',inv:0,oct:3,voicing:'compact'},{root:'E',chord:'dom7',inv:0,oct:3,voicing:'compact'}],
 reggae:[{root:'A',chord:'min',inv:0,oct:3,voicing:'compact'},{root:'G',chord:'maj',inv:0,oct:3,voicing:'compact'},{root:'F',chord:'maj',inv:0,oct:3,voicing:'compact'},{root:'G',chord:'maj',inv:0,oct:3,voicing:'compact'}],
 neosoul:[{root:'D',chord:'min9',inv:0,oct:3,voicing:'compact'},{root:'G',chord:'dom13',inv:0,oct:3,voicing:'compact'},{root:'C',chord:'maj9',inv:0,oct:3,voicing:'compact'},{root:'A',chord:'7alt',inv:0,oct:3,voicing:'compact'}],
 boombap:[{root:'E',chord:'min7',inv:0,oct:3,voicing:'compact'},{root:'A',chord:'min7',inv:0,oct:3,voicing:'compact'},{root:'D',chord:'min7',inv:0,oct:3,voicing:'compact'},{root:'G',chord:'dom7',inv:0,oct:3,voicing:'compact'}]
};
let progression=PROG_PRESETS.lovers.map(x=>({...x})),progPlaying=false,progTimer=null,progStep=0,progNextTime=0,progActiveBar=-1;
function renderProgressionSlots(){
 const box=$('prog-slots');if(!box)return;box.replaceChildren();
 progression.forEach((slot,idx)=>{
  const c=getChord(slot.chord),vs=voices(slot.root,c,slot.oct,slot.inv,slot.voicing);
  const card=make('div','note-card'+(idx===progActiveBar?' root-card':''));
  card.style.cursor='pointer';card.style.maxWidth='165px';
  card.append(make('span','degree','Bar '+(idx+1)),make('strong','',symbol(slot.root,c)+(slot.inv?'/'+vs[0].name:'')),make('div','role',vs.map(v=>v.name).join(' · ')));
  const rm=make('button','button secondary','×');rm.style.minHeight='24px';rm.style.padding='2px 7px';rm.style.marginTop='4px';rm.title='Remove bar';
  rm.addEventListener('click',e=>{e.stopPropagation();if(progression.length>1){progression.splice(idx,1);renderProgressionSlots();}});
  card.addEventListener('click',()=>loadChord(slot));
  card.append(rm);box.append(card);
 });
}
function triggerPercussion(ctx,time,kind){
 const osc=ctx.createOscillator(),g=ctx.createGain();
 if(kind==='kick'){osc.type='sine';osc.frequency.setValueAtTime(125,time);osc.frequency.exponentialRampToValueAtTime(42,time+0.09);g.gain.setValueAtTime(0.16,time);g.gain.linearRampToValueAtTime(0,time+0.13);}
 else if(kind==='rim'){osc.type='triangle';osc.frequency.setValueAtTime(420,time);osc.frequency.exponentialRampToValueAtTime(160,time+0.04);g.gain.setValueAtTime(0.11,time);g.gain.linearRampToValueAtTime(0,time+0.06);}
 else{osc.type='square';osc.frequency.setValueAtTime(6200,time);g.gain.setValueAtTime(0.025,time);g.gain.linearRampToValueAtTime(0,time+0.025);}
 osc.connect(g);g.connect(master);osc.start(time);osc.stop(time+0.15);
}
function scheduleProgStep(ctx,step,time){
 const bpm=Number($('prog-bpm').value)||84,secPerEighth=(60/bpm)/2,groove=$('prog-groove').value;
 const bar=Math.floor(step/8)%progression.length,eighthInBar=step%8;
 if(eighthInBar===0){
  progActiveBar=bar;renderProgressionSlots();
  if($('prog-follow-target').checked){adoptTarget(progression[bar]);$('live-target-highlight').checked=true;applyMidiOverlay();}
 }
 if(groove==='reggae'){if(eighthInBar===4)triggerPercussion(ctx,time,'kick');if(eighthInBar===4)triggerPercussion(ctx,time,'rim');if(eighthInBar%2===1)triggerPercussion(ctx,time,'hat');}
 else if(groove==='lovers'||groove==='boombap'){if(eighthInBar===0||eighthInBar===5)triggerPercussion(ctx,time,'kick');if(eighthInBar===2||eighthInBar===6)triggerPercussion(ctx,time,'rim');triggerPercussion(ctx,time,'hat');}
 else if(eighthInBar%2===0)triggerPercussion(ctx,time,'hat');
 const slot=progression[bar],vs=voices(slot.root,getChord(slot.chord),slot.oct,slot.inv,slot.voicing);
 const playStab=(durBeats,gainScale)=>{const vol=Math.min(.13,.32/Math.max(1,vs.length))*gainScale;vs.forEach(v=>playTone(v.midi,time,durBeats*(60/bpm),vol));};
 if(groove==='whole'&&eighthInBar===0)playStab(3.8,0.9);
 else if(groove==='reggae'&&eighthInBar%2===1)playStab(0.28,eighthInBar===3||eighthInBar===7?1.0:0.82);
 else if(groove==='lovers'&&(eighthInBar===0||eighthInBar===3||eighthInBar===6))playStab(eighthInBar===6?0.9:1.3,0.88);
 else if(groove==='boombap'&&(eighthInBar===0||eighthInBar===3||eighthInBar===5))playStab(eighthInBar===3?0.5:1.1,0.92);
 return secPerEighth;
}
function stopProgression(){
 progPlaying=false;clearInterval(progTimer);progTimer=null;progActiveBar=-1;
 if($('prog-play')){$('prog-play').disabled=false;$('prog-stop').disabled=true;$('prog-status').textContent='Stopped';}
 stopAuditions();renderProgressionSlots();
}
function startProgression(){
 const ctx=ensureAudio();if(!ctx||progPlaying||!progression.length)return;
 progPlaying=true;progStep=0;progNextTime=ctx.currentTime+0.03;
 $('prog-play').disabled=true;$('prog-stop').disabled=false;$('prog-status').textContent='Playing';
 progTimer=setInterval(()=>{
  if(!progPlaying)return;
  while(progNextTime<ctx.currentTime+0.1)progNextTime+=scheduleProgStep(ctx,progStep++,progNextTime);
 },25);
}
function refreshProgressionPresets(selectValue=null){
 const sel=$('prog-preset');if(!sel)return;
 const prev=selectValue||sel.value||'lovers';
 const builtIn=[
  ['lovers','Lovers Rock (Am7 – G6 – Fmaj7 – E7)'],
  ['reggae','Roots Reggae (Am – G – F – G)'],
  ['neosoul','Neo-Soul (Dm9 – G13 – Cmaj9 – A7alt)'],
  ['boombap','Boom-Bap (Em7 – Am7 – Dm7 – G7)']
 ];
 const custom=(state.progressions||[]).map(p=>['user:'+p.id,'★ '+p.name+' ('+p.slots.length+' bars)']);
 setOptions(sel,[...builtIn,...custom]);
 if(Array.from(sel.options).some(o=>o.value===prev))sel.value=prev;
 if($('prog-delete'))$('prog-delete').disabled=!sel.value.startsWith('user:');
}
function closeWelcome(){
 if($('welcome-modal'))$('welcome-modal').hidden=true;
 if(!state.seenWelcome){state.seenWelcome=true;persist();}
}
function runLoversRockDemo(){
 closeWelcome();
 if($('audio-patch'))$('audio-patch').value='epiano';
 if($('audio-reverb'))$('audio-reverb').value='25';
 updateAudioSettings();savePerformanceSettings();
 tab('midi');
 if(openTool!=='progression')showTool('progression');
 $('prog-preset').value='lovers';
 $('prog-groove').value='lovers';
 $('prog-bpm').value='84';$('prog-bpm-val').textContent='84 BPM';
 progression=PROG_PRESETS.lovers.map(x=>({...x}));
 renderProgressionSlots();
 startProgression();
}
function initializeWelcomeModal(){
 if(!$('welcome-modal'))return;
 $('welcome-open')?.addEventListener('click',()=>{$('welcome-modal').hidden=false;});
 $('welcome-close')?.addEventListener('click',closeWelcome);
 $('welcome-dismiss')?.addEventListener('click',closeWelcome);
 $('welcome-demo')?.addEventListener('click',runLoversRockDemo);
 if(!state.seenWelcome)$('welcome-modal').hidden=false;
}
function initializeProgression(){
 if(!$('prog-slots'))return;
 refreshProgressionPresets('lovers');
 renderProgressionSlots();
 $('prog-bpm').addEventListener('input',()=>{$('prog-bpm-val').textContent=$('prog-bpm').value+' BPM';});
 $('prog-preset').addEventListener('change',()=>{
  stopProgression();
  const val=$('prog-preset').value;
  if(val.startsWith('user:')){
   const id=val.slice(5),found=(state.progressions||[]).find(p=>p.id===id);
   if(found){
    progression=found.slots.map(x=>({...x}));
    $('prog-groove').value=found.groove;
    $('prog-bpm').value=String(found.bpm);$('prog-bpm-val').textContent=found.bpm+' BPM';
    renderProgressionSlots();
   }
  }else if(PROG_PRESETS[val]){
   progression=PROG_PRESETS[val].map(x=>({...x}));renderProgressionSlots();
  }
  if($('prog-delete'))$('prog-delete').disabled=!val.startsWith('user:');
 });
 $('prog-add').addEventListener('click',()=>{if(progression.length>=8){toast('Maximum 8 bars reached');return;}progression.push({...config()});renderProgressionSlots();});
 $('prog-voicelead').addEventListener('click',()=>{progression=voiceLeadProgression(progression);renderProgressionSlots();toast('Auto voice-led across all bars');});
 $('prog-play').addEventListener('click',startProgression);
 $('prog-stop').addEventListener('click',stopProgression);
 $('prog-save')?.addEventListener('click',()=>{
  const rawName=($('prog-save-name').value||'').trim();
  const name=rawName||('Custom Loop '+((state.progressions||[]).length+1));
  if(!Array.isArray(state.progressions))state.progressions=[];
  const id='u_'+Date.now().toString(36);
  state.progressions.push({id,name,bpm:Number($('prog-bpm').value)||84,groove:$('prog-groove').value,slots:progression.map(x=>({...x}))});
  persist();$('prog-save-name').value='';
  refreshProgressionPresets('user:'+id);
  toast('Saved "'+name+'"');
 });
 $('prog-delete')?.addEventListener('click',()=>{
  const val=$('prog-preset').value;if(!val.startsWith('user:'))return;
  const id=val.slice(5);
  state.progressions=(state.progressions||[]).filter(p=>p.id!==id);
  persist();refreshProgressionPresets('lovers');
  progression=PROG_PRESETS.lovers.map(x=>({...x}));renderProgressionSlots();
  toast('Deleted saved loop');
 });
 $('prog-export').addEventListener('click',()=>{
  const bytes=writeProgressionSMF(progression,Number($('prog-bpm').value)||84,$('prog-groove').value);
  downloadFile(bytes,'Harmonic_Studio_Progression.mid','audio/midi');
  toast('Exported '+progression.length+'-bar MIDI progression');
 });
 initializeWelcomeModal();
}

function downloadFile(data,name,mime){const u=URL.createObjectURL(new Blob([data],{type:mime})),a=make('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
function addHistory(x){state.history.push({...x,date:new Date().toISOString()});if(state.history.length>2000)state.history=state.history.slice(-2000);}
function normalizeProfile(raw){
const base={saved:[],score:{correct:0,answered:0,streak:0},theme:'dark',history:[],completed:[],padMap:Array.from({length:16},(_,i)=>36+i),progressions:[],seenWelcome:false};
 
 if(!raw||typeof raw!=='object')return base;
 base.theme=raw.theme==='light'?'light':'dark';
 if(Array.isArray(raw.saved))base.saved=raw.saved.slice(0,1000).filter(x=>x&&typeof x.root==='string'&&/^[A-G][♯♭]{0,3}$/.test(x.root)&&CHORDS.some(c=>c.id===x.chord)&&intIn(x.oct,2,4)&&intIn(x.inv,0,getChord(x.chord).intervals.length-1)&&['stacked','compact'].includes(x.voicing)).map(x=>({root:x.root,chord:x.chord,oct:x.oct,inv:x.inv,voicing:x.voicing}));
 if(raw.score&&intIn(raw.score.answered,0,10000000)&&intIn(raw.score.correct,0,raw.score.answered)&&intIn(raw.score.streak,0,raw.score.correct))base.score={answered:raw.score.answered,correct:raw.score.correct,streak:raw.score.streak};
 if(Array.isArray(raw.history))base.history=raw.history.slice(-2000).filter(h=>h&&['name','build','ear','interval','progression','midi'].includes(h.mode)&&typeof h.family==='string'&&typeof h.label==='string'&&typeof h.correct==='boolean'&&typeof h.date==='string').map(h=>({mode:h.mode,family:h.family.slice(0,40),label:h.label.slice(0,100),correct:h.correct,date:h.date.slice(0,40),response:Number.isFinite(h.response)?Math.max(0,Math.min(86400000,h.response)):null,spread:Number.isFinite(h.spread)?Math.max(0,Math.min(86400000,h.spread)):null,velocity:Array.isArray(h.velocity)&&h.velocity.length===2&&h.velocity.every(n=>intIn(n,1,127))?h.velocity:null,bass:typeof h.bass==='boolean'?h.bass:null,exact:typeof h.exact==='boolean'?h.exact:null}));
 const allowed=new Set(CURRICULUM.flatMap(c=>c.lessons.map(l=>lessonID(c,l))));
 if(Array.isArray(raw.completed))base.completed=[...new Set(raw.completed.filter(x=>allowed.has(x)))];
  if(Array.isArray(raw.padMap)&&raw.padMap.length===16&&raw.padMap.every(validMidi))base.padMap=[...raw.padMap];
 base.seenWelcome=Boolean(raw.seenWelcome);
 if(Array.isArray(raw.progressions)){
  base.progressions=raw.progressions.slice(0,100).filter(p=>p&&typeof p.name==='string'&&p.name.trim()&&Array.isArray(p.slots)&&p.slots.length>=1&&p.slots.length<=8).map(p=>({
   id:typeof p.id==='string'&&p.id?p.id.slice(0,40):'u_'+Math.random().toString(36).slice(2,9),
   name:p.name.trim().slice(0,40),
   bpm:Math.max(40,Math.min(220,Number(p.bpm)||84)),
   groove:['whole','reggae','lovers','boombap'].includes(p.groove)?p.groove:'lovers',
   slots:p.slots.filter(x=>x&&typeof x.root==='string'&&/^[A-G][♯♭]{0,3}$/.test(x.root)&&CHORDS.some(c=>c.id===x.chord)&&intIn(x.oct,2,4)&&intIn(x.inv,0,getChord(x.chord).intervals.length-1)).map(x=>({root:x.root,chord:x.chord,oct:x.oct,inv:x.inv,voicing:x.voicing==='stacked'?'stacked':'compact'}))
  })).filter(p=>p.slots.length>0);
 }
 return base;
}

function makeTable(headers,rows){
 const table=make('table'),thead=make('thead'),tr=make('tr');headers.forEach(x=>tr.append(make('th','',x)));thead.append(tr);table.append(thead);const body=make('tbody');rows.forEach(r=>{const row=make('tr');r.forEach(x=>row.append(make('td','',String(x))));body.append(row);});table.append(body);return table;
}
function renderAnalytics(){
 if(!$('analytics-table'))return;const a=state.history,total=a.length,correct=a.filter(h=>h.correct).length,mid=a.filter(h=>h.mode==='midi');const stats=$('analytics-metrics');stats.replaceChildren();
 for(const [label,value] of [['Logged attempts',total],['Logged accuracy',total?Math.round(correct/total*100)+'%':'—'],['MIDI attempts',mid.length],['Lessons complete',state.completed.length]]){const d=make('div');d.append(make('span','',label),make('strong','',String(value)));stats.append(d);}
 const groups=new Map();a.forEach(h=>{const k=h.mode+' / '+h.family,old=groups.get(k)||{count:0,correct:0,response:[]};old.count++;if(h.correct)old.correct++;if(Number.isFinite(h.response))old.response.push(h.response);groups.set(k,old);});
 const rows=[...groups].map(([k,s])=>[k,s.count,Math.round(s.correct/s.count*100)+'%',s.response.length?(s.response.reduce((a,b)=>a+b,0)/s.response.length/1000).toFixed(1)+' s':'—']);
 $('analytics-table').replaceChildren(rows.length?makeTable(['Mode / family','Attempts','Accuracy','Avg response'],rows):make('p','hint','No scored attempts yet.'));
 $('export-history').disabled=!total;
}
function csvCell(x){let s=String(x??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function exportHistory(){const fields=['date','mode','family','label','correct','response','spread','velocity','bass','exact'];downloadFile([fields.join(','),...state.history.map(h=>fields.map(k=>csvCell(h[k])).join(','))].join('\r\n'),'Harmonic_Studio_Analytics.csv','text/csv;charset=utf-8');}
function initializeStudy(){
 $('study').append($('study-extra-template').content.cloneNode(true));
 $('midi-import').addEventListener('change',async()=>{
  const epoch=++importEpoch,file=$('midi-import').files[0],summary=$('midi-import-summary'),table=$('midi-import-table');table.replaceChildren();if(!file){summary.textContent='No file loaded.';return;}
  if(file.size>8*1024*1024){summary.textContent='Please choose a MIDI file under 8 MB.';return;}
  try{summary.textContent='Analyzing…';const parsed=parseSMF(await file.arrayBuffer()),stats=analyzeSMF(parsed);if(epoch!==importEpoch)return;
   summary.textContent=file.name+' · Format '+parsed.format+' · '+parsed.tracks+' tracks · '+stats.count+' note-on events · '+(parsed.duration/1000).toFixed(1)+' s · range '+(stats.min===null?'—':midiName(stats.min)+' – '+midiName(stats.max))+' · '+stats.matched+' exact chord groups';
   const rows=stats.groups.slice(0,100).map(g=>[(g.ms/1000).toFixed(2)+' s',g.track+1,g.channel,g.notes.map(n=>midiName(n)).join(' · '),g.matches.map(x=>x.label).join(' / ')||'No exact match']);
   table.append(rows.length?makeTable(['Onset','Track','Channel','Notes','Candidates'],rows):make('p','hint','No multi-note onset groups found.'));
   if(stats.groups.length>100)table.append(make('p','hint','Showing first 100 multi-note groups.'));
  }catch(e){if(epoch===importEpoch)summary.textContent='Cannot read this MIDI file: '+e.message;}
 });
 $('export-history').addEventListener('click',exportHistory);
 $('export-profile').addEventListener('click',()=>downloadFile(JSON.stringify({schema:'harmonic-studio-profile',version:1,profile:state},null,2),'Harmonic_Studio_Profile.json','application/json'));
 $('import-profile').addEventListener('change',async()=>{
  const f=$('import-profile').files[0];if(!f)return;const status=$('profile-status');
  try{
   if(f.size>4*1024*1024)throw Error('Profile exceeds the 4 MB limit.');
   const p=JSON.parse(await f.text());if(p.schema!=='harmonic-studio-profile'||p.version!==1||!p.profile||!Array.isArray(p.profile.saved))throw Error('Unrecognized profile format.');
   if(!confirm('Replace the existing study profile with this backup? Export your current profile first if needed.')){status.textContent='Restore canceled.';return;}
   state=normalizeProfile(p.profile);persist();theme();renderScore();renderStudy();renderLessons();renderAnalytics();renderLive();status.textContent='Profile restored.';
  }catch(e){status.textContent='Restore failed: '+e.message;}
  finally{$('import-profile').value='';}
 });
 renderAnalytics();
}
function initV26(){
 state=normalizeProfile(state);persist();theme();renderScore();renderStudy();
 initializeLessons();initializeVoicing();initializeLive();initializeStudy();
}

state=normalizeProfile(state);renderChord(true);renderScale();renderScore();renderStudy();initV26();
})();
