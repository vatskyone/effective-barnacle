/* start screen: a cube of eight glass slices turns, stops side-on, then the slices spread out and land between the letters of the title.
   Drawn at 334x130 like every screen, then given an old tube look: RGB stripes, scan lines, glow, colour fringes */
const BOOT=(()=>{const PAL=['#4DA6F2','#62D063','#FFCF45','#FF4F3E'],N=8,P=46,F=190,CY0=50,DZ=P/(N-1),TY=60,FS=29,SX=1.1,TR=8,WORD='KESSA-ONE',X3=W*3,Y3=H*3;
  const cl=(x,p=0,q=1)=>Math.max(p,Math.min(q,x)),io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eo=x=>1-Math.pow(1-cl(x),3),li=(p,q,k)=>p+(q-p)*k;
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgba=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';
  const grad=u=>{u=cl(u)*3;const i=Math.min(2,Math.floor(u)),f=u-i,p=hex(PAL[i]),q=hex(PAL[i+1]);return p.map((v,j)=>Math.round(li(v,q[j],f)))};
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  let t0=-1,TW=null,A,T,SM,LG,M,V,R,last=-1,seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const STOP=Math.PI*6.5-.42,phiAt=t=>{const s=.25+t*1.25+Math.max(0,t-1.5)**2*.35,k=io((t-3.4)/1.4);return s*(1-k)+STOP*k};
  const proj=(x,y,z,f)=>{const X=x*Math.cos(f)+z*Math.sin(f),Z=-x*Math.sin(f)+z*Math.cos(f),k=F/(F+Z);return [CX+X*k,CY0+y*k,Z]};
  function setup(){R=mk(X3,Y3);A=mk(X3,Y3);T=mk(X3,Y3);SM=mk(W,H);LG=mk(84,33);M=mk(X3,Y3);V=mk(X3,Y3);
    const c3=mk(3,3),k=c3.getContext('2d'),m=M.getContext('2d'),MC=[[255,110,110],[110,255,110],[110,110,255]];
    for(let x=0;x<3;x++)for(let y=0;y<3;y++){const f=y===2?.6:1;k.fillStyle='rgb('+MC[x].map(v=>Math.round(v*f)).join(',')+')';k.fillRect(x,y,1,1)}
    m.fillStyle=m.createPattern(c3,'repeat');m.fillRect(0,0,X3,Y3);
    const v=V.getContext('2d'),r=v.createRadialGradient(X3/2,Y3/2,Y3*.3,X3/2,Y3/2,X3*.62);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,.7)');v.fillStyle=r;v.fillRect(0,0,X3,Y3)}
  function measure(c){c.save();c.font='700 '+FS+'px '+FONT;const ws=[...WORD].map(ch=>c.measureText(ch).width*SX);c.restore();TW={ws,tot:ws.reduce((p,q)=>p+q,0)+TR*(WORD.length-1)}}
  function grid(c,t,rt){const hz=92,al=eo((t-.3)/1.2)*.55;if(al<=0)return;c.save();c.globalAlpha=al;
    const s=c.createLinearGradient(0,hz-30,0,hz);s.addColorStop(0,'rgba(255,79,62,0)');s.addColorStop(1,'rgba(255,79,62,.16)');c.fillStyle=s;c.fillRect(0,hz-30,W,30);
    c.strokeStyle='rgba(255,79,62,.9)';c.lineWidth=.6;c.beginPath();c.moveTo(0,hz);c.lineTo(W,hz);c.stroke();c.strokeStyle='rgba(77,166,242,.55)';c.lineWidth=.45;
    for(let i=-14;i<=14;i++){c.beginPath();c.moveTo(CX+i*5,hz);c.lineTo(CX+i*60,H+4);c.stroke()}
    const sp=(rt*.35)%1;for(let j=0;j<9;j++){const d=(j+sp)/9,y=hz+(H-hz+4)*d*d;c.globalAlpha=al*d;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.restore()}
  function slices(c,t){const sp=io((t-4.9)/1.4),f=phiAt(t),h=P/2,G=[];let x=CX-TW.tot/2;for(let i=0;i<N;i++){x+=TW.ws[i];G.push(x+TR/2);x+=TR}
    const its=[];for(let i=0;i<N;i++){const z=(i-(N-1)/2)*DZ,cb=[[-h,-h],[h,-h],[h,h],[-h,h]].map(([x,y])=>proj(x,y,z,f)),b=G[i];
      const tg=[[b-1.1,TY-26],[b+1.1,TY-26],[b+1.1,TY+4],[b-1.1,TY+4]],a0=eo((t-.7-i*.1)/.6);if(a0<=0)continue;
      its.push({q:cb.map((p,j)=>[li(CX,li(p[0],tg[j][0],sp),a0),li(CY0,li(p[1],tg[j][1],sp),a0)]),z:cb[0][2]+cb[2][2],col:grad(i/(N-1)),al:li(.12,.95,sp),e:li(.9,0,sp)})}
    its.sort((p,q)=>q.z-p.z);c.save();c.globalCompositeOperation='screen';
    for(const it of its){const q=it.q;c.beginPath();c.moveTo(q[0][0],q[0][1]);for(let j=1;j<4;j++)c.lineTo(q[j][0],q[j][1]);c.closePath();c.fillStyle=rgba(it.col,it.al);c.fill();
      if(it.e>0){c.strokeStyle=rgba(it.col.map(v=>Math.min(255,v+70)),it.e);c.lineWidth=.45;c.stroke()}}c.restore()}
  function title(c,t,rt){if(t<5)return;const sp=io((t-4.9)/1.4);c.save();c.font='700 '+FS+'px '+FONT;let x=CX-TW.tot/2;
    for(let i=0;i<WORD.length;i++){const w=TW.ws[i],m=x+w/2,d=Math.abs(m-CX)/(TW.tot/2),p=io((sp*1.25-d*.95-.05)/.3);
      if(p>0){c.save();c.globalAlpha=p;c.translate(m,TY);c.scale(SX*li(.15,1,p),1);c.fillStyle='#fff';c.fillText(WORD[i],-w/2/SX,0);c.restore()}x+=w+TR}
    const sw=t<9?(t-8.3)/.9:((rt-t0-8.3)%7)/.9;if(sw>0&&sw<1){c.globalCompositeOperation='lighter';const sx=li(CX-TW.tot/2-30,CX+TW.tot/2+30,sw),gr=c.createLinearGradient(sx-12,0,sx+12,0);
      gr.addColorStop(0,'rgba(120,180,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.4)');gr.addColorStop(1,'rgba(255,120,100,0)');c.fillStyle=gr;x=CX-TW.tot/2;
      for(let i=0;i<WORD.length;i++){c.save();c.translate(x,TY);c.scale(SX,1);c.fillText(WORD[i],0,0);c.restore();x+=TW.ws[i]+TR}}c.restore()}
  function sub(c,t,rt){if(t<7)return;const s='THE OPEN-SOURCE SYNTHESIZER',n=Math.floor(cl((t-7.2)/1)*s.length),y=80;c.save();c.globalAlpha=eo((t-7)/.5);
    if('letterSpacing' in c)c.letterSpacing='1.6px';c.font='700 7px '+FONT;const kw=c.measureText('KS-1').width;c.font='500 7px '+FONT;const x0=CX-(kw+12+c.measureText(s).width)/2;
    c.font='700 7px '+FONT;c.fillStyle='#fff';c.fillText('KS-1',x0,y);c.fillStyle=PAL[0];c.fillRect(x0+kw+4,y-3.2,3,1.2);c.font='500 7px '+FONT;c.fillStyle='#d9d4e6';c.fillText(s.slice(0,n),x0+kw+12,y);
    if(t>8.6&&Math.sin(rt*4)>0){c.font='500 6px '+FONT;c.fillStyle='#9aa0a8';c.textAlign='center';c.fillText(OS1?'TAP ANY KEY':'PRESS ANY KEY',CX,123)}
    if('letterSpacing' in c)c.letterSpacing='0px';c.restore()}
  return function(rt){if(t0<0){t0=rt;setup()}if(!TW)measure(g);
    if(rt-last<.03){g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(R,0,0);g.restore();return}last=rt;const t=Math.min(rt-t0,9.2);seed=1+Math.floor(rt*24)*7919;
    g.save();g.fillStyle='#07050a';g.fillRect(0,0,W,H);const sy=li(.02,1,eo(t/.5));g.translate(0,H/2);g.scale(1,sy);g.translate(0,-H/2);
    grid(g,t,rt);slices(g,t);title(g,t,rt);sub(g,t,rt);g.restore();
    const a=A.getContext('2d'),q=T.getContext('2d'),s=SM.getContext('2d'),l=LG.getContext('2d');
    g.save();g.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='copy';a.drawImage(oc,0,0);
    g.globalCompositeOperation='copy';g.fillStyle='#000';g.fillRect(0,0,X3,Y3);g.globalCompositeOperation='lighter';
    for(const [col,dx] of [['#ff0000',1.5],['#00ff00',0],['#0000ff',-1.5]]){q.globalCompositeOperation='copy';q.drawImage(A,0,0);q.globalCompositeOperation='multiply';q.fillStyle=col;q.fillRect(0,0,X3,Y3);g.drawImage(T,dx,0)}
    g.globalCompositeOperation='multiply';g.drawImage(M,0,0);g.globalCompositeOperation='lighter';g.globalAlpha=.55;g.drawImage(oc,0,0);
    s.globalCompositeOperation='copy';s.filter='blur(2px)';s.drawImage(A,0,0,W,H);s.filter='none';l.globalCompositeOperation='copy';l.filter='blur(2px)';l.drawImage(A,0,0,84,33);l.filter='none';
    g.globalAlpha=.6;g.drawImage(SM,0,0,X3,Y3);g.globalAlpha=.45;g.drawImage(LG,0,0,X3,Y3);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    for(let i=0;i<220;i++){g.fillStyle='rgba(255,255,255,'+(rnd()*.05)+')';g.fillRect(rnd()*X3,rnd()*Y3,1.5,1.5)}
    g.globalAlpha=Math.max(.001,eo(t/.8));g.globalCompositeOperation='destination-in';g.fillStyle='#000';g.fillRect(0,0,X3,Y3);g.globalAlpha=1;g.globalCompositeOperation='destination-over';g.fillStyle='#000';g.fillRect(0,0,X3,Y3);
    g.globalCompositeOperation='source-over';g.drawImage(V,0,0);g.restore();const r=R.getContext('2d');r.globalCompositeOperation='copy';r.drawImage(oc,0,0)}})();
function boot(t){BOOT(t)}
