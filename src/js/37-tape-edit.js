// SHIFT + T1–T4 in tape mode: COPY · CROP · DOUBLE · ERASE on the selected track, over the loop (or the bar at the tape head)
const TEDN=['COPY','CROP','DOUBLE','ERASE'];
// while SHIFT is held with the loop on, the tracks that have a recording inside the loop are lit; SHIFT + T1–T4 act on all of them
function tapeSelT(){if(!AC||!S.loop||!(S.lo>S.li))return[];const sr=AC.sampleRate,b0=Math.max(0,Math.floor(S.li/sr*10)),b1=Math.min(BINS,Math.ceil(S.lo/sr*10)),r=[];
  for(let t=0;t<4;t++){const o=ov[t];for(let b=b0;b<b1;b++)if(o[b]>0){r.push(t);break}}return r}
function tapeEditM(i,ts){const sr=AC.sampleRate,A=Math.floor(S.li),B=Math.floor(S.lo),op=['copy','crop','double','erase'][i],b0=Math.floor(A/sr*10),b1=Math.ceil(B/sr*10);
  if(op!=='copy')ovSnapM(ts);tape.port.postMessage({t:'medit',op,a:A,b:B,tracks:ts});
  ts.forEach(t=>{const o=ov[t];if(op==='crop'){o.fill(0,0,b0);o.fill(0,b1)}else if(op==='erase')o.fill(0,b0,b1);else if(op==='double'){const c=o.slice(b0,b1);for(let k=0;k<c.length&&b1+k<o.length;k++)o[b1+k]=c[k]}});
  if(op==='copy'){CLIPM=ts.map(t=>[t,ov[t].slice(b0,b1)]);clipOv=CLIPM[0][1].map((v,k)=>Math.max(...CLIPM.map(e=>e[1][k])));S.clipLen=B-A}else tapeDirty=true;
  S.tedit={op:TEDN[i],at:performance.now()};status(TEDN[i]+' · tracks '+ts.map(t=>t+1).join(' ')+' · loop'+(op==='copy'?' — press DROP to paste them':''))}
function tapeEdit(i){const ts=tapeSelT();if(ts.length&&!(ts.length===1&&ts[0]===S.track))return tapeEditM(i,ts);CLIPM=i===0?null:CLIPM;const sr=AC.sampleRate,A=Math.floor(S.loop?S.li:snapTo(S.tpos,barS()/beats())),B=Math.floor(S.loop?S.lo:Math.min(A+barS(),TAPE_SECS*sr)),op=['copy','crop','double','erase'][i],
    b0=Math.floor(A/sr*10),b1=Math.ceil(B/sr*10),o=ov[S.track];
  if(op!=='copy')ovSnap(S.track);tape.port.postMessage({t:'edit',op,a:A,b:B,track:S.track});
  if(op==='copy'){clipOv=o.slice(b0,b1);S.clipLen=B-A}else if(op==='crop'){o.fill(0,0,b0);o.fill(0,b1)}else if(op==='erase')o.fill(0,b0,b1);
  else{const c=o.slice(b0,b1);for(let k=0;k<c.length&&b1+k<o.length;k++)o[b1+k]=c[k]}
  if(op!=='copy')tapeDirty=true;S.tedit={op:TEDN[i],at:performance.now()};
  status(TEDN[i]+' · track '+(S.track+1)+' · '+(S.loop?'loop':'bar')+(op==='copy'?' — press DROP to paste it':''))}
// tape keys 1–3: 1 puts the LOOP IN at the head, 2 the LOOP OUT, 3 turns the loop on or off (between IN and OUT)
// CUT (the scissors key) puts a cut on the selected track at the tape head, to the beat: the cuts split the track's recording into takes.
// SHIFT + CUT (JOIN) takes away the cut nearest the tape head, joining the two takes around it
function cutKey(){if(!AC||!tape)return;const sr=AC.sampleRate,c=S.cuts[S.track],at=+(snapTo(S.tpos,barS()/beats())/sr).toFixed(4);
  if(S.shift){if(!c.length){cardShow('JOIN','NO CUTS','cut');return}let k=0;c.forEach((x,i)=>{if(Math.abs(x-at)<Math.abs(c[k]-at))k=i});const x=c.splice(k,1)[0];cardShow('JOIN',loopBB(x*sr),'cut')}
  else{if(c.some(x=>Math.abs(x-at)<1e-3)){cardShow('CUT','ALREADY CUT','cut');return}c.push(at);c.sort((p,q)=>p-q);cardShow('CUT',loopBB(at*sr),'cut')}tapeDirty=true}
// the take under the tape head on track t: between the cuts around it, and ended by a silence of a second or more; null away from any recording
function takeAt(t,pos){const sr=AC.sampleRate,o=ov[t],p=pos/sr,has=b=>o[b]>0;let a=0,e=TAPE_SECS;S.cuts[t].forEach(x=>{if(x<=p&&x>a)a=x;if(x>p&&x<e)e=x});
  const A=Math.max(0,Math.floor(a*10+1e-6)),E=Math.min(BINS,Math.ceil(e*10-1e-6));let b=Math.floor(p*10);
  if(!has(b)){let f=-1;for(let d=1;d<=10&&f<0;d++){if(b-d>=A&&has(b-d))f=b-d;else if(b+d<E&&has(b+d))f=b+d}if(f<0)return null;b=f}
  let b0=b,b1=b,gap=0;for(let j=b-1;j>=A;j--){if(has(j)){b0=j;gap=0}else if(++gap>=10)break}gap=0;for(let j=b+1;j<E;j++){if(has(j)){b1=j;gap=0}else if(++gap>=10)break}
  return[Math.max(a,b0/10)*sr,Math.min(e,(b1+1)/10)*sr]}
// what LIFT takes: the loop when it is on, else the take under the tape head (a track with cuts), else the bar at the tape head
function liftRange(){const sr=AC.sampleRate;if(S.loop&&S.lo>S.li)return[S.li,S.lo];if(S.cuts[S.track].length){const r=takeAt(S.track,S.tpos);if(r)return r}
  const A=snapTo(S.tpos,barS()/beats());return[A,Math.min(A+barS(),TAPE_SECS*sr)]}
// SHIFT + LIFT: the same part of all four tracks, lifted together; DROP puts each back on its own track
function liftAll(A,B){const sr=AC.sampleRate,ts=[0,1,2,3],b0=Math.floor(A/sr*10),b1=Math.ceil(B/sr*10);ovSnapM(ts);tape.port.postMessage({t:'medit',op:'lift',a:A,b:B,tracks:ts});
  CLIPM=ts.map(t=>[t,ov[t].slice(b0,b1)]);clipOv=CLIPM[0][1].map((v,k)=>Math.max(...CLIPM.map(e=>e[1][k])));ts.forEach(t=>ov[t].fill(0,b0,b1));S.clipLen=B-A;tapeDirty=true;cardShow('LIFT','TRACKS 1–4','lift')}
// DROP puts the lifted part at the tape head, on the beat; SHIFT + DROP right at the tape head
const dropAt=()=>Math.floor(S.shift?S.tpos:snapTo(S.tpos,barS()/beats()));
const loopBB=x=>{const b=x/AC.sampleRate*S.bpm/60;return(Math.floor(b/beats())+1)+' · '+(Math.floor(b%beats())+1)};
function loopKey(i){if(!AC)return;const e=TAPE_SECS*AC.sampleRate-1,bt=barS()/beats(),h=Math.min(e,Math.round(snapTo(S.tpos,bt))),lb=loopBars()*barS();
  if(i===2){S.loop=!S.loop;if(S.loop&&!(S.lo>S.li)){S.li=Math.floor(snapTo(S.tpos,barS()));S.lo=Math.min(S.li+lb,e)}tapeSet();cardShow('LOOP',S.loop?'ON':'OFF','loop');return}
  if(i===0){S.li=h;if(!(S.lo>S.li))S.lo=Math.min(S.li+lb,e)}
  else{S.lo=h;if(!(S.lo>S.li)){S.li=Math.max(0,S.lo-lb);if(!(S.lo>S.li))S.lo=Math.min(e,S.li+bt)}}
  tapeSet();cardShow(i?'LOOP OUT':'LOOP IN',loopBB(i?S.lo:S.li),'loop')}
// SHIFT + ← → in tape mode: one bar back or forward; STOP held + ← →: the start or the end of what is recorded
const TK={wind:0,stop:false,jt:-1,ja:0};let CLIPM=null;   // tracks copied together: [track, overview] each
function tapeGo(p){const e=TAPE_SECS*AC.sampleRate-1;p=clamp(p,0,e);TK.jt=p;TK.ja=performance.now();tapeJog(p)}
function tapeBar(d){const u=barS(),p=performance.now()-TK.ja<250&&TK.jt>=0?TK.jt:S.tpos,k=d>0?Math.floor(p/u+1e-3)+1:Math.ceil(p/u-1e-3)-1;tapeGo(Math.max(0,k)*u)}
function tapeEnds(d){let f=-1,l=-1;for(let b=0;b<BINS;b++)if(ov[0][b]>0||ov[1][b]>0||ov[2][b]>0||ov[3][b]>0){if(f<0)f=b;l=b}
  const sr=AC.sampleRate;if(f<0){tapeGo(0);return}tapeGo(d<0?f/10*sr:(l+1)/10*sr)}
function trick(i,on){if(!tape)return;S.trick=on?i:-1;
  if(i===0)tape.port.postMessage({t:'set',v:{brake:on}});
  else if(i===1)tape.port.postMessage({t:'stut',on,len:AC.sampleRate*60/S.bpm/4});
  else{S.revHold=on;tapeSet()}}
function press(a){initAudio();wake();if(a==='stop')TK.stop=true;
  if(S.help&&a!=='help'&&a!=='shift'){S.help=false;leds()}  // any other key closes the help map, then does its job
  if(S.song&&S.song.on){if(a==='stop'&&!S.shift)songStop(false);if(a==='play'||a==='rec'){SONG.cur=-1;SONG.end=false}}
  if(a!=='shift'&&S.shift)S.shiftUsed=true;
  if(TOUR.on&&a==='stop'&&S.shift){tourEnd();leds();return}
  if(TOUR.on&&TST[TOUR.i].end&&a!=='shift'&&performance.now()-TOUR.at>1500)tourEnd();
  if(a==='shift'){if(!S.shift){S.shiftAt=performance.now();S.shiftUsed=false}S.shift=true}
  else if(a==='help'){if(S.shift){S.help=false;$('#help').classList.toggle('show')}else{S.help=!S.help;S.helpAt=performance.now()}}
  else if(a==='synth'&&S.shift){S.mode='synth';S.inst='synth';applyPatch();S.overlay=S.overlay==='menu'?null:'menu';MENU.pg=0;MENU.e=(S.slot+.5)/16;MENU.p=(S.pre[S.slot]+.5)/presetsSl(S.slot).length}
  else if(a==='drum'&&S.shift){S.overlay=S.overlay==='dm'?null:'dm'}
  else if(a==='tape'&&S.shift){if(S.overlay==='erase'&&!ER.t0)S.overlay=null;else if(S.overlay!=='erase')eraseOpen()}
  else if(a==='mixer'&&S.shift){if(!(S.overlay==='erase'&&ER.t0)){S.mode='mixer';S.overlay=null;S.mxB=!S.mxB}}
  else if(['synth','drum','tape','mixer'].includes(a)){if(S.overlay==='erase'&&ER.t0){leds();return}S.mode=a;S.overlay=null;if(a==='synth'||a==='drum'){S.inst=a;applyPatch()}}
  else if(a[0]==='t'&&a.length===2){const i=+a[1];if(S.overlay==='erase')eraseKey(i);else if(S.overlay==='mot'){if(i<2)MOT.pg=i}else if(S.overlay==='ue'){UE.pg=i}else if(S.overlay==='tempo'&&i<2){HZ.pg=i}else if(S.overlay==='menu'&&i===3){ueOpen()}else if(S.shift&&i===3&&S.mode==='synth'&&!S.overlay){noWrong()}else if(S.shift&&i===3&&S.mode==='drum'&&(!S.overlay||S.overlay==='rpt')){S.overlay=S.overlay==='rpt'?null:'rpt'}else if(S.shift&&i===3&&S.mode==='mixer'&&(!S.overlay||S.overlay==='morph')){S.overlay=S.overlay==='morph'?null:'morph'}else if(S.shift&&i===0&&S.inst==='synth'&&S.mode==='synth'&&(!S.overlay||S.overlay==='menu'||S.overlay==='save')){if(S.overlay==='save')S.overlay=SAVE.back;else openSave()}else if(i===2&&(S.mode==='synth'||S.mode==='drum')&&(S.overlay==='sfx'||(!S.overlay&&S.shift))){if(S.shift)S.overlay=S.overlay==='sfx'?null:'sfx';else fxToggle()}else if(i===3&&!S.shift&&!S.overlay&&S.page===3&&(S.mode==='synth'||S.mode==='drum')){lfoBeat()}else if(S.overlay==='seq'){if(i===1&&seq.type===1)seq.lkPg=!seq.lkPg;else{const b=[4,1,5,3][i];seq.type=seq.type===i?b:i;seq.lkPg=false;seq.playing=false;seq.held.clear();seq.pads=[];seq.cur=-1}}else if(S.overlay==='fx'){if(S.rkSel===i){rkO()[i]=!rkO()[i];applyRack()}else S.rkSel=i}else if(S.overlay==='dm'){if(DM.hold)DM.hold.pg=i;else if(i===3&&DM.page>=3)DM.page=DM.page===3?4:3;else DM.page=i}else if(S.overlay==='pse'){if(i===0&&SMPX.pg===0)S.overlay=null;else{SMPX.pg=i;SMPX.go=0}}else if(S.overlay==='key'){KC.pg=i;SMPX.go=0}else if(S.overlay==='mk'&&i<3){if(i<2)MK.pg=i;else{MK.pg=1;songOn(!songP().on)}}else if(S.overlay==='menu'&&i<2){MENU.pg=i;if(i===1){const e=slE(S.slot),k=S.pre[S.slot];MENU.ty=synthP[S.slot].rnd?0:soundTy(e,k);MENU.si=Math.max(0,soundsOf(MENU.ty).findIndex(x=>x.e===e&&x.k===k))}}else if(S.overlay)S.overlay=null;else if(S.mode==='tape'&&S.shift&&tape)tapeEdit(i);else if(S.mode==='tape'){S.track=i;tapeSet()}else if(i===0&&S.page===0&&S.mode!=='mixer'){smpOpen()}else if(i===2&&(S.mode==='synth'||S.mode==='drum')){if(S.page===2)fxToggle();S.page=2}   // a synth or a kit: T3 opens the effect page, T3 again turns the effect on or off (Shift + T3: its FX MENU, above)
    else S.page=i}
  else if(a[0]==='s'&&a.length===2){const i=+a[1];
    // in the drum machine, 1–8 pick the pattern and Shift + 1–8 copies this pattern there
    if(S.overlay==='mk'&&MK.pg===0&&i<6&&!S.shift){mkKey(i);leds();return}
    if(S.overlay==='fx'&&!S.shift){liveKey(i,true);leds();return}
    if(S.overlay==='fxm'&&!S.shift){FXM.sl=i;leds();return}
    if(S.overlay==='dm'){if(S.shift){if(i!==DM.pe){DM.pats[i]=dmCopy(DM.pats[DM.pe]);status('pattern '+(DM.pe+1)+' copied to pattern '+(i+1))}}else{DM.pe=i;DM.sq2[0]=(i+.5)/8}leds();return}
    if(S.shift&&S.mode==='synth'){S.slot=8+i}
    else if(S.shift&&S.mode==='drum'){if(i===4){quickResample();leds();return}if(i===3){if(S.overlay==='pse')S.overlay=null;else{smpOpen();SMPX.to='pad'}}}
    else if(S.shift&&S.mode==='tape'&&i===2){if(S.overlay==='mk')S.overlay=null;else if(S.overlay!=='erase')S.overlay='mk'}   // SHIFT + 3 (the loop key): the markers
    else if(S.shift&&S.mode==='tape'&&i===3){clipToSampler()}
    else if(S.shift&&S.mode==='tape'&&i===4){if(S.overlay==='mot')S.overlay=null;else if(S.overlay!=='erase')S.overlay='mot'}
    else if(S.shift&&S.mode==='tape'&&i===5){if(S.overlay==='ue')S.overlay=null;else ueOpen()}
    else if(S.shift&&S.mode==='tape'&&i===6){if(S.overlay==='proj')S.overlay=null;else if(S.overlay!=='erase')pjPage()}
    else if(S.shift&&S.mode==='tape'&&i===7){if(S.overlay==='sys')S.overlay=null;else if(S.overlay!=='erase')sysOpen()}
    else if(S.shift&&S.mode==='mixer'&&(!S.overlay||S.overlay==='morph')){if(i<4)sceneRecall(i);else sceneStore(i-4);applyMix();leds();return}
    else if(S.shift){}
    else if(S.mode==='mixer'&&(!S.overlay||S.overlay==='morph')){if(S.mxB&&S.page===2&&i<4&&!S.overlay)BN.f[i]=BN.f[i]?0:1;else if(i<4)S.mute[i]=S.mute[i]?0:1;else S.solo[i-4]=S.solo[i-4]?0:1;applyMix();leds();return}
    else if(S.mode==='tape'&&!S.overlay&&i<3){loopKey(i);leds();return}else if(S.inst==='synth')S.slot=i;else S.kit=i;applyPatch()}
  else if(a==='fx'){if(S.shift){if(S.overlay==='fxm')S.overlay='fx';else{FXM.sl=(S.rkB?4:0)+S.rkSel;S.overlay='fxm'}}
    else if(S.overlay==='fxm'){S.rkB=FXM.sl>=4;S.rkSel=FXM.sl%4;S.overlay='fx'}else if(S.overlay==='fx'){if(S.rkB){S.rkB=false;S.overlay=null}else S.rkB=true}else S.overlay='fx'}
  else if(a==='inp'){if(S.overlay==='pse')S.overlay=null;else if(S.overlay!=='erase'){smpOpen();SMPX.pg=2}}  // INPUT / SAMPLE: the sampler, on RECORD (the input)
  else if(a==='alb'&&S.shift){if(S.overlay==='usb')S.overlay=null;else if(S.overlay!=='erase')usbOpen('project')}  // SHIFT + ALBUM / USB: the USB stick
  else if(a==='alb'){if(S.overlay==='proj')S.overlay=null;else if(S.overlay!=='erase')pjPage()}  // ALBUM / USB: your projects
  else if(a==='tempo'&&S.shift){S.overlay=S.overlay==='key'?null:'key'}
  else if(a==='tempo'){S.overlay=S.overlay==='tempo'?null:'tempo';HZ.pg=0}
  else if(a==='seq'){if(S.shift){if(seq.type===1)seq.pat.forEach(p=>p.length=0);else if(seq.type===3)seq.ch=[];else if(seq.type===0)seq.steps=[];seq.pads=[];seq.playing=false}else if(S.overlay==='seq'){S.overlay=null;seq.on=false;seq.playing=false;seq.held.clear();seq.pads=[]}else{S.overlay='seq';seq.on=true}}
  else if(a==='metro')metroSet(!S.metro);
  else if(a==='play'&&TK.stop&&!S.shift){redoAny()}
  else if(a==='play'){S.rev=S.shift;if(!S.playing&&!S.rev)gridToTape();S.playing=true;if(AC){S.nextClick=AC.currentTime+.03;S.beatN=0}tapeSet()}
  else if(a==='stop'&&S.shift){undoAny()}   // SHIFT + STOP: undo; hold STOP and press PLAY: redo
  else if(a==='stop'&&S.count){cancelCount();tapeSet()}
  else if(a==='stop'){recCancelWait();if(!S.playing&&tape)tape.port.postMessage({t:'seek',pos:S.loop?S.li:0});S.playing=false;S.rec=false;seq.playing=false;seq.held.clear();seq.pads=[];tapeSet()}
  else if(a==='rec'&&S.shift){S.overlay=S.overlay==='recm'?null:'recm';if(S.overlay)recSource()}
  else if(a==='rec'&&RM.wait){recCancelWait();tapeSet()}
  else if(a==='rec'&&!S.rec&&!S.count&&rStart()>0&&tape){recWaitStart()}
  else if(a==='rec'&&S.count){cancelCount();tapeSet()}
  else if(a==='rec'&&!S.playing&&tape&&ciBars()){countIn()}
  else if(a==='rec'){S.rec=!S.rec;if(S.rec&&!S.playing){gridToTape();S.playing=true;S.rev=false;if(AC){S.nextClick=AC.currentTime+.03;S.beatN=0}}tapeSet()}
  else if((a==='left'||a==='right')&&S.overlay==='seq'&&seq.type===3&&(S.shift||seq.ins.size)){const C=seq.ch;
    // → with keys held = longer last step · SHIFT + → = rest · SHIFT + ← = remove last step
    if(a==='right'){if(seq.ins.size&&C.length)C[C.length-1].len=Math.min(16,C[C.length-1].len+1);else{C.push({n:[],len:1});if(C.length>64)C.shift()}}else C.pop()}
  else if(a==='right'&&S.overlay==='dm'&&!S.shift){DM.fillHold=true}
  else if((a==='left'||a==='right')&&S.overlay==='seq'&&seq.type===1){S.sqp[1][0]=(clamp(patStep()+(a==='left'?-1:1),0,15)+.5)/16}
  else if((a==='left'||a==='right')&&S.mode==='synth'&&!S.shift&&AC){N.bend.offset.setTargetAtTime(a==='left'?-200:200,AC.currentTime,.03);S.bendK=a}
  else if((a==='left'||a==='right')&&S.mode==='tape'&&!S.overlay&&tape&&(S.shift||TK.stop)){if(TK.stop)tapeEnds(a==='left'?-1:1);else tapeBar(a==='left'?-1:1)}
  else if(a==='left'||a==='right'){if(S.shift)S.oct=clamp(S.oct+(a==='left'?-1:1),-3,3);else if(tape){tape.port.postMessage({t:'set',v:{scrub:a==='left'?-7:7}});TK.wind=a==='left'?-1:1}}
  else if(a==='loop'){cutKey()}   // the scissors key: CUT, and SHIFT + it JOIN
  else if(a==='lift'&&tape){const sr=AC.sampleRate,[A,B]=liftRange().map(Math.floor);if(S.shift){liftAll(A,B)}else{
    ovSnap(S.track);tape.port.postMessage({t:'lift',a:A,b:B,track:S.track});
    const b0=Math.floor(A/sr*10),b1=Math.ceil(B/sr*10);clipOv=ov[S.track].slice(b0,b1);ov[S.track].fill(0,b0,b1);S.clipLen=B-A;CLIPM=null;tapeDirty=true}}
  else if(a==='drop'&&tape&&CLIPM){const at=dropAt(),b0=Math.floor(at/AC.sampleRate*10);ovSnapM(CLIPM.map(e=>e[0]));CLIPM.forEach(([t,c])=>{for(let i=0;i<c.length&&b0+i<BINS;i++)ov[t][b0+i]=c[i]});tape.port.postMessage({t:'mdrop',at});tapeDirty=true}   // the tracks copied together go back onto their own tracks
  else if(a==='drop'&&tape&&clipOv){ovSnap(S.track);const at=dropAt(),b0=Math.floor(at/AC.sampleRate*10);for(let i=0;i<clipOv.length&&b0+i<BINS;i++)ov[S.track][b0+i]=clipOv[i];tape.port.postMessage({t:'drop',track:S.track,at});tapeDirty=true}
  leds()}
function release(a){if(a==='right')DM.fillHold=false;if(a[0]==='s'&&a.length===2&&LV.held.includes(+a[1])){liveKey(+a[1],false);leds()}if(S.overlay==='erase'&&a[0]==='t'&&a.length===2)eraseUp(+a[1]);if(a[0]==='s'&&a.length===2&&S.trick===+a[1])trick(S.trick,false);if(S.bendK&&a===S.bendK&&AC){N.bend.offset.setTargetAtTime(0,AC.currentTime,.06);S.bendK=null}if(a==='help'&&S.help&&performance.now()-S.helpAt>400){S.help=false;leds()}if(a==='stop')TK.stop=false;if(a==='shift'){S.shift=false;leds()}else if((a==='left'||a==='right')&&tape){tape.port.postMessage({t:'set',v:{scrub:0}});TK.wind=0}}
$('#help').addEventListener('click',()=>$('#help').classList.remove('show'));
const UIK='web1.ui',uiSet=(k,v)=>{document.documentElement.classList.toggle(k,v);document.querySelector(`#bar [data-b=${k}]`).classList.toggle('on',v);try{const u=JSON.parse(localStorage.getItem(UIK)||'{}');u[k]=v;localStorage.setItem(UIK,JSON.stringify(u))}catch(_){}};
['dark','oled','line'].forEach(k=>uiSet(k,document.documentElement.classList.contains(k)));
// themes: classic (the original), lattice and walnut; one at a time, remembered with the other display settings
const THEMES=['classic','lattice','walnut'],themeSet=t=>{THEMES.forEach(x=>document.documentElement.classList.toggle('th-'+x,x===t&&x!=='classic'));$('#themeBtn').textContent='theme: '+t;$('#themeBtn').classList.toggle('on',t!=='classic');if(typeof fit==='function')fit();try{const u=JSON.parse(localStorage.getItem(UIK)||'{}');u.theme=t;localStorage.setItem(UIK,JSON.stringify(u))}catch(_){}};
themeSet(THEMES.find(t=>document.documentElement.classList.contains('th-'+t))||'classic');
$('#bar').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;b.blur();if(b.dataset.b==='guide'){$('#help').classList.add('show');return}if(b.dataset.b==='build'){window.open('web1-3d.html','_blank','noopener');return}if(b.dataset.b==='theme'){const c=THEMES.find(t=>document.documentElement.classList.contains('th-'+t))||'classic';themeSet(THEMES[(THEMES.indexOf(c)+1)%THEMES.length]);return}if(b.classList.contains('tg')){const k=b.dataset.b;uiSet(k,!document.documentElement.classList.contains(k));return}await initAudio();const a=b.dataset.b;
  if(a==='psave'){const c=pjCur();if(c)pjSaveFile([c],'project');return}if(a==='pload'){$('#pfile').click();return}
  if(a==='wav')exportWav();else if(a==='file')$('#file').click();else if(a==='browse')$('#dir').click();else if(a==='mic')micSample(b);else if(a==='midi')initMidi();
  else if(a==='clr'&&S.inst==='drum'&&S.mode==='drum'){const k=S.pad|0;if(padSmp[S.kit][k]){padSmp[S.kit][k]=null;idb.del(padK(S.kit,k)).catch(()=>{});status('sample cleared from '+padNm(k)+' · kit '+(S.kit+1))}else status(padNm(k)+' has no sample in kit '+(S.kit+1)+' — hit a pad, then load sample')}
  else if(a==='clr'){if(slotSmp[S.slot]){slotSmp[S.slot]=null;idb.del('smp'+S.slot).catch(()=>{});status('sample cleared from slot '+slotNm(S.slot))}else status('slot '+slotNm(S.slot)+' has no sample')}
  else if(a==='reset'&&confirm('Erase every project: all saved sounds, sequences, samples and tapes?'))wipeAll()});
const loadFile=async f=>{await initAudio();try{await decodeToSample(await f.arrayBuffer(),f.name)}catch(_){status('could not read that file')}};
$('#file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)loadFile(f)});
// browse samples: a folder from the computer, listed like the USB stick, with a preview as you scroll
$('#dir').addEventListener('change',e=>{const L=[...e.target.files].filter(f=>/\.(wav|mp3|aiff?|flac|ogg|m4a)$/i.test(f.name)).map(f=>({name:(f.webkitRelativePath||f.name).split('/').slice(1).join('/')||f.name,size:f.size,file:f})).sort((a,b)=>a.name.localeCompare(b.name));
  e.target.value='';if(!L.length){status('no audio files in that folder');return}UB.local=L;UB.kind='audio';UB.sel=0;UB.a=0;UB.ret={o:S.overlay==='usb'?(UB.ret&&UB.ret.o):S.overlay,m:S.mode,i:S.inst};S.overlay='usb';ubPreview()});
$('#pfile').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)pjLoadFile(f)});
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)loadFile(f)});

const NOTEK={KeyA:0,KeyW:1,KeyS:2,KeyE:3,KeyD:4,KeyF:5,KeyT:6,KeyG:7,KeyY:8,KeyH:9,KeyU:10,KeyJ:11,KeyK:12,KeyO:13,KeyL:14,KeyP:15,Semicolon:16,Quote:17};
const ACTK={KeyZ:'synth',KeyX:'drum',KeyC:'tape',KeyV:'mixer',KeyB:'t0',KeyN:'t1',KeyM:'t2',Comma:'t3',Space:'play',Enter:'stop',KeyR:'rec',ArrowLeft:'left',ArrowRight:'right',
  ShiftLeft:'shift',ShiftRight:'shift',KeyQ:'loop',BracketLeft:'lift',BracketRight:'drop',Minus:'help',Equal:'seq',Backquote:'tempo',Slash:'help',KeyI:'fx',Period:'inp',Backslash:'alb'};
for(let i=1;i<=8;i++)ACTK['Digit'+i]='s'+(i-1);
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const c=e.code;
  if(S.overlay==='save'&&svKey(e)){e.preventDefault();return}
  if(c in NOTEK){e.preventDefault();if(!e.repeat)keyDown(NOTEK[c]);return}
  let a=ACTK[c];if(!a)return;e.preventDefault();if(e.repeat)return;
  if(a==='play'&&c==='Space'&&S.playing)a='stop';
  actEl[a]&&actEl[a].classList.add('on');if(e.shiftKey&&!S.shift&&/^([st]\d|drum|synth|tape|rec|tempo|drop|mixer)$/.test(a)){S.shift=true;press(a);S.shift=false;leds()}else press(a);e._a=a;downAct[c]=a});
const downAct={};
addEventListener('keyup',e=>{const c=e.code;if(c in NOTEK){keyUp(NOTEK[c]);return}const a=downAct[c];if(a){delete downAct[c];actEl[a]&&actEl[a].classList.remove('on');release(a)}});
addEventListener('blur',()=>{Object.keys(downNote).forEach(k=>keyUp(+k));S.shift=false;TK.stop=false;TK.wind=0;if(tape)tape.port.postMessage({t:'set',v:{scrub:0}});leds()});


