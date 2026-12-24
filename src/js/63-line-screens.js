/* ── screens drawn for the picture zone with the line pen ── */
// FX RACK: the four slots are lamps on one cable (lit: on), the sound runs along it as a bead; the effect's picture under them.
// The names of the live FX keys come up with Shift, or while one is held
let RKS=1;const rkLive=()=>S.shift||LV.held.length>0;
function drawRack0(t){const b0=S.rkB?4:0,sel=S.rkSel,on=rkO(),i0=b0+sel,p=rkArr(i0),c=TC[sel],E=FXL[rkTy(i0)],X=i=>W/8+i*W/4,sag=x=>ZT+5+3.2*Math.sin(((x/(W/4)+.5)%1)*Math.PI);
  pp(u=>sag(u*W),0,W,LC.dv3,PW.s,200);{const x=(t*70)%(W+40)-20;if(S.lvl>.01)pd(x,sag(x),1.6+S.lvl*2.4,COL.w)}
  for(let i=0;i<4;i++){const x=X(i),q=i===sel,r=q?8.5:6,y=sag(x)+5+r,o=on[i],k=o?.85+.15*Math.sin(t*3+i*2):1;
    pf(x-2.6,sag(x)-.5,5.2,5,o||q?TC[i]:LC.dv3,1);
    if(o){g.globalAlpha=.16*k;pd(x,y+1,r+5,TC[i]);g.globalAlpha=1;pd(x,y+1,r,TC[i])}else{pd(x,y+1,r,LC.bg);pc(x,y+1,r,q?TC[i]:LC.dv3,q?PW.m:PW.s);pl(x-2.2,y+3,x-1,y-1,LC.dv3,PW.h);pl(x-1,y-1,x+1,y+2.4,LC.dv3,PW.h);pl(x+1,y+2.4,x+2.2,y-1,LC.dv3,PW.h)}
    const nm=FXL[rkTy(b0+i)].n,h=q?5.6:4.4,mw=W/4-10,tw=pTW(nm,h,.7);pT(nm,x,ZT+37,tw>mw?h*mw/tw:h,q?COL.w:o?TC[i]:LC.lb,'center',{ls:.7})}
  const top=ZT+42,bot=ZB-(rkLive()?19:4),vy=(top+bot)/2;RKS=Math.min(1.7,(bot-top)/52);
  g.save();g.beginPath();g.rect(0,top,W,bot-top);g.clip();g.globalAlpha=on[sel]?1:.18;E.dr(t,p,c,vy,N.rack&&N.rack.u[i0]);g.restore();g.globalAlpha=1;RKS=1}
{const E=FXL.find(e=>e.n==='DRIVE');E.dr=function(t,p,c,vy){const ty=idx(p[1],3),k=rkPre(p),A=RKS;
  pp(u=>vy-Math.sin(u*6.283*2+t*2)*18*A,24,W-24,'rgba(242,242,236,.22)',PW.s);pp(u=>vy-satF(ty,Math.sin(u*6.283*2+t*2)*.3*k)*Math.min(1,.6+.4/Math.sqrt(k))*20*A,24,W-24,c,PW.m,300)}}
// DRUM: the 24 pads in two rows, a little bigger, with more room between the rows
function drawDrum(){const now=performance.now(),sel=S.pad|0,km=drumP[S.kit].km;
  {const ps=padSmp[S.kit][sel],mt=KMODEL[idx(km[0],KMN)]+(km[1]>.5?' · CHOKE':''),w=pL(mt,W-8,ZT+12,LC.lb,'right');if(ps)pL('SAMPLE',W-8-w-8,ZT+12,COL.o,'right')}
  const s=Math.min(1.3,ZH/86),r0=s>1.1?10:9,yA=ZT+ZH*.34,yB=ZT+ZH*.69;
  for(let k=0;k<24;k++){const c=k%12,r=k<12?1:0,x=22+c*26.4,y=r?yB:yA,f=clamp(1-(now-S.flash[k])/220),col=TC[DG[c]],on=k===sel,ps=padSmp[S.kit][k];
    if(on){g.globalAlpha=.14;pd(x,y,r0+3.5,COL.w);g.globalAlpha=1}g.globalAlpha=ps||f>0?1:.45;if(f>0)pd(x,y,r0+f*3,col);else pc(x,y,r0,col,PW.s);g.globalAlpha=1;
    if(f<=0){if(ps)pf(x-3.2,y-3.2,6.4,6.4,col,1.2);else pd(x,y,2.3,col)}if(on)pc(x,y,r0+3.6,COL.w,PW.s);if(r)pL(DN[c],x,yB+r0+12,c===sel%12?COL.w:LC.lb,'center',4)}}
function drawPadInfo(){const k=S.pad|0,ps=padSmp[S.kit][k];pL(padNm(k)+(ps?' · '+ps.name.slice(0,22):' · BUILT-IN'),8,ZT+12,ps?COL.w:LC.lb)}
// TAPE: the same picture on the screen's whole height, bigger reels
function tapeReel(x,y,R,f,rot,ly){const TW=tapeCol(),rc=TW!==COL.w,ch=REELD[tcTy()];if(ch){ch(x,y,R,f,rot,ly,TW,rc);return}const r0=R*.3,pk=r0+f*R*.6;if(ly!==2){pd(x,y,R,'#0D0C13');pd(x,y,pk,rc?'#1E1012':'#17141F');
  g.globalAlpha=.7;for(let r=r0+2.5;r<pk-1;r+=3)pc(x,y,r,rc?'#3A1A1A':'#25203A',.6);g.globalAlpha=1;pc(x,y,pk,rc?'#5a2622':LC.dv3,PW.h)}if(ly===1)return;   // layer 1: the dark disc and the tape pack; layer 2: the white rim, spokes and hub
  const k0=r0+3.2,k1=R-8;for(let k=0;k<3;k++){const a=-rot+k*2.094,c=Math.cos(a),s=Math.sin(a);pl(x+c*k0,y+s*k0,x+c*k1,y+s*k1,TW,PW.s)}
  pc(x,y,R,TW,PW.m);pc(x,y,R-3.2,LC.dv2,PW.h);pd(x,y,r0,LC.bg);pc(x,y,r0,TW,PW.s);pd(x,y,r0*.35,TW);
  for(let k=0;k<3;k++){const a=-rot+k*2.094+1.047;pd(x+Math.cos(a)*r0*.68,y+Math.sin(a)*r0*.68,1.1,TW)}}
// the tape's state as an icon (play, reverse, pause) and, under it, the loop
const TIC={ff:'M3.5 6.5v11l8.5-5.5zM12.5 6.5v11l8.5-5.5z',rew:'M20.5 6.5v11l-8.5-5.5zM11.5 6.5v11l-8.5-5.5z',play:'M8 5.5v13l10.5-6.5z',rev:'M16 5.5v13L5.5 12z',pause:'M8.5 6v12M15.5 6v12',loop:'M17 3l3 3-3 3M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20M7 21l-3-3 3-3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4'};
function tapeIco(k,cx,cy,s,c){const p=CIP['t'+k]||(CIP['t'+k]=new Path2D(TIC[k]));g.save();g.translate(cx-s/2,cy-s/2);g.scale(s/24,s/24);D_SS.set.call(g,c);
  D_LW.set.call(g,(k==='pause'?3.2:PW.m)*24/s);g.lineCap='round';g.lineJoin='round';g.stroke(p);if(k==='play'||k==='rev'||k==='ff'||k==='rew'){D_FS.set.call(g,c);g.fill(p)}g.restore()}
function drawTapeReels(){const I=tapeInfo(),pos=I.pos,u=pos/TAPE_SECS,sv=SH/130,Y=y=>Math.round(y*sv*10)/10,R=Math.min(50,45*sv),ry=Y(50),dx=80;
  // top left: the track you record on, its number in a square; under it the FX light, the record light and the recording settings that are on
  {const c=TC[S.track];prr(6.5,6.5,24,24,c,PW.m,3);pT(''+(S.track+1),18.5,25.5,14,c,'center')}fxBox(6,37,24,12,8);
  const SEL=S.shift&&S.mode==='tape'&&!S.overlay?tapeSelT():[];
  if(SEL.length)SEL.forEach((t,j)=>{const x=6+j*11,y=Y(78);pf(x,y,9,9,TC[t],1.5);pT(''+(t+1),x+4.5,y+7,5.6,LC.bg,'center')});else tapeTags().filter(s=>s!=='REVERSE').slice(0,3).forEach((s,i)=>pT(s,4,Y(80)+i*7,3.2,tagCol(s),'left',{ls:.4}));
  // the tape path: from each reel's tape pack down to a small guide, a roller (a dot on the left, a slash on the right) and over the top of the head, an open square; the tape a solid grey line
  const TW=tapeCol(),rc=TW!==COL.w,hy=Y(97),hh=11,
    GL=[CX-76,Y(99)],RL=[CX-50,Y(101.5)],RR=[CX+50,Y(101.5)],GR=[CX+76,Y(97.5)],
    tan=(cx,r,[qx,qy],out)=>{const dx2=qx-cx,dy2=qy-ry,d=Math.hypot(dx2,dy2),t=Math.atan2(dy2,dx2),al=Math.acos(Math.min(1,r/d)),A=[t+al,t-al].map(k=>[cx+Math.cos(k)*r,ry+Math.sin(k)*r]);return A.sort((p,q)=>(p[0]-q[0])*out)[0]},   // where the tape leaves a reel's pack, on its outer side
    pkL=R*.3+(1-u)*R*.6,pkR=R*.3+u*R*.6,
    P=[tan(CX-dx,pkL,GL,1),GL,RL,[CX,hy],RR,GR,tan(CX+dx,pkR,GR,-1)];   // over the top of the head, in its middle
  tapeShell(dx,ry,R);tapeReel(CX-dx,ry,R,1-u,S.reel,1);tapeReel(CX+dx,ry,R,u,S.reel,1);
  D_SS.set.call(g,rc?'#5a2622':tcTy()===3?'#8a7438':LC.dv3);D_LW.set.call(g,PW.h);g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();   // as thin as the rings in the reels and the colour of the tape pack's ring: over the dark disc up to the tape pack, under the white rim and spokes
  tapeReel(CX-dx,ry,R,1-u,S.reel,2);tapeReel(CX+dx,ry,R,u,S.reel,2);
  [GL,GR].forEach(([x,y])=>{pd(x,y,3.2,LC.bg);pc(x,y,3.2,TW,PW.s)});
  [RL,RR].forEach(([x,y],k)=>{pd(x,y,5.6,LC.bg);pc(x,y,5.6,TW,PW.s);if(k)pl(x-3,y+3,x+3,y-3,TW,PW.s);else pd(x,y,1.4,TW)});
  pf(CX-7,hy,14,hh,LC.bg);prr(CX-7,hy,14,hh,S.rec&&S.playing?COL.red:TW,PW.s,1.2);
  pT(I.time,CX,Y(26),16,TW,'center');pT(I.bar+' · '+I.beat,CX,Y(39),8.5,LC.lb,'center',{ls:.6});
  if(TK.wind)tapeIco(TK.wind<0?'rew':'ff',CX,Y(51),15,TW);else if(S.rec&&S.playing)pd(CX,Y(51),6,COL.red);else if(RM.wait)pc(CX,Y(51),5.5,Math.sin(performance.now()/90)>0?COL.red:'#5a2622',PW.m);   // recording: a red disc where the play icon is (a red ring blinks while it waits)
  else tapeIco(!S.playing?'pause':S.rev||S.trick===2?'rev':'play',CX,Y(51),15,TW);if(S.loop)tapeIco('loop',CX,Y(64),15,COL.g);tapeHint(CX,Y(74));
  // right: the speed (red knob) and the record level (yellow knob), as tall as the reels; beside the record level, the live level going onto the tape
  const sx=W-9,sp=S.tp[3],fy=ry+R,fh=2*R;pl(sx,fy-fh,sx,fy,LC.dv,PW.m);pl(sx,fy,sx,fy-fh*sp,COL.o,PW.m);pd(sx,fy-fh*sp,2.8,COL.o);
  {const rx=W-21,rl=S.tp[2],m=recLvl();pl(rx,fy-fh,rx,fy,LC.dv,PW.m);pl(rx,fy,rx,fy-fh*rl,COL.y,PW.m);pd(rx,fy-fh*rl,2.8,COL.y);if(m>.003)pl(rx-5,fy,rx-5,fy-fh*m,m>.98?COL.red:LC.lb,PW.t)}
  const pps=W/10,ty=Y(112),gp=4*sv,bb=barS()/I.sr/beats(),nb=beats(),k0=Math.max(0,Math.ceil((pos-CX/pps)/bb)),k1=Math.floor((pos+CX/pps)/bb);
  for(let k=k0;k<=k1;k++){if(k%nb)continue;pf(CX+(k*bb-pos)*pps-.4,ty-2,.8,4*gp+2,k/nb%4===0?LC.dv3:LC.dv2)}
  for(let i=0;i<4;i++){const y=ty+i*gp,sel=i===S.track,b0=Math.max(0,Math.floor((pos-5)*10)),b1=Math.min(BINS-1,Math.ceil((pos+5)*10));
    pf(0,y-.35,W,.7,LC.dv2);const lit=SEL.includes(i);if(lit){const a=CX+(S.li/I.sr-pos)*pps,b=CX+(S.lo/I.sr-pos)*pps;g.globalAlpha=.3;pf(a,y-gp/2,b-a,gp,TC[i]);g.globalAlpha=1}
    // only the track you record on in its colour, the others grey; holding Shift, only the looped part of the tracks it picks is coloured
    const oa=trackOn(i)?1:.25,L0=S.li/I.sr*10,L1=S.lo/I.sr*10;
    for(let b=b0;b<=b1;b++){const v=ov[i][b];if(!(v>0))continue;const hl=SEL.length?lit&&b>=L0&&b<L1:sel;g.globalAlpha=(SEL.length&&!hl?.3:1)*oa;D_FS.set.call(g,hl?TC[i]:COL.dim);g.fillRect(CX+(b/10-pos)*pps,y-(hl?1.6:1.1),pps/10+.2,hl?3.2:2.2)}g.globalAlpha=1;
    S.cuts[i].forEach(c=>{const x=CX+(c-pos)*pps;if(x>-2&&x<W+2){pf(x-1.4,y-gp/2+.3,2.8,gp-.6,LC.bg);pf(x-.45,y-gp/2+.3,.9,gp-.6,COL.w)}})}   // the cuts: a white mark in a small gap
  const xe0=CX-pos*pps,xe1=CX+(TAPE_SECS-pos)*pps,yb=ty+4*gp;g.globalAlpha=.7;if(xe0>0)pf(0,ty-2,xe0,yb-ty+2,LC.bg);if(xe1<W)pf(xe1,ty-2,W-xe1,yb-ty+2,LC.bg);g.globalAlpha=1;
  if(S.lo>S.li){const a=CX+(S.li/I.sr-pos)*pps,b=CX+(S.lo/I.sr-pos)*pps;g.globalAlpha=S.loop?1:.4;pf(a,ty-4,b-a,1.2,COL.g);pd(a,ty-3.4,1.9,COL.g);pd(b,ty-3.4,1.9,COL.g);g.globalAlpha=1}   // the loop: a line with a dot at its IN and OUT; with the loop off they stay, dim
  S.mk.forEach((m,i)=>{if(m==null)return;const x=CX+(m-pos)*pps;if(x<-2||x>W+2)return;D_FS.set.call(g,TC[i%4]);g.beginPath();g.moveTo(x,ty-2);g.lineTo(x+3.4,ty-5);g.lineTo(x,ty-8);g.fill()});
  pf(CX-.6,Y(97)+11,1.2,SH-Y(97)-11,S.rec&&S.playing?COL.red:COL.w)}   // the head line: white, red only while recording
// TRACK FOCUS (the other tape view): the same icons as the reels view and few words; the track you record on in its colour, the others grey
function drawTapeTracks(){const I=tapeInfo(),pos=I.pos,TW=tapeCol(),sel=S.track,SEL=S.shift&&S.mode==='tape'&&!S.overlay?tapeSelT():[];
  // top: the track you record on in its square, beside it the tape's state and the loop as icons; in the middle the time and bar; on the right the record level, the speed and FX
  {const c=TC[sel];prr(6.5,5.5,20,20,c,PW.m,3);pT(''+(sel+1),16.5,21.5,12,c,'center')}
  pT(I.time,CX,17,12,TW,'center');pT(I.bar+' · '+I.beat,CX,27,6,LC.lb,'center',{ls:.6});
  const ix=42,iy=14;
  if(TK.wind)tapeIco(TK.wind<0?'rew':'ff',ix,iy,13,TW);else if(S.rec&&S.playing)pd(ix,iy,5.2,COL.red);else if(RM.wait)pc(ix,iy,4.8,Math.sin(performance.now()/90)>0?COL.red:'#5a2622',PW.m);
  else tapeIco(!S.playing?'pause':S.rev||S.trick===2?'rev':'play',ix,iy,13,TW);
  tapeIco('loop',ix+20,iy,13,S.loop?COL.g:LC.dv3);tapeHint(ix+10,iy+9);
  {const x1=W-30,x0=x1-54,rl=S.tp[2],sp=S.tp[3],m=recLvl();
   pl(x0,10,x1,10,LC.dv,PW.m);pl(x0,10,x0+(x1-x0)*rl,10,COL.y,PW.m);pd(x0+(x1-x0)*rl,10,2.4,COL.y);if(m>.003)pl(x0,14,x0+(x1-x0)*m,14,m>.98?COL.red:LC.lb,PW.t);
   pl(x0,20,x1,20,LC.dv,PW.m);pl(x0,20,x0+(x1-x0)*sp,20,COL.o,PW.m);pd(x0+(x1-x0)*sp,20,2.4,COL.o)}
  fxBox(W-23,6,17,9,6.5);
  // the whole song: the sections in their colours, where there is audio, the loop and the head
  {const x0=6,w=W-12,y=33,X=s=>x0+s/TAPE_SECS*w,L=mkSorted();pf(x0,y,w,3,LC.dv2);
   L.forEach(([t,i],j)=>{const e=j+1<L.length?L[j+1][0]:TAPE_SECS;pf(X(t)+.6,y,Math.max(.5,X(e)-X(t)-1.2),3,TC[i%4])});
   D_FS.set.call(g,LC.lb);for(let b=0;b<BINS;b+=3){let v=0;for(let k=0;k<4;k++)v=Math.max(v,ov[k][b]);if(v>0)g.fillRect(X(b/10),y+4.2,w/BINS*3,.8)}
   if(S.lo>S.li){g.globalAlpha=S.loop?1:.4;pf(X(S.li/I.sr),y-2.2,Math.max(1,X(S.lo/I.sr)-X(S.li/I.sr)),1,COL.g);g.globalAlpha=1}
   pf(X(pos)-.6,y-2.5,1.2,8,COL.red)}
  // four lanes: the number (red dot: recording on it) and its level; the audio around the head, bars, cuts, loop and markers
  const y0=42,gap=2,lh=(SH-y0-3*gap)/4,lx=34,lw=W-lx-4,xc=lx+lw/2,pps=lw/10,bb=barS()/I.sr/beats(),nb=beats(),k0=Math.max(0,Math.ceil((pos-lw/2/pps)/bb)),k1=Math.floor((pos+lw/2/pps)/bb);
  for(let i=0;i<4;i++){const y=y0+i*(lh+gap),s=i===sel,on=trackOn(i),lit=SEL.includes(i),c=(SEL.length?lit:s)?TC[i]:COL.dim;   // only the track you record on in its colour, the others grey; holding Shift, the tracks it picks (coloured only inside the loop)
    pf(4,y,lx-6,lh,s?'#16141f':'#0c0b11');pf(lx,y,lw,lh,s?'#16141f':'#0c0b11');if(s)pf(4,y,1.5,lh,c);
    pT(''+(i+1),12,y+lh/2+4,9,on?c:LC.dv3,'center');if(s&&S.rec&&S.playing)pd(25,y+5,2,COL.red);else if(S.solo[i])pd(25,y+5,2,COL.g);
    pl(19,y+lh-4.5,lx-6,y+lh-4.5,LC.dv2,PW.s);pl(19,y+lh-4.5,19+(lx-25)*S.lv[i],y+lh-4.5,on?c:LC.dv3,PW.s);
    for(let k=k0;k<=k1;k++){const bar=k%nb===0;if(!bar&&bb*pps<5)continue;pf(xc+(k*bb-pos)*pps-.3,y,.6,lh,bar?(k/nb%4===0?LC.dv3:LC.dv2):'#17151f')}
    const b0=Math.max(0,Math.floor((pos-5)*10)),b1=Math.min(BINS-1,Math.ceil((pos+5)*10));const oa=on?1:.22,L0=S.li/I.sr*10,L1=S.lo/I.sr*10;
    for(let b=b0;b<=b1;b++){const v=ov[i][b];if(v>0){const hl=SEL.length?lit&&b>=L0&&b<L1:s,h=Math.max(.8,v*(lh-2));g.globalAlpha=(SEL.length&&!hl?.4:1)*oa;D_FS.set.call(g,hl?TC[i]:COL.dim);g.fillRect(xc+(b/10-pos)*pps,y+lh/2-h/2,pps/10-.3,h)}}g.globalAlpha=1;
    S.cuts[i].forEach(q=>{const x=xc+(q-pos)*pps;if(x>lx&&x<lx+lw){pf(x-1.2,y,2.4,lh,LC.bg);pf(x-.4,y+1,.8,lh-2,COL.w)}})}
  const yb=y0+4*(lh+gap)-gap,xe0=xc-pos*pps,xe1=xc+(TAPE_SECS-pos)*pps;g.globalAlpha=.72;if(xe0>lx)pf(lx,y0,xe0-lx,yb-y0,LC.bg);if(xe1<lx+lw)pf(xe1,y0,lx+lw-xe1,yb-y0,LC.bg);g.globalAlpha=1;
  if(S.lo>S.li){const a=Math.max(lx,xc+(S.li/I.sr-pos)*pps),b=Math.min(lx+lw,xc+(S.lo/I.sr-pos)*pps);if(b>a){g.globalAlpha=S.loop?1:.4;prr(a,y0-.5,b-a,yb-y0+1,COL.g,PW.h,0);g.globalAlpha=1;
    SEL.forEach(t=>{const y=y0+t*(lh+gap);prr(a+.7,y+.7,b-a-1.4,lh-1.4,TC[t],PW.m,0)})}}
  S.mk.forEach((m,i)=>{if(m==null)return;const x=xc+(m-pos)*pps;if(x<lx||x>lx+lw)return;g.globalAlpha=.45;pf(x-.3,y0,.7,yb-y0,TC[i%4]);g.globalAlpha=1;D_FS.set.call(g,TC[i%4]);g.beginPath();g.moveTo(x,y0);g.lineTo(x+3.5,y0+2.5);g.lineTo(x,y0+5);g.fill()});
  pf(xc-.6,y0-2,1.2,yb-y0+4,COL.red)}
// SYNTHS & PRESETS: the same three columns, taller rows and bigger letters
{const menu0=drawMenu;drawMenu=function(t){if(MENU.pg===1)return menu0(t);const sl=S.slot,pr=presetsSl(sl),k=S.pre[sl];
  if(idx(MENU.e,16)!==sl)MENU.e=(sl+.5)/16;if(idx(MENU.p,pr.length)!==k)MENU.p=(k+.5)/pr.length;
  const top=ZT+8,rh=Math.min(17,(ZH-24)/6),fs=Math.min(6.2,rh*.42);
  pp(u=>top+9-Math.sin(u*6.283*2+t*2)*4.5*(.4+S.lvl),16,64,COL.b,PW.m);pT(slotNm(sl),40,ZC+14,28,COL.w,'center');
  const list=(x0,w,items,sel,c)=>{const n=items.length,st=clamp(sel-2,0,Math.max(0,n-6));for(let r=0;r<6&&st+r<n;r++){const i=st+r,y=top+r*rh,by=y+rh/2-1+fs/2;
      if(i===sel){pf(x0,y,w,rh-2,c);pT(items[i],x0+5,by,fs,LC.bg,'left',{ls:.4})}else pT(items[i],x0+5,by,fs,c,'left',{ls:.4})}
    if(n>6){const H6=rh*6-2,hh=H6*6/n;pl(x0+w+5,top,x0+w+5,top+H6,LC.dv2,PW.s);pl(x0+w+5,top+H6*st/n,x0+w+5,top+H6*st/n+hh,c,PW.s)}};
  const yl=top+rh*6+7;
  if(performance.now()-MENU.et<2500){list(76,112,ENG.map((E,i)=>String(i+1).padStart(2,'0')+'  '+E.name),slE(sl),COL.w);pL('ENGINE LIBRARY',80,yl,LC.lb,'left',3.6)}
  else{list(76,112,synthP.map((P,i)=>slotNm(i)+'  '+(slotSmp[i]?'SAMPLE':ENG[P.e].name)),sl,COL.b);pL('YELLOW ▸ ALL '+NENG+' ENGINES',80,yl,LC.lb,'left',3.6)}
  list(206,108,pr.map(x=>(x[4]?'• ':'')+x[0]),k,COL.g);pL('T2 ▸ BY TYPE',W-8,yl,LC.lb,'right',3.6)}}
// HELP: the whole screen, the knob row too: what the keys do here (left) and with Shift (right), up to nine of each, the names fitted to their column
function drawHelp(){const K=keyMap().slice(0,9),Sh=shiftMap().slice(0,9),y0=32,dy=(SH-y0-9)/8,h=6.4;D_FS.set.call(g,LC.bg);g.fillRect(0,0,W,SH);
  pl(CX,8,CX,SH-8,LC.dv2,PW.h);pL('KEYS',8,15,COL.w,'left',5);pL('SHIFT +',CX+8,15,COL.o,'left',5);pL('SHIFT + HELP: ALL THE CONTROLS',W-8,15,LC.lb,'right',3.8);
  const fit=(s,x,y,c,mw)=>{const w=pTW(s,h,.2);pT(s,x,y,w>mw?h*mw/w:h,c,'left',{ls:.2})};
  const row=(L,x0,kc)=>L.forEach(([k,a],j)=>{const y=y0+j*dy;fit(k,x0,y,kc,48);fit(a,x0+54,y,j%2?'#C4C1D6':COL.w,(x0<CX?CX:W)-x0-60)});row(K,8,COL.b);row(Sh,CX+8,COL.o)}
// PROJECTS: two lists over the whole picture, the projects (blue, ▸ marks the one open now) and what to do with the one you pick (green);
// before an action runs, a box asks to confirm and fills as you turn (messages come as cards)
function drawProj(t){const M=pjm(),L=M.list,sel=clamp(PJ.sel,0,L.length-1),p=L[sel],top=ZT+4,rh=(ZH-7)/6,fs=9;
  const list=(x0,w,rows,s3,c)=>{const n=rows.length,st=clamp(s3-2,0,Math.max(0,n-6));for(let r=0;r<6&&st+r<n;r++){const i=st+r,y=top+r*rh,s=rows[i],tw=pTW(s,fs,.4),h=tw>w-12?fs*(w-12)/tw:fs,by=y+rh/2-1+h/2;
      if(i===s3){pf(x0,y,w,rh-2,c,1.5);pT(s,x0+6,by,h,LC.bg,'left',{ls:.4})}else pT(s,x0+6,by,h,c,'left',{ls:.4})}
    if(n>6){const H6=rh*6-2,hh=H6*6/n;pl(x0+w+5,top,x0+w+5,top+H6,LC.dv2,PW.s);pl(x0+w+5,top+H6*st/n,x0+w+5,top+H6*st/n+hh,c,PW.s)}};
  list(8,182,L.map(q=>(q.id===M.cur?'▸ ':'')+q.name),sel,COL.b);list(206,W-220,PJA,PJ.act,COL.g);
  if(PJ.arm>.02&&p){const what=PJA[PJ.act]+(['OPEN','DUPLICATE','RENAME','DELETE','SAVE FILE'].includes(PJA[PJ.act])?' "'+p.name+'"':'')+'?',y=ZB-42;
    g.globalAlpha=.95;pf(8,y,W-16,36,LC.bg,2);g.globalAlpha=1;prr(8.5,y+.5,W-17,35,LC.dv3,PW.h,2);pT(what,18,y+15,6.5,PJA[PJ.act]==='DELETE'?COL.red:COL.w,'left',{ls:.4});
    prr(18.5,y+22.5,W-37,7,COL.w,PW.h,2);pf(20,y+24,Math.max(1,(W-40)*PJ.arm),4,COL.w,1)}}
// TEMPO: the metronome on the left, its arm and weight drawn from one angle (at the ends of the swing on each beat); the beat dots in a column;
// the tempo as one big number, nearly the picture's full height (no words: the knob row names it)
function drawTempo(t){const bb=AC?beatNow().b:0,ph=((bb%2)+2)%2,a=Math.cos(ph*Math.PI)*.45,cx=54,yb=ZB-8,yt=ZT+8,py=yb-8,L=py-yt-6;
  D_SS.set.call(g,COL.w);D_LW.set.call(g,PW.m);g.lineJoin='round';g.beginPath();g.moveTo(cx-30,yb);g.lineTo(cx-9,yt);g.lineTo(cx+9,yt);g.lineTo(cx+30,yb);g.closePath();g.stroke();
  const sa=Math.sin(a),ca=Math.cos(a);pl(cx,py,cx+sa*L,py-ca*L,COL.o,2.2);pd(cx+sa*L*.62,py-ca*L*.62,5,COL.o);pd(cx,py,2.2,COL.o);
  const n=beats(),cb=((Math.floor(bb)%n)+n)%n,dy=Math.min(14,(ZH-24)/n),y0=ZC-dy*(n-1)/2;
  for(let i=0;i<n;i++){const y=y0+i*dy;if((S.metro||S.count)&&cb===i)pd(112,y,3.6,COL.g);else pc(112,y,3.4,COL.g,PW.s)}
  const s=''+S.bpm,x0=128,x1=W-12,mh=ZH-30,w=pTW(s,mh),h=w>x1-x0?mh*(x1-x0)/w:mh;pT(s,x1,ZC+h/2,h,COL.b,'right',{lw:2.6})}
// MACRO (Shift + knobs on T1): the dial and its name on the left; on the right the engine's four knobs, each as a bar: where you set it (dim line),
// where the macro takes it (white line) and the span between them in the knob's colour
function drawMacro(t,P){const M=P.mac||MACD,E=ENG[P.e],W4=MACW[P.e]||[0,0,0,0],dm=M[0]*(2*M[1]-1),cx=54,cy=ZT+ZH/2-8,r=29;
  for(let k=0;k<=20;k++){const a=Math.PI*(.75+k*.075),r2=r+(k%5?7:11);pl(cx+Math.cos(a)*(r+4),cy+Math.sin(a)*(r+4),cx+Math.cos(a)*r2,cy+Math.sin(a)*r2,k/20<=M[0]+1e-6?COL.b:LC.dv3,PW.s)}
  pc(cx,cy,r,COL.w,PW.m);const a=Math.PI*(.75+M[0]*1.5);pl(cx,cy,cx+Math.cos(a)*(r-6),cy+Math.sin(a)*(r-6),COL.o,2.4);pT('MACRO',cx,cy+r+24,9,COL.b,'center',{ls:.8});
  pl(112,ZT+10,112,ZB-10,LC.dv2,PW.h);const rh=(ZH-30)/3,x0=178,ww=W-12-x0,bh=10;
  for(let i=0;i<4;i++){const y=ZT+15+i*rh,b=P.eng[i],v=clamp(b+dm*W4[i]);pT(E.pn[i],122,y+3.5,7,COL.w,'left',{ls:.5});
    pf(x0,y-bh/2,ww,bh,'#16181c',2);g.globalAlpha=.85;pf(x0+Math.min(b,v)*ww,y-bh/2,Math.max(.01,Math.abs(v-b)*ww),bh,TC[i]);g.globalAlpha=1;
    pl(x0+b*ww,y-bh/2-2,x0+b*ww,y+bh/2+2,LC.lb,PW.t);pl(x0+v*ww,y-bh/2-3,x0+v*ww,y+bh/2+3,COL.w,PW.m)}}
// ENVELOPE: the release ends on the ground line's right end like the attack starts on its left end;
// blue moves the first dot, green the second, yellow the sustain line, red the third dot. Each segment's area is lightly filled in its colour
function drawEnv(p){const [a,d,s2,r]=p,x0=30,x1=W-30,w=x1-x0,y0=ZB-16,y1=ZT+20,xa=x0+a*w*.25,xd=xa+d*w*.25,xs=Math.max(xd,x1-r*w*.3),ys=y0-(y0-y1)*s2;
  const dk=(x,y)=>[xa+(xd-xa)*.3,ys],rk=[xs+(x1-xs)*.3,y0];
  const fill=(c,f)=>{g.globalAlpha=.17;D_FS.set.call(g,c);g.beginPath();f();g.closePath();g.fill();g.globalAlpha=1};
  fill(COL.b,()=>{g.moveTo(x0,y0);g.lineTo(xa,y1);g.lineTo(xa,y0)});
  fill(COL.g,()=>{g.moveTo(xa,y0);g.lineTo(xa,y1);g.quadraticCurveTo(...dk(),xd,ys);g.lineTo(xd,y0)});
  fill(COL.y,()=>{g.moveTo(xd,y0);g.lineTo(xd,ys);g.lineTo(xs,ys);g.lineTo(xs,y0)});
  fill(COL.o,()=>{g.moveTo(xs,y0);g.lineTo(xs,ys);g.quadraticCurveTo(...rk,x1,y0)});
  [[xa,y1,COL.b],[xd,ys,COL.g],[xs,ys,COL.o]].forEach(([x,y,c])=>{g.globalAlpha=.6;pl(x,y,x,y0,c,PW.h);g.globalAlpha=1});
  pl(x0,y0,x1,y0,LC.dv3,PW.h);
  const seg=(c,f)=>{D_SS.set.call(g,c);D_LW.set.call(g,PW.m);g.beginPath();f();g.stroke()};
  seg(COL.b,()=>{g.moveTo(x0,y0);g.lineTo(xa,y1)});seg(COL.g,()=>{g.moveTo(xa,y1);g.quadraticCurveTo(...dk(),xd,ys)});
  seg(COL.y,()=>{g.moveTo(xd,ys);g.lineTo(xs,ys)});seg(COL.o,()=>{g.moveTo(xs,ys);g.quadraticCurveTo(...rk,x1,y0)});
  pd(xa,y1,3.2,COL.b);pd(xd,ys,3.2,COL.g);pd(xs,ys,3.2,COL.o)}

/* ── erase, mixer B sends and bounce, the chain's step count, the live FX strip ── */
// ERASE TAPE: the warning, the question and the four track keys on the whole screen; the triangle is equilateral and each number sits in the middle of its square
function drawErase(t){const now=performance.now(),run=ER.t0&&!ER.done,fin=ER.done&&now-ER.done<900,R=COL.red,top=Math.round(SH/2-50),tx=44,th=38,hw=th/Math.sqrt(3);
  D_SS.set.call(g,R);D_LW.set.call(g,PW.m);g.lineJoin='round';g.beginPath();g.moveTo(tx,top);g.lineTo(tx+hw,top+th);g.lineTo(tx-hw,top+th);g.closePath();g.stroke();
  pl(tx,top+13,tx,top+25,R,PW.m);pd(tx,top+31,1.35,R);
  pT(fin?'TAPE ERASED':run?'ERASING...':'ERASE TAPE?',84,top+th,22,R,'left');
  const y=top+52,sq=30,gp=7;
  if(!run&&!fin){for(let i=0;i<4;i++){const x=84+i*(sq+gp),on=ER.k[i];if(on)pf(x,y,sq,sq,TC[i],1.5);else prr(x+.75,y+.75,sq-1.5,sq-1.5,LC.dv3,PW.s,1.5);pT(''+(i+1),x+sq/2,y+sq/2+7,14,on?LC.bg:LC.lb,'center')}
    const lx=84+4*(sq+gp)+4;pT('HOLD T1 T2 T3 T4 TOGETHER',lx,y+9.5,4.4,COL.w,'left',{ls:.3});pT('TO ERASE ALL FOUR TRACKS',lx,y+18,4.4,COL.w,'left',{ls:.3});pT('THERE IS NO UNDO',lx,y+26.5,4.4,R,'left',{ls:.3});
    pT('SHIFT + TAPE OR ANY MODE KEY CANCELS',84,top+100,4.4,LC.lb,'left',{ls:.4})}
  else{const u=fin?1:clamp((now-ER.t0)/1800),x0=24,x1=W-24;prr(x0+.5,y+.5,x1-x0-1,sq-1,LC.dv3,PW.h,1.5);g.save();g.beginPath();g.rect(x0+1.5,y+1.5,(x1-x0-3)*u,sq-3);g.clip();
    for(let x=x0-24;x<x1;x+=6)pl(x,y+sq,x+18,y,R,PW.s);g.restore();pl(x0+(x1-x0)*u,y-5,x0+(x1-x0)*u,y+sq+5,COL.w,PW.s);
    pT(fin?'ALL FOUR TRACKS ARE EMPTY':Math.round(u*100)+'%',CX,top+100,6,fin?COL.g:COL.w,'center',{ls:.4})}}
// MIXER B: the sends (wider bars) and the bounce (square keys with their numbers in the middle), laid out for the picture zone
{const mixB0=drawMixerB;drawMixerB=function(t){const pg=S.page,sh=S.shift;if(pg!==0&&pg!==2)return mixB0(t);for(let i=0;i<4;i++){const pk=peak(N.trAn[i]);mPk[i]=Math.max(pk,mPk[i]*.9)}
  if(pg===0){const y0=ZB-16,yT=ZT+20,h=y0-yT,bw=13;
    for(let i=0;i<4;i++){const x=W/8+i*W/4,c=TC[i];pL('TRK '+(i+1),x,ZT+11,trackOn(i)?c:LC.dv3,'center',4.4);
      [[S.srv[i],'REV',-bw-3,!sh],[S.sdl[i],'DLY',3,sh]].forEach(([v,nm,dx,act])=>{prr(x+dx+.75,yT+.75,bw-1.5,h-1.5,act?c:LC.dv3,PW.s,2);
        if(v*h>4){g.globalAlpha=act?.9:.4;pf(x+dx+3,y0-v*h+3,bw-6,v*h-6,c,1.2);g.globalAlpha=1}pL(nm,x+dx+bw/2,y0+9,act?c:LC.lb,'center',4)});
      const m=clamp(mPk[i]);if(m*h>1){g.globalAlpha=.5;pf(x-bw-10,y0-m*h,3,m*h,c,1.5);g.globalAlpha=1}}
    return}
  const sq=36,gp=10,y=Math.round(ZC-sq/2-8),cy=y+sq/2;pL('KEYS 1–4 PICK THE TRACKS',14,y-11,LC.lb,'left',4.2);
  for(let i=0;i<4;i++){const x=14+i*(sq+gp),on=BN.f[i];if(on)pf(x,y,sq,sq,TC[i],2.5);else prr(x+.75,y+.75,sq-1.5,sq-1.5,LC.dv3,PW.s,2.5);pT(''+(i+1),x+sq/2,cy+8,16,on?LC.bg:LC.lb,'center')}
  const ax=14+4*(sq+gp),tx=ax+48;pl(ax,cy,tx-8,cy,COL.o,PW.s);D_FS.set.call(g,COL.o);g.beginPath();g.moveTo(tx-9,cy-4.5);g.lineTo(tx-2,cy);g.lineTo(tx-9,cy+4.5);g.closePath();g.fill();
  prr(tx+.75,y+.75,sq-1.5,sq-1.5,COL.o,PW.m,2.5);pT(''+(BN.to+1),tx+sq/2,cy+8,16,COL.o,'center');pL('TRACK',tx+sq/2,y+sq+10,COL.o,'center',4.2);
  pT('LEVEL '+pct(BN.lv)+'% · SHIFT + STOP UNDOES IT',14,y+sq+22,4.4,LC.lb,'left',{ls:.4});
  if(BN.arm>.02){const ay=y+sq+31;prr(14.5,ay+.5,W-29,7,COL.y,PW.h,2.5);pf(16,ay+2,Math.max(2,(W-32)*BN.arm),4,COL.w,1.5)}}}
// SEQ ENDLESS (T4): the number of steps, very big in the middle; while it plays, the step that sounds, counting up (the knob row shows rate, gate, octave and hold)
function drawChain(){const L=seq.ch.length,pl=seq.playing&&seq.cur>=0&&L,n=pl?seq.cur%L+1:L,s=''+n,h=80;   // stopped: how many steps; playing: the step that sounds, counting up, in red
  pT(s,CX,ZC+h/2,h,pl?COL.red:COL.w,'center',{ls:1})}
// LIVE FX: the strip of the eight keys along the bottom, with Shift or while one is held; the one held shows in the card
function drawLive(t){if(!rkLive())return;const H2=LV.held,x0=20,w=37,y=ZB-15;for(let i=0;i<8;i++){const on=H2.includes(i),x=x0+i*w;if(on)pf(x,y,w-2,11,COL.o);pT((i+1)+' '+LVS[i],x+(w-2)/2,y+7.8,4,on?LC.bg:LC.lb,'center',{ls:.3})}}

requestAnimationFrame(draw);
{const b=()=>{requestAnimationFrame(b);blit()};requestAnimationFrame(b)}
hwInit();
// offline: a service worker keeps a copy of KESSA-ONE so it opens without internet (web and OS-1)
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
// on the device (hw.html adds ?hw), sound starts by itself and the last project opens straight away
if(new URLSearchParams(location.search).has('hw'))setTimeout(()=>initAudio(),200);
{const gc=$('#glow'),gx=gc.getContext('2d');gc.width=W;gc.height=H;const gl=()=>{requestAnimationFrame(gl);if(document.documentElement.classList.contains('oled')){gx.clearRect(0,0,W,H);gx.drawImage(cv,0,0,W,H)}};requestAnimationFrame(gl)}
setInterval(()=>{if(S.count&&actEl.rec)actEl.rec.classList.toggle('lit',Math.floor(performance.now()/180)%2===0);
  if(AC&&actEl.tempo&&S.overlay!=='tempo'&&S.overlay!=='key')actEl.tempo.classList.toggle('lit',!!S.metro&&((beatNow().b%1)+1)%1<.18)},40);  // the TEMPO key blinks on each beat while the metronome is on
const vuEl=[...document.querySelectorAll('.vu')].reverse();let vuLv=0;
setInterval(()=>{if(!AC)return;vuLv=Math.max(peak(N.outAn),vuLv*.82);const n=vuLv<.01?0:Math.min(5,1+Math.floor((20*Math.log10(vuLv)+42)/8));vuEl.forEach((e,i)=>e.classList.toggle('on',i<n))},50);

