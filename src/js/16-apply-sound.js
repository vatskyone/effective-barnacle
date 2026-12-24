/* ── apply settings ── */
let irKey='',irTimer=0,crKey=-1,drKey=-1;
const satCurve=k=>{const c=new Float32Array(2048);for(let i=0;i<2048;i++){const x=i/1023.5-1;c[i]=k<.01?x:Math.tanh(k*x)/Math.tanh(k)}return c};
function mkIR(size,damp){const sr=AC.sampleRate,len=Math.floor(sr*(.3+size*4.5)),b=AC.createBuffer(2,len,sr);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){const u=i/len,c=1-damp*.93*Math.min(1,u*3);lp+=((Math.random()*2-1)*Math.pow(1-u,2.5)-lp)*c;d[i]=lp}}return b}
// the vintage ROOM: an early digital room, with a few early reflections, a tail that builds in, a band-limited top and the same energy as the plain one
function mkIRv(size,damp){const sr=AC.sampleRate,b=mkIR(size,damp),len=b.length,lpc=1-Math.exp(-2*Math.PI*9000/sr),ref=[[.007,.55],[.011,-.45],[.017,.4],[.023,-.35],[.031,.3],[.041,-.26],[.053,.22],[.067,-.18]];
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let e0=0,e1=0,lp=0;for(let i=0;i<len;i++)e0+=d[i]*d[i];
    for(let i=0;i<len;i++)d[i]*=Math.min(1,i/(sr*.012));ref.forEach(([tt,a],k)=>{const j=Math.floor(sr*tt*(.6+size*.9)*(ch?1.09:1));if(j<len)d[j]+=a*(ch&&k%2?-1:1)*.35});
    for(let i=0;i<len;i++){lp+=(d[i]-lp)*lpc;d[i]=lp;e1+=lp*lp}const g=Math.sqrt(e0/Math.max(1e-9,e1));for(let i=0;i<len;i++)d[i]*=g}
  return b}
function mkSpring(ten,damp){const sr=AC.sampleRate,T=.022+ten*.05,len=Math.floor(sr*(1.1+(1-damp)*2.4)),b=AC.createBuffer(2,len,sr),dec=6.9/(len/sr);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch),Tc=T*(ch?1.11:1);
    for(let k=0;;k++){const t0=k*Tc+(ch?.003:0),j0=Math.floor(t0*sr);if(j0>=len)break;
      const a=Math.exp(-t0*dec)*(k?1:.5),L=Math.floor(sr*Math.min(Tc*1.5,.08)*Math.min(3,1+k*.12)),f0=4200-damp*2200,f1=220;let ph=0;
      for(let i=0;i<L&&j0+i<len;i++){const u=i/L,f=f1+(f0-f1)*Math.pow(1-u,2.4);ph+=6.2832*f/sr;d[j0+i]+=a*Math.sin(ph)*Math.sin(Math.PI*u)*(.7+.3*Math.random())}}
    let lp=0;for(let i=0;i<len;i++){const e=Math.exp(-i/sr*dec);d[i]+=(Math.random()*2-1)*.04*e;const c=.85-damp*.6*Math.min(1,i/len*4);lp+=(d[i]-lp)*c;d[i]=lp}}
  return b}
let coKey='',coTimer=0;
// FX CHARACTER: the fixed parts of the vintage effects, switched as a whole (CLEAN gives the plain effects back exactly)
const fxT=k=>Float32Array.from({length:2048},(_,i)=>Math.tanh((i/1023.5-1)*k)/k);let fxcK=-1,FXT;
function fxChar(){const n=N,V=!S.sys.fxc;if(fxcK===+V)return;fxcK=+V;FXT=FXT||{a:fxT(1.3),b:fxT(1.8),c:fxT(2.2)};
  n.dlSat.curve=V?FXT.a:null;n.dlHp.frequency.value=V?110:20;n.dlWg.gain.value=V?.0011:0;n.dlFg.gain.value=V?.00006:0;
  n.phSat.curve=V?FXT.b:null;n.bnHp.frequency.value=V?90:10;n.bnFg.gain.value=V?.00005:0;n.coDr.curve=V?FXT.c:null;
  n.cbMg.forEach((m,i)=>m.gain.value=V?(i%2?-1:1)*(.0003+.00011*(i%4)):0);n.cbOut.frequency.value=V?8500:20000;n.rdFg.gain.value=V?.12:0;irKey='';coKey=''}
function applyFx(){{const P=cur();if(!P.fx[P.fxType])P.fx[P.fxType]=fxDef(-1)[P.fxType]}if(!AC)return;   // a preset or a project saved before an effect existed has no values for it yet
  fxChar();const P=cur(),ty=P.fxType,p=lfoFxP(P,ty),md2=p!==P.fx[ty],n=N,V=!S.sys.fxc,now=AC.currentTime,sv=(x,v)=>md2?x.setTargetAtTime(v,now,.015):x.value=v,mx=P.fxOn===false?0:clamp(p[3]+(S.inst==='synth'&&P.mac?P.mac[0]*(2*P.mac[3]-1):0));   // a synth's or a kit's effect can be off (T3 again on its FX page)
  n.wet.forEach((w,i)=>w.gain.setTargetAtTime(i===ty?mx*WETK[ty]:0,now,.02));
  n.dry.gain.setTargetAtTime(ty===2||ty===7||ty===8?1-mx:ty===3?1-mx*.5:1,now,.02);lfoFx(ty);
  if(ty===0){n.dl.delayTime.setTargetAtTime(.03+p[0]*.97,now,.08);sv(n.dlFb.gain,p[1]*.93);sv(n.dlLp.frequency,500*2**(p[2]*5))}
  else sv(n.dlFb.gain,Math.min(n.dlFb.gain.value,.5));
  if(ty===1){const k=Math.round(p[0]*20)+'_'+Math.round(p[1]*10)+'_'+V;if(k!==irKey||!n.cv.buffer){irKey=k;clearTimeout(irTimer);irTimer=setTimeout(()=>n.cv.buffer=(V?mkIRv:mkIR)(p[0],p[1]),n.cv.buffer?120:0)}sv(n.pre.delayTime,p[2]*.15)}
  if(ty===2){const bits=12-Math.round(p[0]*10);if(bits!==crKey){crKey=bits;const st=2**bits/2,c=new Float32Array(4096);for(let i=0;i<4096;i++)c[i]=Math.round((i/2047.5-1)*st)/st;n.crSh.curve=c}sv(n.crDr.gain,1+p[1]*6);sv(n.crLp.frequency,400*2**(p[2]*5.5));if(n.crLofi)n.crLofi.parameters.get('hold').value=V?1+Math.round(p[0]*p[0]*6):1}
  if(ty===3){sv(n.phLfo.frequency,.05*2**(p[0]*7));sv(n.phDepth.gain,V?0:p[1]*500);sv(n.phDepC.gain,V?p[1]*1900:0);sv(n.phFb.gain,p[2]*.85)}else sv(n.phFb.gain,0)
  if(ty===4){const d=.025+Math.pow(p[0],1.6)*.75;n.bnL.delayTime.setTargetAtTime(d,now,.08);n.bnR.delayTime.setTargetAtTime(d,now,.08);n.bnWob.gain.setTargetAtTime(p[1]*Math.min(.006,d*.2),now,.05);sv(n.bnLfo.frequency,.25+p[1]*4);sv(n.bnFb.gain,p[2]*.88);sv(n.bnLp.frequency,6500-p[2]*3500)}
  if(ty===5){const k=Math.round(p[1]*12)+'_'+Math.round(p[2]*10);if(k!==coKey||!n.coil.buffer){coKey=k;clearTimeout(coTimer);coTimer=setTimeout(()=>n.coil.buffer=mkSpring(p[1],p[2]),n.coil.buffer?120:0)}sv(n.coLp.frequency,900*2**(p[0]*4));sv(n.coHp.frequency,90+(1-p[0])*250)}
  if(ty===6){const b=.012+p[0]*.06,r=[1,1.19+p[1]*.31,1.37+p[1]*.83,1.61+p[1]*1.47],rt=.4+p[2]*p[2]*6;
    n.cbD.forEach((d,i)=>{const dt=b*r[i%4]*(i<4?1:1.071);d.delayTime.setTargetAtTime(dt,now,.1);sv(n.cbLp[i].frequency,9000-p[2]*4500);n.cbFb[i].gain.setTargetAtTime(Math.pow(.001,dt/rt),now,.05)})}
  if(ty===7){const fc=350*2**(p[0]*3.6);sv(n.rdHp.frequency,fc/2);sv(n.rdLp.frequency,fc*2);if(n.rdLofi){const q=n.rdLofi.parameters;q.get('hold').value=1+Math.round(p[1]*p[1]*24);q.get('bits').value=16-p[1]*12;q.get('noise').value=p[2]}}
  if(ty===8){const m=fltTy(p[0]),fc=fltHz(p[1]),r=p[2],cb=m===7,two=m===1||m===3,T=['lowpass','lowpass','highpass','highpass','bandpass','notch','peaking','lowpass'][m],G=(x,v)=>x.gain.setTargetAtTime(v,now,.02);
    [n.flA,n.flB].forEach(f=>{if(f.type!==T)f.type=T;f.frequency.setTargetAtTime(Math.min(fc,AC.sampleRate*.45),now,.03)});
    sv(n.flA.Q,m<4?r*24:m===4?.5+r*r*14:m===5?.5+r*8:.7+r*5);sv(n.flA.gain,m===6?4+r*14:0);sv(n.flB.Q,-3);
    const cg=.3+r*.65;G(n.fl12,cb||two?0:m===6?.7:m===4?1+r*1.5:1);G(n.fl24,two?1:0);G(n.flCx,cb?1/(1+cg):0);G(n.flDg,cb?cg/(1+cg):0);n.flD.delayTime.setTargetAtTime(1/clamp(fc,50,5000),now,.03)}}
const WETK=[1,1.6,1,1,1,1,.5,1,1];
// the FILTER effect's types (the TYPE knob) and its cutoff (30 Hz to 20 kHz)
const FLTN=['LOW 12','LOW 24','HIGH 12','HIGH 24','BAND','NOTCH','PEAK','COMB'],FLTS=['LP12','LP24','HP12','HP24','BP','NT','PK','CMB'],fltTy=v=>idx(v,8),fltHz=v=>30*2**(v*9.4),
  fltFmt=v=>{const f=fltHz(v);return f<1000?Math.round(f)+'':(f/1000).toFixed(1)+'k'};
// a synth's effect on or off (T3 again on its FX page, or green in the SYNTH FX MENU): off holds an FX OFF card over the FX page, on shows FX ON for a moment
function fxToggle(){const P=cur();P.fxOn=P.fxOn===false;applyFx();if(P.fxOn)cardShow(FXN[P.fxType],'FX ON','fx',0);else CARD.on=0;leds()}
// what each effect is modelled on (or CLEAN, see SYSTEM › SOUND)
// LFO 1 (T4) and LFO 2 (Shift + knobs on T4): PITCH AMP PAN TONE FX MIX run all the time; KNOB 1–4 move the engine's knobs as each note starts, the last three the effect's own knobs
function applyLfo(){if(!AC||!N.lfx)return;const P=cur(),now=AC.currentTime;let amp=0,tone=0;
  [P.lfo,P.lfo2||LF2D].forEach((L,k)=>{const X=N.lfx[k],T=LFOS[k],f=.05*2**(L[0]*8.6),d=lfoDi(L),sh=idx(L[3],6),a=L[1];
    if(L[4]){lfoSync(k,sh,now)}else{if(X.bs){lfoStop(X);T.f=-1}
    if(Math.abs(f-T.f)>1e-9){T.P=lfoPh(k,now);T.t0=now;T.f=f;X.o.frequency.setValueAtTime(f,now);const pr=f*X.sps/AC.sampleRate;X.rs.playbackRate.setValueAtTime(pr,now);X.rd.playbackRate.setValueAtTime(pr,now)}
    if(sh!==X.sh){X.sh=sh;if(sh<4)X.o.type=['sine','triangle','square','sawtooth'][sh];X.go.gain.value=sh<4?1:0;X.gs.gain.value=sh===4?1:0;X.gd.gain.value=sh===5?1:0}}
    X.D.pitch.gain.value=d===0?a*a*1200:0;X.D.amp.gain.value=d===1?a*.5:0;X.D.pan.gain.value=d===2?a:0;X.D.tone.gain.value=d===3?a*3600:0;if(d===1)amp+=a*.5;if(d===3&&a>0)tone=1});
  N.trem.gain.value=Math.max(0,1-amp);N.toneF.frequency.value=tone?900:20000;applyFx();applyMacro()}
/* LFOs in time (T4 again, or a push on RATE): the RATE is a length, and the wave starts on the beat clock's bars, so it stays with the tape, the
   drum machine and the sequencers. Its wave is a short looping buffer, started again in the right place whenever the clock moves */
const LFB=[['4 BAR',16],['2 BAR',8],['1 BAR',4],['1/2.',3],['1/2',2],['1/4.',1.5],['1/4',1],['1/8.',.75],['1/4T',2/3],['1/8',.5],['1/8T',1/3],['1/16',.25]],LFW=[];
const lfoLen=L=>{const i=idx(L[0],12);return LFB[i][1]*(i<3?beats()/4:1)};
function lfoStop(X){try{X.bs.stop()}catch(_){}X.bs.disconnect();X.bs=null;X.sh=-1}
function lfoSync(k,sh,now){const P=cur(),L=k?P.lfo2||LF2D:P.lfo,X=N.lfx[k],T=LFOS[k],{b,r}=beatNow(now),len=lfoLen(L),ph=b/len,f=S.bpm/60*Math.max(.05,r)/len,df=lfoPh(k,now)-ph,wr=sh>3?32:1;
  if(X.bs&&X.bsh===sh&&Math.abs(f/T.f-1)<.01&&Math.abs(df-Math.round(df/wr)*wr)<.03)return;
  if(X.bs)lfoStop(X);X.go.gain.value=X.gs.gain.value=X.gd.gain.value=0;
  const sr=AC.sampleRate,N1=2048;if(sh<4&&!LFW[sh]){const w=LFW[sh]=AC.createBuffer(1,N1,sr),d=w.getChannelData(0);for(let i=0;i<N1;i++)d[i]=lfoShape(sh,i/N1)}
  const bf=sh<4?LFW[sh]:sh===4?X.b1:X.b2,n1=sh<4?N1:X.sps,s=X.bs=new AudioBufferSourceNode(AC,{buffer:bf,loop:true,playbackRate:f*n1/sr});s.connect(X.gb);s.start(now,md(ph,wr)*n1/sr);X.bsh=sh;T.P=ph;T.t0=now;T.f=f}
// which of the effect's knobs an LFO can move while it sounds (a room or a spring has to be built again for its other knobs), and where they stand now
const LFXK=[[0,1,2],[2],[0,1,2],[0,1,2],[0,1,2],[0],[0,1,2],[0,1,2],[1,2]],lfoFxK=()=>LFXK[cur().fxType]||[];
function lfoFxP(P,ty){const p=P.fx[ty];if(!AC||!N.lfx||P.fxOn===false)return p;let o=p;
  [P.lfo,P.lfo2||LF2D].forEach((L,k)=>{const d=lfoDi(L)-9;if(d<0||L[1]<.003||(ty===8&&d===1&&fltTy(p[0])!==7))return;if(o===p)o=[...p];o[d]=clamp(o[d]+lfoVal(k,AC.currentTime)*L[1]*.5)});return o}
let lfoWas=false;
function lfoTick(now){const P=cur(),LL=[P.lfo,P.lfo2||LF2D];LL.forEach((L,k)=>{if(L[4])lfoSync(k,idx(L[3],6),now)});
  const on=P.fxOn!==false&&LL.some(L=>L[1]>=.003&&lfoDi(L)>=9);if(on||lfoWas)applyFx();lfoWas=on}
function lfoBeat(){const P=cur(),L=P.lfo,v=L[4]?0:1;L[4]=v;(P.lfo2||(P.lfo2=[...LF2D]))[4]=v;applyLfo()}
function lfoFx(ty){if(!N.lfx)return;const P=cur();[P.lfo,P.lfo2||LF2D].forEach((L,k)=>{const X=N.lfx[k];if(X.fxTo!==ty){try{X.D.fx.disconnect()}catch(_){}X.D.fx.connect(N.wet[ty].gain);X.fxTo=ty}X.D.cut.gain.value=P.fxOn!==false&&ty===8&&lfoDi(L)===10&&fltTy(P.fx[8][0])!==7?L[1]*5640:0;   // the FILTER's cutoff moves as smoothly as the LFO itself
  X.D.fx.gain.value=lfoDi(L)===4&&P.fxOn!==false?L[1]*WETK[ty]*.5:0})}
// the macro (Shift + knobs on T1): MACRO moves the engine's knobs (curated per engine), opens or closes a low-pass (TONE) and adds effect (FX)
function applyMacro(){if(!AC||!N.macF)return;const P=cur(),M=S.inst==='synth'&&P.mac?P.mac:MACD,td=2*M[2]-1,x=M[0],oc=td>0?7*td*(1-x):-7*td*x;
  N.macF.frequency.setTargetAtTime(Math.max(80,20000*2**(-oc)),AC.currentTime,.03)}
const bipF=v=>{const x=Math.round((v-.5)*200);return(x>0?'+':'')+x};
function macParams(P){const M=P.mac||(P.mac=[...MACD]),A=()=>{applyMacro();applyFx()};return[mk(M,0,'MACRO',pct,A),mk(M,1,'ENGINE',bipF),mk(M,2,'TONE',bipF,A),mk(M,3,'FX',bipF,A)]}
// the drum bus, vintage: a soft curve and a slightly rounder top
function drChar(){if(!N.drV)return;const V=drV();N.drV.curve=V?(DRC||(DRC=fxT(1.6))):null;N.drVa.gain.value=V?.5:1;N.drVb.gain.value=V?2:1;N.drVl.frequency.value=V?15000:22000}
function applyDrum(){if(!AC)return;const k=Math.round(drumP[S.kit].eng[3]*40);if(k!==drKey){drKey=k;N.drumSh.curve=satCurve(k/40*8)}}
function applyPatch(){applyFx();applyLfo();applyDrum()}
