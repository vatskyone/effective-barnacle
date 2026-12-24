/* ── FX rack: DRIVE → CHORUS → DELAY → REVERB on the master bus ── */
const GTR=['1/4','1/8','1/16','1/32'],rkO=()=>S.rkB?S.rkOn2:S.rkOn,fltLp=v=>v<.5?80*2**(v/.5*8):20000,fltHp=v=>v>.5?20*2**((v-.5)/.5*9.4):20;
const SATT=['TAPE','TUBE','FUZZ'];
const DLYD=[[.25,'1/16'],[1/3,'1/8T'],[.5,'1/8'],[2/3,'1/4T'],[.75,'1/8.'],[1,'1/4'],[1.5,'1/4.'],[2,'1/2']];
const rkDiv=v=>DLYD[idx(v,8)],rkDecay=v=>.5+v*v*5.5,rkRate=v=>.08*2**(v*6.2);
const satF=(ty,x)=>ty===0?Math.tanh(x):ty===1?(x>=0?Math.tanh(x):-.7*Math.tanh(-x/.7)):x/Math.pow(1+Math.pow(Math.abs(x)*1.15,6),1/6);
const rkPre=p=>(1+p[0]*p[0]*30)*[1,1,2.5][idx(p[1],3)];
const satCv=[],mkSat=ty=>{const c=new Float32Array(4096);for(let i=0;i<4096;i++)c[i]=satF(ty,(i/2047.5-1)*4);return c};
let loopCv;
function vintIR(ctx,dec,tone,spr){const sr=ctx.sampleRate,RT=rkDecay(dec),len=Math.floor(sr*Math.min(6.5,RT*1.1+.15)),b=ctx.createBuffer(2,len,sr),
    lpc=1-Math.exp(-2*Math.PI*(1100*2**(tone*3.8))/sr),hpc=1-Math.exp(-2*Math.PI*150/sr),cl=Math.floor(sr*.026),fade=Math.floor(sr*.05);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch),Tp=.029+ch*.0047,step=Math.floor(Tp*sr);
    for(let i=0;i<len;i++){const u=i/sr;d[i]=(Math.random()*2-1)*Math.exp(-6.9*u/RT)*(1-spr*.65)*Math.min(1,u/.006)}
    if(spr>0)for(let k=0;k*step<len;k++){const st=k*step+Math.floor(sr*.003),A=spr*Math.exp(-6.9*k*Tp/RT)*(k?1.6:2.4);let ph=Math.random()*6;
      for(let j=0;j<cl&&st+j<len;j++){const v=j/cl,f=4200*Math.pow(140/4200,v);ph+=2*Math.PI*f/sr;d[st+j]+=A*Math.sin(ph)*Math.sin(Math.PI*v)*(1+.5*(Math.random()-.5)*Math.min(1,k/6))}}
    let lp=0,lp2=0;for(let i=0;i<len;i++){lp+=(d[i]-lp)*lpc;lp2+=(lp-lp2)*hpc;d[i]=(lp-lp2)*(i>len-fade?(len-i)/fade:1)}}
  return b}
/* ── the FX rack: 8 slots on the master bus in a chain, bank A (slots A1–A4) then bank B (B1–B4). Each slot holds any effect of the
   library FXL; Shift + FX opens the FX MENU to pick them. An effect has 4 knobs, 4 more with SHIFT (null where it has none), presets
   (the first is INIT, its defaults), and builds its own unit: u.in → … → u.out, set by u.apply(p,on,T,V,imm) from its 8 values,
   on = switched on, T = a smoothed setter, V = vintage character (SYSTEM › SOUND › FX CHARACTER). A unit that rings on (delay,
   reverb, shimmer) feeds its effect through a send, so the tail keeps ringing after it is switched off. Old saves held the first
   8 effects in this order, with 4 values each; rkFix fills in the rest. ── */
const FXSL=['A1','A2','A3','A4','B1','B2','B3','B4'];
const rkTy=i=>S.rks[i]|0,rkArr=i=>i<4?S.rk[i]:S.rk2[i-4],rkIsOn=i=>i<4?S.rkOn[i]:S.rkOn2[i-4];
const TRR=['1/2','1/4','1/8','1/16','1/4T','1/8T'],TRB=[2,1,.5,.25,2/3,1/3],FRT=['1 BAR','1/2','1/4','1/8','1/16'],FRB=[.25,.5,1,2,4],STG=[4,6,8,12];
const fxDb=v=>{const x=Math.round((v-.5)*24);return(x>0?'+':'')+x+'dB'},fxG=v=>10**((v-.5)*24/20),fxHz=f=>f<1000?Math.round(f)+'Hz':(f/1000).toFixed(1)+'k';
const onf=v=>v>.5?'ON':'OFF',semis=v=>Math.round((v-.5)*24);
// a tempo-locked LFO (GATE, TREMOLO): rebuilt when its rate changes, started on a beat so it swings with the music
function beatOsc(ctx,u,f,dst){const k=f.toFixed(4);if(u.key===k)return;u.key=k;if(u.lfo){try{u.lfo.stop()}catch(_){}u.lfo.disconnect()}
  const o=new OscillatorNode(ctx,{frequency:f});o.connect(dst);let st=ctx.currentTime;if(ctx===AC){const bn=beatNow(),bd=60/S.bpm/bn.r;st+=(Math.ceil(bn.b)-bn.b)*bd}o.start(st);u.lfo=o}
// a rising sawtooth (half: started half a turn on), for the pitch shifter's two delay taps
const SAWW=new WeakMap();function sawW(ctx,half){let m=SAWW.get(ctx);if(!m)SAWW.set(ctx,m={});if(!m[half]){const n=48,re=new Float32Array(n),im=new Float32Array(n);
  for(let j=1;j<n;j++)im[j]=half?-2/Math.PI/j:2/Math.PI*(j%2?1:-1)/j;m[half]=new PeriodicWave(ctx,{real:re,imag:im,disableNormalization:true})}return m[half]}
/* the pitch shifter: two delay taps whose delay sweeps down (pitch up) or up (pitch down) like a saw, half a turn apart, each faded
   in and out over its sweep so the jumps back are never heard (the way the first digital pitch shifters worked). w = the window in s */
function pshift(ctx,H){const{G,D,cn}=H,u={in:G(1),out:G(1),o:[]},cv=new Float32Array(257);for(let i=0;i<257;i++)cv[i]=Math.sin(Math.PI*i/256);
  [0,1].forEach(h=>{const o=new OscillatorNode(ctx,{frequency:1});o.setPeriodicWave(sawW(ctx,h));const dg=G(0),d=D(.3),sh=new WaveShaperNode(ctx,{curve:cv}),vg=G(0);
    d.delayTime.value=.05;cn(o,dg,d.delayTime);cn(o,sh,vg.gain);cn(u.in,d,vg,u.out);o.start();u.o.push({o,dg,d});H.srcs.push(o)});
  u.set=(r,w,T)=>{const f=Math.max(.02,Math.abs(r-1)/w),s=r>1?-1:1;u.o.forEach(x=>{T(x.o.frequency,f);T(x.dg.gain,s*w/2);T(x.d.delayTime,w/2+.002)})};return u}
// VINYL's surface: sparse clicks and pops of random size over a faint hiss, 4 s long and looped (made once per audio context)
const CRKB=new WeakMap();function crackB(ctx){let b=CRKB.get(ctx);if(b)return b;const sr=ctx.sampleRate,n=sr*4;b=new AudioBuffer({length:n,sampleRate:sr});const d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*.02;for(let k=0;k<90;k++){const at=Math.floor(Math.random()*(n-400)),a=(Math.random()<.15?.9:.35)*(Math.random()*.7+.3)*(Math.random()<.5?-1:1),L=4+Math.floor(Math.random()*(Math.random()<.2?120:24));
    for(let j=0;j<L;j++)d[at+j]+=a*Math.exp(-j/(L/4))*(j%2?-.6:1)}CRKB.set(ctx,b);return b}
// the drawings share this: an effect's own picture, between the slot boxes and the ON / OFF line
const fxPicEQ={f:new Float32Array(120),m:new Float32Array(120),ph:new Float32Array(120)};for(let i=0;i<120;i++)fxPicEQ.f[i]=20*1000**(i/119);
const FXL=[
 {n:'DRIVE',s:'TAPE, VALVE OR FUZZ SATURATION',k:['DRIVE','TYPE','TONE','MIX','LOW CUT','LOW','PRESENCE','OUTPUT'],f:[0,v=>SATT[idx(v,3)],0,0,v=>fxHz(18*2**(v*4)),fxDb,fxDb,fxDb],
  d:[.35,0,.6,1,0,.5,.5,.5],pre:[['INIT'],['WARM TAPE',[.25,0,.45,1,0,.6,.45,.5]],['VALVE PUSH',[.5,.4,.6,.8,.1,.5,.6,.5]],['FUZZ WALL',[.8,.9,.5,.7,.25,.45,.55,.42]]],
  b(ctx,{G,F,cn}){const u={in:G(1),out:G(1),dry:G(1),pre:G(.25),bump:F('peaking',95,.8),lo:F('lowshelf',120),pr:F('peaking',3000,.8),sh:new WaveShaperNode(ctx,{oversample:'4x'}),hp:F('highpass',18),lp:F('lowpass',12000),post:G(1),wet:G(0),ty:-1};
    cn(u.in,u.dry,u.out);cn(u.in,u.pre,u.bump,u.sh,u.hp,u.lo,u.pr,u.lp,u.post,u.wet,u.out);
    // vintage: TAPE gets the head bump of a tape machine, TUBE a little of it, before the curve
    u.apply=(p,on,T,V)=>{const ty=idx(p[1],3),pre=rkPre(p),m=on?p[3]:0;if(u.ty!==ty){u.ty=ty;u.sh.curve=satCv[ty]||(satCv[ty]=mkSat(ty))}T(u.bump.gain,V?[3,1.5,0][ty]:0);
      T(u.pre.gain,pre/4);T(u.post.gain,Math.pow(pre,-.8)*fxG(p[7]));T(u.lp.frequency,1200*2**(p[2]*4));T(u.hp.frequency,18*2**(p[4]*4));T(u.lo.gain,(p[5]-.5)*24);T(u.pr.gain,(p[6]-.5)*24);
      T(u.wet.gain,m);T(u.dry.gain,1-m)};return u},
  dr(t,p,c,vy){const ty=idx(p[1],3),k=rkPre(p);plot(u=>vy-Math.sin(u*6.283*2+t*2)*18,24,W-24,'rgba(255,255,255,.18)');
    plot(u=>vy-satF(ty,Math.sin(u*6.283*2+t*2)*.3*k)*Math.min(1,.6+.4/Math.sqrt(k))*20,24,W-24,c,1.5,300)}},
 {n:'CHORUS',s:'BUCKET-BRIGADE CHORUS, THREE VOICES',k:['RATE','DEPTH','WIDTH','MIX','DELAY','TONE','FEEDBK','VIBRATO'],f:[v=>rkRate(v).toFixed(2)+'Hz',0,0,0,v=>(2+v*28.6).toFixed(1)+'ms',0,0,onf],
  d:[.3,.5,.8,.5,.35,.5,0,0],pre:[['INIT'],['ENSEMBLE',[.4,.35,1,.6,.25,.5,0,0]],['SLOW DETUNE',[.1,.7,.6,.5,.45,.45,0,0]],['VIBRATO',[.55,.5,.3,1,.2,.5,0,1]]],
  b(ctx,{G,F,D,PN,O,cn}){const u={in:G(1),out:G(1),dry:G(1),wet:G(0),sh:new WaveShaperNode(ctx),lp:F('lowpass',20000,.5),lfo:[],dep:[],pan:[],dl:[],fb:[]};
    cn(u.in,u.dry,u.out);cn(u.wet,u.sh,u.lp,u.out);
    // three modulated voices 120° apart, spread left / centre / right. Vintage: bucket-brigade, the delayed voices darker and softly saturated
    for(let k=0;k<3;k++){const ph=k*2.0944,pw=new PeriodicWave(ctx,{real:[0,Math.sin(ph)],imag:[0,Math.cos(ph)],disableNormalization:true}),o=O(.5,pw),dg=G(.002),dl=D(.06),pn=PN(k-1),fb=G(0);
      dl.delayTime.value=.012;cn(o,dg,dl.delayTime);cn(u.in,dl,pn,u.wet);cn(dl,fb,dl);u.lfo.push(o);u.dep.push(dg);u.pan.push(pn);u.dl.push(dl);u.fb.push(fb)}
    u.apply=(p,on,T,V)=>{const m=on?p[3]:0,dep=.0005+p[1]*.0065,base=Math.max(.002+p[4]*.0286,dep+.0006);if(u.v!==V){u.v=V;u.sh.curve=V?FXT.a:null}
      u.lfo.forEach(o=>T(o.frequency,rkRate(p[0])));u.dep.forEach(g=>T(g.gain,dep));u.dl.forEach(d=>T(d.delayTime,base));u.fb.forEach(g=>T(g.gain,p[6]*.6));
      u.pan[0].pan.value=-p[2];u.pan[2].pan.value=p[2];T(u.lp.frequency,Math.min(20000,(V?7000:20000)*2**((p[5]-.5)*3)));
      T(u.wet.gain,m*.55);T(u.dry.gain,(1-m*.35)*(on&&p[7]>.5?0:1))};return u},
  dr(t,p,c,vy){const r=rkRate(p[0]);for(let k=0;k<3;k++)plot(u=>vy+(k-1)*(4+p[2]*9)+Math.sin(u*6.283*2.5+t*r*3+k*2.094)*(2+p[1]*9),24,W-24,TC[k===1?2:k],1.2)}},
 {n:'DELAY',s:'TAPE ECHO, PING-PONG, ON THE BEAT',k:['TIME','FEEDBK','AGE','MIX','STEREO','FREE TIME','WOBBLE',null],f:[(v,p)=>p&&p[5]>=.02?'FREE':rkDiv(v)[1],0,0,0,0,v=>v<.02?'SYNC':Math.round(20*75**v)+'ms',0],
  d:[.55,.4,.3,.3,1,0,.5,0],pre:[['INIT'],['SLAPBACK',[.55,.1,.4,.35,0,.348,.5]],['DUB ECHO',[.6875,.7,.7,.4,1,0,.8]],['DOTTED',[.5625,.45,.2,.3,1,0,.4]]],
  b(ctx,{G,F,D,PN,O,cn}){const u={in:G(1),out:G(1),send:G(0),dL:D(4),dR:D(4),lp:F('lowpass',6000),hp:F('highpass',80),sh:new WaveShaperNode(ctx,{curve:loopCv}),x:G(.4),fb:G(.4),pL:PN(-1),pR:PN(1),wet:G(.3),wow:O(.55),flut:O(6.3),wg:G(0),fg:G(0),tail:1};
    // tempo-synced ping-pong with tape wobble and saturation in the loop
    u.in.connect(u.out);cn(u.in,u.send,u.dL,u.lp,u.hp,u.sh);cn(u.sh,u.pL,u.wet);cn(u.sh,u.x,u.dR,u.pR,u.wet);cn(u.dR,u.fb,u.dL);u.wet.connect(u.out);
    cn(u.wow,u.wg);cn(u.flut,u.fg);[u.wg,u.fg].forEach(m=>{m.connect(u.dL.delayTime);m.connect(u.dR.delayTime)});
    u.apply=(p,on,T)=>{const dt=p[5]>=.02?.02*75**p[5]:60/S.bpm*rkDiv(p[0])[0],a=p[2],wb=p[6]*2;T(u.dL.delayTime,dt);T(u.dR.delayTime,dt);T(u.x.gain,p[1]*.92);T(u.fb.gain,p[1]*.92);
      T(u.lp.frequency,10000*2**(-a*3.6));T(u.hp.frequency,40+a*260);T(u.wg.gain,a*.0022*wb);T(u.fg.gain,a*.00035*wb);T(u.pL.pan,-p[4]);T(u.pR.pan,p[4]);T(u.send.gain,on?1:0);T(u.wet.gain,p[3]*1.1)};return u},
  dr(t,p,c,vy){const dv=p[5]>=.02?.02*75**p[5]*S.bpm/60:rkDiv(p[0])[0],sp=10+Math.min(2,dv)*22,a=p[2];txt('L',18,vy-14,COL.dim,6);txt('R',18,vy+20,COL.dim,6);
    for(let k=0;k<14;k++){const x=32+k*sp+Math.sin(t*3+k)*a*3;if(x>W-14)break;const h=22*Math.pow(Math.max(.12,p[1]*.92),k*.75)*(k?.5+p[3]*.5:1);if(h<.8)break;
      ln(x,vy,x,k%2&&p[4]>.3?vy+h:vy-h,k?c:COL.w,2.5)}ln(28,vy,W-14,vy,COL.dim,.5)}},
 {n:'REVERB',s:'PLATE AND SPRING TANK',k:['DECAY','TONE','SPRING','MIX','PRE-DELAY','LOW CUT','WIDTH',null],f:[v=>rkDecay(v).toFixed(1)+'s',0,v=>v<.05?'PLATE':pct(v),0,v=>Math.round(v*100)+'ms',v=>fxHz(20*2**(v*5)),0],
  d:[.45,.5,.5,.3,.18,0,.5,0],pre:[['INIT'],['SPRING TANK',[.4,.45,.9,.35,.05,.1,.4]],['BIG PLATE',[.8,.6,0,.35,.3,.05,.6]],['SMALL ROOM',[.15,.5,.2,.25,.05,.15,.5]]],
  b(ctx,{G,F,D,cn}){const u={in:G(1),out:G(1),send:G(0),pre:D(.11),cv:new ConvolverNode(ctx),hp:F('highpass',20,.6),sp:new ChannelSplitterNode(ctx,{numberOfOutputs:2}),mg:new ChannelMergerNode(ctx,{numberOfInputs:2}),
      a:G(1),b:G(0),c:G(0),d:G(1),wet:G(.3),ir:'',irT:0,tail:1};u.pre.delayTime.value=.018;
    // generated plate / spring impulse; WIDTH narrows or widens its stereo (mid and side)
    u.in.connect(u.out);cn(u.in,u.send,u.pre,u.cv,u.hp,u.sp);u.sp.connect(u.a,0);u.sp.connect(u.b,1);u.sp.connect(u.c,0);u.sp.connect(u.d,1);u.a.connect(u.mg,0,0);u.b.connect(u.mg,0,0);u.c.connect(u.mg,0,1);u.d.connect(u.mg,0,1);cn(u.mg,u.wet,u.out);
    u.apply=(p,on,T,V,imm)=>{const k=[p[0],p[1],p[2]].map(v=>Math.round(v*20)).join(),mk=()=>u.cv.buffer=vintIR(ctx,p[0],p[1],p[2]),w=p[6]*2;
      if(k!==u.ir){u.ir=k;clearTimeout(u.irT);if(imm||!u.cv.buffer)mk();else u.irT=setTimeout(mk,150)}T(u.pre.delayTime,p[4]*.1);T(u.hp.frequency,20*2**(p[5]*5));
      T(u.a.gain,.5+.5*w);T(u.d.gain,.5+.5*w);T(u.b.gain,.5-.5*w);T(u.c.gain,.5-.5*w);T(u.send.gain,on?1:0);T(u.wet.gain,p[3]*2.5)};return u},
  dr(t,p,c,vy){const sp=p[2],dec=rkDecay(p[0]);plot(u=>vy+16-Math.exp(-u*12/dec)*34,24,W-24,COL.dim,1);
    plot(u=>vy+Math.sin(u*6.283*14+t*9)*(3+sp*7)*Math.exp(-u*3/dec)*(.6+.4*Math.sin(t*5+u*20)),24,W-24,c,1.2,400);
    for(let k=0;k<(1-sp)*50;k++)circ(24+hash(k)*(W-48),vy+(hash(k+50)-.5)*30*(1-hash(k)*.5),.8,COL.w,true)}},
 {n:'FILTER',s:'DJ FILTER WITH A WOBBLE ON THE BEAT',k:['FREQ','RESO','WOBBLE','MIX','RATE','DRIVE',null,null],f:[v=>Math.abs(v-.5)<.02?'OPEN':v<.5?'LP '+Math.round(fltLp(v)):'HP '+Math.round(fltHp(v)),0,0,0,v=>FRT[idx(v,5)],0],
  d:[.35,.3,0,1,.5,0,0,0],pre:[['INIT'],['LOW SWEEP',[.3,.5,.2,1,.3]],['HIGH LIFT',[.75,.4,0,1,.5]],['WOBBLE BASS',[.25,.7,.8,1,.7,.3]]],
  b(ctx,{G,F,O,cn}){const u={in:G(1),out:G(1),dry:G(1),wet:G(0),dg:G(1),sh:new WaveShaperNode(ctx),hp:F('highpass',20),lp:F('lowpass',20000),lp2:F('lowpass',22000,.5),mg:G(1),lfo:O(2),lg:G(0)};
    // vintage: driven softly, with a 24 dB low-pass like an analog ladder
    cn(u.in,u.dry,u.out);cn(u.in,u.dg,u.sh,u.hp,u.lp,u.lp2,u.mg,u.wet,u.out);cn(u.lfo,u.lg);u.lg.connect(u.lp.detune);u.lg.connect(u.hp.detune);u.lg.connect(u.lp2.detune);
    u.apply=(p,on,T,V)=>{const m=on?p[3]:0,q=.7+p[1]*10,dr=1+p[5]*6,cv=V||p[5]>.01;if(u.cv!==cv){u.cv=cv;u.sh.curve=cv?FXT.b:null}
      T(u.lp.frequency,fltLp(p[0]));T(u.lp2.frequency,V?fltLp(p[0]):22000);T(u.hp.frequency,fltHp(p[0]));T(u.lp.Q,q);T(u.hp.Q,q);T(u.lfo.frequency,S.bpm/60*FRB[idx(p[4],5)]);T(u.lg.gain,p[2]*1800);
      T(u.dg.gain,dr);T(u.mg.gain,Math.pow(dr,-.75));T(u.wet.gain,m);T(u.dry.gain,1-m)};return u},
  dr(t,p,c,vy){const wob=2**(p[2]*1.5*Math.sin(t*6.283*S.bpm/60*FRB[idx(p[4],5)])),lp=fltLp(p[0])*wob,hp=fltHp(p[0])*wob,q=.7+p[1]*10;
    plot(u=>{const f=20*1000**u;let a=1;if(p[0]<.5)a*=lpResp(f,lp,q);if(p[0]>.5)a*=lpResp(hp*hp/f,hp,q);return clamp(vy-6-20*Math.log10(a)*1.1,34,84)},16,W-16,c,1.6,240);ln(16,vy-6,W-16,vy-6,COL.dim,.5)}},
 {n:'GATE',s:'A GATE THAT CHOPS ON THE BEAT',k:['RATE','DEPTH','SMOOTH','MIX',null,null,null,null],f:[v=>GTR[idx(v,4)],0,0,0],
  d:[.33,.8,.2,1,0,0,0,0],pre:[['INIT'],['TRANCE',[.625,1,.1,1]],['SOFT PULSE',[.375,.6,.7,1]],['STUTTER',[.875,1,0,1]]],
  b(ctx,{G,cn}){const u={in:G(1),out:G(1),dry:G(1),wet:G(0),vca:G(1),sh:new WaveShaperNode(ctx),dep:G(0),lfo:null,key:'',sk:-1};
    cn(u.in,u.dry,u.out);cn(u.in,u.vca,u.wet,u.out);cn(u.sh,u.dep,u.vca.gain);u.stop=()=>{if(u.lfo)try{u.lfo.stop()}catch(_){}};
    u.apply=(p,on,T)=>{const m=on?p[3]:0;beatOsc(ctx,u,S.bpm/60*[1,2,4,8][idx(p[0],4)],u.sh);
      const sk=Math.round(p[2]*20);if(u.sk!==sk){u.sk=sk;const kk=1+(1-sk/20)*30,c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;c[i]=Math.tanh(kk*x)/Math.tanh(kk)}u.sh.curve=c}
      const dp=on?p[1]/2:0;T(u.dep.gain,dp);T(u.vca.gain,1-dp);T(u.wet.gain,m);T(u.dry.gain,1-m)};return u},
  dr(t,p,c,vy){const n=4*[1,2,4,8][idx(p[0],4)],w=(W-32)/n,bb=AC?beatNow().b:0,cur=Math.floor(((bb/4)%1+1)%1*n),ga=g.globalAlpha;
    for(let k=0;k<n;k++){const x=16+k*w,hh=28*(1-p[1]);g.fillStyle=k===cur?COL.w:c;g.fillRect(x+1,vy+14-28,w*.5-1,28);g.globalAlpha=ga*.5;g.fillRect(x+w*.5,vy+14-hh,w*.5-1,hh);g.globalAlpha=ga}}},
 {n:'FLANGER',s:'BUCKET-BRIGADE FLANGER',k:['RATE','DEPTH','FEEDBK','MIX','MANUAL','POLARITY',null,null],f:[v=>(.05*2**(v*7)).toFixed(2)+'Hz',0,0,0,0,v=>v>.5?'−':'+'],
  d:[.3,.6,.5,.6,.5,0,0,0],pre:[['INIT'],['JET',[.15,.8,.75,.6,.5,0]],['METALLIC',[.4,.3,.85,.6,.3,1]],['SUBTLE',[.2,.4,.3,.35,.6,0]]],
  b(ctx,{G,F,D,O,cn}){const u={in:G(1),out:G(1),dry:G(1),wet:G(0),d:D(.03),lp:F('lowpass',20000,.5),sh:new WaveShaperNode(ctx),fb:G(0),lfo:O(.3),lg:G(.002)};u.d.delayTime.value=.004;
    // vintage: bucket-brigade, the delay darker and its feedback saturated
    cn(u.in,u.dry,u.out);cn(u.in,u.d,u.lp,u.sh,u.wet,u.out);cn(u.sh,u.fb,u.d);cn(u.lfo,u.lg,u.d.delayTime);
    u.apply=(p,on,T,V)=>{const m=on?p[3]:0;if(u.v!==V){u.v=V;u.sh.curve=V?FXT.a:null}T(u.lp.frequency,V?6500:20000);
      T(u.lfo.frequency,.05*2**(p[0]*7));T(u.lg.gain,.0002+p[1]*.0028);T(u.d.delayTime,(.001+p[1]*.003)*2**((p[4]-.5)*2));T(u.fb.gain,p[2]*.85*(p[5]>.5?-1:1));T(u.wet.gain,m*.85);T(u.dry.gain,1)};return u},
  dr(t,p,c,vy){const dl=(.001+p[1]*.003)*2**((p[4]-.5)*2)+Math.sin(t*.05*2**(p[0]*7)*6.283)*(.0002+p[1]*.0028)*.9;
    plot(u=>{const f=u*2400;return vy+8-(.5+.5*Math.cos(6.283*f*dl+(p[5]>.5?Math.PI:0)))*(10+p[2]*16)},16,W-16,c,1.6,400)}},
 {n:'LO-FI',s:'BIT CRUSH, WOW AND HISS',k:['CRUSH','TONE','WOW','MIX','HISS',null,null,null],f:[v=>Math.round(12-v*9)+'BIT',0,0,0,0],
  d:[.4,.5,.3,.8,.5,0,0,0],pre:[['INIT'],['CASSETTE',[.15,.45,.5,.8,.4]],['8-BIT',[.6,.7,.1,1,.2]],['OLD RADIO',[.35,.2,.2,1,.8]]],
  b(ctx,{G,F,D,O,cn,srcs}){const nb=new AudioBuffer({length:ctx.sampleRate*2,sampleRate:ctx.sampleRate}),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    const u={in:G(1),out:G(1),dry:G(1),wet:G(0),d:D(.05),sh:new WaveShaperNode(ctx),hp:F('highpass',180),lp:F('lowpass',5000),wow:O(.6),wg:G(0),hs:new AudioBufferSourceNode(ctx,{buffer:nb,loop:true}),hg:G(0),key:-1};
    u.d.delayTime.value=.015;u.hs.start();srcs.push(u.hs);cn(u.in,u.dry,u.out);cn(u.in,u.d,u.sh,u.hp,u.lp,u.wet,u.out);cn(u.wow,u.wg,u.d.delayTime);cn(u.hs,u.hg,u.lp);
    u.apply=(p,on,T)=>{const m=on?p[3]:0,b=Math.round(12-p[0]*9);if(u.key!==b){u.key=b;const st=2**b/2,c=new Float32Array(4096);for(let i=0;i<4096;i++)c[i]=Math.round((i/2047.5-1)*st)/st;u.sh.curve=c}
      T(u.lp.frequency,1500*2**(p[1]*3));T(u.wg.gain,p[2]*.003);T(u.wow.frequency,.4+p[2]*.8);T(u.hg.gain,on?(.004+p[0]*.02)*p[4]*2:0);T(u.wet.gain,m);T(u.dry.gain,1-m)};return u},
  dr(t,p,c,vy){const b=Math.round(12-p[0]*9),st=Math.min(2**b/2,10);plot(u=>vy-Math.round(Math.sin(u*6.283*2+t*2+Math.sin(t*(.4+p[2]*.8)*6.283)*p[2]*.6)*st)/st*22,16,W-16,c,1.5,300);
    for(let k=0;k<p[0]*60*p[4]*2;k++)circ(16+Math.random()*(W-32),vy+(Math.random()-.5)*44,.6,COL.w,true)}},
 // ── new effects ──
 {n:'PHASER',s:'ANALOG PHASE SHIFTER, 4 TO 12 STAGES',k:['RATE','DEPTH','FEEDBK','MIX','STAGES','CENTRE',null,null],f:[v=>rkRate(v).toFixed(2)+'Hz',0,0,0,v=>STG[idx(v,4)]+'',v=>fxHz(150*2**(v*4))],
  d:[.3,.6,.4,.5,.125,.5,0,0],pre:[['INIT'],['SLOW SWEEP',[.15,.8,.3,.5,.125,.4]],['DEEP SPACE',[.08,1,.7,.6,.625,.5]],['FAST WARBLE',[.7,.5,.2,.5,.375,.6]]],
  b(ctx,{G,F,D,O,cn}){const u={in:G(1),out:G(1),dry:G(1),wet:G(0),ap:[],fb:G(0),fd:D(.01),sh:new WaveShaperNode(ctx),lp:F('lowpass',20000,.5),lfo:O(.5),lg:G(0),n:0};u.fd.delayTime.value=.0001;
    // up to 12 all-pass stages swept together by one LFO; the stages' output is mixed with the dry sound, so their phase turns into moving notches.
    // Vintage: the stages are driven softly (in the feedback too) and the top is a little rounder, as in the transistor phasers
    for(let k=0;k<12;k++){const a=F('allpass',600,.6);u.ap.push(a);u.lg.connect(a.detune)}cn(u.lfo,u.lg);cn(u.in,u.dry,u.out);cn(u.sh,u.lp,u.wet,u.out);cn(u.fb,u.fd);
    const wire=n=>{if(u.n===n)return;u.n=n;u.fd.disconnect();u.ap.forEach(a=>a.disconnect());try{u.in.disconnect(u.ap[0])}catch(_){}
      u.in.connect(u.ap[0]);u.fd.connect(u.ap[0]);for(let k=0;k<n-1;k++)u.ap[k].connect(u.ap[k+1]);u.ap[n-1].connect(u.sh);u.ap[n-1].connect(u.fb)};
    u.apply=(p,on,T,V)=>{const m=on?p[3]:0;wire(STG[idx(p[4],4)]);if(u.v!==V){u.v=V;u.sh.curve=V?FXT.b:null}T(u.lp.frequency,V?9000:20000);
      u.ap.forEach(a=>T(a.frequency,150*2**(p[5]*4)));T(u.lfo.frequency,rkRate(p[0]));T(u.lg.gain,p[1]*2400);T(u.fb.gain,p[2]*.8);T(u.wet.gain,m*.8);T(u.dry.gain,1-m*.3)};return u},
  dr(t,p,c,vy){const sw=Math.sin(t*rkRate(p[0])*6.283)*p[1],n=STG[idx(p[4],4)]/2;
    plot(u=>{const x=Math.log2(20*1000**u/(150*2**(p[5]*4)*2**(sw*2)));return vy-12+26*Math.pow(Math.abs(Math.cos(Math.atan(2**x)*n)),1+p[2]*3)},16,W-16,c,1.5,300);ln(16,vy+14,W-16,vy+14,COL.dim,.5)}},
 {n:'TREMOLO',s:'VALVE-AMP TREMOLO AND AUTO-PAN, ON THE BEAT',k:['RATE','DEPTH','SHAPE','PAN',null,null,null,null],f:[v=>TRR[idx(v,6)],0,v=>v<.05?'SINE':v>.95?'SQUARE':pct(v),v=>v<.05?'TREMOLO':v>.95?'AUTO-PAN':pct(v)],
  d:[.4167,.5,.1,0,0,0,0,0],pre:[['INIT'],['VALVE TREM',[.25,.5,0,0]],['CHOP',[.5833,1,1,0]],['AUTO-PAN',[.0833,.8,.2,1]]],
  b(ctx,{G,PN,cn}){const u={in:G(1),out:G(1),dry:G(1),wet:G(0),vca:G(1),pn:PN(0),shp:new WaveShaperNode(ctx),ga:G(0),gp:G(0),lfo:null,key:'',ck:''};
    // one tempo-locked LFO: to the level (TREMOLO) or to the pan (AUTO-PAN), or between; SHAPE squares it off.
    // Vintage: the curve leans like a valve amp's bias tremolo, softer on the way down
    cn(u.in,u.dry,u.out);cn(u.in,u.vca,u.pn,u.wet,u.out);cn(u.shp,u.ga,u.vca.gain);cn(u.shp,u.gp,u.pn.pan);u.stop=()=>{if(u.lfo)try{u.lfo.stop()}catch(_){}};
    u.apply=(p,on,T,V)=>{const m=on?1:0,d=p[1],pn=p[3];beatOsc(ctx,u,S.bpm/60/TRB[idx(p[0],6)],u.shp);
      const ck=Math.round(p[2]*20)+(V?'v':'');if(u.ck!==ck){u.ck=ck;const kk=1+p[2]*20,c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;let y=Math.tanh(kk*x)/Math.tanh(kk);if(V&&y<0)y*=.82;c[i]=y}u.shp.curve=c}
      T(u.vca.gain,1-d/2*(1-pn));T(u.ga.gain,d/2*(1-pn));T(u.gp.gain,d*pn);T(u.wet.gain,m);T(u.dry.gain,1-m)};return u},
  dr(t,p,c,vy){const cyc=4/TRB[idx(p[0],6)],bb=AC?beatNow().b:0,kk=1+p[2]*20,f=x=>Math.tanh(kk*Math.sin(x))/Math.tanh(kk);
    plot(u=>vy-f((u*cyc-bb/TRB[idx(p[0],6)])*6.283)*p[1]*18*(1-p[3]*.6),16,W-16,c,1.6,300);
    if(p[3]>.02)plot(u=>vy+f((u*cyc-bb/TRB[idx(p[0],6)])*6.283)*p[1]*18*p[3],16,W-16,COL.dim,1,300);ln(16,vy,W-16,vy,'#2a2d33',.5)}},
 {n:'COMP',s:'BUS COMPRESSOR, WITH A PARALLEL MIX',k:['AMOUNT','ATTACK','RELEASE','MIX','RATIO','MAKEUP',null,null],f:[v=>'−'+Math.round(v*40)+'dB',v=>{const a=.001*100**v;return a<.01?(a*1000).toFixed(1)+'ms':Math.round(a*1000)+'ms'},v=>Math.round(50*20**v)+'ms',0,v=>(1+v*19).toFixed(1)+':1',fxDb],
  d:[.4,.3,.4,1,.16,.5,0,0],pre:[['INIT'],['GLUE',[.3,.5,.5,1,.1,.5]],['SMASH',[.85,.1,.25,.5,.9,.55]],['PUMP',[.7,.6,.15,1,.5,.5]]],
  b(ctx,{G,F,cn}){const u={in:G(1),out:G(1),dry:G(1),wet:G(0),c:new DynamicsCompressorNode(ctx),mk:G(1),sh:new WaveShaperNode(ctx),lp:F('lowpass',20000,.5)};
    // vintage: a softer knee, a slower attack and a gently saturating output stage, like an old valve or optical compressor
    cn(u.in,u.dry,u.out);cn(u.in,u.c,u.mk,u.sh,u.lp,u.wet,u.out);
    u.apply=(p,on,T,V)=>{const m=on?p[3]:0,th=-p[0]*40,ra=1+p[4]*19,C=u.c;if(u.v!==V){u.v=V;u.sh.curve=V?FXT.a:null}T(u.lp.frequency,V?16000:20000);
      T(C.threshold,th);T(C.knee,V?12:4);T(C.ratio,ra);T(C.attack,Math.min(1,.001*100**p[1]*(V?1.5:1)));T(C.release,.05*20**p[2]);
      T(u.mk.gain,fxG(p[5]));T(u.wet.gain,m);T(u.dry.gain,1-m)};return u},
  dr(t,p,c,vy,u){const th=-p[0]*40,ra=1+p[4]*19,x0=30,x1=120,y0=vy+22,y1=vy-26,gr=u&&u.c?Math.min(0,u.c.reduction):0;
    plot(q=>{const i=-48+q*48,o=i<th?i:th+(i-th)/ra;return y0+(o+48)/48*(y1-y0)},x0,x1,c,1.6,120);ln(x0,y0,x1,y1,COL.dim,.5);
    g.strokeStyle='#2a2d33';g.lineWidth=.7;g.strokeRect(x0+.5,y1+.5,x1-x0,y0-y1);txt('GAIN REDUCTION',150,vy-16,COL.dim,6);
    g.fillStyle='#1d2025';g.fillRect(150,vy-8,W-170,10);g.fillStyle=c;g.fillRect(W-20+gr/24*(W-170),vy-8,-gr/24*(W-170),10);txt(gr.toFixed(1)+' dB',W-20,vy+14,COL.w,8,'right')}},
 {n:'EQ',s:'THREE-BAND CONSOLE EQ',k:['LOW','MID','HIGH','MID FREQ','LOW FREQ','HIGH FREQ','MID WIDTH',null],f:[fxDb,fxDb,fxDb,v=>fxHz(200*25**v),v=>fxHz(40*10**v),v=>fxHz(2000*8**v),0],
  d:[.5,.5,.5,.5,.5,.5,.5,0],pre:[['INIT'],['WARM',[.62,.46,.42,.3]],['BRIGHT',[.45,.5,.66,.6,.5,.55]],['TELEPHONE',[.1,.7,.1,.55,.8,.2,.8]]],
  b(ctx,{G,F,cn}){const u={in:G(1),out:G(1),dry:G(1),wet:G(0),lo:F('lowshelf',126),mid:F('peaking',1000,1.1),hi:F('highshelf',5600),sh:new WaveShaperNode(ctx),lp:F('lowpass',20000,.5)};
    // vintage: the gentle saturation and rounder top of a console's transformers and valves
    cn(u.in,u.dry,u.out);cn(u.in,u.lo,u.mid,u.hi,u.sh,u.lp,u.wet,u.out);
    u.apply=(p,on,T,V)=>{if(u.v!==V){u.v=V;u.sh.curve=V?FXT.a:null}T(u.lp.frequency,V?18000:20000);T(u.lo.gain,(p[0]-.5)*24);T(u.mid.gain,(p[1]-.5)*24);T(u.hi.gain,(p[2]-.5)*24);
      T(u.mid.frequency,200*25**p[3]);T(u.lo.frequency,40*10**p[4]);T(u.hi.frequency,2000*8**p[5]);T(u.mid.Q,4*(.3/4)**p[6]);T(u.wet.gain,on?1:0);T(u.dry.gain,on?0:1)};return u},
  dr(t,p,c,vy,u){const Q=fxPicEQ;let D=null;if(u&&u.lo){D=new Float32Array(120).fill(0);[u.lo,u.mid,u.hi].forEach(b=>{b.getFrequencyResponse(Q.f,Q.m,Q.ph);for(let i=0;i<120;i++)D[i]+=20*Math.log10(Q.m[i]||1e-9)})}
    ln(16,vy,W-16,vy,COL.dim,.5);plot(q=>vy-clamp(D?D[Math.min(119,Math.round(q*119))]:0,-15,15)*1.6,16,W-16,c,1.6,119);
    [[0,TC[0],40*10**p[4]],[1,TC[1],200*25**p[3]],[2,TC[2],2000*8**p[5]]].forEach(([k,cc,f])=>{const x=16+(W-32)*Math.log(f/20)/Math.log(1000);circ(x,vy-(p[k]-.5)*24*1.6,2.4,cc,true)})}},
 {n:'PITCH',s:'EARLY DIGITAL PITCH SHIFTER',k:['SHIFT','FINE','FEEDBK','MIX','WINDOW',null,null,null],f:[v=>{const s=semis(v);return(s>0?'+':'')+s+' ST'},v=>{const c=Math.round((v-.5)*100);return(c>0?'+':'')+c+'¢'},0,0,v=>Math.round((.02+v*.1)*1000)+'ms'],
  d:[1,.5,0,.5,.4,0,0,0],pre:[['INIT'],['OCTAVE DOWN',[0,.5,0,.5]],['FIFTH',[.7917,.5,0,.4]],['DOUBLER',[.5,.62,0,.5,.3]]],
  b(ctx,H){const{G,F,cn}=H,ps=pshift(ctx,H),u={in:G(1),out:G(1),dry:G(1),wet:G(0),sum:G(1),fb:G(0),lp:F('lowpass',20000,.5),sh:new WaveShaperNode(ctx)};
    // vintage: the darker, slightly gritty output of the early digital pitch shifters
    cn(u.in,u.dry,u.out);cn(u.in,u.sum,ps.in);cn(ps.out,u.lp,u.sh,u.wet,u.out);cn(ps.out,u.fb,u.sum);
    u.apply=(p,on,T,V)=>{const m=on?p[3]:0;if(u.v!==V){u.v=V;u.sh.curve=V?FXT.a:null}T(u.lp.frequency,V?8000:20000);ps.set(2**((semis(p[0])+(p[1]-.5))/12),.02+p[4]*.1,T);
      T(u.fb.gain,p[2]*.7);T(u.wet.gain,m);T(u.dry.gain,1-m*.5)};return u},
  dr(t,p,c,vy){const s=semis(p[0]),r=2**(s/12),w=.02+p[4]*.1,f=Math.abs(r-1)/w;txt((s>0?'+':'')+s,CX,vy+12,c,30,'center');
    for(let h=0;h<2;h++)plot(u=>{const ph=((u*3+t*f*.05+h*.5)%1+1)%1;return vy+16-(r>1?1-ph:ph)*30},20,CX-34,TC[h*2],1.2,200);
    for(let h=0;h<2;h++)plot(u=>vy+16-Math.sin(Math.PI*((((u*3+t*f*.05+h*.5)%1)+1)%1))*30,CX+34,W-20,TC[h*2],1.2,200)}},
 {n:'RING',s:'DIODE RING MODULATOR',k:['FREQ','WAVE','WOBBLE','MIX','RATE',null,null,null],f:[v=>fxHz(20*100**v),v=>v<.05?'SINE':v>.95?'SQUARE':pct(v),0,0,v=>(.05*2**(v*8)).toFixed(2)+'Hz'],
  d:[.45,0,0,.5,.3,0,0,0],pre:[['INIT'],['BELL',[.62,0,0,.6]],['ROBOT',[.3,.6,0,.8]],['WOBBLE',[.5,0,.6,.6,.5]]],
  b(ctx,{G,F,O,cn}){const u={in:G(1),out:G(1),dry:G(1),wet:G(0),rg:G(0),car:O(160),ws:new WaveShaperNode(ctx),lfo:O(.3),lg:G(0),sh:new WaveShaperNode(ctx),lp:F('lowpass',20000,.5),wk:-1};
    // the sound times a carrier: sum and difference tones, metallic or bell-like. Vintage: a diode ring, the carrier leaking through a little,
    // the output softly clipped and darker
    cn(u.in,u.dry,u.out);cn(u.in,u.rg,u.sh,u.lp,u.wet,u.out);cn(u.car,u.ws,u.rg.gain);cn(u.lfo,u.lg,u.car.detune);
    u.apply=(p,on,T,V)=>{const m=on?p[3]:0,wk=Math.round(p[1]*20);if(u.wk!==wk){u.wk=wk;const kk=1+p[1]*20,c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;c[i]=Math.tanh(kk*x)/Math.tanh(kk)}u.ws.curve=c}
      if(u.v!==V){u.v=V;u.sh.curve=V?FXT.b:null}T(u.lp.frequency,V?9000:20000);T(u.rg.gain,V?.06:0);T(u.car.frequency,20*100**p[0]);T(u.lfo.frequency,.05*2**(p[4]*8));T(u.lg.gain,p[2]*1200);
      T(u.wet.gain,m);T(u.dry.gain,1-m)};return u},
  dr(t,p,c,vy){const fr=6+p[0]*40,kk=1+p[1]*20,w=Math.sin(t*.05*2**(p[4]*8)*6.283)*p[2];
    plot(u=>vy-Math.sin(u*6.283*3+t*2)*Math.tanh(kk*Math.sin(u*fr*(1+w*.5)*6.283))/Math.tanh(kk)*22,16,W-16,c,1.3,500)}},
 {n:'SHIMMER',s:'A REVERB THAT RISES AN OCTAVE AS IT RINGS',k:['DECAY','SHINE','TONE','MIX',null,null,null,null],f:[v=>rkDecay(v).toFixed(1)+'s',0,0,0],
  d:[.6,.5,.6,.35,0,0,0,0],pre:[['INIT'],['HALO',[.75,.6,.7,.4]],['CATHEDRAL',[1,.7,.5,.5]],['SOFT GLOW',[.45,.3,.4,.3]]],
  b(ctx,H){const{G,F,D,cn}=H,ps=pshift(ctx,H),u={in:G(1),out:G(1),send:G(0),pre:D(.1),mx:G(1),cv:new ConvolverNode(ctx),wet:G(.3),fb:G(0),lp:F('lowpass',8000,.5),hp:F('highpass',250,.5),ir:'',irT:0,tail:1};
    // a plate whose sound is sent back into it an octave up (SHINE), so it climbs as it rings. Vintage: darker, as the early digital units were
    u.pre.delayTime.value=.03;u.in.connect(u.out);cn(u.in,u.send,u.pre,u.mx,u.cv,u.wet,u.out);cn(u.cv,ps.in);cn(ps.out,u.hp,u.lp,u.fb,u.mx);
    u.apply=(p,on,T,V,imm)=>{const k=[p[0],p[2]].map(v=>Math.round(v*20)).join(),mk=()=>u.cv.buffer=vintIR(ctx,p[0],p[2],0);
      if(k!==u.ir){u.ir=k;clearTimeout(u.irT);if(imm||!u.cv.buffer)mk();else u.irT=setTimeout(mk,150)}ps.set(2,.08,T);T(u.lp.frequency,V?5500:9000);T(u.fb.gain,p[1]*.6);
      T(u.send.gain,on?1:0);T(u.wet.gain,p[3]*2.5)};return u},
  dr(t,p,c,vy){const dec=rkDecay(p[0]);plot(u=>vy+16-Math.exp(-u*12/dec)*34,24,W-24,COL.dim,1);
    for(let k=0;k<40;k++){const ph=((t*(.15+hash(k)*.2)+hash(k+9))%1),x=24+hash(k+20)*(W-48),y=vy+18-ph*44*(.5+p[1]*.5);circ(x,y,.6+(1-ph)*1.2*p[1],k%3?c:COL.w,true)}}},
 {n:'VINYL',s:'RECORD CRACKLE, WARP AND AGE',k:['CRACKLE','WARP','AGE','MIX',null,null,null,null],f:[0,0,0,0],
  d:[.4,.3,.4,1,0,0,0,0],pre:[['INIT'],['DUSTY',[.6,.25,.55,1]],['WARPED',[.3,.8,.4,1]],['OLD 78',[.9,.4,.9,1]]],
  b(ctx,{G,F,D,O,cn,srcs}){const u={in:G(1),out:G(1),dry:G(1),wet:G(0),d:D(.05),hp:F('highpass',40,.6),lp:F('lowpass',12000,.6),sh:new WaveShaperNode(ctx),wow:O(.55),wg:G(0),
      cs:new AudioBufferSourceNode(ctx,{buffer:crackB(ctx),loop:true}),cg:G(0),ch:F('highpass',900,.5)};
    // the sound as if played from an old record: the warp of the disc, a narrower band as it ages, the soft limit of the groove, and its surface noise
    u.d.delayTime.value=.012;u.cs.start();srcs.push(u.cs);cn(u.in,u.dry,u.out);cn(u.in,u.d,u.hp,u.lp,u.sh,u.wet,u.out);cn(u.wow,u.wg,u.d.delayTime);cn(u.cs,u.ch,u.cg,u.wet);
    u.apply=(p,on,T,V)=>{const m=on?p[3]:0;if(u.v!==V){u.v=V;u.sh.curve=V?FXT.b:FXT.a}T(u.wg.gain,p[1]*.0025);T(u.hp.frequency,40+p[2]*220);T(u.lp.frequency,12000*2**(-p[2]*3.5));
      T(u.cg.gain,on?p[0]*.6:0);T(u.wet.gain,m);T(u.dry.gain,1-m)};return u},
  dr(t,p,c,vy){const a=t*(33.3/60)*6.283,cx=CX,r=30;circ(cx,vy,r,'#2a2d33',false);for(let k=1;k<6;k++)circ(cx,vy,r-k*4,k%2?'#22252a':'#2a2d33',false);circ(cx,vy,8,c,true);
    ln(cx+Math.cos(a)*9,vy+Math.sin(a)*9,cx+Math.cos(a)*(r-1),vy+Math.sin(a)*(r-1),COL.dim,.6);
    for(let k=0;k<p[0]*16;k++){const q=hash(k+Math.floor(t*6));if(q<.5)circ(24+q*2*(W-48),vy+(hash(k+3)-.5)*40,.7+hash(k+7),COL.w,true)}
    plot(u=>vy+28+Math.sin(u*6.283+t*3.5)*p[1]*4,24,W-24,COL.dim,1)}}];
FXL.forEach(E=>E.pre.forEach(r=>{const v=[...E.d];(r[1]||[]).forEach((x,i)=>v[i]=x);r[1]=v}));  // each preset: all 8 values, the rest from INIT
// old saves and scenes: the 8 effects in their old slots, and 4 values per slot. Called on load and before the rack is set
function rkFix(){if(!Array.isArray(S.rks)||S.rks.length!==8)S.rks=[0,1,2,3,4,5,6,7];if(!Array.isArray(S.rkp)||S.rkp.length!==8)S.rkp=Array(8).fill(0);
  for(let i=0;i<8;i++){if(!(S.rks[i]>=0&&S.rks[i]<FXL.length))S.rks[i]=i;const a=rkArr(i),d=FXL[rkTy(i)].d;for(let j=0;j<8;j++)if(typeof a[j]!=='number')a[j]=d[j]}}
rkFix();
const fxBase=i=>{const E=FXL[rkTy(i)],r=E.pre[S.rkp[i]|0]||E.pre[0];return r[1]};
// put effect e in slot i (the FX menu): its INIT values, switched on as it was
function fxSet(i,e){S.rks[i]=e;S.rkp[i]=0;const a=rkArr(i);FXL[e].d.forEach((v,j)=>a[j]=v);applyRack()}
function fxPreset(i,k){S.rkp[i]=k;const a=rkArr(i);fxBase(i).forEach((v,j)=>a[j]=v);applyRack()}
// a slot rings on after it is switched off (for the export's tail)
const rkTail=()=>[...Array(8).keys()].some(i=>rkIsOn(i)&&[2,3,14].includes(rkTy(i)));
function buildRack(ctx){
  const G=v=>new GainNode(ctx,{gain:v}),F=(type,frequency,Q=.707)=>new BiquadFilterNode(ctx,{type,frequency,Q}),D=m=>new DelayNode(ctx,{maxDelayTime:m}),
    PN=pan=>new StereoPannerNode(ctx,{pan}),cn=(...a)=>{for(let i=0;i<a.length-1;i++)a[i].connect(a[i+1])};
  if(!loopCv){loopCv=new Float32Array(1024);for(let i=0;i<1024;i++)loopCv[i]=Math.tanh((i/511.5-1)*1.5)/1.5}FXT=FXT||{a:fxT(1.3),b:fxT(1.8),c:fxT(2.2)};
  const R={in:G(1),out:G(1),u:[],ty:[],J:[]};for(let i=0;i<=8;i++)R.J.push(i===0?R.in:i===8?R.out:G(1));
  // a slot gets a new unit when its effect changes; the old one is unhooked and its oscillators stopped
  const put=i=>{const old=R.u[i];if(old){try{R.J[i].disconnect(old.in)}catch(_){}old.out.disconnect();(old.srcs||[]).forEach(o=>{try{o.stop()}catch(_){}});old.stop&&old.stop();clearTimeout(old.irT)}
    const srcs=[],O=(f,pw)=>{const o=new OscillatorNode(ctx,{frequency:f});if(pw)o.setPeriodicWave(pw);o.start();srcs.push(o);return o},ty=rkTy(i),u=FXL[ty].b(ctx,{ctx,G,F,D,PN,O,cn,srcs});
    u.srcs=srcs;R.J[i].connect(u.in);u.out.connect(R.J[i+1]);R.u[i]=u;R.ty[i]=ty};
  for(let i=0;i<8;i++)put(i);
  R.apply=imm=>{const t=ctx.currentTime,V=!S.sys.fxc;rkFix();
    for(let i=0;i<8;i++){let im=imm;if(R.ty[i]!==rkTy(i)){put(i);im=true}const T=(a,v)=>im?a.setValueAtTime(v,t):a.setTargetAtTime(v,t,.03);R.u[i].apply(rkArr(i),!!rkIsOn(i),T,V,im)}};
  R.apply(true);return R}

function applyRack(){if(AC&&N.rack)N.rack.apply();if(AC&&N.dly)N.dly.delayTime.setTargetAtTime(60/S.bpm*.75,AC.currentTime,.05)}

