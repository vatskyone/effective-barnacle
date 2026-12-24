/* ───────────── guided tour: eight steps; each one points at the key or knob to use and moves on once you use it.
   Shift + STOP ends it; SYSTEM → ABOUT → GUIDED TOUR starts it again ───────────── */
const kb=x=>OS1||HW.ok?'':' ('+x+')',TOUR={on:false,i:0,at:0,done:0,lv:0,notes:0};
const TST=[
  {k:'play',t:'WELCOME TO KESSA-ONE! THIS SHORT TOUR SHOWS YOU THE BASICS.',a:()=>'PRESS ▶ PLAY'+kb('SPACE')+' TO HEAR THE DEMO SONG',ok:()=>S.playing},
  {k:'mixer',t:'THE SONG IS ON THE TAPE: FOUR TRACKS, ONE COLOUR EACH.',a:()=>'PRESS MIXER'+kb('V')+' TO SEE THE FOUR TRACKS',ok:()=>S.mode==='mixer'&&!S.overlay},
  {k:'e0',t:'THE FOUR KNOBS CHANGE THE FOUR COLOURED VALUES ON THE SCREEN.',a:'TURN THE BLUE KNOB: TRACK 1, THE DRUMS',in:()=>TOUR.lv=S.lv[0],ok:()=>Math.abs(S.lv[0]-TOUR.lv)>.04},
  {k:'synth',t:()=>kScl()?'THE KEYS ARE SET TO THE SONG\'S KEY, '+NOTE_N[kRoot()]+' '+SCL[kSi()][0]+', SO EVERY NOTE FITS.':'THE KEYBOARD PLAYS THE SOUND YOU PICK.',a:()=>'PRESS SYNTH'+kb('Z')+', THEN PLAY A FEW KEYS'+kb('A S D F G H J'),in:()=>TOUR.notes=0,ok:()=>S.mode==='synth'&&TOUR.notes>=3},
  {k:'t1',t:'1–8 PICK A SOUND, SHIFT + 1–8 EIGHT MORE. T1–T4 PICK THE PAGE.',a:()=>'PRESS T2'+kb('N')+' FOR THE ENVELOPE',ok:()=>S.mode==='synth'&&S.page===1&&!S.overlay},
  {k:'tape',t:'IN TAPE MODE, T1–T4 PICK A TRACK AND ● REC RECORDS WHAT YOU PLAY ON IT.',a:()=>'PRESS TAPE'+kb('C'),ok:()=>S.mode==='tape'&&!S.overlay},
  {k:()=>S.overlay==='fx'?'s1':'fx',t:'FX OPENS THE MASTER EFFECTS. WHILE IT IS OPEN, 1–8 ARE LIVE EFFECTS.',a:()=>S.overlay==='fx'?'HOLD 2 FOR A BEAT REPEAT ON THE SONG':'PRESS FX'+kb('I'),ok:()=>LV.held.length>0},
  {k:null,t:()=>'THAT\'S THE TOUR! '+(OS1?'? OPENS THE CONTROLS CARD.':HW.ok?'THE GUIDE HAS EVERY KEY AND KNOB.':'/ OPENS THE CONTROLS CARD.'),a:'YOUR OWN SONG: SHIFT + 7 IN TAPE MODE (PROJECTS), THEN NEW',end:true}];
function tourStart(){TOUR.on=true;TOUR.i=0;TOUR.done=0;TOUR.at=performance.now();if(TST[0].in)TST[0].in();leds()}
function tourEnd(){TOUR.on=false;tourHL(null);status('tour finished: SYSTEM → ABOUT → GUIDED TOUR starts it again')}
function tourTick(){const st=TST[TOUR.i],now=performance.now();
  if(st.end){if(now-TOUR.at>15000)tourEnd();return}
  if(!TOUR.done&&st.ok())TOUR.done=now;
  if(TOUR.done&&now-TOUR.done>900){TOUR.i++;TOUR.done=0;TOUR.at=now;const n=TST[TOUR.i];if(n.in)n.in();leds()}}
const fitT=(s,x,y,c,sz,mw,al)=>{g.font=`${sz}px ${FONT}`;const w=g.measureText(s).width;txt(s,x,y,c,w>mw?sz*mw/w:sz,al)};
function drawTour(){if(!TOUR.on)return;const st=TST[TOUR.i],y=71,ok=!!TOUR.done,f=v=>typeof v==='function'?v():v;
  g.fillStyle='rgba(7,8,10,.95)';g.fillRect(0,y,W,29);ln(0,y+.5,W,y+.5,COL.o,1);
  fitT(f(st.t),8,y+9.5,COL.w,6.2,W-16);fitT(ok?'NICE!':f(st.a),8,y+19,ok?COL.g:COL.o,7,W-16);
  txt('TOUR '+(TOUR.i+1)+'/'+TST.length,8,y+27,'#5d6169',4.8);txt(st.end?'ANY KEY ENDS THE TOUR':'SHIFT + STOP ENDS THE TOUR',W-8,y+27,'#5d6169',4.8,'right');
  for(let i=0;i<TST.length;i++)circ(CX-14+i*4,y+25.5,1.1,i<=TOUR.i?COL.o:'#3a3d44',true)}
// the key or knob the tour points at: a pulsing outline, and its light blinks red (on the hardware too)
let TOURHL=null;function tourHL(k){const el=k?(k[0]==='e'&&k.length===2?encEl[+k[1]]:actEl[k]):null;if(TOURHL&&TOURHL!==el){TOURHL.classList.remove('tourk');TOURHL=null;leds()}if(el){el.classList.add('tourk');TOURHL=el}}
setInterval(()=>{if(!TOUR.on){if(TOURHL)tourHL(null);return}const st=TST[TOUR.i],k=typeof st.k==='function'?st.k():st.k;tourHL(TOUR.done?null:k);
  if(TOURHL&&k&&actEl[k]===TOURHL){const on=Math.floor(performance.now()/300)%2===0;TOURHL.classList.toggle('lit',on);TOURHL.classList.toggle('alt',on)}},60);

/* ───────────── tips: the first few times you open a screen, one short tip at the bottom of the screen (SYSTEM → DISPLAY → TIPS) ───────────── */
const TIPS={tempo:['HOLD SHIFT AND TURN RED TO SWITCH THE METRONOME ON','T2: FEEL, A HUMAN TOUCH FOR THE DRUMS AND SEQUENCERS'],synth:['PRESS T1 AGAIN FOR THE SAMPLER','HOLD SHIFT ON T1 FOR THE MACRO KNOB','SHIFT + SYNTH: EVERY SOUND AND ITS PRESETS','T4 HAS TWO LFOS: HOLD SHIFT FOR LFO 2','T4 AGAIN: THE LFOS KEEP TIME WITH THE TEMPO','ON T3, T3 AGAIN TURNS THE EFFECT ON OR OFF · SHIFT + T3 PICKS IT'],sfx:['TURN BLUE: ANOTHER EFFECT, AS YOU LISTEN'],
  drum:['1–8 PICK A KIT','SHIFT + DRUM OPENS THE DRUM MACHINE','SHIFT + 4: A SAMPLER FOR THE PAD YOU HIT','HOLD SHIFT ON T1 FOR THE KIT MODEL','HOLD SHIFT AND HOLD PADS: THEY REPEAT ON THE BEAT','ON T3, T3 AGAIN TURNS THE EFFECT ON OR OFF · SHIFT + T3 PICKS IT'],
  tape:['T1–T4 PICK THE TRACK · ● REC RECORDS ON IT','1 SETS THE LOOP IN, 2 THE LOOP OUT, 3 TURNS THE LOOP ON','SHIFT + 3: SONG SECTIONS TO JUMP BETWEEN','CUT SPLITS A TRACK INTO TAKES, LIFT LIFTS ONE, DROP PUTS IT AT THE HEAD','HOLD SHIFT AND TURN BLUE: CASSETTE, REEL OR WIRE','SHIFT + STOP UNDOES'],
  mixer:['1–4 MUTE A TRACK, 5–8 SOLO ONE','HOLD SHIFT FOR PANS AND MORE ON EVERY PAGE','SHIFT + MIXER: SENDS, SIDECHAIN, BOUNCE, EXPORT'],
  dm:['ON T4 (STEPS) THE KEYS TURN STEPS ON AND OFF','HOLD A STEP, THEN T1–T3, TO CHANGE A KNOB JUST FOR IT','T4 AGAIN: DICE A NEW GROOVE, AND FILLS','1–8 PICK THE PATTERN'],
  seq:['T1–T4 PICK THE SEQUENCER','T1 AGAIN: BUS, YOUR NOTES GO FOR A RIDE','T3 AGAIN: FROGS THAT HOP ON YOUR NOTES','PATTERN: HOLD SHIFT FOR VELOCITY, CHANCE AND CONDITIONS'],fx:['T1–T4 PICK AN EFFECT, THE SAME T AGAIN TURNS IT ON','HOLD 1–8 FOR LIVE EFFECTS ON EVERYTHING','SHIFT + FX: CHOOSE THE EFFECT IN EACH SLOT','HOLD SHIFT FOR MORE KNOBS · FX AGAIN: BANK B'],fxm:['TURN GREEN: ANOTHER EFFECT IN THIS SLOT, AS YOU LISTEN'],rpt:['MODE ON: EVERY PAD YOU HOLD REPEATS, NO SHIFT NEEDED'],morph:['STORE TWO SCENES (SHIFT + 5–8), THEN TURN YELLOW','PUSH RED TO GLIDE THERE IN TIME · MOTION RECORDS MORPH'],mot:['ARM, ROLL THE TAPE, TURN A KNOB: IT PLAYS BACK EVERY PASS','T2: BUILD WRITES A RISE OR A DROP FOR YOU'],ue:['T1–T3: SOURCE, SHAPE, FILTER · HOLD SHIFT FOR MORE','T4 PICKS WHICH SETTINGS THE SLOT\'S 4 KNOBS TURN'],
  key:['T2 MAKES CHORD PROGRESSIONS, T3 A BASS THAT FOLLOWS YOU','CHORD: ONE KEY PLAYS A WHOLE CHORD','T4 WRITES A MELODY IN THE KEY INTO THE PATTERN SEQUENCER'],pse:['T2 SLICE · T3 RECORD · T4 FROM TAPE'],menu:['THE RED KNOB MAKES A RANDOM SOUND'],mk:['1–6 SET A MARKER, OR JUMP TO IT ON THE NEXT BAR']},TIP={ctx:'',at:0,txt:''};
let TIPN={};try{TIPN=JSON.parse(localStorage.getItem('web1.tips')||'{}')||{}}catch(_){}
function tipTick(){const c=S.overlay?(TIPS[S.overlay]?S.overlay:''):S.mode;if(c===TIP.ctx)return;TIP.ctx=c;if(!c||!S.sys.tips||TOUR.on||DEMO.busy)return;const L=TIPS[c],n=TIPN[c]|0;if(!L||n>=L.length)return;
  TIP.txt=L[n];TIP.at=performance.now();TIPN[c]=n+1;try{localStorage.setItem('web1.tips',JSON.stringify(TIPN))}catch(_){}}
function drawTip(){const e=performance.now()-TIP.at;if(!TIP.txt||e>5500||!S.sys.tips)return;g.globalAlpha=Math.max(0,Math.min(1,e/250,(5500-e)/500));const ty=FULL?120:90;g.fillStyle='rgba(7,8,10,.92)';g.fillRect(0,ty,W,10);
  txt('TIP',8,ty+7.5,COL.o,5.5);fitT(TIP.txt,24,ty+7.5,COL.w,5.5,W-32);g.globalAlpha=1}
