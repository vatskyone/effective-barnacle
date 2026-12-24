function drawFx(t,P){const ty=P.fxType,p=P.fx[ty];if(ty>=4){FXDRAW[ty-4](t,p);return}FXDRAW_A[ty](t,p)}
const FXDRAW_A=[
 // ECHO: the note and its repeats, spaced by TIME and fading by REPEAT, their tips lit by TONE; a pulse runs from one repeat to the next
 (t,p)=>{const L=S.lvl,x0=26,x1=232,gap=7+p[0]*30,n=Math.min(14,Math.floor((x1-x0)/gap)+1),per=.25+p[0]*.9,ph=(t/per)%n,yb=CY+32;
  ln(x0,yb+.5,x1,yb+.5,'#2a2d34',.6);
  for(let k=0;k<n;k++){const x=x0+k*gap,a=k?Math.pow(.25+p[1]*.7,k)*(.5+p[3]*.5):1,h=Math.max(1.5,(20+L*8)*a),hot=Math.floor(ph)===k;
   ln(x,yb+2.5,x,yb+4,'#3a3d44',.6);g.globalAlpha=clamp(.2+a);ln(x,yb-1.5,x,yb-h*2+1.5,k?COL.b:COL.w,3);if(k){g.globalAlpha=clamp(a*2)*p[2];circ(x,yb-h*2+1,2,COL.y,true)}g.globalAlpha=1;if(hot)circ(x,yb-h*2-6,2+L*2,COL.o,true)}g.globalAlpha=1;},
 // ROOM: a room seen from above; reflections spread from the sound and fade with DAMP
 (t,p)=>{const L=S.lvl,s=Math.min(1.7,ZH/86),w=Math.min(206,(70+p[0]*136)*1.1),h=Math.min(ZH-34,(40+p[0]*30)*s),rx=CX-w/2,ry=ZC-h/2+4,sx=rx+14*s+p[2]*30*s,sy=ry+h/2;
  prr(rx,ry,w,h,COL.w,PW.m,2.5);
  g.save();g.beginPath();g.rect(rx+1,ry+1,w-2,h-2);g.clip();
  for(let k=0;k<8;k++){const r=((t*28*s+k*18*s)%(18*8*s)),a=clamp(1-r/(18*8*s))*(1-p[1]*.6)*(.3+p[3]*.7+L*.5);g.globalAlpha=clamp(a);pc(sx,sy,r,k%2?COL.b:COL.g,PW.s)}
  g.restore();g.globalAlpha=1;g.setLineDash([2,3]);pl(rx+2,sy,sx-7*s,sy,COL.w,PW.h);g.setLineDash([]);
  g.globalAlpha=.35;pc(sx,sy,(6+L*3)*s,COL.o,PW.s);g.globalAlpha=1;pd(sx,sy,(3+L*3)*s,COL.o)},
 // CRUSH: the clean wave and the crushed, driven one in big steps
 (t,p)=>{const L=S.lvl,x0=24,x1=232,st=2**(12-Math.round(p[0]*10))/2,qs=Math.min(st,12),A=24+L*6,sh=Math.max(1,Math.round(p[0]*p[0]*12));
  if(qs<=12)for(let k=-qs;k<=qs;k++)ln(x0,CY-k/qs*A,x1,CY-k/qs*A,k?'#121418':'#1c1e22',.6);
  plot(u=>CY-Math.sin(u*6.283*2+t)*A,x0,x1,'rgba(255,255,255,.18)');
  g.strokeStyle=COL.b;g.lineWidth=1.6;g.beginPath();for(let x=x0;x<=x1;x+=sh){const u=(x-x0)/(x1-x0),v=Math.round(Math.tanh(Math.sin(u*6.283*2+t)*(1+p[1]*3))*qs)/qs,y=CY-v*A;x===x0?g.moveTo(x,y):g.lineTo(x,y);g.lineTo(x+sh,y)}g.stroke();},
 // SWIRL: four phase-shifted waves weaving around each other
 (t,p)=>{const x0=24,x1=232,L=S.lvl;ln(x0,CY,x1,CY,'#1a1c20',.6);for(let k=0;k<4;k++){const f=u=>CY+Math.sin(u*6.283*(1+k*.5)+t*(.3+p[0]*6)+k*(1+p[2]*2))*(8+p[1]*22+L*4)*(1-k*.15);plot(f,x0,x1,TC[k],1.3);circ(x1,f(1),2.2,TC[k],true)}}];
const bigN=(s,x,y,c,size,al='left')=>{g.fillStyle=c;g.font=`200 ${size}px ${FONT}`;g.textAlign=al;g.fillText(s,x,y)};
const FXDRAW=[
 // BOUNCE: a ball bouncing between the left and right walls, losing height with each repeat
 (t,p)=>{const x0=26,x1=228,gy=92,L=S.lvl,fb=Math.max(.05,p[2]*.88),n=7,T=.025+Math.pow(p[0],1.6)*.75,wob=p[1],H=k=>60*Math.pow(fb,k*.6);
  ln(x0,22,x0,gy,COL.b,1.4);ln(x1,22,x1,gy,COL.b,1.4);ln(x0,gy+.5,x1,gy+.5,'#2a2d34',.6);
  const arc=(k,u)=>{const a=k%2?x1:x0,b=k%2?x0:x1;return[a+(b-a)*u,gy-4*H(k)*u*(1-u)+Math.sin(u*24+t*(2+wob*8)+k)*wob*3.5*Math.sin(Math.PI*u)]};
  for(let k=0;k<n;k++){g.globalAlpha=clamp(1-k/n*.9);g.strokeStyle=k?COL.b:COL.w;g.lineWidth=1.1;g.beginPath();for(let s=0;s<=48;s++){const[x,y]=arc(k,s/48);s?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  const ph=(t/(.3+T*1.6))%n,k=Math.floor(ph),[bx,by]=arc(k,ph-k);g.globalAlpha=.25*clamp(1-(gy-by)/70);g.fillStyle=COL.w;g.beginPath();g.ellipse(bx,gy+.5,4+L*3,1.2,0,0,6.283);g.fill();g.globalAlpha=clamp(1-k/n*.9);circ(bx,by,2.5+L*4,COL.w,true);g.globalAlpha=1;},
 // COIL: a spring in perspective; a ripple runs along it when you play
 (t,p)=>{const x0=40,x1=226,L=S.lvl,turns=7+Math.round(p[1]*11),R=13,N=turns*24;
  g.fillStyle=COL.b;g.beginPath();g.rect(x0-14,CY-15,5,30,1.5);g.fill();g.fillStyle=COL.o;g.beginPath();g.rect(x1+9,CY-15,5,30,1.5);g.fill();ln(x0-9,CY,x0,CY,COL.b,1.2);ln(x1,CY,x1+9,CY,COL.o,1.2);
  for(let pass=0;pass<2;pass++){g.globalAlpha=pass?.4+.6*p[0]:1;g.strokeStyle=pass?COL.w:COL.dim;g.lineWidth=pass?1.3:1;g.beginPath();let pen=false;
    for(let s=0;s<=N;s++){const u=s/N,th=u*turns*6.2832,front=Math.cos(th)>0,
      rip=1+L*1.5*Math.sin(u*14-t*16)*Math.exp(-u*(1.2+p[2]*4))+.05*Math.sin(u*9-t*3),x=x0+6+u*(x1-x0-12)+Math.cos(th)*R*.5,y=CY+Math.sin(th)*R*rip;
      if(front===!!pass){pen?g.lineTo(x,y):g.moveTo(x,y);pen=true}else pen=false}g.stroke()}g.globalAlpha=1;},
 // CUBE: a turning wireframe room, with a reflection tracing a trail inside it
 (t,p)=>{const L=S.lvl,cx=122,cy=CY+2,a=17+p[0]*15,ry=t*.35,rx=.45,
  P3=(x,y,z)=>{const c=Math.cos(ry),s=Math.sin(ry),X=x*c+z*s,Z=-x*s+z*c,cc=Math.cos(rx),ss=Math.sin(rx),Y=y*cc-Z*ss,Z2=y*ss+Z*cc,f=170/(170+Z2);return[cx+X*f,cy+Y*f]};
  const A=a*(1+L*.12),B=A,C=A,V=[];for(let i=0;i<8;i++)V.push(P3(i&1?A:-A,i&2?B:-B,i&4?C:-C));
  g.globalAlpha=.12;g.fillStyle=COL.b;g.beginPath();g.ellipse(cx,CY+35,a*1.5,2.6,0,0,6.283);g.fill();g.globalAlpha=1;
  [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].forEach(([i,j])=>ln(V[i][0],V[i][1],V[j][0],V[j][1],COL.b,1));V.forEach(([x,y])=>circ(x,y,1.1,COL.b,true));
  const tri=v=>{v=((v%2)+2)%2;return v<1?v*2-1:3-v*2},sp=1.6/(.5+p[0]),pos=u=>P3(A*.92*tri(u*.9),B*.92*tri(u*(1.3+p[1]*.9)+.4),C*.92*tri(u*(1.1+p[1]*1.4)+.9)),M=Math.round(8+p[2]*40);
  for(let k=M;k>0;k--){const[x1,y1]=pos(t*sp-k*.03),[x2,y2]=pos(t*sp-(k-1)*.03);g.globalAlpha=clamp(1-k/M);ln(x1,y1,x2,y2,COL.g,1.2)}g.globalAlpha=1;
  const[hx,hy]=pos(t*sp);circ(hx,hy,2+L*3,COL.w,true);},
 // RADIO: a tuning dial with a needle, and the crushed, crackling signal above it
 (t,p)=>{const L=S.lvl,x0=22,x1=238,y0=66,y1=94,w=x1-x0-16,nd=x0+8+p[0]*w,q=Math.max(2,Math.round(2**(8-p[1]*6))),stw=Math.max(1,1+p[1]*p[1]*16),nz=p[2];
  g.strokeStyle='#3a3d44';g.lineWidth=.8;g.beginPath();g.rect(x0,y0,x1-x0,y1-y0,3);g.stroke();
  for(let i=0;i<=40;i++){const x=x0+8+i*w/40;ln(x,y1-3,x,y1-(i%5?6:10),i%5?COL.dim:COL.w,.6)}
  ['LW','MW','SW','FM'].forEach((s,i)=>lab(s,x0+8+(i+.5)*w/4,y0+9,COL.b,'center',5.6));ln(nd,y0-3,nd,y1+3,COL.red,1.5);circ(nd,y0-4,2.2,COL.red,true);ln(x0,38,x1,38,'#1a1c20',.6);
  plot(u=>38-Math.sin(u*6.283*3+t*2)*14,x0,x1,'rgba(255,255,255,.15)');
  g.strokeStyle=COL.g;g.lineWidth=1.3;g.beginPath();for(let x=x0;x<=x1;x+=stw){const u=(x-x0)/(x1-x0),v=Math.round(Math.sin(u*6.283*3+t*2)*q)/q,drop=Math.sin(u*7+t*5)>1-nz*.6?.2:1,y=38-v*14*drop*(.6+L*.8)+(Math.random()*2-1)*nz*3;x===x0?g.moveTo(x,y):g.lineTo(x,y);g.lineTo(x+stw,y)}g.stroke();
  for(let i=0;i<nz*40;i++)circ(x0+Math.random()*(x1-x0),20+Math.random()*36,.5,COL.w,true);},
 // FILTER: like the drum machine's FILTER page, a dial with the eight types on the left and the filter's response on the right (the mix with the dry sound in it)
 (t,p)=>{const m=fltTy(p[0]),fc=fltHz(p[1]),r=p[2],mx=p[3],R=Math.min(30,ZH*.27),cx=Math.round(W*.26),cy=ZC+3;
  for(let k=0;k<8;k++){const a=Math.PI*(.75+k*1.5/7),on=k===m,c=Math.cos(a),sn=Math.sin(a);pl(cx+c*(R+4),cy+sn*(R+4),cx+c*(R+9),cy+sn*(R+9),on?COL.o:LC.dv3,on?PW.m:PW.s);
    const tx=cx+c*(R+21),ty=cy+sn*(R+21)+2.4;if(on){const bw=FLTS[k].length*4.2+8;prr(tx-bw/2,ty-7.8,bw,10.8,COL.o,PW.s,1.5)}pT(FLTS[k],tx,ty,6.2,on?COL.o:LC.lb,'center',{ls:.4})}
  pc(cx,cy,R,COL.w,PW.m);pc(cx,cy,R*.45,LC.dv3,PW.s);const a=Math.PI*(.75+m*1.5/7);pl(cx,cy,cx+Math.cos(a)*(R-4),cy+Math.sin(a)*(R-4),COL.o,PW.m);
  const x0=Math.round(W*.52),x1=W-12,yb=ZB-14,hh=Math.min(54,ZH*.62),q=10**(r*24/20),qb=.5+r*r*14,qn=.5+r*8,pg=10**((4+r*14)/20),pq=.7+r*5,cg=.3+r*.65,L=S.lvl||0,
    G=f=>{const rr=f/fc,x=v=>v*(rr-1/rr);switch(m){case 0:return lpResp(f,fc,q);case 1:return lpResp(f,fc,q)*lpResp(f,fc,.707);case 2:return lpResp(fc*fc/f,fc,q);case 3:return lpResp(fc*fc/f,fc,q)*lpResp(fc*fc/f,fc,.707);
      case 4:return 1/Math.sqrt(1+x(qb)**2)*(1+r*1.5);case 5:return Math.abs(x(qn))/Math.sqrt(1+x(qn)**2);case 6:return (1+(pg-1)/Math.sqrt(1+x(pq)**2))*.7;
      default:{const fz=clamp(fc,50,5000),w=2*Math.PI*f/fz;return Math.sqrt(1+cg*cg+2*cg*Math.cos(w))/(1+cg)}}},
    Y=v=>yb-clamp(v,0,2.2)*hh/2.2*1.0,fx=u=>20*1000**u;
  pl(x0,yb+.5,x1,yb+.5,LC.dv2,PW.h);g.setLineDash([2,3]);pl(x0,Y(1),x1,Y(1),LC.dv2,PW.h);g.setLineDash([]);
  D_SS.set.call(g,COL.g);D_LW.set.call(g,PW.m);g.lineCap='round';g.lineJoin='round';g.beginPath();for(let i=0;i<=260;i++){const u=i/260,v=(1-mx)+mx*G(fx(u)),y=Y(v);i?g.lineTo(x0+u*(x1-x0),y):g.moveTo(x0,y)}g.stroke();
  const uc=clamp(Math.log(fc/20)/Math.log(1000)),xc=x0+uc*(x1-x0);if(m!==7){pd(xc,Y((1-mx)+mx*G(fc)),2.2+L*2,COL.w)}}];
// LFO 1 on top, LFO 2 underneath; the one the knobs edit is bright (hold Shift for LFO 2). In time with the beat, the bars run past behind the wave
function drawLfo(t,P){const ed=S.shift?1:0,now=AC?AC.currentTime:0;
  [P.lfo,P.lfo2||LF2D].forEach((L,k)=>{const on=k===ed,sh=idx(L[3],6),f=.05*2**(L[0]*8.6),yc=k?79:39,A=on?3+L[1]*13:2+L[1]*8,R=LFOS[k].v,x0=64,x1=W-26,len=L[4]?lfoLen(L):1,span=Math.max(beats(),len),
      cyc=L[4]?span/len:sh>=4?8:3,vp=L[4]?lfoPh(k,now)-cyc:t*Math.min(f,6)*.5,c=on?(k?COL.g:COL.b):'#3a3d44';
    if(L[4]){const b=beatNow(now).b,st=span>8?beats():1;for(let q=Math.ceil((b-span)/st)*st;q<=b;q+=st){const x=x1-(b-q)/span*(x1-x0),bar=md(q,beats())<.01;ln(x,yc-17,x,yc+17,bar?'#4a4d54':'#1c1e22',bar?.9:.6)}}   // in time: the beats run by with the wave, a lighter line on each bar
    plot(u=>yc-lfoShape(sh,u*cyc+vp,R)*A,x0,x1,c,on?1.5:1,220);circ(x1,yc-lfoShape(sh,cyc+vp,R)*A,on?2.6:1.8,on?COL.o:'#4a4d54',true);
    txt('LFO '+(k+1),8,yc+3,on?COL.w:'#4a4d54',7.5)})}
// the macro page (Shift + T1): the MACRO dial, and how far it moves each engine knob (grey tick = the knob, white line = with the macro)
