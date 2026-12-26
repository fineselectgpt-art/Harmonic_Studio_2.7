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
