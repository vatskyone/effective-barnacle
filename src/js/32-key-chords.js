/* ───────────── KEY & CHORDS (Shift + TEMPO): scale lock and chord mode for the synths ───────────── */
const NOTE_N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],
  SCL=[['OFF',null,''],['MAJOR',[0,2,4,5,7,9,11],'MAJ'],['MINOR',[0,2,3,5,7,8,10],'MIN'],['DORIAN',[0,2,3,5,7,9,10],'DOR'],['MIXOLYDIAN',[0,2,4,5,7,9,10],'MIX'],
    ['LYDIAN',[0,2,4,6,7,9,11],'LYD'],['PHRYGIAN',[0,1,3,5,7,8,10],'PHR'],['HARMONIC MINOR',[0,2,3,5,7,8,11],'HMIN'],['MAJOR PENTA',[0,2,4,7,9],'MAJ.P'],
    ['MINOR PENTA',[0,3,5,7,10],'MIN.P'],['BLUES',[0,3,5,6,7,10],'BLUES'],['WHOLE TONE',[0,2,4,6,8,10],'WHOLE']],
  KMAP=['SNAP','WHITE KEYS'],CHD=[['OFF',0,''],['TRIAD',3,'TRIAD'],['SEVENTH',4,'7TH'],['NINTH',5,'9TH'],['SUS2',[0,2,7],'SUS2'],['SUS4',[0,5,7],'SUS4'],['POWER',[0,7,12],'POWER'],['OCTAVES',[0,12],'OCT']],
  VOIC=['CLOSE','INVERSION 1','INVERSION 2','OPEN','DROP'],WIDX=[0,0,1,1,2,3,3,4,4,5,5,6],ROMAN=['I','II','III','IV','V','VI','VII'];
const kRoot=()=>idx(S.kc[0],12),kSi=()=>idx(S.kc[1],SCL.length),kScl=()=>SCL[kSi()][1],kMap=()=>idx(S.kc[2],2),kChd=()=>idx(S.kc[3],CHD.length),
  kScale=()=>kScl()||SCL[1][1],  // chords follow the scale, or the key's major scale when SCALE is OFF
  kOn=()=>S.inst==='synth'&&S.overlay!=='dm'&&!!(kScl()||kChd()),pcOf=x=>((x%12)+12)%12;
const KH={},KRC={},KM={last:null};
/* no wrong notes: Shift + T4 in synth mode steps SCALE LOCK → SCALE + CHORDS → FREE, remembering the scale and chord type you used last */
function noWrong(){const si=kSi(),ch=kChd(),m=S.kmem||(S.kmem={s:2,c:1});const setS=i=>S.kc[1]=(i+.5)/SCL.length,setC=i=>S.kc[3]=(i+.5)/CHD.length,key=NOTE_N[kRoot()];
  if(!si){setS(m.s||2);S.kc[2]=.25;setC(0);toast('SCALE LOCK · '+key+' '+SCL[kSi()][0])}
  else if(!ch){setC(m.c||1);toast('CHORDS · '+key+' '+SCL[kSi()][0]+' · '+CHD[kChd()][0])}
  else{m.s=si;m.c=ch;setS(0);setC(0);toast('FREE PLAY · EVERY NOTE')}keyGuide&&keyGuide();leds()}
function sclSnap(n,sc,r){for(let d=0;d<7;d++)for(const s2 of[-d,d]){const m=n+s2;if(sc.includes(pcOf(m-r)))return m}return n}  // nearest scale note, ties go down
function kNote(n){const sc=kScl(),r=kRoot();if(!sc)return n;
  if(kMap()===1){const k=n-base(),o=Math.floor(k/12),w=o*7+WIDX[pcOf(k)],L=sc.length;return base()+r+sc[((w%L)+L)%L]+12*Math.floor(w/L)}  // white keys walk up the scale from the root
  return sclSnap(n,sc,r)}
function kChord(m,ct=kChd()){const c=CHD[ct];if(!c[1])return[m];let ns;
  if(Array.isArray(c[1]))ns=c[1].map(i=>m+i);
  else{const sc=kScale(),r=kRoot(),L=sc.length,mm=sclSnap(m,sc,r),rel=pcOf(mm-r),deg=sc.indexOf(rel),o=mm-rel;ns=[];for(let j=0;j<c[1];j++){const d=deg+2*j;ns.push(o+sc[d%L]+12*Math.floor(d/L))}m=mm}
  const v=idx(S.kc2[0],5);if(v===1&&ns.length>1)ns[0]+=12;else if(v===2&&ns.length>2){ns[0]+=12;ns[1]+=12}else if(v===3&&ns.length>2)ns[1]+=12;else if(v===4&&ns.length>1)ns[0]-=12;
  if(S.kc2[2]>.5)ns.push(m-12);
  return[...new Set(ns.filter(x=>x>=0&&x<128))].sort((a,b)=>a-b)}
function chordName(m,ns,ct=kChd()){const c=CHD[ct],N=NOTE_N[pcOf(m)];if(!c[1])return N;
  if(Array.isArray(c[1]))return N+{SUS2:'sus2',SUS4:'sus4',POWER:'5',OCTAVES:' oct'}[c[0]];
  const H=new Set(ns.map(x=>pcOf(x-m))),h=i=>H.has(i);let q=h(4)&&h(7)?'':h(3)&&h(7)?'m':h(3)&&h(6)?'dim':h(4)&&h(8)?'aug':null;
  if(q===null)return[...new Set(ns.map(x=>NOTE_N[pcOf(x)]))].join(' ');
  if(c[1]>=4){if(h(10))q={'':'7',m:'m7',dim:'m7b5',aug:'aug7'}[q];else if(h(11))q={'':'maj7',m:'m(maj7)',dim:'dim(maj7)',aug:'aug(maj7)'}[q];else if(q==='dim'&&h(9))q='dim7'}
  if(c[1]>=5){if(h(2))q={'7':'9',maj7:'maj9',m7:'m9'}[q]||q+'add9';else if(h(1))q+='b9'}
  return N+q}
function keyGuide(){const on=S.kc2[3]>.5&&S.inst==='synth'&&!!kScl(),sc=kScl(),r=kRoot(),wm=kMap()===1;
  keyEl.forEach((el,ki)=>{if(!el)return;if(!el.querySelector('.sd')){const d=document.createElement('i');d.className='sd';el.appendChild(d)}
    const pc=pcOf(ki),isW=!el.classList.contains('bk'),inS=on&&(wm?isW:sc.includes(pcOf(pc-r))),rt=on&&(wm?isW&&pcOf(kNote(base()+ki)-r)===0:pcOf(pc-r)===0);
    el.classList.toggle('sc',inS&&!rt);el.classList.toggle('rt',rt)})}
function kOnNote(x,vel){KRC[x]=(KRC[x]||0)+1;noteOn1(x,vel)}
function kOffNote(x){if(!KRC[x])return;if(--KRC[x]<=0){delete KRC[x];noteOff1(x)}}
function noteOn(n,vel=1){if(!kOn())return noteOn1(n,vel);if(KH[n])noteOff(n);
  // sequencers that transpose (CHAIN, ENDLESS) only take the scale note; everything else gets the whole chord
  const tr=seq.on&&(seq.type===0||seq.type===3)&&!(S.shift&&S.overlay==='seq'),m=kNote(n),ns=tr?[m]:kChord(m),st=S.kc2[1]*S.kc2[1]*.12,h={ns,started:[],tm:[]};KH[n]=h;
  const sc=kScale(),r=kRoot(),mm=sclSnap(m,sc,r);KM.last={name:tr?NOTE_N[pcOf(m)]:chordName(kChd()&&!Array.isArray(CHD[kChd()][1])?mm:m,ns),ns,rpc:pcOf(tr||Array.isArray(CHD[kChd()][1])||!kChd()?m:mm),at:performance.now()};
  ns.forEach((x,i)=>{if(!i||st<.002){h.started.push(x);kOnNote(x,vel)}else h.tm.push(setTimeout(()=>{h.started.push(x);kOnNote(x,vel)},i*st*1000))})}
function noteOff(n){const h=KH[n];if(!h)return noteOff1(n);delete KH[n];h.tm.forEach(clearTimeout);h.started.forEach(kOffNote)}
/* ── KEY & CHORDS pages (T1–T4 in Shift + TEMPO): T1 KEY, T2 PROGRESSION, T3 FOLLOW BASS, T4 MELODY ── */
const KC={pg:0,prog:null,ch:null};
// PROGRESSION: a chord progression in the key, scale and chord type of KEY & CHORDS, written into the ENDLESS sequencer (one step per beat, HOLD on)
const PROG=[['POP',[0,4,5,3]],['DREAMY',[0,2,5,3]],['SAD',[5,3,0,4]],['EPIC',[0,5,2,6]],['FIFTIES',[0,5,3,4]],['JAZZY',[1,4,0,5]],['CIRCLE',[0,3,6,2,5,1,4,0]],['DICE',null]],
  PNEXT=[[3,4,5,1,2],[4,6,3],[5,3,0],[4,0,1,5],[0,5,3],[3,1,4,2],[0,2]];
function progDice(n){const r=[0];while(r.length<n){const a=PNEXT[r[r.length-1]];r.push(a[Math.floor(Math.random()*a.length)])}r[n-1]=Math.random()<.6?4:3;return r}
function progParams(){return[stepK(S.kp,0,'STYLE',PROG.map(p=>p[0])),stepK(S.kp,1,'CHORDS',['4','8']),goK('MAKE',progMake),stepK(S.kp,2,'EACH',['2 BEATS','1 BAR','2 BARS'])]}
function progMake(){const st=S.kp[0]|0,n=(S.kp[1]|0)?8:4,lenB=[2,4,8][S.kp[2]|0],sc=kScale(),L=sc.length,r=kRoot(),b=base();
  let dg=PROG[st][1]?[...PROG[st][1]]:progDice(n);while(dg.length<n)dg=dg.concat(dg);dg=dg.slice(0,n);
  const ct=kChd()&&!Array.isArray(CHD[kChd()][1])?kChd():1;  // TRIAD, SEVENTH or NINTH from KEY & CHORDS, triads otherwise
  KC.prog=dg.map(d=>{const m=b+r+sc[d%L]+12*Math.floor(d/L),ns=kChord(m,ct);return{d,m,ns,nm:chordName(m,ns,ct)}});
  seq.ch=KC.prog.map(p=>({n:p.ns.slice(),len:lenB}));KC.ch=seq.ch;S.sqp[3][0]=.1;S.sqp[3][1]=.92;S.sqp[3][3]=1;seq.type=3;seq.on=true;seq.playing=false;seq.i=0;seq.sub=0;
  status(PROG[st][0]+' in '+NOTE_N[r]+': '+KC.prog.map(p=>p.nm).join(' – ')+' — tap the low C to play it (another key transposes it), STOP to stop')}
function drawProg(t){const st=S.kp[0]|0,r=kRoot(),P=KC.prog&&KC.ch===seq.ch?KC.prog:null;
  txt(PROG[st][0]+' · '+((S.kp[1]|0)?8:4)+' CHORDS · '+['2 BEATS','1 BAR','2 BARS'][S.kp[2]|0]+' EACH',8,24,COL.w,6);txt(NOTE_N[r]+' '+SCL[kSi()][0]+(kChd()?' · '+CHD[kChd()][0]:''),W-8,24,COL.g,6,'right');
  if(!P){txt(HW.ok?'PUSH YELLOW TO MAKE A PROGRESSION':'TURN YELLOW TO MAKE A PROGRESSION',CX,54,COL.w,8,'center');txt('IT GOES INTO THE ENDLESS SEQUENCER · THEN TAP THE LOW C TO PLAY IT',CX,67,COL.dim,5.5,'center');return}
  const n=P.length,w=(W-16)/n,cur=seq.on&&seq.type===3&&seq.playing?seq.cur:-1,y=36,h=40;
  P.forEach((p,i)=>{const x=8+i*w,on=i===cur;g.fillStyle=on?COL.o:'#14161a';g.fillRect(x+1,y,w-2,h);g.strokeStyle=on?COL.o:'#2a2d34';g.lineWidth=.8;g.strokeRect(x+1.5,y+.5,w-3,h-1);
    txt(p.nm.length>7?p.nm.slice(0,7):p.nm,x+w/2,y+20,on?'#07080a':COL.w,n>4?8:11,'center');txt(kScale().length===7?ROMAN[p.d%7]:''+(p.d+1),x+w/2,y+33,on?'#07080a':COL.dim,5.5,'center')});
  txt(seq.playing&&seq.type===3?'PLAYING · STOP TO STOP':'TAP THE LOW C TO PLAY · ANOTHER KEY TRANSPOSES IT',CX,92,seq.playing?COL.o:COL.dim,5.5,'center')}
// FOLLOW BASS: another synth slot plays under the lowest note sounding on the synth (your chords, or the sequencers), in time
const BSN=['ROOT','PULSE','OFFBEAT','OCTAVES','WALK'],BS={next:0,i:0,v:null,root:null};
function bassParams(){return[stepK(S.bs,0,'SLOT',['OFF',...Array.from({length:16},(_,i)=>slotNm(i))],()=>{if(BS.v&&AC){voiceOff1(BS.v,AC.currentTime,.05);BS.v=null}}),stepK(S.bs,1,'STYLE',BSN),stepK(S.bs,2,'OCTAVE',['−2','−1','0']),mk(S.bs,3,'LEVEL',pct)]}
function bassNote(root){const lo=base()+12*[-2,-1,0][S.bs[2]|0];return lo+((pcOf(root)-pcOf(lo))+12)%12}
function bassTick(now,beat){const sl=(S.bs[0]|0)-1;if(sl<0||S.inst!=='synth'){if(BS.v){voiceOff1(BS.v,now,.05);BS.v=null}BS.next=0;BS.lt=0;BS.root=null;return}
  const sty=S.bs[1]|0,vel=S.bs[3];
  if(sty===0){// ROOT: one long note per chord, starting exactly when the chord starts
    if(!BS.lt&&!BS.v){const r=htRoot(now);if(r!==null){BS.v=voiceOn1(bassNote(r),now+.005,vel,0,0,sl);BS.root=r}}
    // each note start and end is looked at once (live keys arrive a little late, sequencer notes a little early)
    const to=now+.1,ts=[];for(const h of HT){if(!h.s0&&h.t0<=to){ts.push(h.t0);h.s0=1}if(!h.s1&&h.t1<=to){ts.push(h.t1);h.s1=1}}ts.sort((a,b)=>a-b);
    for(const tc of ts){if(tc<now-.5)continue;const r=htRoot(tc+.002);if(r===BS.root)continue;const at=Math.max(now,tc);if(BS.v){voiceOff1(BS.v,at,.04);BS.v=null}if(r!==null)BS.v=voiceOn1(bassNote(r),at,vel,0,0,sl);BS.root=r}
    BS.lt=now;BS.next=0;return}
  if(BS.v){voiceOff1(BS.v,now,.04);BS.v=null}BS.root=null;BS.lt=0;
  // the other styles play on the 8th-note grid of the beat
  const d=beat/2;if(!BS.next){const bn=beatNow(now),k=Math.ceil(bn.b*2+1e-6);BS.next=now+(k/2-bn.b)*beat/bn.r;BS.i=k}if(BS.next<now-.2)BS.next=now+.02;
  while(BS.next<now+.1){const tt=BS.next,k=BS.i,r=htRoot(tt);
    if(r!==null){const n0=bassNote(r);let n=null,len=d*.5;
      if(sty===1)n=n0;                                       // PULSE: every 8th
      else if(sty===2){if(k%2)n=n0}                          // OFFBEAT: between the beats
      else if(sty===3)n=k%2?n0+12:n0;                        // OCTAVES: low, high
      else if(k%2===0){n=n0+[0,7,12,7][(k>>1)%4];len=d*1.7}  // WALK: root, fifth, octave, fifth on the beats
      if(n!==null){const v=voiceOn1(n,tt,vel,0,0,sl);voiceOff1(v,tt+len)}}
    BS.i++;BS.next+=d}}
function drawBass(t){const sl=(S.bs[0]|0)-1,r=AC?htRoot(AC.currentTime):null,sty=S.bs[1]|0;
  if(sl<0){txt('FOLLOW BASS IS OFF',CX,48,COL.w,9,'center');txt('PICK A SYNTH SLOT FOR THE BASS WITH THE BLUE KNOB, THEN PLAY CHORDS:',CX,62,COL.dim,5.5,'center');txt('THE BASS PLAYS UNDER THE LOWEST NOTE, IN TIME (KEYS OR SEQUENCERS)',CX,71,COL.dim,5.5,'center');return}
  bigN(slotNm(sl),40,52,COL.b,26,'center');txt(ENG[slE(sl)].name,40,64,COL.dim,6,'center');ln(82,18,82,96,'#26282e',.8);
  txt(BSN[sty]+' · OCTAVE '+['−2','−1','0'][S.bs[2]|0],92,30,COL.g,7);txt(r===null?'PLAY A CHORD':'ROOT '+NOTE_N[pcOf(r)],92,42,r===null?COL.dim:COL.o,7);
  const cur=AC?Math.floor(((beatNow().b*2)%8+8)%8):-1;
  for(let k=0;k<8;k++){const x=92+k*28,on=sty===0?k===0:sty===2?k%2===1:sty===4?k%2===0:true,hi=(sty===3&&k%2===1)||(sty===4&&k%4===2),c=k===cur&&r!==null?COL.o:hi?COL.w:COL.g;
    g.fillStyle=on?c:'#1c1e22';g.fillRect(x,hi?58:66,22,on?(hi?18:10):3);if(sty===0&&k>0){g.fillStyle=r!==null?'#2a4a38':'#1c1e22';g.fillRect(x,70,22,3)}}
  txt('8THS OF A BAR · THE BASS SLOT PLAYS THROUGH THIS SLOT\'S EFFECT',92,93,'#4a4d54',4.8)}
function drawKey(t){const r=kRoot(),sc=kScl(),scU=kScale(),ct=kChd(),c=CHD[ct],L=scU.length,b0=base(),x0=88,ww=W-x0-8,kw=ww/14,last=KM.last;
  // left: the key (blue), the scale (green), how the keys play it (yellow), the chord type (red)
  bigN(NOTE_N[r],42,48,COL.b,30,'center');txt(SCL[kSi()][0],42,61,COL.g,6.5,'center');txt(sc?KMAP[kMap()]:'ALL NOTES',42,71,COL.w,5.5,'center');
  txt(ct?c[0]+' CHORDS':'SINGLE NOTES',42,81,COL.o,5.5,'center');ln(82,18,82,96,'#26282e',.8);
  if(S.shift){const v=idx(S.kc2[0],5),st=S.kc2[1];txt([VOIC[v],st<.02?'NO STRUM':'STRUM '+Math.round(st*st*120)+'MS',S.kc2[2]>.5?'+ BASS':'NO BASS'].join(' · '),x0,26,COL.o,5.5)}
  else txt('SHIFT ▸ VOICING · STRUM · BASS · GUIDE',x0,26,'#4a4d54',5);
  // the last chord you played, big
  if(last){bigN(last.name,W-8,40,COL.o,last.name.length>8?12:17,'right');txt(last.ns.map(x=>NOTE_N[pcOf(x)]+(Math.floor(x/12)-1)).join(' '),x0,37,COL.dim,5.5)}
  else txt('PLAY A KEY',W-8,38,COL.dim,7,'right');
  // the notes that sound, on a two-octave keyboard: scale notes have a dot, the root a red one
  const sound=new Set();Object.values(KH).forEach(h=>h.started.forEach(x=>sound.add(x)));Object.keys(held).forEach(x=>sound.add(+x));
  const y0=45,h0=27,inS=p=>!!sc&&sc.includes(pcOf(p-r)),isR=p=>pcOf(p-r)===0;
  for(let i=0;i<14;i++){const ki=12*Math.floor(i/7)+[0,2,4,5,7,9,11][i%7],p=b0+ki,x=x0+i*kw,on=sound.has(p);g.fillStyle=on?COL.b:'#07080a';g.fillRect(x+.5,y0,kw-1,h0);
    g.strokeStyle=inS(p)||!sc?'#8a8e96':'#33363d';g.lineWidth=.7;g.strokeRect(x+.5,y0+.5,kw-1,h0);if(sc&&inS(p))circ(x+kw/2,y0+h0-4,1.6,isR(p)?COL.o:on?'#07080a':'#8a8e96',true)}
  for(let i=0;i<14;i++){if(![0,1,3,4,5].includes(i%7)||i===13)continue;const ki=12*Math.floor(i/7)+[0,2,4,5,7,9,11][i%7]+1,p=b0+ki,x=x0+(i+1)*kw-kw*.32,on=sound.has(p);
    g.fillStyle=on?COL.b:inS(p)?'#5d6169':'#1f2126';g.fillRect(x,y0,kw*.64,h0*.6);if(sc&&inS(p))circ(x+kw*.32,y0+h0*.6-3.5,1.4,isR(p)?COL.o:'#07080a',true)}
  // the chord on each step of the scale, with the one you played boxed
  const n=Math.min(L,7),cw=ww/n;for(let d=0;d<n;d++){const m=b0+r+scU[d],ns=kChord(m,ct||1),nm=ct?chordName(m,ns,ct):chordName(m,ns,1),x=x0+d*cw+cw/2,hit=last&&last.rpc===pcOf(m)&&performance.now()-last.at<4000;
    if(hit){g.strokeStyle=COL.o;g.lineWidth=1;g.strokeRect(x-cw/2+1.5,77.5,cw-3,19)}txt(L===7?ROMAN[d]:''+(d+1),x,84,'#5d6169',5,'center');txt(nm.length>7?nm.slice(0,7):nm,x,93,hit?COL.o:sc||ct?COL.w:'#5d6169',6,'center')}}
function leds(){const L=(a,on)=>actEl[a].classList.toggle('lit',!!on);
  ['synth','drum','tape','mixer'].forEach(m=>L(m,S.mode===m));if(S.overlay==='dm')L('drum',1);actEl.drum.classList.toggle('alt',S.overlay==='dm');actEl.tape.classList.toggle('alt',S.overlay==='erase');actEl.rec.classList.toggle('alt',S.overlay==='recm');actEl.tempo.classList.toggle('alt',S.overlay==='key');keyGuide();actEl.synth.classList.toggle('alt',S.overlay==='menu');
  for(let i=0;i<4;i++)L('t'+i,S.overlay==='tempo'?HZ.pg===i:S.overlay==='ue'?UE.pg===i:S.overlay==='save'?i===0:S.overlay==='seq'?[0,1,2,3,0,2][seq.type]===i:S.overlay==='fx'?rkO()[i]:S.overlay==='dm'?(DM.hold?DM.hold.pg===i:Math.min(DM.page,3)===i):S.overlay==='pse'?SMPX.pg===i:S.overlay==='key'?KC.pg===i:S.overlay==='menu'?MENU.pg===i:S.overlay==='sfx'?i===2:S.overlay==='morph'||S.overlay==='rpt'?i===3:S.overlay==='mk'?(i<2?MK.pg===i:i===2&&!!(S.song&&S.song.on)):!S.overlay&&(S.mode==='tape'?S.track===i:S.page===i));
  actEl.t0.classList.toggle('alt',S.overlay==='save'||(S.overlay==='seq'&&seq.type===4));actEl.t3.classList.toggle('alt',S.overlay==='dm'&&DM.page===4&&!DM.hold);actEl.t1.classList.toggle('alt',S.overlay==='seq'&&seq.type===1&&seq.lkPg);actEl.t2.classList.toggle('alt',S.overlay==='sfx'||(S.overlay==='seq'&&seq.type===5));
  actEl.mixer.classList.toggle('alt',S.mode==='mixer'&&!!S.mxB);
  if(S.mode==='mixer'&&(!S.overlay||S.overlay==='morph')){const bp=S.mxB&&S.page===2&&!S.overlay;for(let i=0;i<8;i++){L('s'+i,bp?i<4&&!!BN.f[i]:i<4?!!S.mute[i]:!!S.solo[i-4]);actEl['s'+i].classList.toggle('alt',!bp&&i<4&&!!S.mute[i])}}else
  for(let i=0;i<8;i++){const pe=S.overlay==='pse',sy=S.overlay==='sys'?7:S.overlay==='proj'?6:S.overlay==='mot'?4:S.overlay==='ue'?5:-1;if(S.overlay==='dm'){L('s'+i,DM.pe===i);actEl['s'+i].classList.toggle('alt',false);continue}
    if(S.overlay==='mk'){L('s'+i,i<6&&S.mk[i]!=null);actEl['s'+i].classList.toggle('alt',!!(MK.pend&&MK.pend.i===i));continue}
    if(S.overlay==='fx'){const h=LV.held.includes(i);L('s'+i,h);actEl['s'+i].classList.toggle('alt',h);continue}if(sy>=0){L('s'+i,i===sy);actEl['s'+i].classList.toggle('alt',i===sy);continue}const pp=pe&&SMPX.to==='pad';L('s'+i,pp?i===3:(S.inst==='synth'?S.slot%8:S.kit)===i);actEl['s'+i].classList.toggle('alt',pp?i===3:S.inst==='synth'&&S.slot>=8)}
  L('fx',S.overlay==='fx'||S.overlay==='fxm');actEl.fx.classList.toggle('alt',S.overlay==='fx'&&S.rkB||S.overlay==='fxm');actEl.fx.querySelectorAll('.dots i').forEach((e,i)=>e.classList.toggle('on',S.rkOn[i]||S.rkOn2[i]));L('help',S.help);L('seq',seq.on);L('inp',S.overlay==='pse');L('alb',S.overlay==='proj'||S.overlay==='usb');L('tempo',S.overlay==='tempo'||S.overlay==='key');L('loop',S.loop||S.overlay==='rpt');actEl.loop.classList.toggle('alt',S.overlay==='rpt'||S.overlay==='morph');L('rec',S.rec&&!S.count);L('play',S.playing);L('shift',S.shift)}
leds();

