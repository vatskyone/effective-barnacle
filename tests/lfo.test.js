// The LFOs: old saves keep their targets, in time with the tempo they follow the beat clock, and they move the effect's own knobs
const {test,openApp}=require('./lib');
test({demo:false},async({W,E,ok,b})=>{
const old=await E(()=>{const d=JSON.parse(snapshot());d.ver=7;d.S.sqp=d.S.sqp.slice(0,4);delete d.S.tc;d.synthP.forEach((P,i)=>{P.lfo=[.5,.5,((i%9)+.5)/9,0];P.lfo2=[.5,.5,.9999,0];P.fxType=0});d.drumP.forEach(P=>{P.lfo=[.5,.5,4.2/9,0];delete P.lfo2;P.fx=P.fx.slice(0,8)});
  d.S.up=ENG.map(()=>[]);d.S.up[0]=[{n:'OLD',eng:[0,0,0,0],env:[0,0,0,0],ft:0,fx:JSON.parse(JSON.stringify(d.synthP[0].fx)),lfo:[.5,.5,8.5/9,0]}];return JSON.stringify(d)});
const T2=await openApp({demo:false,storage:{'web1.v1':old}});
const m=await T2.E(()=>({a:synthP.map(P=>idx(P.lfo[2],12)),b:synthP.map(P=>idx(P.lfo2[2],12)),d:drumP.map(P=>idx(P.lfo[2],12)),u:idx(S.up[0][0].lfo[2],12),q:S.sqp.map(q=>q.length),tc:S.tc,fx:drumP[0].fx.length,ver:JSON.parse(snapshot()).ver}));
ok(m.a.every((v,i)=>v===i%9)&&m.b.every(v=>v===8)&&m.d.every(v=>v===4)&&m.u===8,'an older save: every LFO still moves what it did');
ok(m.q.join()==='4,4,4,4,8,8'&&m.tc[0]===0&&m.fx===9&&m.ver===8,'and gets the new sequencers\' values and a CLEAN tape');
await T2.p.reload();await T2.W(1200);ok(await T2.E(()=>synthP.every((P,i)=>idx(P.lfo[2],12)===i%9)),'the change is made only once');ok(!T2.errs,'no page errors with the older save');await T2.b.close();
// in time
await E(()=>{S.mode='synth';S.inst='synth';S.slot=0;S.page=3;S.overlay=null;S.bpm=120;S.tm[0]=.5;const P=cur();P.lfo=[.55,1,1.5/12,0];P.lfo2=[.1,.5,2.5/12,.8];press('t3')});await W(200);
const kn=await E(()=>({v:params()[0].val(),s:[cur().lfo[4],cur().lfo2[4]]}));ok(kn.v==='1/4'&&kn.s.join()==='1,1','T4 again: both LFOs in beats ('+kn.v+')');
const meas=()=>E(async()=>{let mx=0;for(let i=0;i<25;i++){await new Promise(r=>setTimeout(r,33));const t=AC.currentTime;[0,1].forEach(k=>{const L=k?cur().lfo2:cur().lfo,w=k?32:1,d=lfoPh(k,t)-beatNow(t).b/lfoLen(L),e=Math.abs(d-Math.round(d/w)*w);mx=Math.max(mx,e)})}return mx});
let e=await meas();ok(e<.05,'on the beat while the tape is stopped ('+e.toFixed(3)+' of a wave)');
await E(()=>{S.mode='tape';press('play')});await W(900);e=await meas();ok(e<.05,'on the beat while the tape rolls ('+e.toFixed(3)+')');await E(()=>{press('stop');S.mode='synth'});
const au=await E(async()=>{const c=AC.createConstantSource();c.offset.value=.5;c.connect(N.synthIn);c.start();const an=AC.createAnalyser();an.fftSize=256;N.trem.connect(an);const f=new Float32Array(256),A=[];for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,17));an.getFloatTimeDomainData(f);const t=AC.currentTime,ph=beatNow(t).b;A.push([f[255],Math.sin(ph*6.2832)])}c.stop();
  const M=k=>A.reduce((s,a)=>s+a[k],0)/A.length,m0=M(0),m1=M(1);let xy=0,xx=0,yy=0;A.forEach(a=>{xy+=(a[0]-m0)*(a[1]-m1);xx+=(a[0]-m0)**2;yy+=(a[1]-m1)**2});return xy/Math.sqrt(xx*yy)});ok(au>.9,'the volume you hear goes up and down with the beat (match '+au.toFixed(2)+')');
await E(()=>{S.shift=true;params()[0].push();S.shift=false});ok(await E(()=>cur().lfo[4]===1&&!cur().lfo2[4]),'a push on RATE changes one LFO only');await E(()=>{params()[0].push()});ok(await E(()=>/Hz/.test(params()[0].val())),'and back to Hz');
// on the effect's knobs
const fx=await E(async()=>{const P=cur();P.fxOn=true;P.lfo2[1]=0;const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;src.connect(N.fxIn);src.start();const an=AC.createAnalyser();an.fftSize=1024;N.fxOut.connect(an);const f=new Float32Array(1024),sl=ms=>new Promise(r=>setTimeout(r,ms));
  const run=async(ty,vals,d,amt)=>{P.fxType=ty;P.fx[ty]=vals;P.lfo=[.6,amt,(d+.5)/12,0];applyPatch();await sl(300);let lo=9,hi=0;for(let i=0;i<50;i++){await sl(25);an.getFloatTimeDomainData(f);const r=Math.sqrt(f.reduce((a,x)=>a+x*x,0)/1024);lo=Math.min(lo,r);hi=Math.max(hi,r)}return hi/lo};
  const o={cut0:await run(8,[.15,.55,.2,1],10,0),cut:await run(8,[.15,.55,.2,1],10,.8),rad0:await run(7,[.4,.1,0,1],9,0),rad:await run(7,[.4,.1,0,1],9,.9)};o.kept=P.fx[8][1]===.55&&P.fx[7][0]===.4;
  P.fxType=8;P.lfo[2]=10.5/12;o.nm=lfoDN(lfoDi(P.lfo));P.fxType=1;P.lfo[2]=9.5/12;o.room=lfoDN(lfoDi(P.lfo));P.lfo[1]=0;applyPatch();src.stop();return o});
ok(fx.cut>fx.cut0*2,'an LFO sweeps the FILTER\'s cutoff (level swings ×'+fx.cut.toFixed(1)+', ×'+fx.cut0.toFixed(1)+' without)');ok(fx.rad>fx.rad0*1.25,'and other effects\' knobs (RADIO: ×'+fx.rad.toFixed(1)+', ×'+fx.rad0.toFixed(1)+' without)');
ok(fx.kept,'the knob itself stays where you left it');ok(fx.nm==='FX CUTOFF'&&fx.room==='FX MIX','DEST names the knob ('+fx.nm+'); a room\'s SIZE can\'t move, so it stays on FX MIX');
});
