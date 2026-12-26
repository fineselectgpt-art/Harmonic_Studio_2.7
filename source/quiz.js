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
