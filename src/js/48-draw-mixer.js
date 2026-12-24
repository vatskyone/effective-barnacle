/* ── mixer screens: LEVEL & PAN, COMPRESSOR, EQ, OUTPUT ── */
let eqF=null,eqM=null,eqP=null;
const MIXD=[
// LEVEL & PAN: the four channel strips
()=>{for(let i=0;i<4;i++){const pk=peak(N.trAn[i]);mPk[i]=Math.max(pk,mPk[i]*.9)}
  const sh=S.shift,yT=ZT+12,y0=ZB-26,h=y0-(ZT+24);
  for(let i=0;i<4;i++){const x=W/8+i*W/4,c=TC[i],y=y0-S.lv[i]*h,m=clamp(mPk[i]),on=trackOn(i);
    if(S.mute[i]){prr(x-28,yT-8,11,10,COL.o,PW.h,1.5);pT('M',x-22.5,yT-.8,4.4,COL.o,'center')}if(S.solo[i]){pf(x-28,yT-8,11,10,COL.g,1.5);pT('S',x-22.5,yT-.8,4.4,LC.bg,'center')}
    g.globalAlpha=(sh?.35:1)*(on?1:.3);pl(x-12,y0-h,x-12,y0,LC.dv,2.4);for(let k=0;k<=4;k++)pl(x-18.5,y0-h*k/4,x-15.5,y0-h*k/4,LC.dv3,PW.h);pf(x-20,y-2.5,16,5,c,1.5);pf(x-16,y-.4,8,.8,LC.bg);g.globalAlpha=1;
    prr(x+1,y0-h,18,h,LC.dv3,PW.h,2.5);if(m>.005){g.globalAlpha=.8;pf(x+2.8,y0-m*h+1.2,14.4,m*h-3,m>.95?COL.red:c,1.5);g.globalAlpha=1}
    const pw=30,px=x+(S.pn[i]-.5)*2*pw,py=ZB-11;g.globalAlpha=(sh?1:.55)*(on?1:.3);pl(x-pw,py,x+pw,py,LC.dv3,PW.s);pl(x,py-3.5,x,py+3.5,LC.lb,PW.h);
    pL('L',x-pw-5,py+1.6,LC.dv3,'center',3.6);pL('R',x+pw+5,py+1.6,LC.dv3,'center',3.6);pd(px,py,sh?3.8:3,c);g.globalAlpha=1}},
// COMPRESSOR: a weight sinks into three cushions, LOW, MID and HIGH. The more a band is pressed the bigger its weight and the deeper it sits;
// the cushion fills with the band's level and gives way as it compresses. MAKEUP lifts the floor; the posts between them are the crossovers (Shift)
()=>{const sh=S.shift,mb=N.mb,xl=mbX(0,S.mb2[0]),xh=Math.max(xl*2,mbX(1,S.mb2[1])),ed=[20,xl,xh,20000],F=ZB-9-S.mb[3]*16;
  if(S.mb[3]>.01){g.setLineDash([2,3]);pl(14,ZB-9,W-14,ZB-9,LC.dv3,PW.h);g.setLineDash([]);for(let k=0;k<5;k++)pl(26+k*(W-52)/4,ZB-9,26+k*(W-52)/4,F,COL.o,PW.s)}pl(14,F,W-14,F,LC.dv3,PW.s);
  for(let b=0;b<3;b++){const a=fxm(ed[b])+4,z=fxm(ed[b+1])-4,c=TC[b],cx=(a+z)/2,amt=S.mb[b],on=amt>.01,sq=clamp(-(mb.c[b].reduction||0)/20),lv=clamp((lin2db(peak(mb.an[b]))+54)/54),
      H0=48,ww=11+amt*9,wh=13+amt*13,dent=on?8+amt*16+sq*11:0,top=x=>{const u=(x-a)/(z-a);return F-H0*(1-Math.abs(2*u-1)**7)+dent*Math.exp(-(((x-cx)/(ww*1.15))**2))},
      cush=()=>{g.beginPath();g.moveTo(a,F-1);for(let i=0;i<=60;i++){const x=a+(z-a)*i/60;g.lineTo(x,Math.min(F-1,top(x)))}g.lineTo(z,F-1);g.closePath()};
    D_FS.set.call(g,LC.bg);cush();g.fill();g.save();cush();g.clip();g.globalAlpha=.12;pf(a,F-H0,z-a,H0,c);g.globalAlpha=.55;pf(a,F-lv*H0,z-a,lv*H0,c);g.restore();g.globalAlpha=1;
    D_SS.set.call(g,c);D_LW.set.call(g,PW.m);cush();g.stroke();
    const wy=on?F-H0+dent-1:F-H0-10+Math.sin(performance.now()/700+b)*1.5;   // the weight's foot: on the cushion, or hanging over it while the band is off
    pl(cx,ZT,cx,wy-wh-5,LC.dv3,PW.h);pc(cx,wy-wh-2.6,2.6,on?COL.w:LC.dv3,PW.s);D_FS.set.call(g,LC.bg);D_SS.set.call(g,on?COL.w:LC.dv3);D_LW.set.call(g,PW.m);
    g.beginPath();g.moveTo(cx-ww*.62,wy-wh);g.lineTo(cx+ww*.62,wy-wh);g.lineTo(cx+ww,wy);g.lineTo(cx-ww,wy);g.closePath();g.fill();g.stroke()}
  [xl,xh].forEach((f,k)=>{const x=fxm(f);pl(x,F,x,F-(sh?62:12),sh?TC[k]:LC.dv3,sh?PW.m:PW.s);if(sh)pd(x,F-64,3.4,TC[k])})},
// EQ: the filters' real response as a rope; a band turned up is a balloon that pulls it up, turned down a weight that pulls it down
()=>{const sh=S.shift,t=performance.now()/1000;if(!eqF){eqF=new Float32Array(220);for(let k=0;k<220;k++)eqF[k]=20*1000**(k/219);eqM=new Float32Array(220);eqP=new Float32Array(220)}
  const tot=new Float32Array(220),y0=ZC+2,sc=Math.min(38,ZH*.3);N.eqB.forEach(b=>{b.getFrequencyResponse(eqF,eqM,eqP);for(let k=0;k<220;k++)tot[k]+=lin2db(eqM[k])});
  const yD=d=>y0-clamp(d/12,-1.15,1.15)*sc,at=f=>clamp(Math.round(219*Math.log(f/20)/Math.log(1000)),0,219);
  g.setLineDash([2,3]);pl(16,y0,W-16,y0,LC.dv3,PW.h);g.setLineDash([]);
  [100,1000,10000].forEach((f,k)=>{pl(fxm(f),ZB-6,fxm(f),ZB-(sh?12:9),LC.dv3,PW.h);if(sh)pL(['100','1K','10K'][k],fxm(f)+4,ZB-6,LC.lb,'left',3.8)});
  for(let i=0;i<4;i++){const f=eqFr(i,S.eqf[i]),x=fxm(f),y=yD(tot[at(f)]),v=(S.eq[i]-.5)*2,c=TC[i],sw=Math.sin(t*1.1+i*1.7)*2;
    if(v>-.02){const r=5+Math.max(0,v)*4.5,by=Math.max(ZT+r+2,y-17-Math.max(0,v)*4),bx=x+sw;D_SS.set.call(g,c);D_LW.set.call(g,PW.h);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-sw,(y+by+r)/2,bx,by+r+2);g.stroke();
      if(v>.02){g.globalAlpha=.25;pd(bx,by,r,c);g.globalAlpha=1}pc(bx,by,r,c,PW.m);D_FS.set.call(g,c);g.beginPath();g.moveTo(bx,by+r);g.lineTo(bx-2,by+r+3);g.lineTo(bx+2,by+r+3);g.fill()}
    else{const k=5-v*3.5,wy=Math.min(ZB-k*1.7-3,y+11);pl(x,y,x,wy,c,PW.h);D_FS.set.call(g,c);g.beginPath();g.moveTo(x-k*.6,wy);g.lineTo(x+k*.6,wy);g.lineTo(x+k,wy+k*1.5);g.lineTo(x-k,wy+k*1.5);g.closePath();g.fill()}
    if(sh)[-1,1].forEach(d=>{pl(x+d*7,y,x+d*13,y,c,PW.s);pl(x+d*13,y,x+d*10.5,y-2.5,c,PW.s);pl(x+d*13,y,x+d*10.5,y+2.5,c,PW.s)})}
  pp(u=>yD(tot[Math.round(u*219)])+Math.sin(u*40+t*38)*S.lvl*2.2*Math.sin(u*Math.PI),16,W-16,COL.w,PW.m,219);
  for(let i=0;i<4;i++){const f=eqFr(i,S.eqf[i]);pd(fxm(f),yD(tot[at(f)]),2.4,TC[i])}},
// OUTPUT: a boat on what you hear. OUT is the height of the sea and its waves are the real sound (at the roof: 0 dB); COMP is the anchor, deeper as it
// holds the sound back; REC LVL the sail; LIMIT brings a rock roof down to the ceiling. The two buoys are as far apart as the stereo WIDTH (Shift)
()=>{const sh=S.shift,t=performance.now()/1000,pk=peak(N.outAn);mPk[4]=Math.max(pk,mPk[4]*.92);const lon=S.ms[3]>.01,ce=dbl(limCeil(S.ms2[0])),R=ZB-14-S.ms[0]*(ZH*.27),A=R-(ZT+9),hot=mPk[4]>.96;
  N.outAn.getFloatTimeDomainData(mBuf);const n=mBuf.length,wv=u=>{const i=Math.floor(u*(n-9));let s=0;for(let k=0;k<8;k++)s+=mBuf[i+k];return s/8},sw=u=>Math.sin(u*17+t*1.3)*1.6+Math.sin(u*31-t*.9)*.9,Y=u=>R-wv(u)*A-sw(u);
  if(!lon){for(let k=0;k<16;k++){g.globalAlpha=.3+.5*Math.sin(t*(.6+hash(k))+k)**2;pf(12+hash(k+2)*(W-24),ZT+7+hash(k+30)*30,1.2,1.2,COL.w)}g.globalAlpha=1}
  else{const yc=R-ce*A,gr=clamp(-(N.lim.reduction||0)/8);D_FS.set.call(g,COL.o);D_SS.set.call(g,COL.o);D_LW.set.call(g,PW.m);g.beginPath();g.moveTo(0,ZT);for(let k=0;k<=24;k++)g.lineTo(k*W/24,k%2?yc:yc-3-hash(k)*(5+S.ms[3]*9));g.lineTo(W,ZT);g.closePath();g.globalAlpha=.12+gr*.5;g.fill();g.globalAlpha=1;g.beginPath();for(let k=0;k<=24;k++){const x=k*W/24,y=k%2?yc:yc-3-hash(k)*(5+S.ms[3]*9);k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  // the sea
  const c=hot?COL.red:COL.b;D_FS.set.call(g,c);g.beginPath();g.moveTo(0,ZB);for(let i=0;i<=167;i++)g.lineTo(i*2,Y(i/167));g.lineTo(W,ZB);g.closePath();g.globalAlpha=.13;g.fill();g.globalAlpha=1;pp(Y,0,W,c,PW.m,240);
  for(let k=1;k<4;k++){const y=R+k*13;if(y<ZB-3){g.globalAlpha=.4-k*.09;pp(u=>y+Math.sin(u*(14+k*5)+t*(1.1-k*.2)+k)*1.4,0,W,COL.b,PW.h,120)}}g.globalAlpha=1;
  // the buoys
  const wd=28+S.ms2[3]*118;[-1,1].forEach(d=>{const x=CX+d*wd,y=Y(x/W)+1,k=sh?COL.o:COL.w,a=Math.sin(t*1.7+d)*.12;g.save();g.translate(x,y);g.rotate(a);pf(-5,-3,10,6,LC.bg,2);prr(-5,-3,10,6,k,PW.s,2);pl(0,-3,0,-11,k,PW.s);pd(0,-12.5,1.8,(t*1.2+(d>0?.5:0))%1<.5?COL.o:LC.dv3);g.restore()});
  // the boat, its sail and its anchor
  MIXB.y+=(R-wv(.5)*A*.7-sw(.5)-MIXB.y)*.25;const by=clamp(MIXB.y,ZT+14,ZB-8),cg=clamp(-(N.comp.reduction||0)/12),co=S.ms[1]>.01,sl=9+S.tp[2]*21;
  if(co){const ay=Math.min(ZB-7,by+13+S.ms[1]*6+cg*30);pl(CX-9,by+5,CX-9,ay-4,COL.g,PW.h);pc(CX-9,ay-5,1.6,COL.g,PW.h);pl(CX-9,ay-3.5,CX-9,ay+3,COL.g,PW.s);D_SS.set.call(g,COL.g);D_LW.set.call(g,PW.s);g.beginPath();g.arc(CX-9,ay-1,4.6,.3,Math.PI-.3);g.stroke()}
  g.save();g.translate(CX,by);g.rotate(Math.sin(t*1.3)*.05+clamp(wv(.45)-wv(.55),-.3,.3));D_FS.set.call(g,LC.bg);D_SS.set.call(g,COL.w);D_LW.set.call(g,PW.m);g.lineJoin='round';
  g.beginPath();g.moveTo(-17,-3);g.lineTo(17,-3);g.lineTo(11,5);g.lineTo(-11,5);g.closePath();g.fill();g.stroke();pl(0,-3,0,-7-sl,COL.w,PW.s);
  D_SS.set.call(g,COL.y);D_FS.set.call(g,COL.y);g.beginPath();g.moveTo(2.5,-6);g.lineTo(2.5,-6-sl);g.quadraticCurveTo(6+sl*.32,-6-sl*.45,3+sl*.6,-6);g.closePath();g.globalAlpha=.25;g.fill();g.globalAlpha=1;g.stroke();g.restore()}];
const MIXB={y:90};
function drawMixer(){MIXD[S.page]()}
