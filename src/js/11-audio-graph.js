
async function initAudio(){
  if(AC){if(AC.state==='suspended')AC.resume();return}
  AC=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
  if(AC.renderCapacity){try{AC.renderCapacity.addEventListener('update',e=>{PERF.load=e.averageLoad;PERF.peak=e.peakLoad;PERF.under=e.underrunRatio});AC.renderCapacity.start({updateInterval:1})}catch(_){}}
  $('#hint').textContent=IDLE;
  const sr=AC.sampleRate;
  noiseBuf=AC.createBuffer(1,sr*2,sr);{const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const n=N;
  n.synthIn=gn(1);n.drumBus=gn(1);n.drumSh=AC.createWaveShaper();n.drV=AC.createWaveShaper();n.drVa=gn(1);n.drVb=gn(1);n.drVl=flt('lowpass',22000,.5);n.drumBus.connect(n.drVa);n.drVa.connect(n.drV);n.drV.connect(n.drVb);n.drVb.connect(n.drVl);n.drVl.connect(n.drumSh);n.drumSh.connect(n.synthIn);drChar();
  n.toneF=flt('lowpass',20000,.7);n.trem=gn(1);n.pan=AC.createStereoPanner();
  n.fxIn=gn(1);n.fxOut=gn(1);n.dry=gn(1);
  n.macF=flt('lowpass',20000,.5);n.synthIn.connect(n.toneF);n.toneF.connect(n.macF);n.macF.connect(n.trem);n.trem.connect(n.pan);n.pan.connect(n.fxIn);n.fxIn.connect(n.dry);n.dry.connect(n.fxOut);
  n.wet=[0,1,2,3,4,5,6,7,8].map(()=>{const w=gn(0);w.connect(n.fxOut);return w});
  // echo
  n.dl=AC.createDelay(1.2);n.dlFb=gn(.4);n.dlLp=flt('lowpass',4000,.5);
  // vintage (SYSTEM › SOUND › FX CHARACTER): a tape echo, a high-pass and a soft saturation in the loop, wow and flutter on the head
  n.dlHp=flt('highpass',20,.5);n.dlSat=AC.createWaveShaper();n.dlWow=osc('sine',.55,0);n.dlFlut=osc('sine',6.6,0);n.dlWg=gn(0);n.dlFg=gn(0);
  n.dlWow.connect(n.dlWg);n.dlFlut.connect(n.dlFg);n.dlWg.connect(n.dl.delayTime);n.dlFg.connect(n.dl.delayTime);
  n.fxIn.connect(n.dl);n.dl.connect(n.dlLp);n.dlLp.connect(n.dlHp);n.dlHp.connect(n.dlSat);n.dlSat.connect(n.dlFb);n.dlFb.connect(n.dl);n.dlSat.connect(n.wet[0]);
  // room
  n.pre=AC.createDelay(.2);n.cv=AC.createConvolver();n.fxIn.connect(n.pre);n.pre.connect(n.cv);n.cv.connect(n.wet[1]);
  // crush
  n.crDr=gn(1);n.crSh=AC.createWaveShaper();n.crLp=flt('lowpass',8000,.7);
  n.fxIn.connect(n.crDr);n.crDr.connect(n.crSh);  // vintage: the lofi worklet goes between them once it loads, holding samples like an early samplern.crSh.connect(n.crLp);n.crLp.connect(n.wet[2]);
  // swirl (phaser)
  n.ph=[0,1,2,3].map(i=>flt('allpass',600+i*500,.6));n.phFb=gn(.3);n.phD=AC.createDelay(.05);n.phD.delayTime.value=.003;
  n.phLfo=osc('sine',.4,0);n.phDepth=gn(400);n.phLfo.connect(n.phDepth);
  // vintage: an analog phaser sweeps in octaves (the LFO on detune) and its feedback saturates
  n.phDepC=gn(0);n.phLfo.connect(n.phDepC);n.phSat=AC.createWaveShaper();
  n.fxIn.connect(n.ph[0]);for(let i=0;i<3;i++)n.ph[i].connect(n.ph[i+1]);n.ph.forEach(a=>{n.phDepth.connect(a.frequency);n.phDepC.connect(a.detune)});
  n.ph[3].connect(n.wet[3]);n.ph[3].connect(n.phD);n.phD.connect(n.phSat);n.phSat.connect(n.phFb);n.phFb.connect(n.ph[0]);
  // bounce (ping-pong delay with wobble)
  n.bnL=AC.createDelay(1.5);n.bnR=AC.createDelay(1.5);n.bnFb=gn(.4);n.bnLp=flt('lowpass',4000,-3);n.bnSat=AC.createWaveShaper();n.bnSat.curve=Float32Array.from({length:2048},(_,i)=>Math.tanh((i/1023.5-1)*1.4)/1.4);n.bnM=AC.createChannelMerger(2);
  n.bnLfo=osc('sine',.8,0);n.bnWob=gn(0);n.bnLfo.connect(n.bnWob);n.bnWob.connect(n.bnL.delayTime);n.bnWob.connect(n.bnR.delayTime);
  // vintage: a little flutter and a high-pass in the loop, so the repeats thin out like tape
  n.bnHp=flt('highpass',10,.5);n.bnFlut=osc('sine',6.3,0);n.bnFg=gn(0);n.bnFlut.connect(n.bnFg);n.bnFg.connect(n.bnL.delayTime);n.bnFg.connect(n.bnR.delayTime);
  n.fxIn.connect(n.bnL);n.bnL.connect(n.bnLp);n.bnLp.connect(n.bnHp);n.bnHp.connect(n.bnSat);n.bnSat.connect(n.bnR);n.bnSat.connect(n.bnM,0,0);n.bnR.connect(n.bnM,0,1);n.bnR.connect(n.bnFb);n.bnFb.connect(n.bnL);n.bnM.connect(n.wet[4]);
  // coil (spring reverb)
  n.coHp=flt('highpass',200,.7);n.coil=AC.createConvolver();n.coLp=flt('lowpass',4000,.7);
  n.coDr=AC.createWaveShaper();  // vintage: the tank's driver clips softly on loud hits
  n.fxIn.connect(n.coHp);n.coHp.connect(n.coDr);n.coDr.connect(n.coil);n.coil.connect(n.coLp);n.coLp.connect(n.wet[5]);
  // cube (8 damped comb loops, 4 per side, then allpass diffusion)
  n.cbD=[0,1,2,3,4,5,6,7].map(()=>AC.createDelay(1));n.cbLp=n.cbD.map(()=>flt('lowpass',7000,-3));n.cbFb=n.cbD.map(()=>gn(0));n.cbM=AC.createChannelMerger(2);
  n.cbD.forEach((d,i)=>{n.fxIn.connect(d);d.connect(n.cbLp[i]);n.cbLp[i].connect(n.cbFb[i]);n.cbFb[i].connect(d);n.cbLp[i].connect(n.cbM,0,i<4?0:1)});
  // vintage: like the old rack reverbs, slow LFOs move every delay line a little (no metallic ring) and the output is band-limited
  n.cbL=[osc('sine',.53,0),osc('sine',.37,0)];n.cbMg=n.cbD.map((d,i)=>{const m=gn(0);n.cbL[i%2].connect(m);m.connect(d.delayTime);return m});
  n.cbOut=flt('lowpass',20000,.5);n.cbAp=[0,1].map(i=>flt('allpass',[900,2300][i],-3));n.cbM.connect(n.cbAp[0]);n.cbAp[0].connect(n.cbAp[1]);n.cbAp[1].connect(n.cbOut);n.cbOut.connect(n.wet[6]);
  // radio (band-pass, drive, then the lofi worklet once it loads)
  n.rdHp=flt('highpass',400,.9);n.rdLp=flt('lowpass',3000,.9);n.rdSh=AC.createWaveShaper();n.rdSh.curve=satCurve(3);
  n.rdFade=gn(1);n.rdFl=osc('sine',.11,0);n.rdFg=gn(0);n.rdFl.connect(n.rdFg);n.rdFg.connect(n.rdFade.gain);  // vintage: the signal fades a little, slowly
  n.fxIn.connect(n.rdHp);n.rdHp.connect(n.rdLp);n.rdLp.connect(n.rdSh);n.rdSh.connect(n.rdFade);n.rdFade.connect(n.wet[7]);
  // filter: one or two filter stages (12 or 24 dB), or a comb (the sound plus a short copy of itself)
  n.flA=flt('lowpass',2000,0);n.flB=flt('lowpass',2000,-3);n.fl12=gn(1);n.fl24=gn(0);n.flCx=gn(0);n.flD=AC.createDelay(.05);n.flDg=gn(0);n.flOut=gn(1);
  n.fxIn.connect(n.flA);n.flA.connect(n.fl12);n.flA.connect(n.flB);n.flB.connect(n.fl24);n.fxIn.connect(n.flCx);n.fxIn.connect(n.flD);n.flD.connect(n.flDg);
  [n.fl12,n.fl24,n.flCx,n.flDg].forEach(x=>x.connect(n.flOut));n.flOut.connect(n.wet[8]);
  // two LFOs: an oscillator for the smooth shapes, plus two looping 32-step buffers for RANDOM (steps) and DRIFT (smooth random)
  n.pitchMod=gn(1);n.bend=AC.createConstantSource();n.bend.offset.value=0;n.bend.start();n.bend.connect(n.pitchMod);
  n.lfx=[0,1].map(k=>{const R=LFOS[k].v,sps=256,b1=AC.createBuffer(1,32*sps,sr),b2=AC.createBuffer(1,32*sps,sr),d1=b1.getChannelData(0),d2=b2.getChannelData(0);
    for(let j=0;j<32;j++)for(let q=0;q<sps;q++){const a=R[j],c=R[(j+1)&31];d1[j*sps+q]=a;d2[j*sps+q]=a+(c-a)*(1-Math.cos(q/sps*Math.PI))/2}
    const o=osc('sine',2,0),rs=AC.createBufferSource(),rd=AC.createBufferSource();rs.buffer=b1;rd.buffer=b2;rs.loop=rd.loop=true;rs.playbackRate.value=rd.playbackRate.value=2*sps/sr;rs.start(0);rd.start(0);
    const go=gn(1),gs=gn(0),gd=gn(0),sum=gn(1);o.connect(go);rs.connect(gs);rd.connect(gd);[go,gs,gd].forEach(x=>x.connect(sum));
    const D={pitch:gn(0),amp:gn(0),pan:gn(0),tone:gn(0),fx:gn(0),cut:gn(0)};Object.values(D).forEach(x=>sum.connect(x));
    D.pitch.connect(n.pitchMod);D.amp.connect(n.trem.gain);D.pan.connect(n.pan.pan);D.tone.connect(n.toneF.detune);D.cut.connect(n.flA.detune);D.cut.connect(n.flB.detune);LFOS[k].t0=AC.currentTime;LFOS[k].f=2;LFOS[k].P=0;
    const gb=gn(1);gb.connect(sum);
    return{o,rs,rd,go,gs,gd,gb,D,sps,b1,b2,bs:null,fxTo:-1,sh:-1}});   // gb: the LFO in time with the beat (lfoSync)
  n.lfo=n.lfx[0].o;
  // master
  n.inst=gn(.8);n.fxOut.connect(n.inst);n.instAn=AC.createAnalyser();n.instAn.fftSize=2048;n.inst.connect(n.instAn);
  n.master=gn(1);n.instMon=gn(1);n.inst.connect(n.instMon);n.instMon.connect(n.master);   // what you play, as you hear it: follows the tape's REC LVL
  n.eqB=[flt('lowshelf',120),flt('peaking',400,.9),flt('peaking',2500,.9),flt('highshelf',6000)];n.mb=mkMB();
  n.out=gn(.6);n.comp=AC.createDynamicsCompressor();n.outAn=AC.createAnalyser();n.outAn.fftSize=512;
  // master: stereo width (L/R cross-mix) then a brickwall-style limiter
  n.wIn=new GainNode(AC,{channelCount:2,channelCountMode:'explicit',channelInterpretation:'speakers'});const sp=AC.createChannelSplitter(2),mg=AC.createChannelMerger(2);
  n.wLL=gn(1);n.wRR=gn(1);n.wLR=gn(0);n.wRL=gn(0);n.wIn.connect(sp);sp.connect(n.wLL,0);sp.connect(n.wRL,0);sp.connect(n.wRR,1);sp.connect(n.wLR,1);n.wLL.connect(mg,0,0);n.wLR.connect(mg,0,0);n.wRR.connect(mg,0,1);n.wRL.connect(mg,0,1);
  n.limPre=gn(1);n.lim=AC.createDynamicsCompressor();n.limPost=gn(1);mg.connect(n.limPre);n.limPre.connect(n.lim);n.lim.connect(n.limPost);
  // the compressor lets fast peaks through, so a soft clip stage after it holds the ceiling exactly
  n.clipPre=gn(.25);n.clip=AC.createWaveShaper();n.clip.oversample='2x';n.limPost.connect(n.clipPre);n.clipPre.connect(n.clip);
  n.rack=buildRack(AC);n.master.connect(n.rack.in);n.rack.out.connect(n.eqB[0]);n.eqB[0].connect(n.eqB[1]);n.eqB[1].connect(n.eqB[2]);n.eqB[2].connect(n.eqB[3]);n.eqB[3].connect(n.mb.in);n.mb.out.connect(n.out);n.out.connect(n.comp);n.comp.connect(n.wIn);n.clip.connect(AC.destination);n.clip.connect(n.outAn);
  n.click=gn(.5);n.click.connect(n.out);
  n.recIn=gn(1);n.instRec=gn(1);n.inst.connect(n.instRec);n.instRec.connect(n.recIn);n.micRec=gn(0);n.micRec.connect(n.recIn);n.micMon=gn(0);n.micMon.connect(n.instMon);
  n.recAn=AC.createAnalyser();n.recAn.fftSize=512;n.recIn.connect(n.recAn);
  n.trG=[0,1,2,3].map(()=>gn(.8));n.tapeCh=buildTape(AC);n.tapeCh.out.connect(n.master);n.trP=n.trG.map(g=>{const p=AC.createStereoPanner();g.connect(p);p.connect(n.tapeCh.in);return p});   // the tracks play through the tape's character
  n.trAn=n.trG.map(g=>{const a=AC.createAnalyser();a.fftSize=256;g.connect(a);return a});
  // sends: each tape track feeds a reverb and a tempo-synced delay (3/16) that return into the master
  n.revIn=gn(1);n.revCv=AC.createConvolver();n.revCv.buffer=mkIR(.55,.45);n.revRet=gn(.9);n.revIn.connect(n.revCv);n.revCv.connect(n.revRet);n.revRet.connect(n.master);
  n.dlyIn=gn(1);n.dly=AC.createDelay(2);n.dly.delayTime.value=60/S.bpm*.75;n.dlyFb=gn(.35);n.dlyLp=flt('lowpass',3200,.7);n.dlyRet=gn(.8);
  n.dlyIn.connect(n.dly);n.dly.connect(n.dlyLp);n.dlyLp.connect(n.dlyFb);n.dlyFb.connect(n.dly);n.dlyLp.connect(n.dlyRet);n.dlyRet.connect(n.master);
  n.sRv=n.trP.map(p=>{const g=gn(0);p.connect(g);g.connect(n.revIn);return g});n.sDl=n.trP.map(p=>{const g=gn(0);p.connect(g);g.connect(n.dlyIn);return g});
  n.scKey=gn(1);n.kickKey=gn(1);  // the sidechain key: one tape track or the live kick
  applyPatch();applyMix();applyTape();
  for(let i=0;i<16;i++)idb.get('smp'+i).then(d=>{if(d)setSample(i,d.data,d.sr,true)}).catch(()=>{});
  for(let kt=0;kt<8;kt++)for(let p=0;p<24;p++)idb.get(padK(kt,p)).then(d=>{if(d)setPadSample(kt,p,d.data,d.sr,true,d.name)}).catch(()=>{});
  if(navigator.permissions)navigator.permissions.query({name:'midi'}).then(p=>{if(p.state==='granted')initMidi()}).catch(()=>{});
  try{
    const url=URL.createObjectURL(new Blob([TAPE_SRC],{type:'application/javascript'}));
    await AC.audioWorklet.addModule(url);WK=true;
    tape=new AudioWorkletNode(AC,'tape',{numberOfInputs:1,numberOfOutputs:4,outputChannelCount:[1,1,1,1],channelCount:2,channelCountMode:'explicit',processorOptions:{secs:TAPE_SECS}});
    n.recIn.connect(tape);n.trG.forEach((g,i)=>tape.connect(g,i));WKURL=url;
    // sidechain: a ducker sits between each track's level and its pan
    n.duck=n.trG.map((g,i)=>{const d=new AudioWorkletNode(AC,'duck',{numberOfInputs:2,numberOfOutputs:1,outputChannelCount:[1]});g.disconnect(n.trP[i]);g.connect(d,0,0);n.scKey.connect(d,0,1);d.connect(n.trP[i]);d.port.onmessage=e=>SC.gr[i]=e.data;return d});
    n.mixRec=new AudioWorkletNode(AC,'mixrec',{numberOfInputs:1,numberOfOutputs:1,channelCount:2,channelCountMode:'explicit'});n.clip.connect(n.mixRec);{const z=gn(0);n.mixRec.connect(z);z.connect(AC.destination)}
    n.mixRec.port.onmessage=e=>{const m=e.data;if(m.done){mixDone();return}const k=m.L.length,o=new Int16Array(k*2);for(let j=0;j<k;j++){o[2*j]=Math.tanh(m.L[j])*32767;o[2*j+1]=Math.tanh(m.R[j])*32767}MIX.chunks.push(o);MIX.frames+=k;
      if(MIX.frames>AC.sampleRate*600)mixStop()};applyMix();
    tape.port.onmessage=e=>{const m=e.data;
      if(m.clip!==undefined){clipQ.splice(0).forEach(r=>r(m.clip));return}
      if(m.jumped){MK.pend=null;leds();return}
      if(m.ub!==undefined){if(m.ub>=0)ovSnap(m.ub);else{UNDO.t=-1;UH.u=UH.u.filter(e=>e.k!=='tape');UH.r=UH.r.filter(e=>e.k!=='tape')}return}
      if(m.undone!==undefined){const t=m.undone;if(t===-2&&UNDO.m)UNDO.m.forEach(e=>{const c=ov[e[0]].slice();ov[e[0]].set(e[1]);e[1]=c});else if(UNDO.t===t&&UNDO.ov){const c=ov[t].slice();ov[t].set(UNDO.ov);UNDO.ov=c}UNDO.done=!UNDO.done;tapeDirty=true;S.tedit={op:UNDO.done?'UNDO':'REDO',at:performance.now()};status((UNDO.done?'undo':'redo')+(t===-2&&UNDO.m?' on tracks '+UNDO.m.map(e=>e[0]+1).join(' '):' on track '+(t+1)));return}
      if(m.dump){dumpQ.splice(0).forEach(r=>r(m));return}
      if(m.rec)tapeDirty=true;
      if(m.end){S.playing=false;S.rec=false;applyTape();leds();return}
      S.tpos=m.pos;S.tspd=m.spd;S.tposAt=m.ct||AC.currentTime;
      const b=Math.floor(m.pos/AC.sampleRate*10);
      if(m.rec&&b>=0&&b<BINS){const a=ov[S.track];let lo=lastBin<0?b:Math.min(lastBin,b),hi=lastBin<0?b:Math.max(lastBin,b);if(hi-lo>20)lo=hi=b;for(let j=lo;j<=hi;j++)a[j]=Math.max(a[j],Math.min(1,m.peak*3+.08));lastBin=b}else lastBin=-1;};
    tapeSet();
    idb.get('tape').then(d=>{if(d&&d.sr!==AC.sampleRate)d.tr=d.tr.map(a=>{if(!a)return a;const k=d.sr/AC.sampleRate,n=Math.floor(a.length/k),o=new Float32Array(n);for(let i=0;i<n;i++){const x=i*k,j=x|0,f=x-j;o[i]=a[j]+((a[j+1]||0)-a[j])*f}return o});
    if(d){tape.port.postMessage({t:'load',tr:d.tr});d.ov.forEach((a,i)=>ov[i].set(a.length>BINS?a.slice(0,BINS):a))}}).catch(()=>{});
    n.grabIn=gn(1);n.grabM=gn(1);n.clip.connect(n.grabM);n.grabM.connect(n.grabIn);n.grab=new AudioWorkletNode(AC,'grab',{numberOfInputs:1,numberOfOutputs:1,channelCount:2,channelCountMode:'explicit'});n.grabIn.connect(n.grab);{const z=gn(0);n.grab.connect(z);z.connect(AC.destination)}n.grab.port.onmessage=e=>grabDone(e.data.d);
    n.live=new AudioWorkletNode(AC,'live',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit'});n.rack.out.disconnect(n.eqB[0]);n.rack.out.connect(n.live);n.live.connect(n.eqB[0]);
    if(FIRST||DEMOREQ)setTimeout(()=>demoMake(FIRST),60);
    n.cap=new AudioWorkletNode(AC,'cap',{numberOfInputs:1,numberOfOutputs:1,channelCount:2,channelCountMode:'explicit'});n.capI=gn(1);n.capO=gn(0);
    n.inst.connect(n.capI);n.clip.connect(n.capO);n.capI.connect(n.cap);n.capO.connect(n.cap);const z=gn(0);n.cap.connect(z);z.connect(AC.destination);
    n.rdLofi=new AudioWorkletNode(AC,'lofi',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});n.rdSh.disconnect();n.rdSh.connect(n.rdLofi);n.rdLofi.connect(n.rdFade);
    n.crLofi=new AudioWorkletNode(AC,'lofi',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});n.crDr.disconnect();n.crDr.connect(n.crLofi);n.crLofi.connect(n.crSh);applyFx();
  }catch(err){console.warn('tape unavailable',err)}
}
function tapeSet(){if(!tape)return;applyTape();tape.port.postMessage({t:'set',v:{playing:S.playing||!!S.count,rec:S.rec,track:S.track,speed:tapeSpeed()*(S.rev!==S.revHold?-1:1),loop:S.loop,li:S.li,lo:S.lo,keep:S.rm[1],punch:idx(S.rm2[2],2)===1&&S.lo>S.li}})}
const tapeSpeed=()=>Math.abs(S.tp[3]-.5)<.03?1:2**((S.tp[3]-.5)*2);
const barS=()=>AC.sampleRate*60/S.bpm*beats();
const beats=()=>3+idx(S.tm[2],5);
const loopBars=()=>[1,2,4,8][idx(S.tp[1],4)];

