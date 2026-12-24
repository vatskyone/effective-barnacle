/* ───────────── undo everywhere: Shift + STOP steps back through every change (sounds, patterns, mixer, FX, tempo… and the tape),
   STOP + PLAY steps forward again. A knob turn or an edit is one step; changes closer than 0.8 s count as one ───────────── */
const UKEYS=SKEYS.filter(k=>!['inst','slot','kit','oct','sys','up','midi','rkSel','mxB','tlen'].includes(k));
const usnap=()=>JSON.stringify({S:Object.fromEntries(UKEYS.map(k=>[k,S[k]])),synthP,drumP,seq:{type:seq.type,steps:seq.steps,pat:seq.pat,ch:seq.ch,ps:seq.ps},dm:{pads:DM.pads,pats:DM.pats,sq:DM.sq,sq2:DM.sq2,gz:DM.gz},pp:padP});
const UH={u:[],r:[],cur:null,t:0,lab:'',labAt:0};
const uLab=l=>{if(l!==UH.lab){uTick();UH.t=0}UH.lab=l;UH.labAt=performance.now()};  // touching another knob starts a new step
function uTick(){const s=usnap(),now=performance.now();if(UH.cur===null){UH.cur=s;return}if(s===UH.cur)return;
  if(now-UH.t>800){UH.u.push({k:'set',s:UH.cur,lab:now-UH.labAt<2500?UH.lab:''});if(UH.u.length>64)UH.u.shift();UH.r.length=0}UH.cur=s;UH.t=now}
setInterval(uTick,250);
function uTape(){UH.u=UH.u.filter(e=>e.k!=='tape');UH.r=UH.r.filter(e=>e.k!=='tape');UH.u.push({k:'tape'});UH.r.length=0}  // the tape keeps one step
function uRestore(js){const d=JSON.parse(js);for(const k in d.S)S[k]=d.S[k];d.synthP.forEach((p,i)=>Object.assign(synthP[i],p));d.drumP.forEach((p,i)=>Object.assign(drumP[i],p));
  Object.assign(seq,d.seq);d.dm.pads.forEach((p,i)=>DM.pads[i]&&Object.assign(DM.pads[i],p));d.dm.pats.forEach((p,i)=>DM.pats[i]&&Object.assign(DM.pats[i],p));DM.sq=d.dm.sq;DM.sq2=d.dm.sq2;DM.gz=d.dm.gz;
  for(const k in padP)delete padP[k];Object.assign(padP,d.pp);if(AC){applyPatch();applyMix();applyRack();applyMacro();tapeSet()}UH.cur=usnap();UH.t=0;leds()}
function undoAny(){if(S.rec&&S.playing){status('stop recording first');return}uTick();UH.t=0;const e=UH.u.pop();if(!e){toast('NOTHING TO UNDO');return}
  if(e.k==='tape'){UH.r.push(e);tapeUndo();toast('UNDO · TAPE');return}UH.r.push({k:'set',s:UH.cur,lab:e.lab});uRestore(e.s);toast('UNDO'+(e.lab?' · '+e.lab:''))}
function redoAny(){if(S.rec&&S.playing){status('stop recording first');return}uTick();const e=UH.r.pop();if(!e){toast('NOTHING TO REDO');return}
  if(e.k==='tape'){UH.u.push(e);tapeUndo();toast('REDO · TAPE');return}UH.u.push({k:'set',s:UH.cur,lab:e.lab});uRestore(e.s);toast('REDO'+(e.lab?' · '+e.lab:''))}
/* knob reset: a push goes back to the preset's value (or the factory value) */
function presetBase(sl){const P=synthP[sl],e=slE(sl),d=ENGDEF[e],k=S.pre[sl],B={eng:[...d.eng],env:[...d.env],fx:JSON.parse(JSON.stringify(d.fx)),lfo:[...d.lfo],lfo2:[...LF2D],mac:[...MACD],pm:[0,.25,0,.8]};if(e===CUS&&!P.rnd)B.ue=uePre(k);
  if(k&&!P.rnd){if(k>PRESETS[e].length){const u=S.up[e]&&S.up[e][k-1-PRESETS[e].length];if(u){B.eng=[...u.eng];B.env=[...u.env];B.fx=JSON.parse(JSON.stringify(u.fx));B.lfo=[...u.lfo];if(u.lfo2)B.lfo2=[...u.lfo2];if(u.mac)B.mac=[...u.mac]}}
    else{const[,eng,env,fx]=PRESETS[e][k-1];B.eng=[...eng];if(env)B.env=[...env];if(fx)B.fx=fxDef(fx[0],fx[1])}}return B}
function kdefault(p){const a=p.arr,i=p.i,f=(c,d,depth)=>{if(c===a)return d&&typeof d[i]==='number'?d[i]:null;if(!c||typeof c!=='object'||!d||typeof d!=='object'||depth>3)return undefined;
    for(const k in c){if(k==='up'||k==='scn')continue;const v=c[k];if(v&&typeof v==='object'){const r=f(v,d[k],depth+1);if(r!==undefined)return r}}return undefined};
  for(let sl=0;sl<synthP.length;sl++){const r=f(synthP[sl],presetBase(sl),0);if(r!==undefined)return r}
  let r=f(drumP,DEF.D,0);if(r!==undefined)return r;r=f(DM.pads,DEF.DM.pads,0);if(r!==undefined)return r;r=f(S,DEF.S,0);return r===undefined?null:r}
const TOAST={s:'',at:0},toast=m=>{TOAST.s=m;TOAST.at=performance.now()};
function drawToast(){}
const saveTimer=setInterval(()=>{const s=snapshot();if(s!==lastSnap){lastSnap=s;try{localStorage.setItem(LSK,s)}catch(_){}}
  if(tapeDirty&&tape&&!(S.rec&&S.playing)){tapeDirty=false;saveTape()}},1500);
const idb=(()=>{let dbp;const open=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('web1',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
  const tx=(mode,fn)=>open().then(db=>new Promise((res,rej)=>{const t=db.transaction('kv',mode),rq=fn(t.objectStore('kv'));t.oncomplete=()=>res(rq.result);t.onerror=()=>rej(t.error)}));
  return{get:k=>tx('readonly',s=>s.get(k)),set:(k,v)=>tx('readwrite',s=>s.put(v,k)),del:k=>tx('readwrite',s=>s.delete(k))}})();
const dumpQ=[];const dumpTape=()=>new Promise(r=>{dumpQ.push(r);tape.port.postMessage({t:'dump'})});
async function saveTapeNow(){const d=await dumpTape(),tr=d.dump.map(a=>{let e=a.length-1;while(e>=0&&a[e]===0)e--;return e<0?null:a.slice(0,e+1)});await idb.set('tape',{sr:d.sr,tr,ov:ov.map(a=>a.slice())})}
async function saveTape(){const d=await dumpTape(),tr=d.dump.map(a=>{let e=a.length-1;while(e>=0&&a[e]===0)e--;return e<0?null:a.slice(0,e+1)});
  if(PJ.busy)return; // a project switch is writing the tape
  try{await idb.set('tape',{sr:d.sr,tr,ov:ov.map(a=>a.slice())})}catch(e){console.warn('tape save failed',e)}}
const IDLE=OS1?'':'press / for help';if(OS1)$('#hint').textContent='';
function status(m){const h=$('#hint');h.textContent=m;clearTimeout(status.t);status.t=setTimeout(()=>h.textContent=IDLE,4000)}

