/* drum pad samples: padSmp[kit][pad], pad 0–23 = the 24 keys; saved in IndexedDB as pad<kit>_<pad> */
const PADDEF=[0,1,.5,0,0,0,0,.5],padPar=(kt,p)=>{const q=padP[kt+'_'+p]||(padP[kt+'_'+p]=[...PADDEF]);while(q.length<8)q.push(PADDEF[q.length]);return q},padSmp=Array.from({length:8},()=>Array(24).fill(null)),padK=(kt,p)=>'pad'+kt+'_'+p,padNm=p=>DN[p%12]+(p>=12?' (HIGH)':'');
const SMODE=['ONE SHOT','GATE','LOOP'],tuneF=v=>{const s=Math.round((v-.5)*24);return(s>=0?'+':'')+s},fadeS=v=>v*v*2,fadeF=v=>{const x=fadeS(v);return x<.003?'OFF':x<1?Math.round(x*1000)+'ms':x.toFixed(1)+'s'};
// period gear (INS above): the digital engines through the converter of their day, the keys and acoustic engines through the amp, tape
// or speaker they were heard through. TABLE and PRISM also send to the chorus that was on so many digital pads
[[1,'fm'],[34,'kink'],[32,'table'],[26,'prism'],[22,'chip'],[27,'byte'],[20,'grain'],[4,'rot'],[17,'tine'],[23,'felt'],[19,'soft'],[16,'soft'],[24,'soft'],
 [25,'soft'],[31,'soft'],[28,'soft'],[29,'soft'],[37,'mic'],[36,'cab'],[21,'replay'],[30,'voc']].forEach(([e,k])=>ENG[e].ins=k);
[[32,.45],[26,.4]].forEach(([e,c])=>{ENG[e].ens=c;ENG[e].ek='c'});
// the engine creator's engine (CUSTOM): it reads the slot's design, with the slot's four knobs in place of the settings they hold
const PWW=new WeakMap();function pulseW(){let w=PWW.get(AC);if(!w){const n=48,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++)re[k]=2/(k*Math.PI)*Math.sin(Math.PI*k*.25);PWW.set(AC,w=AC.createPeriodicWave(re,im))}return w}
const UECV={};function ueCurve(d,fo){d=Math.round(d*20)/20;fo=Math.round(fo*20)/20;const key=d+'/'+fo;if(UECV[key])return UECV[key];
  const n=1024,c=new Float32Array(n),k=1+d*5,th=Math.tanh(k),m=1+fo*6;for(let i=0;i<n;i++){const x=i/(n-1)*2-1,s=Math.tanh(k*x)/th;c[i]=(1-fo)*s+fo*Math.sin(s*m*1.5708)}return UECV[key]=c}
ENG.push({name:'CUSTOM',get pn(){const U=ueOf(synthP[S.slot]);return U.k.map(j=>UEP[j][0])},get fmt(){const U=ueOf(synthP[S.slot]);return U.k.map(j=>UEP[j][2])},build(f,p,t){
  const P=synthP[BSL],U=ueOf(P),V=j=>{const i=U.k.indexOf(j);return clamp(i>=0&&p[i]!=null?p[i]:U.v[j])};
  const f0=f*2**ueOct(V(15)),wa=idx(V(0),6),wb=idx(V(1),6),fb=f0*2**(ueSt(V(2))/12),mix=V(3),dc=V(4)**2*50,n=idx(V(7),3)+1,rg=V(9),fm=V(8),srcs=[],det=[];
  const mo=(w,fr,d)=>{if(w===5){const s=nz(t);srcs.push(s);return s}const o=w===4?osc(pulseW(),fr,t,d):vco(['sine','triangle','sawtooth','square'][w],fr,t,d);srcs.push(o);det.push(o.detune);return o};
  const A=[],B=[];for(let s=0;s<n;s++){const sp=n>1?s/(n-1)*2-1:0;A.push(mo(wa,f0,-dc/2+sp*dc*1.6));B.push(mo(wb,fb,dc/2-sp*dc*1.6))}
  const pre=gn(.62),sq=1/Math.sqrt(n),ga=gn((1-mix)*(1-rg*.85)*sq),gb=gn(mix*(1-rg*.85)*sq);A.forEach(o=>o.connect(ga));B.forEach(o=>o.connect(gb));ga.connect(pre);gb.connect(pre);
  // FM: oscillator B moves A's pitch (B is heard only as far as MIX lets it) · RING: A times B
  if(fm>.005&&wa!==5){const mg=gn(fm*fm*f0*6/n);B.forEach(o=>o.connect(mg));A.forEach(o=>mg.connect(o.frequency))}
  if(rg>.005){const r=gn(0),bs=gn(1/n),as=gn(rg*sq*1.3);B.forEach(o=>o.connect(bs));bs.connect(r.gain);A.forEach(o=>o.connect(r));r.connect(as);as.connect(pre)}
  const sb=V(5);if(sb>.005){const o=vco('sine',f0/2,t),g2=gn(sb*.9);o.connect(g2);g2.connect(pre);srcs.push(o);det.push(o.detune)}
  const nzv=V(6);if(nzv>.005){const s=nz(t),g2=gn(nzv*nzv*.7);s.connect(g2);g2.connect(pre);srcs.push(s)}
  const dr=V(10),fo=V(11),sh=AC.createWaveShaper();sh.curve=ueCurve(dr,fo);sh.oversample='2x';pre.connect(sh);const post=gn(1/(1+dr*.6));sh.connect(post);
  // the filter: 12 or 24 dB low-pass, high-pass or band-pass, opened by its own envelope and following the keys
  const ft=idx(V(16),4),re=V(18),fc=clamp(ctol(40*2**(V(17)*9)*(f0/262)**V(21)),25,18000),ea=(V(19)-.5)*2,dec=.015+V(20)**2*2,pk=clamp(fc*2**(ea*6),20,19000),fl=[];
  if(ft===0)fl.push(flt('lowpass',fc,.5+re*re*16));else if(ft===1)fl.push(flt('lowpass',fc,.55),flt('lowpass',fc,.6+re*re*11));else if(ft===2)fl.push(flt('highpass',fc,.5+re*re*14));else fl.push(flt('bandpass',fc,.8+re*re*12));
  let nd=post;fl.forEach(b=>{nd.connect(b);nd=b;if(Math.abs(ea)>.01){b.frequency.setValueAtTime(pk,t);b.frequency.setTargetAtTime(fc,t+.003,dec/3)}});
  const out=gn(V(23)*(ft===3?1.4+(.8+re*re*12)*.4:1.05));nd.connect(out);
  // the pitch envelope and a vibrato that waits a moment, on every oscillator together
  const pe=Math.round((V(12)-.5)*48);if(pe&&det.length){const cs=AC.createConstantSource();cs.offset.setValueAtTime(pe*100,t);cs.offset.setTargetAtTime(0,t,.005+V(13)**2*.5);cs.start(t);det.forEach(d=>cs.connect(d));srcs.push(cs)}
  const vb=V(14);if(vb>.005&&det.length){const lf=osc('sine',5.2+Math.random()*.4,t),lg=gn(0);lg.gain.setValueAtTime(0,t+.18);lg.gain.linearRampToValueAtTime(vb*vb*60,t+.8);lf.connect(lg);det.forEach(d=>lg.connect(d));srcs.push(lf)}
  return{out,srcs,det}}});
const SMP={name:'SAMPLE',pn:['START','END','TUNE','REVERSE'],build(f,p,t){
   // P.smp = START END TUNE LEVEL · PLAY (one shot / gate / loop) REVERSE FADE-IN FADE-OUT
   const sm=slotSmp[BSL],D=sm.buf.duration,a=clamp(p[0],0,.98)*D,b=Math.max(a+.01,Math.min(1,p[1])*D),md=idx(p[4],3),rv=p[5]>.5;
   if(rv&&!sm.rev){const n=sm.buf.length,r=AC.createBuffer(1,n,sm.buf.sampleRate),x=sm.buf.getChannelData(0),y=r.getChannelData(0);for(let i=0;i<n;i++)y[i]=x[n-1-i];sm.rev=r}
   const src=AC.createBufferSource(),rate=f/261.63*2**(Math.round((p[2]-.5)*24)/12),sa=rv?D-b:a,sb=rv?D-a:b,seg=(sb-sa)/rate,fi=fadeS(p[6]),fo=fadeS(p[7]);
   src.buffer=rv?sm.rev:sm.buf;src.playbackRate.value=rate;const out=gn(p[3]*3),fg=gn(1);src.connect(fg);fg.connect(out);
   if(fi>.003){fg.gain.setValueAtTime(0,t);fg.gain.linearRampToValueAtTime(1,t+(md===2?fi:Math.min(fi,seg)))}
   if(md===2){src.loop=true;src.loopStart=sa;src.loopEnd=sb;src.start(t,sa)}
   else{src.start(t,sa,sb-sa);if(fo>.003){const e=t+seg,f0=Math.min(fo,seg);fg.gain.setValueAtTime(1,Math.max(t+Math.min(fi,seg),e-f0));fg.gain.linearRampToValueAtTime(0,e)}}
   return{out,srcs:[src],det:src.detune?[src.detune]:[],oneShot:md===0,sp:{t0:t,a,b,rate,md,rv,D}}}};
const engOfSl=sl=>{const E=ENG[slE(sl)];return slotSmp[sl]&&E.name!=='GRAIN'?SMP:E},engOf=()=>engOfSl(S.slot);  // GRAIN plays the slot's sample its own way
function setSample(slot,d,sr,quiet,raw){let a=0,pk=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v}
  if(pk<1e-4){status('that sample is silent');return}
  if(!raw)while(a<d.length&&Math.abs(d[a])<pk*.02)a++;const n=Math.min(d.length-a,Math.floor(sr*10)),o=new Float32Array(n),g=raw?1:.9/pk;for(let i=0;i<n;i++)o[i]=d[a+i]*g;
  const buf=AC.createBuffer(1,n,sr);buf.copyToChannel(o,0);const pks=new Float32Array(160);for(let i=0;i<n;i++){const k=Math.floor(i/n*160),v=Math.abs(o[i]);if(v>pks[k])pks[k]=v}
  slotSmp[slot]={buf,pk:pks};if(!quiet){idb.set('smp'+slot,{sr,data:o}).catch(()=>{});status('sample loaded into slot '+slotNm(slot)+' — play the keys')}}
function setPadSample(kt,p,d,sr,quiet,name,raw){let a=0,pk=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v}
  if(pk<1e-4){status('that sample is silent');return}
  if(!raw)while(a<d.length&&Math.abs(d[a])<pk*.02)a++;const n=Math.min(d.length-a,Math.floor(sr*6)),o=new Float32Array(n),g=raw?1:.9/pk;for(let i=0;i<n;i++)o[i]=d[a+i]*g;
  const buf=AC.createBuffer(1,n,sr);buf.copyToChannel(o,0);const pks=new Float32Array(160);for(let i=0;i<n;i++){const k=Math.floor(i/n*160),v=Math.abs(o[i]);if(v>pks[k])pks[k]=v}
  padSmp[kt][p]={buf,pk:pks,name:name||'sample'};if(!quiet)padP[kt+'_'+p]=[...PADDEF];
  if(!quiet){idb.set(padK(kt,p),{sr,data:o,name}).catch(()=>{});status((name||'sample')+' loaded on '+padNm(p)+' · kit '+(kt+1)+' '+KITS[kt])}}
/* pad sample voices still sounding: playheads for the editor, and GATE / LOOP pads that stop when the key is let go */
const padPlay=[];
function padStop(v,tt){if(v.end<=tt)return;v.end=tt;const G=v.e.gain;if(G.cancelAndHoldAtTime)G.cancelAndHoldAtTime(tt);else G.cancelScheduledValues(tt);G.setTargetAtTime(0,tt,.015);try{v.src.stop(tt+.12)}catch(_){}}
function padRelease(k){const now=AC.currentTime;padPlay.forEach(v=>{if(v.k===k&&v.kit===S.kit&&v.md>0&&v.held)padStop(v,Math.max(now,v.t0+.03))})}
function playPad(ps,k,t,vel,dur){const kit=drumP[S.kit],[tu,,to]=kit.eng,hi=k>=12,pp=padPar(S.kit,k),out=gn(kit.env[DG[k%12]]*1.1*(.25+.75*vel)*pp[7]*2);out.connect(N.drumBus);if(k%12===0&&N.kickKey)out.connect(N.kickKey);if(kit.km&&kit.km[1]>.5){if(k%12===6){if(ohOut)choke(ohOut,t);ohOut=null}else if(k%12===8)ohOut=out}
  const D=ps.buf.duration,a=clamp(pp[0],0,.98)*D,b=Math.max(a+.005,Math.min(1,pp[1])*D),rv=pp[3]>.5,md=idx(pp[4],3),fi=fadeS(pp[5]),fo=fadeS(pp[6]);
  if(rv&&!ps.rev){const n=ps.buf.length,r=AC.createBuffer(1,n,ps.buf.sampleRate),x=ps.buf.getChannelData(0),y=r.getChannelData(0);for(let i=0;i<n;i++)y[i]=x[n-1-i];ps.rev=r}
  const src=AC.createBufferSource(),rate=2**((tu-.5)*2)*(hi?1.5:1)*2**(Math.round((pp[2]-.5)*24)/12),sa=rv?D-b:a,seg=(b-a)/rate;src.buffer=rv?ps.rev:ps.buf;src.playbackRate.value=rate;
  const f=flt('lowpass',Math.min(20000,1000*2**(to*8.6)),.7),e=gn(1),G=e.gain;
  if(fi>.003){G.setValueAtTime(0,t);G.linearRampToValueAtTime(1,t+(md===2?fi:Math.min(fi,seg)))}
  src.connect(f);f.connect(e);e.connect(out);
  const v={k,kit:S.kit,src,e,t0:t,a,b,rate,md,rv,D,end:md===2?Infinity:t+seg,held:dur===undefined};
  // ONE SHOT plays the whole part from one hit · GATE plays while the key is held · LOOP loops the part while the key is held
  if(md===2){src.loop=true;src.loopStart=sa;src.loopEnd=sa+(b-a);src.start(t,sa)}
  else{src.start(t,sa,b-a);if(fo>.003){const en=t+seg,f0=Math.min(fo,seg);G.setValueAtTime(1,Math.max(t+Math.min(fi,seg),en-f0));G.linearRampToValueAtTime(0,en)}}
  src.onended=()=>{out.disconnect();const i=padPlay.indexOf(v);if(i>=0)padPlay.splice(i,1)};padPlay.push(v);if(padPlay.length>32)padStop(padPlay[0],AC.currentTime);
  if(md>0&&dur!==undefined)padStop(v,t+Math.max(.03,dur));
  setTimeout(()=>S.flash[k]=performance.now(),Math.max(0,(t-AC.currentTime)*1000))}
async function decodeToSample(ab,name){const b=await AC.decodeAudioData(ab),n=b.length,d=new Float32Array(n);
  for(let c=0;c<b.numberOfChannels;c++){const x=b.getChannelData(c);for(let i=0;i<n;i++)d[i]+=x[i]/b.numberOfChannels}
  if(S.inst==='drum'&&S.mode==='drum'&&(!S.overlay||S.overlay==='pse')){setPadSample(S.kit,S.pad|0,d,b.sampleRate,false,name);leds();return}
  if(S.inst!=='synth'){S.inst='synth'}S.mode='synth';S.page=0;S.overlay=null;setSample(S.slot,d,b.sampleRate);leds()}
let micRec=null;
const aSess=t=>{try{if(OS1&&navigator.audioSession)navigator.audioSession.type=t}catch(_){}};
async function micSample(btn){if(micRec){micRec.stop();return}
  try{aSess('play-and-record');const st=await openInput(),mr=new MediaRecorder(st),ch=[];micRec=mr;btn.classList.add('rec');btn.textContent='stop recording';
    mr.ondataavailable=e=>ch.push(e.data);
    mr.onstop=async()=>{micRec=null;aSess('playback');btn.classList.remove('rec');btn.textContent='record sample';st.getTracks().forEach(t=>t.stop());try{await decodeToSample(await new Blob(ch).arrayBuffer(),'recording')}catch(_){status('could not read that recording')}};
    mr.start();setTimeout(()=>{if(micRec===mr)mr.stop()},6000);status('recording from the '+(S.rm2[3]>.5?'line input':'microphone')+'… (6 seconds max)')}catch(_){aSess('playback');status('microphone not available')}}
async function buildWav(){const d=await dumpTape(),sr=d.sr;let end=-1;d.dump.forEach(a=>{let e=a.length-1;while(e>end&&a[e]===0)e--;if(e>end)end=e});if(end<0)return null;
  const sends=S.srv.some(v=>v>.01)||S.sdl.some(v=>v>.01),tail=rkTail()||sends?Math.floor(sr*6):0,oc=new OfflineAudioContext(2,end+1+tail,sr),rk=buildRack(oc),tpc=buildTape(oc);rk.out.connect(oc.destination);tpc.out.connect(rk.in);setTape(tpc,true,0);
  const anyS=S.solo.some(Boolean),src=scSrc();let duck=false;if(src>=1&&src<=4&&S.sc[1]>.01&&WKURL){try{await oc.audioWorklet.addModule(WKURL);duck=true}catch(_){}}
  const rv=new ConvolverNode(oc,{buffer:N.revCv.buffer}),rvR=new GainNode(oc,{gain:.9});rv.connect(rvR);rvR.connect(rk.in);
  const dl=new DelayNode(oc,{maxDelayTime:2,delayTime:60/S.bpm*.75}),fb=new GainNode(oc,{gain:.35}),dlp=new BiquadFilterNode(oc,{type:'lowpass',frequency:3200,Q:.7}),dR=new GainNode(oc,{gain:.8});dl.connect(dlp);dlp.connect(fb);fb.connect(dl);dlp.connect(dR);dR.connect(rk.in);
  const key=new GainNode(oc,{gain:1}),G=[];
  for(let t=0;t<4;t++){const b=oc.createBuffer(1,end+1,sr);b.copyToChannel(d.dump[t].subarray(0,end+1),0);
    const src2=new AudioBufferSourceNode(oc,{buffer:b}),g=new GainNode(oc,{gain:trackOn(t,anyS)?S.lv[t]*S.lv[t]*1.3:0}),p=new StereoPannerNode(oc,{pan:S.pn[t]*2-1});src2.connect(g);G.push(g);let nd=g;
    if(duck&&t!==src-1){const dk=new AudioWorkletNode(oc,'duck',{numberOfInputs:2,numberOfOutputs:1,outputChannelCount:[1],parameterData:{on:1,depth:S.sc[1]*.95,rel:scRel(),thr:scThr()}});g.connect(dk,0,0);key.connect(dk,0,1);nd=dk}
    nd.connect(p);p.connect(tpc.in);const a=new GainNode(oc,{gain:S.srv[t]*S.srv[t]*1.2}),b2=new GainNode(oc,{gain:S.sdl[t]*S.sdl[t]*1.1});p.connect(a);a.connect(rv);p.connect(b2);b2.connect(dl);src2.start()}
  if(duck)G[src-1].connect(key);
  const out=await oc.startRendering(),L=out.getChannelData(0),R=out.getChannelData(1);let n=out.length;while(n>end+1&&Math.abs(L[n-1])<3e-5&&Math.abs(R[n-1])<3e-5)n--;
  const dv=new DataView(new ArrayBuffer(44+n*4)),w=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');dv.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n*4,true);
  for(let i=0;i<n;i++){dv.setInt16(44+i*4,Math.tanh(L[i])*32767,true);dv.setInt16(46+i*4,Math.tanh(R[i])*32767,true)}
  return new Blob([dv],{type:'audio/wav'})}
async function exportWav(){if(!tape)return;const b=await buildWav();if(!b){status('the tape is empty — record something first');return}
  const nm=OS1?'os1-tape.wav':'web1-tape.wav';if(usbOn()){download(b,fileBase()+'-tape.wav');return}
  if(OS1&&navigator.canShare){const f=new File([b],nm,{type:'audio/wav'});if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});status('exported '+nm);return}catch(e){if(e.name==='AbortError')return}}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nm;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);status('exported '+nm)}
const envVals=e=>[.002+e[0]*e[0]*2,.02+e[1]*e[1]*3,e[2],.02+e[3]*e[3]*4];
