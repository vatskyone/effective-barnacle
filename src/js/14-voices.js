/* play modes: POLY · MONO (one note, glides when you play legato) · LEGATO (one voice that keeps sounding and glides between held notes)
   · UNISON (three voices per note, detuned and spread). DRIFT adds a slow random pitch wander per voice; VELOCITY sets how much touch changes the level */
/* ── per-note knobs: step locks, the macro and an LFO aimed at a knob are added as each note starts ── */
const MACW=[[.5,.2,.8,.3],[0,.9,.4,.2],[.8,.5,.2,.3],[-.4,.7,.3,.2],[.2,0,.6,.8],[.9,.3,0,.5],[.6,.8,0,.3],[.5,.4,.7,.6],[.6,.4,.3,.8],[.8,.4,.5,0],[-.3,.8,.4,.2],[-.5,.5,.2,.6],
  [.8,-.3,.3,.6],[.6,.4,.7,.3],[.7,.4,.6,.3],[.5,.6,.4,.6],[.8,.3,.2,.5],[.8,.4,.3,.5],[.4,.8,0,.6],[.3,.8,.3,.2],[.5,-.3,.6,.7],[.8,.3,.4,.3],[.4,0,.5,.6],[.7,.3,-.5,.4],
  [.6,.4,.3,.5],[.7,.3,.4,.4],[.7,.3,0,.6],[0,-.5,.7,0],
  [.5,0,.4,.6],[.7,.4,.5,.3],[0,.5,.5,.4],[.5,.6,.4,.3],
  [0,.6,.3,.5],[.7,.4,.2,.5],[0,.8,.3,.4],[0,.6,.4,.3],[.4,.7,.5,.4],[0,.6,.5,.4],[.6,.3,.5,.3]];  // how far MACRO moves each engine's four knobs
const LFOS=[0,1].map(()=>({P:0,t0:0,f:2,v:Float32Array.from({length:32},()=>Math.random()*2-1)})),lfoDi=L=>{const d=idx(L[2],12);return d<9||lfoFxK().includes(d-9)?d:4},lfoDN=d=>{if(d>=9)return'FX '+FXP[cur().fxType][d-9];if(d<5||S.inst!=='synth')return LFD[d];const n=engOf().pn[d-5]||LFD[d];return LFD.includes(n)?n+' KNOB':n};
const lfoPh=(k,t)=>{const L=LFOS[k];return L.P+(t-L.t0)*L.f};
function lfoShape(sh,p,R){const ph=p-Math.floor(p);if(sh===0)return Math.sin(ph*6.2832);if(sh===1)return ph<.25?ph*4:ph<.75?2-ph*4:ph*4-4;if(sh===2)return ph<.5?1:-1;if(sh===3)return ph<.5?ph*2:ph*2-2;
  const j=Math.floor(p)&31;if(sh===4)return R[j];const a=R[j],b=R[(j+1)&31];return a+(b-a)*(1-Math.cos(ph*Math.PI))/2}
const lfoVal=(k,t)=>{const P=cur(),L=k?P.lfo2||LF2D:P.lfo;return lfoShape(idx(L[3],6),lfoPh(k,t),LFOS[k].v)};
function modEng(P,sl,t,lk){const o=P.eng.slice(),M=P.mac||MACD,W4=MACW[P.e]||[0,0,0,0],dm=M[0]*(2*M[1]-1);
  if(lk)for(const k in lk)o[k]=lk[k];
  for(let i=0;i<4;i++){let v=o[i]+dm*W4[i];if(sl===S.slot)[P.lfo,P.lfo2].forEach((L,k)=>{if(L&&L[1]>.003&&lfoDi(L)===5+i)v+=lfoVal(k,t)*L[1]*.5});o[i]=clamp(v)}
  return o}
// notes sounding on the synth (keys and sequencers): the follow bass plays under the lowest one
const HT=[];function htAdd(n,t0,t1=Infinity){HT.push({n,t0,t1});if(HT.length>256)HT.splice(0,HT.length-256)}
function htEnd(n,t){for(let i=HT.length-1;i>=0;i--){const h=HT[i];if(h.n===n&&h.t1===Infinity){h.t1=t;return}}}
function htRoot(t){let r=null;for(const h of HT)if(h.t0<=t+.012&&t<h.t1-.004&&(r===null||h.n<r))r=h.n;return r}
const PMN=['POLY','MONO','LEGATO','UNISON'],pmOf=P=>idx(P.pm[0],4),glideT=P=>P.pm[1]*P.pm[1]*.8,MONO={v:null,stack:[]};
function glideTo(v,note,t,gl){const c=(note-v.note)*100;v.e.det.forEach((p,i)=>{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.setTargetAtTime(v.d0[i]+c,t,gl/3)});v.cur=note}
function voiceOn(note,t,vel=1,lk=null){const P=synthP[S.slot],m=pmOf(P);
  if(m===3)return{note,sub:[-1,0,1].map(k=>voiceOn1(note,t,vel*.8,k*14,k*.7,S.slot,lk)),off:false};
  if(m===0)return voiceOn1(note,t,vel,0,0,S.slot,lk);
  const live=MONO.v&&!MONO.v.off&&voices.includes(MONO.v)?MONO.v:null,gl=glideT(P);
  if(m===2&&live&&!live.e.arp){glideTo(live,note,t,Math.max(.004,gl));MONO.stack.push(note);return{note,lg:live,off:false}}
  if(live)voiceOff1(live,t,.015);const v=voiceOn1(note,t,vel,0,0,S.slot,lk);MONO.v=v;v.cur=note;MONO.stack=[note];
  if(live&&gl>.002)v.e.det.forEach((p,i)=>{p.setValueAtTime(v.d0[i]+((live.cur??live.note)-note)*100,t);p.setTargetAtTime(v.d0[i],t,gl/3)});return v}
function voiceOff(v,t,rr){
  if(v.sub){if(v.off)return;v.off=true;v.sub.forEach(x=>voiceOff1(x,t,rr));return}
  if(v.lg){if(v.off)return;v.off=true;const L=v.lg;MONO.stack=MONO.stack.filter(n=>n!==v.note);if(L.off)return;
    if(MONO.stack.length&&!rr)glideTo(L,MONO.stack[MONO.stack.length-1],t,Math.max(.004,glideT(synthP[S.slot])));else voiceOff1(L,t,rr);return}
  if(v===MONO.v&&!v.off){MONO.stack=MONO.stack.filter(n=>n!==v.note);if(MONO.stack.length&&!rr&&pmOf(synthP[S.slot])===2){glideTo(v,MONO.stack[MONO.stack.length-1],t,Math.max(.004,glideT(synthP[S.slot])));return}}
  voiceOff1(v,t,rr)}
function voiceOn1(note,t,vel=1,dc=0,pan=0,sl=S.slot,lk=null){
  const P=synthP[sl],E=engOfSl(sl),f=440*2**((note-69)/12);BSL=sl;ANAK=anaK(P,E);const e=E.build(f,E===SMP?P.smp:modEng(P,sl,t,lk),t),vg=gn(0),[a,d,s,r]=envVals(P.env),vs=P.pm?P.pm[3]:.8,pk=.26*((1-vs)+vs*vel);
  if(sl===S.slot)lastOn={t,f,pf:lastOn.f};e.out.connect(vg);const ins=e.ins||E.ins,dst=ins?insOf(N.synthIn,ins):N.synthIn,ens=e.ens||E.ens;if(pan){const pn=spn(pan);vg.connect(pn);pn.connect(dst)}else vg.connect(dst);if(ens){const sg=gn(ens);vg.connect(sg);sg.connect(ensOf(N.synthIn,e.ek||E.ek||'e'))}anaOn(e,t);
  const dr=P.pm?P.pm[2]:0;if(dc||dr>.01){const off=dc+(Math.random()*2-1)*dr*9;e.det.forEach(p=>p.value+=off);if(dr>.01&&!e.arp){const w=osc('sine',.07+Math.random()*.3,t),wg=gn(dr*8);w.connect(wg);e.det.forEach(p=>wg.connect(p));e.srcs.push(w)}}
  vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(pk,t+a);vg.gain.setTargetAtTime(pk*s,t+a,d/3);
  e.det.forEach(p=>N.pitchMod.connect(p));
  const v={note,e,vg,r,off:false,t0:t,d0:e.det.map(p=>p.value)};voices.push(v);
  e.srcs[0].onended=()=>{if(e.kill)e.kill();vg.disconnect();e.det.forEach(p=>{try{N.pitchMod.disconnect(p)}catch(_){}});const i=voices.indexOf(v);if(i>=0)voices.splice(i,1)};
  // steal the oldest sounding voice past 10; past 24 total, cut the oldest release tail
  const act=voices.filter(x=>!x.off);if(act.length>vmax())voiceOff(act[0],AC.currentTime,.03);
  if(voices.length>24){const o=voices.find(x=>x.off),n=AC.currentTime;if(o){o.vg.gain.cancelScheduledValues(n);o.vg.gain.setTargetAtTime(0,n,.01);o.e.srcs.forEach(s=>{try{s.stop(n+.06)}catch(_){}})}}
  return v}
function voiceOff1(v,t,rr){
  if(v.off)return;v.off=true;v.offAt=t;if(v.e.oneShot&&!rr)return;const r=rr||v.r,g=v.vg.gain;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else g.cancelScheduledValues(t);
  g.setTargetAtTime(0,t,r/5);const end=t+r*1.6+.05;if(v.e.off)v.e.off(t,r);
  v.e.srcs.forEach(s=>{try{s.stop(end)}catch(_){}})}

