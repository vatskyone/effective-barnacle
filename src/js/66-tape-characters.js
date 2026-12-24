/* ── tape characters (tape, Shift + knobs): what the four tracks are played back through ──
   CLEAN: the tape as recorded, nothing in the way. CASSETTE: a worn cassette, a soft top, a push in the low end, wow and flutter, hiss.
   REEL: an old open reel, warm and thick, a slow wow. WIRE: a wire recorder, thin and nasal, a fast flutter and crackling noise.
   WEAR: how dull and driven it is. WOBBLE: wow and flutter. HISS: its noise, only while the tape rolls.
   The tracks themselves are never changed: the live notes, BOUNCE and the stems stay clean, the WAV mix is made through the same chain */
const TCN=['CLEAN','CASSETTE','REEL','WIRE'],tcTy=()=>idx(S.tc[0],4),TCS=[null,
  //    level, high-pass, push: Hz dB, top: new to worn Hz, drive, wow: Hz s, flutter: Hz s, hiss: level, from Hz, to Hz
  {lv:.86,hp:45,pf:110,pg:3.5,lp:[15000,3800],dr:[1.2,3.2],w:[.8,.0011],f:[7.3,.00016],h:[.012,1800,9000]},
  {lv:.82,hp:28,pf:75,pg:4.5,lp:[17000,6500],dr:[1.6,4.5],w:[.42,.0019],f:[5.1,.0001],h:[.007,700,6000]},
  {lv:.6,hp:280,pf:1250,pg:7,lp:[5200,1900],dr:[2,6],w:[1.7,.0008],f:[13,.0003],h:[.016,500,3500]}];
function buildTape(ctx){const G=v=>new GainNode(ctx,{gain:v}),F=(type,frequency,Q=.6)=>new BiquadFilterNode(ctx,{type,frequency,Q}),
    u={in:G(1),out:G(1),dry:G(1),wet:G(0),hp:F('highpass',30),pk:F('peaking',100,.8),sh:new WaveShaperNode(ctx,{oversample:'2x'}),lp:F('lowpass',15000),lp2:F('lowpass',15000,-3),d:new DelayNode(ctx,{maxDelayTime:.05,delayTime:.004}),
      wo:new OscillatorNode(ctx,{frequency:.8}),fl:new OscillatorNode(ctx,{frequency:7}),wg:G(0),fg:G(0),hh:F('highpass',1000),hl:F('lowpass',9000),hg:G(0),on:false,k:-1};
  u.in.connect(u.dry);u.dry.connect(u.out);u.hp.connect(u.pk);u.pk.connect(u.sh);u.sh.connect(u.lp);u.lp.connect(u.lp2);u.lp2.connect(u.d);u.d.connect(u.wet);u.wet.connect(u.out);
  u.wo.connect(u.wg);u.fl.connect(u.fg);u.wg.connect(u.d.delayTime);u.fg.connect(u.d.delayTime);u.wo.start();u.fl.start();
  const sr=ctx.sampleRate,b=ctx.createBuffer(1,sr*3,sr),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)+(Math.random()<.0002?(Math.random()*2-1)*5:0);   // hiss with a few crackles
  const nz=new AudioBufferSourceNode(ctx,{buffer:b,loop:true});nz.connect(u.hh);u.hh.connect(u.hl);u.hl.connect(u.hg);u.hg.connect(u.wet);nz.start();return u}
// sets a chain to the character of the project; roll: the tape is moving (its noise is heard)
function setTape(u,roll,at){const C=TCS[tcTy()],T=(p,v)=>at===0?p.value=v:p.setTargetAtTime(v,at,.03);
  if(!C){T(u.dry.gain,1);T(u.wet.gain,0);if(u.on){u.in.disconnect(u.hp);u.on=false}return}
  if(!u.on){u.in.connect(u.hp);u.on=true}
  const[,w,wb,h]=S.tc,q=b=>b[0]*(b[1]/b[0])**w,lp=q(C.lp),k=C.dr[0]+(C.dr[1]-C.dr[0])*w;T(u.dry.gain,0);T(u.wet.gain,C.lv);
  T(u.hp.frequency,C.hp);T(u.pk.frequency,C.pf);T(u.pk.gain,C.pg*(.5+w*.5));T(u.lp.frequency,lp);T(u.lp2.frequency,Math.min(20000,lp*1.3));
  const kk=Math.round(k*20)/20;if(kk!==u.k){u.k=kk;u.sh.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh((i/1024-1)*kk)/kk**.8)}   // quiet sounds come up as the drive goes up, so the level stays about the same
  T(u.wo.frequency,C.w[0]);T(u.fl.frequency,C.f[0]);T(u.wg.gain,C.w[1]*wb*wb*1.6);T(u.fg.gain,C.f[1]*wb*1.6);
  T(u.hh.frequency,C.h[1]);T(u.hl.frequency,C.h[2]);T(u.hg.gain,roll?C.h[0]*h*h*2:0)}
const TCU={on:false};   // the four values take the place of the tape's knobs while you turn them with Shift held
function applyTape(){if(AC&&N.tapeCh)setTape(N.tapeCh,S.playing,AC.currentTime)}
function tapeChParams(){const A=()=>{TCU.on=true;applyTape()},x=v=>tcTy()?pct(v):'—';return[mk(S.tc,0,'TAPE',v=>TCN[idx(v,4)],A),mk(S.tc,1,'WEAR',x,A),mk(S.tc,2,'WOBBLE',x,A),mk(S.tc,3,'HISS',x,A)]}

/* the reels of each character. Layer 1: the dark disc and the tape on it, layer 2: what turns on top. f: how much tape is on it */
const REELD=[null,
  // CASSETTE: no flange, only the tape and a small hub with teeth pointing in
  (x,y,R,f,rot,ly,TW,rc)=>{const r0=R*.3,pk=r0+f*R*.6;if(ly===1){pd(x,y,pk,rc?'#1E1012':'#17141F');g.globalAlpha=.7;for(let r=r0+2.5;r<pk-1;r+=3)pc(x,y,r,rc?'#3A1A1A':'#25203A',.6);g.globalAlpha=1;return}
    pc(x,y,pk,rc?'#7a2c26':LC.lb,PW.s);pd(x,y,r0,LC.bg);pc(x,y,r0,TW,PW.m);for(let k=0;k<6;k++){const a=-rot+k*1.0472,c=Math.cos(a),s=Math.sin(a);pl(x+c*r0,y+s*r0,x+c*r0*.55,y+s*r0*.55,TW,PW.m)}},
  // REEL: a big flange with round holes, a little bent when WOBBLE is up
  (x,y,R,f,rot,ly,TW,rc)=>{const r0=R*.3,pk=r0+f*R*.6,b=S.tc[2]*1.6;x+=Math.cos(rot)*b;y+=Math.sin(rot)*b*.4;
    if(ly===1){pd(x,y,R,'#0D0C13');pd(x,y,pk,rc?'#1E1012':'#17141F');g.globalAlpha=.7;for(let r=r0+2.5;r<pk-1;r+=3)pc(x,y,r,rc?'#3A1A1A':'#25203A',.6);g.globalAlpha=1;pc(x,y,pk,rc?'#5a2622':LC.dv3,PW.h);return}
    pc(x,y,R,TW,PW.m);for(let k=0;k<5;k++){const a=-rot+k*1.2566;pc(x+Math.cos(a)*R*.62,y+Math.sin(a)*R*.62,R*.17,TW,PW.s);pd(x+Math.cos(a+.6283)*R*.86,y+Math.sin(a+.6283)*R*.86,1,TW)}
    pd(x,y,r0*.9,LC.bg);pc(x,y,r0*.9,TW,PW.s);for(let k=0;k<3;k++){const a=-rot+k*2.0944;pl(x,y,x+Math.cos(a)*r0*.62,y+Math.sin(a)*r0*.62,TW,PW.m)}},
  // WIRE: a spool of steel wire, wound criss-cross, with thin spokes
  (x,y,R,f,rot,ly,TW,rc)=>{const r0=R*.42,pk=r0+f*R*.4,wc=rc?'#7a2c26':'#8a7438';if(ly===1){pd(x,y,R*.9,'#0D0C13');
      g.globalAlpha=.75;const n=22;for(let k=0;k<n;k++){const a=-rot+k*6.2832/n;for(const d of[-.5,.5])pl(x+Math.cos(a)*r0,y+Math.sin(a)*r0,x+Math.cos(a+d)*pk,y+Math.sin(a+d)*pk,wc,PW.h*.7)}g.globalAlpha=1;pc(x,y,pk,wc,PW.s);return}
    pc(x,y,R*.9,TW,PW.m);pd(x,y,r0,LC.bg);pc(x,y,r0,TW,PW.s);for(let k=0;k<8;k++){const a=-rot+k*.7854;pl(x+Math.cos(a)*r0*.3,y+Math.sin(a)*r0*.3,x+Math.cos(a)*r0,y+Math.sin(a)*r0,TW,PW.h)}pd(x,y,r0*.3,TW)}];
// behind the reels: the cassette's shell, its screws, and the scratches it gets with WEAR
function tapeShell(dx,ry,R){if(tcTy()!==1)return;const x0=CX-dx-R-3,x1=CX+dx+R+3,y0=ry-R-3,y1=ry+R+6;prr(x0,y0,x1-x0,y1-y0,LC.dv3,PW.s,7);
  [[x0+7,y0+7],[x1-7,y0+7],[x0+7,y1-7],[x1-7,y1-7]].forEach(([x,y],k)=>{pc(x,y,2.4,LC.dv3,PW.h);pl(x-1.4,y-1.4+k%2*2.8,x+1.4,y+1.4-k%2*2.8,LC.dv3,PW.h)});
  const n=Math.round(S.tc[1]*12);for(let k=0;k<n;k++){const x=x0+16+hash(k+3)*(x1-x0-50),y=y0+4+(k%2?hash(k+31)*7:y1-y0-15+hash(k+31)*6);pl(x,y,x+5+hash(k+70)*14,y+(hash(k+90)-.5)*4,LC.dv2,PW.h)}}
