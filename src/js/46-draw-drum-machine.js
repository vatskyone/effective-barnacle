const DMW=['SINE','TRI','SQR','NOISE'],DMF=['OFF','LOW','HIGH','BAND','NOTCH','PEAK','RING','CRUSH'],DMFS=['OFF','LP','HP','BP','NT','PK','RG','CR'];
const dmFr=v=>30*2**(v*8),dmDec=v=>.02+v*v*1.5,dmCut=v=>Math.min(18000,40*2**(v*9)),dmLen=()=>DM.pats[DM.pe].len;
function dmHit(k,t,vel=1,lk){if(S.midi[2]>=1&&!dmHit.quiet)midiDrum(k,Math.min(1,vel),t);const ty=k%12,hi=k>=12,P=lk?dmLocked(DM.pads[ty],lk):DM.pads[ty],[m,c,r,mx]=P.f,mode=idx(m,8),fc=dmCut(c);
  const out=gn(.9*DM.sq[2]*1.25*(.25+.75*vel)*[1,1,1.2,3,1,1,2.6,1][mode]);out.connect(N.drumBus);let dest=out,end=0;
  if(ty===6){if(dmOH)choke(dmOH,t);dmOH=null}else if(ty===8)dmOH=out;  // the closed hat cuts the open one
  if(ty===0&&N.kickKey)out.connect(N.kickKey);
  const V=drV();  // vintage: each hit a little different, and the filter driven harder by loud hits
  if(mode>=1&&mode<=5){const f=AC.createBiquadFilter();f.type=['lowpass','highpass','bandpass','notch','lowpass'][mode-1];f.frequency.value=fc*(V?rv(.03):1);f.Q.value=mode===5?2+r*22:.5+r*8;f.connect(out);dest=f;
    if(V){const pre=.3+.3*vel,a=gn(pre),sh=AC.createWaveShaper(),b=gn(1/pre);sh.curve=DRA||(DRA=fxT(1.2));a.connect(sh);sh.connect(b);b.connect(f);dest=a}}
  else if(mode===7){const sh=AC.createWaveShaper(),st=2+Math.round((1-r)*30),cv=new Float32Array(1024);for(let i=0;i<1024;i++)cv[i]=Math.round((i/511.5-1)*st)/st;sh.curve=cv;const lp=flt('lowpass',fc,.7);sh.connect(lp);lp.connect(out);dest=sh}
  const vox=[0,1].map(j=>{const[tu,wv,de,be]=P.v[j],w=idx(wv,4),fr=dmFr(tu)*(hi?2:1)*(V?2**((Math.random()*2-1)*.01):1),dec=dmDec(de)*(V?rv(.06):1),lv=Math.min(1,2*(j?mx:1-mx));end=Math.max(end,dec);
    let src;if(w===3)src=nz(t);else{src=osc(['sine','triangle','square'][w],fr,t);src.frequency.setValueAtTime(Math.min(20000,fr*(1+be*6)),t);src.frequency.exponentialRampToValueAtTime(fr,t+.008+dec*.25)}
    const e=gn(0);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(lv*(w===2?.45:w===3?.7:1),t+.002);e.gain.exponentialRampToValueAtTime(.0001,t+.002+dec);src.connect(e);src.stop(t+dec+.05);return e});
  if(mode===6){const rg=gn(0),lp=flt('lowpass',fc,.7);vox[0].connect(rg);vox[1].connect(rg.gain);rg.connect(lp);lp.connect(out)}else vox.forEach(v=>v.connect(dest));
  setTimeout(()=>out.disconnect(),(t-AC.currentTime+end)*1000+600);setTimeout(()=>DM.hit=[ty,performance.now()],Math.max(0,(t-AC.currentTime)*1000))}
function dmKey(k,now,vel){if(DM.page===3&&!S.shift){const st=k%16,pt=DM.pats[DM.pe];if(st<pt.len){const row=pt.s[DM.pad],was=!!row[st];if(!was){row[st]=1;dmHit(DM.pad,now,pt.v[DM.pad][st])}DM.hold={st,was,turned:false,pg:3}}return}
  DM.pad=k%12;DM.sq[0]=(DM.pad+.5)/12;const tq=qt(now);dmHit(k,tq,vel);if(DM.page<3)rpDown(k,vel,1,tq)}
function drawDM(t){const H=DM.hold,lkd=H&&H.pg<3,P=lkd?dmLocked(DM.pads[DM.pad],DM.pats[DM.pe].lk[DM.pad][H.st]||{}):DM.pads[DM.pad],pg=lkd?H.pg:DM.page,fl=DM.hit&&DM.hit[0]===DM.pad?clamp(1-(performance.now()-DM.hit[1])/200):0;
  for(let i=0;i<12;i++){const x=10+(i%6)*10.6,y=20+Math.floor(i/6)*10.6,on=i===DM.pad,has=DM.pat[i].some(v=>v),hit=DM.hit&&DM.hit[0]===i&&performance.now()-DM.hit[1]<120;
    g.fillStyle=on?COL.o:hit?TC[DG[i]]:'#14161a';g.beginPath();g.rect(x,y,9,9,1.6);g.fill();if(!on){g.strokeStyle=has?TC[DG[i]]:'#33363d';g.lineWidth=.7;g.beginPath();g.rect(x+.5,y+.5,8,8,1.3);g.stroke()}}
  bigN(DN[DM.pad],10,58,fl>0?COL.o:COL.w,14);
  if(fillOn(DM.loopN)&&dmRun())lab('FILL',78,68,COL.o,'right');if(lkd)lab('STEP '+(H.st+1)+' LOCKS',10,68,COL.o);else if(pg>=3)lab('PAT '+(DM.pe+1)+(DM.cur<0||!dmRun()?(dmRunM()===1?' · ON PLAY':' · STOPPED'):DM.cp===DM.pe?' · STEP '+(DM.cur+1):' · PLAYS '+(DM.cp+1)),10,68,DM.cur>=0&&dmRun()?COL.o:COL.dim);
  else lab(DMW[idx(P.v[pg===1?1:0][1],4)]+' · '+DMF[idx(P.f[0],8)],10,68,COL.dim);
  if(pg===3){const C=dmChain();for(let k=0;k<8;k++){const x=10+k*8.4,has=DM.pats[k].s.some(r=>r.some(Boolean)),play=dmRun()&&DM.cur>=0&&DM.cp===k;
      g.fillStyle=play?COL.o:has?'#3a3d44':'#16181c';g.beginPath();g.rect(x,76,7,9,1.3);g.fill();if(k===DM.pe){g.strokeStyle=COL.w;g.lineWidth=.8;g.beginPath();g.rect(x-.5,75.5,8,10,1.6);g.stroke()}txt(''+(k+1),x+3.5,83.5,play?'#07080a':k===DM.pe?COL.w:'#5d6169',5,'center');
      if(C>1&&k<C){g.fillStyle=COL.g;g.fillRect(x,88,7,1.2)}}lab(C>1?'CHAIN 1–'+C:'NO CHAIN',10,96,C>1?COL.g:'#4a4d54','left',4.8)}
  else if(pg===4)dmDiceInfo();else scope(10,74,84,22,COL.g,1.2);ln(80,18,80,96,'#26282e',.8);
  if(pg<2)for(let j=0;j<2;j++){const v=P.v[j],x=86+j*121,y=18,act=j===pg,c=act?(j?COL.g:COL.b):COL.dim,w=idx(v[1],4),fg=act?COL.w:COL.dim;
    g.strokeStyle=act?c:'#2a2d34';g.lineWidth=act?1.2:.8;g.beginPath();g.rect(x+.5,y+.5,114,77,3.5);g.stroke();bigN(''+(j+1),x+6,y+21,c,19);
    plot(u=>y+12-(w===0?Math.sin(u*12.566):w===1?1-4*Math.abs((u*2+.25)%1-.5):w===2?((u*2)%1<.5?1:-1):(hash(Math.floor(u*40)+j*7)*2-1))*5,x+66,x+108,c,1,80);
    lab(DMW[w],x+108,y+26,c,'right');
    const cx=x+30,cy=y+52,r=14;for(let k=0;k<=10;k++){const a=Math.PI*(.75+k*.15),r1=r+3,r2=r+(k%5?5:7);ln(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,cx+Math.cos(a)*r2,cy+Math.sin(a)*r2,fg,.6)}
    circ(cx,cy,r,c);const a=Math.PI*(.75+v[0]*1.5);ln(cx,cy,cx+Math.cos(a)*(r-3),cy+Math.sin(a)*(r-3),fg,1.4);
    lab(Math.round(dmFr(v[0]))+' HZ',cx,y+74,c,'center');
    const ex=x+58,ew=50,ey=y+62,eh=28,dl=dmDec(v[2]);ln(ex,ey+.5,ex+ew,ey+.5,'#33363d',.5);
    g.strokeStyle=fg;g.lineWidth=1.1;g.beginPath();g.moveTo(ex,ey);for(let s=0;s<=40;s++){const u=s/40,tt=u*1.6;g.lineTo(ex+1+u*(ew-1),ey-eh*Math.exp(-tt*6.9/dl))}g.stroke();
    if(v[3]>.02){g.strokeStyle=COL.o;g.lineWidth=1;g.beginPath();for(let s=0;s<=20;s++){const u=s/20;g.lineTo(ex+1+u*(ew-1)*.4,ey-eh*.55-eh*.35*v[3]*Math.exp(-u*5))}g.stroke()}
    lab((dl<1?Math.round(dl*1000)+' MS':dl.toFixed(1)+' S'),ex+ew,y+74,fg,'right')}
  else if(pg===2){const[m,c,r,mx]=P.f,mode=idx(m,8),cx=140,cy=58,R=22;
    for(let k=0;k<8;k++){const a=Math.PI*(.75+k*1.5/7),on=k===mode;ln(cx+Math.cos(a)*(R+3),cy+Math.sin(a)*(R+3),cx+Math.cos(a)*(R+7),cy+Math.sin(a)*(R+7),on?COL.o:COL.dim,on?1.6:.8);
      const tx=cx+Math.cos(a)*(R+15),ty=cy+Math.sin(a)*(R+15)+2;if(on){g.strokeStyle=COL.o;g.lineWidth=.8;g.strokeRect(tx-8,ty-6,16,8.5)}txt(DMFS[k],tx,ty,on?COL.o:COL.dim,5.5,'center')}
    circ(cx,cy,R,COL.w);circ(cx,cy,R*.45,'#33363d');const a=Math.PI*(.75+mode*1.5/7);ln(cx,cy,cx+Math.cos(a)*(R-3),cy+Math.sin(a)*(R-3),COL.red,1.6);
    const fc=dmCut(c),q=mode===5?2+r*22:.5+r*8,x0=200,x1=326,yb=78,fx=u=>20*1000**u,G=f=>{const rr=f/fc;
      return mode===1||mode===5?lpResp(f,fc,q):mode===2?lpResp(fc*fc/f,fc,q):mode===3?1/Math.sqrt(1+q*q*(rr-1/rr)**2):mode===4?Math.min(1,Math.abs(rr-1/rr)*q*.6):mode===6?(.6+.4*Math.sin(Math.log(rr)*6)):1};
    ln(x0,yb+.5,x1,yb+.5,'#33363d',.5);if(mode===7){g.strokeStyle=COL.g;g.lineWidth=1.2;g.beginPath();const st=2+Math.round((1-r)*30);for(let s=0;s<=60;s++){const u=s/60,y=yb-Math.round(u*st)/st*44;s?g.lineTo(x0+u*(x1-x0),y):g.moveTo(x0,y)}g.stroke()}
    else plot(u=>yb-clamp(G(fx(u)),0,2)*24,x0,x1,mode?COL.g:COL.dim,1.3,120);
    lab(mode&&mode<7?(fc<1000?Math.round(fc)+' HZ':(fc/1000).toFixed(1)+' KHZ'):DMF[mode],x1,26,COL.w,'right',5.6);
    lab('1',x0,94,COL.b);lab('2',x1,94,COL.g,'right');ln(x0+8,91.5,x1-8,91.5,'#33363d',1);circ(x0+8+mx*(x1-x0-16),91.5,2.5,COL.w,true)}
  else{const L=dmLen(),x0=86,cw=15,rh=6.3,y0=19;
    const pt=DM.pats[DM.pe];
    for(let r2=0;r2<12;r2++){const Lr=dmPL(pt,r2);for(let i=0;i<16;i++){const y=y0+r2*rh,on=pt.s[r2][i];g.fillStyle=i%4===0?'#1b1d22':'#121418';g.beginPath();g.rect(x0+i*cw,y,cw-1.5,rh-1.2,1);g.fill();if(!on)continue;
      const x=x0+i*cw+(pt.n[r2][i]-.5)*cw*.5,c=i>=Lr?'#3a3d44':TC[DG[r2]],a=(.35+.65*pt.v[r2][i])*(r2===DM.pad?1:.6),rt=1+idx(pt.r[r2][i],4);
      if(pt.p[r2][i]<.99){g.strokeStyle=c;g.globalAlpha=a;g.lineWidth=.8;g.strokeRect(x+.4,y+.4,cw-2.3,rh-2);g.fillStyle=c;g.fillRect(x,y,(cw-1.5)*pt.p[r2][i],rh-1.2)}else{g.fillStyle=c;g.globalAlpha=a;g.beginPath();g.rect(x,y,cw-1.5,rh-1.2,1);g.fill()}g.globalAlpha=1;
      for(let q=1;q<rt;q++){g.fillStyle='#07080a';g.fillRect(x+q*(cw-1.5)/rt-.4,y,.8,rh-1.2)}
      if(pt.c[r2][i]){g.fillStyle=pt.c[r2][i]>=10?COL.o:COL.w;g.fillRect(x,y,1.8,1.8)}if(pt.lk[r2][i]){g.fillStyle='#07080a';g.fillRect(x+cw-4.4,y+rh-3.9,2.6,2.6);g.fillStyle=COL.o;g.fillRect(x+cw-4,y+rh-3.5,1.8,1.8)}}
      if(Lr<16){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x0+Lr*cw,y0+r2*rh,(16-Lr)*cw,rh-1.2)}if(pt.pl&&pt.pl[r2]){g.fillStyle=TC[DG[r2]];g.fillRect(x0+Lr*cw-1.4,y0+r2*rh,1,rh-1.2)}}
    if(DM.hold){g.strokeStyle=COL.w;g.lineWidth=1.2;g.strokeRect(x0+DM.hold.st*cw-1,y0+DM.pad*rh-1.2,cw+.5,rh+1.2)}
    g.strokeStyle=COL.w;g.lineWidth=.8;g.beginPath();g.rect(x0-1,y0+DM.pad*rh-1,16*cw+.5,rh+.8,1.6);g.stroke();
    if(DM.cur>=0&&dmRun()&&DM.cp===DM.pe){g.strokeStyle=COL.o;g.lineWidth=1;if(pt.pl&&pt.pl.some(Boolean)&&DM.curR)DM.curR.forEach((j,r2)=>g.strokeRect(x0+j*cw-.8,y0+r2*rh-.6,cw,rh));else{g.beginPath();g.rect(x0+DM.cur*cw-.8,y0-1.5,cw,12*rh+2,2);g.stroke()}}}}
