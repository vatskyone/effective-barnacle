/* ── drums ── */
let ohOut=null,dmOH=null,dustCurve;const choke=(o,t)=>{try{o.gain.cancelScheduledValues(t);o.gain.setTargetAtTime(0,t,.006)}catch(_){}};
const KMODEL=['CLASSIC','ANALOG','PUNCH','DUSTY','RHYTHM BOX','EARLY DIGITAL'],KMN=KMODEL.length,kmOf=P=>P&&P.km?idx(P.km[0],KMN):0;
/* vintage drums (SYSTEM › SOUND › DRUM CHARACTER, VINTAGE by default; CLEAN plays the plain sounds as before):
   - every hit is a little different (pitch, decay, level), and loud hits drive a soft curve harder, like the accent of the old machines
   - kicks, toms, snare and rim tones ring from a struck resonant filter (as in the analog circuits) instead of a plain sine sweep
   - the drum bus saturates softly and its top is a little rounder
   - DUSTY plays through an early sampler (12 bits at 16 kHz); EARLY DIGITAL is an 8-bit companded sample machine; RHYTHM BOX a 70s preset box */
const drV=()=>!S.sys.drc,rv=a=>1+(Math.random()*2-1)*a;let DRC,DRA;
// a struck resonator: a short pulse into a band-pass that rings at f (sweeping from f0 to f1 over sw s) and dies away over dec s
const PINGB=new WeakMap();
function ping(t,f0,f1,sw,dec,peak,dst){let b=PINGB.get(AC);if(!b){b=AC.createBuffer(1,64,AC.sampleRate);const d=b.getChannelData(0);for(let i=0;i<8;i++)d[i]=1;PINGB.set(AC,b)}
  const sr=AC.sampleRate,tau=dec/6.9,Q=Math.max(.6,Math.PI*f1*tau),s=AC.createBufferSource(),bp=AC.createBiquadFilter(),g=gn(peak*sr*Q/(16*Math.PI*f0));
  s.buffer=b;bp.type='bandpass';bp.Q.value=Q;bp.frequency.value=f0;bp.frequency.setValueAtTime(f0,t);if(f0!==f1)bp.frequency.exponentialRampToValueAtTime(f1,t+sw);s.connect(bp);bp.connect(g);g.connect(dst);s.start(t)}
// where a hit goes: the drum bus, or through its model's period stage (shared per bus)
const MUX=new WeakMap(),muC=(e)=>Float32Array.from({length:4096},(_,i)=>{const x=i/2047.5-1,a=Math.abs(x);return Math.sign(x)*(e?(Math.pow(256,a)-1)/255:Math.log(1+255*a)/Math.log(256))});
function drBus(md){const B=N.drumBus;if(md===4)return insOf(B,'rbox');if(md===3&&drV())return insOf(B,'dusty');if(md!==5)return B;
  let c=MUX.get(B);if(!c){const lp=flt('lowpass',11000,.7),x=AC.createWaveShaper();x.curve=muC(1);x.connect(lp);lp.connect(B);let q;
    try{q=new AudioWorkletNode(AC,'lofi',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});q.parameters.get('hold').value=2;q.parameters.get('bits').value=8}catch(_){q=AC.createWaveShaper();q.curve=bitCurve(8)}
    c=AC.createWaveShaper();c.curve=muC(0);c.connect(q);q.connect(x);MUX.set(B,c)}return c}
const DN=['KICK','RIM','SNARE','CLAP','TOM1','TOM2','HAT','TOM3','OPEN','BELL','CYM','SHAKE'],DG=[0,1,1,1,3,3,2,3,2,3,2,2];
function drumHit(k,t,vel=1,dur){const ps=padSmp[S.kit][k];if(ps){playPad(ps,k,t,vel,dur);return}
  const kit=drumP[S.kit],[tu,de,to]=kit.eng,ty=k%12,hi=k>=12,md=kmOf(kit),V=drV(),vr=V&&md!==5;let pm=2**((tu-.5)*2)*(hi?1.5:1),dm=(.3+de*1.7)*(hi?.6:1);const br=.4+to*1.6;
  if(vr){pm*=2**((Math.random()*2-1)*.012);dm*=rv(.07)}
  const out=gn(kit.env[DG[ty]]*1.1*(.25+.75*vel)*(vr?rv(.06):1)),bus=drBus(md);
  if(vr){const pre=.45+.45*vel,a=gn(pre),sh=AC.createWaveShaper(),b=gn(1/pre);sh.curve=DRA||(DRA=fxT(1.2));out.connect(a);a.connect(sh);sh.connect(b);b.connect(bus)}else out.connect(bus);
  setTimeout(()=>out.disconnect(),4000+(t-AC.currentTime)*1000);
  const part=(src,peak,dec,att=.001,f,tt=t)=>{const g=gn(0);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(peak,tt+att);g.gain.exponentialRampToValueAtTime(.0001,tt+att+dec);
    if(f){src.connect(f);f.connect(g)}else src.connect(g);g.connect(out);src.stop(tt+att+dec+.05)};
  const sw=(type,f0,f1,s)=>{const o=osc(type,f0,t);o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+s);return o};
  if(kit.km&&kit.km[1]>.5){if(ty===6){if(ohOut)choke(ohOut,t);ohOut=null}else if(ty===8)ohOut=out}
  if(ty===0&&N.kickKey)out.connect(N.kickKey);
  if(md)drumModel(md,ty,t,out,pm,dm,br);else if(V)drumVin(ty,t,out,pm,dm,br);else switch(ty){
    case 0:part(sw('sine',170*pm,46*pm,.09),1,.45*dm);part(nz(t),.25,.012,.001,flt('highpass',1800*br));break;
    case 1:part(sw('square',820*pm,780*pm,.02),.45,.035,.001,flt('bandpass',1800*br,3));break;
    case 2:part(sw('triangle',250*pm,170*pm,.05),.6,.12*dm);part(nz(t),.7,.2*dm,.001,flt('highpass',1400*br));break;
    case 3:[0,.011,.023].forEach((o,j)=>part(nz(t+o),.7,j<2?.02:.22*dm,.001,flt('bandpass',1300*br,1.3),t+o));break;
    case 4:case 5:case 7:{const f=[90,135,0,200][ty-4]*pm;part(sw('sine',f*1.7,f,.08),.8,.35*dm);break}
    case 6:part(nz(t),.5,.045*dm,.001,flt('highpass',7500*br));break;
    case 8:part(nz(t),.45,.35*dm,.001,flt('highpass',7000*br));break;
    case 9:{const f=flt('bandpass',900*br*pm,2);part(osc('square',545*pm,t),.3,.3*dm,.001,f);part(osc('square',815*pm,t),.3,.3*dm,.001,flt('bandpass',900*br*pm,2));break}
    case 10:part(nz(t),.4,1.2*dm,.002,flt('highpass',5200*br));break;
    case 11:part(nz(t),.45,.09*dm,.03,flt('bandpass',6500*br,2));break}
  setTimeout(()=>S.flash[k]=performance.now(),Math.max(0,(t-AC.currentTime)*1000))}

/* kit models: ANALOG (classic analog drum machine: boomy kick, six-oscillator metallic hats, cowbell), PUNCH (tight kick with a click,
   bright snare, ride) and DUSTY (the analog sounds through a crusher, a dull filter and a little hiss). The kit's TUNE, DECAY, TONE still apply. */
// the CLASSIC sounds, vintage: ringing resonators for the kick, toms, snare and rim, a cowbell that drops fast then rings, the hats and shaker as before
function drumVin(ty,t,out,pm,dm,br){
  const P=(src,peak,dec,att=.001,f,tt=t)=>{const g=gn(0);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(peak,tt+att);g.gain.exponentialRampToValueAtTime(.0001,tt+att+dec);
    if(f){src.connect(f);f.connect(g)}else src.connect(g);g.connect(out);src.stop(tt+att+dec+.05)};
  switch(ty){
    case 0:ping(t,170*pm,48*pm,.06,.5*dm,1.05,out);P(nz(t),.22,.01,.001,flt('highpass',1800*br));break;
    case 1:ping(t,1750*pm,1750*pm,0,.035,.16,out);ping(t,490*pm,490*pm,0,.03,.1,out);break;
    case 2:ping(t,200*pm,182*pm,.03,.16*dm,.56,out);ping(t,335*pm,330*pm,.03,.1*dm,.31,out);P(nz(t),.7,.2*dm,.001,flt('highpass',1500*br));break;
    case 3:[0,.011,.023].forEach((o,j)=>{const tt=t+o+(Math.random()-.5)*.002;P(nz(tt),.7,j<2?.02:.24*dm,.001,flt('bandpass',1250*br,1.3),tt)});break;
    case 4:case 5:case 7:{const f=[90,135,0,200][ty-4]*pm;ping(t,f*1.6,f,.07,.42*dm,.73,out);break}
    case 6:P(nz(t),.5,.045*dm,.001,flt('highpass',7500*br));break;
    case 8:P(nz(t),.45,.35*dm,.001,flt('highpass',7000*br));break;
    case 9:{const d=rv(.004);[545,815].forEach(f=>{const o=osc('square',f*pm*d,t),bp=flt('bandpass',900*br*pm,2),g1=gn(0),g2=gn(0);o.connect(bp);bp.connect(g1);bp.connect(g2);
        g1.gain.setValueAtTime(0,t);g1.gain.linearRampToValueAtTime(.35,t+.001);g1.gain.exponentialRampToValueAtTime(.0001,t+.04);g2.gain.setValueAtTime(0,t);g2.gain.linearRampToValueAtTime(.2,t+.001);g2.gain.exponentialRampToValueAtTime(.0001,t+.34*dm);
        g1.connect(out);g2.connect(out);o.stop(t+.4*dm+.05)});break}
    case 10:P(nz(t),.4,1.2*dm,.002,flt('highpass',5200*br));break;
    case 11:P(nz(t),.45,.09*dm,.03,flt('bandpass',6500*br,2));break}}
// RHYTHM BOX: a 70s preset rhythm unit: soft ringing tones (kick, congas, claves, cowbell), short noise for the snare, hats, maracas
function drumBox(ty,t,out,pm,dm,br){
  const P=(src,peak,dec,att=.001,f)=>{const g=gn(0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+att+dec);
    if(f){src.connect(f);f.connect(g)}else src.connect(g);g.connect(out);src.stop(t+att+dec+.05)};
  switch(ty){
    case 0:ping(t,72*pm,62*pm,.02,.32*dm,.95,out);break;
    case 1:ping(t,2500*pm,2500*pm,0,.05,.55,out);break;
    case 2:ping(t,240*pm,240*pm,0,.06*dm,.7,out);P(nz(t),1,.12*dm,.001,flt('bandpass',2600*br,.8));break;
    case 3:[0,.016].forEach(o=>{const g=gn(1);g.connect(out);const s=nz(t+o),bp=flt('bandpass',1500*br,1.2),e=gn(0);s.connect(bp);bp.connect(e);e.connect(g);e.gain.setValueAtTime(0,t+o);e.gain.linearRampToValueAtTime(.72,t+o+.001);e.gain.exponentialRampToValueAtTime(.0001,t+o+.07*dm);s.stop(t+o+.1*dm)});break;
    case 4:case 5:case 7:{const f=[185,250,0,330][ty-4]*pm;ping(t,f*1.05,f,.02,.3*dm,.9,out);break}
    case 6:P(nz(t),1.1,.04*dm,.001,flt('bandpass',8500*br,1.2));break;
    case 8:P(nz(t),.8,.22*dm,.001,flt('bandpass',8000*br,1.1));break;
    case 9:ping(t,800*pm,800*pm,0,.18*dm,.4,out);ping(t,1210*pm,1210*pm,0,.14*dm,.3,out);break;
    case 10:P(nz(t),.5,.8*dm,.003,flt('highpass',4000*br));break;
    case 11:P(nz(t),.5,.06*dm,.008,flt('bandpass',7000*br,2));break}}
function drumModel(md,ty,t,out,pm,dm,br){if(md===4)return drumBox(ty,t,out,pm,dm,br);let dst=out;const an=md!==2&&md!==5,V=drV()&&md!==5;
  if(md===3&&V){const lp=flt('lowpass',Math.min(9000,1900*br),.6),hp=flt('highpass',50,.7),pre=gn(.85);pre.connect(lp);lp.connect(hp);hp.connect(out);dst=pre;
    const hs=nz(t),hf=flt('bandpass',4000,.6),hg=gn(0);hg.gain.setValueAtTime(.05,t);hg.gain.exponentialRampToValueAtTime(.0001,t+.3);hs.connect(hf);hf.connect(hg);hg.connect(out);hs.stop(t+.35)}
  else if(md===3){const cr=AC.createWaveShaper();cr.curve=dustCurve||(dustCurve=(()=>{const c=new Float32Array(1024),st=10;for(let i=0;i<1024;i++)c[i]=Math.round((i/511.5-1)*st)/st;return c})());
    const lp=flt('lowpass',Math.min(9000,1900*br),.6),hp=flt('highpass',50,.7),pre=gn(.85);pre.connect(cr);cr.connect(lp);lp.connect(hp);hp.connect(out);dst=pre;
    const hs=nz(t),hf=flt('bandpass',4000,.6),hg=gn(0);hg.gain.setValueAtTime(.05,t);hg.gain.exponentialRampToValueAtTime(.0001,t+.3);hs.connect(hf);hf.connect(hg);hg.connect(out);hs.stop(t+.35)}
  const P=(src,peak,dec,att=.001,f,tt=t)=>{const g=gn(0);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(peak,tt+att);g.gain.exponentialRampToValueAtTime(.0001,tt+att+dec);
      if(f){src.connect(f);f.connect(g)}else src.connect(g);g.connect(dst);src.stop(tt+att+dec+.05)},
    SW=(type,f0,f1,s2)=>{const o=osc(type,f0,t);o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+s2);return o},
    MET=(dec,bpF,hpF,lvl)=>{const dk=md===3?.5:1,m=gn(1.5),g=gn(0),bp=flt('bandpass',Math.min(16000,bpF*br*dk),.9),hp=flt('highpass',hpF*dk,.7);  // DUSTY keeps its hats lower, under its dull filter
      [205.3,304.4,369.6,522.7,540,800].forEach(f=>{const o=osc('square',f*pm*(an?1:1.25),t);o.connect(m);o.stop(t+dec+.1)});
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(lvl,t+.001);g.gain.exponentialRampToValueAtTime(.0001,t+dec);m.connect(bp);bp.connect(hp);hp.connect(g);g.connect(dst)};
  switch(ty){
    case 0:if(an&&V){ping(t,130*pm,47*pm,.045,.6*dm,.98,dst);P(nz(t),.1,.005,.0005,flt('lowpass',2500))}else if(an){P(SW('sine',130*pm,47*pm,.045),1.15,.55*dm);P(nz(t),.1,.005,.0005,flt('lowpass',2500))}else{P(SW('sine',380*pm,52*pm,.05),1.1,.28*dm+.05);P(nz(t),.4,.009,.0005,flt('lowpass',4500*br))}break;
    case 1:if(an&&V){ping(t,1700*pm,1700*pm,0,.025,.29,dst);ping(t,480*pm,480*pm,0,.03,.2,dst)}else if(an){P(osc('square',1700*pm,t),.35,.012,.0005,flt('bandpass',1700*pm,4));P(osc('sine',480*pm,t),.3,.02)}else{P(osc('square',2100*pm,t),.4,.01,.0005,flt('bandpass',2100*pm,5));P(nz(t),.25,.008,.0005,flt('highpass',4000))}break;
    case 2:if(an&&V){ping(t,190*pm,180*pm,.05,.13*dm,.52,dst);ping(t,330*pm,330*pm,0,.08*dm,.28,dst);P(nz(t),.56,.16*dm,.001,flt('highpass',1700*br))}
      else if(an){P(SW('sine',190*pm,180*pm,.05),.55,.11*dm);P(osc('sine',330*pm,t),.3,.07*dm);P(nz(t),.55,.15*dm,.001,flt('highpass',1700*br))}
      else{P(SW('triangle',240*pm,185*pm,.04),.65,.12*dm);P(nz(t),.8,.22*dm,.001,flt('bandpass',5000*br,.8))}break;
    case 3:[0,.009,.019,.03].forEach((o,j)=>P(nz(t+o),.75,j<3?.012:(an?.25:.32)*dm,.0005,flt('bandpass',(an?1100:1250)*br,1.4),t+o));break;
    case 4:case 5:case 7:{const f=[95,130,0,175][ty-4]*pm;if(an&&V){ping(t,f*1.4,f,.09,.45*dm,.77,dst);break}P(SW('sine',f*(an?1.4:1.9),f,an?.09:.05),.85,(an?.4:.3)*dm);if(!an)P(nz(t),.15,.01,.001,flt('lowpass',3000));break}
    case 6:MET(.045*dm+.01,an?10000:11000,an?7000:8000,an?.55:.4);if(!an)P(nz(t),.35,.05*dm,.001,flt('highpass',9000*br));break;
    case 8:MET((an?.32:.4)*dm,an?10000:11000,an?7000:8000,an?.5:.35);if(!an)P(nz(t),.3,.4*dm,.001,flt('highpass',9000*br));break;
    case 9:if(an)[540,800].forEach(f=>P(osc('square',f*pm,t),.22,.35*dm,.001,flt('bandpass',870*pm,2.2)));else MET(.9*dm,5500,3500,.32);break;
    case 10:MET((an?1.1:1.4)*dm,8500,5500,.35);P(nz(t),an?.12:.2,(an?1.1:1.4)*dm,.002,flt('highpass',6500*br));break;
    case 11:P(nz(t),.45,.045*dm,.012,flt('bandpass',(an?7500:9000)*br,2));break}}
/* PATTERN accent and slide. ACCENT: louder, and the engine's brightness knob (CUTOFF, TONE…) opens up for that step.
   SLIDE: the notes of the step before are held and glide into this step's notes, without playing again */
function accLk(lk){const E=engOf();if(E===SMP||S.inst!=='synth')return lk;const ci=E.pn.findIndex(n=>['CUTOFF','TONE','BRIGHT','BITE','HARDNESS','COLOR','FREQ'].includes(n));if(ci<0)return lk;
  const o=Object.assign({},lk||{});o[ci]=clamp((o[ci]??synthP[S.slot].eng[ci])+.22);return o}
const vGlide=(v,n,t,g)=>{if(v.sub)v.sub.forEach(x=>x.e&&glideTo(x,n,t,g));else if(v.lg)glideTo(v.lg,n,t,g);else if(v.e&&v.e.det)glideTo(v,n,t,g)};
function patSlideEnd(t){const H=seq.slH;if(!H)return;seq.slH=null;H.forEach(v=>voiceOff(v,t))}
function patPlay(i,tt,d,L,hv=1){const ps=seq.ps,ns=seq.pat[i],acc=!!(ps.a&&ps.a[i]),j=(i+1)%L,syn=S.inst==='synth',
    nx=syn&&!!(ps.sl&&ps.sl[j])&&seq.pat[j].length>0,vel=ps.v[i]*(acc?1.35:1)*hv,lk=acc?accLk(ps.lk[i]):ps.lk[i],rt=1+idx(ps.r[i],4);
  if(syn&&ps.sl&&ps.sl[i]&&seq.slH){const H=seq.slH,g=d*.3;seq.slH=null;const vs=ns.map((n,k)=>{const v=H[k];if(v){vGlide(v,n,tt,g);return v}return voiceOn(n,tt,vel,lk)});H.slice(ns.length).forEach(v=>voiceOff(v,tt));
    if(nx)seq.slH=vs;else vs.forEach(v=>voiceOff(v,tt+d*.6));return}
  patSlideEnd(tt);
  if(nx&&rt===1){seq.slH=ns.map(n=>voiceOn(n,tt,vel,lk));return}  // held into the next step, which slides
  for(let q=0;q<rt;q++)ns.forEach(n=>trig(n,tt+q*d/rt,d*.6/rt,vel*(q?.8:1),lk))}
function trig(note,t,dur,vel=.9,lk=null){if(S.midi[2]>=1){if(S.inst==='drum')midiDrum(mod24(note-base()),Math.min(1,vel),t);else midiNote(note,Math.min(1,vel),t,dur)}if(S.inst==='drum')drumHit(mod24(note-base()),t,vel,dur);else{htAdd(note,t,t+dur);const v=voiceOn(note,t,vel,lk);voiceOff(v,t+dur)}}
function click(t,acc){const o=osc('square',acc?1760:1100,t),g=gn(0);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.04);o.connect(g);g.connect(N.click);o.stop(t+.06);return o}

