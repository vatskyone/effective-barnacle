/* ── vintage panels (MENU › SYSTEM › DISPLAY › SYNTH SCREEN › PANEL): each engine drawn as the front panel of an old instrument,
   with framed sections, round knobs and sliders in the four knob colours, lights, and small displays that move with the sound ── */
// a smooth random wander in about −1…1, its own for each k (the panels' picture of oscillator drift)
const drf=(k,t,sp=1)=>{let v=0;for(let i=0;i<3;i++){const f=(.04+hash(k*7+i+1)*.2)*sp*(1+i*1.9);v+=Math.sin(t*f*6.2832+hash(k*13+i+3)*6.2832)/(1+i*.8)}return v/2.1};
const actV=()=>voices.filter(v=>!v.off).sort((a,b)=>a.t0-b.t0);
// a round knob: a dim 270° track, the value arc and pointer in the knob's colour, its name under it
// a slider: tick marks, a slot, the filled part and a square cap
function pslide(x,y0,y1,v,c,lb){const y=y1-(y1-y0)*clamp(v);for(let k=0;k<=4;k++){const yy=y0+(y1-y0)*k/4;ln(x-8,yy,x-5.5,yy,'#2a2d34',.6)}
  ln(x,y0,x,y1,'#2a2d34',1.6);ln(x,y,x,y1,c,1.6);g.fillStyle=c;g.fillRect(x-5,y-2.4,10,4.8);g.fillStyle='#07080a';g.fillRect(x-3.5,y-.35,7,.7);if(lb)lab(lb,x,y1+8,c,'center',4.6)}
const led=(x,y,on,c,s=3)=>{g.fillStyle=on?c:'#1c1e22';g.fillRect(x,y,s,s)};
// a panel section: a thin square frame with its name set into the top edge
function sect(x,y,w,h,ti,c=COL.dim){g.strokeStyle='#2a2d34';g.lineWidth=.7;g.strokeRect(x+.5,y+.5,w,h);
  if(ti){g.font=`4.6px ${FONT}`;g.letterSpacing='.55px';const tw=g.measureText(ti).width;g.letterSpacing='0px';g.fillStyle='#07080a';g.fillRect(x+4,y-1,tw+5,3);lab(ti,x+6.5,y+2.1,c,'left',4.6)}}
// a small keyboard whose held notes light red (folded into its range by octaves)
function kbd(x,y,w,h,lo,nw){const held=actV().map(v=>v.note),ww=w/nw,WN=[0,2,4,5,7,9,11],BN=[1,3,-1,6,8,10,-1],sp=12*Math.ceil(nw/7),hit=n=>held.some(hh=>((hh-n)%sp+sp)%sp===0);
  for(let i=0;i<nw;i++){const n=lo+12*Math.floor(i/7)+WN[i%7];g.fillStyle=hit(n)?COL.o:'#07080a';g.fillRect(x+i*ww+.3,y,ww-.6,h);g.strokeStyle='#8d9199';g.lineWidth=.5;g.strokeRect(x+i*ww+.3,y+.25,ww-.6,h-.25)}
  for(let i=0;i<nw;i++){const b=BN[i%7];if(b<0||i===nw-1)continue;const n=lo+12*Math.floor(i/7)+b;g.fillStyle=hit(n)?COL.o:'#8d9199';g.fillRect(x+(i+1)*ww-ww*.3,y,ww*.6,h*.6)}}
// a frequency response in a box (20 Hz – 20 kHz, log): fn(Hz) gives the gain; filled faintly in its colour
const FILL={[COL.o]:'rgba(255,79,62,.1)',[COL.g]:'rgba(98,208,99,.1)',[COL.b]:'rgba(77,166,242,.1)',[COL.w]:'rgba(242,242,236,.08)'};
function respPlot(x0,x1,y0,y1,fn,c,fill=true){g.beginPath();for(let i=0;i<=120;i++){const u=i/120,db=20*Math.log10(Math.max(1e-6,fn(20*1000**u))),x=x0+(x1-x0)*u,y=clamp(y0+8-db*(y1-y0-8)/36,y0,y1);i?g.lineTo(x,y):g.moveTo(x,y)}
  g.strokeStyle=c;g.lineWidth=1.2;g.stroke();if(fill){g.lineTo(x1,y1);g.lineTo(x0,y1);g.closePath();g.fillStyle=FILL[c]||'rgba(141,145,153,.08)';g.fill()}ln(x0,y1,x1,y1,'#2a2d34',.6)}
// a low-pass (24 dB unless one = 12 dB), optionally with a high-pass under it
const miniResp=(x0,x1,y0,y1,fc,q,c,hp=0,hq=.7,fill=true,one=false)=>respPlot(x0,x1,y0,y1,fr=>{let r=lpResp(fr,fc,q)*(one?1:lpResp(fr,fc,.6));if(hp){const s=hp/fr;r*=1/Math.sqrt((1-s*s)**2+(s/hq)**2)}return r},c,fill);
const bpResp=(fr,fc,q)=>{const r=fr/fc;return(r/q)/Math.sqrt((1-r*r)**2+(r/q)**2)};
const pkResp=(fr,fc,q,db)=>{const A=10**(db/40),r=fr/fc,num=Math.hypot(1-r*r,r*A/q),den=Math.hypot(1-r*r,r/(A*q));return num/den};
// a waveform over cyc cycles: fn(phase 0…1) in −1…1
const wav=(fn,x0,x1,yc,a,c,cyc=2,w=1.1)=>plot(u=>yc-clamp(fn((u*cyc)%1),-1.2,1.2)*a,x0,x1,c,w,Math.max(80,cyc*70));
const SAW=x=>1-2*x,SQR=x=>x<.5?1:-1,TRI=x=>x<.25?x*4:x<.75?2-x*4:x*4-4,SIN=x=>Math.sin(x*6.2832);
// voice lights (one per sounding note), the output in lights
const vleds=(x,y,dx=12,dy=12)=>{const n=actV().length;for(let k=0;k<8;k++){const xx=x+(k%4)*dx,yy=y+Math.floor(k/4)*dy;led(xx,yy,k<n,COL.o,5)}};
const outM=(x,y,l,n=8,dx=5.6)=>{for(let k=0;k<n;k++)led(x+k*dx,y,k<l*n*1.4,k>n*.7?COL.o:COL.w,4)};
// where a held note is in its envelope-like curve: 0…1 across T seconds (or -1 with no note)
const heldU=T=>actV().length?Math.min(1,since()/T):-1;
// CHAOS's orbit: 3000 points in screen coordinates, worked out again only when the knob moves, and while it turns at most every 60 ms; it catches up as soon as the knob rests
let CHPK=-1,CHPP=null,CHPT=-1e9,CHIM=null,CHIK=-1;function chaosPath(c){const k=Math.round(c*100),now=performance.now();if(k===CHPK||CHPP&&now-CHPT<60)return CHPP;
  let x=1,y=0,z=0,n=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const h=.01,xy=CHPP?CHPP.xy:new Float32Array(6400);
  for(let i=0;i<26000;i++){const mx=x+(-y-z)*h/2,my=y+(x+.2*y)*h/2,mz=z+(.2+z*(x-c))*h/2;x+=(-my-mz)*h;y+=(mx+.2*my)*h;z+=(.2+mz*(mx-c))*h;
    if(i>8000&&i%6===0){xy[2*n]=x;xy[2*n+1]=y;n++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
  const sc=Math.min(136/(x1-x0),56/(y1-y0)),xm=(x0+x1)/2,ym=(y0+y1)/2;for(let i=0;i<n;i++){xy[2*i]=81+(xy[2*i]-xm)*sc;xy[2*i+1]=48-(xy[2*i+1]-ym)*sc}
  CHPK=k;CHPT=now;return CHPP={xy,n}}
// stroking those 3000 crossing segments costs several milliseconds, so the orbit is drawn once into its own canvas and copied each frame until it changes
function chaosImg(){if(CHIK===CHPK&&CHIM)return CHIM;if(!CHIM){CHIM=document.createElement('canvas');CHIM.width=750;CHIM.height=395}const q=CHIM.getContext('2d'),{xy,n}=CHPP;
  q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,750,395);q.setTransform(5,0,0,5,-30,-95);q.strokeStyle='#4a4d54';q.lineWidth=.6;q.beginPath();q.moveTo(xy[0],xy[1]);for(let i=1;i<n;i++)q.lineTo(xy[2*i],xy[2*i+1]);q.stroke();CHIK=CHPK;return CHIM}
const ENGPANEL=[
 // CLUSTER: five saws fanned out by SPREAD and a sine an octave down, into a resonant 12 dB low-pass
 (t,p,l)=>{const on=actV().length>0,dc=p[0]*35;sect(6,19,112,79,'FIVE SAWS · SUB');ln(14,52,110,52,'#2a2d34',.7);
   for(let k=-2;k<=2;k++){const x=62+k*(3+p[0]*19)+drf(k+20,t,1.2)*.8,h=on?22:15;ln(x,52,x,52-h,k?COL.w:COL.b,1.4)}
   txt('−'+Math.round(2*dc)+'¢',14,59,'#8d9199',4.2);txt('+'+Math.round(2*dc)+'¢',110,59,'#8d9199',4.2,'right');
   wav(SIN,42,82,69,1+p[1]*5,COL.g,2,1);lab('−1 OCT',110,71,COL.g,'right',4);pknob(20,87,5,p[0],COL.b,'');lab('SPREAD',30.5,89,COL.b,'left',4.2);pknob(74,87,5,p[1],COL.g,'');lab('SUB',84.5,89,COL.g,'left',4.2);
   const fc=80*2**(p[2]*7.8),q=.5+p[3]*14;sect(124,19,126,79,'FILTER · 12 DB');miniResp(130,244,26,62,fc,q,COL.w,0,.7,true,true);
   txt(fc<1000?Math.round(fc)+' HZ':(fc/1000).toFixed(1)+' KHZ',244,69,COL.w,4.6,'right');pknob(160,80,6.5,p[2],COL.y,'CUTOFF');pknob(214,80,6.5,p[3],COL.o,'RESO');
   sect(256,19,72,79,'VOICES');vleds(264,28);lab('OUT',264,62,COL.dim,'left',4.4);outM(264,66,l,8,7);kbd(262,80,60,13,48,14)},
 // FM: a modulator (and a second one stacked on it) bending a sine carrier; the sidebands it makes, as the index fades with DECAY
 (t,p,l)=>{const r=FMR[idx(p[0],8)],dc=.04+p[3]*p[3]*3,u=heldU(9),I0=p[1]*p[1]*9,Ib=p[3]>=.97?I0:I0*(.12+.88*Math.exp(-(u<0?0:since())/dc)),beta=Ib/r;
   sect(6,19,96,79,'OPERATORS');const bx=(x,y,nm,c,v)=>{g.strokeStyle=c;g.lineWidth=.9;g.strokeRect(x+.5,y+.5,22,14);g.fillStyle=c;g.globalAlpha=.15+.6*v;g.fillRect(x+1,y+1,21,13);g.globalAlpha=1;txt(nm,x+11.5,y+10,c,5.5,'center')};
   bx(16,26,'M2',COL.w,p[2]);bx(16,50,'M',COL.b,Math.min(1,Ib/6));bx(64,50,'C',COL.g,actV().length?.6:.1);ln(27,41,27,49,COL.w,.8);ln(39,57,63,57,COL.b,.9);ln(75,65,75,72,COL.g,.9);lab('OUT',75,77,COL.dim,'center',4.2);
   txt('×'+r,54,36,COL.b,7,'center');lab('RATIO',54,44,COL.dim,'center',4.2);pknob(20,87,5,p[0],COL.b,'');pknob(64,87,5,p[2],COL.y,'');lab('RATIO',29,89,COL.b,'left',4);lab('STACK',73,89,COL.w,'left',4);
   sect(108,19,96,79,'INDEX');const T=Math.min(6,dc*4+.3),ex=v=>113+v*86,ey=v=>60-v*28;ln(113,60,199,60,'#2a2d34',.6);
   plot(v=>ey(p[1]*p[1]*(p[3]>=.97?1:.12+.88*Math.exp(-v*T/dc))),113,199,COL.g,1.2,90);if(u>=0){const v=Math.min(1,since()/T);circ(ex(v),ey(p[1]*p[1]*(p[3]>=.97?1:.12+.88*Math.exp(-v*T/dc))),1.8,COL.o,true)}
   txt(fsec(T)+'S',199,67,COL.dim,4.2,'right');pknob(134,80.5,6,p[1],COL.g,'INDEX');pknob(178,80.5,6,p[3],COL.o,'DECAY');
   // the sidebands: the carrier ± k × the modulator, as tall as the Bessel weights for the index now
   sect(210,19,118,79,'SIDEBANDS');const J=(k,x)=>{let s=0,f=1;for(let m=0;m<24;m++){if(m)f*=m;let d=1;for(let q=1;q<=m+k;q++)d*=q;s+=(m%2?-1:1)/(f*d)*(x/2)**(2*m+k)}return s};
   ln(216,72,322,72,'#2a2d34',.6);for(let k=-6;k<=6;k++){const fr=1+k*r;if(fr===0)continue;const x=216+(Math.log2(Math.abs(fr)*4)/Math.log2(64))*106;if(x<216||x>322)continue;const a=Math.min(1,Math.abs(J(Math.abs(k),beta)));ln(x,72,x,72-a*40,k?COL.w:COL.g,1.2)}
   lab('C',216+(Math.log2(4)/6)*106,79,COL.g,'center',4.2);lab('β '+beta.toFixed(1),322,30,COL.dim,'right',4.4);outM(216,88,l,8,7)},
 // STRINGS: the string machine
 (t,p,l)=>{const act=actV(),sn=since();
   sect(6,19,74,79,'REGISTERS');[['STRINGS',1,"8'"],['CELLO',p[2],"16'"]].forEach(([n,v,f],i)=>{const x=14+i*31,y=27,w=24,h=36;g.strokeStyle=i?COL.w:'#8d9199';g.lineWidth=.8;g.strokeRect(x+.5,y+.5,w,h);
     g.fillStyle=i?'rgba(242,242,236,.16)':'rgba(242,242,236,.08)';g.fillRect(x+1,y+1+h*(1-v),w-1,h*v);txt(f,x+w/2,y+21,i?COL.w:'#8d9199',7,'center');lab(n,x+w/2,y+h+7,i?COL.w:'#8d9199','center',4.2)});
   pknob(57,87,5,p[2],COL.y,'');lab('CELLO',45.5,89.5,COL.w,'right',4.4);
   sect(86,19,140,79,'ENSEMBLE');['I','II','III'].forEach((n,k)=>{const y=33+k*11;lab(n,92,y+2,COL.dim,'left',4.4);
     plot(u=>y-(Math.sin(u*6.2832*1.5-t*.62*6.2832+k*2.094)*3.2+Math.sin(u*6.2832*9-t*6.1*6.2832+k*2.094)*.7)*(act.length?1:.35),102,220,COL.w,1,160)});
   const ph=.5+.5*Math.sin(t*(.1+p[1]*.45)*6.2832);ln(102,72,220,72,'#2a2d34',1.4);if(p[1]>.02){const x=102+ph*118;ln(x-10,72,x+10,72,COL.g,1.4);circ(x,72,1.8,COL.g,true)}
   lab('PHASER',102,79,COL.dim,'left',4.4);pknob(163,87,5,p[1],COL.g,'');lab('PHASER',174.5,89.5,COL.g,'left',4.4);
   sect(232,19,96,79,'TONE · VIBRATO');pknob(256,40,6.5,p[0],COL.b,'TONE');pknob(304,40,6.5,p[3],COL.o,'VIBRATO');
   const d0=.35/1.6,vy=76;ln(238,vy,322,vy,'#2a2d34',.6);plot(u=>{const tt=u*1.6,dep=tt<.35?0:Math.min(1,(tt-.35)/.75)*p[3];return vy-Math.sin(u*6.2832*8)*5*dep},238,322,COL.o,1,200);
   ln(238+d0*84,vy-8,238+d0*84,vy+3,COL.dim,.6);lab('DELAY',238,90,COL.dim,'left',4.2);if(act.length){const u=Math.min(1,sn/1.6),tt=u*1.6,dep=tt<.35?0:Math.min(1,(tt-.35)/.75)*p[3];circ(238+u*84,vy-Math.sin(u*6.2832*8)*5*dep,1.6,COL.w,true)}},
 // PULSE: the 80s chorus poly
 (t,p,l)=>{const rate=.1*2**(p[2]*6.5),w0=.5-p[0]*.45,w=clamp(w0+Math.sin(t*rate*6.2832)*p[1]*.85*w0,.02,.98);
   sect(6,19,40,79,'LFO');led(30,26,Math.sin(t*rate*6.2832)>0,COL.w,4);pslide(26,36,82,p[2],COL.y,'RATE');
   sect(52,19,90,79,'DCO');pslide(72,36,82,p[0],COL.b,'WIDTH');pslide(97,36,82,p[1],COL.g,'PWM');pslide(122,36,82,p[3],COL.o,'SUB');
   sect(148,19,92,79,'WAVE');const x0=154,x1=234,cyc=3,A=10;ln(x0,46,x1,46,'#1a1c20',.6);
   g.strokeStyle=COL.b;g.lineWidth=1.4;g.beginPath();g.moveTo(x0,46+A);for(let c=0;c<cyc;c++){const x=x0+c*(x1-x0)/cyc,cw2=(x1-x0)/cyc;g.lineTo(x,46-A);g.lineTo(x+cw2*w,46-A);g.lineTo(x+cw2*w,46+A);g.lineTo(x+cw2,46+A)}g.stroke();
   if(p[3]>.02){g.save();g.beginPath();g.rect(x0,66,x1-x0,26);g.clip();g.strokeStyle=COL.o;g.lineWidth=1.1;g.beginPath();const cw2=(x1-x0)/cyc*2,B=3+p[3]*6;g.moveTo(x0,80+B);for(let c=0;c<cyc/2;c++){const x=x0+c*cw2;g.lineTo(x,80-B);g.lineTo(x+cw2/2,80-B);g.lineTo(x+cw2/2,80+B);g.lineTo(x+cw2,80+B)}g.stroke();g.restore()}
   lab('PULSE '+Math.round(w*100)+'%',x0,31,COL.b,'left',4.4);lab('SUB −1',x0,67,COL.o,'left',4.4);
   sect(246,19,82,79,'VCF · CHORUS');const env=synthP[S.slot].env,[ea,ed,es]=envVals(env),u=heldU(ea+ed*2),fe=u<0?0:since()<ea?since()/Math.max(.003,ea):es+(1-es)*Math.exp(-(since()-ea)*3/ed);
   miniResp(251,323,26,50,clamp(1800*(lastOn.f/262)**.5*(1+3.5*fe),60,18000),.8,'#8d9199',0,.7,false);lab('24 DB',251,56,COL.dim,'left',4.2);
   const cs=Math.sin(t*.5*6.2832);[['L',-1],['R',1]].forEach(([n,d],i)=>{const y=68+i*10;lab(n,251,y+2,COL.dim,'left',4.2);plot(u=>y-Math.sin(u*6.2832*3+d*cs*1.2)*2.6,259,321,COL.w,1,90)});
   led(251,88,cs>0,COL.w,3.5);lab('CHORUS',257,91.5,COL.w,'left',4.2)},
 // ORGAN: drawbars, the harmonics they make, the keys
 (t,p,l)=>{const on=actV().length>0;sect(6,19,104,79,'DRAWBARS');["16'","8'","4'",'BRIGHT'].forEach((n,i)=>{const x=22+i*24,y0=26,len=8+p[i]*44;
     g.fillStyle='#14161a';g.fillRect(x-4,y0,8,60);g.fillStyle=TC[i];g.fillRect(x-3,y0,6,len);g.fillStyle='#07080a';for(let k=1;k<=8;k++){const yy=y0+k*len/9;g.fillRect(x-3,yy,6,.5)}
     txt(''+Math.round(p[i]*8),x,y0+len+7,TC[i],5,'center');lab(n,x,95,TC[i],'center',4.4)});
   sect(116,19,122,79,'HARMONICS');const H=[[1,p[0],0],[2,p[1],1],[4,p[2],2],[3,p[3]*.5,3],[6,p[3]*.6,3],[8,p[3]*.5,3],[12,p[3]*.3,3],[16,p[3]*.2,3]],xh=h=>124+Math.log2(h)/4*104;
   ln(122,76,232,76,'#2a2d34',.6);H.forEach(([h,a,c])=>{const x=xh(h),y=76-a*42*(on?1+.04*Math.sin(t*9+h):.85);ln(x,76,x,y,TC[c],1.6);txt(''+h,x,84,'#5d6066',3.8,'center')});
   lab('× THE NOTE −1 OCT',124,93,COL.dim,'left',4);
   sect(244,19,84,79,'KEYS');vleds(252,28);lab('DETUNE 7¢',252,62,COL.dim,'left',4.2);outM(252,67,l,8,7);kbd(250,79,72,14,48,14)},
 // FOLD: a sine (and its octave) folded back on itself by a wavefolder; BIAS shifts it off centre
 (t,p,l)=>{const G=(.1+p[0]*.75)/(1+p[2]),u=heldU(2),Gn=u<0?G:G*(.6+.4*Math.exp(-since()/.5)),b=p[1]*.22,src=x=>(Math.sin(x*6.2832)+p[2]*Math.sin(x*12.566))/(1+p[2]);
   sect(6,19,72,79,'OSCILLATOR');wav(src,12,72,46,13,COL.w,2,1.1);ln(12,46,72,46,'#1a1c20',.6);pknob(42,80.5,6,p[2],COL.y,'OCTAVE');
   sect(84,19,110,79,'FOLDER');const fx=v=>Math.sin(v*4.5*Math.PI),X0=90,X1=188,yc=50;ln(X0,yc,X1,yc,'#1a1c20',.6);ln((X0+X1)/2,26,(X0+X1)/2,74,'#1a1c20',.6);
   plot(v=>yc-fx(v*2-1)*20,X0,X1,'#5d6066',1,200);const lo=clamp(b-Gn,-1,1),hi=clamp(b+Gn,-1,1);plot(v=>yc-fx(lo+(hi-lo)*v)*20,X0+(lo+1)/2*(X1-X0),X0+(hi+1)/2*(X1-X0),COL.b,1.6,100);
   pknob(116,80.5,6,p[0],COL.b,'FOLD');pknob(162,80.5,6,p[1],COL.g,'BIAS');
   sect(200,19,128,79,'LOW-PASS GATE');const fc=300*2**(p[3]*6);wav(x=>fx(Gn*src(x)+b),206,322,46,15,COL.o,2,1.2);ln(206,46,322,46,'#1a1c20',.6);
   txt(fc<1000?Math.round(fc)+' HZ':(fc/1000).toFixed(1)+' KHZ',322,69,COL.dim,4.4,'right');pknob(264,80.5,6,p[3],COL.o,'TONE')},
 // HERO: the gritty mono lead
 (t,p,l)=>{const sn=since(),kt=(lastOn.f/262)**.5;
   sect(6,19,72,79,'VCO 1 + 2');const ph=t*(.2+p[0]*1.6)+drf(3,t)*.4;plot(u=>34-(1-2*((u*2.5)%1))*6,12,72,'#8d9199',1,240);plot(u=>52-(1-2*(((u*2.5+ph)%1+1)%1))*6,12,72,COL.b,1.1,240);
   pknob(42,82,6,p[0],COL.b,'');lab('DETUNE',55.5,84,COL.b,'left',4.6);
   sect(84,19,128,79,'HP · LP FILTERS');const fh=110*(1+p[1]*2)*kt,fl2=900*2**(p[1]*3.5)*kt,q=2+p[1]*6,x0=90,x1=206,yb=46;
   g.beginPath();for(let i=0;i<=140;i++){const u=i/140,fr=40*500**u,s1=fh/fr,r=1/Math.sqrt((1-s1*s1)**2+(s1/(1.2+p[1]*3))**2)*lpResp(fr,fl2,q),db=20*Math.log10(r),x=x0+(x1-x0)*u,y=clamp(yb-db*.55,25,66);i?g.lineTo(x,y):g.moveTo(x,y)}
   g.strokeStyle=COL.g;g.lineWidth=1.3;g.stroke();g.lineTo(x1,66);g.lineTo(x0,66);g.closePath();g.fillStyle='rgba(98,208,99,.1)';g.fill();ln(x0,66,x1,66,'#2a2d34',.6);
   lab('HP '+Math.round(fh)+' HZ',x0,72.5,COL.dim,'left',4.2);lab('LP '+Math.round(fl2)+' HZ',x1,72.5,COL.dim,'right',4.2);pknob(148,84,6,p[1],COL.g,'');lab('BRIGHT',161.5,86,COL.g,'left',4.6);
   sect(218,19,52,79,'GLIDE');const gt=p[2]*p[2]*.5;plot(u=>{const k=gt>.003?Math.min(1,u*.5/gt):1;return 50-(1-Math.exp(-k*4))*16},223,265,COL.w,1.2,60);pknob(244,80,6.5,p[2],COL.y,'GLIDE');
   sect(276,19,52,79,'VIBRATO');plot(u=>{const tt=u*1.4,dep=tt<.25?0:Math.min(1,(tt-.25)/.5)*p[3];return 42-Math.sin(u*6.2832*7)*7*dep},281,323,COL.o,1.1,120);pknob(302,80,6.5,p[3],COL.o,'VIBRATO');
   if(actV().length){const u=Math.min(1,sn/1.4);circ(281+u*42,42,1.4,COL.w,true)}},
 // STORM: noise through a resonator at the note, swept down from above as it starts, with a sine at the note under it
 (t,p,l)=>{const f=lastOn.f,tf=f*(1+p[1]*3),Q=2+p[0]*70,sw=.05+p[3]*.6,u=heldU(sw),fc=u<0||since()>sw?tf:tf*(1+p[3]*8)*(1/(1+p[3]*8))**(since()/sw);
   sect(6,19,66,79,'NOISE');for(let k=0;k<90;k++){const x=12+hash(k+Math.floor(t*30)*91)*54,y=26+hash(k*3+Math.floor(t*30)*7)*44;g.fillStyle=k%3?'#8d9199':COL.w;g.fillRect(x,y,.9,.9)}lab('WHITE',39,80,COL.dim,'center',4.2);outM(12,88,l,8,7);
   sect(78,19,140,79,'RESONATOR');respPlot(84,212,26,64,fr=>bpResp(fr,fc,Q)*(1+Q*.02),COL.b);txt(Math.round(fc)+' HZ',212,71,COL.b,4.6,'right');pknob(110,80.5,6,p[0],COL.b,'RESO');pknob(162,80.5,6,p[1],COL.g,'COLOR');
   sect(224,19,104,79,'SWEEP · TONE');const T=sw*1.5,ey=v=>56-v*24;plot(v=>{const tt=v*T;return ey(tt<sw?1-tt/sw:0)},230,322,COL.o,1.2,80);ln(230,56,322,56,'#2a2d34',.6);
   if(u>=0){const v=Math.min(1,since()/T),tt=v*T;circ(230+v*92,ey(tt<sw?1-tt/sw:0),1.8,COL.w,true)}txt(fsec(sw)+'S',322,64,COL.dim,4.2,'right');pknob(252,80.5,6,p[2],COL.y,'TONE');pknob(300,80.5,6,p[3],COL.o,'SWEEP')},
 // NEON: seven saws, detuned and spread across the stereo field, between a high-pass at the note and a low-pass
 (t,p,l)=>{const on=actV().length>0,dt=2+Math.pow(p[0],1.6)*90;sect(6,19,150,79,'SEVEN SAWS');ln(14,52,148,52,'#2a2d34',.6);lab('L',14,30,COL.dim,'left',4.2);lab('R',148,30,COL.dim,'right',4.2);
   neonD.forEach((k,i)=>{const side=i!==3,a=side?.12+p[1]*.2:.45-p[1]*.2,x=81+(side?k*p[2]:0)*60+drf(i+30,t)*1.2,h=(10+a*60)*(on?1:.7);ln(x,52,x,52-h,side?COL.w:COL.b,1.3);
     txt((k*dt>0?'+':k*dt<0?'−':'')+Math.round(Math.abs(k*dt)),27+i*18,61,i===3?COL.b:'#5d6066',3.6,'center')});lab('CENTS',81,68,COL.dim,'center',3.8);
   pknob(36,85,5.5,p[0],COL.b,'');lab('DETUNE',36,98.5,COL.b,'center',4.2);pknob(81,85,5.5,p[1],COL.g,'');lab('MIX',81,98.5,COL.g,'center',4.2);pknob(126,85,5.5,p[2],COL.y,'');lab('WIDTH',126,98.5,COL.w,'center',4.2);
   sect(162,19,100,79,'FILTER · 24 DB');const fc=200*2**(p[3]*6.6);miniResp(168,256,26,62,fc,.6,COL.o,lastOn.f*.7,.5,true,false);txt(fc<1000?Math.round(fc)+' HZ':(fc/1000).toFixed(1)+' KHZ',256,69,COL.o,4.6,'right');pknob(212,80,6.5,p[3],COL.o,'CUTOFF');
   sect(268,19,60,79,'VOICES');vleds(276,28);outM(276,62,l,8,5.6);kbd(274,78,48,14,48,14)},
 // LADDER: the three-oscillator mono
 (t,p,l)=>{const act=actV(),s=since(),f=lastOn.f,base=40*2**(p[0]*8.5)*Math.sqrt(f/220),pk=Math.min(18000,base*2**(p[2]*5)),dec=.08+p[2]*.5,fc=Math.min(18000,base+(pk-base)*Math.exp(-s*3/dec));
   const W3=[x=>1-2*x,x=>1-2*x,x=>x<.5?1:-1];['OSC 1','OSC 2','OSC 3'].forEach((n,i)=>{const y=21+i*26;sect(6,y,52,21,n);
     plot(u=>y+12-W3[i](((u*(i===2?1:2))%1))*4.5,11,35,TC[i],1,60);const c=drf(i+1,t)*4;ln(39,y+12,54,y+12,'#2a2d34',.8);ln(46.5,y+9,46.5,y+15,'#3a3d44',.6);
     ln(46.5+c*1.8,y+8.5,46.5+c*1.8,y+15.5,TC[i],1.2);txt((c>=0?'+':'−')+Math.abs(c).toFixed(1)+'¢',46.5,y+20,'#8d9199',3.8,'center')});
   [31.5,57.5,83.5].forEach(y=>{ln(58,y,66,y,'#3a3d44',.7);ln(66,y,66,57.5,'#3a3d44',.7)});ln(66,57.5,72,57.5,'#3a3d44',.7);
   sect(72,44,30,27,'DRIVE');plot(u=>{const x=u*2-1;return 58.5-Math.tanh(x*2.4)*7},76,98,COL.w,1,40);ln(102,57.5,110,57.5,'#3a3d44',.7);
   sect(110,19,104,79,'FILTER · 24 DB');{const x0=115,x1=209,y0=26,y1=60;g.beginPath();for(let i=0;i<=120;i++){const u=i/120,fr=20*1000**u,db=20*Math.log10(lpResp(fr,fc,.6)*lpResp(fr,fc,.5+p[1]*p[1]*22))-p[1]*8,x=x0+(x1-x0)*u,y=clamp(y0+8-db*(y1-y0-8)/36,y0,y1);i?g.lineTo(x,y):g.moveTo(x,y)}
     g.strokeStyle=COL.o;g.lineWidth=1.2;g.stroke();g.lineTo(x1,y1);g.lineTo(x0,y1);g.closePath();g.fillStyle='rgba(255,79,62,.1)';g.fill();ln(x0,y1,x1,y1,'#2a2d34',.6);txt(Math.round(fc)+' HZ',x1,y1+7,COL.o,4.6,'right');
     if(p[1]>.85)lab('WHISTLE',x0,y0+4,COL.g,'left',4.2)}
   pknob(136,80,6.5,p[0],COL.b,'CUTOFF');pknob(186,80,6.5,p[1],COL.g,'EMPHASIS');ln(214,57.5,220,57.5,'#3a3d44',.7);
   sect(220,19,54,79,'CONTOUR');plot(u=>{const tt=u*1.2;return 56-(tt<.02?tt/.02:.25+.75*Math.exp(-(tt-.02)/dec*1.5))*26},225,269,COL.w,1.2,80);ln(225,56,269,56,'#2a2d34',.6);
   if(act.length){const u=Math.min(1,s/1.2),tt=u*1.2;circ(225+u*44,56-(tt<.02?tt/.02:.25+.75*Math.exp(-(tt-.02)/dec*1.5))*26,1.8,COL.o,true)}pknob(247,80,6.5,p[2],COL.y,'CONTOUR');
   sect(280,19,48,79,'GLIDE');const gt=p[3]*p[3]*.8;plot(u=>{const k=gt>.003?Math.min(1,u*.6/gt):1;return 50-(1-Math.exp(-k*4))*16},285,323,COL.o,1.2,60);ln(285,50,285,34,'#2a2d34',.5);
   pknob(304,80,6.5,p[3],COL.o,'GLIDE')},
 // ORBIT: sci-fi brass
 (t,p,l)=>{const act=actV(),sn=since(),sw=orbSw(p[0]),T=Math.max(2,sw*1.6),e=tt=>{const r=1-Math.exp(-tt/(sw/3));return tt<sw?r:r*(1-.08*(.5-.5*Math.cos((tt-sw)*.45*6.2832)))};
   sect(6,19,128,79,'SWELL');for(let k=0;k<14;k++)g.fillStyle='rgba(242,242,236,.2)',g.fillRect(12+hash(k+40)*116,25+hash(k+60)*34,.8,.8);
   const ex=u=>12+u*116,ey=v=>60-v*30;ln(12,60,128,60,'#2a2d34',.6);for(let k=0;k<=4;k++){const x=ex(k/4);ln(x,60,x,62,'#2a2d34',.6)}
   plot(u=>ey(e(u*T)),12,128,COL.b,1.3,160);txt('0',12,67.5,COL.dim,4.2);txt(fsec(T)+'S',128,67.5,COL.dim,4.2,'right');
   if(act.length){const u=Math.min(1,sn/T);circ(ex(u),ey(e(u*T)),2,COL.o,true)}pknob(36,82,6,p[0],COL.b,'');lab('SWELL',49.5,80,COL.b,'left',4.6);txt(fsec(sw)+' S',48,88,'#8d9199',4.6);
   sect(140,19,74,79,'OSC L · R');const sp=4+p[2]*18,cx=177;ln(cx-24,44,cx+24,44,'#2a2d34',.7);lab('L',cx-28,46,COL.dim,'right',4.4);lab('R',cx+28,46,COL.dim,'left',4.4);
   [-1,1].forEach((d,k)=>{const x=cx+d*sp+drf(k+5,t,1.4)*4;ln(x,38,x,50,COL.w,1);circ(x,44,2.2,COL.w,true)});
   plot(u=>30-Math.sin(u*6.2832*3+t*1.5)*3,147,207,'#8d9199',.9,90);plot(u=>58-Math.sin(u*6.2832*3+t*1.5+drf(2,t)*3)*3,147,207,'#8d9199',.9,90);pknob(177,82,6,p[2],COL.y,'');lab('DETUNE',177,96,COL.w,'center',4.6);
   sect(220,19,108,79,'FILTER');const hz=20*2**(p[3]*5.3),fc=Math.min(16000,300*(1+(act.length?e(sn):0)*(1+p[1]*p[1]*24)));
   miniResp(225,323,26,60,fc,1.4,COL.g,hz,.8);pknob(248,82,6,p[1],COL.g,'');lab('BITE',259.5,84,COL.g,'left',4.6);
   pknob(292,82,6,p[3],COL.o,'');lab('HPF',303.5,84,COL.o,'left',4.6)},
 // VELVET: two drifting saws spread left and right and a sub saw, through a soft filter that swells open
 (t,p,l)=>{const on=actV().length>0,dt=3+p[1]*16,base=120*2**(p[0]*6),sw=.15+p[2]*p[2]*2.6,T=sw*2.2,cut=tt=>tt<sw?base*(.5+2.5*tt/sw):base*1.8+base*1.2*Math.exp(-(tt-sw)/(sw*.6));
   sect(6,19,96,79,'OSC L · R · SUB');const cx=54,sp=p[3]*30;ln(14,40,94,40,'#2a2d34',.6);lab('L',14,47,COL.dim,'left',4.2);lab('R',94,47,COL.dim,'right',4.2);
   [-1,1].forEach((d,k)=>{const x=cx+d*sp+d*drf(k+40,t,.9)*(dt/19)*3;ln(x,32,x,48,COL.g,1.1);circ(x,40,2,COL.g,true)});lab(Math.round(2*dt)+'¢ APART',cx,30,COL.dim,'center',4);
   wav(SAW,14,94,62,4,'#8d9199',4,.9);lab('SUB −1 OCT',14,72,'#8d9199','left',4);pknob(32,87,5,p[1],COL.g,'');lab('DETUNE',42.5,89,COL.g,'left',4);pknob(74,87,5,p[3],COL.o,'');lab('SPREAD',84.5,89,COL.o,'left',4);
   sect(108,19,128,79,'FILTER SWELL · 24 DB');const ey=v=>64-clamp(Math.log2(v/base*2)/3.5,0,1)*36;ln(114,64,230,64,'#2a2d34',.6);plot(u=>ey(cut(u*T)),114,230,COL.w,1.3,120);
   if(on){const u=Math.min(1,since()/T);circ(114+u*116,ey(cut(u*T)),2,COL.o,true)}txt(fsec(T)+'S',230,71,COL.dim,4.2,'right');pknob(142,86,5.5,p[0],COL.b,'');lab('WARMTH',153.5,88,COL.b,'left',4.2);pknob(196,86,5.5,p[2],COL.y,'');lab('SWELL',207.5,88,COL.w,'left',4.2);
   sect(242,19,86,79,'VOICES');vleds(250,28,13,12);lab('OUT',250,62,COL.dim,'left',4.2);outM(250,66,l,8,7.5);kbd(248,79,74,14,48,14)},
 // BRASS: the big classic poly
 (t,p,l)=>{const act=actV(),sn=since(),at=.02+p[1]*p[1]*1.5,env=tt=>tt<at?tt/at:.55+.45*Math.exp(-(tt-at)/.35),e=act.length?env(sn):0,T=Math.max(1.4,at*1.8);
   sect(6,19,76,79,'VCO A + B');const ph=t*(.15+p[2]*1.4)+drf(1,t)*.5;
   plot(u=>{const x=(u*3)%1;return 34-(1-2*x)*6},20,76,'#8d9199',1,300);plot(u=>{const x=((u*3+ph)%1+1)%1;return 51-(1-2*x)*6},20,76,COL.w,1.1,300);
   lab('A',12,36,'#8d9199','left',4.2);lab('B',12,53,COL.w,'left',4.2);pknob(44,74,6.5,p[2],COL.y,'DETUNE');
   sect(88,19,96,79,'FILTER · 24 DB');const fb=Math.max(90,lastOn.f*(.8+p[3]*3)),fc=Math.min(16000,fb*(1.5+p[0]*p[0]*10)**e);
   miniResp(93,179,26,58,fc,.8+p[0]*1.4,COL.o);pknob(113,77,6.5,p[3],COL.o,'TONE');pknob(158,77,6.5,p[0],COL.b,'BITE');
   sect(190,19,72,79,'ENVELOPE');const ex=u=>195+u*62,ey=v=>56-v*24;
   plot(u=>ey(env(u*T)),195,257,COL.g,1.2,80);ln(195,56,257,56,'#2a2d34',.6);if(act.length){const u=Math.min(1,sn/T);circ(ex(u),ey(env(u*T)),1.8,COL.o,true)}
   pknob(226,77,6.5,p[1],COL.g,'SWELL');
   sect(268,19,60,79,'VOICES');for(let k=0;k<8;k++){const x=276+(k%4)*12,y=29+Math.floor(k/4)*12;led(x,y,k<act.length,COL.o,5);txt(''+(k+1),x+2.5,y+11,'#5d6066',3.8,'center')}
   lab('OUT',276,67,COL.dim,'left',4.4);outM(276,72,l,8,5.6);kbd(274,82,48,12,48,14)},
 // AURORA: drifting space
 (t,p,l)=>{const brR=.04*2**(p[3]*3);
   sect(6,19,114,79,'DRIFT');[0,1].forEach(k=>{const cx=34+k*58,cy=62,r=24,d=drf(k+4,t,.8)*p[0]*1.6,a=-Math.PI/2+clamp(d,-1,1)*.9,ct=clamp(d,-1,1)*(4+p[0]*6);rigidAt(cx,cy,1.12,()=>{txt((ct>=0?'+':'−')+Math.abs(ct).toFixed(1)+'¢',cx,cy+21,'#8d9199',4.4,'center');g.strokeStyle='#8d9199';g.lineWidth=.8;g.beginPath();g.arc(cx,cy,r,-Math.PI/2-.95,-Math.PI/2+.95);g.stroke();
     for(let j=-4;j<=4;j++){const aa=-Math.PI/2+j/4*.9,r0=j%2?r-2.5:r-4;ln(cx+Math.cos(aa)*r0,cy+Math.sin(aa)*r0,cx+Math.cos(aa)*r,cy+Math.sin(aa)*r,j?'#8d9199':COL.w,.7)}
     ln(cx,cy,cx+Math.cos(a)*(r-1),cy+Math.sin(a)*(r-1),COL.b,1.2);circ(cx,cy,1.8,COL.w,true);txt('−',cx-r+2,cy+4,COL.dim,5,'center');txt('+',cx+r-2,cy+4,COL.dim,5,'center');lab('OSC '+(k+1),cx,cy+12,COL.dim,'center',4.4)},-4)});
   sect(126,19,108,79,'BREATH');for(let k=0;k<24;k++){g.fillStyle='rgba(242,242,236,.3)';g.fillRect(131+hash(k+20)*98,25+hash(k+30)*40,.8,.8)}
   const T=1/brR*1.25;plot(u=>58-(.5+.5*Math.sin((u*T)*brR*6.2832-1.2))*26*(.35+p[2]*.65),131,229,COL.w,1.2,120);const u0=((t*brR)%1.25)/1.25;circ(131+u0*98,58-(.5+.5*Math.sin(u0*T*brR*6.2832-1.2))*26*(.35+p[2]*.65),2,COL.o,true);
   for(let k=0;k<40;k++){const x=131+hash(k+50)*98,y=72+((t*6*(.3+hash(k+3))+hash(k+5)*12)%12);g.fillStyle='rgba(242,242,236,.45)';g.fillRect(x,y,.8,.8)}
   lab('AIR',131,92,COL.dim,'left',4.2);txt(brR.toFixed(2)+' HZ',229,92,COL.dim,4.4,'right');
   sect(240,19,88,79,'SPACE');pknob(262,38,6.5,p[0],COL.b,'ENSEMBLE');pknob(306,38,6.5,p[1],COL.g,'OCTAVE');pknob(262,74,6.5,p[2],COL.y,'BRIGHT');pknob(306,74,6.5,p[3],COL.o,'SPEED')},
 // ACID: one saw into a squelchy 24 dB filter that the accent hits hard, then drive
 (t,p,l)=>{const f=lastOn.f,base=60*2**(p[0]*7)*(f/110)**.3,pk=Math.min(18000,base*2**(1+p[2]*5.5)),dec=.04+p[3]*p[3]*1.2,u=heldU(1),fc=u<0?base:Math.min(18000,base+(pk-base)*Math.exp(-since()*3/dec));
   sect(6,19,60,79,'VCO');wav(SAW,12,60,44,10,COL.w,3,1.1);ln(12,44,60,44,'#1a1c20',.6);const sl=actV().length>1;led(12,66,sl,COL.o,4);lab('SLIDE',19,69.5,sl?COL.o:COL.dim,'left',4.2);led(12,76,u>=0&&since()<.12,COL.g,4);lab('TRIG',19,79.5,COL.dim,'left',4.2);
   sect(72,19,126,79,'FILTER · 24 DB');miniResp(78,192,26,62,fc,2+p[1]*p[1]*24,COL.b);txt(Math.round(fc)+' HZ',192,69,COL.b,4.6,'right');pknob(108,80,6.5,p[0],COL.b,'CUTOFF');pknob(162,80,6.5,p[1],COL.g,'RESO');
   sect(204,19,72,79,'ENVELOPE');const T=Math.max(.3,dec*2.5),ey=v=>58-v*28;plot(v=>ey(Math.exp(-v*T*3/dec)*(.3+p[2]*.7)),210,270,COL.w,1.2,70);ln(210,58,270,58,'#2a2d34',.6);
   if(u>=0){const v=Math.min(1,since()/T);circ(210+v*60,ey(Math.exp(-v*T*3/dec)*(.3+p[2]*.7)),1.8,COL.o,true)}pknob(222,82,5.5,p[2],COL.y,'');lab('ENV MOD',222,96.5,COL.w,'center',4.2);pknob(256,82,5.5,p[3],COL.o,'');lab('DECAY',256,96.5,COL.o,'center',4.2);
   sect(282,19,46,79,'DRIVE');plot(v=>{const x=v*2-1;return 44-Math.tanh(x*4)*12},288,322,COL.o,1.1,50);ln(288,44,322,44,'#1a1c20',.6);for(let k=0;k<6;k++)led(290+k*5.5,70,k<l*8,k>3?COL.o:COL.w,4)},
 // HOOVER: five oscillators that dive up into the note, a thick chorus, and a dive down on release
 (t,p,l)=>{const dv=p[0]*p[0]*1.6,dt=10+p[1]*40,rt=.06+p[0]*.25,u=heldU(rt*3);
   sect(6,19,112,79,'PITCH DIVE');const T=rt*3+.2,ey=v=>40+v*26,cur=tt=>tt<rt?dv*(1-tt/rt)**2:0;ln(12,40,112,40,'#2a2d34',.6);plot(v=>ey(cur(v*T)/1.6),12,112,COL.b,1.3,80);
   if(u>=0){const v=Math.min(1,since()/T);circ(12+v*100,ey(cur(v*T)/1.6),1.8,COL.o,true)}lab(dv<.005?'NO DIVE':'−'+dv.toFixed(1)+' OCT',12,30,COL.b,'left',4.4);txt(fsec(rt)+'S',112,30,COL.dim,4.2,'right');pknob(60,80.5,6,p[0],COL.b,'DIVE');
   sect(124,19,96,79,'OSCILLATORS');[['8\'',-1],['8\'',1],['16\'',-.6],['16\'',.7],['4\'',0]].forEach(([n,k],i)=>{const y=29+i*8.5,x=172+k*dt*.45;ln(132,y,212,y,'#1c1e22',.6);circ(x,y,1.8,i===4?COL.w:COL.g,true);lab(n,130,y+1.6,COL.dim,'left',3.8)});
   pknob(172,80.5,6,p[1],COL.g,'DETUNE');
   sect(226,19,102,79,'CHORUS · TONE');[0,1].forEach(i=>{const y=36+i*12;lab(i?'R':'L',232,y+2,COL.dim,'left',4.2);plot(v=>y-Math.sin(v*6.2832*2+t*(.6+i*.27)*6.2832)*3*p[2],240,322,COL.w,1,80)});
   const fc=800*2**(p[3]*4.3);txt(fc<1000?Math.round(fc)+' HZ':(fc/1000).toFixed(1)+' KHZ',322,66,COL.dim,4.2,'right');pknob(252,80.5,6,p[2],COL.y,'CHORUS');pknob(300,80.5,6,p[3],COL.o,'TONE')},
 // PLUCK: a plucked string (BRIGHT, PICK point, DECAY) on a wooden body
 (t,p,l)=>{const dec=.35+p[1]*p[1]*3.65,u=heldU(dec),a=u<0?0:Math.exp(-since()*3/dec),pp=.05+p[3]*.42;
   sect(6,19,146,79,'STRING');const x0=16,x1=142,yc=48;ln(x0,yc-8,x0,yc+8,COL.w,1.4);ln(x1,yc-8,x1,yc+8,COL.w,1.4);
   plot(v=>{let y=0;for(let h=1;h<=1+Math.round(p[0]*6);h++)y+=Math.sin(h*Math.PI*pp)/h*Math.sin(h*Math.PI*v)*Math.cos(t*(14+h*9)+h);return yc-y*a*12},x0,x1,COL.w,1.2,160);
   const px=x0+(x1-x0)*pp;ln(px,yc+10,px,yc+15,COL.o,1.2);pknob(30,86,5,p[0],COL.b,'');lab('BRIGHT',40.5,88,COL.b,'left',4);pknob(104,86,5,p[3],COL.o,'');lab('PICK',114.5,88,COL.o,'left',4);
   sect(158,19,96,79,'BODY');respPlot(164,248,26,60,fr=>pkResp(fr,105,1.4,7*p[2])*pkResp(fr,215,1.2,5*p[2])*pkResp(fr,2600,.9,3*p[2])*lpResp(fr,2500+p[0]*12000,.5),COL.w);pknob(206,80,6.5,p[2],COL.y,'BODY');
   sect(260,19,68,79,'DECAY');const ey=v=>58-v*28;plot(v=>ey(Math.exp(-v*3)),266,322,COL.g,1.2,60);ln(266,58,322,58,'#2a2d34',.6);if(u>=0)circ(266+Math.min(1,since()/dec)*56,ey(a),1.8,COL.o,true);
   txt(fsec(dec)+'S',322,66,COL.dim,4.2,'right');pknob(294,80.5,6,p[1],COL.g,'DECAY')},
 // TINE: an electric piano: tine and tone bar, the pickup that drives, and a tremolo that swings left and right
 (t,p,l)=>{const u=heldU(2),a=u<0?0:Math.exp(-since()/1.2);
   sect(6,19,116,79,'TINE · TONE BAR');ln(16,36,92,36,COL.w,2);ln(16,46,92+Math.sin(t*60)*a*1.5,46,COL.b,1);ln(16,33,16,49,'#8d9199',2.5);
   plot(v=>46-Math.sin(v*Math.PI/2)*Math.sin(t*70)*a*4*(.4+p[1]),16,96,COL.g,1,40);lab('1:1',16,62,COL.b,'left',4.2);lab('×14',96,62,COL.g,'right',4.2);
   pknob(36,80.5,6,p[0],COL.b,'BARK');pknob(80,80.5,6,p[1],COL.g,'TINE');
   sect(128,19,92,79,'PICKUP');g.strokeStyle='#8d9199';g.lineWidth=1;g.strokeRect(140.5,40.5,18,10);ln(149.5,36,149.5,40,COL.g,1.4);plot(v=>{const x=v*2-1;return 46-Math.tanh(x*(1+p[0]*2))*10},168,212,COL.w,1,50);
   const fc=700*2**(p[3]*4.3);txt(fc<1000?Math.round(fc)+' HZ':(fc/1000).toFixed(1)+' KHZ',212,30,COL.dim,4.2,'right');pknob(174,80.5,6,p[3],COL.o,'TONE');
   sect(226,19,102,79,'TREMOLO');const s=Math.sin(t*4.3*6.2832)*p[2];g.globalAlpha=.3+.7*clamp(.5-s);led(244,40,true,COL.w,8);g.globalAlpha=.3+.7*clamp(.5+s);led(300,40,true,COL.w,8);g.globalAlpha=1;
   lab('L',248,56,COL.dim,'center',4.2);lab('R',304,56,COL.dim,'center',4.2);lab('4.3 HZ',276,46,COL.dim,'center',4.2);pknob(276,80.5,6,p[2],COL.y,'TREMOLO')},
 // BOOM: a sub sine that drops into its pitch (PUNCH) or glides, driven for small speakers, then a low-pass
 (t,p,l)=>{const pt=.015+p[0]*.07,u=heldU(.4);
   sect(6,19,110,79,'PITCH');const T=.4,ey=v=>64-v*34,cur=tt=>tt<pt?p[0]*2.4*(1-tt/pt):0;ln(12,64,110,64,'#2a2d34',.6);plot(v=>ey(cur(v*T)/2.4),12,110,COL.b,1.3,80);
   if(u>=0){const v=Math.min(1,since()/T);circ(12+v*98,ey(cur(v*T)/2.4),1.8,COL.o,true)}lab(p[0]<.005?'NO DROP':'+'+(p[0]*2.4).toFixed(1)+' OCT',12,30,COL.b,'left',4.4);pknob(36,86,5.5,p[0],COL.b,'');lab('PUNCH',47.5,88,COL.b,'left',4.2);
   pknob(82,86,5.5,p[2],COL.y,'');lab('GLIDE',92.5,88,COL.w,'left',4.2);
   sect(122,19,88,79,'DRIVE');const k=1+p[1]*p[1]*8;plot(v=>{const x=v*2-1;return 48-Math.tanh(x*k*1.2)/Math.tanh(k*1.2)*16},130,202,COL.g,1.2,60);ln(130,48,202,48,'#1a1c20',.6);pknob(166,80.5,6,p[1],COL.g,'DRIVE');
   sect(216,19,112,79,'SUB');const k2=1+p[1]*p[1]*8;wav(x=>Math.tanh(Math.sin(x*6.2832)*k2)/Math.tanh(k2),222,322,46,14,COL.o,2,1.5);ln(222,46,322,46,'#1a1c20',.6);
   const fc=140*2**(p[3]*6.2);txt(Math.round(Math.min(12000,fc))+' HZ',322,30,COL.dim,4.2,'right');led(222,82,true,COL.o,4);lab('MONO',229,85.5,COL.dim,'left',4.2);pknob(290,80.5,6,p[3],COL.o,'TONE')},
 // MALLET: a struck bar (wood, metal, glass), its four partials, each fading at its own rate, and the vibraphone's motor
 (t,p,l)=>{const m=p[0],SETS=[[[1,3.99,10.65,0],[1,.32,.1,0],.45],[[1,4,10.1,16.6],[1,.28,.14,.05],2.6],[[1,2.76,5.4,8.93],[1,.5,.35,.2],1.7]],k=m<.5?0:1,uu=m<.5?m*2:(m-.5)*2,A=SETS[k],B=SETS[k+1],
     dec=(A[2]+(B[2]-A[2])*uu)*(.25+p[2]*1.75),u=heldU(dec),el=u<0?0:since(),nm=m<.3?'WOOD':m<.7?'METAL':'GLASS';
   sect(6,19,116,79,'BAR · '+nm);const bx0=18,bx1=110,by=44,a0=u<0?0:Math.exp(-el*3/dec);g.fillStyle=m<.3?'#3a2c22':m<.7?'#4a4d54':'#2a3a44';g.fillRect(bx0,by-5,bx1-bx0,10);
   plot(v=>by-Math.sin(v*Math.PI)*Math.sin(t*50)*a0*4,bx0,bx1,COL.w,1,60);[.224,.776].forEach(n=>ln(bx0+n*(bx1-bx0),by+7,bx0+n*(bx1-bx0),by+11,'#8d9199',1));
   pknob(36,80.5,6,p[0],COL.b,'MATERIAL');pknob(92,80.5,6,p[1],COL.g,'HARDNESS');
   sect(128,19,110,79,'PARTIALS');ln(134,70,232,70,'#2a2d34',.6);for(let i=0;i<4;i++){const r=A[0][i]+(B[0][i]-A[0][i])*uu,am=(A[1][i]+(B[1][i]-A[1][i])*uu)*(i?.4+p[1]*1.2:1);if(am<.005||!r)continue;
     const x=134+Math.log2(r)/Math.log2(17)*94,e=u<0?.35:Math.exp(-el*3*(1+i*1.6)/dec);ln(x,70,x,70-Math.min(1,am)*38,'#2a2d34',1.6);ln(x,70,x,70-Math.min(1,am)*38*e,TC[i],1.6);txt('×'+r.toFixed(r<10?2:1),x,78,'#5d6066',3.6,'center')}
   pknob(184,88,5,p[2],COL.y,'');lab('DECAY',194.5,90,COL.w,'left',4.2);
   sect(244,19,84,79,'MOTOR');const rot=t*5.5*6.2832*(p[3]>.02?1:0);circ(286,48,14,'#4a4d54');ln(286,48,286+Math.cos(rot)*13,48+Math.sin(rot)*13,COL.o,1.4);ln(286,48,286-Math.cos(rot)*13,48-Math.sin(rot)*13,COL.o,1.4);circ(286,48,2,COL.w,true);
   lab(p[3]>.02?'5.5 HZ':'OFF',286,70,COL.dim,'center',4.2);pknob(286,86,5.5,p[3],COL.o,'');lab('TREMOLO',297.5,88,COL.o,'left',4)},
 // GRAIN: tiny pieces of a sound (this slot's sample, or a built-in texture) sprayed around a point and played over each other; the dots are the grains playing now
 (t,p,l)=>{const pk=grainPk(),size=.02+p[1]*p[1]*.42,rate=4+p[2]*p[2]*56,now=performance.now(),live=GRV.filter(q=>now>=q.at&&now<=q.at+q.d);
   sect(6,19,160,79,slotSmp[S.slot]?'SOURCE · SAMPLE':'SOURCE · TEXTURE');const x0=12,x1=160,yc=46;penOff(()=>{for(let i=0;i<160;i+=2){const x=x0+i/160*(x1-x0),h=Math.max(.4,pk[i]*16);ln(x,yc-h,x,yc+h,LC.dv3,.75)}})
   const px=x0+p[0]*(x1-x0),sw=p[3]*.175*(x1-x0),a0=Math.max(x0,px-sw),a1=Math.min(x1,px+sw);g.fillStyle='rgba(98,208,99,.12)';g.fillRect(a0,26,Math.max(.8,a1-a0),40);ln(px,24,px,68,COL.b,1.2);
   live.forEach(q=>{const a=(now-q.at)/q.d;g.globalAlpha=Math.sin(a*Math.PI);g.fillStyle=COL.w;g.fillRect(x0+q.u*(x1-x0)-.8,yc-14+a*28,1.6,1.6)});g.globalAlpha=1;
   pknob(30,87,5,p[0],COL.b,'');lab('POSITION',40.5,89,COL.b,'left',4);pknob(108,87,5,p[3],COL.o,'');lab('SPRAY',118.5,89,COL.o,'left',4);
   sect(172,19,156,79,'GRAINS');const gw=Math.min(60,10+size*120),n=Math.min(9,Math.round(1+p[2]*8)),on=live.length>0;for(let k=0;k<n;k++){const x=180+k*(140-gw)/Math.max(1,n-1),y=62;plot(v=>y-(1-Math.abs(v*2-1))*(on?24:14),x,x+gw,k%2?COL.w:COL.g,1,20)}
   ln(178,62,322,62,'#2a2d34',.6);txt(Math.round(size*1000)+' MS',178,72,COL.dim,4.2);txt(Math.round(rate)+' /S',322,72,COL.dim,4.2,'right');txt(live.length+' NOW',250,72,on?COL.o:COL.dim,4.2,'center');
   pknob(220,87,5,p[1],COL.g,'');lab('SIZE',230.5,89,COL.g,'left',4.2);pknob(276,87,5,p[2],COL.y,'');lab('DENSITY',286.5,89,COL.w,'left',4.2)},
 // VOWEL: a small choir of saws and breath through three formants that move from A to E, I, O and U
 (t,p,l)=>{const F=[[800,1150,2900],[350,2000,2800],[270,2140,2950],[450,800,2830],[325,700,2530]],G=[[1,.5,.25],[1,.35,.2],[1,.25,.2],[1,.4,.15],[1,.25,.1]],x=p[0]*4,i0=Math.min(3,Math.floor(x)),u=x-i0,sz=2**((.5-p[1])*.8),
     fm=k=>(F[i0][k]+(F[i0+1][k]-F[i0][k])*u)*sz,gm=k=>G[i0][k]+(G[i0+1][k]-G[i0][k])*u;
   sect(6,19,104,79,'VOWEL');'AEIOU'.split('').forEach((c,i)=>{const cx=18+i*20,d=Math.abs(x-i),on=d<.5;g.strokeStyle=on?COL.b:'#4a4d54';g.lineWidth=.8;g.strokeRect(cx-7.5,31.5,15,15);if(on){g.fillStyle='rgba(77,166,242,.2)';g.fillRect(cx-7,32,14,14)}
     txt(c,cx,43,on?COL.b:'#8d9199',8,'center')});const xp=18+x*20;ln(xp,52,xp,58,COL.b,1.4);ln(14,55,102,55,'#2a2d34',.6);pknob(58,80,6.5,p[0],COL.b,'VOWEL');
   sect(116,19,130,79,'FORMANTS');respPlot(122,240,26,64,fr=>.05+[0,1,2].reduce((a,k)=>a+gm(k)*bpResp(fr,Math.min(12000,fm(k)),Math.min(12000,fm(k))/(70+k*45)),0),COL.g);
   {let lx=-9;[0,1,2].forEach(k=>{const x=122+Math.log(fm(k)/20)/Math.log(1000)*118;if(x-lx>9){txt('F'+(k+1),x,72,'#5d6066',3.8,'center');lx=x}})}pknob(180,86,5.5,p[1],COL.g,'');lab('SIZE',191.5,88,COL.g,'left',4.2);
   sect(252,19,76,79,'BREATH · VIB');pknob(270,44,6,p[2],COL.y,'BREATH');pknob(310,44,6,p[3],COL.o,'VIBRATO');for(let k=0;k<20;k++){g.fillStyle='rgba(242,242,236,.4)';g.fillRect(258+hash(k+Math.floor(t*20))*64,74+hash(k*5+Math.floor(t*20))*14*p[2],.8,.8)}},
 // CHIP: an 8-bit voice: three pulse widths, a stepped triangle or noise, a fast arpeggio from one key, and a bend into each note
 (t,p,l)=>{const w=idx(p[0],5),A=[null,[0,12],[0,4,7,12],[0,3,7,12]][idx(p[1],4)],st=1/(8+p[2]*52),u=heldU(.3);
   sect(6,19,116,79,'WAVE');['12','25','50','TRI','NOISE'].forEach((n,i)=>{const x=12+i*21.6;led(x,26,i===w,COL.b,5);lab(n,x+2.5,37,i===w?COL.b:COL.dim,'center',3.8)});
   const fn=w<3?(x=>x<[.125,.25,.5][w]?1:-1):w===3?(x=>Math.round(TRI(x)*7.5)/7.5):(x=>hash(Math.floor(x*64)+Math.floor(t*12)*64)*2-1);g.save();g.beginPath();g.rect(12,42,104,34);g.clip();
   g.strokeStyle=COL.w;g.lineWidth=1.1;g.beginPath();for(let i=0;i<=104;i++){const v=fn(((i/104)*3)%1),y=59-v*11;i?g.lineTo(12+i,Math.round(y)):g.moveTo(12,Math.round(y))}g.stroke();g.restore();pknob(64,87,5,p[0],COL.b,'');lab('WAVE',74.5,89,COL.b,'left',4.2);
   sect(128,19,122,79,'ARPEGGIO');const steps=A||[0],cur=u<0?-1:Math.floor(since()/st)%steps.length;steps.forEach((s,i)=>{const x=138+i*26;led(x,30,i===cur,COL.g,7);txt(s?'+'+s:'0',x+3.5,46,i===cur?COL.g:'#5d6066',4.6,'center')});
   lab(A?Math.round(1/st)+' STEPS/S':'OFF',138,58,COL.dim,'left',4.2);pknob(160,80.5,6,p[1],COL.g,'ARP');pknob(214,80.5,6,p[2],COL.y,'SPEED');
   sect(256,19,72,79,'SWEEP');const T=.3,sw=.03+p[3]*.18,ey=v=>58-v*26;plot(v=>{const tt=v*T;return ey(p[3]<=.02?0:tt<sw?(1-tt/sw)*p[3]:0)},262,322,COL.o,1.2,60);ln(262,58,322,58,'#2a2d34',.6);
   if(u>=0&&p[3]>.02){const v=Math.min(1,since()/T),tt=v*T;circ(262+v*60,ey(tt<sw?(1-tt/sw)*p[3]:0),1.8,COL.w,true)}pknob(292,80.5,6,p[3],COL.o,'SWEEP')},
 // FELT: a soft piano: a felt hammer on strings, partials fading at their own rates, and a tape wobble for lo-fi keys
 (t,p,l)=>{const dec=.5+p[1]*p[1]*7,u=heldU(dec),el=u<0?0:since();
   sect(6,19,104,79,'HAMMER');const hy=u>=0&&el<.08?44:36;g.fillStyle='#4a4d54';g.fillRect(40,hy-14,4,14);g.fillStyle=COL.w;g.fillRect(34,hy,16,6);g.fillStyle=COL.w;g.globalAlpha=.25+p[2]*.6;g.fillRect(33,hy+5,18,2+p[2]*4);g.globalAlpha=1;
   [52,55,58].forEach(y=>ln(14,y,104,y,'#8d9199',.7));lab('FELT',58,hy+8,COL.w,'left',4);pknob(30,85,5.5,p[0],COL.b,'');lab('TONE',40.5,87,COL.b,'left',4.2);pknob(76,85,5.5,p[2],COL.y,'');lab('FELT',86.5,87,COL.w,'left',4.2);
   sect(116,19,116,79,'PARTIALS');ln(122,68,226,68,'#2a2d34',.6);for(let h=1;h<=8;h++){const x=122+(h-1)*14.5,tau=dec/(1+h*.55)*(1-p[2]*.35),e=u<0?.5:Math.exp(-el/tau),a=(1/h**(1.7-p[0]*.9))*(h>1?1-p[2]*.55:1);
     ln(x,68,x,68-a*38,'#2a2d34',1.5);ln(x,68,x,68-a*38*e,h===1?COL.g:COL.w,1.5);txt(''+h,x,76,'#5d6066',3.6,'center')}
   pknob(174,87,5,p[1],COL.g,'');lab('DECAY',184.5,89,COL.g,'left',4.2);
   sect(238,19,90,79,'TAPE');const ws=p[3]>.02?Math.sin(t*.7*6.2832)*p[3]:0;[262,304].forEach((x,i)=>{circ(x,42,11,'#4a4d54');const a=t*2.4*(1+ws*.3)+i;for(let k=0;k<3;k++){const aa=a+k*2.094;ln(x,42,x+Math.cos(aa)*10,42+Math.sin(aa)*10,'#8d9199',.8)}circ(x,42,2,COL.w,true)});
   ln(262,53,304,53,'#8d9199',.8);lab(p[3]>.02?(ws>=0?'+':'−')+Math.abs(ws*14).toFixed(1)+'¢':'STEADY',283,66,p[3]>.02?COL.o:COL.dim,'center',4.2);pknob(283,80.5,6,p[3],COL.o,'WOBBLE')},
 // BOW: a bowed string (stick and slip), where the bow sits and how hard it presses, a wooden body, delayed vibrato
 (t,p,l)=>{const on=actV().length>0;
   sect(6,19,150,79,'STRING · BOW');const x0=14,x1=148,yc=40,bp=x1-(x1-x0)*(.27-p[1]*.23);ln(x0,yc,x1,yc,COL.w,1);ln(x0,yc-6,x0,yc+6,'#8d9199',2);ln(x1,yc-6,x1,yc+6,'#8d9199',2);
   g.fillStyle=COL.b;g.globalAlpha=.4+p[0]*.6;g.fillRect(bp-1-p[0]*2,yc-14,2+p[0]*4,28);g.globalAlpha=1;lab('BOW',bp,yc-16,COL.b,'center',4);
   plot(v=>{const x=(v*3+t*.5)%1;return 66-(on?(x<.8?x/.8:1-(x-.8)/.2)*2-1:0)*6},20,140,COL.g,1,120);lab('STICK · SLIP',20,78,COL.dim,'left',4);
   pknob(60,86,5,p[0],COL.b,'');lab('PRESSURE',70.5,88,COL.b,'left',4);pknob(116,86,5,p[1],COL.g,'');lab('POSITION',126.5,88,COL.g,'left',4);
   sect(162,19,96,79,'BODY');respPlot(168,252,26,60,fr=>pkResp(fr,275,1.4,7*p[2])*pkResp(fr,460,1.3,4*p[2])*pkResp(fr,1150,1.1,-3*p[2])*pkResp(fr,2700,.9,5*p[2])*lpResp(fr,9000-p[2]*3500,.5),COL.w);pknob(210,80,6.5,p[2],COL.y,'BODY');
   sect(264,19,64,79,'VIBRATO');plot(v=>{const tt=v*1.6,d=tt<.3?0:Math.min(1,(tt-.3)/.6)*p[3];return 46-Math.sin(v*6.2832*8)*6*d},270,322,COL.o,1.1,120);pknob(296,80,6.5,p[3],COL.o,'VIBRATO')},
 // REED: a flute (open pipe) that becomes a clarinet (closed at one end), with breath, noise and vibrato
 (t,p,l)=>{const on=actV().length>0,cl=p[1];
   sect(6,19,146,79,cl<.08?'PIPE · FLUTE':cl>.92?'PIPE · CLARINET':'PIPE');const x0=16,x1=142,yc=42;g.strokeStyle='#8d9199';g.lineWidth=1;g.strokeRect(x0+.5,yc-6.5,x1-x0,13);if(cl>.5)ln(x0,yc-7,x0,yc+7,COL.w,2.2);
   plot(v=>yc-Math.cos(v*Math.PI*(cl>.5?.5:1)+(cl>.5?Math.PI/2:0))*Math.sin(t*8)*5*(on?1:.3),x0,x1,COL.g,1,80);for(let k=0;k<6;k++)circ(x0+30+k*16,yc,1.6,'#5d6066',true);
   pknob(76,80.5,6,p[1],COL.g,'PIPE');
   sect(158,19,100,79,'BREATH');const cx=208,cy=60,r=24,a=-Math.PI+.25+clamp(p[0]*(on?1+.04*Math.sin(t*9):1))*(Math.PI-.5);g.strokeStyle='#8d9199';g.lineWidth=.8;g.beginPath();g.arc(cx,cy,r,-Math.PI+.25,-.25);g.stroke();
   g.strokeStyle=COL.o;g.beginPath();g.arc(cx,cy,r+2,-Math.PI+.25+.9*(Math.PI-.5),-.25);g.stroke();lab('OVER',cx+20,cy-24,COL.o,'center',3.8);ln(cx,cy,cx+Math.cos(a)*(r-2),cy+Math.sin(a)*(r-2),COL.b,1.3);circ(cx,cy,2,COL.w,true);
   pknob(184,86,5,p[0],COL.b,'');lab('BREATH',194.5,88,COL.b,'left',4);pknob(232,86,5,p[2],COL.y,'');lab('NOISE',242.5,88,COL.w,'left',4);
   sect(264,19,64,79,'VIBRATO');plot(v=>46-Math.sin(v*6.2832*6+t*4)*6*p[3],270,322,COL.o,1.1,90);pknob(296,80,6.5,p[3],COL.o,'VIBRATO')},
 // PRISM: thirty-two partials, tilted, stretched off the harmonic series, odd or even, each shimmering on its own slow cycle
 (t,p,l)=>{const on=actV().length>0,st=Math.abs(p[1]-.5)<.04?0:(p[1]-.5)*.44,tilt=2.6-2.3*p[0],oe=p[2],xs=r=>12+Math.log2(r)/6.2*200;
   sect(6,19,214,79,'32 PARTIALS');ln(12,74,214,74,'#2a2d34',.6);for(let n=1;n<=32;n++){let w=n**-tilt;if(n>1)w*=n%2?Math.min(1,2*(1-oe)):Math.min(1,2*oe);const x=xs(n**(1+st));if(x>214||w<.004)continue;
     const sh=on&&n>1?1-p[3]*.85*(.5+.5*Math.sin(t*(.08+hash(n)*.5)*(.4+p[3]*2.2)*6.2832+hash(n+9)*6.2832)):1;ln(x,74,x,74-Math.min(1,w)*44*sh,n===1?COL.b:n%2?COL.w:COL.g,1.3)}
   lab(st?(st>0?'STRETCHED':'SQUEEZED'):'PURE',214,30,COL.dim,'right',4.2);lab(oe<.04?'ODD':oe>.96?'EVEN':'ODD + EVEN',214,37,COL.dim,'right',4.2);txt('1',12,82,COL.dim,4,'center');txt('32',Math.min(212,xs(32**(1+st))),82,COL.dim,4,'center');
   sect(226,19,102,79,'SHAPE');pknob(252,38,6,p[0],COL.b,'TILT');pknob(302,38,6,p[1],COL.g,'STRETCH');pknob(252,74,6,p[2],COL.y,'ODD/EVEN');pknob(302,74,6,p[3],COL.o,'SHIMMER')},
 // BYTE: a formula played as a wave, stepping at the tempo, its bits and shift
 (t,p,l)=>{const fi=idx(p[0],8),bits=8-idx(p[1],8),sh=idx(p[2],8),stps=[4,8,16,32][idx(p[3],4)],sl=60/S.bpm*4/stps,s=Math.floor(t/sl),F=BYTEF[fi];
   sect(6,19,164,79,'FORMULA · '+BYTEN[fi]);const q=v=>Math.floor(v/2**(8-bits))*2**(8-bits);g.strokeStyle=COL.b;g.lineWidth=1;g.beginPath();
   for(let i=0;i<=150;i++){const ph=Math.floor(i/150*512)%256,v=q(F(ph+(i>75?256:0),s,sh,128)&255),y=70-v/255*42;i?g.lineTo(12+i,y):g.moveTo(12,y)}g.stroke();ln(12,71,162,71,'#2a2d34',.6);
   pknob(40,86,5,p[0],COL.b,'');lab('FORMULA',50.5,88,COL.b,'left',4);pknob(116,86,5,p[2],COL.y,'');lab('SHIFT '+sh,126.5,88,COL.w,'left',4);
   sect(176,19,82,79,'BITS');for(let b=0;b<8;b++)led(184+b*8.5,32,b<bits,COL.g,6);lab(bits+' BIT',217,48,COL.g,'center',4.6);pknob(217,80,6.5,p[1],COL.g,'BITS');
   sect(264,19,64,79,'RATE');for(let k=0;k<4;k++)led(272+k*12,32,k===s%4,COL.o,6);lab(['1/4','1/8','1/16','1/32'][idx(p[3],4)],296,50,COL.o,'center',4.6);pknob(296,80,6.5,p[3],COL.o,'RATE')},
 // SPIRAL: an endless glissando: eight layers an octave apart glide together under a bell, so the sound keeps rising (or falling) and never arrives
 (t,p,l)=>{const spo=16*2**(-p[0]*5),d=(p[1]-.5)*2,dir=Math.abs(d)<.08?0:Math.sign(d)*(Math.abs(d)-.08)/.92,ph=((t*dir/spo)%1+1)%1,wp=1+(1-p[2])*5,cx=76,cy=52;
   sect(6,19,140,79,'SPIRAL');rigidAt(cx,cy,1.45,()=>{for(let k=0;k<160;k++){const a=k/160*6.2832*3-ph*6.2832,r=4+k/160*26;circ(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.62,.6,k%20<2?COL.b:'#4a4d54',true)}},4)
   lab(fsec(spo)+'S / OCT',12,30,COL.dim,'left',4.2);lab(dir>0?'UP':dir<0?'DOWN':'STILL',140,30,COL.g,'right',4.6);
   pknob(24,87,5,p[0],COL.b,'');lab('RATE',34.5,89,COL.b,'left',4);pknob(128,87,5,p[1],COL.g,'');lab('DIRECTION',117.5,89,COL.g,'right',4);
   sect(152,19,112,79,'OCTAVE LAYERS');const bx=v=>158+v/8*100,bh=v=>Math.sin(Math.PI*v/8)**wp*40;plot(u=>72-bh(u*8),158,258,'#4a4d54',.8,80);ln(158,72,258,72,'#2a2d34',.6);
   for(let i=0;i<8;i++){const v=i+ph;if(v>8)continue;ln(bx(v),72,bx(v),72-bh(v),COL.w,1.3)}pknob(208,87,5,p[2],COL.y,'');lab('WIDTH',218.5,89,COL.w,'left',4);
   sect(270,19,58,79,'TONE');wav(x=>(Math.sin(x*6.2832)+p[3]*.5*Math.sin(x*12.566)+p[3]*p[3]*.35*Math.sin(x*18.85))/(1+p[3]*.5),276,322,42,9,COL.o,2,1.1);
   const fc=3000+p[3]*9000;txt((fc/1000).toFixed(1)+' KHZ',299,60,COL.dim,4.4,'center');pknob(299,80,6,p[3],COL.o,'TONE')},
 // CHAOS: a chaotic oscillator: its orbit drawn whole (one clean loop, then two, four, and finally never the same twice) with the sound running round it
 (t,p,l)=>{const on=actV().length>0,{xy,n}=chaosPath(2.4+p[0]*3.6);
   sect(6,19,150,79,'ATTRACTOR');g.save();g.beginPath();g.rect(7,20,148,60);g.clip();rigidAt(81,48,1.4,()=>{g.drawImage(chaosImg(),6,19,150,79);
   if(on){const k=Math.floor(t*240)%n;for(let j=0;j<30;j++){const i=(k-j+n)%n;g.globalAlpha=1-j/30;circ(xy[2*i],xy[2*i+1],1.1,COL.b,true)}g.globalAlpha=1}},6);g.restore()
   pknob(24,87,5,p[0],COL.b,'');lab('CHAOS',34.5,89,COL.b,'left',4);pknob(110,87,5,p[1],COL.g,'');lab('SHAPE',120.5,89,COL.g,'left',4);
   sect(162,19,166,79,'TONE · SPREAD');const fc=Math.min(16000,600*2**(p[2]*5));miniResp(168,250,26,62,fc,.6,COL.w,0,.7,true,true);txt(fc<1000?Math.round(fc)+' HZ':(fc/1000).toFixed(1)+' KHZ',250,69,COL.w,4.4,'right');pknob(209,80.5,6,p[2],COL.y,'TONE');
   const sp=p[3]*26;ln(262,44,322,44,'#2a2d34',.7);lab('L',258,46,COL.dim,'right',4.2);lab('R',326,46,COL.dim,'left',4.2);[-1,1].forEach((d,i)=>circ(292+d*sp*(on?1+.1*drf(i+60,t,3):1),44,2.2,COL.o,true));pknob(292,80.5,6,p[3],COL.o,'SPREAD')},
 // TALK: a vocoder: the mic or a tape track shapes a buzzing carrier at the note's pitch, band by band (the bands are the real levels)
 (t,p,l)=>{const src=idx(p[0],5),fresh=TALKV.env&&performance.now()-TALKV.at<300,S2=TALKV.s,sh=Math.abs(p[2]-.5)<.04?0:(p[2]-.5)*2;let mx=0;
   for(let b=0;b<16;b++){const v=fresh?Math.min(1,Math.sqrt(TALKV.env[b])*5):0;S2[b]+=(v-S2[b])*.35;mx=Math.max(mx,S2[b])}
   sect(6,19,80,79,'MODULATOR');txt(src?'TRACK '+src:'MIC',46,42,COL.b,8,'center');outM(16,54,mx*.7,8,7);pknob(46,80,6,p[0],COL.b,'SOURCE');
   sect(92,19,150,79,'BANDS');for(let k=0;k<16;k++){const x=100+k*8.6,v=Math.max(.03,S2[k]);g.fillStyle=TC[k>>2];g.fillRect(x,70-v*40,5.6,v*40)}ln(98,71,236,71,'#2a2d34',.6);
   if(mx<.03)lab(src?'PLAY TRACK '+src+' ON THE TAPE':'SPEAK INTO THE MIC',167,46,COL.dim,'center',4.4);
   pknob(126,87,5,p[2],COL.y,'');lab('FORMANT '+(sh?(sh>0?'+':'−')+Math.round(Math.abs(sh)*100):'0'),135,89,COL.w,'left',4);pknob(196,87,5,p[3],COL.o,'');lab('SMOOTH',206.5,89,COL.o,'left',4);
   sect(248,19,80,79,'CARRIER');wav(SAW,254,322,40,8,COL.g,4,1);for(let k=0;k<30;k++){g.fillStyle='rgba(242,242,236,.45)';g.fillRect(254+hash(k+Math.floor(t*25))*68,52+hash(k*3+Math.floor(t*25))*10*p[1],.8,.8)}pknob(288,80,6,p[1],COL.g,'NOISE')},
 // BOWL: a singing bowl struck and rubbed, six modes each a pair that beats slowly, turning into a gong as GONG rises
 (t,p,l)=>{const on=actV().length>0,G=p[3],R0=[1,2.71,5.15,8.17,11.6,15.7],R1=[1,1.52,2.07,2.68,3.36,4.1],A0=[1,.6,.4,.25,.15,.1],A1=[1,.8,.7,.55,.45,.35],bt=.25+p[2]*p[2]*3;
   sect(6,19,116,79,'BOWL');rigidAt(59,50,1.2,()=>{g.strokeStyle='#8d9199';g.lineWidth=1;g.beginPath();g.ellipse(64,42,40,8,0,0,6.2832);g.stroke();g.beginPath();g.ellipse(64,42,40,26,0,0,Math.PI);g.stroke();
   if(on&&p[1]>.02){const a=t*2.2;circ(64+Math.cos(a)*40,42+Math.sin(a)*8,2.2,COL.g,true)}const sh=on?Math.exp(-since()*2)*3:0;ln(14,34-sh,24,38,COL.b,1.4)},2,5);
   pknob(30,87,5,p[0],COL.b,'');lab('STRIKE',40.5,89,COL.b,'left',4);pknob(80,87,5,p[1],COL.g,'');lab('RUB',90.5,89,COL.g,'left',4);
   sect(128,19,110,79,'MODES');ln(134,70,232,70,'#2a2d34',.6);txt(bt.toFixed(2)+' HZ',232,30,COL.dim,4.2,'right');
   for(let i=0;i<6;i++){const r=R0[i]+(R1[i]-R0[i])*G,a=A0[i]+(A1[i]-A0[i])*G,x=134+Math.log2(r)/4*94,b=.5+.5*Math.cos(t*bt*(1+i*.4)*6.2832);
     [-1.2,1.2].forEach((d,j)=>ln(x+d,70,x+d,70-a*36*(on?.4+.6*(j?b:1-b):.3),COL.w,1))}
   pknob(184,87,5,p[2],COL.y,'');lab('BEAT',194.5,89,COL.w,'left',4);
   sect(244,19,84,79,'GONG');g.globalAlpha=.06+.4*G;circ(286,44,21,COL.o,true);g.globalAlpha=1;for(let k=0;k<4;k++){g.globalAlpha=k===3?.3+.7*G:1;circ(286,44,6+k*5,k===3?COL.o:'#4a4d54');g.globalAlpha=1}pknob(286,80.5,6,G,COL.o,'GONG')},
 // TABLE: a set of eight waves; POSITION picks between them, MOTION sweeps through them (an envelope or a slow LFO), WARP bends each one
 (t,p,l)=>{const s=idx(p[0],8),fr=tblView(s),m=(p[2]-.5)*2,mu=(Math.abs(m)-.04)/.96,a=since();let pos=p[1];
   if(actV().length&&Math.abs(m)>=.04){if(m<0)pos=p[1]+(1-p[1])*Math.exp(-a/(.04*2**((1-mu)*6.5)));else{let x=p[1]+.5*Math.sin(6.2832*a*.06*2**(mu*5.5));if(x<0)x=-x;if(x>1)x=2-x;pos=x}}
   const cur=pos*7;sect(6,19,178,79,'WAVETABLE · '+TBLN[s]);for(let i=7;i>=0;i--){const ox=14+i*9,oy=70-i*5,w=Math.max(0,1-Math.abs(i-cur));g.strokeStyle=w>.02?COL.g:'#3a3d44';g.globalAlpha=w>.02?.35+.65*w:1;g.lineWidth=w>.5?1.3:.7;g.beginPath();
     for(let j=0;j<=64;j++){const v=fr[i][j*2],X=ox+j*1.5,Y=oy-v*9;j?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke();g.globalAlpha=1}
   sect(190,19,138,79,'CONTROLS');pknob(214,40,6,p[0],COL.b,'SET');pknob(262,40,6,p[1],COL.g,'POSITION');pknob(310,40,6,p[2],COL.y,'MOTION');pknob(238,76,6,p[3],COL.o,'WARP');
   txt(tblMot(p[2]),286,78,COL.w,4.6,'left')},
 // SYNC: a slave saw restarted by the master every cycle, its pitch swept down at each note, a second pair detuned to the right, a low-pass
 (t,p,l)=>{const u=heldU(1),sw=p[1]*p[1]*36,r=2**(p[0]*3)*2**(u<0?0:sw*Math.exp(-since()/(.06+p[1]*.45))/12),rd=Math.min(r,14),dc=1200*Math.log2(1+p[2]*p[2]*.0058);
   sect(6,19,160,79,'MASTER · SLAVE');ln(12,36,160,36,'#1a1c20',.6);wav(SAW,12,160,36,8,'#5d6066',3,.8);plot(v=>62-SAW((v*3%1)*rd%1)*12,12,160,COL.b,1.2,420);ln(12,62,160,62,'#1a1c20',.6);
   txt('×'+r.toFixed(1),160,30,COL.b,4.6,'right');pknob(30,88,5,p[0],COL.b,'');lab('SYNC',40.5,90,COL.b,'left',4);pknob(106,88,5,p[1],COL.g,'');lab('SWEEP',116.5,90,COL.g,'left',4);
   sect(172,19,72,79,'DETUNE');[-1,1].forEach(s=>{const x=208+s*(4+p[2]*16);ln(x,34,x,58,COL.w,1);circ(x,46,2,COL.w,true)});lab('L',178,48,COL.dim,'left',4);lab('R',238,48,COL.dim,'right',4);txt('±'+dc.toFixed(1)+'¢',208,66,COL.dim,4.2,'center');pknob(208,80.5,6,p[2],COL.y,'DETUNE');
   sect(250,19,78,79,'TONE');const fc=Math.min(16000,900*2**(p[3]*4.2)*(lastOn.f/220)**.35);miniResp(256,322,26,58,fc,.8,COL.o,0,.7,true,true);txt(fc<1000?Math.round(fc)+' HZ':(fc/1000).toFixed(1)+' KHZ',322,65,COL.o,4.4,'right');pknob(289,80.5,6,p[3],COL.o,'TONE')},
 // KINK: phase distortion: a cosine read through a bent phase (the SHAPE, as far as DEPTH), the bend relaxing with DECAY, RESO a peak the bend sweeps
 (t,p,l)=>{const sh=idx(p[0],4),u=heldU(2),dc=.03*2**(p[2]*8),a=p[1]*(u<0||p[2]>.97?1:Math.exp(-since()/dc)),ph=x=>KINKQ(sh,a,x,.01),R=1+a*15;
   sect(6,19,104,79,'PHASE · '+KINKN[sh]);ln(14,70,102,70,'#2a2d34',.6);ln(14,70,14,26,'#2a2d34',.6);ln(14,70,102,26,'#3a3d44',.5);plot(v=>70-ph(v)*44,14,102,COL.b,1.3,200);
   pknob(30,87,5,p[0],COL.b,'');lab('SHAPE',40.5,89,COL.b,'left',4);pknob(74,87,5,p[1],COL.g,'');lab('DEPTH',84.5,89,COL.g,'left',4);
   sect(116,19,118,79,'WAVE');wav(x=>{let v=-Math.cos(6.2832*ph(x));if(p[3]>0)v=v*(1-p[3])+p[3]*(2.6*(1-x)*(1-Math.cos(6.2832*x*R))*.5-.65);return v},122,228,46,15,COL.g,2,1.3);ln(122,46,228,46,'#1a1c20',.6);
   pknob(166,87,5.5,p[2],COL.y,'');lab(p[2]>.97?'HOLD':'DECAY '+fsec(dc)+'S',176,89,COL.w,'left',4);
   sect(240,19,88,79,'RESO');plot(v=>60-(1-v)*(1-Math.cos(6.2832*v*R))*.5*26*Math.max(.12,p[3]),246,322,COL.o,1.1,200);ln(246,60,322,60,'#1a1c20',.6);pknob(284,80.5,6,p[3],COL.o,'RESO')},
 // RING: a triangle at the note times a sine at RATIO × the note (plus FINE in hertz); MIX from the plain triangle to only the ring, which fades over DECAY
 (t,p,l)=>{const ri=idx(p[0],16),R=RINGR[ri]||0,h=ringHz(p[2]),u=heldU(2),dc=.05*2**(p[3]*7),dk=u<0||p[3]>.97?1:Math.exp(-since()*6.9/dc),rm=p[1]*dk,mf=x=>Math.sin(x*6.2832*(R||1)+t*h*.5);
   sect(6,19,180,79,'TRIANGLE × SINE');wav(TRI,12,80,34,8,COL.w,2,1);txt('×',90,37,COL.dim,7,'center');wav(mf,100,180,34,8,COL.b,2,1);
   wav(x=>TRI(x)*(1-p[1])+TRI(x)*mf(x)*rm,12,180,64,11,COL.g,2,1.3);ln(12,64,180,64,'#1a1c20',.6);
   pknob(22,88,5,p[0],COL.b,'');lab('RATIO '+(ri?'×'+R:'FIXED'),31,90,COL.b,'left',4);pknob(104,88,5,p[2],COL.y,'');lab('FINE '+(h?(h>0?'+':'−')+(Math.abs(h)<10?Math.abs(h).toFixed(1):Math.round(Math.abs(h)))+' HZ':'0'),113,90,COL.w,'left',4);
   sect(192,19,136,79,'MIX · DECAY');const x0=200,x1=320,T=p[3]>.97?1:Math.max(.3,dc*1.2);ln(x0,38,x1,38,'#2a2d34',1.4);g.fillStyle=COL.g;g.fillRect(x0+(x1-x0)*rm-3,34,6,8);lab('PLAIN',x0,30,COL.dim,'left',4);lab('RING',x1,30,COL.dim,'right',4);
   plot(v=>72-(p[3]>.97?1:Math.exp(-v*T*6.9/dc))*20*p[1],x0,x1,COL.o,1.1,60);ln(x0,72,x1,72,'#2a2d34',.6);if(u>=0&&p[3]<=.97){const v=Math.min(1,since()/T);circ(x0+v*(x1-x0),72-dk*20*p[1],1.8,COL.w,true)}
   pknob(222,88,5,p[1],COL.g,'');lab('MIX',232.5,90,COL.g,'left',4);pknob(272,88,5,p[3],COL.o,'');lab(p[3]>.97?'HOLD':'DECAY '+fsec(dc)+'S',281,90,COL.o,'left',4)},
 // FUZZ: an electric guitar (where the pickup sits), the fuzz and its feedback, then a speaker cabinet that TONE opens
 (t,p,l)=>{const on=actV().length>0,u=heldU(1);
   sect(6,19,116,79,'GUITAR');for(let k=0;k<6;k++)ln(14,30+k*5,114,30+k*5+(on?Math.sin(t*60+k)*.4:0),k<3?'#8d9199':COL.w,.6+k*.15);const px=24+p[0]*80;g.fillStyle='#4a4d54';g.fillRect(px-3,27,6,30);
   lab(p[0]<.06?'NECK':p[0]>.94?'BRIDGE':'',px,64,COL.b,'center',4);pknob(54,86,5.5,p[0],COL.b,'');lab('PICKUP',65.5,88,COL.b,'left',4);
   sect(128,19,98,79,'FUZZ');const k=1+p[1]*12;plot(v=>{const x=v*2-1;return 44-Math.tanh(x*k)/Math.tanh(k)*14},136,186,COL.g,1.2,60);ln(136,44,186,44,'#1a1c20',.6);
   if(p[2]>.02)plot(v=>44-Math.sin(v*6.2832*3+t*3)*6*p[2]*(on?1:.4),192,220,COL.w,1,40);pknob(158,86,5,p[1],COL.g,'');lab('FUZZ',168.5,88,COL.g,'left',4);pknob(206,81,5,p[2],COL.y,'FEEDBACK');
   sect(232,19,96,79,'CABINET');[14,9,4].forEach((r,i)=>circ(258,46,r,i?'#4a4d54':'#8d9199'));circ(258,46,2,COL.w,true);const fc=1500*2**(p[3]*2.3);respPlot(280,322,28,60,fr=>lpResp(fr,fc,.9)*lpResp(fr,9000,.5)*(fr<80?fr/80:1),COL.o);
   pknob(300,86,5.5,p[3],COL.o,'');lab('TONE',288.5,88,COL.o,'right',4)},
 // BELLOWS: free reeds in the register's ranks, MUSETTE's two reeds beating either side, the bellows pushing the air, SHAKE pulsing it
 (t,p,l)=>{const ri=idx(p[0],6),rk=BELR[ri],on=actV().length>0,bt=p[1]*7,pr=on?1-p[3]*.35+Math.sin(t*6.2832*(5.2+p[3]*2.6))*p[3]*.35:.4;
   sect(6,19,104,79,'REGISTER · '+BELN[ri]);["16'","8'","4'"].forEach((n,i)=>{const x=24+i*30;circ(x,42,7,rk[i]?COL.b:'#4a4d54',!!rk[i]);if(rk[i]){circ(x,42,2.5,'#07080a',true)}lab(n,x,58,rk[i]?COL.b:COL.dim,'center',4.2)});pknob(58,80.5,6,p[0],COL.b,'REGISTER');
   sect(116,19,96,79,'MUSETTE');[-1,0,1].forEach((d,i)=>{const b=p[1]<.03||!d?1:.5+.5*Math.cos(t*bt*6.2832*(d>0?1:1.07));g.globalAlpha=on?.25+.75*b:.3;led(144+i*14,34,!d||p[1]>=.03,i===1?COL.w:COL.g,7);g.globalAlpha=1});
   lab(p[1]<.03?'DRY':bt.toFixed(1)+' HZ',164,58,COL.g,'center',4.6);pknob(164,80.5,6,p[1],COL.g,'MUSETTE');
   sect(218,19,110,79,'BELLOWS');const n=7,w=60*(.55+.45*clamp(pr));g.strokeStyle=COL.w;g.lineWidth=1;g.beginPath();for(let k=0;k<=n;k++){const x=273-w/2+k*w/n,y=k%2?32:60;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
   pknob(250,84,5.5,p[2],COL.y,'');lab('BELLOWS',260.5,86,COL.w,'left',4);pknob(298,84,5.5,p[3],COL.o,'');lab('SHAKE',308.5,86,COL.o,'left',4)}
];
