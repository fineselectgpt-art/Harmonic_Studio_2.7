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
