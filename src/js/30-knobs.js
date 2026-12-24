/* ───────────── params on encoders ───────────── */
const mk=(arr,i,n,fmt,cb)=>({n,val:()=>(fmt||pct)(arr[i]),fm:fmt||pct,turn(d){arr[i]=clamp(arr[i]+d);cb&&cb()},arr,i});
const FXN=['ECHO','ROOM','CRUSH','SWIRL','BOUNCE','COIL','CUBE','RADIO','FILTER'],FXP=[['TIME','REPEAT','TONE','MIX'],['SIZE','DAMP','PRE','MIX'],['CRUSH','DRIVE','TONE','MIX'],['RATE','DEPTH','FEEDBK','MIX'],
  ['TIME','WOBBLE','FEEDBK','MIX'],['TONE','TENSION','DAMP','MIX'],['SIZE','SHAPE','FEEDBK','MIX'],['BAND','CRUSH','STATIC','MIX'],['TYPE','CUTOFF','RESO','MIX']];
const LFD=['PITCH','AMP','PAN','TONE','FX MIX','KNOB 1','KNOB 2','KNOB 3','KNOB 4','FX KNOB 1','FX KNOB 2','FX KNOB 3'],LFS=['SINE','TRI','SQR','SAW','RANDOM','DRIFT'],RATES=['1/4','1/8','1/16','1/32'],DIRS=['FWD','REV','PING','RND'];
const ARPM=['UP','DOWN','UPDN','RND'],SEQT=['CHAIN','PATTERN','ARP','ENDLESS','BUS','FROGS'];const octF=v=>{const o=idx(v,5)-2;return(o>0?'+':'')+o},holdOff=()=>{if(S.sqp[seq.type][7]<=.5&&!seq.held.size){seq.pads=[];seq.playing=false}};
const patStep=()=>idx(S.sqp[1][0],16),patLen=()=>1+idx(S.sqp[1][2],16);
const fmtT=s=>{const m=Math.floor(s/60),x=s-m*60;return m+':'+(x<10?'0':'')+x.toFixed(1)};
function params(){
  if(S.overlay==='save')return saveParams();
  if(S.overlay==='sys')return sysParams();
  if(S.overlay==='proj')return pjParams();
  if(S.overlay==='sfx')return sfxParams();
  if(S.overlay==='usb')return usbParams();
  if(S.overlay==='key'&&KC.pg===1)return progParams();
  if(S.overlay==='key'&&KC.pg===2)return bassParams();
  if(S.overlay==='key'&&KC.pg===3)return melParams();
  if(S.overlay==='key')return S.shift?[mk(S.kc2,0,'VOICING',v=>VOIC[idx(v,5)]),mk(S.kc2,1,'STRUM',v=>v<.02?'OFF':Math.round(v*v*120)+'ms'),mk(S.kc2,2,'ADD BASS',v=>v>.5?'ON':'OFF'),mk(S.kc2,3,'KEY GUIDE',v=>v>.5?'ON':'OFF',keyGuide)]
    :[mk(S.kc,0,'KEY',v=>NOTE_N[idx(v,12)],keyGuide),mk(S.kc,1,'SCALE',v=>SCL[idx(v,SCL.length)][0],keyGuide),mk(S.kc,2,'KEYS',v=>kScl()?KMAP[idx(v,2)]:'—',keyGuide),mk(S.kc,3,'CHORD',v=>CHD[idx(v,CHD.length)][0])];
  if(S.overlay==='recm'){const A=()=>{recSource();tapeSet()};return S.shift?[mk(S.rm2,0,'THRESHOLD',pct),mk(S.rm2,1,'MONITOR',pct,recSource),mk(S.rm2,2,'PUNCH',v=>RPUNCH[idx(v,2)],tapeSet),mk(S.rm2,3,'INPUT',v=>v>.5?'LINE IN':'MIC',recSource)]
    :[mk(S.rm,0,'SOURCE',v=>RSRC[idx(v,3)],A),mk(S.rm,1,'KEEP OLD',v=>v>.99?'ALL':v<.01?'NONE':pct(v)+'%',tapeSet),mk(S.rm,2,'START',v=>RSTART[idx(v,3)]),mk(S.rm,3,'AUTO STOP',v=>{const n=RSTOP[idx(v,5)];return n?n+(n>1?' BARS':' BAR'):'OFF'})]}
  if(S.overlay==='erase')return[null,null,null,null];
  if(S.overlay==='mk')return MK.pg===1?songParams():mkParams();
  if(S.overlay==='menu'&&MENU.pg===1){const L=soundsOf(MENU.ty),cur=L[MENU.si],acc=(k,d,f)=>{MENU[k]+=d*15;while(Math.abs(MENU[k])>=1){const s2=Math.sign(MENU[k]);MENU[k]-=s2;f(s2)}},
      tyS=k=>{MENU.ty=(MENU.ty+k+8)%8;const L2=soundsOf(MENU.ty),e=slE(S.slot),j=L2.findIndex(x=>x.e===e&&x.k===S.pre[S.slot]);MENU.si=Math.max(0,j)},
      siS=k=>{const L2=soundsOf(MENU.ty);if(!L2.length)return;MENU.si=clamp(MENU.si+k,0,L2.length-1);soundPick(L2[MENU.si])},
      fav=on=>{if(!cur)return;const f=S.sys.fav||(S.sys.fav=[]),key=favKey(cur.e,cur.k),has=f.includes(key);if(on&&!has)f.push(key);if(!on&&has)f.splice(f.indexOf(key),1);if(MENU.ty===7)MENU.si=clamp(MENU.si,0,Math.max(0,soundsOf(7).length-1))},
      slS=k=>{const i=clamp(S.slot+k,0,15);if(i!==S.slot){S.slot=i;applyPatch();leds()}};
    return[{n:'TYPE',val:()=>TYPES[MENU.ty],turn(d){acc('a',d,tyS)},step:tyS},
      {n:'SOUND',val:()=>L.length?(MENU.si+1)+'/'+L.length:'—',turn(d){acc('b',d,siS)},step:siS},
      {n:'FAVOURITE',val:()=>cur&&isFav(cur.e,cur.k)?'YES':'NO',turn(d){if(Math.abs(d)>.01)fav(d>0)},step(k){fav(k>0)},push(){if(cur)fav(!isFav(cur.e,cur.k))}},
      {n:'SLOT',val:()=>slotNm(S.slot),turn(d){acc('s',d,slS)},step:slS}]}
  if(S.overlay==='menu'){const n=presetsSl(S.slot).length;return[
    {n:'SYNTH',val:()=>slotNm(S.slot),step(k){const i=clamp(S.slot+k,0,15);if(i!==S.slot){S.slot=i;MENU.e=(i+.5)/16;MENU.p=(S.pre[i]+.5)/presetsSl(i).length;applyPatch();leds()}},turn(d){MENU.e=clamp(MENU.e+d);const i=idx(MENU.e,16);if(i!==S.slot){S.slot=i;MENU.p=(S.pre[i]+.5)/presetsSl(i).length;applyPatch();leds()}}},
    {n:'PRESET',val:()=>(S.pre[S.slot]+1)+'/'+n,step(k){const n2=presetsSl(S.slot).length,k2=clamp(S.pre[S.slot]+k,0,n2-1);if(k2!==S.pre[S.slot]){applyPreset(S.slot,k2);MENU.p=(k2+.5)/n2}},turn(d){MENU.p=clamp(MENU.p+d);const k=idx(MENU.p,n);if(k!==S.pre[S.slot])applyPreset(S.slot,k)}},
    {n:'ENGINE',val:()=>ENG[slE(S.slot)].name,step(k){MENU.et=performance.now();setEngine(S.slot,((slE(S.slot)+k)%NENG+NENG)%NENG);MENU.p=.5/presetsSl(S.slot).length},turn(d){MENU.et=performance.now();MENU.g+=d*15;while(Math.abs(MENU.g)>=1){const k=Math.sign(MENU.g);MENU.g-=k;setEngine(S.slot,(slE(S.slot)+k+NENG)%NENG);MENU.p=.5/presetsSl(S.slot).length}}},
    {n:'RANDOM',val:()=>synthP[S.slot].rnd?'#'+synthP[S.slot].rnd:'TURN ▸',turn(d){MENU.r=(MENU.r||0)+d*15;while(Math.abs(MENU.r)>=1){MENU.r-=Math.sign(MENU.r);randomize(S.slot)}}}]}
  if(S.overlay==='pse'){const pg=SMPX.pg;if(pg===1)return sliceParams();if(pg===2)return recParams();if(pg===3)return tapeParams();
    if(SMPX.to==='slot')return slotSmp[S.slot]?smpKnobs(synthP[S.slot]):[null,null,null,null];
    const k=S.pad|0;if(!padSmp[S.kit][k])return[null,null,null,null];const q=padPar(S.kit,k);
    if(S.shift)return[mk(q,4,'PLAY',v=>SMODE[idx(v,3)]),mk(q,5,'FADE IN',fadeF),mk(q,6,'FADE OUT',fadeF),mk(q,7,'LEVEL')];
    return[mk(q,0,'START'),mk(q,1,'END'),mk(q,2,'TUNE',v=>{const s=Math.round((v-.5)*24);return(s>=0?'+':'')+s}),mk(q,3,'REVERSE',v=>v>.5?'ON':'OFF')]}
  if(S.overlay==='dm'){const P=DM.pads[DM.pad];if(DM.hold&&DM.hold.pg<3)return dmLockParams(DM.hold);if(DM.page===4)return dmGrooveParams();
    if(DM.page<2){const v=P.v[DM.page];return[mk(v,0,'TUNE',x=>Math.round(dmFr(x))+''),mk(v,1,'WAVE',x=>DMW[idx(x,4)]),mk(v,2,'DECAY',x=>{const d=dmDec(x);return d<1?Math.round(d*1000)+'ms':d.toFixed(1)+'s'}),mk(v,3,'BEND')]}
    if(DM.page===2)return[mk(P.f,0,'MODE',x=>DMF[idx(x,8)]),mk(P.f,1,'CUTOFF',x=>{const f=dmCut(x);return f<1000?Math.round(f)+'':(f/1000).toFixed(1)+'k'}),mk(P.f,2,'RESO'),mk(P.f,3,'MIX',x=>Math.round((1-x)*100)+'/'+Math.round(x*100))];
    const pt=DM.pats[DM.pe],h=DM.hold,stp=(k,d,f)=>{DM[k]=(DM[k]||0)+d*15;while(Math.abs(DM[k])>=1){const s2=Math.sign(DM[k]);DM[k]-=s2;f(s2)}};
    if(h){const r=DM.pad,st=h.st,T=()=>h.turned=true;if(S.shift)return[stepK(pt.c[r],st,'COND',CONDN,T),null,null,null];return[mk(pt.v[r],st,'VELOCITY',pct,T),mk(pt.p[r],st,'CHANCE',x=>pct(x)+'%',T),mk(pt.r[r],st,'ROLL',x=>(1+idx(x,4))+'×',T),
      mk(pt.n[r],st,'NUDGE',x=>{const v=Math.round((x-.5)*90);return(v>0?'+':'')+v+'%'},T)]}
    if(S.shift)return[{n:'PATTERN',val:()=>''+(DM.pe+1),turn(d){stp('aP',d,k=>{DM.pe=clamp(DM.pe+k,0,7);DM.sq2[0]=(DM.pe+.5)/8})}},
      {n:'CHAIN',val:()=>dmChain()>1?'1–'+dmChain():'OFF',turn(d){stp('aC',d,k=>DM.sq2[1]=clamp(Math.round(DM.sq2[1]*7)+k,0,7)/7)}},
      {n:'HITS',val:()=>''+pt.s[DM.pad].slice(0,dmPL(pt,DM.pad)).filter(Boolean).length,turn(d){stp('aH',d,dmEuclid)}},
      {n:'ROTATE',val:()=>{const L=dmPL(pt,DM.pad);return''+(((pt.rot[DM.pad]%L)+L)%L)},turn(d){stp('aR',d,dmRotate)}}];
    return[mk(DM.sq,0,'PAD',x=>DN[idx(x,12)],()=>DM.pad=idx(DM.sq[0],12)),{n:'LENGTH',val:()=>''+pt.len,turn(d){stp('aL',d,k=>pt.len=clamp(pt.len+k,1,16))}},
      {n:'PAD LEN',val:()=>pt.pl[DM.pad]?''+pt.pl[DM.pad]:'ALL',turn(d){stp('aPL',d,k=>pt.pl[DM.pad]=clamp(dmPL(pt,DM.pad)+k,1,16))},step(k){pt.pl[DM.pad]=clamp(dmPL(pt,DM.pad)+k,1,16)},push(){pt.pl[DM.pad]=0}},mk(DM.sq,3,'RUN',x=>PRUN[idx(x,3)])]}
  // the FX screen: the selected slot's effect, its 4 knobs, or 4 more with SHIFT; a push sets a knob back to the preset's value
  if(S.overlay==='fx'){const i=(S.rkB?4:0)+S.rkSel,p=rkArr(i),E=FXL[rkTy(i)],o=S.shift?4:0;return[0,1,2,3].map(j=>{const k=o+j,n=E.k[k];if(!n)return null;
    const kn=mk(p,k,n,v=>(E.f[k]||pct)(v,p),applyRack);kn.push=()=>{p[k]=fxBase(i)[k];applyRack();toast(n+' RESET')};return kn})}
  // the FX MENU: which effect each of the 8 slots holds
  if(S.overlay==='fxm'){const i=FXM.sl,st=(k,d,f)=>{FXM[k]=(FXM[k]||0)+d*15;while(Math.abs(FXM[k])>=1){const s2=Math.sign(FXM[k]);FXM[k]-=s2;f(s2)}};return[
    {n:'SLOT',val:()=>FXSL[i],turn(d){st('a',d,k=>FXM.sl=clamp(FXM.sl+k,0,7))}},
    {n:'EFFECT',val:()=>FXL[rkTy(i)].n,turn(d){st('b',d,k=>fxSet(i,(rkTy(i)+k+FXL.length)%FXL.length))}},
    {n:'PRESET',val:()=>FXL[rkTy(i)].pre[S.rkp[i]|0][0],turn(d){st('c',d,k=>fxPreset(i,clamp((S.rkp[i]|0)+k,0,FXL[rkTy(i)].pre.length-1)))}},
    {n:'ON',val:()=>rkIsOn(i)?'ON':'OFF',turn(d){st('d',d,k=>{(i<4?S.rkOn:S.rkOn2)[i%4]=k>0;applyRack();leds()})},push(){const A=i<4?S.rkOn:S.rkOn2;A[i%4]=!A[i%4];applyRack();leds()}}]}
  if(S.overlay==='mot')return motParams();
  if(S.overlay==='ue')return ueParams();
  if(S.overlay==='morph')return morphParams();
  if(S.overlay==='rpt')return[mk(S.rp,0,'RATE',v=>RPN[idx(v,8)]),mk(S.rp,1,'SWING',v=>Math.round(50+v*25)+'%'),
    mk(S.rp,2,'RAMP',v=>{const r=Math.round((v*2-1)*100);return Math.abs(r)<3?'EVEN':(r>0?'UP ':'DOWN ')+Math.abs(r)+'%'}),mk(S.rp,3,'MODE',v=>RPM[idx(v,3)])];
  if(S.overlay==='tempo'&&HZ.pg===1)return hzParams();
  if(S.overlay==='tempo'&&S.shift)return[mk(S.tm,1,'SWING'),mk(S.tm,2,'BEATS',()=>beats()+'/4'),mk(S.tq,2,'SNAP',v=>v>.5?'ON':'OFF'),
    {n:'METRONOME',val:()=>S.metro?'ON':'OFF',turn(d){if(d)metroSet(d>0)},push(){metroSet(!S.metro)}}];
  if(S.overlay==='tempo')return[mk(S.tm,0,'BPM',v=>Math.round(40+v*160)+'',()=>{S.bpm=Math.round(40+S.tm[0]*160);applyRack();if(S.loop){S.lo=Math.min(S.li+loopBars()*barS(),TAPE_SECS*AC.sampleRate-1);tapeSet()}}),
    mk(S.tq,0,'COUNT-IN',v=>CIN[idx(v,3)]),mk(S.tq,1,'QUANTIZE',v=>QZN[idx(v,5)]),mk(S.tm,3,'CLICK',pct,applyMix)];
  if(S.overlay==='seq'){const q=S.sqp[seq.type],rf=v=>RATES[idx(v,4)],of=v=>v>.5?'ON':'OFF';
    return seq.type===0?[mk(q,0,'RATE',rf),mk(q,1,'GATE'),mk(q,2,'DIR',v=>DIRS[idx(v,4)]),mk(q,3,'LATCH',of)]
      :seq.type===1?(seq.lkPg?patLockParams():S.shift?[patVelK(),mk(seq.ps.p,patStep(),'CHANCE',x=>pct(x)+'%'),patRollK(),stepK(seq.ps.c,patStep(),'COND',CONDN)]
        :[mk(q,0,'STEP',()=>patStep()+1+''),mk(q,1,'RATE',rf),mk(q,2,'LENGTH',()=>patLen()+''),mk(q,3,'RUN',v=>PRUN[idx(v,3)])])
      :seq.type===2?[mk(q,0,'RATE',rf),mk(q,1,'GATE'),mk(q,2,'MODE',v=>ARPM[idx(v,4)]),mk(q,3,'RANGE',v=>1+idx(v,3)+' OCT')]
      :seq.type===4?(S.shift?[mk(q,4,'GATE'),mk(q,5,'TURN',v=>idx(v,busN())+''),mk(q,6,'OCTAVE',octF),mk(q,7,'HOLD',of,holdOff)]:[mk(q,0,'RATE',rf),mk(q,1,'BUMPS',()=>busK()+''),mk(q,2,'ROAD',()=>busN()+''),mk(q,3,'WHO',v=>BUSW[idx(v,3)])])
      :seq.type===5?(S.shift?[mk(q,4,'GATE'),mk(q,5,'RANGE',v=>1+idx(v,3)+' OCT'),mk(q,6,'SPLASH',v=>pct(v)+'%'),mk(q,7,'HOLD',of,holdOff)]:[mk(q,0,'RATE',rf),mk(q,1,'FROGS',()=>frogN()+''),mk(q,2,'JUMP',v=>1+idx(v,5)+''),mk(q,3,'NAP',v=>pct(v)+'%')])
      :[mk(q,0,'RATE',rf),mk(q,1,'GATE'),mk(q,2,'OCTAVE',octF),mk(q,3,'HOLD',of)]}
  if(S.mode==='tape'&&S.shift)return tapeChParams();
  if(S.mode==='tape')return[{n:'JOG',val:()=>fmtT(S.tpos/(AC?AC.sampleRate:48000)),step(k){if(tape)tapeJog(S.tpos+k*AC.sampleRate*60/S.bpm)},turn(d){if(tape)tapeJog(S.tpos+d*AC.sampleRate*10)}},
    mk(S.tp,1,'LOOP',()=>loopBars()+' BAR',()=>{if(S.loop||S.lo>S.li){S.lo=Math.min(S.li+loopBars()*barS(),TAPE_SECS*AC.sampleRate-1);tapeSet()}}),
    mk(S.tp,2,'REC LVL',pct,applyMix),mk(S.tp,3,'SPEED',()=>'×'+tapeSpeed().toFixed(2),tapeSet)];
  if(S.mode==='mixer'&&S.mxB)return mixBParams();
  if(S.mode==='mixer'){const sh=S.shift,A=applyMix,pf=v=>Math.abs(v-.5)<.02?'C':(v<.5?'L':'R')+Math.round(Math.abs(v-.5)*200),
      dbf=v=>{const d=(v-.5)*24;return(d>=0?'+':'')+d.toFixed(1)},hz=f=>f<1000?Math.round(f)+'':(f/1000).toFixed(f<10000?1:0)+'k',msf=v=>v<1?Math.round(v*1000)+'ms':v.toFixed(1)+'s';
    if(S.page===0)return[0,1,2,3].map(i=>sh?mk(S.pn,i,'PAN '+(i+1),pf,A):mk(S.lv,i,'TRK '+(i+1),pct,A));
    if(S.page===1)return sh?[mk(S.mb2,0,'LOW X',v=>hz(mbX(0,v)),A),mk(S.mb2,1,'HIGH X',v=>hz(mbX(1,v)),A),mk(S.mb2,2,'ATTACK',v=>msf(mbA(v)),A),mk(S.mb2,3,'RELEASE',v=>msf(mbR(v)),A)]
      :[mk(S.mb,0,'LOW',pct,A),mk(S.mb,1,'MID',pct,A),mk(S.mb,2,'HIGH',pct,A),mk(S.mb,3,'MAKEUP',v=>'+'+(v*12).toFixed(1),A)];
    if(S.page===2)return[0,1,2,3].map(i=>sh?mk(S.eqf,i,EQN[i]+' HZ',v=>hz(eqFr(i,v)),A):mk(S.eq,i,EQN[i],dbf,A));
    return sh?[mk(S.ms2,0,'CEILING',v=>limCeil(v).toFixed(1),A),mk(S.ms2,1,'LIM REL',v=>msf(limRel(v)),A),mk(S.ms2,2,'COMP SPD',v=>msf(mbA(v)),A),mk(S.ms2,3,'WIDTH',v=>Math.round(v*200)+'%',A)]
      :[mk(S.ms,0,'OUT',pct,A),mk(S.ms,1,'COMP',pct,A),mk(S.tp,2,'REC LVL',pct,A),mk(S.ms,3,'LIMIT',v=>v<.01?'OFF':'+'+(v*18).toFixed(1),A)]}
  const P=cur();
  if(S.page===0){if(S.inst==='drum')return S.shift?[mk(P.km,0,'MODEL',x=>KMODEL[idx(x,KMN)]),mk(P.km,1,'CHOKE',x=>x>.5?'ON':'OFF'),null,null]:['TUNE','DECAY','TONE','DRIVE'].map((n,i)=>mk(P.eng,i,n,pct,applyDrum));const E=engOf();if(E===SMP)return smpKnobs(P);if(S.shift&&S.inst==='synth')return macParams(P);return E.pn.map((n,i)=>mk(E===SMP?P.smp:P.eng,i,n,E.fmt&&E.fmt[i]))}
  if(S.page===1&&S.inst==='synth'&&S.shift)return[mk(P.pm,0,'PLAY',v=>PMN[idx(v,4)]),mk(P.pm,1,'GLIDE',v=>{const g2=v*v*.8;return g2<.003?'OFF':Math.round(g2*1000)+'ms'}),mk(P.pm,2,'DRIFT',pct),mk(P.pm,3,'VELOCITY',pct)];
  if(S.page===1)return(S.inst==='drum'?['KICK','SNARE','HATS','PERC']:['ATTACK','DECAY','SUSTAIN','RELEASE']).map((n,i)=>mk(P.env,i,n));
  if(S.page===2)return FXP[P.fxType].map((n,i)=>mk(P.fx[P.fxType],i,n,P.fxType===8&&i<2?[v=>FLTN[fltTy(v)],fltFmt][i]:pct,applyFx));
  const L=S.shift?(P.lfo2||(P.lfo2=[...LF2D])):P.lfo;const rk=mk(L,0,'RATE',v=>L[4]?LFB[idx(v,12)][0]:(.05*2**(v*8.6)).toFixed(v<.5?2:1)+'Hz',applyLfo);rk.push=()=>{L[4]=L[4]?0:1;applyLfo()};return[rk,mk(L,1,'AMOUNT',pct,applyLfo),mk(L,2,'DEST',v=>lfoDN(lfoDi([0,0,v])),applyLfo),mk(L,3,'SHAPE',v=>LFS[idx(v,6)],applyLfo)]}

