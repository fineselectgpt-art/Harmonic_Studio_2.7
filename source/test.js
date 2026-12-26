/* Offline regression tests. Run node source/test.js from the package folder.
 * A lightweight DOM stub checks wiring, not browser layout or actual devices. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const elements=new Map(),dataTabs=[],scrollers=[];
class El {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={setProperty(){}};this.className='';this.events={};this.parentElement={scrollLeft:0,scrollBy(){}};this.hidden=false;this.checked=false;this.textContent='';this._value=undefined;this.classList={contains:c=>this.className.split(/\s+/).includes(c),add:(...cs)=>{this.className=[...new Set([...this.className.split(/\s+/).filter(Boolean),...cs])].join(' ')},remove:(...cs)=>{this.className=this.className.split(/\s+/).filter(c=>!cs.includes(c)).join(' ')},toggle:(c,v)=>{v=v===undefined?!this.classList.contains(c):v;v?this.classList.add(c):this.classList.remove(c);return v}};}
 append(...x){for(const a of x){if(a instanceof El)a.parentElement=this;this.children.push(a)}}
 replaceChildren(...x){this.children=[];this.append(...x)}
 set innerHTML(x){this.children=[];this._value=undefined}
 get options(){return this.children.flatMap(x=>x.tagName==='OPTION'?[x]:x.options||[])}
 get value(){return this._value??this.options[0]?.value??''}
 set value(x){this._value=String(x)}
 add(x){this.append(x)}
 addEventListener(n,cb){(this.events[n]??=[]).push(cb)}
 fire(n,e={}){for(const cb of this.events[n]||[])cb({target:this,preventDefault(){},...e})}
 setAttribute(n,v){this[n]=String(v)}
 querySelectorAll(s){const all=this.children.flatMap(c=>c instanceof El?[c,...c.querySelectorAll('*')]:[]);if(s==='*')return all;if(s==='[data-midi]')return all.filter(x=>x.dataset.midi!==undefined);if(s==='button')return all.filter(x=>x.tagName==='BUTTON');if(s==='.latched')return all.filter(x=>x.classList.contains('latched'));return []}
 querySelector(s){const m=s.match(/data-midi="(\d+)"/);return m?this.querySelectorAll('[data-midi]').find(x=>String(x.dataset.midi)===m[1]):null}
 contains(x){return x===this||this.querySelectorAll("*").includes(x)} closest(s){return s==="[data-midi]"&&this.dataset.midi!==undefined?this:null} setPointerCapture(){} focus(){} scrollBy(){} click(){this.fire('click')} remove(){} pause(){} cloneNode(){return new El()}
}
for(const m of html.matchAll(/<([a-z][\w-]*)\b([^>]*\bid="([^"]+)"[^>]*)>/gi)){
 const e=new El(m[1]);e.id=m[3];assert(!elements.has(e.id),'Duplicate id '+e.id);elements.set(e.id,e);e.className=m[2].match(/\bclass="([^"]*)"/)?.[1]||'';e.checked=/\bchecked\b/.test(m[2]);const initial=m[2].match(/\bvalue="([^"]*)"/);if(initial)e.value=initial[1];e.hidden=/\bhidden\b/.test(m[2]);if(m[1]==='template')e.content=new El();
}
for(const m of html.matchAll(/<select\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)){
 const e=elements.get(m[1]);for(const o of m[2].matchAll(/<option([^>]*)>([^<]*)<\/option>/g)){const n=new El('option');n.value=o[1].match(/value="([^"]*)"/)?.[1]??o[2];n.textContent=o[2];e.append(n);if(/\bselected\b/.test(o[1]))e.value=n.value}
}
for(const m of html.matchAll(/<button[^>]*data-tab="([^"]+)"[^>]*>/g)){const e=new El('button');e.dataset.tab=m[1];dataTabs.push(e)}
for(const m of html.matchAll(/<button[^>]*data-scroll-keyboard="([^"]+)"[^>]*>/g)){const e=new El('button');e.dataset.scrollKeyboard=m[1];scrollers.push(e)}
let hitKey=null;const doc={elementFromPoint:()=>hitKey,documentElement:new El('html'),body:new El('body'),getElementById(id){assert(elements.has(id),'Missing element '+id);return elements.get(id)},createElement:t=>new El(t),addEventListener(){},querySelectorAll(s){if(s==='.page')return [...elements.values()].filter(x=>x.classList.contains('page'));if(s==='[data-tab]')return dataTabs;if(s==='[data-scroll-keyboard]')return scrollers;if(s==='#main-keyboard .latched')return elements.get('main-keyboard').querySelectorAll('.latched');if(s==='#quiz-options button')return elements.get('quiz-options').querySelectorAll('button');return []}};
let timerID=0,clock=0;const timers=new Map();
const schedule=(fn,ms=0)=>{const id=++timerID;timers.set(id,{fn,due:clock+ms});return id;};
function advance(ms){const end=clock+ms;for(;;){const next=[...timers.entries()].filter(([,t])=>t.due<=end).sort((a,b)=>a[1].due-b[1].due)[0];if(!next)break;timers.delete(next[0]);clock=next[1].due;next[1].fn();}clock=end;}
class Param{constructor(){this.value=0;this.events=[]}setValueAtTime(v,t){this.events.push(['set',v,t]);}linearRampToValueAtTime(v,t){this.events.push(['ramp',v,t]);}exponentialRampToValueAtTime(v,t){this.linearRampToValueAtTime(v,t);}cancelScheduledValues(t){this.events=this.events.filter(e=>e[2]<t);}setTargetAtTime(v,t){this.setValueAtTime(v,t)}}
class AudioNode{constructor(){for(const p of ['gain','frequency','threshold','knee','ratio'])this[p]=new Param();}connect(){}disconnect(){}start(){}stop(){}}
let oscillators=0;
class FakeAudioContext{constructor(){this.currentTime=0;this.state='running';this.destination=new AudioNode();this.sampleRate=48000;this.baseLatency=.01;}createGain(){return new AudioNode()}createWaveShaper(){return new AudioNode()}createDynamicsCompressor(){return new AudioNode()}createBiquadFilter(){return new AudioNode()}createOscillator(){oscillators++;return new AudioNode()}}
const store=new Map(),win={AudioContext:FakeAudioContext,addEventListener(){},scrollTo(){}};

const context={assert,document:doc,window:win,Option:function(t,v){const e=new El('option');e.value=v;e.textContent=t;return e},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},performance,console,navigator:{},setTimeout:schedule,clearTimeout:id=>timers.delete(id),advance,hit:(el)=>hitKey=el,oscCount:()=>oscillators,setInterval:()=>0,clearInterval(){},confirm:()=>true,Uint8Array,DataView};
const tests=`
console.log('Startup: OK');
let tested=0;
for(const r of ROOTS)for(const c of CHORDS)for(let inv=0;inv<c.intervals.length;inv++)for(const style of ['stacked','compact'])for(const oct of [2,3,4]){
 const vs=voices(r,c,oct,inv,style);
 assert.equal(vs.length,c.intervals.length);
 assert(vs.every((x,i)=>validMidi(x.midi)&&(!i||x.midi>vs[i-1].midi)));
 assert.equal(mod(vs[0].midi),mod(pc(r)+c.intervals[inv]));
 assert(detectChords(vs.map(x=>x.midi)).some(x=>pc(x.root)===pc(r)&&x.c.id===c.id));
 tested++;
}
console.log('Chord construction / detection: '+tested+' combinations');
assert(detectChords([60,64,67,71]).some(x=>x.label==='Cmaj7'));
assert(detectChords([64,67,72]).some(x=>x.label==='C/E'));
assert(detectChords([60,64,67,69]).some(x=>x.label==='C6'));
assert(detectChords([60,64,67,69]).some(x=>x.label==='Am7/C'));
const ps=new PerformanceState();
ps.consume([144,60,80],1);ps.consume([144,64,90],2);ps.consume([144,67,100],3);
assert.equal(ps.active().length,3);assert.equal(ps.grip().length,3);
ps.consume([176,64,127],4);ps.consume([144,60,0],5);assert.equal(ps.active().length,3);assert.equal(ps.active()[0].down,false);
ps.consume([176,64,0],6);assert.equal(ps.active().length,2);
ps.consume([145,64,100],7);assert.equal(ps.active().length,3);
ps.consume([176,123,0],8);assert.equal(ps.active().length,1);ps.consume([129,64,0],9);assert.equal(ps.active().length,0);
assert.equal(gradeGrip([{note:60,time:0,velocity:90},{note:64,time:10,velocity:90},{note:67,time:12,velocity:90}],voices('C',getChord('maj'),4,0,'compact'),true,true).correct,true);
assert.equal(gradeGrip([{note:64,time:0,velocity:90},{note:67,time:10,velocity:90},{note:72,time:12,velocity:90}],voices('C',getChord('maj'),4,0,'compact'),false,true).correct,false);
assert.equal(alignVoices([60,64,67],[60,65,69]).cost,3);
assert(closestVoicing([60,64,67],'F',getChord('maj')).cost<=7);
console.log('Polyphony / channels / sustain / grading / voice leading: OK');
const midi=writeSMF([{ms:0,data:[144,60,95]},{ms:4,data:[144,64,90]},{ms:10,data:[144,67,85]},{ms:600,data:[128,60,0]},{ms:600,data:[128,64,0]},{ms:600,data:[128,67,0]}]);
const parsed=parseSMF(midi);assert.equal(parsed.events.length,6);assert(Math.abs(parsed.duration-600)<2);assert.equal(analyzeSMF(parsed).matched,1);
assert.throws(()=>parseSMF(new Uint8Array([1,2,3])));
assert.throws(()=>parseSMF(midi.slice(0,-2)));
console.log('MIDI export/import round trip and malformed input: OK');
for(const entry of CURRICULUM)for(const lesson of entry.lessons)for(const ex of lesson.examples)assert(CHORDS.some(c=>c.id===ex.chord),'Missing lesson chord '+ex.chord);
for(const entry of CURRICULUM){$('course-select').value=entry.id;renderLessons();}
$('midi-monitor').checked=false;
adoptTarget({root:'C',chord:'maj',oct:4,inv:0,voicing:'compact'});startAttempt();
for(const n of [60,64,67])handleMIDI({data:[144,n,90]});
assert.equal(hardware.active().length,3);advance(100);assert($('detected-chord').textContent.includes('C'));assert.equal($('live-keyboard').children.length,49);
assert.equal($('midi-bass').textContent,'C4');
const settled=$('detected-chord').textContent;
handleMIDI({data:[144,61,90]});advance(20);assert.equal($('detected-chord').textContent,settled);assert($('detected-desc').textContent.includes('Analyzing'));
handleMIDI({data:[128,61,0]});advance(100);assert.equal($('detected-chord').textContent,settled);
handleMIDI({data:[144,61,90]});advance(100);assert.equal($('detected-chord').textContent,'No exact match');
handleMIDI({data:[128,61,0]});advance(100);
for(const n of [60,64,67])handleMIDI({data:[128,n,0]});
startAttempt();for(const n of [60,64,67])handleMIDI({data:[144,n,90]});for(const n of [60,64,67])handleMIDI({data:[128,n,0]});assessAttempt();assert(state.history.at(-1).correct);assert.equal(hardware.active().length,0);
midiInput={id:'mock'};beginRecord();handleMIDI({data:[144,60,90]});finishRecord();assert(recorded.some(e=>e.data[0]===128&&e.data[1]===60));assert(parseSMF(writeSMF(recorded)).events.length>=4);panicLive(false);
$('quiz-mode').value='ear';newQuestion();assert($('quiz-keyboard-wrap').hidden);gradeChoice(true,question.c.id,question.c.id);assert(!$('quiz-keyboard-wrap').hidden);
$('quiz-mode').value='interval';newQuestion();assert($('quiz-keyboard-wrap').hidden);gradeChoice(true,String(question.interval.n),String(question.interval.n));
renderAnalytics();
assert(state.history.length>=3);
console.log('Mocked hardware input / recording / quiz / curriculum / analytics UI: OK');
// Check all exact keyboard lengths and boundaries, including black-key endpoints.
for(const size of SIZES){
 $('live-size').value=String(size);setLiveSize(size);
 assert.equal($('live-keyboard').children.length,size);assert.equal(Number($('live-keyboard').children[0].dataset.midi),STARTS[size]);assert.equal(Number($('live-keyboard').children.at(-1).dataset.midi),STARTS[size]+size-1);
 for(let i=0;i<20;i++)liveOct(12);assert.equal(Number($('live-keyboard').children.at(-1).dataset.midi),127);
 for(let i=0;i<20;i++)liveOct(-12);assert.equal(Number($('live-keyboard').children[0].dataset.midi),0);
}
rangeLearn='first';learnRangeNote(37);learnRangeNote(85);assert.equal(liveSize,49);assert.equal(liveBase,37);advance(100);assert.equal($('live-keyboard').children.length,49);
$('live-layout').value='scroll';renderLive();assert(!$('live-scroll-left').hidden);$('live-layout').value='fit';renderLive();assert($('live-scroll-left').hidden);
console.log('25/37/49/61/76/88-key ranges, bounds, learn and fit/scroll: OK');
const a=$('live-keyboard').children[0],b=$('live-keyboard').children[1],c=$('live-keyboard').children[2],d=$('live-keyboard').children[3];
const event=id=>({pointerId:id,pointerType:'touch',button:0,clientX:0,clientY:0,preventDefault(){}});
a.fire('pointerdown',event(1));b.fire('pointerdown',event(2));assert.equal(manual.active().length,2);
hit(c);pointerRouteMove(event(1));assert.deepEqual(uniq(manual.active().map(x=>x.note)),[38,39]);
hit(d);pointerRouteMove(event(2));assert.deepEqual(uniq(manual.active().map(x=>x.note)),[39,40]);
hit(null);pointerRouteMove(event(1));assert.equal(manual.active().length,1);
hit(b);pointerRouteMove(event(1));assert.equal(manual.active().length,2);
a.fire('pointercancel',event(1));b.fire('lostpointercapture',event(2));assert.equal(manual.active().length,0);assert.equal(touchRoutes.size,0);
console.log('Two-finger independent rolling, re-entry, cancellation and lost capture: OK');
// Alternate rapid chords and verify fixed upper bound / stale handle safety / timed releases.
$('midi-monitor').checked=true;const ctx=ensureAudio();assert(ctx);
let first=createVoice(60,ctx.currentTime,.1,null,'test');
releaseVoice(first);assert.equal(first.points.at(-1)[1],0);ctx.currentTime=.1;
const again=createVoice(62,ctx.currentTime,.1,null,'test');assert.equal(first.slot,again.slot);releaseVoice(first);assert(!again.done);
for(let i=0;i<90;i++){createVoice(36+i%49,ctx.currentTime,.1,null,'test');ctx.currentTime+=.001;}
assert.equal(audioPool.length,AUDIO_MAX);assert.equal(oscCount(),2*AUDIO_MAX);assert(audioSteals>0);assert(playingVoices.size<=AUDIO_MAX);
assert(audioPool.every(s=>s.owner?.points.every(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]))));
for(const s of audioPool)releaseVoice(s.owner,false,true);
ctx.currentTime+=1;assert.equal(activeVoiceCount(),0);
const before=oscCount();for(let i=0;i<100;i++){let v=createVoice(60+i%12,ctx.currentTime,.1,null,'test');releaseVoice(v);ctx.currentTime+=.1;}assert.equal(oscCount(),before);
ctx.currentTime+=25;trimAudioPool();assert.equal(audioPool.length,8);
console.log('Audio mock: ramps, bounded pool, stale note-offs, voice reuse, idle trimming: OK');
$('midi-monitor').checked=false;panicLive(false);
setFocus(true);assert($('performance-workspace').classList.contains('focus-mode'));setFocus(false);assert(!$('performance-workspace').classList.contains('focus-mode'));
showTool('audio');assert(!$('tool-audio').hidden);showTool('instructor');assert($('tool-audio').hidden&&!$('tool-instructor').hidden);showTool('instructor');assert($('tool-instructor').hidden);
console.log('Focus and tools panel state: OK');
// HUD content never toggles the reserved range row or rebuilds unchanged note cards.
$('midi-monitor').checked=false;
$('live-follow').checked=false;
$('live-stability').value='0';
$('live-size').value='25';setLiveSize(25);
panicLive(false);
assert.equal($('outside-range').hidden,false);
assert.equal($('midi-notes').children.length,0);
const keys=$('live-keyboard').children.slice();
for(const n of [60,64,67])handleMIDI({data:[144,n,90]});
advance(100);
assert.equal($('midi-notes').children.length,3);
const card=$('midi-notes').children[0];
renderLive();assert.equal($('midi-notes').children[0],card);
assert.equal($('detected-chord').title,$('detected-chord').textContent);
const last=$('last-gesture').textContent;
assert(last.includes('C4'));
handleMIDI({data:[144,100,95]});advance(100);
assert.equal($('outside-range').hidden,false);assert($('outside-range').textContent.includes('Outside view'));
handleMIDI({data:[128,100,0]});
for(const n of [60,64,67])handleMIDI({data:[128,n,0]});
advance(100);assert.equal($('outside-range').hidden,false);assert.equal($('outside-range').textContent,'');
assert.equal($('midi-notes').children.length,0);
assert(keys.every((k,i)=>$('live-keyboard').children[i]===k));
console.log('Layout state: fixed range row, retained keyboard nodes, stable note-card identity, full readout tooltips: OK');
// v2.7 Step 3: Progression voice-leading, groove export, and UI tool.
const rawProg=[{root:'A',chord:'min7',inv:0,oct:3,voicing:'compact'},{root:'G',chord:'maj6',inv:0,oct:3,voicing:'compact'},{root:'F',chord:'maj7',inv:0,oct:3,voicing:'compact'},{root:'E',chord:'dom7',inv:0,oct:3,voicing:'compact'}];
const ledProg=voiceLeadProgression(rawProg);
assert.equal(ledProg.length,4);
const progMidi=writeProgressionSMF(ledProg,90,'reggae');
const parsedProg=parseSMF(progMidi);
assert(parsedProg.events.length>=32);
assert.equal(analyzeSMF(parsedProg).matched,16);
showTool('progression');assert(!$('tool-progression').hidden);showTool('progression');
console.log('Progression voice-leading, groove export and UI tool: OK');
// v2.7 Step 1: Multi-timbre patches and reverb control guard.
for(const patch of ['epiano','pad','classic']){
 $('audio-patch').value=patch;$('audio-reverb').value='30';updateAudioSettings();
 const v=createVoice(60,ctx.currentTime,.1,.2,'test');assert(v);
}
assert.equal($('reverb-value').textContent,'30%');
console.log('Multi-timbre patches and reverb guard: OK');
// v2.7 Step 2: Progression ear training, profile retention, and weak-spot drilling.
$('quiz-mode').value='progression';newQuestion();
assert($('quiz-keyboard-wrap').hidden);assert(!$('quiz-hear').hidden);
assert.equal($('quiz-options').children.length,4);
gradeChoice(true,question.cadence.id,question.cadence.id);
assert($('quiz-keyboard-wrap').hidden);
assert.equal(state.history.at(-1).mode,'progression');
assert.equal(normalizeProfile(state).history.at(-1).mode,'progression');
$('quiz-weak-spots').checked=true;$('quiz-mode').value='ear';newQuestion();
assert(question&&question.c);
console.log('Progression ear training and weak-spot drilling: OK');
`;
assert(html.includes('grid-template-rows:62px;height:62px;min-height:62px;max-height:62px'));
assert(html.includes('grid-auto-rows:108px'));assert(html.includes('overflow-anchor:none'));
assert(html.includes('record-indicator[hidden]{visibility:hidden}'));
assert(!/<p id="outside-range"[^>]*\bhidden\b/.test(html));
console.log('Layout CSS rules and reserved range markup: present');
vm.runInNewContext(source.replace(/\}\)\(\);\s*$/,tests+'\n})();'),context,{filename:'app+tests.js'});
