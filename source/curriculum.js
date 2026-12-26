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
