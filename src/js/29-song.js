/* ───────────── song mode: an arranger (SECTIONS, T2). A song is a list of parts (INTRO 4 bars → VERSE 8 → CHORUS 8…).
   Each part sets the drum machine pattern, a mixer scene and whether the ENDLESS chords play. With SONG ON (T3), PLAY runs the parts
   in order along the tape (part 1 starts at the tape's beginning), REC records it, and the parts are written as the tape's section markers ───────────── */
const SONG={sel:0,cur:-1,end:false,a:0,b:0,c:0,d:0,go:0};
function songP(){if(!S.song||!S.song.p||!S.song.p.length)S.song={on:S.song&&S.song.on||0,p:[{nm:0,bars:4,pat:0,scn:-1,ch:0},{nm:1,bars:8,pat:0,scn:-1,ch:1},{nm:2,bars:8,pat:1,scn:-1,ch:1},{nm:5,bars:4,pat:0,scn:-1,ch:0}]};return S.song}
const songBars=()=>songP().p.reduce((a,x)=>a+x.bars,0),barSec=()=>AC?barS()/AC.sampleRate:4*60/S.bpm;
function songMarkers(){const G=songP();if(!G.on)return;let acc=0;for(let i=0;i<6;i++){const x=G.p[i],t=acc*barSec();S.mk[i]=x&&t<TAPE_SECS?t:null;if(x){S.mkn[i]=x.nm;acc+=x.bars}}}
function songOn(on){const G=songP();G.on=on?1:0;SONG.cur=-1;SONG.end=false;if(on){songMarkers();toast('SONG ON · PLAY RUNS '+G.p.length+' PARTS')}else{songStop(false);toast('SONG OFF')}leds()}
function songStop(end){DM.sq[3]=0;if(seq.type===3)seq.playing=false;SONG.cur=-1;if(end){S.playing=false;S.rec=false;tapeSet();toast('SONG END')}}
function songApply(x,tb,p){if(x.pat>=0){DM.pe=x.pat;DM.pp=x.pat;DM.sq2[0]=(x.pat+.5)/8;DM.sq2[1]=0;DM.sq[3]=1;gridAt(DM,tb,.25);DM.i=0;DM.tot=0;DM.loopN=-1}else DM.sq[3]=0;
  if(x.ch&&seq.ch&&seq.ch.length){seq.on=true;seq.type=3;seq.playing=true;seq.i=0;seq.sub=0;seq.cnt=0;gridAt(seq,tb,4/[4,8,16,32][idx(S.sqp[3][0],4)]);seq.tr=0}else if(seq.type===3)seq.playing=false;
  const at=Math.max(0,(tb-AC.currentTime)*1000);setTimeout(()=>{if(x.scn>=0)sceneRecall(x.scn);SONG.shown=p;toast(MKN[x.nm]+' · '+x.bars+' BAR'+(x.bars>1?'S':''))},at)}
// called at the start of every clock tick, so a part is set up just before the clock schedules its first bar
function songTick(now){const G=S.song;if(!G||!G.on||!S.playing||S.rev||!G.p||!G.p.length)return;if(!((S.tspd>.3&&S.tposAt&&now-S.tposAt<.3)||(S.trick<0&&S.playAt&&now-S.playAt<.5)))return;/* follow the tape once it is moving (or from PLAY, as the beat clock does) */const bpb=beats(),bd=60/S.bpm,bn=beatNow(now),r=bn.r||1,ahead=beatNow(now+.12).b/bpb;
  let acc=0,p=-1,start=0;for(let i=0;i<G.p.length;i++){if(ahead<acc+G.p[i].bars){p=i;start=acc;break}acc+=G.p[i].bars}
  if(p<0){if(!SONG.end){SONG.end=true;const tb=Math.max(now,beatT(acc*bpb,bn,now,bd));setTimeout(()=>songStop(true),Math.max(0,(tb-now)*1000))}return}
  if(p!==SONG.cur){SONG.cur=p;SONG.end=false;songApply(G.p[p],Math.max(now,beatT(start*bpb,bn,now,bd)),p)}}
function songParams(){const G=songP(),L=G.p,n=L.length,sel=()=>Math.min(SONG.sel,n),x=()=>L[sel()],ch=()=>{songMarkers()};
  const none=v=>()=>x()?v():'—';
  if(S.shift)return[{n:'NAME',val:none(()=>MKN[x().nm]),step(k){if(x()){x().nm=clamp(x().nm+k,0,MKN.length-1);ch()}},turn(d){ST(SONG,'a',d,k=>this.step(k))}},
    {n:'CHORDS',val:none(()=>x().ch?'ON':'OFF'),step(k){if(x())x().ch=k>0?1:0},turn(d){if(x()&&Math.abs(d)>.01)x().ch=d>0?1:0}},
    {n:'MOVE',val:none(()=>'PART '+(sel()+1)),step(k){const i=sel(),j=i+k;if(!x()||j<0||j>=n)return;[L[i],L[j]]=[L[j],L[i]];SONG.sel=j;ch()},turn(d){ST(SONG,'c',d,k=>this.step(k))}},
    {n:'DELETE',val:()=>!x()?'—':n<2?'LAST ONE':armed('sgdel')?'PUSH AGAIN':(HW.ok?'PUSH':'PUSH ×2'),push(){if(!x()||n<2)return;twoStep('sgdel',()=>{L.splice(sel(),1);SONG.sel=Math.min(SONG.sel,L.length-1);ch();toast('PART DELETED')})}}];
  return[{n:'PART',val:()=>sel()<n?(sel()+1)+'/'+n:(n<16?'+ ADD':'FULL'),step(k){SONG.sel=clamp(SONG.sel+k,0,Math.min(n,15))},turn(d){ST(SONG,'b',d,k=>this.step(k))},
      push(){if(sel()===n&&n<16){L.push(Object.assign({},L[n-1]));SONG.sel=n;ch();toast('PART ADDED')}}},
    {n:'BARS',val:none(()=>''+x().bars),step(k){if(x()){x().bars=clamp(x().bars+k,1,32);ch()}},turn(d){ST(SONG,'d',d,k=>this.step(k))}},
    {n:'DRUMS',val:none(()=>x().pat<0?'OFF':'PATTERN '+(x().pat+1)),step(k){if(x())x().pat=clamp(x().pat+k,-1,7)},turn(d){ST(SONG,'go',d,k=>this.step(k))}},
    {n:'SCENE',val:none(()=>x().scn<0?'KEEP':'SCENE '+(x().scn+1)),step(k){if(x())x().scn=clamp(x().scn+k,-1,3)},turn(d){ST(SONG,'e',d,k=>this.step(k))}}]}
function drawSong(t){const G=songP(),L=G.p,n=L.length,tot=songBars(),secs=tot*barSec(),mm=s2=>Math.floor(s2/60)+':'+String(Math.floor(s2%60)).padStart(2,'0'),sel=Math.min(SONG.sel,n);
  lab(n+' PARTS · '+tot+' BARS · '+mm(secs)+(secs>TAPE_SECS?' · LONGER THAN THE '+S.tlen+' MIN TAPE':''),8,24,secs>TAPE_SECS?COL.o:COL.dim);lab(G.on?'SONG ON':'T3 ▸ SONG ON',W-8,24,G.on?COL.g:COL.dim,'right');
  const x0=8,ww=W-16,y=31,h=26;let acc=0;
  L.forEach((p2,i)=>{const xa=x0+acc/tot*ww,xb=x0+(acc+p2.bars)/tot*ww,c=TC[p2.nm%4],on=i===sel,play=G.on&&S.playing&&SONG.shown===i;g.fillStyle=c;g.globalAlpha=play?.55:on?.35:.18;g.fillRect(xa+.5,y,xb-xa-1,h);g.globalAlpha=1;
    if(on){g.strokeStyle=COL.w;g.lineWidth=1;g.strokeRect(xa+.5,y-.5,xb-xa-1,h+1)}g.fillStyle=c;g.fillRect(xa+.5,y+h-2,xb-xa-1,2);
    if(xb-xa>22){lab(MKN[p2.nm],xa+3,y+8,on?COL.w:c,'left',4.8);lab(p2.bars+'',xa+3,y+h-5,COL.dim,'left',4.4)}acc+=p2.bars});
  if(G.on&&S.playing&&AC){const b=beatNow().b/beats();if(b<=tot){const xp=x0+b/tot*ww;ln(xp,y-3,xp,y+h+3,COL.red,1.2)}}
  if(sel>=n){txt('+ ADD A PART',CX,80,COL.w,9,'center');lab(HW.ok?'PUSH BLUE TO ADD':'DOUBLE-CLICK BLUE TO ADD (A COPY OF THE LAST PART)',CX,92,COL.dim,'center');return}
  const p2=L[sel];bigN(MKN[p2.nm],8,82,TC[p2.nm%4],17);
  [[p2.bars+' BAR'+(p2.bars>1?'S':''),COL.g],[p2.pat<0?'NO DRUMS':'DRUMS: PATTERN '+(p2.pat+1),COL.w],[p2.scn<0?'MIXER: KEEP':'MIXER: SCENE '+(p2.scn+1),COL.o],[p2.ch?'CHORDS PLAY (ENDLESS)':'NO CHORDS',COL.b]].forEach(([s2,c],k)=>lab(s2,150+(k%2)*92,72+Math.floor(k/2)*10,c,'left',5.2));
  lab('SHIFT ▸ NAME · CHORDS · MOVE · DELETE',150,95,'#4a4d54','left',4.6)}
function mkParams(){const i=MK.sel,none=()=>S.mk[MK.sel]==null;return[{n:'MARKER',val:()=>''+(MK.sel+1),step(k){MK.sel=clamp(MK.sel+k,0,5)},turn(d){ST(MK,'_s',d,k=>MK.sel=clamp(MK.sel+k,0,5))}},
  stepK(S.mkn,i,'NAME',MKN),{n:'MOVE',val:()=>none()?'—':'BAR '+(Math.round(S.mk[MK.sel]/(barS()/AC.sampleRate))+1),step(k){mkMove(k)},turn(d){ST(MK,'_m',d,mkMove)}},
  {n:'CLEAR',val:()=>none()?'—':armed('mkclr')?'PUSH AGAIN':MK.go<.02?(HW.ok?'PUSH':'TURN ▸'):'YES ▸',push(){if(!none())twoStep('mkclr',()=>{S.mk[MK.sel]=null;status('marker '+(MK.sel+1)+' cleared')})},
    turn(d){if(none())return;MK.go=clamp(MK.go+d*1.6);if(MK.go>=1){MK.go=0;S.mk[MK.sel]=null;status('marker '+(MK.sel+1)+' cleared')}}}]}
// the whole tape as a song map: recorded audio faint, each section a coloured block, the loop in green, the head in red
function drawMarkers(t){const sr=AC.sampleRate,pos=S.tpos/sr,x0=14,ww=W-28,X=s=>x0+s/TAPE_SECS*ww,y=34,h=30,L=mkSorted();
  g.fillStyle='#101114';g.fillRect(x0,y,ww,h);
  for(let b=0;b<BINS;b++){let v=0;for(let k=0;k<4;k++)v=Math.max(v,ov[k][b]);if(v>0){g.fillStyle='#2a2d34';const hh=v*h*.8;g.fillRect(X(b/10),y+h/2-hh/2,ww/BINS+.2,hh)}}
  L.forEach(([tm,i],j)=>{const e=j+1<L.length?L[j+1][0]:TAPE_SECS,xa=X(tm),xb=X(e),c=TC[i%4],sel=i===MK.sel;g.fillStyle=c;g.globalAlpha=sel?.3:.14;g.fillRect(xa,y,xb-xa,h);g.globalAlpha=1;ln(xa,y-3,xa,y+h,c,sel?1.6:1);const lb=(i+1)+' '+mkName(i);txt(xb-xa>lb.length*3.1+4?lb:''+(i+1),xa+2,y-4,sel?COL.w:c,5.2)});
  if(S.loop){g.fillStyle=COL.g;g.fillRect(X(S.li/sr),y+h+2,Math.max(1,X(S.lo/sr)-X(S.li/sr)),1.6)}
  ln(X(pos),y-2,X(pos),y+h+2,COL.red,1.2);
  for(let i=0;i<6;i++){const x=x0+i*ww/6+ww/12,on=S.mk[i]!=null,c=TC[i%4],pd=MK.pend&&MK.pend.i===i;circ(x,79,6.5,on?c:'#3a3d44',pd&&Math.sin(t*14)>0);txt(''+(i+1),x,81.5,on?(pd&&Math.sin(t*14)>0?'#07080a':COL.w):'#5d6169',6.5,'center');txt(on?mkName(i):'SET',x,94,on?(i===MK.sel?COL.w:c):'#4a4d54',4.8,'center')}
  txt(S.loop?'1–6: LOOP THAT SECTION (FROM ITS MARKER TO THE NEXT)':'1–6: SET A MARKER AT THE HEAD, OR JUMP TO IT ON THE NEXT BAR',x0,24,COL.dim,5.2);if(MK.pend)txt('→ '+mkName(MK.pend.i),W-14,24,COL.o,6,'right')}

