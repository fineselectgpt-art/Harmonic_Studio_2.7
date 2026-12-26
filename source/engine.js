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
