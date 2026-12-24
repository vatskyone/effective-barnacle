// the SYNTH FX MENU (Shift + T3 on a synth): the blue knob picks the synth's effect (it loads as you turn), the green knob turns it on or off
const SFXM={};
function sfxParams(){const st=(k,d,f)=>{SFXM[k]=(SFXM[k]||0)+d*15;while(Math.abs(SFXM[k])>=1){const s2=Math.sign(SFXM[k]);SFXM[k]-=s2;f(s2)}};return[
  {n:'EFFECT',val:()=>FXN[cur().fxType],turn(d){st('e',d,k=>{const P=cur();P.fxType=(P.fxType+k+FXN.length)%FXN.length;applyFx()})}},
  {n:'ON',val:()=>cur().fxOn===false?'OFF':'ON',turn(d){st('o',d,k=>{if((cur().fxOn!==false)!==(k>0))fxToggle()})},push(){fxToggle()}},null,null]}
// its screen: the nine effects in three columns, the one the synth uses boxed in blue, with a green dot while it is on
function drawSfxm(){const P=cur(),ty=P.fxType,on=P.fxOn!==false,cw=(W-24)/3,rh=(ZH-12)/3;
  for(let k=0;k<FXN.length;k++){const x=12+Math.floor(k/3)*cw,y=ZT+6+(k%3)*rh,sel=k===ty,cy=y+rh/2;if(sel)prr(x+.5,y+2.5,cw-8,rh-5,TC[0],PW.m,3);
    pT(FXN[k],x+12,cy+5,10,sel?COL.w:LC.lb,'left',{ls:.6});if(sel){if(on)pd(x+cw-21,cy,3.4,COL.g);else pc(x+cw-21,cy,3.4,LC.lb,PW.s)}}}
function drawFxm(t){const i=FXM.sl,E=FXL[rkTy(i)],c=TC[i%4];
  for(let k=0;k<8;k++){const y=21+k*9.4+(k>=4?3:0),on=rkIsOn(k),sel=k===i;if(sel){g.fillStyle='#1d2025';g.fillRect(8,y,104,8.4);g.strokeStyle=c;g.lineWidth=.8;g.strokeRect(8.5,y+.5,103,7.4)}
    txt(FXSL[k],12,y+6.3,k>=4?COL.o:COL.b,5.5);fitT(FXL[rkTy(k)].n,28,y+6.3,sel?COL.w:on?TC[k%4]:'#8b8d93',6,62);circ(104,y+4.2,1.8,on?TC[k%4]:'#2a2d33',true)}
  ln(8,59.5,112,59.5,'#2a2d33',.6);ln(122,22,122,96,'#1f2227',.6);
  fitT(E.n,132,44,c,20,W-140);txt('PRESET · '+E.pre[S.rkp[i]|0][0],132,56,COL.g,6.5);fitT(E.s,132,66,COL.dim,5.5,W-140);
  const L=FXL.length,e=rkTy(i);for(let d=-2;d<=2;d++){const k=(e+d+L)%L,x=132+(d+2)*(W-140)/5;fitT(FXL[k].n,x,86,d?'#5a5d64':COL.w,d?5.5:6.5,(W-140)/5-4);if(!d){g.fillStyle=c;g.fillRect(x,89,(W-140)/5-6,1.4)}}
  txt((e+1)+'/'+L,W-10,26,COL.dim,6,'right');txt(rkIsOn(i)?'ON':'OFF',W-10,56,rkIsOn(i)?c:COL.dim,7,'right')}
function drawTypes(t){const L=soundsOf(MENU.ty),sel=MENU.si,c=[COL.b,COL.g,COL.w,COL.o,COL.g,COL.w,COL.b,COL.o][MENU.ty];
  lab('BY TYPE',8,24,COL.dim);bigN(TYPES[MENU.ty]==='FAVOURITES'?'FAVES':TYPES[MENU.ty],8,52,c,MENU.ty===7?17:19);lab(L.length+' SOUND'+(L.length===1?'':'S'),8,62,COL.dim);
  plot(u=>80-Math.sin(u*6.283*2+t*2)*4*(.4+S.lvl),8,66,c,1.2);lab('LOADS INTO '+slotNm(S.slot),8,95,COL.dim,'left',4.8);
  if(!L.length){txt(MENU.ty===7?'TURN YELLOW TO STAR A SOUND':'NO SOUNDS',190,58,COL.dim,7,'center');return}
  const x0=78,w=W-x0-14,st=clamp(sel-2,0,Math.max(0,L.length-6));
  for(let r=0;r<6&&st+r<L.length;r++){const i=st+r,it=L[i],y=22+r*12,on=i===sel,f=isFav(it.e,it.k);
    if(on){g.fillStyle=c;g.fillRect(x0,y-1,w,11)}txt((it.u?'• ':'')+it.n,x0+4,y+7.5,on?'#07080a':c,8);txt(ENG[it.e].name,x0+w-14,y+7.2,on?'#07080a':'#5d6066',5.4,'right');
    if(f){g.fillStyle=on?'#07080a':COL.o;g.beginPath();for(let q=0;q<10;q++){const a=-Math.PI/2+q*Math.PI/5,rr=q%2?1.6:3.6;g.lineTo(x0+w-6+Math.cos(a)*rr,y+4.5+Math.sin(a)*rr)}g.closePath();g.fill()}}
  if(L.length>6){const h=72*6/L.length;ln(x0+w+5,21,x0+w+5,93,'#1c1e22',1.5);ln(x0+w+5,21+72*st/L.length,x0+w+5,21+72*st/L.length+h,c,1.5)}}
function drawMenu(t){if(MENU.pg===1){drawTypes(t);return}const sl=S.slot,pr=presetsSl(sl),k=S.pre[sl];
  if(idx(MENU.e,16)!==sl)MENU.e=(sl+.5)/16;if(idx(MENU.p,pr.length)!==k)MENU.p=(k+.5)/pr.length;
  plot(u=>30-Math.sin(u*6.283*2+t*2)*4*(.4+S.lvl),18,62,COL.b,1.4);bigN(slotNm(sl),40,76,COL.w,36,'center');txt(sl<8?'BANK A':'BANK B',40,90,COL.dim,6,'center');
  const list=(x0,w,items,sel,c)=>{const n=items.length,st=clamp(sel-2,0,Math.max(0,n-6));for(let r=0;r<6&&st+r<n;r++){const i=st+r,y=22+r*12;
      if(i===sel){g.fillStyle=c;g.fillRect(x0,y-1,w,11);txt(items[i],x0+4,y+7.5,'#07080a',8)}else txt(items[i],x0+4,y+7.5,c,8)}
    if(n>6){const h=72*6/n;ln(x0+w+5,21,x0+w+5,93,'#1c1e22',1.5);ln(x0+w+5,21+72*st/n,x0+w+5,21+72*st/n+h,c,1.5)}};
  if(performance.now()-MENU.et<2500){list(76,112,ENG.map((E,i)=>String(i+1).padStart(2,'0')+'  '+E.name),slE(sl),COL.w);lab('ENGINE LIBRARY',80,99,COL.dim,'left',4.6)}
  else{list(76,112,synthP.map((P,i)=>slotNm(i)+'  '+(slotSmp[i]?'SAMPLE':ENG[P.e].name)),sl,COL.b);lab('YELLOW ▸ ALL '+NENG+' ENGINES',80,99,COL.dim,'left',4.6)}txt('ENGINE '+(slE(sl)+1)+'/'+NENG,40,98,COL.w,5,'center');list(206,108,pr.map(x=>(x[4]?'• ':'')+x[0]),k,COL.g);lab('T2 ▸ BY TYPE',W-8,99,COL.dim,'right',4.6)}
// the sequencers' screens (T1–T4, and T1 or T3 again): CHAIN, PATTERN, ARP, ENDLESS, BUS, FROGS
function drawSeq(t){[drawBeads,drawPattern,drawStairs,drawChain,drawBus,drawFrogs][seq.type](t)}
function drawPattern(){const L=patLen(),cs=patStep(),all=seq.pat.flat();let lo=all.length?Math.min(...all):60,hi=all.length?Math.max(...all):72;if(hi-lo<12)hi=lo+12;const w=(W-40)/16;
    for(let i=0;i<16;i++){const x=20+i*w;g.fillStyle=i===seq.cur&&seq.playing?'#3a2416':i%4===0?'#15171b':'#0e0f12';g.fillRect(x,30,w-2,64);
      if(i>=L){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x,30,w-2,64)}
      g.globalAlpha=.35+.65*seq.ps.v[i];seq.pat[i].forEach(n=>{g.fillStyle=i>=L?COL.dim:i===seq.cur&&seq.playing?COL.o:COL.b;g.fillRect(x+1,90-(n-lo)/(hi-lo)*56-2,w-4,4)});g.globalAlpha=1;
      if(i===cs){g.strokeStyle=COL.w;g.lineWidth=1;g.strokeRect(x-.5,29.5,w-1,65)}}
    {const ps=seq.ps;for(let i=0;i<16;i++){const x=20+i*w;if(ps.c[i]){g.fillStyle=ps.c[i]>=10?COL.o:COL.w;g.fillRect(x+1,31,2,2)}if(ps.lk[i]){g.fillStyle=COL.o;g.fillRect(x+w-5,31,2,2)}if(ps.p[i]<.99&&seq.pat[i].length){g.fillStyle=COL.dim;g.fillRect(x+1,92,(w-4)*ps.p[i],1.2)}
      if(ps.a&&ps.a[i]&&seq.pat[i].length){g.fillStyle=COL.o;g.beginPath();g.moveTo(x+w/2-3,98.5);g.lineTo(x+w/2+3,98.5);g.lineTo(x+w/2,95);g.closePath();g.fill()}
      if(ps.sl&&ps.sl[i]&&i>0&&seq.pat[i].length&&seq.pat[i-1].length){const yA=90-(seq.pat[i-1][0]-lo)/(hi-lo)*56,yB=90-(seq.pat[i][0]-lo)/(hi-lo)*56;g.strokeStyle=COL.w;g.lineWidth=1;g.beginPath();g.moveTo(x-w+w-4,yA);g.lineTo(x+2,yB);g.stroke()}}
      if(seq.lkPg)lab('LOCKS',20,26,COL.o)}}   // the step's own values show in the knob row with Shift
