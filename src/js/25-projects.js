/* ───────────── projects (Shift + 7 in tape mode): several songs, each with its own tape, sounds, samples and settings ─────────────
   The open project lives in the usual storage; the others are kept whole in IndexedDB as 'proj:<id>'. Switching archives the open one,
   writes the chosen one in its place and reloads. Your preset library (S.up) and system settings (S.sys) are shared by every project. */
const TPLN=['EMPTY','LO-FI BEAT','HOUSE LOOP','TRAP SKETCH'];
const PJK='web1.projects',PJA=['OPEN','NEW','DUPLICATE','RENAME','DELETE','SAVE FILE','BACKUP ALL','LOAD FILE','DEMO SONG','TAPE LENGTH'],TLENS=[1,2,4,6],PJ={sel:0,act:0,sa:0,aa:0,arm:0,msg:'',at:0,busy:false,tpl:0,ta:0,tl:-1};let PJM=null;
function pjm(){if(!PJM){try{PJM=JSON.parse(localStorage.getItem(PJK)||'null')}catch(_){PJM=null}
  if(!PJM||!Array.isArray(PJM.list)||!PJM.list.length){PJM={cur:'p1',list:[{id:'p1',name:'PROJECT 1',t:Date.now()}]};pjSave()}if(!PJM.list.some(p=>p.id===PJM.cur))PJM.cur=PJM.list[0].id}return PJM}
function pjSave(){try{localStorage.setItem(PJK,JSON.stringify(PJM))}catch(_){}}
const pjCur=()=>pjm().list.find(p=>p.id===pjm().cur),pjId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function pjMsg(m){PJ.msg=m;PJ.at=performance.now();msgCard('PROJECTS',m,'folder')}
// a clashing name gets a letter: PROJECT 1 → PROJECT 1B, MY SONG → MY SONG B
function pjName(base,skip){const L=pjm().list,b0=((base||'PROJECT').slice(0,SVL).trim())||'PROJECT',has=n=>L.some(p=>p.name===n&&p!==skip);if(!has(b0))return b0;
  for(let k=1;k<26;k++){const c='ABCDEFGHIJKLMNOPQRSTUVWXYZ'[k],n=b0.length<=SVL-2?b0+' '+c:b0.slice(0,SVL-1)+c;if(!has(n))return n}return b0.slice(0,SVL-3)+' '+Math.floor(Math.random()*90+10)}
async function pjLive(){// the open project as a bundle: settings, tape, samples
  let tp=null;if(tape){const d=await dumpTape();tp={sr:d.sr,tr:d.dump.map(a=>{let e=a.length-1;while(e>=0&&a[e]===0)e--;return e<0?null:a.slice(0,e+1)}),ov:ov.map(a=>a.slice())}}else tp=await idb.get('tape').catch(()=>null);
  const smp={},pad={};for(let i=0;i<16;i++){const d=await idb.get('smp'+i).catch(()=>null);if(d)smp[i]=d}
  for(let kt=0;kt<8;kt++)for(let p=0;p<24;p++){const d=await idb.get(padK(kt,p)).catch(()=>null);if(d)pad[kt+'_'+p]=d}
  return{snap:snapshot(),tape:tp||null,smp,pad}}
async function pjWrite(b){// make a bundle the open project (the caller reloads)
  clearInterval(saveTimer);let snap;try{const d=JSON.parse(b.snap);d.S.up=S.up;d.S.sys=S.sys;d.S.midi=S.midi;snap=JSON.stringify(d)}catch(_){snap=JSON.stringify({S:{up:S.up,sys:S.sys},synthP:[],drumP:[],ver:3})}
  localStorage.setItem(LSK,snap);await idb.del('tape').catch(()=>{});if(b.tape)await idb.set('tape',b.tape);
  for(let i=0;i<16;i++){await idb.del('smp'+i).catch(()=>{});if(b.smp&&b.smp[i])await idb.set('smp'+i,b.smp[i])}
  for(let kt=0;kt<8;kt++)for(let p=0;p<24;p++){const k=kt+'_'+p;await idb.del(padK(kt,p)).catch(()=>{});if(b.pad&&b.pad[k])await idb.set(padK(kt,p),b.pad[k])}}
async function pjSwitch(target,label,nm){// archive the open project first, then bring in the target (null = a new, empty project)
  if(PJ.busy)return;PJ.busy=true;pjMsg(label);const M=pjm();
  try{const t=target?await idb.get('proj:'+target):{};if(!t)throw new Error('missing');const b=await pjLive();await idb.set('proj:'+M.cur,b);
    const c=pjCur();if(c)c.t=Date.now();let id=target;if(!id){id=pjId();M.list.push({id,name:pjName(nm||'PROJECT '+(M.list.length+1)),t:Date.now()})}
    await pjWrite(t);if(target)await idb.del('proj:'+target).catch(()=>{});M.cur=id;pjSave();location.reload()}
  catch(e){console.warn(e);pjMsg('COULD NOT SWITCH');PJ.busy=false}}
async function pjDup(){const M=pjm(),p=M.list[PJ.sel];if(!p||PJ.busy)return;PJ.busy=true;pjMsg('COPYING…');
  try{const b=p.id===M.cur?await pjLive():await idb.get('proj:'+p.id),id=pjId();await idb.set('proj:'+id,b);M.list.splice(PJ.sel+1,0,{id,name:pjName(p.name),t:Date.now()});pjSave();PJ.sel++;pjMsg('COPIED')}
  catch(e){console.warn(e);pjMsg('COULD NOT COPY')}PJ.busy=false}
async function pjDel(){const M=pjm(),p=M.list[PJ.sel];if(!p)return;if(p.id===M.cur){pjMsg('OPEN ANOTHER ONE FIRST');return}
  await idb.del('proj:'+p.id).catch(()=>{});M.list.splice(PJ.sel,1);pjSave();PJ.sel=Math.min(PJ.sel,M.list.length-1);pjMsg('DELETED')}
// .web1 files: 'WEB1FILE', a JSON header, then 16-bit audio for the tape tracks and samples; gzipped where the browser can
const F16=a=>{const o=new Int16Array(a.length);for(let i=0;i<a.length;i++){const v=a[i]<-1?-1:a[i]>1?1:a[i];o[i]=v<0?v*32768:v*32767}return o},
  F32=a=>{const o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]/(a[i]<0?32768:32767);return o};
async function pjPack(list,kind){const parts=[],head={app:'KESSA-ONE',format:1,kind,made:new Date().toISOString(),presets:S.up,projects:[]};let off=0;
  const add=a=>{const i=F16(a);parts.push(i);const r={off,len:i.length};off+=i.byteLength;return r};
  for(const{name,b}of list){const P={name,snap:b.snap,tape:null,smp:[],pad:[]};
    if(b.tape)P.tape={sr:b.tape.sr,ov:b.tape.ov.map(a=>Array.from(a,v=>Math.round(v*1000)/1000)),tr:b.tape.tr.map(a=>a?add(a):null)};
    for(const i in b.smp)P.smp.push(Object.assign({i:+i,sr:b.smp[i].sr},add(b.smp[i].data)));
    for(const k in b.pad)P.pad.push(Object.assign({k,sr:b.pad[k].sr,name:b.pad[k].name||'sample'},add(b.pad[k].data)));head.projects.push(P)}
  const hj=new TextEncoder().encode(JSON.stringify(head)),pre=new Uint8Array(12);pre.set(new TextEncoder().encode('WEB1FILE'));new DataView(pre.buffer).setUint32(8,hj.length,true);
  let blob=new Blob([pre,hj,...parts]);if(window.CompressionStream)blob=await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob();return blob}
async function pjUnpack(file){let buf=await file.arrayBuffer(),u=new Uint8Array(buf);
  if(u[0]===0x1f&&u[1]===0x8b){buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();u=new Uint8Array(buf)}
  if(new TextDecoder().decode(u.subarray(0,8))!=='WEB1FILE')throw new Error('not a KS-1 file');
  const hl=new DataView(buf).getUint32(8,true),head=JSON.parse(new TextDecoder().decode(u.subarray(12,12+hl))),base=12+hl,get=r=>F32(new Int16Array(buf.slice(base+r.off,base+r.off+r.len*2)));
  return{head,list:head.projects.map(P=>({name:P.name,b:{snap:P.snap,tape:P.tape?{sr:P.tape.sr,ov:P.tape.ov.map(a=>Float32Array.from(a)),tr:P.tape.tr.map(r=>r?get(r):null)}:null,
    smp:Object.fromEntries(P.smp.map(x=>[x.i,{sr:x.sr,data:get(x)}])),pad:Object.fromEntries(P.pad.map(x=>[x.k,{sr:x.sr,name:x.name,data:get(x)}]))}}))}}
async function pjSaveFile(ps,kind){if(PJ.busy)return;PJ.busy=true;pjMsg('SAVING FILE…');
  try{const M=pjm(),list=[];for(const p of ps){const b=p.id===M.cur?await pjLive():await idb.get('proj:'+p.id);if(b)list.push({name:p.name,b})}
    const blob=await pjPack(list,kind),fn=((kind==='backup'?'KS-1 backup '+new Date().toISOString().slice(0,10):'KS-1 '+ps[0].name).replace(/[^\w -]+/g,'').trim().replace(/\s+/g,'-'))+'.web1';
    download(blob,fn);
    pjMsg((usbOn()?'ON USB · ':'SAVED · ')+(blob.size<1e6?Math.round(blob.size/1e3)+' KB':(blob.size/1e6).toFixed(1)+' MB'));status('saved '+fn)}
  catch(e){console.warn(e);pjMsg('COULD NOT SAVE')}PJ.busy=false}
async function pjLoadFile(f){if(PJ.busy)return;PJ.busy=true;pjMsg('LOADING FILE…');
  try{const r=await pjUnpack(f),M=pjm();for(const{name,b}of r.list){const id=pjId();await idb.set('proj:'+id,b);M.list.push({id,name:pjName(name),t:Date.now()})}pjSave();
    // presets in the file join your library (by name, up to 16 per synth)
    const add=L=>{if(Array.isArray(L))L.forEach((l,i)=>(l||[]).forEach(u=>{const U=S.up[i];if(U&&u&&!U.some(x=>x.n===u.n)&&U.length<16)U.push(u)}))};add(r.head.presets);
    const n=r.list.length;pjMsg('LOADED '+n+(n>1?' PROJECTS':' PROJECT'));status('loaded '+n+' project'+(n>1?'s':'')+' from '+f.name+': open them with Shift + 7 in tape mode')}
  catch(e){console.warn(e);pjMsg('NOT A KS-1 FILE');status('could not read '+f.name)}PJ.busy=false}
function pjPage(){S.mode='tape';S.overlay='proj';const M=pjm();PJ.sel=Math.max(0,M.list.findIndex(p=>p.id===M.cur));PJ.act=0;PJ.arm=0;sysEst()}
/* tape length: the open project's tape becomes 1, 2, 4 or 6 minutes. KESSA-ONE saves the tape and opens the project again at the new length.
   Making it shorter cuts what is after the new end, so that takes two pushes */
async function tapeResize(min){if(!tape||PJ.busy)return;if(min===S.tlen){pjMsg('THE TAPE IS '+min+' MIN ALREADY');return}
  const end=min*600,lost=min<S.tlen&&ov.some(a=>a.subarray(end).some(v=>v>0));
  if(lost&&!armed('tlen')){PUSH2.k='tlen';PUSH2.at=performance.now();pjMsg('AUDIO AFTER '+min+':00 WILL BE CUT · PUSH AGAIN');return}PUSH2.k='';
  PJ.busy=true;pjMsg('TAPE → '+min+' MIN…');S.playing=false;S.rec=false;tapeSet();
  S.tlen=min;S.mk=S.mk.map(m=>m!=null&&m<min*60?m:null);S.cuts=S.cuts.map(c=>c.filter(x=>x<min*60));S.loop=false;
  try{await saveTapeNow();localStorage.setItem(LSK,snapshot())}catch(e){console.warn(e)}location.reload()}
function pjDo(){const M=pjm(),p=M.list[PJ.sel];switch(PJA[PJ.act]){
  case'OPEN':if(p.id===M.cur)pjMsg('ALREADY OPEN');else pjSwitch(p.id,'OPENING…');break;
  case'NEW':if(PJ.tpl){try{localStorage.setItem('web1.tpl',''+PJ.tpl)}catch(_){}pjSwitch(null,'MAKING A '+TPLN[PJ.tpl]+'…',TPLN[PJ.tpl])}else pjSwitch(null,'NEW PROJECT…');break;
  case'DUPLICATE':pjDup();break;
  case'RENAME':openName(p.name,n=>{p.name=pjName(n,p);pjSave()});break;
  case'DELETE':pjDel();break;
  case'SAVE FILE':pjSaveFile([p],'project');break;
  case'BACKUP ALL':pjSaveFile(M.list.slice(),'backup');break;
  case'DEMO SONG':demoProject();break;
  case'TAPE LENGTH':tapeResize(TLENS[PJ.tl<0?TLENS.indexOf(S.tlen):PJ.tl]);break;
  case'LOAD FILE':if(HW.ok){usbOpen('project');break}if(navigator.userActivation&&!navigator.userActivation.isActive)pjMsg('USE LOAD PROJECT BELOW');else $('#pfile').click()}}
function pjParams(){const M=pjm(),n=M.list.length,step=(k,d,f)=>{PJ[k]+=d*15;while(Math.abs(PJ[k])>=1){const s2=Math.sign(PJ[k]);PJ[k]-=s2;f(s2);PJ.arm=0}};return[
  {n:'PROJECT',val:()=>(PJ.sel+1)+'/'+n,turn(d){step('sa',d,k=>PJ.sel=clamp(PJ.sel+k,0,pjm().list.length-1))}},
  {n:'ACTION',val:()=>PJA[PJ.act],turn(d){step('aa',d,k=>PJ.act=clamp(PJ.act+k,0,PJA.length-1))}},
  {n:'DO IT',val:()=>PJ.busy?'…':armed('pjdel')?'PUSH AGAIN':PJ.arm<.02?'NO':'YES ▸',push(){if(PJ.busy)return;if(PJA[PJ.act]==='DELETE')twoStep('pjdel',pjDo);else pjDo()},turn(d){if(PJ.busy)return;PJ.arm=clamp(PJ.arm+d*1.6);if(PJ.arm>=1){PJ.arm=0;pjDo()}}},
  PJA[PJ.act]==='TAPE LENGTH'?{n:'LENGTH',val:()=>TLENS[PJ.tl<0?TLENS.indexOf(S.tlen):PJ.tl]+' MIN',turn(d){step('ta',d,k=>PJ.tl=clamp((PJ.tl<0?TLENS.indexOf(S.tlen):PJ.tl)+k,0,3))},step(k){PJ.tl=clamp((PJ.tl<0?TLENS.indexOf(S.tlen):PJ.tl)+k,0,3)}}:
  PJA[PJ.act]==='NEW'?{n:'START',val:()=>TPLN[PJ.tpl],turn(d){step('ta',d,k=>PJ.tpl=clamp(PJ.tpl+k,0,TPLN.length-1))},step(k){PJ.tpl=clamp(PJ.tpl+k,0,TPLN.length-1)}}:null]}

