// TABLE's eight frames per set as 128-point waves for the screen (the harmonic sets summed up to the 48th), centred and scaled to ±1
const TBLV=[];function tblView(s){if(TBLV[s])return TBLV[s];const F=TBLF[s];return TBLV[s]=Array.from({length:8},(_,i)=>{const u=i/7,a=new Float32Array(129);
  for(let j=0;j<=128;j++){const x=(j%128)/128;let v=0;if(TBLK[s]==='w')v=F(u,x);else for(let h=1;h<=48;h++)v+=F(u,h)*Math.sin(2*Math.PI*h*x);a[j]=v}
  let mn=0,pk=0;for(let j=0;j<128;j++)mn+=a[j]/128;for(let j=0;j<=128;j++){a[j]-=mn;pk=Math.max(pk,Math.abs(a[j]))}for(let j=0;j<=128;j++)a[j]/=pk||1;return a})}
const NOSCOPE=new Set([0,1,2,3,4,5,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37]);
const ENGDRAW=[
 // CLUSTER: a cluster of blue sound waves that SPREAD pulls apart and detunes, green rings for the SUB (one to seven),
 // the yellow filter curve at CUTOFF and a red light on its peak that flashes faster and brighter as RESO rises
 (t,p,l)=>{const s=Math.min(1.6,ZH/86),cy=ZC,lx=88,w=PW.m;
  const ns=1+Math.round(p[1]*6);for(let i=ns-1;i>=0;i--){g.globalAlpha=1-i/(ns+1)*.85;pc(lx,cy,(9+i*5)*s,COL.g,w)}g.globalAlpha=1;
  for(let k=0;k<7;k++){const c=k-3,off=c*(1+p[0]*5)*s,fr=2.6+c*p[0]*.32,ph=t*(2.2+c*p[0]*.9),a=(5+l*11)*s;g.globalAlpha=c?.8:1;pp(u=>cy+off+a*Math.sin(u*fr*6.2832+ph)*Math.sin(u*3.1416),10,166,COL.b,c?w*.8:w*1.2,150)}g.globalAlpha=1;
  const x0=186,x1=W-10,y=cy-7*s,yb=cy+39*s,xc=x0+22*s+p[2]*(x1-x0-56*s),bh=(6+p[3]*22)*s;
  const yAt=x=>x<=xc?y-bh*Math.exp(-(((x-xc)/(9*s))**2)):y+(yb-y)*Math.min(1,(x-xc)/(26*s))**1.25-bh*Math.exp(-(((x-xc)/(5*s))**2));
  pl(x0,yb,x1,yb,LC.dv3,PW.h);for(let k=0;k<3;k++)pl(x0,y+k*15*s,x1,y+k*15*s,LC.dv,PW.h);
  pp(u=>yAt(x0+u*(x1-x0)),x0,x1,COL.y,w*1.1,220);
  const fl=.5+.5*Math.sin(t*(2.5+p[3]*16)),al=.12+p[3]*.88*fl,ry=yAt(xc);
  g.globalAlpha=al*.35;pc(xc,ry,(5+p[3]*5*fl)*s,COL.o,w*.8);g.globalAlpha=al*.7;pc(xc,ry,(4+p[3]*3)*s,COL.o,w*.8);g.globalAlpha=Math.max(.35,al);pd(xc,ry,(2.2+p[3]*1.3)*s,COL.o);g.globalAlpha=1},
 (t,p,l)=>{const r=FMR[idx(p[0],8)],R=18+p[1]*18,a=t*(1+r*.6),ox=CX-92,mx=ox+Math.cos(a)*R,my=CY+Math.sin(a)*R;
  rigidAt(ox,CY,Math.min(MAP.ay,1.45),()=>{circ(ox,CY,10+l*6,COL.w);g.globalAlpha=.3;circ(ox,CY,13+l*6,COL.w);g.globalAlpha=1;g.strokeStyle=COL.dim;g.lineWidth=.8;g.setLineDash([2,2.5]);g.beginPath();g.arc(ox,CY,R,0,6.283);g.stroke();g.setLineDash([]);
    ln(ox,CY,mx,my,COL.b,.8);circ(mx,my,5,COL.b,true);circ(mx+Math.cos(a*3)*(5+p[2]*7),my+Math.sin(a*3)*(5+p[2]*7),2.5,COL.g,true)});
  ln(CX+4,CY+36,W-14,CY+36,'#2a2d34',.6);
  plot(u=>CY+36-Math.exp(-u*(5-p[3]*4.9))*62,CX+4,W-14,COL.o,1.4);g.lineTo(W-14,CY+36);g.lineTo(CX+4,CY+36);g.closePath();g.fillStyle='rgba(255,79,62,.08)';g.fill();scope(CX+4,W-14,CY-6,30,COL.w)},
 // STRINGS: red string lines rising into a pyramid on a square blue grid, inside a cube (green back wall, yellow side wall,
 // red / green / yellow axes, floating dots). TONE (blue) stretches the cube into a long box across the screen (back to a cube at 0; the view turns
 // to face its long side and the grid keeps square cells) and makes the strings wavy; PHASER keeps changing the shape, CELLO thickens them,
 // VIBRATO makes them tremble between each other. Drawn for the full picture (no fit)
 (t,p,l)=>{const sx=1+p[0]*3,ya=.5-.34*p[0],pa=.42,cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pa),sp=Math.sin(pa),pk=.14/Math.sqrt(sx);
   const R=(X,Y,Z)=>{X*=sx;const x=X*cy-Z*sy,z=X*sy+Z*cy,yv=(Y-1)*cp+z*sp,zv=z*cp-(Y-1)*sp,s=1/(1+zv*pk);return [x*s,-yv*s]};
   let bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;for(const X of [-1,1])for(const Y of [0,2])for(const Z of [-1,1]){const q=R(X,Y,Z);bx0=Math.min(bx0,q[0]);bx1=Math.max(bx1,q[0]);by0=Math.min(by0,q[1]);by1=Math.max(by1,q[1])}
   const K=Math.min((W-24)/(bx1-bx0),(ZH-12)/(by1-by0)),ox=CX-K*(bx0+bx1)/2,oy=ZC-K*(by0+by1)/2,P3=(X,Y,Z)=>{const q=R(X,Y,Z);return [ox+K*q[0],oy+K*q[1]]},L=(a,b,c,w)=>ln(a[0],a[1],b[0],b[1],c,w),nx=Math.round(10*sx);
   for(let i=0;i<=nx;i++){const u=-1+i*2/nx;L(P3(u,0,-1),P3(u,0,1),'rgba(77,166,242,.55)',.5)}for(let i=0;i<=10;i++){const u=-1+i*.2;L(P3(-1,0,u),P3(1,0,u),'rgba(77,166,242,.55)',.5)}
   for(let i=1;i<nx;i++){const u=-1+i*2/nx;L(P3(u,0,1),P3(u,2,1),'rgba(98,208,99,.2)',.5)}
   for(let i=1;i<10;i++){const u=-1+i*.2,v=i*.2;L(P3(-1,v,1),P3(1,v,1),'rgba(98,208,99,.2)',.5);L(P3(-1,0,u),P3(-1,2,u),'rgba(255,207,69,.18)',.5);L(P3(-1,v,-1),P3(-1,v,1),'rgba(255,207,69,.18)',.5)}
   const C=[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[-1,2,-1],[1,2,-1],[1,2,1],[-1,2,1]].map(q=>P3(...q));
   [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([a,b])=>L(C[a],C[b],'rgba(77,166,242,.8)',.7));
   const A=(q,c)=>{L(C[0],q,c,1.1);circ(q[0],q[1],2,c,true)};A(C[1],COL.o);A(C[4],COL.g);A(C[3],COL.y);
   const fr=x=>x-Math.floor(x),DC=[COL.g,COL.y,COL.b];for(let i=0;i<26;i++){const q=P3(-.95+fr(Math.sin(i*12.9898)*43758.5)*1.9,.2+fr(Math.sin(i*39.42)*9375.3)*1.75,-.95+fr(Math.sin(i*78.233)*12543.1)*1.9);g.globalAlpha=.45+.55*Math.abs(Math.sin(t*1.7+i));circ(q[0],q[1],1.6,DC[i%3],true)}g.globalAlpha=1;
   const N=24;for(let j=N-1;j>=0;j--){const zu=j/(N-1),Z=-.9+zu*1.8,pz=1-Math.abs(2*zu-1),e=1+p[1]*1.4*(.5+.5*Math.sin(t*1.4+zu*4));
     g.beginPath();for(let i=0;i<=80;i++){const X=-.9+1.8*i/80,tr=1-Math.abs(X/.9),h=Math.pow(tr*pz,e),w=p[0]*.32*Math.sin(X*10+zu*6+t*1.6)*tr*Math.sqrt(pz),v=p[3]*.12*Math.sin(t*24+j*1.9+X*3)*tr*pz,
      q=P3(X,(1.6*h+w+v)*(.75+.25*l),Z);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}
     g.strokeStyle=COL.o;g.globalAlpha=.45+.55*pz;g.lineWidth=.35+p[2]*1.9;g.stroke()}g.globalAlpha=1},
 // PULSE: four cycles of the pulse wave, its width swept by PWM, the chorus copy sliding behind it, and the sub's level
 (t,p,l)=>{const w0=.5-p[0]*.45,w=clamp(w0+Math.sin(t*.1*2**(p[2]*6.5)*6.2832)*p[1]*.85*w0,.02,.98),A=18+l*12,x0=16,cw=(W-32)/4,rate=.1*2**(p[2]*6.5);
   ln(x0,CY,W-16,CY,'#1a1c20',.6);g.fillStyle='rgba(77,166,242,.1)';for(let c=0;c<4;c++)g.fillRect(x0+c*cw,CY-A,cw*w,2*A);
   const path=(dx,dy)=>{g.beginPath();g.moveTo(x0+dx,CY+A+dy);for(let c=0;c<4;c++){const x=x0+c*cw+dx;g.lineTo(x,CY-A+dy);g.lineTo(x+cw*w,CY-A+dy);g.lineTo(x+cw*w,CY+A+dy);g.lineTo(x+cw,CY+A+dy)}};
   // the chorus copy of the wave, sliding against it (left and right in the stereo chorus)
   g.strokeStyle='rgba(242,242,236,.28)';g.lineWidth=1.2;path(3.5*Math.sin(t*.5*6.2832),1.6);g.stroke();
   g.strokeStyle=COL.b;g.lineWidth=1.8;path(0,0);g.stroke();
   // SUB: a square an octave down in red, as strong as the knob; the green line is the slow wave that moves the width
   if(p[3]>.01){const h=A*.62;g.globalAlpha=.25+p[3]*.75;g.strokeStyle=COL.o;g.lineWidth=1.4;g.beginPath();g.moveTo(x0,CY+h);for(let c=0;c<2;c++){const x=x0+c*cw*2;g.lineTo(x,CY-h);g.lineTo(x+cw,CY-h);g.lineTo(x+cw,CY+h);g.lineTo(x+cw*2,CY+h)}g.stroke();g.globalAlpha=1}
   plot(u=>CY+38-Math.sin(u*6.283*2+t*rate*6.2832)*4*p[1],x0,W-16,COL.g,1.2)},
 (t,p,l)=>{p.forEach((v,i)=>{const x=W/8+i*W/4,top=19,hh=74,h=8+v*(hh-12);g.strokeStyle='#3a3d44';g.lineWidth=.8;g.beginPath();g.rect(x-16,top,32,hh,3);g.stroke();
     for(let k=1;k<8;k++){const y=top+3+k*(hh-6)/8;ln(x+19,y,x+21,y,'#2a2d34',.6)}g.fillStyle=TC[i];g.beginPath();g.rect(x-13,top+3,26,h,2);g.fill();g.fillStyle='#08090b';g.beginPath();g.rect(x-8,top+h-4.5,16,2.6,1.3);g.fill()});
   scope(16,W-16,CY,12+l*14,'rgba(255,255,255,.25)')},
 (t,p,l)=>{const G=(.1+p[0]*.75)*4.5*Math.PI*(.7+l*.3);ln(14,CY,W-14,CY,'#1a1c20',.6);const wd=(1-p[3])*.03,fo=u=>Math.sin(G*Math.sin(u*6.283*2+t*2)+p[1]*1.2);   // TONE: less of it rounds the folds off
   if(p[2]>.01){g.globalAlpha=.3+p[2]*.7;plot(u=>CY-Math.sin(u*6.283*4+t*4)*30*p[2],14,W-14,COL.y,1.2,300);g.globalAlpha=1}   // OCTAVE: a second wave, twice as fast
   plot(u=>CY-(fo(u-wd)+2*fo(u-wd/2)+3*fo(u)+2*fo(u+wd/2)+fo(u+wd))/9*34,14,W-14,COL.b,1.8,300);
   plot(u=>CY-Math.sin(u*6.283*2+t*2)*34,14,W-14,'rgba(255,255,255,.18)')},
 // HERO: an arcade space shooter — the ship follows the pitch (with glide), every note fires, aliens burst into pixels
 (t,p,l)=>{const H=HERO,dt=Math.min(.05,Math.max(0,t-(H.last||t)));H.last=t;
   if(!H.st.length)for(let k=0;k<70;k++)H.st.push({x:hash(k)*W,y:16+hash(k+99)*82,z:1+Math.floor(hash(k+7)*3)});
   const sp=25+l*140;H.st.forEach(s=>{s.x-=sp*s.z*.45*dt;if(s.x<0){s.x+=W;s.y=16+Math.random()*82}g.fillStyle=s.z>2?COL.w:s.z>1?'#7d8290':'#363a44';const z=s.z>2?1.4:1;g.fillRect(s.x,s.y,z*(1+l*s.z*1.5),z)});
   const s=since(),gt=p[2]>.02?p[2]*p[2]*.5:0,fn=gt?lastOn.pf*(lastOn.f/lastOn.pf)**Math.min(1,s/gt):lastOn.f,ty=90-clamp(Math.log2(fn/65)/5)*64,
     vib=voices.some(v=>!v.off)?clamp((s-.25)/.5)*p[3]*Math.sin(t*34)*2.5:0;H.y+=(ty-H.y)*Math.min(1,dt*(gt?5:16));const sx=30,yy=H.y+vib;
   if(lastOn.t!==H.lt){H.lt=lastOn.t;(p[0]>.35?[-4.5,4.5]:[0]).forEach(o=>H.sh.push({x:sx+18,y:yy+o}))}
   const lc=p[1]>.5?'#ff3df0':COL.g;g.shadowColor=lc;g.shadowBlur=2+p[1]*9;g.fillStyle=lc;H.sh.forEach(b=>{b.x+=300*dt;g.fillRect(b.x,b.y-.75,10,1.5)});g.shadowBlur=0;H.sh=H.sh.filter(b=>b.x<W);
   while(H.fo.length<6)H.fo.push({x:W+10+Math.random()*160,y:22+Math.random()*62,v:14+Math.random()*18,ph:Math.random()*6,c:TC[Math.floor(Math.random()*4)]});
   H.fo.forEach(f=>{f.x-=f.v*dt*(1+l*1.5);f.yy=f.y+Math.sin(t*2+f.ph)*6;
     H.sh.forEach(b=>{if(!f.dead&&b.x+10>f.x&&b.x<f.x+12&&Math.abs(b.y-f.yy-4.5)<6){f.dead=1;b.x=W+1;H.sc+=100;
       for(let k=0;k<16;k++){const a=Math.random()*6.283,v=20+Math.random()*55;H.pa.push({x:f.x+6,y:f.yy+4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,c:k%3?f.c:'#fff'})}}});
     if(!f.dead)spr(ALIEN[Math.floor(t*3+f.ph)%2],f.x,f.yy,1.5,{g:f.c,w:'#07080a'})});
   H.fo=H.fo.filter(f=>!f.dead&&f.x>-20);
   H.pa.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt*1.5;g.globalAlpha=Math.max(0,q.life);g.fillStyle=q.c;g.fillRect(q.x,q.y,1.7,1.7)});g.globalAlpha=1;H.pa=H.pa.filter(q=>q.life>0);
   const fl=3+l*12+Math.random()*3;g.fillStyle=COL.o;g.fillRect(sx-fl,yy-1.3,fl,2.6);g.fillStyle='#ffe066';g.fillRect(sx-fl*.55,yy-.65,fl*.55,1.3);
   spr(SHIP,sx,yy-5.6,1.6,{b:COL.b,w:COL.w,o:COL.o});
   g.font='bold 7px "Courier New",monospace';g.textAlign='right';g.fillStyle=COL.w;g.fillText('SCORE '+String(H.sc%1e6).padStart(6,'0'),W-8,25);
   g.textAlign='left';g.fillStyle=COL.o;g.fillText('1UP',8,25);for(let k=0;k<3;k++)spr(SHIP,28+k*14,20.5,.7,{b:COL.b,w:COL.w,o:COL.o});
   {const H=HERO,yy=H.y;
    // a second exhaust flame for the second oscillator, pulled apart by DETUNE
    if(p[0]>.05){const fl=2+l*9+Math.random()*2,dy=2.2+p[0]*2.5;g.fillStyle=COL.b;g.fillRect(30-fl,yy+dy-.7,fl,1.4)}}},
 (t,p,l)=>{const n=20+p[1]*120;for(let k=0;k<n;k++){const a=hash(k)*6.283+t*(.2+hash(k+3)),r=(hash(k+7)*60+t*30*(.3+p[3]))%80*(.5+l),x=CX+Math.cos(a)*r*1.9,y=CY+Math.sin(a)*r*.5;if(y>18&&y<96)circ(x,y,.9,k%5?COL.w:COL.b,true)}
   circ(CX,CY,10+p[0]*30,COL.o);circ(CX,CY,4+p[2]*12,COL.g,true)},
 // NEON: synthwave sunset over a scrolling grid, in the four flat knob colours
 (t,p,l)=>{const hz=68,R=18+p[3]*10+l*4,sy=hz-4,bg='#07080a';neonS=(neonS+.004+l*.05)%1;
   g.fillStyle=COL.w;for(let k=0;k<26;k++)if(Math.sin(t*2+k*2.3)>-.3)g.fillRect(Math.floor(hash(k)*W),Math.floor(16+hash(k+40)*36),1,1);
   g.save();g.beginPath();g.rect(0,14,W,hz-14);g.clip();circ(CX,sy,R,COL.o,true);
   const ns=2+Math.round(p[0]*6);g.fillStyle=bg;for(let k=0;k<ns;k++){const u=(k+1)/(ns+1);g.fillRect(CX-R,sy-R*.15+u*R*1.1,R*2,.8+u*3.2)}
   const mh=4+p[1]*14;g.beginPath();g.moveTo(0,hz);for(let x=0;x<=W;x+=12)g.lineTo(x,hz-(Math.abs(x-CX)>R+8?mh*hash(x/12+3):0));g.lineTo(W,hz);g.closePath();g.fillStyle=bg;g.fill();g.strokeStyle=COL.g;g.lineWidth=1;g.stroke();g.restore();
   g.strokeStyle=COL.b;g.lineWidth=.8;g.beginPath();const sp=26+p[2]*40;for(let i=-12;i<=12;i++){g.moveTo(CX+i*4,hz);g.lineTo(CX+i*sp,100)}
   for(let k=0;k<9;k++){const y=hz+(100-hz)*Math.pow((k+neonS)/9,2.2);g.moveTo(0,y);g.lineTo(W,y)}g.stroke();ln(0,hz,W,hz,COL.o,1.2)},
 // LADDER: live 4-pole response with the contour envelope, glide dot on the pitch axis
 (t,p,l)=>{const s=since(),f=lastOn.f,base=40*2**(p[0]*8.5)*Math.sqrt(f/220),pk=Math.min(18000,base*2**(p[2]*5)),dec=.08+p[2]*.5,fc=Math.min(18000,base+(pk-base)*Math.exp(-s*3/dec)),y0=88;
    for(let k=0;k<4;k++)ln(24,32+k*14,W-24,32+k*14,'#15171b',.6);
    // the bass thins as EMPHASIS rises (the passband drops while the peak stays)
    respCurve(fc,.6,.5+p[1]*p[1]*18,54+p[1]*12,.9,y0,COL.o);g.lineTo(W-24,y0);g.lineTo(24,y0);g.closePath();g.fillStyle='rgba(255,79,62,.12)';g.fill();
    const gt=p[3]>.02?p[3]*p[3]*.8:0,fn=gt?lastOn.pf*(f/lastOn.pf)**Math.min(1,s/gt):f;ln(24,y0,W-24,y0,COL.dim,.5);// three oscillators on the note, each drifting a little on its own
    for(let i=0;i<3;i++)circ(fx2x(fn)+(i-1)*7+drf(i+1,t)*4,y0,2.4+l*2,TC[i],true);
    {const cx=fx2x(fc);g.setLineDash([1.5,2]);ln(cx,30,cx,y0,'rgba(255,79,62,.45)',.6);g.setLineDash([])}txt(Math.round(fc)+' HZ',W-24,25.5,COL.o,6.5,'right');},
 // ORBIT: ringed planet, one moon per held note
 (t,p,l)=>{const rx=92,ry=16,tilt=-.22,act=voices.filter(v=>!v.off).slice(-8),R0=28+l*4,sw=orbSw(p[0]),u=act.length?Math.min(1,since()/sw):0,
      br=u>=1?.5+.5*Math.sin(t*1.4):0,open=u*(.85+.15*br),lw=(1.2+p[1]*6)*(.55+.45*open);
    const til2=tilt+p[2]*.13,ring=(a0,a1)=>{g.strokeStyle=`rgba(242,242,236,${.3+.5*open})`;g.lineWidth=lw;g.beginPath();g.ellipse(CX,CY,rx,ry,tilt,a0,a1);g.stroke();g.strokeStyle=COL.o;g.lineWidth=.6;g.beginPath();g.ellipse(CX,CY,rx+lw+2+open*5,ry+2+open*2,til2,a0,a1);g.stroke()};
    const ms=act.map((v,i)=>{const a=t*(.4+(v.note-36)/28)+i*2.4,R=103+i*1.5,wb=drf(i+3,t,2)*2.2;return{a,R,wb,x:CX+Math.cos(a)*R,y:CY+Math.sin(a)*R*.26+Math.cos(a)*R*Math.sin(tilt)*.3+wb,fr:Math.sin(a)>0,c:TC[i%4],r:2+(v.note%12)/12*2.5}});
    // each moon leaves a short trail and wobbles a little: the oscillators drifting
    ms.forEach(m=>{g.strokeStyle=m.c;g.globalAlpha=.25;g.lineWidth=1;g.beginPath();for(let k=0;k<=8;k++){const a=m.a-k*.035;const x=CX+Math.cos(a)*m.R,y=CY+Math.sin(a)*m.R*.26+Math.cos(a)*m.R*Math.sin(tilt)*.3+m.wb;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.globalAlpha=1});
    ms.filter(m=>!m.fr).forEach(m=>circ(m.x,m.y,m.r,m.c,true));ring(Math.PI,2*Math.PI);
    g.save();g.beginPath();g.arc(CX,CY,R0,0,6.283);g.fillStyle='#0d1424';g.fill();g.clip();
    for(let k=-3;k<=3;k++){g.globalAlpha=clamp((3-k)/6-p[3]*1.1+1,.1,1);g.strokeStyle=k%2?'rgba(77,166,242,.5)':'rgba(255,79,62,.35)';g.lineWidth=3.5;g.beginPath();const y=CY+k*8+Math.sin(t*.8+k)*1.2;g.moveTo(CX-R0,y+4);g.quadraticCurveTo(CX,y-2,CX+R0,y-4);g.stroke()}g.globalAlpha=1;   // HPF: the bands go from the bottom up, like the low end
    g.restore();circ(CX,CY,R0,COL.w);ring(0,Math.PI);ms.filter(m=>m.fr).forEach(m=>circ(m.x,m.y,m.r,m.c,true));   // SWELL opens the ring, DETUNE tilts the red one away from it
    },
 // VELVET: a retro android whose LED-matrix visor shows the chord, between two speaker stacks that pump with the level (flat colours only)
 (t,p,l)=>{const act=voices.filter(v=>!v.off),B=COL.b,G=COL.g,Wt=COL.w,O=COL.o,hx=CX;g.lineWidth=1.2;g.strokeStyle=B;
   g.beginPath();g.moveTo(hx-62,93);g.lineTo(hx-62,48);g.bezierCurveTo(hx-62,16,hx+62,16,hx+62,48);g.lineTo(hx+62,93);g.stroke();ln(hx-62,93,hx+62,93,B,1.2);
   ln(hx-62,72,hx-46,72,B,1);ln(hx+46,72,hx+62,72,B,1);
   const x0=hx-52,x1=hx+52,y0=40,y1=68,cols=27,rows=6,dx=(x1-x0-8)/(cols-1),dy=(y1-y0-8)/(rows-1),lv=new Float32Array(cols);
   g.strokeStyle=Wt;g.lineWidth=1;g.strokeRect(x0,y0,x1-x0,y1-y0);
   act.forEach(v=>{const c=clamp((v.note-36)/48)*(cols-1);for(let k=0;k<cols;k++)lv[k]+=Math.exp(-((k-c)**2)/(1.5+p[3]*8))*(.45+l*1.3)});
   for(let k=0;k<cols;k++){const h=act.length?Math.min(rows,Math.round(lv[k]*rows*(.55+p[0]*.6))):Math.round((Math.sin(k*.45-t*(1+p[2]*2))*.5+.5)*1.4);
     for(let r=0;r<rows;r++){const on=rows-1-r<h;g.fillStyle=on?(r<2?O:r<4?Wt:G):'#1a1d24';g.fillRect(x0+4+k*dx-1,y0+4+r*dy-1,2.2,2.2)}}
   const n=4+Math.round(p[1]*10);for(let i=0;i<n;i++){const x=hx-30+i*60/(n-1);ln(x,77,x,88,B,1)}
   [-1,1].forEach(d=>{const x=hx+d*71;circ(x,56,8,B);circ(x,56,2.5+l*4.5,G,true)});
   ln(hx,24,hx,17,B,1);circ(hx,16,2,since()<.15?O:COL.dim,true);
   [12,W-40].forEach(xs=>{for(let k=0;k<3;k++){const y=18+k*27,c=k===1?G:Wt,r=(k===1?7:5)+l*(k===1?4:2.5)*(1+.25*Math.sin(t*9+k));
     g.strokeStyle=B;g.lineWidth=1;g.strokeRect(xs,y,28,25);circ(xs+14,y+12.5,Math.min(11,r),c);circ(xs+14,y+12.5,1.6,O,true)}});
   if(!act.length)txt('HOLD A CHORD',hx,35,COL.dim,5.5,'center')},
 // BRASS: a vintage polysynth drawn in isometric line art — keys go down as you play, the 4 panel knobs follow the 4 encoders,
 // and the raised display traces the filter envelope (flat colours only)
 (t,p,l)=>{const s=.82,ox=CX-34,oy=20,P=(x,y,z)=>[ox+(x-y)*.866*s,oy+(x+y)*.5*s-z*s],
      poly=(pts,st,fi,lw=1)=>{g.beginPath();pts.forEach(([x,y,z],i)=>{const q=P(x,y,z);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();if(fi){g.fillStyle=fi;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=lw;g.stroke()}};
    // the new filter envelope: SWELL is its attack (up to 1.5 s), then it settles to a sustain
    const L=140,D=52,Hh=9,bg='#07080a',held=voices.filter(v=>!v.off),sn=since(),at=.02+p[1]*p[1]*1.5,env=tt=>tt<at?tt/at:.55+.45*Math.exp(-(tt-at)/.35),T=Math.max(1.6,at*1.7);
    poly([[0,D,0],[L,D,0],[L,D,Hh],[0,D,Hh]],COL.b,bg);poly([[L,0,0],[L,D,0],[L,D,Hh],[L,0,Hh]],COL.b,bg);poly([[0,0,Hh],[L,0,Hh],[L,D,Hh],[0,D,Hh]],COL.b,bg);
    const dx0=86,dx1=134,dz0=Hh,dz1=Hh+24;poly([[dx0,0,dz0],[dx1,0,dz0],[dx1,0,dz1],[dx0,0,dz1]],COL.g,bg);
    const ex=u=>dx0+3+u*(dx1-dx0-6),ez=v=>dz0+3+v*(dz1-dz0-8);
    g.beginPath();for(let i=0;i<=40;i++){const u=i/40,q=P(ex(u),0,ez(env(u*T)*(.45+p[0]*.55)));i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.strokeStyle=COL.g;g.lineWidth=1.2;g.stroke();
    if(held.length){const u=Math.min(1,sn/T),q=P(ex(u),0,ez(env(u*T)*(.45+p[0]*.55)));circ(q[0],q[1],1.8,COL.o,true)}
    p.forEach((v,i)=>{const kx=12+i*19,ky=13,r=6*s,[cx,cy]=P(kx,ky,Hh+2),a=(-.75+v*1.5)*Math.PI-Math.PI/2+.785,[tx,ty]=P(kx+Math.cos(a)*r,ky+Math.sin(a)*r,Hh+2);
      const[bx,by]=P(kx,ky,Hh);g.fillStyle=bg;g.beginPath();g.ellipse(bx,by,r*1.06,r*.61,0,0,6.283);g.fill();g.strokeStyle=TC[i];g.lineWidth=1;g.stroke();
      g.beginPath();g.ellipse(cx,cy,r*1.06,r*.61,0,0,6.283);g.fillStyle=TC[i];g.fill();ln(cx,cy,tx,ty,bg,1.4)});
    const kw=(L-8)/15,WI=[0,-1,1,-1,2,3,-1,4,-1,5,-1,6],down=new Set(),bdown=new Set();
    held.forEach(v=>{const r=v.note-base(),o=Math.floor(r/12),pc=((r%12)+12)%12;if(WI[pc]>=0)down.add(o*7+WI[pc]);else bdown.add(o*7+WI[pc-1])});
    for(let k=0;k<15;k++){const x=4+k*kw,dn=down.has(k),z=dn?Hh-1.5:Hh;poly([[x,30,z],[x+kw,30,z],[x+kw,D-3,z],[x,D-3,z]],COL.w,dn?COL.o:bg,.8)}
    for(let k=0;k<14;k++)if([0,1,3,4,5].includes(k%7)){const x=4+(k+1)*kw-kw*.32,dn=bdown.has(k),z=dn?Hh+1.5:Hh+3;poly([[x,30,z],[x+kw*.64,30,z],[x+kw*.64,44,z],[x,44,z]],COL.w,dn?COL.o:COL.b,.6)}
    const vx=40,vy=70,vr=28,na=-2.4+clamp(l*1.25)*1.66;g.strokeStyle=COL.w;g.lineWidth=1;g.beginPath();g.arc(vx,vy,vr,-2.4,-.74);g.stroke();
    for(let k=0;k<=8;k++){const a=-2.4+k/8*1.66,r0=k>5?vr-6:vr-4;ln(vx+Math.cos(a)*r0,vy+Math.sin(a)*r0,vx+Math.cos(a)*vr,vy+Math.sin(a)*vr,k>5?COL.o:COL.w,1)}
    g.strokeStyle=COL.o;g.beginPath();g.arc(vx,vy,vr+3,-1.15,-.74);g.stroke();ln(vx,vy,vx+Math.cos(na)*(vr-2),vy+Math.sin(na)*(vr-2),COL.o,1.3);circ(vx,vy,2.2,COL.w,true);
    g.strokeStyle=COL.b;g.lineWidth=1;g.strokeRect(vx-34,vy-36,68,44);txt('VU',vx+30,vy+4.5,COL.b,5,'right');for(let k=0;k<8;k++)led(vx-34+k*9.2,86,k<held.length,COL.o,4);   // a light for each voice that sounds
    synthP[S.slot].env.forEach((v,i)=>{const x=W-56+i*13,y0=26,y1=88,y=y1-v*(y1-y0);ln(x,y0,x,y1,'#2a2d33',1.5);g.fillStyle=TC[i];g.fillRect(x-4,y-2,8,4);txt('ADSR'[i],x,96,COL.dim,5.5,'center')})},
 // AURORA: rippling curtains over stars and hills, in the four flat knob colours
 (t,p,l)=>{g.fillStyle=COL.w;for(let k=0;k<40;k++)if(Math.sin(t*(.5+hash(k)*2)+k)>-.2)g.fillRect(Math.floor(hash(k)*W),Math.floor(16+hash(k+70)*70),1,1);
    const sp=.25*2**(p[3]*4.5),dep=4+p[0]*14,brR=.04*2**(p[3]*3),brt=.65+.35*(.5+.5*Math.sin(t*brR*6.2832));
    // the curtains drift apart and back (the oscillators wandering) and breathe with the slow filter
    [[COL.g,.9,0,0],[COL.b,p[1],1.7,1.5],[COL.w,.4+p[2]*.6,3.1,3]].forEach(([c,amt,ph,ox],b)=>{if(amt<.05)return;g.strokeStyle=c;g.lineWidth=1.1;g.beginPath();const dx=drf(b+2,t,.7)*p[0]*28;
      const len=(8+amt*20)*(.6+l*.8)*brt;for(let x=10+ox;x<W-10;x+=4.5){const xx=x+dx,top=28+b*6+Math.sin(xx*.025+t*sp*1.3+ph)*dep+Math.sin(xx*.071-t*sp*.7)*dep*.4;g.moveTo(xx,top);g.lineTo(xx,top+len*(.5+.5*Math.sin(xx*.04+t*sp+ph*2)**2))}g.stroke()});
    // a breath of air rising off the hills
    for(let k=0;k<34;k++){const yy=(t*5*(.3+hash(k+3))+hash(k+5)*50)%50;g.globalAlpha=.7*(1-yy/50);g.fillStyle=COL.w;g.fillRect(hash(k+11)*W,90-yy,.9,.9)}g.globalAlpha=1;
    g.beginPath();g.moveTo(0,100);for(let x=0;x<=W;x+=6)g.lineTo(x,92-Math.abs(Math.sin(x*.021+1.3))*8-Math.sin(x*.07)*2);g.lineTo(W,100);g.closePath();g.fillStyle='#07080a';g.fill();g.strokeStyle=COL.o;g.lineWidth=1;g.stroke();},
 // ACID: resonant peak sweeping, sparks when it bites
 (t,p,l)=>{const s=since(),f=lastOn.f,base=60*2**(p[0]*7)*(f/110)**.3,pk=Math.min(18000,base*2**(1+p[2]*5.5)),dec=.04+p[3]*p[3]*1.2,fc=Math.min(18000,base+(pk-base)*Math.exp(-s*3/dec)),q=2+p[1]*p[1]*24,y0=90;
   g.shadowColor=COL.g;g.shadowBlur=6;respCurve(fc,.7,q,60,.75,y0,COL.g);g.shadowBlur=0;
   const px=fx2x(fc),py=clamp(60-20*Math.log10(q)*.75,18,y0);
   for(let k=0;k<6+l*30;k++){const life=(t*1.5+hash(k))%1,a=hash(k+5)*6.283;circ(px+Math.cos(a)*life*30,py-Math.abs(Math.sin(a))*life*22+life*life*30,.9,k%3?COL.o:COL.w,true)}
   g.globalAlpha=.35;circ(px,py,6+l*3,COL.o);g.globalAlpha=1;circ(px,py,3+l*3,COL.o,true);ln(24,y0,W-24,y0,'#2a2d34',.6);},
 // HOOVER: three thick saw waves swirling over each other — at each note they bend up from a lower pitch (DIVE),
 // DETUNE pulls them apart, CHORUS makes them sway, TONE is the bar at the bottom
 (t,p,l)=>{const x0=16,x1=W-16,s=since(),dv=p[0]*Math.exp(-s/(.06+p[0]*.25)),A=14+l*12,cyc=5*(1-dv*.6),tn=.12+.88*p[3];   // TONE: less of it rounds the teeth
   ln(x0,CY+.5,x1,CY+.5,'#1c1e22',.6);
   [[COL.b,-1],[COL.g,1],[COL.w,0]].forEach(([c,k],j)=>{const off=k*p[1]*14,ph=t*(.4+j*.13)*(1+p[1]*2),sw=p[2]*6*Math.sin(t*(1.3+j*.4)+j*2);
     g.strokeStyle=c;g.lineWidth=j===2?2.2:1.8;g.beginPath();let py=null;
     for(let i=0;i<=320;i++){const u=i/320,x=x0+(x1-x0)*u,fr=((u*cyc*(1+k*p[1]*.08)+ph)%1+1)%1,y=CY+off+sw*Math.sin(u*6.283+t)+((1-2*fr)*tn+Math.sin(6.2832*fr)*.75*(1-tn))*A;
       if(py!==null&&Math.abs(y-py)>A*tn)g.lineTo(x,py),g.lineTo(x,y);else i?g.lineTo(x,y):g.moveTo(x,y);py=y}g.stroke()});},
 // PLUCK: six strings over a round sound hole; the string nearest the note shakes and fades with DECAY, BODY lights the rings round the hole,
 // the red mark is where the string is plucked (PICK), BRIGHT is the blue bar
 (t,p,l)=>{const x0=16,x1=W-16,hx=CX+46,R=27,now=AC.currentTime,amp=[0,0,0,0,0,0];
   voices.forEach(v=>{if(v.t0>now+.02)return;const age=now-v.t0,rel=v.off?now-(v.offAt??now):0;if(v.off&&rel>.25)return;const f=440*2**((v.note-69)/12),k=clamp(Math.round(Math.log2(Math.max(60,f)/82)*1.4),0,5),
     a=(2+l*14)*Math.exp(-age*(3.2-p[1]*2.6))*(v.off?Math.max(0,1-rel*4):1);if(a>amp[k])amp[k]=a});
   circ(hx,CY,R,COL.w);for(let k=1;k<=3;k++){g.globalAlpha=.15+p[2]*.6*(1-k*.2)+l*.2;circ(hx,CY,R+k*4.5,k===1?COL.o:COL.g)}g.globalAlpha=1;
   g.fillStyle=COL.w;g.fillRect(x0,CY-26,5,52);g.fillStyle=COL.dim;g.fillRect(x1-3,CY-26,3,52);
   for(let k=0;k<6;k++){const y=CY+22.5-k*9,A=amp[k],on=A>.3,w=2.2-k*.3;g.globalAlpha=on?1:.45+.55*p[0];
     plot(u=>y+(on?Math.sin(u*Math.PI)*Math.sin(t*(55+k*9))*A:0),x0+5,x1-3,on?COL.o:k<3?COL.w:'#c9cac4',w,on?120:2);g.globalAlpha=1}   // BRIGHT lights the strings
   const px=x0+5+(x1-x0-8)*(.05+p[3]*.42);g.fillStyle=COL.o;g.beginPath();g.moveTo(px-5,CY-34);g.lineTo(px+5,CY-34);g.lineTo(px,CY-27);g.closePath();g.fill()},
 // TINE: the tines and tone bars of an electric piano, one per key: a held note's tine rings (TINE adds shimmer, BARK reddens the hammer),
 // the two tremolo lights at the top swing from left to right (TREMOLO), TONE is the red bar
 (t,p,l)=>{const n=24,x0=18,x1=W-18,w=(x1-x0)/n,b0=base(),held=new Set();voices.forEach(v=>{if(!v.off)held.add(v.note)});
   const sw=Math.sin(t*4.3*6.283)*p[2];circ(CX-14,22,3.5,COL.b,sw>.05);circ(CX+14,22,3.5,COL.b,sw<-.05);circ(CX-14,22,3.5,COL.b);circ(CX+14,22,3.5,COL.b);
   for(let i=0;i<n;i++){const x=x0+i*w+w/2,on=held.has(b0+i),len=44-i*1.15,y0=30,amp=on?(1.2+l*5)*(.35+p[1]):0;
     g.globalAlpha=on?1:.55+.45*p[3];ln(x-2.2,y0,x-2.2,y0+len*.62,on?COL.g:'#4a4d54',2.4);   // TONE: how light the bars are
     
     g.strokeStyle=on?COL.w:'#3a3d44';g.lineWidth=.9;g.beginPath();for(let s2=0;s2<=10;s2++){const u=s2/10;s2?g.lineTo(x+1+Math.sin(t*48+i)*amp*u*u,y0+u*len):g.moveTo(x+1,y0)}g.stroke();
     g.fillStyle=on?(p[0]>.6?COL.o:COL.w):'#1f2126';g.beginPath();g.rect(x-2.5,y0+len+2,6,3,1);g.fill();g.globalAlpha=1}},
 // BOOM: a subwoofer that pushes out with each note and the level (DRIVE adds red rings), and the pitch drop drawn beside it:
 // PUNCH is how far it falls from, GLIDE how long a slide takes; the dot follows the last note
 (t,p,l)=>{const s=since(),cx=CX-78,R=32,hit=Math.exp(-s*5)*(.4+p[0]*.6),push=hit*3+l*3;
   g.strokeStyle=COL.dim;g.lineWidth=1;g.strokeRect(cx-R-8.5,CY-R-8.5,2*R+17,2*R+17);[[cx-R-4,CY-R-4],[cx+R+4,CY-R-4],[cx-R-4,CY+R+4],[cx+R+4,CY+R+4]].forEach(([x,y])=>circ(x,y,1.2,COL.dim,true));
   for(let k=0;k<Math.round(p[1]*4);k++){g.globalAlpha=.5-k*.1;circ(cx,CY,R+2+k*2.2+push*.4,COL.o)}g.globalAlpha=1;
   circ(cx,CY,R,COL.w);g.globalAlpha=.3+.7*p[3];circ(cx,CY,R*.78+push*.6,COL.w);circ(cx,CY,R*.52+push*.9,COL.w);g.globalAlpha=1;   // TONE lights the cone's rings
   circ(cx,CY,8+push*1.4,COL.o,true);
   const gx0=CX-20,gx1=W-18,gy0=24,gy1=CY+30,T=.5,dr=p[0]*2.4,tt=.015+p[0]*.07;ln(gx0,gy1+.5,gx1,gy1+.5,COL.dim,.5);
   plot(u=>{const tm=u*T,dv=dr*Math.exp(-tm/(tt/3));return gy1-12-dv/2.4*(gy1-gy0-20)},gx0,gx1,COL.b,1.6);
   const u=Math.min(1,s/T),dv=dr*Math.exp(-u*T/(tt/3));circ(gx0+(gx1-gx0)*u,gy1-12-dv/2.4*(gy1-gy0-20),2.6+l*2,COL.o,true)},
 // MALLET: a row of bars over resonator tubes: MATERIAL colours them (wood red, metal blue, glass white), a held note lights its bar
 // and a mallet comes down on it, HARDNESS is the mallet's size, TREMOLO spins the little fans in the tubes
 (t,p,l)=>{const n=15,x0=20,x1=W-20,w=(x1-x0)/n,b0=base(),mc=p[0]<.34?COL.o:p[0]<.67?COL.b:COL.w,WI=[0,0,1,1,2,3,3,4,4,5,5,6],on=new Set();
   const now=AC.currentTime,age=new Map();voices.forEach(v=>{if(v.t0>now+.02)return;const a=now-v.t0,k=v.note-b0;if((!v.off||a<.4)&&k>=0&&k<25){const i=Math.floor(k/12)*7+WI[((k%12)+12)%12];on.add(i);if(!age.has(i)||a<age.get(i))age.set(i,a)}});
   for(let i=0;i<n;i++){const x=x0+i*w,bh=36-i*1.3,y=24+(36-bh)/2,hit=on.has(i),th=18-i*.6;
     g.strokeStyle='#3a3d44';g.lineWidth=.8;g.strokeRect(x+w*.3,y+bh+4,w*.4,th);
     const a=t*p[3]*14+i;ln(x+w/2-Math.cos(a)*2.5,y+bh+7,x+w/2+Math.cos(a)*2.5,y+bh+7,p[3]>.02?COL.g:'#3a3d44',1);
     if(hit){g.fillStyle=mc;g.fillRect(x+1,y,w-2,bh)}else{g.strokeStyle=mc;g.globalAlpha=.55;g.lineWidth=1;g.strokeRect(x+1.5,y+.5,w-3,bh);g.globalAlpha=1}
     circ(x+w/2,y+3,.9,hit?'#07080a':mc,true);circ(x+w/2,y+bh-3,.9,hit?'#07080a':mc,true);
     if(hit){const r=2+p[1]*2.5,dy=Math.min(1,age.get(i)*12);circ(x+w/2,y-4-r-(1-dy)*6,r,COL.w,true);ln(x+w/2,y-4-2*r-(1-dy)*6,x+w/2+6,y-20,COL.dim,1)}}},
 // GRAIN: the sound being cut up (the slot's sample or the built-in texture), the window that POSITION and SPRAY pick from,
 // and each grain as a dot that rises and fades as it plays
 (t,p,l)=>{const sm=slotSmp[S.slot],pk=sm?sm.pk:grainPk(),x0=16,ww=W-32,yc=CY+12,now=performance.now();
   for(let i=0;i<160;i++){const h=1+pk[i]*24;g.fillStyle='#2a2d34';g.fillRect(x0+i*ww/160,yc-h,ww/160-.4,h*2)}
   const sp=p[3]*.175,a=clamp(p[0]-sp),b=clamp(p[0]+sp);g.fillStyle=COL.b;g.globalAlpha=.18;g.fillRect(x0+a*ww,26,(b-a)*ww+1,68);g.globalAlpha=1;ln(x0+p[0]*ww,24,x0+p[0]*ww,96,COL.b,1.4);
   GRV.forEach(q=>{const age=(now-q.at)/q.d;if(age<0||age>1.6)return;g.globalAlpha=clamp(1-age/1.6);circ(x0+q.u*ww,yc-age*34,1.2+p[1]*3,age<1?COL.o:COL.w,true)});g.globalAlpha=1;},
 // VOWEL: a little choir of three singers. Their mouths take the shape of the vowel (A wide open, E wide, I a thin smile, O round,
 // U small and pursed) and open with the level; SIZE makes them small or tall, BREATH puffs from their mouths, VIBRATO makes them sway.
 // The vowel is shown big on the left, and the three formant peaks stand as bars on the right
 (t,p,l)=>{const x=p[0]*4,i0=Math.min(3,Math.floor(x)),u=x-i0,M=[[.9,.95],[1,.4],[1.05,.2],[.55,1],[.36,.55]],mw=M[i0][0]+(M[i0+1][0]-M[i0][0])*u,mh=M[i0][1]+(M[i0+1][1]-M[i0][1])*u,
     r=13+p[1]*9,open=.45+l*1.6,base=92;
   bigN('AEIOU'[Math.round(x)],30,64,COL.w,34,'center');
   [[CX-66,COL.b,0],[CX,COL.g,1.3],[CX+66,COL.w,2.6]].forEach(([hx,c,ph],k)=>{
     const cx=hx+Math.sin(t*1.4+ph)*p[3]*4,sh=base-r*.9,hy=sh-r*1.05+Math.sin(t*2+ph)*.6;
     g.beginPath();g.ellipse(cx,base,r*1.5,r*.9,0,Math.PI,0);g.closePath();g.fillStyle=c;g.globalAlpha=.2;g.fill();g.globalAlpha=1;g.strokeStyle=c;g.lineWidth=1;g.stroke();
     g.beginPath();g.arc(cx,hy,r,0,6.283);g.fillStyle='#07080a';g.fill();g.strokeStyle=c;g.lineWidth=1.2;g.stroke();
     [-1,1].forEach(sd=>{g.beginPath();g.arc(cx+sd*r*.38,hy-r*.12,r*.15,Math.PI*1.15,Math.PI*1.85);g.strokeStyle=c;g.lineWidth=1;g.stroke()});
     const w=r*.6*mw,h=Math.max(1.2,r*.5*mh*open),my=hy+r*.42;g.beginPath();g.ellipse(cx,my,w,h,0,0,6.283);g.fillStyle='#07080a';g.fill();g.strokeStyle=COL.o;g.lineWidth=1.6;g.stroke();
     for(let q=0;q<Math.round(p[2]*5);q++){const a=(t*.6+q/5+k*.17)%1;g.globalAlpha=(1-a)*.6;circ(cx+Math.sin(a*6+q+k)*4,my-h-2-a*20,1+a*2.4,COL.w)}g.globalAlpha=1});
   const F=[[800,1150,2900],[350,2000,2800],[270,2140,2950],[450,800,2830],[325,700,2530]],G=[[1,.5,.25],[1,.35,.2],[1,.25,.2],[1,.4,.15],[1,.25,.1]],sz=2**((.5-p[1])*.8);
   for(let k2=0;k2<3;k2++){const fr=(F[i0][k2]+(F[i0+1][k2]-F[i0][k2])*u)*sz,ga=G[i0][k2]+(G[i0+1][k2]-G[i0][k2])*u,fx=292+clamp(Math.log2(fr/250)/4)*30,hh=10+ga*62*(.5+l*.8);
     g.fillStyle=TC[k2];g.fillRect(fx-2,96-hh,4,hh)}ln(286,96.5,326,96.5,'#3a3d44',.8)},
 // CHIP: the wave in big pixels (pulse width, stepped triangle or noise), and a pixel piano roll of the notes the arpeggio steps through
 (t,p,l)=>{const w=idx(p[0],5),s=Math.min(1.6,ZH/86),px=s>1.1?5:4,cols=Math.floor(160/px),cyc=cols/4,x0=12,cy=Math.round(ZC-px/2),
    A=[null,[0,12],[0,4,7,12],[0,3,7,12]][idx(p[1],4)],st=1/(8+p[2]*52),s2=since(),held=voices.filter(v=>!v.off).map(v=>v.note).sort((a,b)=>a-b);
  for(let i=0;i<cols;i++){const u=(i/cyc+t*2)%1;let v;if(w<3)v=u<[.125,.25,.5][w]?1:-1;else if(w===3)v=Math.round((1-4*Math.abs(u-.5))*3)/3;else v=hash(Math.floor(i+t*30))*2-1;
    const y=cy-Math.round(v*5)*px;g.globalAlpha=.35;pf(x0+i*px,Math.min(cy,y),px-1,Math.abs(y-cy)+px-1,COL.g);g.globalAlpha=1;pf(x0+i*px,y,px-1,px-1,i%Math.round(cyc)===0?COL.w:COL.g)}
  const rows=13,px2=Math.max(6,Math.min(7,Math.floor((ZH-12)/rows))),gc=Math.floor(140/px2),gx=W-12-gc*px2,gy=Math.round(ZC-rows*px2/2),pt=performance.now(),dur=(A?st:.15)*1000;
  if(!CHIPR.at||pt-CHIPR.at>=dur){const steps=Math.min(gc,CHIPR.at?Math.floor((pt-CHIPR.at)/dur):1);
    for(let q=0;q<steps;q++){const k=A?Math.floor((s2-(steps-1-q)*st)/st):0;CHIPR.c.push(held.length?{iv:A?A[((k%A.length)+A.length)%A.length]:0}:null)}while(CHIPR.c.length>gc)CHIPR.c.shift();CHIPR.at=pt}
  for(let c2=0;c2<gc;c2++)for(let r2=0;r2<rows;r2++)if((c2+r2)%2===0)pf(gx+c2*px2+px2/2-1.2,gy+r2*px2+px2/2-1.2,2.4,2.4,LC.dv2);
  const IC={0:COL.b,3:COL.g,4:COL.g,7:COL.w,12:COL.o};CHIPR.c.forEach((b,c2)=>{if(!b)return;const x=gx+(gc-CHIPR.c.length+c2)*px2,y=gy+(rows-1-Math.min(12,b.iv))*px2,nw=c2===CHIPR.c.length-1;
    g.globalAlpha=nw?1:.35+.6*c2/CHIPR.c.length;pf(x,y,px2-1,px2-1,IC[b.iv]||COL.g);g.globalAlpha=1;
    if(nw&&Math.floor(pt/90)%2)[[-3,2],[px2+1,2],[2,-3],[2,px2+1]].forEach(([dx,dy])=>pf(x+dx,y+dy,2,2,COL.w))});
  if(!held.length&&!CHIPR.c.some(Boolean))for(let k=0;k<6;k++){if(Math.sin(t*3+k*2.1)>.6)pf(gx+Math.floor(hash(k)*gc)*px2+1,gy+Math.floor(hash(k+9)*rows)*px2+1,px2-2,px2-2,TC[k%4])}},
 // FELT: inside a piano: a felt hammer under each white key's strings strikes when the note plays, its damper lifts while the key is held,
 // the strings shimmer as they ring; WOBBLE turns two little tape reels; TONE is the blue line
 (t,p,l)=>{const n=14,x0=16,x1=W-16,w=(x1-x0)/n,b0=base(),WI=[0,0,1,1,2,3,3,4,4,5,5,6],on=new Map(),s2=since();
   const now=AC.currentTime;voices.forEach(v=>{const k=v.note-b0;if(k<0||k>=24||v.t0>now+.02)return;const age=now-v.t0,rel=v.off?now-(v.offAt??now):0;if(v.off&&rel>.6)return;
     const i=Math.floor(k/12)*7+WI[((k%12)+12)%12],o=on.get(i);if(!o||age<o.age)on.set(i,{held:!v.off,age,rel})});
   for(let k=0;k<3;k++)ln(x0,30+k*4,x1,30+k*4,'#5d6169',.8);
   for(let i=0;i<n;i++){const x=x0+i*w+w/2,o=on.get(i),hit=!!o,lift=!!(o&&o.held),ring=o?(o.held?1.2+l*2:Math.max(0,.9-o.rel*1.5)):0;
     g.fillStyle=lift?'#2a2d34':'#8a8e96';g.fillRect(x-w*.3,lift?16:22,w*.6,5);
     if(hit&&ring>.05){g.strokeStyle=COL.w;g.lineWidth=.8;g.beginPath();for(let k=0;k<=8;k++){const yy=34+Math.sin(t*60+k+i)*ring;k?g.lineTo(x-w/2+k*w/8,yy):g.moveTo(x-w/2,yy)}g.stroke()}
     const hy=o&&o.age<.15?40:52;ln(x,hy+8,x,82,'#5d6169',1.2);g.fillStyle=COL.o;g.beginPath();g.ellipse(x,hy+4,w*.32,5+p[2]*2,0,0,6.283);g.fill();
     g.fillStyle=lift?COL.w:'#3a3d44';g.fillRect(x0+i*w+1,86,w-2,8)}
   if(p[3]>.02)[[W-44,20],[W-26,20]].forEach(([x,y])=>{circ(x,y,6,COL.g);const a=t*p[3]*8;ln(x,y,x+Math.cos(a)*5,y+Math.sin(a)*5,COL.g,1)});
   ln(x0,98,x1,98,'#1f2227',1.2);ln(x0,98,x0+(x1-x0)*p[0],98,COL.b,1.2)},
 // BOW: four strings from the nut to the bridge. The string nearest each note shows a bowed string's travelling corner (slowed down)
 // inside its envelope; the bow (green stick) crosses at POSITION and slides while notes are held, PRESSURE thickens its blue hair,
 // BODY draws the edge of the wooden body round the bridge, VIBRATO wobbles the red finger dot
 (t,p,l)=>{const x0=24,x1=W-40,now=AC.currentTime,amp=[0,0,0,0],held=[0,0,0,0],fa=[0,0,0,0];let any=false;
   voices.forEach(v=>{if(v.t0>now+.02)return;const age=now-v.t0,rel=v.off?now-(v.offAt??now):0;if(v.off&&rel>.5)return;const k=clamp(Math.floor((v.note-base())/6),0,3),
     a=(3+l*10)*Math.min(1,age/.12)*(v.off?Math.max(0,1-rel*2.2):1);if(!v.off)any=true;if(a>amp[k]){amp[k]=a;held[k]=v.off?0:1;fa[k]=age}});
   g.globalAlpha=.2+p[2]*.8;[-1,1].forEach(s=>{g.strokeStyle=COL.w;g.lineWidth=1;g.beginPath();g.moveTo(x1-84,CY+s*37);g.quadraticCurveTo(x1-22,CY+s*22,x1+18,CY+s*37);g.stroke()});g.globalAlpha=1;
   g.fillStyle=COL.w;g.fillRect(x0-5,CY-21,4,42);ln(x1,CY-21,x1,CY+21,COL.w,2.2);ln(x1-5,CY+21,x1+5,CY+21,COL.w,1.2);
   for(let k=0;k<4;k++){const y=CY+16.5-k*11,A=amp[k],wd=1.7-k*.3;
     if(A>.2){const ph=(t*(1.1+k*.3))%1,u=ph<.5?ph*2:2-ph*2,sg=ph<.5?1:-1,xc=x0+(x1-x0)*u,yc=y+sg*A*4*u*(1-u);
       g.globalAlpha=.25;plot(q=>y-A*4*q*(1-q),x0,x1,COL.o,.6,60);plot(q=>y+A*4*q*(1-q),x0,x1,COL.o,.6,60);g.globalAlpha=1;
       g.strokeStyle=COL.o;g.lineWidth=wd;g.beginPath();g.moveTo(x0,y);g.lineTo(xc,yc);g.lineTo(x1,y);g.stroke();
       circ(x0+(x1-x0)*.16+(held[k]&&fa[k]>.3?Math.sin(t*34)*p[3]*4:0),y,2.4,COL.o,true)}
     else ln(x0,y,x1,y,k<2?COL.w:'#c9cac4',wd)}
   const bx=x1-(x1-x0)*(.27-p[1]*.23)*1.5+(any?0:7),dy=any?Math.sin(t*1.6)*8:0,y0=CY-30+dy,y1=CY+30+dy;g.globalAlpha=any?1:.45;
   ln(bx+4,y0,bx+4,y1,COL.g,1.4);ln(bx,y0+3,bx,y1-5,COL.b,.8+p[0]*2.6);ln(bx,y0+3,bx+4,y0,COL.g,1);g.fillStyle=COL.g;g.fillRect(bx-1,y1-5,7,6);g.globalAlpha=1;},
 // REED: a pipe with six finger holes (more close for lower notes) and the standing wave of the note inside: half a wave for the flute,
 // a quarter wave for the clarinet, more when overblown. Puffs of breath leave the mouthpiece (BREATH sets their speed, NOISE how many),
 // the end flares into a bell and the mouthpiece turns into a reed as PIPE goes to the clarinet, VIBRATO wobbles the wave
 (t,p,l)=>{const x0=38,x1=W-46,yt=CY-9,yb=CY+9,now=AC.currentTime,ob=p[0]>.9,c=p[1];let A=0,note=-1;
   voices.forEach(v=>{if(v.t0>now+.02)return;const rel=v.off?now-(v.offAt??now):0;if(v.off&&rel>.3)return;const a=(1.5+l*7)*Math.min(1,(now-v.t0)/.08)*(v.off?Math.max(0,1-rel*3.3):1);if(a>A){A=a;note=v.note}});
   ln(x0,yt,x1,yt,COL.w,1.2);ln(x0,yb,x1,yb,COL.w,1.2);ln(x0,yt,x0,yb,COL.w,1.2);
   g.globalAlpha=1-c;g.fillStyle=COL.w;g.fillRect(x0+6,yt-3,12,3);g.globalAlpha=c;ln(x0,yt,x0-18,CY-2.5,COL.w,1.2);ln(x0,yb,x0-18,CY+2.5,COL.w,1.2);ln(x0-18,CY-2.5,x0-18,CY+2.5,COL.w,1.2);g.globalAlpha=1;
   const fl=c*11;ln(x1,yt,x1+14,yt-fl,COL.g,1.2);ln(x1,yb,x1+14,yb+fl,COL.g,1.2);if(fl<1)ln(x1,yt,x1,yb,COL.g,1.2);
   const pc=note<0?0:((note-base())%12+12)%12,closed=note<0?0:6-Math.round(pc/2);
   for(let i=0;i<6;i++){const hx=x0+64+i*((x1-x0-96)/5);circ(hx,yt-5,2.6,COL.w,i<closed)}
   const sh=u=>(ob?Math.sin(2*Math.PI*u):Math.sin(Math.PI*u))*(1-c)+(ob?Math.cos(1.5*Math.PI*u):Math.cos(Math.PI*u/2))*c,w=Math.cos(t*22)*(1+p[3]*.35*Math.sin(t*31));
   if(A>.05){g.globalAlpha=.25;plot(u=>CY-sh(u)*A,x0+2,x1-2,COL.o,.7,90);plot(u=>CY+sh(u)*A,x0+2,x1-2,COL.o,.7,90);g.globalAlpha=1;plot(u=>CY-sh(u)*A*w,x0+2,x1-2,COL.o,1.4,90)}
   else ln(x0+2,CY,x1-2,CY,'#2a2d34',.8);
   const np=3+Math.round(p[2]*9),sp=.4+p[0]*1.3;for(let i=0;i<np;i++){const q=(t*sp+i*.137)%1;g.globalAlpha=(1-q)*(A>.05?1:.3);circ(x0+12+q*34*(.5+p[0]),yt-7-q*16+Math.sin(i*7+t*3)*2,.8+q*1.6,i%2?COL.w:COL.b,true)}g.globalAlpha=1;},
 // PRISM: a white beam crosses the screen into a large prism in the middle and fans out into 32 rays, one per partial, that fill the
 // right half. Each ray's brightness and thickness is that partial's level now (TILT, ODD/EVEN, SHIMMER and the slow fade of the high
 // ones), the spacing follows STRETCH, and the rays take the four knob colours in turn
 (t,p,l)=>{const px=CX,py=CY+5,s=40,now=AC.currentTime,st=Math.abs(p[1]-.5)<.04?0:(p[1]-.5)*.44,tilt=2.6-2.3*p[0],oe=p[2],sh=p[3],ex=px+.433*s,ey=py-.25*s,nx=px-.433*s;
   let age=99,on=false;voices.forEach(v=>{if(v.t0>now+.02)return;const rel=v.off?now-(v.offAt??now):0;if(v.off&&rel>.5)return;on=true;age=Math.min(age,now-v.t0)});
   const a=[],rmax=Math.pow(32,1+st);let am=0;for(let n=1;n<=32;n++){let w=Math.pow(n,-tilt);if(n>1)w*=n%2?Math.min(1,2*(1-oe)):Math.min(1,2*oe);a.push(w);if(w>am)am=w}
   g.globalAlpha=on?1:.6;ln(14,py+16,nx,ey,COL.w,2);g.globalAlpha=.35;ln(nx,ey,ex,ey,COL.w,1.2);g.globalAlpha=1;  // the beam, and its path through the glass
   // every ray runs to its own point on the right edge (the fundamental at the top), so the fan fills the right half;
   // a partial's level (in dB over 48 dB, so quiet ones still show) sets how bright and how thick its ray is
   const x1=W-16;ln(x1+2,19,x1+2,95,'#1f2227',1);
   for(let i=31;i>=0;i--){const n=i+1,u=(Math.pow(n,1+st)-1)/(rmax-1),ty=20+u*74,
     md=1-sh*.85*(.5+.5*Math.sin(t*(.08+(n*.618034)%1*.5)*(.4+sh*2.2)*6.283+n*2.4)),
     lv=a[i]/am*md*(on?Math.exp(-age*i*.02*(1+Math.abs(st)*27))*Math.min(1,.35+l*1.4):.3),k=Math.max(0,(20*Math.log10(Math.max(1e-4,lv))+48)/48);
     g.globalAlpha=(on?1:.5)*(.1+.9*k);ln(ex,ey,x1,ty,TC[i%4],(i?.7:1.3)+k*1.5)}g.globalAlpha=1;
   g.strokeStyle=COL.w;g.lineWidth=1.4;g.beginPath();g.moveTo(px,py-s);g.lineTo(px+.866*s,py+.5*s);g.lineTo(px-.866*s,py+.5*s);g.closePath();g.stroke()},
 // BYTE: the formula's 8 output bits as a grid of pixels (one row per bit, the highest on top), scrolling while a note plays; the rows
 // BITS drops turn grey. The formula's name is large on the left, with SHIFT, BITS, RATE and the 16 steps (the one playing is red)
 (t,p,l)=>{const fi=idx(p[0],8),F=BYTEF[fi],nb=8-idx(p[1],8),k=idx(p[2],8),spb=[1,2,4,8][idx(p[3],4)],now=AC.currentTime;let v0=null;
   voices.forEach(v=>{if(v.t0>now+.02)return;const rel=v.off?now-(v.offAt??now):0;if(v.off&&rel>.15)return;if(!v0||v.t0>v0.t0)v0=v});
   const el=v0?now-v0.t0:0,sf=el*S.bpm/60*spb,s=Math.floor(sf),r=Math.floor((sf-s)*256),x0=17,cw=5,nc=Math.floor((W-14-x0)/cw),y0=19,rh=8.7,sc=Math.floor(el*700);
   for(let i=0;i<16;i++){const cur=v0&&(s&15)===i;g.fillStyle=cur?COL.o:'#1f2227';g.fillRect(x0+i*18.75,93,17,3)}
   g.globalAlpha=v0?1:.45;for(let c=0;c<nc;c++){const v=F(sc+c*9,s,k,r)&255;for(let b=0;b<8;b++){const on=(v>>(7-b))&1,x=x0+c*cw,y=y0+b*rh;
     g.fillStyle=!on?'#15171b':b<nb?TC[b>>1]:'#3a3d44';g.fillRect(x,y,cw-1,rh-1.5)}}g.globalAlpha=1},
 // SPIRAL: the eight layers as dots on a spiral, one turn per octave, the lowest in the middle. While a note plays they wind outwards
 // (or inwards) along it, the outermost fading as a new one appears in the middle, so the motion never ends. A dot's size is its
 // layer's level (WIDTH), TONE adds a ring; the direction and the time per octave are written on the left
 (t,p,l)=>{const cx=CX,cy=CY+1,d=(p[1]-.5)*2,dir=Math.abs(d)<.08?0:Math.sign(d)*(Math.abs(d)-.08)/.92,spo=16*Math.pow(2,-p[0]*5),wp=1+(1-p[2])*5,now=AC.currentTime;let v0=null;
   voices.forEach(v=>{if(v.t0>now+.02)return;const rel=v.off?now-(v.offAt??now):0;if(v.off&&rel>1)return;if(!v0||v.t0>v0.t0)v0=v});
   const age=v0?now-v0.t0:0,phi=((dir*age/spo)%1+1)%1,P=x=>{const a=x*6.2832-1.5708,r=3+x*4.4;return[cx+Math.cos(a)*r*2.2,cy+Math.sin(a)*r]};
   g.strokeStyle='#2a2d34';g.lineWidth=1;g.beginPath();for(let x=0;x<=8.001;x+=.02){const [px,py]=P(x);x?g.lineTo(px,py):g.moveTo(px,py)}g.stroke();
   for(let k=0;k<8;k++){const x=k+phi,[px,py]=P(x),am=Math.pow(Math.sin(Math.PI*x/8),wp)*(v0?Math.min(1,.45+l*1.5):.45);
     g.globalAlpha=.2+.8*am;circ(px,py,1+am*2.6,TC[k%4],true);if(p[3]>.05){g.globalAlpha=am*(.3+p[3]*.7);circ(px,py,2.2+am*2.6+p[3]*2,TC[k%4])}}g.globalAlpha=1;},
 // CHAOS: the attractor itself, traced live with the CHAOS setting: one clean loop, then two, four, and finally a shape that never
 // closes. SHAPE tilts the view towards the spiky z, the head of the trace is blue; the regime is named top left
 (t,p,l)=>{const c=2.4+p[0]*3.6,sh=p[1],now=AC.currentTime,on=voices.some(v=>!v.off&&v.t0<=now+.02),C=CHS,h=.02,f=(x,y,z)=>[-y-z,x+.2*y,.2+z*(x-c)];
   for(let i=0;i<(on?70:30);i++){const a=f(C.x,C.y,C.z),m=f(C.x+a[0]*h/2,C.y+a[1]*h/2,C.z+a[2]*h/2);C.x+=m[0]*h;C.y+=m[1]*h;C.z+=m[2]*h;C.tr.push(C.x,(1-sh)*C.y-sh*(C.z*.8-4))}
   if(!Number.isFinite(C.x)||Math.abs(C.x)>200){C.x=1;C.y=1;C.z=0;C.tr=[]}if(C.tr.length>3600)C.tr.splice(0,C.tr.length-3600);
   let mx=1,my=1;for(let i=0;i<C.tr.length;i+=2){mx=Math.max(mx,Math.abs(C.tr[i]));my=Math.max(my,Math.abs(C.tr[i+1]))}C.sx+=(Math.min(118/mx,36/my)-C.sx)*.1;
   const n=C.tr.length/2;g.lineWidth=1;g.beginPath();for(let i=1;i<n;i++){if(i%40===1){g.stroke();g.globalAlpha=(on?.25:.12)+(on?.75:.3)*i/n;g.strokeStyle=COL.w;g.beginPath();g.moveTo(CX+C.tr[2*i-2]*C.sx,CY+2-C.tr[2*i-1]*C.sx)}g.lineTo(CX+C.tr[2*i]*C.sx,CY+2-C.tr[2*i+1]*C.sx)}g.stroke();g.globalAlpha=1;
   if(n)circ(CX+C.tr[2*n-2]*C.sx,CY+2-C.tr[2*n-1]*C.sx,2.6,COL.b,true)},
 // TALK: a skyline of 16 buildings, one per band, as high as the voice in that band right now; their windows light in the four knob
 // colours from the low bands to the high. The source is written top left, and when it is silent the screen says what to do
 (t,p,l)=>{const src=idx(p[0],5),fresh=TALKV.env&&performance.now()-TALKV.at<300,x0=18,x1=W-18,bw=(x1-x0)/16,S2=TALKV.s,sh=Math.abs(p[2]-.5)<.04?0:(p[2]-.5)*1.4;let mx=0;
   for(let b=0;b<16;b++){const v=fresh?Math.min(1,Math.sqrt(TALKV.env[b])*5):0;S2[b]+=(v-S2[b])*.35;mx=Math.max(mx,S2[b])}
   ln(x0-4,94.5,x1+4,94.5,'#3a3d44',1);
   for(let i=0;i<16;i++){g.globalAlpha=.35+.65*Math.sin(t*(.4+hash(i))+i)**2;g.fillStyle=COL.w;g.fillRect(24+hash(i+3)*(W-90),17+hash(i+40)*34,1,1)}g.globalAlpha=1;
   circ(W-44,32,9+mx*3,COL.y,true);circ(W-40-mx*9,30-mx*2,8+mx*2,LC.bg,true);   // the moon fills as the voice gets louder
   for(let b=0;b<16;b++){const x=x0+b*bw+1,w=bw-3,hh=9+hash(b+21)*17+S2[b]*50,y=94-hh;g.strokeStyle='#5d6066';g.lineWidth=.8;g.strokeRect(x+.5,y+.5,w-1,hh-1);
     for(let wy=y+4;wy<92;wy+=6)for(let wx=x+3;wx<x+w-4;wx+=5){const lit=S2[b]>.04&&((wy*7+wx*3+b)%5)<4;g.fillStyle=lit?TC[b>>2]:'#16181c';g.fillRect(wx,wy,2.5,3)}}},
 // BOWL: a bowl seen from just above. STRIKE sends rings across the water-like surface at each note (blue), RUB circles the rim
 // with a stick while the key is held (green), the rim glows and dims at the BEAT rate (white), and GONG hammers rings into it (red)
 (t,p,l)=>{const cx=CX,cy=CY-6,rx=64,ry=19,now=AC.currentTime,beat=.25+p[2]*p[2]*3;let v0=null,held=false;
   voices.forEach(v=>{if(v.t0>now+.02)return;const rel=v.off?now-(v.offAt??now):0;if(v.off&&rel>3)return;if(!v.off)held=true;if(!v0||v.t0>v0.t0)v0=v});
   const age=v0?Math.max(0,now-v0.t0):9,ring=v0?Math.max(0,1-(v0.off?now-(v0.offAt??now):0)/3):0,E=(sx,sy,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(cx,cy,sx,sy,0,0,6.2832);g.stroke()};
   g.strokeStyle=COL.w;g.lineWidth=1.3;g.beginPath();g.moveTo(cx-rx,cy);g.bezierCurveTo(cx-rx+6,cy+44,cx+rx-6,cy+44,cx+rx,cy);g.stroke();ln(cx-18,cy+34,cx+18,cy+34,COL.w,1.3);
   if(p[3]>.05){g.globalAlpha=p[3];[.3,.55,.78].forEach(k=>E(rx*k,ry*k,COL.o,1));circ(cx,cy,3,COL.o,true);g.globalAlpha=1}
   if(p[0]>.02&&age<4)for(let k=0;k<3;k++){const q=(age*.9+k/3)%1;g.globalAlpha=(1-q)*Math.exp(-age*.8)*Math.min(1,p[0]*1.5);E(rx*q,ry*q,COL.b,1.2)}g.globalAlpha=1;
   g.globalAlpha=.45+.55*(ring?(.55+.45*Math.cos(t*beat*6.2832))*ring:0);E(rx,ry,COL.w,1.6);g.globalAlpha=1;
   if(held&&p[1]>.02){const a=t*2.4,px=cx+Math.cos(a)*rx,py=cy+Math.sin(a)*ry;g.globalAlpha=.35;g.strokeStyle=COL.g;g.lineWidth=2;g.beginPath();g.ellipse(cx,cy,rx,ry,0,a-.9,a);g.stroke();g.globalAlpha=1;ln(px,py,px+Math.cos(a)*10+8,py-30,COL.g,2.4)}},
  // TABLE: the set's eight waves stacked from front to back. The wave playing now (between two of them, moved by MOTION, bent by WARP)
  // is drawn bright at its place in the stack, with a green mark on the scale beside it; the set is named on the left
  (t,p,l)=>{const s=idx(p[0],8),V=tblView(s),v0=newestV(.6),age=v0?Math.max(0,AC.currentTime-v0.t0):0,m=(p[2]-.5)*2,mu=(Math.abs(m)-.04)/.96;
    let pos=p[1];if(v0&&Math.abs(m)>=.04){if(m<0)pos+=(1-pos)*Math.exp(-age/(.04*2**((1-mu)*6.5)));else{pos+=.5*Math.sin(6.2832*age*.06*2**(mu*5.5));if(pos<0)pos=-pos;if(pos>1)pos=2-pos}}
    const x0=112,ww=150,y0=84,A=9,DX=6,DY=7.5,d=.5-.45*p[3],pf=pos*7,i0=Math.min(6,Math.floor(pf)),fu=pf-i0,rd=(a,x)=>{const q=x*128,i=Math.min(127,q|0);return a[i]+(a[i+1]-a[i])*(q-i)};
    for(let i=7;i>=0;i--){const ox=x0+i*DX,oy=y0-i*DY;g.globalAlpha=Math.abs(pf-i)<1?.8:.4;plot(u=>oy-V[i][Math.round(u*128)]*A,ox,ox+ww,'#5d6066',.8,128)}g.globalAlpha=1;
    const ox=x0+pf*DX,oy=y0-pf*DY,am=A*(v0?1+Math.min(.35,l*.5):1);
    plot(u=>{const x=u<d?u*.5/d:.5+(u-d)*.5/(1-d);return oy-(rd(V[i0],x)*(1-fu)+rd(V[i0+1],x)*fu)*am},ox,ox+ww,COL.w,v0?1.6:1.1,200);
    const sx=x0+ww+10;ln(sx,y0,sx+7*DX,y0-7*DY,'#2a2d34',1);for(let i=0;i<8;i++)circ(sx+i*DX,y0-i*DY,1,'#5d6066',true);circ(sx+pf*DX,y0-pf*DY,2.6,COL.g,true);},
  // SYNC: the synced wave as a scope shows it. The slave saw (blue) starts again at each period of the master (the green marks), so more
  // of its teeth fit in a period as SYNC rises, and SWEEP squeezes them at the start of each note; DETUNE's second pair is the faint
  // white trace, TONE the red bar. The ratio sounding now is written large on the left
  (t,p,l)=>{const v0=newestV(.3),age=v0?Math.max(0,AC.currentTime-v0.t0):0,sw=p[1]*p[1]*36,r=2**(p[0]*3)*2**((v0?sw*Math.exp(-age/(.06+p[1]*.45)):0)/12),x0=16,x1=W-16,yc=CY,A=27,cy=4;
    for(let c=0;c<=cy;c++){const x=x0+(x1-x0)*c/cy;ln(x,yc-A-3,x,yc+A+3,'#22252b',1);g.fillStyle=COL.g;g.fillRect(x-1.5,yc-A-8,3,3)}ln(x0,yc,x1,yc,'#1a1c20',.6);
    const sc=v0?Math.min(1,.55+l*1.8):.55,tr=(ph0,c,a,w)=>{g.globalAlpha=a;plot(u=>{const pm=u*cy+ph0,ps=(pm-Math.floor(pm))*r;return yc-(2*(ps-Math.floor(ps))-1)*A*sc},x0,x1,c,w,600);g.globalAlpha=1};
    if(p[2]>.02)tr((t*p[2]*.8)%1,COL.w,.35,1);tr(0,COL.b,1,1.4);ln(x0,yc+A+10,x0+(x1-x0)*p[3],yc+A+10,COL.o,2);},
  // KINK: on the left, the bend itself: the phase going in (across) and coming out (up). A straight diagonal is a plain cosine; DEPTH pulls
  // it into the SHAPE (green) and DECAY lets it relax while a note plays. On the right, two periods of the wave it makes (white), with
  // RESO's resonant part in red
  (t,p,l)=>{const sh=idx(p[0],4),v0=newestV(.4),age=v0?Math.max(0,AC.currentTime-v0.t0):0,tau=p[2]>.97?1e9:.03*2**(p[2]*8),a=p[1]*(v0?Math.exp(-age/tau):1),rs=p[3],
      bx=16,by=30,bs=56,R=1+a*15,res=u=>(1-u)*(1-Math.cos(6.2832*u*R))*.5,nf=1/((1-rs)+rs*1.95);
    g.strokeStyle='#2a2d34';g.lineWidth=1;g.strokeRect(bx+.5,by+.5,bs,bs);ln(bx,by+bs,bx+bs,by,'#2a2d34',.8);
    plot(u=>by+bs-KINKQ(sh,a,u,.01)*bs,bx,bx+bs,COL.g,1.4,160);
    const x0=92,x1=W-16,yc=CY+3,A=30*nf*(v0?Math.min(1,.6+l*1.6):.6);ln(x0,yc,x1,yc,'#1a1c20',.6);
    plot(u=>{const ph=(u*2)%1;return yc-(-Math.cos(6.2832*KINKQ(sh,a,ph,.01))*(1-rs)+rs*2.6*(res(ph)-.25))*A},x0,x1,COL.w,1.4,400);
    if(rs>.02){g.globalAlpha=.8;plot(u=>yc-rs*2.6*(res((u*2)%1)-.25)*A,x0,x1,COL.o,1,400);g.globalAlpha=1}},
  // RING: a ring whose edge carries the product of the two waves, turning at the FINE offset (MIX blends the plain triangle in). On the
  // right, the spectrum: the triangle's harmonics (green) and the ring's pairs either side of each (blue), which fade as DECAY runs out.
  // Whole and half ratios make a tone, the others a bell
  (t,p,l)=>{const r=RINGR[idx(p[0],16)],hz=ringHz(p[2]),mx=p[1],v0=newestV(.5),age=v0?Math.max(0,AC.currentTime-v0.t0):0,rl=p[3]>.97||!v0?1:Math.exp(-age*6.9/(.05*2**(p[3]*7))),
      cx=66,cy=CY+2,R0=26,A=10*(v0?.8+Math.min(.5,l*.6):.8),rot=t*.25,sp=hz?t*Math.sign(hz)*Math.min(3,Math.abs(hz))*.5:0;
    circ(cx,cy,R0,'#2a2d34');g.strokeStyle=COL.w;g.lineWidth=1.3;g.beginPath();
    for(let i=0;i<=360;i++){const x=i/360,tri=x<.25?4*x:x<.75?2-4*x:4*x-4,md=Math.sin(6.2832*(x*(r||4)+sp)),rr=R0+(tri*(1-mx)+tri*md*mx*1.4*rl)*A,an=x*6.2832+rot,px=cx+Math.cos(an)*rr,py=cy+Math.sin(an)*rr;i?g.lineTo(px,py):g.moveTo(px,py)}g.stroke();
    const sx0=124,sx1=W-16,yb=92,hs=68,fx=k=>sx0+(sx1-sx0)*k/10,bar=(k,a,c)=>{if(k<0||k>10||a<.003)return;const h=hs*Math.max(0,1+Math.log10(a)/2.2);g.fillStyle=c;g.fillRect(fx(k)-1,yb-h,2,h)};
    ln(sx0,yb+.5,sx1,yb+.5,'#3a3d44',1);for(let k=0;k<=10;k++)ln(fx(k),yb+1,fx(k),yb+3,'#3a3d44',1);
    const fr=r||Math.abs(hz)/Math.max(30,lastOn.f);for(let n=1;n<=9;n+=2){const a=1/(n*n);bar(n,a*(1-mx),COL.g);bar(Math.abs(n-fr),a*mx*.7*rl,COL.b);bar(n+fr,a*mx*.7*rl,COL.b)}},
  // FUZZ: a guitar's strings on the left (a held note's string shakes) with the pickup (blue) where PICKUP puts it, from the neck to the
  // bridge, and a cable to the amp. The amp's four knobs follow the encoders, its little screen shows a wave squared off by FUZZ (green),
  // the speaker pumps with the level, and FEEDBACK sends rings from the speaker back to the strings while a note is held
  (t,p,l)=>{const now=AC.currentTime,nut=16,br=148,ys=k=>33+k*8.6,amp=[0,0,0,0,0,0];let held=false;
    voices.forEach(v=>{if(v.t0>now+.02)return;const age=now-v.t0,rel=v.off?now-(v.offAt??now):0;if(v.off&&rel>.4)return;if(!v.off)held=true;
      const k=5-clamp(Math.round((v.note-40)/6),0,5);amp[k]=Math.max(amp[k],(Math.exp(-age*.7)+(v.off?0:p[2]*.6*Math.min(1,age)))*(v.off?Math.exp(-rel*9):1))});
    g.fillStyle='#0e0f12';g.fillRect(nut,29,58,52);for(let i=0;i<6;i++){const x=nut+58*(1-Math.pow(.84,i))/(1-Math.pow(.84,6));ln(x,29,x,81,'#2a2d34',i?1:2)}
    const px=80+p[0]*56;g.strokeStyle=COL.b;g.lineWidth=1.2;g.strokeRect(px-4,28.5,8,53);g.fillStyle='#4a4e57';g.fillRect(br,28,4,54);
    for(let k=0;k<6;k++){const y=ys(k),a=Math.min(1,amp[k])*3.2;g.strokeStyle=a>.05?COL.w:'#8a8e96';g.lineWidth=.6+k*.16;g.beginPath();
      for(let i=0;i<=60;i++){const u=i/60,x=nut+(br-nut)*u,yy=y+a*Math.sin(Math.PI*u)*Math.sin(t*47+k*1.7+u*2);i?g.lineTo(x,yy):g.moveTo(x,yy)}g.stroke();circ(px,y,.9,COL.b,true)}
    g.strokeStyle='#5d6066';g.lineWidth=1.2;g.beginPath();g.moveTo(br+4,74);g.bezierCurveTo(br+24,98,176,94,188,84);g.stroke();
    const ax=186,ay=20,aw=W-14-ax,ah=76;g.strokeStyle=COL.w;g.lineWidth=1.1;g.strokeRect(ax+.5,ay+.5,aw,ah);ln(ax,ay+14,ax+aw,ay+14,'#3a3d44',1);
    p.forEach((v,i)=>{const kx=ax+12+i*17,ky=ay+7,an=(.75+1.5*v)*Math.PI;circ(kx,ky,4,TC[i]);ln(kx,ky,kx+Math.cos(an)*3.4,ky+Math.sin(an)*3.4,TC[i],1.1)});
    const sx=ax+aw-40,G=1+50*p[1]*p[1],bs=.3*p[1],tb=Math.tanh(bs),nm=Math.max(.3,Math.tanh(G*.9+bs)-tb);g.strokeStyle='#3a3d44';g.lineWidth=1;g.strokeRect(sx+.5,ay+3.5,34,8);
    plot(u=>ay+7.5-(Math.tanh(G*.9*Math.sin(6.2832*2*u)+bs)-tb)/nm*3,sx+2,sx+33,COL.g,1,80);
    const cx=ax+aw/2,cy=ay+46,pu=held?l*3:l*1.5,Rs=22+pu;circ(cx,cy,Rs,COL.w);circ(cx,cy,Rs*.62,'#5d6066');circ(cx,cy,Rs*.24+pu*.4,'#8a8e96',true);
    if(held&&p[2]>.05)for(let k=0;k<3;k++){const q=((t*.9+k/3)%1),rr=Rs+6+q*70;g.globalAlpha=p[2]*(1-q)*.8;g.strokeStyle=COL.w;g.lineWidth=1;g.beginPath();g.arc(cx,cy,rr,Math.PI*.82,Math.PI*1.18);g.stroke()}g.globalAlpha=1},
  // BELLOWS: an accordion. The keyboard end on the left (held notes light up), the bellows in the middle open and close with the air
  // (BELLOWS swells it, SHAKE pulses it, with red marks), and the switch on the right shows the register's reeds as dots in a circle:
  // 16' low, 8' in the middle (MUSETTE adds the green ones beside it), 4' high. HARMONICA draws a harmonica, its holes lighting with the notes
  (t,p,l)=>{const rg=idx(p[0],6),R=BELR[rg],now=AC.currentTime,on=new Set(),v0=newestV(.3),age=v0?Math.max(0,now-v0.t0):0,held=voices.some(v=>!v.off&&v.t0<=now+.02);
    voices.forEach(v=>{if(!v.off&&v.t0<=now+.02)on.add(v.note)});
    const sh=held&&p[3]>.02?Math.sin(t*6.2832*(5.2+p[3]*2.6))*p[3]:0,sw=held?(1-Math.exp(-age/(.3+p[2]*1.2)))*p[2]:0;
    if(!rg){const y0=44+sh*2,x0=36,x1=W-36,nh=10,hw=(x1-x0)/nh;g.fillStyle='#2a2d34';g.fillRect(x0,y0,x1-x0,8);g.fillRect(x0,y0+20,x1-x0,8);g.strokeStyle=COL.w;g.lineWidth=1.1;g.strokeRect(x0+.5,y0+.5,x1-x0,28);
      for(let i=0;i<nh;i++){const hx=x0+i*hw+hw/2,lit=[...on].some(n=>((n%nh)+nh)%nh===i);g.fillStyle=lit?COL.w:'#07080a';g.fillRect(hx-4,y0+10,8,8);g.strokeStyle='#5d6066';g.strokeRect(hx-3.5,y0+10.5,7,7);
        if(p[1]>.03){g.fillStyle=COL.g;g.globalAlpha=Math.min(1,p[1]*3);g.fillRect(hx-4,y0+6,2,2);g.fillRect(hx+2,y0+6,2,2);g.globalAlpha=1}
        if(lit&&p[2]>.02)for(let k=0;k<3;k++){const q=(t*(.6+p[2])+k/3+i*.13)%1;g.globalAlpha=(1-q)*p[2];circ(hx+Math.sin(k*2+i)*3,y0+32+q*24,1.2,COL.w,true)}g.globalAlpha=1}return}
    const kx0=30,kx1=72,y0=28,y1=92,wd=150*(.82+sw*.12+sh*.06),fx0=kx1,fx1=fx0+wd,nf=12;
    g.strokeStyle=COL.w;g.lineWidth=1.1;g.strokeRect(kx0+.5,y0+.5,kx1-kx0,y1-y0);
    const b0=base(),WI=[0,0,1,1,2,3,3,4,4,5,5,6],BK=[0,1,0,1,0,0,1,0,1,0,1,0],kh=(y1-y0-4)/14;
    for(let i=0;i<14;i++){const y=y1-2-(i+1)*kh,lit=[...on].some(n=>{const k=n-b0;return k>=0&&k<24&&!BK[((k%12)+12)%12]&&Math.floor(k/12)*7+WI[((k%12)+12)%12]===i});g.fillStyle=lit?COL.w:'#1c1e22';g.fillRect(kx0+14,y+.6,kx1-kx0-16,kh-1.2)}
    for(let i=0;i<14;i++){const y=y1-2-(i+1)*kh;if([0,1,3,4,5].includes(i%7)&&i<13){const k=Math.floor(i/7)*12+[1,3,0,6,8,10,0][i%7],lit=on.has(b0+k);g.fillStyle=lit?COL.o:'#07080a';g.fillRect(kx0+14,y-kh*.3,(kx1-kx0-16)*.55,kh*.6)}}
    for(let i=0;i<=nf;i++){const x=fx0+wd*i/nf;ln(x,y0+(i%2?4:0),x,y1-(i%2?4:0),i%2?'#5d6066':COL.w,.9)}
    g.strokeStyle=COL.w;g.lineWidth=1;g.beginPath();for(let i=0;i<=nf;i++){const x=fx0+wd*i/nf;g.lineTo(x,y0+(i%2?4:0))}g.stroke();g.beginPath();for(let i=0;i<=nf;i++){const x=fx0+wd*i/nf;g.lineTo(x,y1-(i%2?4:0))}g.stroke();
    const rx0=fx1,rx1=Math.min(W-14,rx0+50);g.strokeRect(rx0+.5,y0+.5,rx1-rx0,y1-y0);for(let i=0;i<4;i++)for(let j=0;j<3;j++)circ(rx0+12+j*12,y0+44+i*6,1.6,'#5d6066',true);
    const sx=(rx0+rx1)/2,sy=y0+18,sr=11;circ(sx,sy,sr,COL.b);ln(sx-sr*.94,sy-4,sx+sr*.94,sy-4,'#3a3d44',.8);ln(sx-sr*.94,sy+4,sx+sr*.94,sy+4,'#3a3d44',.8);
    if(R[2])circ(sx,sy-7.5,1.8,COL.b,true);if(R[1])circ(sx,sy,1.8,COL.b,true);if(R[0])circ(sx,sy+7.5,1.8,COL.b,true);
    if(p[1]>.03){g.globalAlpha=Math.min(1,p[1]*3);const my=R[1]?sy:R[2]?sy-7.5:sy+7.5;circ(sx-5,my,1.5,COL.g,true);circ(sx+5,my,1.5,COL.g,true);g.globalAlpha=1}
    if(sh)for(let k=0;k<3;k++)ln(fx1-6+k*4+sh*3,y1+3,fx1-6+k*4+sh*3,y1+6,COL.o,1);}
];
