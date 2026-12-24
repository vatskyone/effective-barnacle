/* ───────────── demo song: written here as notes, played by KESSA-ONE's own sounds into an offline render, one track each:
   1 drums (kit 1 BOX, ANALOG model) · 2 bass (B2 LADDER) · 3 pads (B4 VELVET) · 4 lead (B1 NEON). A minor, 108 BPM, 25 bars:
   INTRO (bars 1–4) · VERSE (5–12) · CHORUS (13–20) · OUTRO (21–24) and a last chord. Made on first launch, or with PROJECTS → DEMO SONG ───────────── */
const DEMO={bpm:108,busy:false};
function demoScore(){const E=[],add=(tr,n,b,l,v)=>E.push([tr,n,b,l,v]),CH=[[57,60,64],[57,60,65],[55,60,64],[55,59,62]],RT=[45,41,36,43],  // Am F C G, and their bass roots
    MEL=[[[0,76,1],[1,74,.5],[1.5,72,.5],[2,69,1.5],[3.5,72,.5]],[[0,72,1],[1,69,.5],[1.5,72,.5],[2,77,1.5],[3.5,76,.5]],[[0,76,1.5],[1.5,74,.5],[2,72,1],[3,67,1]],[[0,71,1],[1,74,1],[2,79,1.5],[3.5,76,.5]]];
  for(let bar=0;bar<25;bar++){const c=bar%4,b0=bar*4,last=bar===24,intro=bar<4,verse=bar>=4&&bar<12,chorus=bar>=12&&bar<20,outro=bar>=20&&bar<24,r=RT[c],D=(p,b,v)=>add(0,p,b0+b,0,v);
    (last?CH[0]:CH[c]).forEach(n=>add(2,n,b0,last?6:3.92,chorus?.8:.65));                                   // pads: a chord per bar
    if((bar>=2&&intro)||outro)add(1,r,b0,3.8,.8);if(last)add(1,45,b0,4,.8);                                   // bass: long notes in the intro and outro
    if(verse||chorus)for(let k=0;k<8;k++)add(1,k%4===3?r+12:r,b0+k*.5,.42,k%2?.7:.9);                       // 8ths in the verse and chorus
    if(intro&&bar>=2){for(let k=0;k<8;k++)D(6,k*.5,k%2?.3:.45);if(bar===3){D(0,0,.8);D(0,2,.7)}}
    if(verse){D(0,0,1);D(0,2,.9);D(0,2.5,.6);D(2,1,.9);D(2,3,.9);for(let k=0;k<7;k++)D(6,k*.5,k%2?.35:.55);D(8,3.5,.5);if(bar===11)[[4,3],[4,3.25],[5,3.5],[7,3.75]].forEach(([p,b])=>D(p,b,.8))}
    if(chorus){for(let k=0;k<4;k++)D(0,k,1);[1,3].forEach(b=>{D(2,b,.95);D(3,b,.7)});for(let k=0;k<16;k++)if(k%4!==2)D(6,k*.25,k%2?.28:.45);for(let k=0;k<4;k++)D(8,k+.5,.45);if(bar===12||bar===16)D(10,0,.8);if(bar===19){D(2,3.5,.6);D(2,3.75,.7)}}
    if(outro){D(0,0,.9);if(bar<23)D(0,2,.7);D(2,3,.7);for(let k=0;k<8;k++)D(6,k*.5,k%2?.25:.4);if(bar===23)[[4,3],[5,3.25],[7,3.5],[7,3.75]].forEach(([p,b])=>D(p,b,.7))}
    if(last){D(10,0,.9);D(0,0,1)}
    if(chorus)(bar===19?[[0,71,1],[1,74,1],[2,76,2]]:MEL[c]).forEach(([b,n,l])=>add(3,n,b0+b,l*.92,.85));    // lead: the chorus tune
    if(outro)add(3,[76,72,76,74][c],b0,3.6,.7);if(last)add(3,69,b0,4,.7)}
  return E}
// one note of a slot, for the offline render (like voiceOn1 + voiceOff1, without the live voice list)
function rNote(sl,note,t,dur,vel,dest){const P=synthP[sl],E=engOfSl(sl),f=440*2**((note-69)/12);BSL=sl;ANAK=anaK(P,E);const e=E.build(f,E===SMP?P.smp:modEng(P,sl,t,null),t),vg=gn(0),[a,d,s,r]=envVals(P.env),vs=P.pm?P.pm[3]:.8,pk=.26*((1-vs)+vs*vel);
  lastOn={t,f,pf:lastOn.f};e.out.connect(vg);const ins=e.ins||E.ins,ens=e.ens||E.ens;vg.connect(ins?insOf(dest,ins):dest);if(ens){const sg=gn(ens);vg.connect(sg);sg.connect(ensOf(dest,e.ek||E.ek||'e'))}anaOn(e,t);const G=vg.gain,te=t+dur;G.setValueAtTime(0,t);G.linearRampToValueAtTime(pk,t+a);G.setTargetAtTime(pk*s,t+a,d/3);
  if(G.cancelAndHoldAtTime)G.cancelAndHoldAtTime(te);else G.cancelScheduledValues(te);G.setTargetAtTime(0,te,r/5);if(e.off)e.off(te,r);e.srcs.forEach(x=>{try{x.stop(te+r*1.6+.05)}catch(_){}})}
// rendered in 2-bar pieces (all at once, each with room for its tails) and added into the four tracks: one long render keeps every
// finished note connected and slows down as it goes
async function demoRender(sr){const bd=60/DEMO.bpm,total=Math.ceil((Math.min(60,TAPE_SECS)-.2)*sr),outs=[0,1,2,3].map(()=>new Float32Array(total)),ev=demoScore().sort((x,y)=>x[2]-y[2]),CB=8,jobs=[];
  for(let b0=0;b0<100;b0+=CB){const evs=ev.filter(e=>e[2]>=b0&&e[2]<b0+CB);if(!evs.length)continue;
    const len=Math.ceil((CB*bd+(b0+CB>=96?4.5:3))*sr),ctx=new OfflineAudioContext(4,len,sr),mg=new ChannelMergerNode(ctx,{numberOfInputs:4}),tg=[0,1,2,3].map(i=>{const g2=new GainNode(ctx);g2.connect(mg,0,i);return g2});mg.connect(ctx.destination);
    const keep={AC,N,lastOn,ohOut,kit:S.kit};AC=ctx;N={drumBus:tg[0],kickKey:null};ohOut=null;S.kit=0;
    try{for(const[tr,n,b,l,v]of evs){const t=(b-b0)*bd;if(tr===0)drumHit(n,t,v);else rNote([0,9,11,8][tr],n,t,l*bd,v,tg[tr])}}
    finally{AC=keep.AC;N=keep.N;lastOn=keep.lastOn;ohOut=keep.ohOut;S.kit=keep.kit}
    const off=Math.round(b0*bd*sr);jobs.push(ctx.startRendering().then(buf=>{for(let c=0;c<4;c++){const d=buf.getChannelData(c),o=outs[c],n=Math.min(d.length,total-off);for(let k=0;k<n;k++)o[off+k]+=d[k]}}))}
  await Promise.all(jobs);
  // each track's peak: the bass's three free-running oscillators peak higher for their level, so it gets .87 to sit in the mix where it always has
  // each track is brought to a set peak; the vintage drums ring with lower peaks for the same loudness, so theirs is set lower to keep the balance
  return[drV()?.6:.85,.87,.55,.65].map((pk,i)=>{const a=outs[i];let m=0;for(let j=0;j<a.length;j++){const v=Math.abs(a[j]);if(v>m)m=v}if(m>1e-4){const g2=pk/m;for(let j=0;j<a.length;j++)a[j]*=g2}return a})}
// the demo project's sounds, mix, key and sections
function demoSetup(){S.bpm=DEMO.bpm;S.tm[0]=(DEMO.bpm-40)/160;
  setEngine(8,8);applyPreset(8,3);setEngine(9,9);applyPreset(9,1);setEngine(11,11);applyPreset(11,4);drumP[0].km=[(1+.5)/KMN,1];
  S.lv=[.8,.78,.62,.7];S.pn=[.5,.5,.42,.58];S.srv=[.08,0,.4,.3];S.sdl=[0,0,.1,.35];S.mute=[0,0,0,0];S.solo=[0,0,0,0];
  S.kc=[(9+.5)/12,(2+.5)/12,0,0];const bs=4*60/DEMO.bpm;S.mk=[0,4*bs,12*bs,20*bs,null,null];S.mkn=[0,1,2,5,4,5];
  S.inst='synth';S.slot=8;S.mode='tape';S.overlay=null;S.track=0;S.loop=false;applyRack();applyMix();applyPatch()}
async function demoMake(first){if(!AC||!tape||DEMO.busy)return;DEMO.busy=true;
  try{demoSetup();const tr=await demoRender(AC.sampleRate),sr=AC.sampleRate;
    tape.port.postMessage({t:'load',tr});tape.port.postMessage({t:'seek',pos:0});
    tr.forEach((a,k)=>{const o=ov[k];for(let b=0;b<BINS;b++){let m=0;const i1=Math.min(a.length,Math.floor((b+1)*sr/10));for(let i=Math.floor(b*sr/10);i<i1;i+=4){const v=Math.abs(a[i]);if(v>m)m=v}o[b]=m>.003?Math.min(1,m*3+.08):0}});
    tapeDirty=true;if(first){const c=pjCur();if(c){c.name=pjName('DEMO SONG',c);pjSave()}}try{localStorage.setItem('web1.intro','1')}catch(_){}
    status('the demo song is on the tape: press PLAY');leds();if(first)tourStart()}
  catch(e){console.warn('demo failed',e);status('could not make the demo song')}
  DEMO.busy=false}
// PROJECTS → DEMO SONG (and SYSTEM → ABOUT): a new project, with the demo made in it after the page reloads
function demoProject(){try{localStorage.setItem('web1.demo','1')}catch(_){}pjSwitch(null,'MAKING THE DEMO…',pjm().list.some(p=>p.name==='DEMO SONG')?'DEMO':'DEMO SONG')}

