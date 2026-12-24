// Sound levels, measured in the page: the FILTER effect takes away what it should, a recording plays back as loud as it was, every engine sounds
const {test}=require('./lib');
test({demo:false},async({W,E,ok})=>{
const f=await E(async()=>{S.mode='synth';S.inst='synth';S.slot=0;S.page=2;const P=cur();P.fxType=8;P.fxOn=true;
  const an=AC.createAnalyser();an.fftSize=2048;N.fxOut.connect(an);const buf=new Float32Array(2048);
  const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;const gg=AC.createGain();gg.gain.value=.3;src.connect(gg);gg.connect(N.fxIn);src.start();
  const out={};for(const [nm,v] of [['low',[.15,.15,.3,1]],['open',[.15,.95,.3,1]],['high',[.3,.9,.3,1]],['dry',[.15,.15,.3,0]]]){P.fx[8]=v;applyFx();await new Promise(r=>setTimeout(r,400));an.getFloatTimeDomainData(buf);out[nm]=Math.sqrt(buf.reduce((a,x)=>a+x*x,0)/buf.length)}
  src.stop();P.fxOn=false;applyFx();return out});
ok(f.low<f.dry*.3&&f.open>f.dry*.7&&f.high>f.low*3,'FILTER on noise: '+Object.entries(f).map(([k,v])=>k+' '+v.toFixed(3)).join(' · '));
const r=await E(async()=>{const an=AC.createAnalyser();an.fftSize=8192;N.master.connect(an);const buf=new Float32Array(an.fftSize);
  const rms=()=>{an.getFloatTimeDomainData(buf);let s=0;for(const v of buf)s+=v*v;return Math.sqrt(s/buf.length)},sl=ms=>new Promise(r=>setTimeout(r,ms)),m=x=>x.reduce((p,q)=>p+q)/x.length;
  for(let t=0;t<4;t++){tape.port.postMessage({t:'clear',track:t});ov[t].fill(0)}
  S.mode='tape';S.track=0;S.loop=false;tapeSet();
  const o=AC.createOscillator();o.frequency.value=220;const g=AC.createGain();g.gain.value=.3;o.connect(g);g.connect(N.inst);o.start();
  tape.port.postMessage({t:'seek',pos:0});await sl(300);S.playing=true;S.rec=true;tapeSet();await sl(900);const a=[];for(let i=0;i<5;i++){a.push(rms());await sl(150)}
  S.rec=false;S.playing=false;tapeSet();o.stop();o.disconnect();await sl(500);
  tape.port.postMessage({t:'seek',pos:0});await sl(200);S.playing=true;tapeSet();await sl(900);const b=[];for(let i=0;i<5;i++){b.push(rms());await sl(150)}
  S.playing=false;tapeSet();return{rec:m(a),play:m(b),db:20*Math.log10(m(b)/m(a))}});
ok(Math.abs(r.db)<1.5,'a recording plays back as loud as it was heard ('+r.db.toFixed(2)+' dB)');
const q=await E(async()=>{const an=AC.createAnalyser();an.fftSize=4096;N.inst.connect(an);const buf=new Float32Array(4096),sl=ms=>new Promise(r=>setTimeout(r,ms)),bad=[];S.mode='synth';S.inst='synth';S.slot=7;S.page=0;
  for(let e=0;e<ENG.length;e++){if(e===SMP)continue;setEngine(7,e);applyPreset(7,1);let pk=0;noteOn(60);for(let i=0;i<8;i++){await sl(60);an.getFloatTimeDomainData(buf);for(const v of buf)pk=Math.max(pk,Math.abs(v))}noteOff(60);await sl(60);if(!(pk>.003&&pk<4))bad.push(ENG[e].name+' '+pk.toFixed(4))}return{n:ENG.length,bad}});
ok(!q.bad.length,'every engine sounds when a key is played ('+q.n+')'+(q.bad.length?': '+q.bad.join(', '):''));
});
