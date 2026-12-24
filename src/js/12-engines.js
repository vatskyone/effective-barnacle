/* ── engines ── */
const FMR=[.5,1,2,3,4,5,7,9],waveCache={};let foldCurve;
const ENG=[
 {name:'CLUSTER',pn:['SPREAD','SUB','CUTOFF','RESO'],build(f,p,t){
   // an 80s unison stack: five free-running saws fanned out by SPREAD and a sine an octave down, pushed a little into a resonant 12 dB low-pass
   const lp=flt('lowpass',ctol(80*2**(p[2]*7.8)),.5+p[3]*14),drv=gn(.9),sh=AC.createWaveShaper(),out=gn(.8),srcs=[],det=[];sh.curve=crv(1.5);drv.connect(sh);sh.connect(lp);lp.connect(out);
   for(let k=-2;k<=2;k++){const o=vco('sawtooth',f,t,k*p[0]*35),g=gn(.19);o.connect(g);g.connect(drv);srcs.push(o);det.push(o.detune)}
   const s=vco('sine',f/2,t),sg=gn(p[1]*.7);s.connect(sg);sg.connect(drv);srcs.push(s);det.push(s.detune);return{out,srcs,det}}},
 {name:'FM',pn:['RATIO','INDEX','STACK','DECAY'],fmt:[v=>'×'+FMR[idx(v,8)]],build(f,p,t){
   const r=FMR[idx(p[0],8)],c=osc('sine',f,t),m=osc('sine',f*r,t),m2=osc('sine',f*r*2.01,t),mg=gn(0),m2g=gn(p[2]*f*r*3),out=gn(.76);
   const I=p[1]*p[1]*9*f,dc=.04+p[3]*p[3]*3;mg.gain.setValueAtTime(I,t);if(p[3]<.97)mg.gain.setTargetAtTime(I*.12,t,dc);
   m2.connect(m2g);m2g.connect(m.frequency);m.connect(mg);mg.connect(c.frequency);c.connect(out);
   return{out,srcs:[c,m,m2],det:[c.detune,m.detune,m2.detune]}}},
 {name:'STRINGS',pn:['TONE','PHASER','CELLO','VIBRATO'],build(f,p,t){
   // a string machine: the 8' string register (a saw, with a little 4' on top as TONE rises) and the 16' cello under it, a soft filter and a body,
   // vibrato that waits, the phaser (in step with the clock, like a pedal), and the three-line ensemble on the output, which turns one oscillator into a section
   const m=gn(.3),os=[],vb=osc('sine',5.2+Math.random()*.5,t),vd=gn(0),vc=p[3]*p[3]*22;vd.gain.setValueAtTime(0,t);vd.gain.setValueAtTime(0,t+.35);vd.gain.linearRampToValueAtTime(vc,t+1.1);vb.connect(vd);
   [[f,1],[f*2,.12+p[0]*.22],[f/2,p[2]*1.15]].forEach(([fr,a])=>{if(a<.01)return;const o=vco('sawtooth',fr,t),og=gn(a);vd.connect(o.detune);o.connect(og);og.connect(m);os.push(o)});
   const hp=flt('highpass',110,.6),lp=flt('lowpass',ctol(Math.min(16000,(600+p[0]*p[0]*8500)*(f/262)**.35)),.6),bd=AC.createBiquadFilter();bd.type='peaking';bd.frequency.value=1150;bd.Q.value=1.1;bd.gain.value=4;
   m.connect(hp);hp.connect(lp);lp.connect(bd);const out=gn(.93),dry=gn(1-p[1]*.35);bd.connect(dry);dry.connect(out);const srcs=[...os,vb];
   if(p[1]>.02){const ph=lfoAt(.1+p[1]*.45,t),pg=gn(250+p[1]*450),wet=gn(.35+p[1]*.55);ph.connect(pg);let n=bd;
     for(let k=0;k<4;k++){const a=flt('allpass',900+k*420,.7);pg.connect(a.frequency);n.connect(a);n=a}n.connect(wet);wet.connect(out);srcs.push(ph)}
   return{out,srcs,det:os.map(o=>o.detune),ens:1.1,ek:'e'}}},
 {name:'PULSE',pn:['WIDTH','PWM','RATE','SUB'],build(f,p,t){
   // the 80s chorus poly: one steady oscillator (a saw minus a delayed copy of itself makes the pulse; one LFO for all the voices moves the delay: PWM),
   // a square sub an octave down, both into a 24 dB low-pass that opens and closes with the amp's own envelope, then the stereo chorus on the output
   const w=.5-p[0]*.45,st=vst(f,t),a=vco('sawtooth',f,t,0,st),b=vco('sawtooth',f,t,0,st),s=vco('square',f/2,t,0,st),inv=gn(-1),dl=AC.createDelay(.12),
     l=lfoAt(.1*2**(p[2]*6.5),t),lg=gn(p[1]*.85*w/f),m=gn(.75),sg=gn(p[3]*.42);dl.delayTime.value=w/f;l.connect(lg);lg.connect(dl.delayTime);
   a.connect(m);b.connect(inv);inv.connect(dl);dl.connect(m);s.connect(sg);sg.connect(m);
   const[ea,ed,es]=envVals(synthP[BSL].env),fb=ctol(Math.min(14000,1800*(f/262)**.5)),fp=Math.min(18000,fb*4.5),ta=t+Math.max(.003,ea),hp=flt('highpass',30,.5),l1=flt('lowpass',fb,.55),l2=flt('lowpass',fb,.8),out=gn(.93);
   [l1,l2].forEach(q=>{q.frequency.setValueAtTime(fb,t);q.frequency.linearRampToValueAtTime(fp,ta);q.frequency.setTargetAtTime(fb+(fp-fb)*es,ta,ed/3)});
   m.connect(hp);hp.connect(l1);l1.connect(l2);l2.connect(out);
   return{out,srcs:[a,b,l,s],det:[a.detune,b.detune,s.detune],dg:[[a.detune,b.detune,s.detune]],ens:.85,ek:'c'}}},
 {name:'ORGAN',pn:["16'","8'","4'",'BRIGHT'],build(f,p,t){
   const key=p.map(v=>Math.round(v*20)).join();let w=waveCache[key];
   if(!w){const im=new Float32Array(17),re=new Float32Array(17);im[1]=p[0];im[2]=p[1]+.001;im[4]=p[2];im[3]=p[3]*.5;im[6]=p[3]*.6;im[8]=p[3]*.5;im[12]=p[3]*.3;im[16]=p[3]*.2;w=waveCache[key]=AC.createPeriodicWave(re,im)}
   const a=osc(w,f/2,t),b=osc(w,f/2,t,7),out=gn(.62);a.connect(out);b.connect(out);
   // the key click of the old contacts, a short tick brighter on higher notes; the rotary speaker it plays through is its stage (INS)
   const n=nz(t),kb=flt('bandpass',Math.min(9000,1800+f*2),.7),kg=gn(0);kg.gain.setValueAtTime(.16,t);kg.gain.setTargetAtTime(0,t+.001,.004);n.connect(kb);kb.connect(kg);kg.connect(out);
   return{out,srcs:[a,b,n],det:[a.detune,b.detune]}}},
 {name:'FOLD',pn:['FOLD','BIAS','OCTAVE','TONE'],build(f,p,t){
   if(!foldCurve){foldCurve=new Float32Array(4096);for(let i=0;i<4096;i++)foldCurve[i]=Math.sin((i/2047.5-1)*4.5*Math.PI)}
   // a west-coast folder: two free-running sines (where one sits against the other changes the folds), then a low-pass gate that a strike
   // opens wide and lets ring shut to TONE, as a vactrol does
   const fc=ctol(300*2**(p[3]*6)),a=vco('sine',f,t),b=vco('sine',f*2,t),bg=gn(p[2]),pre=gn(0),sh=AC.createWaveShaper(),dc=AC.createConstantSource(),hp=flt('highpass',30,.5),out=flt('lowpass',fc,.8);
   out.frequency.setValueAtTime(Math.min(18000,fc*4),t);out.frequency.setTargetAtTime(fc,t+.004,.09);
   sh.curve=foldCurve;const G=(.1+p[0]*.75)/(1+p[2]);pre.gain.setValueAtTime(G,t);pre.gain.setTargetAtTime(G*.6,t,.5);
   dc.offset.value=p[1]*.22;dc.start(t);a.connect(pre);b.connect(bg);bg.connect(pre);pre.connect(sh);dc.connect(sh);sh.connect(hp);hp.connect(out);
   return{out,srcs:[a,b,dc],det:[a.detune,b.detune]}}},
 {name:'HERO',pn:['DETUNE','BRIGHT','GLIDE','VIBRATO'],build(f,p,t){
   // a gritty mono lead: two drifting saws driven hard, then a resonant high-pass and low-pass in a row that bite and scream as BRIGHT rises,
   // glide from the last note, and vibrato that waits a moment, then fades in
   const gt=p[2]>.02&&lastOn.t>0?p[2]*p[2]*.5:0,f0=lastOn.f,dt=3+p[0]*24,m=gn(.5),os=[vco('sawtooth',f,t,-dt),vco('sawtooth',f,t,dt)];
   os.forEach(o=>{o.connect(m);if(gt){o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f,t+gt)}});
   const sh=AC.createWaveShaper(),s2=AC.createWaveShaper(),kt=(f/262)**.5;sh.curve=crv(3);sh.oversample='2x';s2.curve=crv(1.5);
   const fh=ctol(Math.min(2000,110*(1+p[1]*2)*kt)),fl=ctol(Math.min(15000,900*2**(p[1]*3.5)*kt)),hp=flt('highpass',fh,1.2+p[1]*3),lp=flt('lowpass',fl,2+p[1]*6),out=gn(1.4);
   lp.frequency.setValueAtTime(Math.min(18000,fl*2.4),t);lp.frequency.setTargetAtTime(fl,t+.01,.12);
   const v=osc('sine',5.4,t),vg=gn(0);vg.gain.setValueAtTime(0,t+.25);vg.gain.linearRampToValueAtTime(p[3]*40,t+.75);v.connect(vg);os.forEach(o=>vg.connect(o.detune));
   const pre=gn(.22);m.connect(sh);sh.connect(hp);hp.connect(lp);lp.connect(pre);pre.connect(s2);s2.connect(out);return{out,srcs:[...os,v],det:os.map(o=>o.detune)}}},
 {name:'STORM',pn:['RESO','COLOR','TONE','SWEEP'],build(f,p,t){
   // an analog noise source into a resonant band-pass that drifts with the oscillators (its pitch is the note, so it is not set off like a cutoff)
   const tf=f*(1+p[1]*3),bp=flt('bandpass',tf,2+p[0]*70),n1=nz(t),out=gn(2.8),ng=gn(.5+p[0]*5),s=vco('sine',f,t),sg=gn(p[2]*.6);
   bp.frequency.setValueAtTime(Math.min(18000,tf*(1+p[3]*8)),t);bp.frequency.exponentialRampToValueAtTime(tf,t+.05+p[3]*.6);
   n1.connect(bp);bp.connect(ng);ng.connect(out);s.connect(sg);sg.connect(out);return{out,srcs:[n1,s],det:[s.detune,bp.detune]}}}
];
let WK=false,BSL=0,lastOn={t:-9,f:220,pf:220},acidCurve,tineCurve,boomCurve,grainTexB,chipNz,triCurve;const chipW={},GRV=[],CHIPR={c:[],at:0};let grainPkA;
function grainPk(){if(grainPkA)return grainPkA;const d=grainTex().getChannelData(0),n=d.length,o=new Float32Array(160);for(let i=0;i<n;i++){const k=Math.floor(i/n*160),v=Math.abs(d[i]);if(v>o[k])o[k]=v}return grainPkA=o}
const spn=v=>{const p=AC.createStereoPanner();p.pan.value=v;return p};
const neonD=[-1,-.62,-.3,0,.29,.6,.98];
ENG.push(
 {name:'NEON',pn:['DETUNE','MIX','WIDTH','CUTOFF'],build(f,p,t){
   // seven saws, each drifting on its own, into a 24 dB low-pass, then a stereo chorus like the one on every poly of the time
   const dt=2+Math.pow(p[0],1.6)*90,hp=flt('highpass',f*.7,.5),fc=ctol(200*2**(p[3]*6.6)),lp=flt('lowpass',fc,.6),lp2=flt('lowpass',fc*1.2,.5),out=gn(.63),srcs=[],det=[];lp.connect(lp2);
   neonD.forEach((k,i)=>{const o=AC.createOscillator(),side=i!==3;o.type='sawtooth';o.frequency.value=f;o.detune.value=k*dt;o.start(t+Math.random()/f);
     const gg=gn(side?.12+p[1]*.2:.45-p[1]*.2),pn=spn(side?k*p[2]:0);o.connect(gg);gg.connect(pn);pn.connect(hp);srcs.push(o);det.push(o.detune)});
   hp.connect(lp);lp2.connect(out);return{out,srcs,det,ens:.5,ek:'c'}}},
 {name:'LADDER',pn:['CUTOFF','EMPHASIS','CONTOUR','GLIDE'],build(f,p,t){
   // the classic three-oscillator mono: two saws (the second a few cents sharp) and a square an octave down, driven into a 24 dB ladder that CONTOUR
   // sweeps down from above on every note. EMPHASIS raises the peak and thins the bass, as on the real thing; near the top the filter whistles on its own
   const gt=p[3]>.02&&lastOn.t>0?p[3]*p[3]*.8:0,f0=lastOn.f,m=gn(.5),os=[vco('sawtooth',f,t),vco('sawtooth',f,t,6),vco('square',f/2,t,-3)];
   os.forEach((o,i)=>{const r=[1,1,.5][i],gg=gn([.48,.36,.17][i]);o.connect(gg);gg.connect(m);if(gt){o.frequency.setValueAtTime(f0*r,t);o.frequency.exponentialRampToValueAtTime(f*r,t+gt)}});
   const sh=AC.createWaveShaper();sh.curve=crv(2.4);m.connect(sh);
   const base=ctol(40*2**(p[0]*8.5)*Math.sqrt(f/220)),pk=Math.min(18000,base*2**(p[2]*5)),dec=.08+p[2]*.5,l1=flt('lowpass',base,.6),l2=flt('lowpass',base,.5+p[1]*p[1]*22),
     out=gn(1.18/(1+p[1]*.7+Math.max(0,p[1]-.7)*1.5)),fq=[l1.frequency,l2.frequency],srcs=[...os];
   if(p[1]>.85){const w=osc('sine',Math.min(12000,base),t),wg=gn((p[1]-.85)/.15*.16);w.connect(wg);wg.connect(out);fq.push(w.frequency);srcs.push(w)}  // the whistle: a sine at the cutoff
   fq.forEach(q=>{q.setValueAtTime(Math.min(18000,pk),t);q.setTargetAtTime(Math.min(18000,base),t+.005,dec/3)});
   sh.connect(l1);l1.connect(l2);l2.connect(out);return{out,srcs,det:os.map(o=>o.detune)}}},
 {name:'ORBIT',pn:['SWELL','BITE','DETUNE','HPF'],build(f,p,t){
   // sci-fi brass: two saws spread left and right (DETUNE pulls them apart), a 24 dB filter that opens over SWELL (up to 4 s) as far as BITE lets it,
   // settles a little and keeps breathing; vibrato that waits; HPF trims the bottom
   const sp=2+p[2]*16,a=vco('sawtooth',f,t,-sp),b=vco('sawtooth',f,t,sp),pa=spn(-.6),pb=spn(.6),m=gn(.42);a.connect(pa);b.connect(pb);pa.connect(m);pb.connect(m);
   const hp=flt('highpass',20*2**(p[3]*5.3),.7),lo=ctol(Math.max(80,f*.9)),hi=Math.max(lo*1.05,Math.min(16000,ctol(f*(2+p[1]*p[1]*24)))),sw=orbSw(p[0]),
     l1=flt('lowpass',lo,.7),l2=flt('lowpass',lo,1.3),out=gn(1.9),br=osc('sine',.35+Math.random()*.15,t),bg=gn(0),v=osc('sine',5.2,t),vg=gn(0);
   [l1,l2].forEach(q=>{q.frequency.setValueAtTime(lo,t);q.frequency.exponentialRampToValueAtTime(hi,t+sw);q.frequency.setTargetAtTime(lo+(hi-lo)*.6,t+sw,.5);bg.connect(q.detune)});
   bg.gain.setValueAtTime(0,t+sw);bg.gain.linearRampToValueAtTime(90,t+sw+1.5);br.connect(bg);
   vg.gain.setValueAtTime(0,t+.3);vg.gain.linearRampToValueAtTime(7,t+1.1);v.connect(vg);vg.connect(a.detune);vg.connect(b.detune);
   m.connect(hp);hp.connect(l1);l1.connect(l2);l2.connect(out);return{out,srcs:[a,b,v,br],det:[a.detune,b.detune]}}},
 {name:'VELVET',pn:['WARMTH','DETUNE','SWELL','SPREAD'],build(f,p,t){
   // big analog poly pad: two drifting free-running saws spread left and right + a sub saw, through a soft 24 dB filter that swells open, into the ensemble
   const dt=3+p[1]*16,sl=()=>(Math.random()-.5)*5,a=vco('sawtooth',f,t,-dt+sl()),b=vco('sawtooth',f,t,dt+sl()),c=vco('sawtooth',f/2,t,sl()),m=gn(.3),cg=gn(.45),L=spn(-p[3]*.85),R=spn(p[3]*.85);
   a.connect(L);b.connect(R);L.connect(m);R.connect(m);c.connect(cg);cg.connect(m);
   const base=ctol(120*2**(p[0]*6)),sw=.15+p[2]*p[2]*2.6,lp=flt('lowpass',base,1.6),l2=flt('lowpass',base,.6),out=gn(.91);
   [lp,l2].forEach(l=>{l.frequency.setValueAtTime(base*.5,t);l.frequency.linearRampToValueAtTime(Math.min(16000,base*3),t+sw);l.frequency.setTargetAtTime(Math.min(16000,base*1.8),t+sw,sw*.6)});
   const dr=osc('sine',.13+Math.random()*.1,t),dg=gn(3+p[1]*6),di=gn(-(3+p[1]*6));dr.connect(dg);dr.connect(di);dg.connect(a.detune);di.connect(b.detune);
   m.connect(lp);lp.connect(l2);l2.connect(out);return{out,srcs:[a,b,c,dr],det:[a.detune,b.detune,c.detune],ens:.55,ek:'e'}}},
 {name:'BRASS',pn:['BITE','SWELL','DETUNE','TONE'],build(f,p,t){
   // the big classic poly: two drifting oscillators per voice (saws, B a little sharp of A) into a 24 dB low-pass with its own envelope:
   // SWELL is its attack (up to 1.5 s), BITE how far it opens, TONE where it rests. A small scoop into each note, and the chorus on the output
   const dt=1.5+p[2]*12,os=[vco('sawtooth',f,t,-dt*.5),vco('sawtooth',f,t,dt*.5)],m=gn(.5);
   os.forEach(o=>{o.connect(m);o.frequency.setValueAtTime(f*.985,t);o.frequency.exponentialRampToValueAtTime(f,t+.06)});
   const base=ctol(Math.max(90,f*(.8+p[3]*3))),pk=Math.min(16000,base*(1.5+p[0]*p[0]*10)),A=1200*Math.log2(pk/base),at=.02+p[1]*p[1]*1.5,l1=flt('lowpass',base,.6),l2=flt('lowpass',base,.8+p[0]*1.4),out=gn(.97);
   [l1,l2].forEach(l=>{l.detune.setValueAtTime(0,t);l.detune.linearRampToValueAtTime(A,t+at);l.detune.setTargetAtTime(A*.55,t+at,.35)});  // the envelope moves the cutoff in octaves, as a control voltage does
   m.connect(l1);l1.connect(l2);l2.connect(out);return{out,srcs:os,det:os.map(o=>o.detune),ens:.7,ek:'c'}}},
 {name:'AURORA',pn:['ENSEMBLE','OCTAVE','BRIGHT','SPEED'],build(f,p,t){
   // drifting space: two saws a hair apart that wander away from each other (ENSEMBLE sets how far) with an octave above (OCTAVE), a filter that breathes
   // slowly (SPEED sets the pace, BRIGHT where it sits), a breath of air, and a wide three-line chorus that shimmers at SPEED
   const a=vco('sawtooth',f,t,-2),c=vco('sawtooth',f,t,2),b=vco('sawtooth',f*2,t,3),bg=gn(p[1]*.7),m=gn(.36);a.connect(m);c.connect(m);b.connect(bg);bg.connect(m);
   const lp=flt('lowpass',ctol(600*2**(p[2]*4.5)),.5),hp=flt('highpass',120,.5),out=gn(1.5),rate=.25*2**(p[3]*4.5),srcs=[a,c,b];m.connect(hp);hp.connect(lp);
   const br=AC.createOscillator(),bd=gn(500);br.setPeriodicWave(phw(Math.floor(Math.random()*12)));br.frequency.value=.04*2**(p[3]*3);br.start(t);br.connect(bd);bd.connect(lp.detune);try{lp.detune.automationRate='k-rate'}catch(_){}srcs.push(br);  // a breath this slow needs the filter worked out once a block, not every sample
   const ag=.02+p[2]*.03,n=nz(t),nh=flt('highpass',3000+p[2]*3000,.7),ng=gn(ag),nb=gn(ag*.6),mx=gn(1);n.connect(nh);nh.connect(ng);br.connect(nb);nb.connect(ng.gain);lp.connect(mx);ng.connect(mx);srcs.push(n);
   [-.8,0,.8].forEach((pp,i)=>{const d=AC.createDelay(.05);d.delayTime.value=.007+i*.0025;
     const l=osc('sine',rate*(1+i*.13),t),lg=gn(.0005+p[0]*.0035),l2=osc('sine',rate*5.7+i*.4,t),lg2=gn(p[0]*.0004);l.connect(lg);lg.connect(d.delayTime);l2.connect(lg2);lg2.connect(d.delayTime);
     const pn=spn(pp),gg=gn(.5);mx.connect(d);d.connect(gg);gg.connect(pn);pn.connect(out);srcs.push(l,l2)});
   return{out,srcs,det:[a.detune,c.detune,b.detune],dw:1+p[0]*6}}},
 {name:'ACID',pn:['CUTOFF','RESO','ENV MOD','DECAY'],build(f,p,t){
   // a bassline box: one free-running saw into a resonant low-pass swept by its envelope, overdriven, and the low cut that thins its bottom
   const leg=lastOn.t>0&&voices.some(v=>!v.off),o=vco('sawtooth',f,t);if(leg){o.frequency.setValueAtTime(lastOn.f,t);o.frequency.exponentialRampToValueAtTime(f,t+.06)}
   const base=ctol(60*2**(p[0]*7)*(f/110)**.3),pk=Math.min(18000,base*2**(1+p[2]*5.5)),dec=.04+p[3]*p[3]*1.2,l1=flt('lowpass',base,.7),l2=flt('lowpass',base,2+p[1]*p[1]*24),acc=leg?.4:1;
   [l1,l2].forEach(l=>{l.frequency.setValueAtTime(Math.min(18000,base+(pk-base)*acc),t);l.frequency.setTargetAtTime(Math.min(18000,base),t+.003,dec/3)});
   const sh=AC.createWaveShaper();sh.curve=acidCurve||(acidCurve=satCurve(4));const pre=gn(1.6),hc=flt('highpass',45,.5),out=gn(.45);
   o.connect(l1);l1.connect(l2);l2.connect(pre);pre.connect(sh);sh.connect(hc);hc.connect(out);return{out,srcs:[o],det:[o.detune]}}},
 {name:'HOOVER',pn:['DIVE','DETUNE','CHORUS','TONE'],build(f,p,t){
   const dv=p[0]*p[0]*1.6,dt=10+p[1]*40,m=gn(.3),R=[1,1,.5,.5,2],os=[];
   [-1,1,-.6,.7,0].forEach((k,i)=>{const o=vco(i===4?'square':'sawtooth',f*R[i],t,k*dt),gg=gn(i===4?.12:i>1?.35:.3);
     o.frequency.setValueAtTime(f*R[i]*2**(-dv),t);o.frequency.exponentialRampToValueAtTime(f*R[i],t+.06+p[0]*.25);o.connect(gg);gg.connect(m);os.push(o)});
   const lp=flt('lowpass',ctol(800*2**(p[3]*4.3)),.8),out=gn(2.2),dry=gn(1-p[2]*.4),srcs=[...os];m.connect(lp);lp.connect(dry);dry.connect(out);
   [-1,1].forEach((sd,i)=>{const d=AC.createDelay(.05);d.delayTime.value=.012+i*.005;const l=osc('sine',.6+i*.27,t),lg=gn(p[2]*.004),pn=spn(sd*.7),gg=gn(.6*p[2]);
     l.connect(lg);lg.connect(d.delayTime);lp.connect(d);d.connect(gg);gg.connect(pn);pn.connect(out);srcs.push(l)});
   return{out,srcs,det:os.map(o=>o.detune),off(tt,r){os.forEach((o,i)=>{const fq=o.frequency;
     if(fq.cancelAndHoldAtTime)fq.cancelAndHoldAtTime(tt);else{fq.cancelScheduledValues(tt);fq.setValueAtTime(f*R[i],tt)}fq.exponentialRampToValueAtTime(f*R[i]*2**(-.4-dv*.6),tt+r*1.3+.05)})}}}});
// engine library additions (engines 17–20): any slot can play them, picked with the yellow knob in the synths & presets menu
ENG.push(
 {name:'PLUCK',pn:['BRIGHT','DECAY','BODY','PICK'],build(f,p,t){
   // plucked string (Karplus-Strong), rendered into a buffer per note, then a wooden body: two low resonances and a presence peak
   const sr=AC.sampleRate,Np=Math.max(2,Math.round(sr/f)),s=.5-p[0]*.44,fb=.982+p[1]*.0172,len=Math.floor(sr*Math.min(4,.35+p[1]*p[1]*3.65));
   const buf=AC.createBuffer(1,len,sr),d=buf.getChannelData(0),e=new Float32Array(Np),c=.06+p[0]*p[0]*.9,off=Math.max(1,Math.floor(Np*(.05+p[3]*.42)));let lp=0;
   for(let i=0;i<Np;i++){lp+=((Math.random()*2-1)-lp)*c;e[i]=lp}
   for(let i=0;i<Np&&i<len;i++)d[i]=e[i]-e[(i+off)%Np]*.85;
   for(let i=Np;i<len;i++)d[i]=(d[i-Np]*(1-s)+d[i-Np+1]*s)*fb;
   const fo=Math.min(len,Math.floor(sr*.04));for(let i=0;i<fo;i++)d[len-1-i]*=i/fo;  // no click at the end of the buffer
   const src=AC.createBufferSource();src.buffer=buf;src.playbackRate.value=f*(Np-s)/sr;src.start(t);
   const hp=flt('highpass',55,.7),b1=AC.createBiquadFilter(),b2=AC.createBiquadFilter(),b3=AC.createBiquadFilter(),lpf=flt('lowpass',Math.min(16000,2500+p[0]*12000),.5),out=gn(1.3*Math.pow(f/131,.25));  // high strings decay faster, so they get a little more level
   [[b1,105,1.4,7],[b2,215,1.2,5],[b3,2600,.9,3]].forEach(([b,fr,q,gd])=>{b.type='peaking';b.frequency.value=fr;b.Q.value=q;b.gain.value=gd*p[2]});
   src.connect(hp);hp.connect(b1);b1.connect(b2);b2.connect(b3);b3.connect(lpf);lpf.connect(out);
   return{out,srcs:[src],det:src.detune?[src.detune]:[]}}},
 {name:'TINE',pn:['BARK','TINE','TREMOLO','TONE'],build(f,p,t){
   // electric piano: a sine carrier with a 1:1 modulator for the warm body and the bark, a high modulator for the metallic tine,
   // a natural decay, pickup drive, and a tremolo that swings between left and right
   const hi=Math.min(1,520/f),c=osc('sine',f,t),m=osc('sine',f,t),mg=gn(0),m2=osc('sine',f*14,t),m2g=gn(0),I=f*(.5+p[0]*3)*hi,I2=f*p[1]*6*hi;
   mg.gain.setValueAtTime(I,t);mg.gain.setTargetAtTime(I*.16,t+.004,.18+.35*(1-p[0]));m2g.gain.setValueAtTime(I2,t);m2g.gain.setTargetAtTime(0,t+.002,.025);
   m.connect(mg);mg.connect(c.frequency);m2.connect(m2g);m2g.connect(c.frequency);
   const amp=gn(1);amp.gain.setValueAtTime(1,t);amp.gain.setTargetAtTime(.3,t+.01,.9+1.6*Math.max(0,1-f/1500));
   const pre=gn(.7+p[0]*1.5),sh=AC.createWaveShaper();sh.curve=tineCurve||(tineCurve=satCurve(1.8));const lpf=flt('lowpass',Math.min(16000,700*2**(p[3]*4.3)),.5);
   c.connect(amp);amp.connect(pre);pre.connect(sh);sh.connect(lpf);
   const out=gn(.55),L=gn(.5),Rg=gn(.5),pl=spn(-.65),pr=spn(.65),lfo=osc('sine',4.3,t),lg=gn(p[2]*.5),inv=gn(-1);
   lpf.connect(L);lpf.connect(Rg);lfo.connect(lg);lg.connect(L.gain);lg.connect(inv);inv.connect(Rg.gain);L.connect(pl);Rg.connect(pr);pl.connect(out);pr.connect(out);
   return{out,srcs:[c,m,m2,lfo],det:[c.detune,m.detune,m2.detune]}}},
 {name:'BOOM',pn:['PUNCH','DRIVE','GLIDE','TONE'],build(f,p,t){
   // deep sub bass for hip-hop and trap: a sine that drops into its pitch (PUNCH), or glides from the last note while one is held (GLIDE),
   // then saturation so it is heard on small speakers. It is mono: a new note takes over from the one sounding.
   const prev=voices.filter(v=>!v.off&&v.t0!==t),gl=p[2]*p[2]*.6,slide=prev.length>0&&gl>.005;prev.forEach(v=>voiceOff(v,t,.05));
   const o=osc('sine',f,t),o2=osc('triangle',f,t),o2g=gn(.12),f0=slide?lastOn.f:f*2**(p[0]*2.4);
   [o,o2].forEach(x=>{x.frequency.setValueAtTime(f0,t);x.frequency.exponentialRampToValueAtTime(f,t+(slide?gl:.015+p[0]*.07))});
   const pre=gn(1+p[1]*p[1]*8),sh=AC.createWaveShaper();sh.curve=boomCurve||(boomCurve=satCurve(2.5));const lpf=flt('lowpass',ctol(Math.min(12000,140*2**(p[3]*6.2))),.7),out=gn(.56/(1+p[1]*.6));
   o.connect(pre);o2.connect(o2g);o2g.connect(pre);pre.connect(sh);sh.connect(lpf);lpf.connect(out);
   return{out,srcs:[o,o2],det:[o.detune,o2.detune]}}},
 {name:'MALLET',pn:['MATERIAL','HARDNESS','DECAY','TREMOLO'],build(f,p,t){
   // struck bar (modal synthesis): four sine partials at the bar's own ratios, each with its own decay.
   // MATERIAL moves from wood (marimba) through metal (vibraphone) to glass; HARDNESS is the mallet; TREMOLO is the vibraphone's motor
   const m=p[0],SETS=[[[1,3.99,10.65,0],[1,.32,.1,0],.45],[[1,4,10.1,16.6],[1,.28,.14,.05],2.6],[[1,2.76,5.4,8.93],[1,.5,.35,.2],1.7]],
     k=m<.5?0:1,u=m<.5?m*2:(m-.5)*2,A=SETS[k],B=SETS[k+1],dec=(A[2]+(B[2]-A[2])*u)*(.25+p[2]*1.75),out=gn(1),mix=gn(.55),srcs=[];
   for(let i=0;i<4;i++){const r=A[0][i]+(B[0][i]-A[0][i])*u,a=(A[1][i]+(B[1][i]-A[1][i])*u)*(i?.4+p[1]*1.2:1);if(a<.005||f*r>17000)continue;
     const o=osc('sine',f*r,t),e=gn(0),tc=dec/(1+i*1.6)/3;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(a,t+.001+.004*(1-p[1]));e.gain.setTargetAtTime(0,t+.005,tc);o.connect(e);e.connect(mix);srcs.push(o)}
   const n=nz(t),bp=flt('bandpass',Math.min(12000,f*4),1.2),ng=gn(0);ng.gain.setValueAtTime(p[1]*.5,t);ng.gain.setTargetAtTime(0,t,.004+.006*(1-p[1]));n.connect(bp);bp.connect(ng);ng.connect(mix);srcs.push(n);
   const trem=gn(1),lfo=osc('sine',5.5,t),lg=gn(p[3]*.45);lfo.connect(lg);lg.connect(trem.gain);mix.connect(trem);trem.connect(out);srcs.push(lfo);
   return{out,srcs,det:srcs.filter(x=>x.detune).map(x=>x.detune)}}});
ENG.push(
 {name:'GRAIN',pn:['POSITION','SIZE','DENSITY','SPRAY'],build(f,p,t){
   // granular: many tiny pieces of a sound, played over each other. It uses the sample loaded in this slot, or a built-in texture.
   const sm=slotSmp[BSL],buf=sm?sm.buf:grainTex(),D=buf.duration,out=gn(1.9),cs=AC.createConstantSource();cs.offset.value=0;cs.connect(out);cs.start(t);
   const size=.02+p[1]*p[1]*.42,rate=4+p[2]*p[2]*56,sp=p[3],base=f/261.63,pl=spn(-.55*sp),pr=spn(.55*sp);pl.connect(out);pr.connect(out);let alive=true,nt=t,k=0;
   const tick=()=>{if(!alive)return;const now=AC.currentTime;
     while(nt<now+.12){const u=clamp(p[0]+(Math.random()-.5)*sp*.35),st=Math.max(nt,now+.004),s=AC.createBufferSource(),g=AC.createGain(),pos=u*Math.max(0,D-size);
       s.buffer=buf;s.playbackRate.value=base*2**((Math.random()-.5)*sp*.4);N.pitchMod.connect(s.detune);s.onended=()=>{try{N.pitchMod.disconnect(s.detune)}catch(_){}};
       g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(.5,st+size*.5);g.gain.linearRampToValueAtTime(0,st+size);s.connect(g);g.connect(k++%2?pl:pr);s.start(st,pos);s.stop(st+size+.01);
       GRV.push({u,at:performance.now()+(st-now)*1000,d:size*1000});if(GRV.length>160)GRV.shift();nt+=1/rate*(1+(Math.random()-.5)*sp)}
     setTimeout(tick,40)};tick();
   return{out,srcs:[cs],det:[],off(tt,r){setTimeout(()=>alive=false,Math.max(0,(tt-AC.currentTime+r*1.6)*1000))},kill(){alive=false}}}},
 {name:'VOWEL',pn:['VOWEL','SIZE','BREATH','VIBRATO'],build(f,p,t){
   // formant synthesis: three detuned saws (a small choir) and breath through three band-pass formants that move from A to E, I, O and U
   const F=[[800,1150,2900],[350,2000,2800],[270,2140,2950],[450,800,2830],[325,700,2530]],G=[[1,.5,.25],[1,.35,.2],[1,.25,.2],[1,.4,.15],[1,.25,.1]],
     x=p[0]*4,i0=Math.min(3,Math.floor(x)),u=x-i0,sz=2**((.5-p[1])*.8),fm=k=>(F[i0][k]+(F[i0+1][k]-F[i0][k])*u)*sz,gm=k=>G[i0][k]+(G[i0+1][k]-G[i0][k])*u;
   const src=gn(1),os=[-9,0,8].map(d=>{const o=osc('sawtooth',f,t,d),g2=gn(.33);o.connect(g2);g2.connect(src);return o}),n=nz(t),nh=flt('highpass',1200,.5),ng=gn(p[2]*.6);n.connect(nh);nh.connect(ng);ng.connect(src);
   const vb=osc('sine',5.2,t),vd=gn(0);vd.gain.setValueAtTime(0,t);vd.gain.linearRampToValueAtTime(p[3]*p[3]*30,t+.6);vb.connect(vd);os.forEach(o=>vd.connect(o.detune));
   const out=gn(5.5*Math.pow(Math.max(1,f/262),.6));for(let k=0;k<3;k++){  // high notes sit above the formants, so they get a little more level
  const fr=Math.min(12000,fm(k)),b=flt('bandpass',fr,fr/(70+k*45)),g2=gn(gm(k));src.connect(b);b.connect(g2);g2.connect(out)}
   return{out,srcs:[...os,n,vb],det:os.map(o=>o.detune)}}},
 {name:'CHIP',pn:['WAVE','ARP','SPEED','SWEEP'],build(f,p,t){
   // 8-bit: a pulse at 12.5, 25 or 50 % width, a stepped triangle, or noise. ARP plays a fast chord from one key, SWEEP bends each note in
   const w=idx(p[0],5),out=gn(.55),crush=AC.createWaveShaper();crush.curve=triCurve||(triCurve=(()=>{const c=new Float32Array(1024);for(let i=0;i<1024;i++)c[i]=Math.round((i/511.5-1)*7.5)/7.5;return c})());
   let o;if(w<3){o=AC.createOscillator();o.setPeriodicWave(chipWave([.125,.25,.5][w]));o.frequency.value=f;o.start(t)}else if(w===3)o=osc('triangle',f,t);
   else{o=AC.createBufferSource();o.buffer=chipNoise();o.loop=true;o.playbackRate.value=Math.min(8,f/220);o.start(t)}
   const fq=o.frequency||o.playbackRate,f0=o.frequency?f:o.playbackRate.value;if(p[3]>.02){fq.setValueAtTime(f0*2**(p[3]*2),t);fq.exponentialRampToValueAtTime(f0,t+.03+p[3]*.18)}
   const A=[null,[0,12],[0,4,7,12],[0,3,7,12]][idx(p[1],4)];if(A){const st=1/(8+p[2]*52);for(let k=0;k<Math.min(900,10/st);k++)o.detune.setValueAtTime(A[k%A.length]*100,t+k*st)}
   if(w===3){o.connect(crush);crush.connect(out)}else o.connect(out);if(w===4)out.gain.value=.8;
   return{out,srcs:[o],det:[o.detune],arp:A,ast:A?1/(8+p[2]*52):0}}},
 {name:'FELT',pn:['TONE','DECAY','FELT','WOBBLE'],build(f,p,t){
   // soft piano, synthesized (no samples): eight partials with the slight stretch of real strings, each fading at its own rate,
   // a second string beating against the first, a felt hammer thump, and an optional tape wobble for lo-fi keys
   const B=.00035*Math.sqrt(f/261),hard=p[0],soft=p[2],dec=.5+p[1]*p[1]*7,mix=gn(1),srcs=[],det=[];
   for(let n=1;n<=8;n++){const fn=f*n*Math.sqrt(1+B*n*n);if(fn>16000)break;const a=(1/n**(1.7-hard*.9))*(n>1?1-soft*.55:1),o=osc('sine',fn,t),e=gn(0);
     e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(a,t+.002+soft*.008);e.gain.setTargetAtTime(a*.4,t+.01,.06+.12/n);e.gain.setTargetAtTime(0,t+.15,dec/(1+n*.55)*(1-soft*.35));o.connect(e);e.connect(mix);srcs.push(o);det.push(o.detune)}
   const o2=osc('sine',f,t,1.6),e2=gn(0);e2.gain.setValueAtTime(0,t);e2.gain.linearRampToValueAtTime(.4,t+.003);e2.gain.setTargetAtTime(.16,t+.01,.08);e2.gain.setTargetAtTime(0,t+.15,dec);o2.connect(e2);e2.connect(mix);srcs.push(o2);det.push(o2.detune);
   const n=nz(t),lp=flt('lowpass',500+hard*1800,.7),ng=gn(0);ng.gain.setValueAtTime(.2+soft*.25,t);ng.gain.setTargetAtTime(0,t+.002,.012);n.connect(lp);lp.connect(ng);ng.connect(mix);srcs.push(n);
   const lpf=flt('lowpass',Math.min(16000,1400+hard*7000*(1-soft*.55)),.5),out=gn(.45);mix.connect(lpf);lpf.connect(out);
   if(p[3]>.02){const w2=osc('sine',.55+Math.random()*.3,t),wg=gn(p[3]*14);w2.connect(wg);det.forEach(d=>wg.connect(d));srcs.push(w2)}
   return{out,srcs,det}}});
// engine library, second group (engines 25–28): BOW, REED, PRISM and BYTE each run one small worklet processor per note (NoteP in TAPE_SRC).
// A silent ConstantSource is srcs[0], so the voice code stops and cleans them up like any other voice; its end frees the processor
function wkNote(name,f,p,t,ch=1,x={}){const node=new AudioWorkletNode(AC,name,{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[ch],processorOptions:{f,p:[...p],t0:Math.round(t*AC.sampleRate),...x}}),
  cs=AC.createConstantSource();cs.offset.value=0;cs.start(t);return{node,cs,dt:node.parameters.get('detune'),
  off:tt=>node.port.postMessage({off:Math.round(tt*AC.sampleRate)}),kill:()=>{node.port.postMessage({end:1});try{node.disconnect()}catch(_){}}}}
const wkFall=(f,t)=>ENG[0].build(f,[.3,.2,.6,.2],t);  // if the worklet could not load, a plain CLUSTER voice plays instead
ENG.push(
 {name:'BOW',pn:['PRESSURE','POSITION','BODY','VIBRATO'],build(f,p,t){if(!WK)return wkFall(f,t);
   // bowed string (worklet 'bow'), then a wooden body: four resonances that BODY brings in, and a delayed vibrato on the pitch
   const w=wkNote('bow',f,p,t),hp=flt('highpass',Math.max(40,f*.5),.6),lp=flt('lowpass',9000-p[2]*3500,.5),out=gn(2);let n=hp;w.node.connect(hp);w.cs.connect(out);
   [[275,1.4,7],[460,1.3,4],[1150,1.1,-3],[2700,.9,5]].forEach(([fr,q,gd])=>{const b=AC.createBiquadFilter();b.type='peaking';b.frequency.value=fr;b.Q.value=q;b.gain.value=gd*p[2];n.connect(b);n=b});
   n.connect(lp);lp.connect(out);
   const vb=osc('sine',5.1+Math.random()*.5,t),vd=gn(0),dep=p[3]*p[3]*28;vd.gain.setValueAtTime(0,t);vd.gain.setValueAtTime(0,t+.3);vd.gain.linearRampToValueAtTime(dep,t+.9);vb.connect(vd);vd.connect(w.dt);
   return{out,srcs:[w.cs,vb],det:[w.dt],off:w.off,kill:w.kill}}},
 {name:'REED',pn:['BREATH','PIPE','NOISE','VIBRATO'],fmt:[v=>v>.9?'OVER':pct(v),v=>v<.08?'FLUTE':v>.92?'CLARINET':pct(v)],build(f,p,t){if(!WK)return wkFall(f,t);
   // flute and clarinet (worklet 'reed'), then a high cut that follows the pitch
   const w=wkNote('reed',f,p,t),hp=flt('highpass',Math.max(50,f*.4),.6),lp=flt('lowpass',Math.min(16000,2500+f*10),.5),out=gn(1.05);w.node.connect(hp);hp.connect(lp);lp.connect(out);w.cs.connect(out);
   return{out,srcs:[w.cs],det:[w.dt],off:w.off,kill:w.kill}}},
 {name:'PRISM',pn:['TILT','STRETCH','ODD/EVEN','SHIMMER'],fmt:[null,v=>Math.abs(v-.5)<.04?'PURE':(v>.5?'+':'−')+Math.round(Math.abs(v-.5)*200),v=>v<.04?'ODD':v>.96?'EVEN':pct(v)],build(f,p,t){if(!WK)return wkFall(f,t);
   // additive (worklet 'prism'): 32 partials in stereo
   const w=wkNote('prism',f,p,t,2),out=gn(2.07);w.node.connect(out);w.cs.connect(out);return{out,srcs:[w.cs],det:[w.dt],off:w.off,kill:w.kill}}},
 {name:'BYTE',pn:['FORMULA','BITS','SHIFT','RATE'],fmt:[v=>BYTEN[idx(v,8)],v=>(8-idx(v,8))+' BIT',v=>''+idx(v,8),v=>['1/4','1/8','1/16','1/32'][idx(v,4)]],build(f,p,t){if(!WK)return wkFall(f,t);
   // formula patterns (worklet 'byte'), tuned to the note and stepped at the tempo
   const w=wkNote('byte',f,p,t,1,{bpm:S.bpm}),lp=flt('lowpass',11000,.5),out=gn(1.35);w.node.connect(lp);lp.connect(out);w.cs.connect(out);
   return{out,srcs:[w.cs],det:[w.dt],off:w.off,kill:w.kill}}});
// engine library, third group (engines 29–32): SPIRAL, CHAOS, TALK and BOWL, also one worklet processor per note
// TALK listens to the mic or a tape track: one shared analysis bank per source (TALKIN.an), opened on the first TALK note.
// The mic closes again after 30 s without a TALK note that uses it
const TALKIN={an:[],mic:null,st:null,used:0,opening:false},TALKV={env:null,at:0,s:new Float32Array(16)};
function talkSrc(src){let an=TALKIN.an[src];if(!an){an=TALKIN.an[src]=new AudioWorkletNode(AC,'talkan',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[16],channelCount:1,channelCountMode:'explicit'});
    if(src&&tape)tape.connect(an,src-1,0)}
  if(!src){TALKIN.used=AC.currentTime;if(!TALKIN.mic&&!TALKIN.opening){TALKIN.opening=true;aSess('play-and-record');openInput().then(st=>{TALKIN.st=st;TALKIN.mic=AC.createMediaStreamSource(st);TALKIN.mic.connect(an);TALKIN.opening=false;
      const iv=setInterval(()=>{if(AC.currentTime-TALKIN.used>30&&!voices.some(v=>!v.off&&v.e.talkMic)){clearInterval(iv);try{TALKIN.mic.disconnect()}catch(_){}TALKIN.st.getTracks().forEach(x=>x.stop());TALKIN.mic=TALKIN.st=null;aSess('playback')}},5000)})
    .catch(()=>{TALKIN.opening=false;status('TALK needs the microphone: allow it, or pick a tape track as the SOURCE')})}}
  return an}
ENG.push(
 {name:'SPIRAL',pn:['RATE','DIRECTION','WIDTH','TONE'],fmt:[v=>(16*Math.pow(2,-v*5)).toFixed(v>.6?1:0)+'S',v=>Math.abs(v-.5)<.04?'STILL':v>.5?'UP':'DOWN'],build(f,p,t){if(!WK)return wkFall(f,t);
   // endless glissando (worklet 'spiral')
   const w=wkNote('spiral',f,p,t),lp=flt('lowpass',Math.min(16000,3000+p[3]*9000),.5),out=gn(1.8);w.node.connect(lp);lp.connect(out);w.cs.connect(out);return{out,srcs:[w.cs],det:[w.dt],off:w.off,kill:w.kill}}},
 {name:'CHAOS',pn:['CHAOS','SHAPE','TONE','SPREAD'],build(f,p,t){if(!WK)return wkFall(f,t);
   // a chaotic oscillator (worklet 'chaos'), in stereo
   const w=wkNote('chaos',f,p,t,2),lp=flt('lowpass',Math.min(16000,600*Math.pow(2,p[2]*5)),.6),out=gn(2.1);w.node.connect(lp);lp.connect(out);w.cs.connect(out);return{out,srcs:[w.cs],det:[w.dt],off:w.off,kill:w.kill}}},
 {name:'TALK',pn:['SOURCE','NOISE','FORMANT','SMOOTH'],fmt:[v=>idx(v,5)?'TRACK '+idx(v,5):'MIC',null,v=>Math.abs(v-.5)<.04?'0':(v>.5?'+':'−')+Math.round(Math.abs(v-.5)*200)],build(f,p,t){if(!WK)return wkFall(f,t);
   // vocoder (worklets 'talkan' and 'talk'): the mic or a tape track shapes a buzzing carrier at the note's pitch
   const src=idx(p[0],5),an=talkSrc(src),node=new AudioWorkletNode(AC,'talk',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:16,channelCountMode:'explicit',channelInterpretation:'discrete',
     processorOptions:{f,p:[...p],t0:Math.round(t*AC.sampleRate)}}),cs=AC.createConstantSource(),out=gn(1.2);cs.offset.value=0;cs.start(t);an.connect(node);node.connect(out);cs.connect(out);
   node.port.onmessage=e=>{TALKV.env=e.data.env;TALKV.at=performance.now()};const dt=node.parameters.get('detune');
   return{out,srcs:[cs],det:[dt],talkMic:!src,off:tt=>node.port.postMessage({off:Math.round(tt*AC.sampleRate)}),kill:()=>{node.port.postMessage({end:1});try{an.disconnect(node)}catch(_){}try{node.disconnect()}catch(_){}}}}},
 {name:'BOWL',pn:['STRIKE','RUB','BEAT','GONG'],build(f,p,t){if(!WK)return wkFall(f,t);
   // singing bowl and gong (worklet 'bowl'), in stereo; letting go stops the rub and the bowl rings on through the release
   const w=wkNote('bowl',f,p,t,2),hp=flt('highpass',Math.max(30,f*.5),.6),out=gn(.7);w.node.connect(hp);hp.connect(out);w.cs.connect(out);return{out,srcs:[w.cs],det:[w.dt],off:w.off,kill:w.kill}}});
// engine library, fourth group (engines 33–38): TABLE, SYNC, KINK and FUZZ run one worklet processor per note like the groups above;
// RING and BELLOWS are made of plain oscillators
const fsec=x=>x<1?x.toFixed(2).slice(1):x<10?x.toFixed(1):Math.round(x)+'',tblMot=v=>{const m=(v-.5)*2,mu=(Math.abs(m)-.04)/.96;return Math.abs(m)<.04?'STILL':m<0?'ENV '+fsec(.04*2**((1-mu)*6.5))+'S':'LFO '+fsec(.06*2**(mu*5.5))+'HZ'};
const RINGR=[0,.5,1,1.41,1.5,2,2.41,2.76,3,3.14,3.5,4,4.23,5,5.4,7],ringHz=v=>{const m=(v-.5)*2;return Math.abs(m)<.04?0:Math.sign(m)*60*((Math.abs(m)-.04)/.96)**2};
const BELN=['HARMONICA','CLARINET','BANDONEON','OBOE','ORGAN','MASTER'],BELR=[[0,1,0],[0,1,0],[1,1,0],[0,1,1],[1,0,1],[1,1,1]],BELW=[];
function belWave(h){if(BELW[h])return BELW[h];const N=48,re=new Float32Array(N),im=new Float32Array(N),D=h?.44:.3;for(let n=1;n<N;n++)im[n]=Math.sin(n*Math.PI*D)/Math.pow(n,.9)*Math.exp(-n/(h?18:30));return BELW[h]=AC.createPeriodicWave(re,im)}
ENG.push(
 {name:'TABLE',pn:['SET','POSITION','MOTION','WARP'],fmt:[v=>TBLN[idx(v,8)],null,tblMot],build(f,p,t){if(!WK)return wkFall(f,t);
   // wavetable (worklet 'table')
   const w=wkNote('table',f,p,t),out=gn(1.4);w.node.connect(out);w.cs.connect(out);return{out,srcs:[w.cs],det:[w.dt],off:w.off,kill:w.kill}}},
 {name:'SYNC',pn:['SYNC','SWEEP','DETUNE','TONE'],fmt:[v=>'×'+(2**(v*3)).toFixed(1)],build(f,p,t){if(!WK)return wkFall(f,t);
   // hard sync (worklet 'sync'), in stereo, driven a little into a 24 dB low-pass for TONE that follows the pitch a little
   const fc=ctol(Math.min(16000,900*2**(p[3]*4.2)*(f/220)**.35)),sh=AC.createWaveShaper(),pg=gn(.75),lp=flt('lowpass',fc,.8),l2=flt('lowpass',fc*1.3,.5),out=gn(1.3);sh.curve=crv(1.4);
   const w=wkNote('sync',f,p,t,2);w.node.connect(sh);sh.connect(pg);pg.connect(lp);lp.connect(l2);l2.connect(out);w.cs.connect(out);return{out,srcs:[w.cs],det:[w.dt],off:w.off,kill:w.kill}}},
 {name:'KINK',pn:['SHAPE','DEPTH','DECAY','RESO'],fmt:[v=>KINKN[idx(v,4)],null,v=>v>.97?'HOLD':fsec(.03*2**(v*8))+'S'],build(f,p,t){if(!WK)return wkFall(f,t);
   // phase distortion (worklet 'kink')
   const w=wkNote('kink',f,p,t),out=gn(1.4);w.node.connect(out);w.cs.connect(out);return{out,srcs:[w.cs],det:[w.dt],off:w.off,kill:w.kill}}},
 {name:'RING',pn:['RATIO','MIX','FINE','DECAY'],fmt:[v=>idx(v,16)?'×'+RINGR[idx(v,16)]:'FIXED',null,v=>{const h=ringHz(v);return h?(h>0?'+':'−')+(Math.abs(h)<10?Math.abs(h).toFixed(1):Math.round(Math.abs(h)))+'HZ':'0'},v=>v>.97?'HOLD':fsec(.05*2**(v*7))+'S'],build(f,p,t){
   // ring modulator: a triangle at the note times a sine at RATIO × the note, plus FINE in hertz, which does not follow the note (slow
   // beating near the middle, a robot voice further out; FIXED leaves only FINE). MIX goes from the plain triangle to only the ring,
   // DECAY is how long the ring lasts before the plain triangle is left
   // as a diode ring of the time: free-running oscillators, the product softly clipped, and a little of the triangle leaking through it
   const r=RINGR[idx(p[0],16)],hz=ringHz(p[2]),mf=f*r+hz,c=vco('triangle',f,t),m=vco('sine',mf,t,0,vst(Math.max(1,Math.abs(mf)),t)),rg=gn(0),ro=gn(0),dr=gn(1-p[1]),lp=flt('lowpass',ctol(Math.min(16000,f*24)),.5),out=gn(1.5);
   const dio=AC.createWaveShaper(),dg=gn(.83),lk=gn(.04);dio.curve=crv(1.6);m.connect(rg.gain);c.connect(rg);rg.connect(dio);dio.connect(dg);dg.connect(ro);c.connect(lk);lk.connect(ro);c.connect(dr);ro.connect(lp);dr.connect(lp);lp.connect(out);
   ro.gain.setValueAtTime(p[1],t);if(p[3]<=.97)ro.gain.setTargetAtTime(0,t+.005,.05*2**(p[3]*7)/6.9);
   return{out,srcs:[c,m],det:r?[c.detune,m.detune]:[c.detune]}}},
 {name:'FUZZ',pn:['PICKUP','FUZZ','FEEDBACK','TONE'],fmt:[v=>v<.06?'NECK':v>.94?'BRIDGE':pct(v)],build(f,p,t){if(!WK)return wkFall(f,t);
   // electric guitar (worklet 'fuzz'), then a speaker cabinet: a low cut, a little thump, and a high cut that TONE opens
   const w=wkNote('fuzz',f,p,t),hp=flt('highpass',80,.7),th=AC.createBiquadFilter(),lp=flt('lowpass',1500*2**(p[3]*2.3),.9),l2=flt('lowpass',9000,.5),out=gn(1.3);
   th.type='peaking';th.frequency.value=120;th.Q.value=1;th.gain.value=3;w.node.connect(hp);hp.connect(th);th.connect(lp);lp.connect(l2);l2.connect(out);w.cs.connect(out);
   return{out,srcs:[w.cs],det:[w.dt],off:w.off,kill:w.kill}}},
 {name:'BELLOWS',pn:['REGISTER','MUSETTE','BELLOWS','SHAKE'],fmt:[v=>BELN[idx(v,6)],v=>v<.03?'DRY':(v*7).toFixed(1)+'HZ'],build(f,p,t){
   // accordion and harmonica: free reeds (a soft pulse wave) in the REGISTER's ranks (16' an octave down, 8', 4' an octave up).
   // MUSETTE adds two more reeds a few beats a second sharp and flat, the same beat all over the keyboard; BELLOWS is how the air
   // comes in (a slower start, a swell, and breath and brightness that follow the pressure); SHAKE pulses the bellows
   const rg=idx(p[0],6),hm=!rg,R=BELR[rg],wv=belWave(hm?1:0),mix=gn(.3),srcs=[],det=[],bt=p[1]*7,B=p[2];let e2=0;
   const add=(fr,c,a)=>{const o=osc(wv,fr,t,c),og=gn(a);o.connect(og);og.connect(mix);srcs.push(o);det.push(o.detune);e2+=a*a};
   if(R[0])add(f/2,0,.7);if(R[1])add(f,0,1);if(R[2])add(f*2,0,.5);
   if(bt>.2){const mf=R[1]?f:R[2]?f*2:f/2,c=Math.min(30,1200*Math.log2(1+bt/mf)),a=.8*Math.min(1,p[1]*4);add(mf,c,a);add(mf,-c,a)}
   mix.gain.value=.45/Math.sqrt(e2);  // every register at the same level
   const atk=.012+B*B*.22,pg=gn(0),fe=Math.min(16000,f*(hm?7:12)),lp=flt('lowpass',fe,.6),bd=AC.createBiquadFilter(),tr=gn(1),out=gn(1.8);
   pg.gain.setValueAtTime(0,t);pg.gain.linearRampToValueAtTime(1-B*.25,t+atk);pg.gain.setTargetAtTime(1,t+atk,.3+B*1.2);
   lp.frequency.setValueAtTime(fe*(1-.65*B),t);lp.frequency.setTargetAtTime(fe,t,(atk+.02)*(1+B*3));
   bd.type='peaking';bd.frequency.value=hm?1700:950;bd.Q.value=hm?1.3:.9;bd.gain.value=hm?6:3;
   if(p[3]>.02){const dep=p[3]*.7,lf=osc('sine',5.2+p[3]*2.6,t),lg=gn(dep*.5);tr.gain.value=1-dep*.5;lf.connect(lg);lg.connect(tr.gain);srcs.push(lf)}
   if(B>.02||hm){const n=nz(t),bp=flt('bandpass',Math.min(6000,Math.max(900,f*3)),1.2),ng=gn((hm?.05:.025)+B*.04);n.connect(bp);bp.connect(ng);ng.connect(pg);srcs.push(n)}
   mix.connect(pg);pg.connect(lp);lp.connect(bd);bd.connect(tr);tr.connect(out);return{out,srcs,det}}});
// a built-in texture for GRAIN when the slot has no sample: a soft chord that swells, with a little breath
function grainTex(){if(grainTexB)return grainTexB;const sr=AC.sampleRate,n=sr*3,b=AC.createBuffer(1,n,sr),d=b.getChannelData(0);let lp=0;
  for(let i=0;i<n;i++){const t=i/sr;let v=0;[1,1.5,2,2.5,3,4].forEach((m,k)=>v+=Math.sin(2*Math.PI*261.63*m*t+k)*(.5+.5*Math.sin(t*(1.3+k*.7)+k))/(k+1.5));lp+=((Math.random()*2-1)-lp)*.05;d[i]=(v*.5+lp*.6)*Math.min(1,t*8,(3-t)*8)}
  let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=.9/pk;return grainTexB=b}
function chipWave(dt){if(chipW[dt])return chipW[dt];const N=64,re=new Float32Array(N),im=new Float32Array(N);for(let k=1;k<N;k++)re[k]=2/(k*Math.PI)*Math.sin(k*Math.PI*dt);return chipW[dt]=AC.createPeriodicWave(re,im)}
function chipNoise(){if(chipNz)return chipNz;const n=32767,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let r=1;for(let i=0;i<n;i++){const bit=((r>>0)^(r>>1))&1;r=(r>>1)|(bit<<14);d[i]=r&1?.8:-.8}return chipNz=b}
const slotSmp=Array(16).fill(null);
