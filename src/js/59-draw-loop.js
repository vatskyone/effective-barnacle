function draw(ts){requestAnimationFrame(draw);const t=ts/1000;PERF.n++;if(ts-PERF.t0>1000){PERF.fps=PERF.n*1000/(ts-PERF.t0);PERF.n=0;PERF.t0=ts;perfTick()}
  SH=VH;LOOK.full=true;if(HW.off){g.setTransform(3,0,0,3,0,0);g.fillStyle='#07080a';g.fillRect(0,0,W,SH);txt('SAVED',CX,SH/2-7,COL.g,16,'center');txt('KS-1 IS TURNING OFF',CX,SH/2+11,COL.w,7,'center');return}g.setTransform(3,0,0,3,0,0);g.fillStyle='#07080a';g.fillRect(0,0,W,SH);
  if(!AC){LOOK.full=false;lookOff();try{boot(t)}finally{lookOn()}return}
  if(S.sys.sleep&&performance.now()-lastIn>S.sys.sleep*60000){g.fillStyle='#000';g.fillRect(0,0,W,SH);return}
  readScope();g.lineCap='round';g.lineJoin='round';const P=cur();let title;
  if(!S.shift)TCU.on=false;FULL=S.mode==='tape'&&!S.overlay&&!HW.off&&!TCU.on;const ROW=!FULL&&!fScreen();ZT=0;ZB=ROW?SH-RH:SH;ZC=(ZT+ZB)/2;ZH=ZB-ZT;const NL=newLayout();  // the tape screen has no knob bar: its pictures use the whole height
  g.save();g.beginPath();g.rect(0,ZT,W,ZH);g.clip();if(!NL)fitOn();
  if(S.overlay==='dm'){const H=DM.hold;title=H&&H.pg<3?'DRUM MACHINE · STEP '+(H.st+1)+' LOCKS · '+['VOICE 1','VOICE 2','FILTER'][H.pg]:'DRUM MACHINE · '+['VOICE 1','VOICE 2','FILTER','STEPS','DICE & FILL'][DM.page]+(DM.page>=3?' · PATTERN '+(DM.pe+1)+(DM.page===3&&dmChain()>1?' · CHAIN 1–'+dmChain():'')+(H?' · STEP '+(H.st+1):''):'');drawDM(t)}
  else if(S.overlay==='pse'){title='SAMPLER · '+smpTarget()+' · '+['EDIT','SLICE','RECORD','FROM TAPE'][SMPX.pg];drawSampler(t)}
  else if(S.overlay==='key'){title='KEY & CHORDS · '+['KEY','PROGRESSION','FOLLOW BASS','MELODY'][KC.pg];if(KC.pg===3)drawMel(t);else if(KC.pg===1)drawProg(t);else if(KC.pg===2)drawBass(t);else drawKey(t)}
  else if(S.overlay==='recm'){title='ADVANCED REC · TRACK '+(S.track+1);drawRecm(t)}
  else if(S.overlay==='erase'){title='ERASE TAPE';drawErase(t)}
  else if(S.overlay==='sys'){title='SYSTEM · '+SYSN[SYS.s];drawSys(t)}
  else if(S.overlay==='save'){title=SAVE.kind==='project'?'NAME PROJECT':'SAVE PRESET · '+slotNm(S.slot)+' · '+engOf().name;drawSave(t)}
  else if(S.overlay==='usb'){title=(UB.local&&UB.kind!=='project'?'SAMPLES':'USB STICK')+' · '+(UB.kind==='project'?'LOAD A PROJECT':'LOAD A SAMPLE');drawUsb(t)}
  else if(S.overlay==='proj'){title='PROJECTS · '+(pjCur()||{name:''}).name;drawProj(t)}
  else if(S.overlay==='menu'){title=MENU.pg===1?'SOUNDS BY TYPE · '+slotNm(S.slot)+' · '+engOf().name:'SYNTHS & PRESETS · '+engOf().name+' · '+(synthP[S.slot].rnd?'RANDOM #'+synthP[S.slot].rnd:presetsSl(S.slot)[S.pre[S.slot]][0]);drawMenu(t)}
  else if(S.overlay==='tempo'){if(HZ.pg){title='TEMPO · FEEL';drawFeel(t)}else{title='TEMPO';drawTempo(t)}}
  else if(S.overlay==='mot'){title='MOTION · '+(MOT.pg?'BUILD':'LANES');drawMot(t)}
  else if(S.overlay==='morph'){title='SCENE MORPH · '+(mpFrom()+1)+' → '+(mpTo()+1);drawMorph(t)}
  else if(S.overlay==='ue'){title='ENGINE CREATOR · '+slotNm(S.slot)+(ueHere()?' · '+UEPN[UE.pg]+' · '+(synthP[S.slot].rnd?'RANDOM #'+synthP[S.slot].rnd:presetsSl(S.slot)[S.pre[S.slot]][0]):'');drawUe(t)}
  else if(S.overlay==='rpt'){title='NOTE REPEAT · DRUM '+(S.kit+1)+' · '+KITS[S.kit];drawRpt(t)}
  else if(S.overlay==='seq'){title='SEQ · '+SEQT[seq.type]+(seq.type===1&&seq.lkPg?' · LOCKS':'');drawSeq(t)}
  else if(S.overlay==='fx'){const i=(S.rkB?4:0)+S.rkSel;title='FX RACK '+FXSL[i]+' · '+FXL[rkTy(i)].n+(S.shift?' ▸ MORE':'  ·  FX ▸ '+(S.rkB?'CLOSE':'BANK B'));drawRack(t)}
  else if(S.overlay==='fxm'){title='FX MENU · SLOT '+FXSL[FXM.sl]+' · '+FXL[rkTy(FXM.sl)].n;drawFxm(t)}
  else if(S.overlay==='sfx'){title=(S.inst==='drum'?'DRUM':'SYNTH')+' FX · '+FXN[cur().fxType];drawSfxm()}
  else if(S.overlay==='mk'){if(MK.pg===1){title='SECTIONS · SONG';drawSong(t)}else{title='SECTIONS · '+mkSorted().length+' MARKER'+(mkSorted().length===1?'':'S');drawMarkers(t)}}
  else if(S.mode==='tape'){title='TAPE · '+(pjCur()||{name:''}).name+' · TRACK '+(S.track+1);drawTape()}
  else if(S.mode==='mixer'&&S.mxB){title='MIXER B · '+['SENDS','SIDECHAIN','BOUNCE','EXPORT'][S.page]+(S.page===0?(S.shift?' ▸ DELAY':'  ·  SHIFT ▸ DELAY'):'');drawMixerB(t)}
  else if(S.mode==='mixer'){title='MIXER · '+['LEVEL & PAN','MULTIBAND COMP','EQ','MASTER'][S.page]+(S.shift?' ▸ '+['PAN','X-OVER & SPEED','FREQUENCY','LIMITER & WIDTH'][S.page]:'  ·  SHIFT ▸ '+['PAN','X-OVER','FREQ','MORE'][S.page]);drawMixer()}
  else{const nm=S.inst==='synth'?`SYNTH ${slotNm(S.slot)} · ${engOf().name}`:`DRUM ${S.kit+1} · ${KITS[S.kit]}`+(kmOf(drumP[S.kit])?' · '+KMODEL[kmOf(drumP[S.kit])]:'');
    if(S.page===0){title=nm;if(S.inst==='drum'){drawDrum();drawPadInfo()}else if(slotSmp[S.slot]&&engOf()===SMP){drawSmp(P.smp)}else if(S.shift){title=nm+' · MACRO';drawMacro(t,P)}else{const en=slE(S.slot);if(S.sys.sv)ENGPANEL[en](t,P.eng,S.lvl);else{ENGDRAW[en](t,P.eng,S.lvl);if(!NOSCOPE.has(en))scope(20,W-20,92,6,'rgba(255,255,255,.28)')}}}
    else if(S.page===1){title=nm+(S.inst==='drum'?' · MIX':' · ENVELOPE');if(S.inst==='drum'){P.env.forEach((v,i)=>{const x=W/8+i*W/4;g.strokeStyle='#3a3d44';g.lineWidth=.8;g.beginPath();g.rect(x-11,21,22,72,3);g.stroke();for(let k=1;k<8;k++){const y=21+k*9;ln(x+14,y,x+16,y,'#2a2d34',.6)}
      g.fillStyle=TC[i];g.beginPath();g.rect(x-8,90-v*66,16,v*66,2);g.fill();g.fillStyle='#08090b';g.beginPath();g.rect(x-5,90-v*66+3,10,2.4,1.2);g.fill()})}else{drawEnv(P.env);const pm=P.pm||[0,.25,0,.8];
      }}
    else if(S.page===2){title='FX · '+FXN[P.fxType];drawFx(t,P)}
    else{title='LFO '+(S.shift?'2':'1')+' · '+(S.inst==='synth'?slotNm(S.slot):'DRUM '+(S.kit+1));drawLfo(t,P)}}
  fitOff();g.restore();g.save();g.beginPath();g.rect(0,0,W,SH);g.clip();
  if(S.help){D_FS.set.call(g,LC.bg);g.fillRect(0,0,W,SH)}g.save();g.translate(0,Math.round(ZC-57));
  tipTick();if(TOUR.on){tourTick();drawTour()}else drawTip();
  drawToast();if(UB.pv&&S.overlay!=='usb')ubStop();
  g.restore();if(S.help){drawHelp();title='HELP · '+(S.overlay?String(title).split(' · ')[0]:S.mode.toUpperCase())}
  if(DEMO.busy){g.fillStyle='rgba(7,8,10,.92)';g.fillRect(0,ZT,W,ZH);txt('MAKING THE DEMO SONG…',CX,ZC-3,COL.w,10,'center');txt('KESSA-ONE PLAYS IT WITH ITS OWN SOUNDS, ONTO THE FOUR TRACKS',CX,ZC+11,COL.dim,6,'center')}
  g.restore();
  if(!S.help){if(ROW)knobRow();else if(!FULL)cornerVals()}cardTick(title);   // the help covers the knob row too
  if(S.sys.bri<1){g.fillStyle=`rgba(0,0,0,${(1-S.sys.bri)*.8})`;g.fillRect(0,0,W,SH)}}
