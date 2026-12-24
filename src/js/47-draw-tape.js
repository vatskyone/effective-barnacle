/* ───────────── tape screen: two views (SYSTEM → DISPLAY → TAPE VIEW) ─────────────
   TAPE FOCUS: big turning reels, the tape running over the head, and each track as one thin coloured line
   TRACK FOCUS: small reels and time on top, a song overview, and four tall lanes with their level and state */
function tapeInfo(){const sr=AC.sampleRate,pos=S.tpos/sr,L=mkSorted(),bs=barS()/sr;let cur=null,nxt=null;for(const[t,i]of L){if(t<=pos+1e-3)cur=i;else if(!nxt)nxt=[t,i]}
  const bt=pos*S.bpm/60,m=Math.floor(pos/60),s=pos-m*60;
  return{sr,pos,cur,nxt,nb:nxt?Math.max(1,Math.ceil((nxt[0]-pos)/bs-1e-6)):0,time:`${m}:${s<10?'0':''}${s.toFixed(2)}`,bar:Math.floor(bt/beats())+1,beat:Math.floor(bt%beats())+1}}
function tapeTags(){const t=[];if(RM.wait)t.push(RM.wait===1?'WAITING FOR SOUND':'REC AT NEXT BAR');if(rSrc())t.push(RSRC[rSrc()]);
  if(S.rm[1]<.99)t.push(S.rm[1]<.01?'REPLACE':'KEEP '+pct(S.rm[1])+'%');if(rStop())t.push('STOP '+rStop()+' BAR');if(idx(S.rm2[2],2))t.push('PUNCH');if(S.rev)t.push('REVERSE');return t}
const tagCol=s=>s.startsWith('DROP')||s.startsWith('WAIT')||s.startsWith('REC AT')||s==='REVERSE'?COL.o:COL.dim;
function fxBox(x,y,w,h,sz){const c=S.rkOn.some(Boolean)||S.rkOn2.some(Boolean)?COL.o:'#4a4d54';g.strokeStyle=c;g.lineWidth=1;g.strokeRect(x+.5,y+.5,w,h);boxTxt('FX',x+.5+w/2,y+.5+h/2,c,`500 ${sz}px ${FONT}`)}
// the record level (yellow knob) and, beside it, the live level going onto the tape (red when it clips)
const recPk={v:0};function recLvl(){recPk.v=Math.max(RM.lvl||0,recPk.v*.9);return clamp(recPk.v)}
// a tape trick or an edit flashes its name
function tapeHint(cx,y){const te=S.tedit&&performance.now()-S.tedit.at<700?S.tedit.op:'';
  if(te==='UNDO'||te==='REDO'){txt(te+' · TRACK '+(UNDO.t+1),cx,y+4,COL.o,6.5,'center');return}
  if(te){txt(te,cx,y+4,COL.o,6.5,'center');return}
  if(S.trick>=0)txt(['BRAKE','STUTTER','REVERSE'][S.trick],cx,y+4,COL.o,6.5,'center')}
const tapeCol=()=>S.rec&&S.playing&&!S.count?COL.red:COL.w;  // while recording, the tape (reels, path, rollers, time) turns red
// the reels turn with the tape: REEL.t is where they should be (the tape's own motion plus every turn of the JOG knob) and the drawn reels catch up with it smoothly;
// 7.8 turns of a radian for each second of tape, the same as playing (.13 a frame); a long jog is cut to two turns' worth, by whole spoke steps so the reels never jump
const REEL={t:0};
function tapeJog(p){const sr=AC.sampleRate,e=TAPE_SECS*sr-1,to=clamp(p,0,e);REEL.t+=(to-clamp(S.tpos,0,e))/sr*7.8;tape.port.postMessage({t:'seek',pos:to})}
function drawTape(){REEL.t+=S.tspd*.13;let d=REEL.t-S.reel;if(Math.abs(d)>12){const j=Math.sign(d)*Math.floor((Math.abs(d)-12)/2.0944)*2.0944;S.reel+=j;d-=j}
  S.reel+=Math.abs(d)>.7?Math.sign(d)*.7:d*.35;if(S.sys.tv)drawTapeTracks();else drawTapeReels()}
function peak(an){an.getFloatTimeDomainData(mBuf);let p=0;for(let i=0;i<mBuf.length;i++){const a=Math.abs(mBuf[i]);if(a>p)p=a}return p}
const mPk=[0,0,0,0,0];
const fxm=f=>16+(W-32)*Math.log(f/20)/Math.log(1000),lin2db=v=>20*Math.log10(Math.max(v,1e-5));
