/* ── SECTIONS (Shift + 3 in tape mode): up to 6 song markers. In it, 1–6 set a marker at the tape head, or jump to it
   on the next bar line while the tape plays (at once when stopped); with LOOP on, the loop moves to that section ── */
const MKN=['INTRO','VERSE','CHORUS','BRIDGE','BREAK','OUTRO','BUILD','DROP','HOOK','SOLO','A','B','C','D'],MK={sel:0,pend:null,go:0,pg:0};
const mkName=i=>MKN[S.mkn[i]|0],mkSorted=()=>S.mk.map((t,i)=>[t,i]).filter(x=>x[0]!=null).sort((a,b)=>a[0]-b[0]);
function mkEnd(i){const t=S.mk[i],nx=mkSorted().find(x=>x[0]>t+1e-6);return nx?nx[0]:null}
function mkKey(i){if(!AC||!tape)return;const sr=AC.sampleRate,t=S.mk[i],bs=barS()/sr;MK.sel=i;
  if(t==null){const at=Math.max(0,Math.round(S.tpos/sr/bs)*bs);if(S.mk.some(x=>x!=null&&Math.abs(x-at)<1e-3)){status('there is already a marker on bar '+(Math.round(at/bs)+1));return}
    S.mk[i]=at;status(mkName(i)+' (marker '+(i+1)+') set on bar '+(Math.round(at/bs)+1));return}
  if(S.rec){status('stop recording to jump between sections');return}
  const to=Math.round(t*sr);
  if(S.loop){const e=mkEnd(i);S.li=to;S.lo=e!=null?Math.round(e*sr):Math.min(to+Math.round(loopBars()*barS()),TAPE_SECS*sr-1);tapeSet()}
  if(S.playing&&!S.rev){const b=barS(),nb=Math.ceil((S.tpos+sr*.03)/b)*b;tape.port.postMessage({t:'jump',at:nb,to});MK.pend={i,at:nb};status((S.loop?'looping ':'to ')+mkName(i)+' from the next bar')}
  else{tape.port.postMessage({t:'seek',pos:to});MK.pend=null;status(mkName(i))}}
function mkMove(k){const i=MK.sel;if(S.mk[i]==null)return;const bs=barS()/AC.sampleRate;S.mk[i]=clamp(S.mk[i]+k*bs,0,TAPE_SECS-bs)}
