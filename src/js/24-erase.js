/* ───────────── erase tape (Shift + TAPE): press all four T keys to wipe every track ───────────── */
const ER={k:[0,0,0,0],t0:0,done:0};
function eraseOpen(){S.mode='tape';S.overlay='erase';ER.k=[0,0,0,0];ER.t0=0;ER.done=0}
// T1–T4 have to be held down together: a box lights while its key is held and goes out when it is let go
function eraseKey(i){if(ER.t0)return;ER.k[i]=1;if(ER.k.every(x=>x)){ER.t0=performance.now();setTimeout(eraseTape,1800)}}
function eraseUp(i){if(!ER.t0)ER.k[i]=0}
function eraseTape(){S.mk=Array(6).fill(null);S.cuts=[[],[],[],[]];MK.pend=null;if(tape){for(let t=0;t<4;t++)tape.port.postMessage({t:'clear',track:t,nosnap:true});UNDO.t=-1;tape.port.postMessage({t:'seek',pos:0})}ov.forEach(o=>o.fill(0));S.loop=false;S.playing=false;S.rec=false;tapeDirty=true;tapeSet&&tapeSet();
  ER.done=performance.now();setTimeout(()=>{if(S.overlay==='erase')S.overlay=null;ER.t0=0;leds()},900);status('tape erased')}
async function wipeAll(){clearInterval(saveTimer);localStorage.removeItem(LSK);const PL=pjm().list;localStorage.removeItem(PJK);await Promise.all([...PL.map(p=>idb.del('proj:'+p.id)),idb.del('tape'),...slotSmp.map((_,i)=>idb.del('smp'+i)),...padSmp.flatMap((r,kt)=>r.map((_,p)=>idb.del(padK(kt,p))))]).catch(()=>{});location.reload()}

