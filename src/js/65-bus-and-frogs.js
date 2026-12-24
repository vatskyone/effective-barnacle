/* ── BUS and FROGS: two sequencers that play the notes you hold, each with its own picture and rules ──
   BUS (T1 again): a bus drives along a road of ROAD steps with BUMPS bumps spread as evenly as they go. The notes you hold are its passengers:
   at every bump they jump and sing, ALL together, IN TURN or one at RANDOM. Shift: GATE, TURN (moves the bumps along the road), OCTAVE, HOLD.
   FROGS (T3 again): the notes you hold (over RANGE octaves) are lily pads. One to three frogs hop between them, at most JUMP pads at a time: the first on every
   step, the second on every third, the third on every fifth. NAP: how often a frog stays asleep. Shift: GATE, RANGE, SPLASH (a frog misses its pad
   and sounds an octave lower, softly), HOLD. HOLD keeps the notes when you let go, till you play new ones or press STOP */
const BUSW=['ALL','IN TURN','RANDOM'],busN=()=>2+idx(S.sqp[4][2],15),busK=()=>Math.min(busN(),1+idx(S.sqp[4][1],16)),frogN=()=>1+idx(S.sqp[5][1],3),frogDiv=[1,3,5];
const busBump=i=>{const n=busN(),k=busK();return md((md(i,n)+idx(S.sqp[4][5],n))*k,n)<k};   // the same number of steps between bumps, or as near as it goes
const PSQ={jump:0,frogs:[0,1,2].map(()=>({i:0,from:0,at:-1e9,sp:0,nap:0})),sing:[]};
const holdSq=()=>seq.type>=4&&S.sqp[seq.type][7]>.5;
function padsOn(n){if(!seq.held.size)seq.pads=[];seq.held.add(n);if(!seq.pads.includes(n)&&seq.pads.length<6){seq.pads.push(n);seq.pads.sort((a,b)=>a-b)}
  if(!seq.playing){seq.playing=true;seq.i=0;seq.cnt=0;seq.k=null;seq.turn=0;PSQ.frogs.forEach((f,j)=>{f.i=f.from=j;f.nap=0})}}
function padsOff(n){if(!seq.held.delete(n)||holdSq())return;seq.pads=seq.pads.filter(x=>x!==n);if(!seq.pads.length)seq.playing=false}
const frogPads=()=>{const L=[];for(let o=0;o<=idx(S.sqp[5][5],3);o++)seq.pads.forEach(n=>L.push(n+12*o));return L};
// one step at time tt lasting d seconds: what sounds, and what the picture does when it does
function busStep(k,tt,d,hv,now){const q=S.sqp[4],P=seq.pads,L=P.length,oc=(idx(q[6],5)-2)*12;if(!busBump(k)||!L)return;const w=idx(q[3],3),who=w===0?P.map((_,i)=>i):[w===1?seq.turn++%L:Math.floor(Math.random()*L)];
  who.forEach(i=>trig(P[i]+oc,tt,d*(.1+q[4]*1.4),.9*hv));setTimeout(()=>{const t=performance.now();PSQ.jump=t;who.forEach(i=>PSQ.sing[i]=t)},Math.max(0,(tt-now)*1000))}
function frogStep(k,tt,d,hv,now){const q=S.sqp[5],P=frogPads(),L=P.length;if(!L)return;
  for(let j=0;j<frogN();j++){if(md(k,frogDiv[j]))continue;const f=PSQ.frogs[j];f.i=Math.min(f.i,L-1);if(Math.random()<q[3]*.9){setTimeout(()=>f.nap=1,Math.max(0,(tt-now)*1000));continue}
    const mx=Math.min(L-1,1+idx(q[2],5));let to=f.i;if(mx>0){const s=1+Math.floor(Math.random()*mx),dir=Math.random()<.5?-1:1;to=f.i+dir*s;if(to<0||to>=L)to=f.i-dir*s;to=clamp(to,0,L-1)}
    const sp=Math.random()<q[6]*.8,from=f.i;f.i=to;trig(P[to]-(sp?12:0),tt,d*frogDiv[j]*(.1+q[4]*.9),(sp?.45:[.9,.8,.7][j])*hv);
    setTimeout(()=>{f.from=from;f.to=to;f.at=performance.now();f.sp=sp;f.nap=0;f.d=Math.min(.24,d*.8)*1000},Math.max(0,(tt-now)*1000-Math.min(120,d*400)))}}
// where the sequencer is between its steps, so the picture moves smoothly
const seqPos=sb=>AC&&seq.playing?beatNow().b/sb:0;
const seqSb=()=>4/[4,8,16,32][idx(S.sqp[seq.type][0],4)];

// CHAIN: the notes are beads on a string, high notes higher; the one that sounds is big and red. With no notes yet, the bare string swings with one bead to fill
function drawBeads(t){const L=seq.steps.length,xa=16,xb=W-16,ya=ZT+16;pd(xa,ya,2.6,LC.dv3);pd(xb,ya,2.6,LC.dv3);
  if(!L){const n=14,sw=Math.sin(t*1.2)*5,P=u=>[xa+(xb-xa)*u+Math.sin(u*Math.PI)*sw,ya+Math.sin(u*Math.PI)**.8*(ZH*.52)];
    D_SS.set.call(g,LC.dv3);D_LW.set.call(g,PW.s);g.beginPath();for(let i=0;i<=60;i++){const p=P(i/60);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke();
    for(let k=0;k<n;k++){const [x,y]=P((k+1)/(n+1)),on=k===0;pd(x,y,4.6,LC.bg);if(on&&t%1<.55)pd(x,y,4.6,COL.b);pc(x,y,4.6,on?COL.b:LC.dv3,on?PW.m:PW.s)}
    pL('SHIFT + KEYS',CX,ZB-7,LC.lb,'center');return}
  let lo=Math.min(...seq.steps),hi=Math.max(...seq.steps);if(hi-lo<12){const m=(hi+lo)/2;lo=m-6;hi=m+6}
  const r=Math.min(7,(W-60)/L*.38),X=i=>L<2?CX:xa+18+(xb-xa-36)*i/(L-1),Y=i=>ZB-18-(seq.steps[i]-lo)/(hi-lo)*(ZH-46)+Math.sin(t*1.4+i*.8)*1.2;
  D_SS.set.call(g,LC.dv3);D_LW.set.call(g,PW.s);g.beginPath();g.moveTo(xa,ya);let px=xa,py=ya;for(let i=0;i<L;i++){const x=X(i),y=Y(i);g.bezierCurveTo((px+x)/2,py,(px+x)/2,y,x,y);px=x;py=y}g.bezierCurveTo((px+xb)/2,py,(px+xb)/2,ya,xb,ya);g.stroke();
  for(let i=0;i<L;i++){const on=seq.playing&&i===seq.cur;if(on){g.globalAlpha=.25;pd(X(i),Y(i),r+5,COL.o);g.globalAlpha=1;pd(X(i),Y(i),r+1.5,COL.o)}else{pd(X(i),Y(i),r,LC.bg);pc(X(i),Y(i),r,COL.b,PW.m)}}}
// ARP: a staircase, one step for each note over the RANGE; a ball bounces on the note that sounds. With no chord held, a grey staircase shows what MODE and RANGE will do
function drawStairs(t){const q=S.sqp[2],oc=1+idx(q[3],3),hs=[...seq.held].sort((a,b)=>a-b),live=hs.length>0,src=live?hs:[0,4,7],N2=[];for(let o=0;o<oc;o++)src.forEach(n=>N2.push(n+12*o));
  const L=N2.length,lo=N2[0],hi=Math.max(lo+12,N2[L-1]),w=Math.min(46,(W-40)/L),x0=CX-L*w/2,yb=ZB-8,Y=i=>yb-12-(N2[i]-lo)/(hi-lo)*(ZH-62),c=live?COL.b:LC.dv3;
  D_SS.set.call(g,c);D_LW.set.call(g,PW.m);g.lineJoin='round';g.beginPath();g.moveTo(x0-10,yb);g.lineTo(x0,yb);for(let i=0;i<L;i++){g.lineTo(x0+i*w,Y(i));g.lineTo(x0+(i+1)*w,Y(i))}g.lineTo(x0+L*w,yb);g.lineTo(x0+L*w+10,yb);g.stroke();
  for(let i=1;i<L;i++){g.globalAlpha=.35;pl(x0+i*w,Math.max(Y(i),Y(i-1)),x0+i*w,yb,c,PW.h);g.globalAlpha=1}
  // the ball: where it is on its way from one step to the next (the picture's own slow pass while no chord is held)
  const mode=idx(q[2],4),sb=seqSb(),pos=live&&seq.playing?seqPos(sb):t*3,fr=pos-Math.floor(pos),at=k=>{k=md(k,1e6);if(mode===0)return k%L;if(mode===1)return L-1-k%L;if(mode===2){const P=Math.max(1,2*L-2),m=k%P;return m<L?m:P-m}return Math.floor(hash(k+7)*L)};
  let a,b;if(live&&seq.playing&&seq.cur>=0){a=Math.min(seq.cur,L-1);if(a!==PSQ.sa){PSQ.sf=PSQ.sa==null?a:PSQ.sa;PSQ.sa=a}b=a;if(mode===0)b=(a+1)%L;else if(mode===1)b=(a-1+L)%L;else if(mode===2)b=clamp(a+(a>=(PSQ.sf??0)?a===L-1?-1:1:a===0?1:-1),0,L-1)}else{PSQ.sa=null;const k=Math.floor(pos);a=at(k);b=at(k+1)}
  const xm=i=>x0+(i+.5)*w,r=5,x=xm(a)+(xm(b)-xm(a))*fr,y=Y(a)+(Y(b)-Y(a))*fr-r-1.5-Math.sin(Math.PI*fr)*Math.min(18,Math.min(Y(a),Y(b))-ZT-6);
  if(live){g.globalAlpha=.3*(1-fr);pf(x0+a*w+1.5,Y(a)+1.5,w-3,yb-Y(a)-1.5,COL.o);g.globalAlpha=1;pd(x,Math.max(ZT+r,y),r,COL.o)}else pc(x,Math.max(ZT+r,y),r,LC.lb,PW.s)}
// BUS: the road runs under the bus; it lifts at each bump, and the passengers who sing jump at the windows
function drawBus(t){const now=performance.now(),G=ZB-20,n=busN(),run=seq.playing&&seq.pads.length,sb=seqSb(),pos=run?seqPos(sb):0,sw=27,bx=128,
    hump=p=>{const k=Math.round(p),u=p-k;return busBump(k)&&Math.abs(u)<.3?7*Math.cos(u/.3*Math.PI/2)**2:0},road=x=>G-hump((x-bx)/sw+pos);
  // hills, the sun and the poles along the road
  const far=pos*2.2,mid=pos*7;pc(W-58,ZT+28,11,COL.y,PW.m);pp(u=>G-20-Math.sin(u*7+far*.05)*9-Math.sin(u*15+far*.11)*4,0,W,LC.dv3,PW.s,120);
  for(let k=-1;k<5;k++){const x=k*96-md(mid,96)+30;pl(x,G-2,x,G-46,LC.dv2,PW.s);pl(x-6,G-42,x+6,G-42,LC.dv2,PW.s);pp(u=>G-42+Math.sin(u*Math.PI)*7,x,x+96,LC.dv2,PW.h,20)}
  // the road, with a flag where it starts again and a dot on every step
  D_SS.set.call(g,COL.w);D_LW.set.call(g,PW.m);g.beginPath();for(let x=0;x<=W;x+=1.5)x?g.lineTo(x,road(x)):g.moveTo(x,road(x));g.stroke();
  for(let k=Math.floor(pos-bx/sw)-1;k<pos+(W-bx)/sw+1;k++){const x=bx+(k-pos)*sw,b=busBump(k);pd(x,G+7,b?2.2:1,b?COL.g:LC.dv3);if(md(k,n)===0){pl(x,G-hump(k),x,G-26,COL.y,PW.s);D_FS.set.call(g,COL.y);g.beginPath();g.moveTo(x,G-26);g.lineTo(x+10,G-22.5);g.lineTo(x,G-19);g.fill()}}
  // the bus on its two wheels
  const wa=30,yl=road(bx-wa),yr=road(bx+wa),j=clamp(1-(now-PSQ.jump)/260),lift=Math.sin(j*Math.PI)*4,bw=104,bh=33,rot=-run*pos*sw/6.5;
  g.save();g.translate(bx,(yl+yr)/2-6.5-lift);g.rotate(Math.atan2(yr-yl,wa*2)*.7);D_FS.set.call(g,LC.bg);D_SS.set.call(g,COL.b);D_LW.set.call(g,PW.m);g.beginPath();g.roundRect(-bw/2,-bh-2,bw,bh,[9,13,4,4]);g.fill();g.stroke();
  pl(-bw/2+1,-9,bw/2-1,-9,COL.b,PW.h);pd(bw/2-4,-6,2.4,run?COL.y:LC.dv3);
  for(let i=0;i<6;i++){const x=-bw/2+13+i*15.6,note=seq.pads[i],q=clamp(1-(now-(PSQ.sing[i]||-1e9))/300),up=Math.sin(q*Math.PI)*6;prr(x-6.4,-bh+3.5,12.8,14.5,LC.dv3,PW.h,3);
    if(note!==undefined){const c=TC[i%4],y=-bh+13-up;pd(x,y,4.7,LC.bg);pc(x,y,4.7,c,PW.s);pd(x-1.6,y-1,.75,c);pd(x+1.6,y-1,.75,c);if(q>.05)pd(x,y+1.7,1.3+q*.8,COL.o);else pl(x-1.3,y+1.8,x+1.3,y+1.8,c,PW.h);
      if(q>.05){const ny=y-9-(1-q)*13;g.globalAlpha=q;pd(x+5,ny+4,1.6,c);pl(x+6.4,ny+4,x+6.4,ny-2,c,PW.h);g.globalAlpha=1}}}
  g.restore();
  [[bx-wa,yl],[bx+wa,yr]].forEach(([x,y])=>{const wy=y-6.8-lift*.4;pd(x,wy,6.6,LC.bg);pc(x,wy,6.6,COL.w,PW.m);for(let k=0;k<3;k++){const a=-rot+k*2.094;pl(x,wy,x+Math.cos(a)*4.6,wy+Math.sin(a)*4.6,LC.lb,PW.h)}});
  if(run)for(let k=0;k<4;k++){const q=(t*1.6+k/4)%1;g.globalAlpha=(1-q)*.6;pc(bx-bw/2-6-q*24,G-11-q*9,1.5+q*4,LC.lb,PW.h)}g.globalAlpha=1;
  // nobody aboard: the bus waits at its stop
  if(!seq.pads.length){const x=bx+82;pl(x,G,x,G-40,COL.w,PW.s);pc(x,G-46,6.5,COL.g,PW.m);pl(x-3,G-46,x+3,G-46,COL.g,PW.s)}}
// FROGS: the pond at night; far pads are high notes
function drawFrog(x,y,s,c,o){g.save();g.translate(x,y);g.scale(s,s);D_FS.set.call(g,LC.bg);D_SS.set.call(g,c);D_LW.set.call(g,PW.m/s);g.lineJoin='round';
  const j=o.jump||0;g.beginPath();g.moveTo(-6,0);g.quadraticCurveTo(-12,-1+j*7,-10-j*2,3+j*8);g.moveTo(6,0);g.quadraticCurveTo(12,-1+j*7,10+j*2,3+j*8);g.stroke();
  g.beginPath();g.ellipse(0,-2,8,5.6+(o.puff||0)*.6,0,0,6.2832);g.fill();g.stroke();[-4,4].forEach(d=>{D_FS.set.call(g,LC.bg);g.beginPath();g.arc(d,-7.6,2.7,0,6.2832);g.fill();g.stroke();if(o.nap)pl(d-1.4,-7.4,d+1.4,-7.4,c,1/s);else pd(d,-7.6,1.1,COL.w)});
  if(o.puff>.05){g.globalAlpha=o.puff;pc(0,1.5,3+o.puff*2.4,c,1/s);g.globalAlpha=1}else pl(-3,-.6,3,-.6,c,1/s);g.restore()}
function drawFrogs(t){const now=performance.now(),live=seq.pads.length>0,P=live?frogPads():[0,1,2,3,4],L=P.length,nf=frogN(),wT=ZT+40;
  pd(W-46,ZT+20,9,COL.y);pd(W-42,ZT+17,8,LC.bg);for(let k=0;k<12;k++){g.globalAlpha=.3+.6*Math.sin(t*(.5+hash(k))+k)**2;pf(12+hash(k+5)*(W-90),ZT+6+hash(k+60)*26,1.2,1.2,COL.w)}g.globalAlpha=1;
  pl(0,wT,W,wT,LC.dv3,PW.s);for(let k=0;k<7;k++){const y=wT+9+k*11,x=(hash(k)*W+t*(3+k))%(W+60)-30,l=14+k*4;if(y<ZB-2)pl(x-l,y,x+l,y,LC.dv2,PW.h)}
  for(let k=0;k<6;k++){const x=8+k*5.5,h=20+hash(k+9)*20;D_SS.set.call(g,LC.dv3);D_LW.set.call(g,PW.s);g.beginPath();g.moveTo(x,ZB);g.quadraticCurveTo(x+Math.sin(t*.8+k)*1.5,ZB-h*.6,x+Math.sin(t*.8+k)*4,ZB-h);g.stroke()}
  // the pads: low notes near and big, high notes far and small, zigzagging away
  const rx0=clamp((W-70)/L*.55,9,25),pos=i=>{const u=L<2?.4:i/(L-1),k=1-u*.45;return{x:L<2?CX:46+(W-92)*u,y:ZB-15-u*(ZB-wT-30)-(i%2?6:0)*(L>8?.6:1)+Math.sin(t*1.1+i)*.8,r:rx0*k,k}};
  for(let i=L-1;i>=0;i--){const p=pos(i),hit=PSQ.frogs.slice(0,nf).some(f=>live&&f.to===i&&!f.sp&&now-f.at>(f.d||150)&&now-f.at<(f.d||150)+260);
    D_FS.set.call(g,LC.bg);D_SS.set.call(g,live?COL.g:LC.dv3);D_LW.set.call(g,hit?PW.m*1.3:PW.s);g.beginPath();g.ellipse(p.x,p.y,p.r,p.r*.34,0,-.35,5.4);g.lineTo(p.x,p.y);g.closePath();g.fill();if(hit||(live&&seq.held.has(P[i]))){g.globalAlpha=hit?.45:.16;D_FS.set.call(g,COL.g);g.fill();g.globalAlpha=1}g.stroke()}
  for(let j=nf-1;j>=0;j--){const f=PSQ.frogs[j],c=[COL.g,COL.y,COL.o][j],s0=clamp(rx0/16,.55,1.15);
    if(!live){const p=pos([2,0,4][j]);drawFrog(p.x,p.y-1.5,s0*(.6+p.k*.5),c,{nap:(t+j*1.3)%4>3.8,puff:Math.max(0,Math.sin(t*2.2+j*2.1))**6});continue}
    const a=pos(Math.min(f.from,L-1)),b=pos(Math.min(f.to??f.i,L-1)),u=clamp((now-f.at)/(f.d||150)),e=now-f.at-(f.d||150),dn=f.sp&&u>=1?clamp(1-e/500):0,x=a.x+(b.x-a.x)*u+(f.sp?u*b.r*.9:0),y=a.y+(b.y-a.y)*u-Math.sin(Math.PI*u)*(16+Math.abs(b.x-a.x)*.1)+(f.sp?dn*5:0),k=a.k+(b.k-a.k)*u;
    if(f.sp&&u>=1&&e<700){const q=e/700;g.globalAlpha=1-q;for(let r=0;r<2;r++){D_SS.set.call(g,COL.b);D_LW.set.call(g,PW.s);g.beginPath();g.ellipse(x,b.y+5,6+(q*22+r*6),2+(q*7+r*2),0,0,6.2832);g.stroke()}for(let r=0;r<5;r++){const an=-2.6+r*.5;pd(x+Math.cos(an)*q*18,b.y+2+Math.sin(an)*Math.sin(q*3.1)*16,1.2,COL.b)}g.globalAlpha=1}
    drawFrog(x+(j-1)*3*(nf>1),Math.max(ZT+12,y-1.5),s0*(.6+k*.5),c,{jump:Math.sin(Math.PI*u),nap:f.nap,puff:u>=1&&!f.sp?clamp(1-e/260):0});
    if(f.nap&&u>=1){const q=(t*.7+j*.3)%1;g.globalAlpha=1-q;pT('Z',x+9+q*5,y-14-q*9,3.4+q*2,LC.lb,'center');g.globalAlpha=1}}}
