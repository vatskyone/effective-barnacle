/* ── FEEL (T2 on the TEMPO screen): humanize the drum machine and the sequencers. TIMING moves each hit a little off the grid
   (a slow drift like a player's, with a small jitter on top), VELOCITY varies how hard, LAID BACK plays the whole groove behind
   or ahead of the beat, DYNAMICS makes the downbeats stronger than the off-beats. With every amount at zero nothing changes ── */
const HZT=['BOTH','DRUMS','SYNTH'],HZ={d:[0,0],pg:0,pv:null,pvAt:0};
const hzOn=s=>{const a=idx(S.hz[4],3);return a===0||a===s+1};  // s: 0 the drum machine, 1 the sequencers
// for stream s, a hit at beat position nb (in beats): [time offset in seconds, velocity factor]; k = the drum pad (the kick can stay steady)
function hum(s,nb,k=-1,D=HZ.d){const h=S.hz;if(!hzOn(s))return[0,1];let dt=0,vm=1;
  if(h[0]>.004){D[s]=clamp(D[s]*.82+(Math.random()*2-1)*.55,-1.6,1.6);const T=h[0]*.025,o=T*(.62*D[s]/1.6+.38*(Math.random()*2-1));dt+=k===0&&h[5]>.5?o*.3:o}
  if(Math.abs(h[2]-.5)>.01)dt+=(h[2]-.5)*.04;
  if(h[1]>.004)vm*=1+h[1]*.35*(Math.random()*2-1);
  if(h[3]>.004){const b=beats(),p=((nb%b)+b)%b,w=Math.abs(p)<1e-3?1:Math.abs(p-Math.round(p))<1e-3?.88:Math.abs(p*2-Math.round(p*2))<1e-3?.76:.66;vm*=1-h[3]*(1-w)}
  return[dt,vm]}
const hzMs=v=>Math.round(v*25)+'ms',hzLb=v=>{const m=Math.round((v-.5)*40);return m>0?m+'ms LATE':m<0?(-m)+'ms EARLY':'ON THE BEAT'};
function hzParams(){if(S.shift)return[{n:'APPLY TO',val:()=>HZT[idx(S.hz[4],3)],turn(d){HZ.a=(HZ.a||0)+d*15;while(Math.abs(HZ.a)>=1){const s2=Math.sign(HZ.a);HZ.a-=s2;S.hz[4]=(clamp(idx(S.hz[4],3)+s2,0,2)+.5)/3}}},
    mk(S.hz,5,'STEADY KICK',v=>v>.5?'ON':'OFF'),null,null];
  return[mk(S.hz,0,'TIMING',v=>v<.004?'OFF':'±'+hzMs(v)),mk(S.hz,1,'VELOCITY',v=>v<.004?'OFF':'±'+Math.round(v*35)+'%'),mk(S.hz,2,'LAID BACK',hzLb),mk(S.hz,3,'DYNAMICS',v=>v<.004?'OFF':pct(v))]}
// one bar of sixteenths as it would play: each hit off its grid line by the timing, as tall as its velocity (drawn again every second)
function drawFeel(t){const n=16,x0=14,x1=W-14,y0=30,y1=78,st=(x1-x0)/n,now=performance.now();
  if(!HZ.pv||now-HZ.pvAt>1000){const D=[0,0],pv=[];for(let i=0;i<n;i++){const[dt,vm]=hum(hzOn(0)?0:1,i/4,i%4===0?0:-1,D);pv.push([dt,vm])}HZ.pv=pv;HZ.pvAt=now}
  const sec=60/S.bpm/4;g.strokeStyle='#2a2d33';g.lineWidth=.7;g.strokeRect(x0+.5,y0-6.5,x1-x0,y1-y0+10);
  for(let i=0;i<=n;i++){const x=x0+i*st;ln(x,y0-6,x,y1+3,i%4?'#1a1c20':'#2c2f36',.6)}
  HZ.pv.forEach(([dt,vm],i)=>{const x=clamp(x0+i*st+dt/sec*st,x0+1,x1-1),h=clamp(vm,.2,1.4)/1.4*(y1-y0),c=i%4?COL.g:COL.b;ln(x,y1,x,y1-h,c,2.2);circ(x,y1-h,1.6,c,true)});
  const on=S.hz[0]>.004||S.hz[1]>.004||S.hz[3]>.004||Math.abs(S.hz[2]-.5)>.01;
  txt(on?'FEEL ON · '+HZT[idx(S.hz[4],3)]:'FEEL OFF · ON THE GRID',x0,18,on?COL.w:COL.dim,6.5);if(!S.shift)txt('SHIFT ▸ APPLY TO · STEADY KICK',W-10,18,COL.dim,5,'right');
  txt('BAR OF 1/16 · LINES = THE GRID · HEIGHT = VELOCITY',x0,93,COL.dim,5)}
