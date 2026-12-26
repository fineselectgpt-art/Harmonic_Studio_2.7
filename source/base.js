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

/* AUDIO_ENGINE */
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
/* QUIZ_EXTENSION */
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
/* EXTENSIONS */
state=normalizeProfile(state);renderChord(true);renderScale();renderScore();renderStudy();initV26();
})();
