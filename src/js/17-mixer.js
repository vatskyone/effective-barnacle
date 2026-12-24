/* ── mixer: 4-band EQ, 3-band compressor, master width + limiter ── */
const EQN=['LOW','LO MID','HI MID','HIGH'],EQR=[[30,500],[80,2000],[400,8000],[1500,16000]],eqFr=(i,v)=>EQR[i][0]*(EQR[i][1]/EQR[i][0])**v;
const mbX=(i,v)=>i?1000*8**v:60*(500/60)**v,mbA=v=>.001*100**v,mbR=v=>.03*(800/30)**v,limCeil=v=>-12+11.9*v,limRel=v=>.01*50**v,dbl=d=>10**(d/20);
// a DynamicsCompressorNode adds its own makeup gain: (1 / gain at 0 dBFS)^0.6; this undoes it
// shaper input is pre-scaled by 1/4: identity up to 85% of the ceiling, then a smooth knee that never passes it (c=0: plain pass-through)
let clipKey='';const clipCurve=c=>{const a=new Float32Array(4096);for(let i=0;i<4096;i++){const x=(i/2047.5-1)*4,ax=Math.abs(x),k=.85*c;a[i]=!c||ax<=k?x:Math.sign(x)*(k+(c-k)*Math.tanh((ax-k)/(c-k)))}return a};
const mkup=(thr,r)=>Math.pow(1/dbl(thr+(-thr)/r),.6);
function mkMB(){const x={in:gn(1),out:gn(1),dry:gn(1),wet:gn(0),xl:[],xh:[],c:[],mk:[],an:[]},F=(ty,f,arr)=>{const a=flt(ty,f,.707),b=flt(ty,f,.707);a.connect(b);arr.push(a,b);return[a,b]};
  x.in.connect(x.dry);x.dry.connect(x.out);x.wet.connect(x.out);
  const [l1,l2]=F('lowpass',200,x.xl),[h1,h2]=F('highpass',200,x.xl),[m1,m2]=F('lowpass',3000,x.xh),[t1,t2]=F('highpass',3000,x.xh);
  x.in.connect(l1);x.in.connect(h1);h2.connect(m1);h2.connect(t1);
  [l2,m2,t2].forEach(src=>{const c=AC.createDynamicsCompressor(),k=gn(1),a=AC.createAnalyser();a.fftSize=256;src.connect(c);c.connect(k);k.connect(x.wet);k.connect(a);x.c.push(c);x.mk.push(k);x.an.push(a)});
  return x}
function applyMix(){if(!AC)return;const n=N,now=AC.currentTime;
  const anyS=S.solo.some(Boolean);n.trG.forEach((g,i)=>{g.gain.value=trackOn(i,anyS)?S.lv[i]*S.lv[i]/.64*Math.SQRT1_2*2:0;   // a track at its default level plays back as loud as it was recorded (the centred panner takes 3 dB off a mono track)
  n.trP[i].pan.value=S.pn[i]*2-1});
  if(n.sRv){n.sRv.forEach((g,i)=>g.gain.value=S.srv[i]*S.srv[i]*1.2);n.sDl.forEach((g,i)=>g.gain.value=S.sdl[i]*S.sdl[i]*1.1)}
  if(n.duck){const src=scSrc();if(src!==SC.src){try{if(SC.src>=1&&SC.src<=4)n.trG[SC.src-1].disconnect(n.scKey);else if(SC.src===5)n.kickKey.disconnect(n.scKey)}catch(_){}
      if(src>=1&&src<=4)n.trG[src-1].connect(n.scKey);else if(src===5)n.kickKey.connect(n.scKey);SC.src=src}
    n.duck.forEach((d,i)=>{const P=d.parameters;P.get('on').value=src&&src!==i+1?1:0;P.get('depth').value=S.sc[1]*.95;P.get('rel').value=scRel();P.get('thr').value=scThr()})}
  n.eqB.forEach((b,i)=>{b.gain.value=(S.eq[i]-.5)*24;b.frequency.value=eqFr(i,S.eqf[i])});
  const mb=n.mb,on=S.mb.slice(0,3).some(v=>v>.01),xl=mbX(0,S.mb2[0]),xh=Math.max(xl*2,mbX(1,S.mb2[1]));
  mb.dry.gain.setTargetAtTime(on?0:1,now,.01);mb.wet.gain.setTargetAtTime(on?1:0,now,.01);mb.xl.forEach(f=>f.frequency.value=xl);mb.xh.forEach(f=>f.frequency.value=xh);
  mb.c.forEach((c,i)=>{const a=S.mb[i],thr=-a*40,r=1+a*7;c.threshold.value=thr;c.ratio.value=r;c.knee.value=6;c.attack.value=mbA(S.mb2[2]);c.release.value=mbR(S.mb2[3]);mb.mk[i].gain.value=dbl(S.mb[3]*12)/mkup(thr,r)});
  n.out.gain.value=S.ms[0]*S.ms[0]*1.1;n.comp.threshold.value=-3-S.ms[1]*30;n.comp.ratio.value=3+S.ms[1]*9;n.comp.attack.value=mbA(S.ms2[2]);n.comp.release.value=.05+S.ms2[2]*.4;
  const w=S.ms2[3]*2;n.wLL.gain.value=n.wRR.gain.value=(1+w)/2;n.wLR.gain.value=n.wRL.gain.value=(1-w)/2;
  const lon=S.ms[3]>.01,ce=limCeil(S.ms2[0]),L=n.lim;n.limPre.gain.value=dbl(S.ms[3]*18);L.threshold.value=lon?ce:0;L.ratio.value=lon?20:1;L.knee.value=0;L.attack.value=.001;L.release.value=limRel(S.ms2[1]);n.limPost.gain.value=lon?1/mkup(ce,20):1;
  const ck=lon?ce.toFixed(1):'off';if(ck!==clipKey){clipKey=ck;n.clip.curve=clipCurve(lon?dbl(ce):0)}
  n.inst.gain.value=.8;   // REC LVL is the one level for what you play: it sets what you hear and what goes on the tape
  n.click.gain.value=S.tm[3];n.recIn.gain.value=S.tp[2]*1.25;if(n.instMon)n.instMon.gain.setTargetAtTime(S.tp[2]*1.25,now,.02);
  volEl.style.setProperty('--a',(S.ms[0]*270-135)+'deg')}


