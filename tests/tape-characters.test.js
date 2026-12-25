// Tape characters: CLEAN changes nothing, the others colour the tracks at about the same level, hiss only while the tape rolls, and the WAV mix has it too
const {test}=require('./lib');
test({demo:false},async({W,E,ok})=>{
const r=await E(async()=>{const sl=tWait,an=AC.createAnalyser();an.fftSize=8192;an.smoothingTimeConstant=0;N.tapeCh.out.connect(an);const f=new Float32Array(8192),F=new Float32Array(4096),rms=()=>{an.getFloatTimeDomainData(f);return Math.sqrt(f.reduce((a,x)=>a+x*x,0)/f.length)};
  S.mode='tape';S.playing=false;const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;const lp=new BiquadFilterNode(AC,{type:'lowpass',frequency:2500}),g=new GainNode(AC,{gain:.12});src.connect(lp);lp.connect(g);g.connect(N.tapeCh.in);const ref=AC.createAnalyser();ref.fftSize=8192;g.connect(ref);src.start();
  const o={lv:[],hi:[],hiss:[],still:[]};
  for(let c=0;c<4;c++){S.tc=[(c+.5)/4,.4,.4,0];applyTape();lp.frequency.value=2500;g.gain.value=.12;await sl(350);let a=0,h=0;for(let i=0;i<6;i++){await sl(90);a+=rms()/6}S.tc[1]=.9;applyTape();lp.frequency.value=20000;g.gain.value=.03;await sl(250);for(let i=0;i<6;i++){await sl(90);an.getFloatFrequencyData(F);const at=hz=>{const b=hz/(AC.sampleRate/8192)|0;return F.slice(b-150,b+150).reduce((x,y)=>x+y,0)/300};h+=(at(12000)-at(1500))/6}o.lv.push(a);o.hi.push(h)}
  S.tc[0]=0;applyTape();lp.frequency.value=2500;g.gain.value=.12;await sl(400);ref.getFloatTimeDomainData(f);o.ref=Math.sqrt(f.reduce((a,x)=>a+x*x,0)/f.length);g.disconnect();
  for(let c=0;c<4;c++){S.tc=[(c+.5)/4,.4,.4,1];S.playing=false;applyTape();await sl(350);o.still.push(rms());S.playing=true;applyTape();await sl(350);o.hiss.push(rms());S.playing=false;applyTape()}src.stop();return o});
const db=r.lv.map(v=>20*Math.log10(v/r.lv[0]));ok(Math.abs(20*Math.log10(r.lv[0]/r.ref))<.5,'CLEAN lets the tracks through as they are');
ok(db.slice(1).every(d=>Math.abs(d)<4),'the others play about as loud ('+db.slice(1).map(d=>d.toFixed(1)).join(' · ')+' dB)');ok(r.hi.slice(1).every(h=>h<r.hi[0]-4),'and duller at the top when worn ('+r.hi.map(h=>h.toFixed(1)).join(' · ')+' dB at 12 kHz against 1.5 kHz)');
ok(r.still.every(v=>v<1e-4)&&r.hiss[0]<1e-4&&r.hiss.slice(1).every(v=>v>3e-4&&v<.05),'hiss only while the tape rolls, never on CLEAN ('+r.hiss.map(v=>v.toFixed(4)).join(' · ')+'; stopped '+r.still.map(v=>v.toFixed(5)).join(' · ')+')');
// the knobs, and the WAV mix
const k=await E(()=>{S.overlay=null;S.shift=true;const p=params();const n=p.map(x=>x.n).join();p[0].arr[0]=0;encStep(0,1);const v=params()[0].val();encStep(0,-1);S.shift=false;return{n,v,back:params()[0].n,clean:tcTy()}});ok(k.n==='TAPE,WEAR,WOBBLE,HISS'&&k.v==='CASSETTE'&&k.back==='JOG'&&k.clean===0,'Shift + knobs on the tape: '+k.n+', one click is one tape');
const w=await E(async()=>{const sl=tWait;S.track=0;S.tpos=0;const o=AC.createOscillator();o.frequency.value=440;const g=new GainNode(AC,{gain:.3});o.connect(g);g.connect(N.inst);o.start();S.playing=true;S.rec=true;tapeSet();await sl(1200);S.playing=false;S.rec=false;tapeSet();o.stop();await sl(300);
  const mk=async c=>{S.tc=[(c+.5)/4,.5,.5,.5];const b=new Int16Array((await (await buildWav()).arrayBuffer()).slice(44));let s=0;for(const v of b)s+=(v/32768)**2;return{n:b.length,r:Math.sqrt(s/b.length),b}};
  const a=await mk(0),a2=await mk(0),c=await mk(1),df=(x,y)=>{let s=0;for(let i=0;i<Math.min(x.b.length,y.b.length);i++)s+=((x.b[i]-y.b[i])/32768)**2;return Math.sqrt(s/x.b.length)};S.tc[0]=0;return{r:a.r,c:c.r,same:df(a,a2),diff:df(a,c)}});
ok(w.r>.01&&w.same<1e-4&&w.diff>w.r*.1&&Math.abs(20*Math.log10(w.c/w.r))<5,'the WAV mix is made through the tape\'s character (level '+w.r.toFixed(3)+' clean, '+w.c.toFixed(3)+' cassette)');
});
