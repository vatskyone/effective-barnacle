/* ── the analog layer: what makes the vintage engines sound like old hardware. ANA = how much, per engine: the analog ones fully or nearly
   (a supersaw, a bassline box and a rave lead drift less; STRINGS and PULSE had steadier oscillators), the modular-style SPIRAL and CHAOS
   by half, a touch for BOOM, VOWEL and TALK, none for the digital, electromechanical and acoustic ones; DRIFT on the play-mode page scales it up to 4×.
   · free-running oscillators: each is already running when its note starts, at a random point of its cycle, so no two notes begin alike
   · drift: each oscillator of a voice wanders slowly on its own, a few cents
   · part tolerance: each oscillator a little off and each filter's cutoff a few % off, a new set for every note
   · the ensemble and the chorus: one per output, shared by all the voices that send to it, so they sway as one (as on the old polys) */
//          CLU FM  STR PUL ORG FLD HER STM NEO LAD ORB VEL BRS AUR ACD HOO PLK TIN BOM MAL GRN VOW CHP FLT BOW REE PRI BYT SPI CHA TLK BWL TAB SYN KNK RNG FUZ BEL
const ANA=[1,  0,  .7, .5, 0,  1,  1,  .8, .6, 1,  1,  1,  1,  1,  .6, .7, 0,  0,  .3, 0,  0,  .3, 0,  0,  0,  0,  0,  0,  .5, .5, .3, 0,  0,  1,  0,  1,  0,  0];let ANAK=0;
const CRV={},crv=k=>CRV[k]||(CRV[k]=satCurve(k));  // drive curves, made once
const orbSw=v=>.02+v*v*1.2+v**4*2.8;  // ORBIT's SWELL in seconds: as before at the low end, up to 4 s at the top  // engines past the list: 0
const anaK=(P,E)=>E===SMP?0:(P.e===CUS?ueSnap(P).v[22]*1.2:ANA[P.e]||0)*(1+3*(P.pm?P.pm[2]:0));
const ctol=x=>x*(1+(Math.random()*2-1)*.07*ANAK);  // a cutoff, a few % off
// when a free-running oscillator starts: early if the note is scheduled ahead (so it is mid-cycle at the note), else up to 6 ms late
const vst=(f,t,ph=Math.random())=>{const e=t-ph/f;return e>=AC.currentTime+.003?e:t+ph*Math.min(1/f,.006)};
const vco=(type,f,t,det=0,st=vst(f,t))=>{const o=AC.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.start(st);return o};
// a sine starting at phase k × 30° (kept per audio context: the offline renders have their own)
const PHW=new WeakMap();function phw(k){let A=PHW.get(AC);if(!A)PHW.set(AC,A=[]);k=((k%12)+12)%12;
  if(!A[k]){const a=k*Math.PI/6;A[k]=AC.createPeriodicWave(new Float32Array([0,Math.sin(a)]),new Float32Array([0,Math.cos(a)]))}return A[k]}
// an LFO in step with the clock: every voice of the slot swings together, like the single LFO of an old poly
const lfoAt=(r,t)=>{const o=AC.createOscillator();o.setPeriodicWave(phw(Math.round(((t*r)%1)*12)));o.frequency.value=r;o.start(t);return o};
// the drift: four slow random lines, 32 s long, looping without a seam (made once and shared, also by the offline renders)
let DRB=null;function drB(){if(DRB)return DRB;const n=960,L=96000;DRB=new AudioBuffer({numberOfChannels:4,length:L,sampleRate:3000});
  for(let c=0;c<4;c++){const lo=new Float32Array(n+1),H=[];for(let k=1;k<=24;k++)H.push([k,(Math.random()*2-1)/k**.8,Math.random()*6.2832]);let mx=1e-6;
    for(let i=0;i<=n;i++){let v=0;for(const[k,a,ph]of H)v+=a*Math.sin(6.2832*k*i/n+ph);lo[i]=v;mx=Math.max(mx,Math.abs(v))}
    const d=DRB.getChannelData(c);for(let i=0;i<L;i++){const x=i/100,j=Math.floor(x),u=x-j;d[i]=(lo[j]+(lo[Math.min(n,j+1)]-lo[j])*u)/mx}}return DRB}
// a voice just built gets its drift and tolerance. e.dg groups the pitches that must move together (PULSE's two saws and its sub), e.dw adds wander (AURORA)
function anaOn(e,t){const k=ANAK;if(k<.01||e.arp||!e.det.length)return;
  const b=AC.createBufferSource(),sp=AC.createChannelSplitter(4);b.buffer=drB();b.loop=true;b.playbackRate.value=.6+Math.random()*.5;b.connect(sp);b.start(t,Math.random()*31);
  (e.dg||e.det.map(p=>[p])).forEach((G,i)=>{const st=(Math.random()*2-1)*2.5*k,g=gn((Math.random()<.5?-1:1)*((2+Math.random()*2)*k+(e.dw||0)));sp.connect(g,i%4);G.forEach(p=>{p.value+=st;g.connect(p);try{p.automationRate='k-rate'}catch(_){}})});
  e.srcs.push(b)}
// the ensemble ('e': three lines swaying slowly with a fast shimmer on top, a third of a turn apart, left / centre / right) and the chorus
// ('c': two lines, left and right, sweeping against each other). One of each per output, made when a voice first sends to it
const ENSM=new WeakMap();function ensOf(dest,kd){let m=ENSM.get(dest);if(!m)ENSM.set(dest,m={});if(m[kd])return m[kd];const inp=gn(1),t=AC.currentTime;
  (kd==='e'?[-.75,0,.75]:[-.9,.9]).forEach((pp,i)=>{const d=AC.createDelay(.05),pn=spn(pp),gg=gn(kd==='e'?.45:.6);
    const L=(r,ph,dep)=>{const o=AC.createOscillator(),g=gn(dep);o.setPeriodicWave(phw(ph));o.frequency.value=r;o.start(t);o.connect(g);g.connect(d.delayTime)};
    if(kd==='e'){d.delayTime.value=.0065+i*.0012;L(.62,i*4,.0016);L(6.1,i*4,.00012)}else{d.delayTime.value=.0045;L(.5,i*6,.0017)}
    inp.connect(d);d.connect(gg);gg.connect(pn);pn.connect(dest)});return m[kd]=inp}
/* ── period gear: one stage per output for each kind, shared by all the voices that go through it, as the old gear was (one converter,
   one tape machine, one amp, one rotary speaker). An engine names its stage in .ins (set below the engine list); other voices go straight out.
   · grit: the converter of an early digital synth or sampler: fewer bits and a lower rate (the 'lofi' worklet; where it is not loaded,
     as in an offline render, only the bits), then its output filter
   · tape: soft saturation, a softer top and bottom, and a little wow and flutter
   · amp: a small valve amp and its speaker: a low cut, soft drive and a rolled-off top with a little bump
   · rot: a rotary speaker: a horn and a drum spinning at their own slow speeds, each moving its pitch, level and place */
// the period stage a synth plays through: the bit depth of its output converter, ROTARY (blinking at the horn's speed), TAPE, AMP or VOCODER
const INS={dusty:{k:'grit',b:12,h:3,lp:7500},rbox:{k:'tape',d:1.3,hp:45,lp:7000,w:0,fl:0},fm:{k:'grit',b:12,h:1,lp:15000},kink:{k:'grit',b:10,h:2,lp:9000},table:{k:'grit',b:10,h:2,lp:10000},prism:{k:'grit',b:12,h:1,lp:13000},
  chip:{k:'grit',b:8,h:2,lp:12000},byte:{k:'grit',b:8,h:2,lp:11000},grain:{k:'grit',b:12,h:2,lp:11000},
  soft:{k:'tape',d:1.2,hp:30,lp:11000,w:.00015,fl:.00002},felt:{k:'tape',d:1.3,hp:30,lp:9500,w:0,fl:.00002},replay:{k:'tape',d:1.5,hp:140,lp:7500,w:.0006,fl:.00006},
  mic:{k:'tape',d:1.3,hp:110,lp:8500,w:.0001,fl:.00002},tine:{k:'amp',d:1.6,hp:70,lp:6500},voc:{k:'amp',d:1.3,hp:90,lp:8000},cab:{k:'amp',d:1.15,hp:80,lp:4800},rot:{k:'rot'}};
const INSM=new WeakMap(),BITC={};
const bitCurve=b=>BITC[b]||(BITC[b]=(()=>{const n=65536,c=new Float32Array(n),L=2**(b-1);for(let i=0;i<n;i++)c[i]=Math.round((i/(n-1)*2-1)*L)/L;return c})());
function insOf(dest,key){let m=INSM.get(dest);if(!m)INSM.set(dest,m={});if(m[key])return m[key];const s=INS[key],inp=gn(1),t=AC.currentTime;let o=inp;
  const sat=k=>{const sh=AC.createWaveShaper(),pg=gn(Math.tanh(k)/k);sh.curve=crv(k);o.connect(sh);sh.connect(pg);o=pg};  // soft drive that leaves a small signal as loud as it came in
  if(s.k==='grit'){let w;try{w=new AudioWorkletNode(AC,'lofi',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});w.parameters.get('hold').value=s.h;w.parameters.get('bits').value=s.b}
    catch(_){w=AC.createWaveShaper();w.curve=bitCurve(s.b)}const l1=flt('lowpass',s.lp,.7),l2=flt('lowpass',s.lp,.5);o.connect(w);w.connect(l1);l1.connect(l2);o=l2}
  else if(s.k==='rot'){sat(1.3);const x=o;o=gn(1.55);
    [['highpass',.85,.00035,.3,.8],['lowpass',.68,.0002,.15,.35]].forEach(([ty,r,dep,am,pw])=>{const bf=flt(ty,800,.6),d=AC.createDelay(.02),a=gn(1-am),pn=spn(0),l=AC.createOscillator(),g1=gn(dep),g2=gn(am),g3=gn(pw);
      d.delayTime.value=.004;l.frequency.value=r;l.start(t);l.connect(g1);g1.connect(d.delayTime);l.connect(g2);g2.connect(a.gain);l.connect(g3);g3.connect(pn.pan);x.connect(bf);bf.connect(d);d.connect(a);a.connect(pn);pn.connect(o)})}
  else{const hp=flt('highpass',s.hp,.6);o.connect(hp);o=hp;sat(s.d);const lp=flt('lowpass',s.lp,s.k==='amp'?.9:.6);o.connect(lp);o=lp;
    if(s.w||s.fl){const d=AC.createDelay(.05);d.delayTime.value=.006;[[.55,s.w],[6.8,s.fl]].forEach(([r,a])=>{if(!a)return;const l=AC.createOscillator(),g=gn(a);l.frequency.value=r;l.start(t);l.connect(g);g.connect(d.delayTime)});o.connect(d);o=d}}
  o.connect(dest);return m[key]=inp}
// BYTE's formulas, shared by the sound (copied into the worklet source below) and the screen. p counts 256 per period of the note,
// s counts the pattern's steps (at the tempo), k is SHIFT (0–7) and r the position inside the step (0–255). Each returns 0–255.
const BYTEN=['ARP','PULSE','GATE','STEPS','CHORD','FRACTAL','XOR','DUST'];
const BYTEF=[
 (p,s,k,r)=>((p*((0x58645684>>>(((s+k)&7)*4))&15)>>2)&255)*(256-(r>>1))>>8,  // ARP: root, octave, fifth, third…, each step fading like a pluck
 (p,s,k,r)=>(p&255)<((((s+1)*(k+3)*37)&223)+32)?255:0,  // PULSE: a pulse whose width jumps every step
 (p,s,k,r)=>((0x9AD5>>((s+k)&15))&1)?p&255:(p>>1)&127,  // GATE: a 16-step rhythm between the note and a quieter octave below
 (p,s,k,r)=>(p*(1+((s+k)&3))>>((s>>2)&1))&255,  // STEPS: harmonics 1–4 stepping, an octave lower every other group of 4 steps
 (p,s,k,r)=>{const c=(s+k)&3,m=c===0?0x654:c===1?0x865:c===2?0xA86:0x864;return((((p*(m&15))>>2)&255)+(((p*((m>>4)&15))>>2)&255)+(((p*(m>>8))>>2)&255))/3|0},  // CHORD: a major triad through its inversions
 (p,s,k,r)=>(p&(p>>(4+((s+k)&3))))&255,  // FRACTAL: the wave folds into itself, a new shape each step
 (p,s,k,r)=>(p^(p>>(1+((s+k)&3))))&255,  // XOR: the wave XORed with a shifted copy of itself
 (p,s,k,r)=>((p*(((s*13+k*7)&15)|1))^(p>>(2+(k&3))))&255];  // DUST: harmonics and a sub layer scrambled every step

// TABLE's wavetables, shared by the sound (copied into the worklet source below) and the screen. Each set has 8 frames (u = 0…1).
// A set of kind 'h' gives the sine amplitude of harmonic n; a set of kind 'w' gives the wave itself at phase x (0–1)
const TBLN=['ANALOG','SWEEP','VOCAL','ORGAN','GLASS','FM','FOLD','DIGITAL'],TBLK='whhhhwww';
const TBLF=[
 (u,x)=>{const i=Math.round(u*7);if(i===0)return Math.sin(2*Math.PI*x);if(i===4)return x<.5?1:-1;  // ANALOG: sine, triangle, two steps to a saw, square, three narrowing pulses
   if(i<4){const pk=[0,.25,.36,.47][i];return x<pk?x/pk:x<1-pk?1-2*(x-pk)/(1-2*pk):(x-1)/pk}return x<[0,0,0,0,0,.3,.15,.06][i]?1:-1},
 (u,n)=>{const c=1.5*Math.pow(32,u),r=n/c;return 1/n/Math.sqrt((1-r*r)*(1-r*r)+r*r/16)},  // SWEEP: a saw through a resonant low-pass that opens across the set
 (u,n)=>{const V=[[300,870,2240],[440,1020,2240],[570,840,2410],[730,1090,2440],[660,1720,2410],[530,1840,2480],[390,1990,2550],[270,2290,3010]][Math.round(u*7)],f=n*110;
   let a=0;for(let k=0;k<3;k++){const b=60+V[k]*.06;a+=[1,.55,.3][k]/(1+((f-V[k])/b)*((f-V[k])/b))}return a/Math.pow(n,.6)},  // VOCAL: a voice singing U, O, A… to I
 (u,n)=>[[1],[1,.5],[1,0,.6],[1,.7,.5,.4],[1,.8,.6,.8,0,.5],[1,.6,.8,.6,.5,.6,0,.5],[.6,1,.5,1,.3,.8,0,.9],[1,1,.9,1,.7,.9,0,1,0,.6,0,.6,0,0,0,.5]][Math.round(u*7)][n-1]||0,  // ORGAN: drawbar mixes, from one flute to full
 (u,n)=>{const c=Math.pow(24,u),w=.8+c*.12;return(n===1?.35:0)+Math.exp(-((n-c)/w)*((n-c)/w))/Math.sqrt(n)},  // GLASS: a narrow band of harmonics that climbs from the 1st to the 24th
 (u,x)=>{const i=Math.round(u*7);return Math.sin(2*Math.PI*x+[0,1,2.5,1.5,3,2,4,3][i]*Math.sin(2*Math.PI*x*[1,1,1,2,2,3,3,5][i]))},  // FM: one sine bending another, by ratio and index
 (u,x)=>{const v=Math.sin(2*Math.PI*x)*(1+u*5.5),q=(v+1)/4;return 4*Math.abs(q-Math.floor(q+.5))-1},  // FOLD: a sine folded back on itself, more each frame
 (u,x)=>{const i=Math.round(u*7),j=Math.floor(x*256);return(((j*[1,1,3,2,5,3,7,9][i])^(j>>[8,1,2,1,3,1,2,4][i]))&255)/127.5-1}];  // DIGITAL: integer patterns, as a sound chip would make them
// KINK's bent phase, also shared by the sound and the screen: sh is the SHAPE, a how far it bends (0 = a plain cosine),
// dm the shortest a fast part may get (so high notes do not alias)
const KINKN=['SAW','SQUARE','PULSE','TWIN'],KINKQ=(sh,a,ph,dm)=>{if(sh===0){const d=Math.max(dm,.5-.49*a);return ph<d?ph*.5/d:.5+(ph-d)*.5/(1-d)}
  const h=ph<.5?ph:ph-.5,b=ph<.5?0:.5;if(sh===1){const d=Math.max(dm,.5-.49*a);return b+(h<d?h*.5/d:.5)}
  if(sh===2){const w=Math.max(2*dm,1-.95*a);return ph<1-w?0:(ph-1+w)/w}
  const d=Math.max(dm*.5,.25-.24*a);return b+(h<d?h*.25/d:.25+(h-d)*.25/(.5-d))};
