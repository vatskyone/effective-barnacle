/* ── SCENE MORPH (Shift + T4 in mixer mode): one knob between two stored scenes. Levels, pans, sends, EQ, compressors, master and
   the effects' knobs glide; what can only be on or off (mutes, solos, an effect switched on, a different effect in a slot) changes at
   the middle. S.mph = FROM scene, TO scene, MORPH, GLIDE. MOTION can record the MORPH knob ── */
const MPG=[0,1,2,4,8],MPH={tm:0,go:null,a:0};
const mpFrom=()=>idx(S.mph[0],4),mpTo=()=>idx(S.mph[1],4),mpOK=()=>!!(S.scn[mpFrom()]&&S.scn[mpTo()]);
function morphApply(){if(!mpOK())return;const A=S.scn[mpFrom()],B=S.scn[mpTo()],u=clamp(S.mph[2]),side=u<.5?A:B;let rack=false;
  SCK.forEach(x=>{if(A[x]===undefined||B[x]===undefined)return;
    if(SCFX.includes(x)){const o=x==='rk2'?4:0;for(let i=0;i<4;i++){const sa=(A.rks||[])[i+o],sb=(B.rks||[])[i+o];if(!A[x][i]||!B[x][i])continue;
        if(sa===sb)lerpInto(S[x][i],A[x][i],B[x][i],u);else S[x][i]=cl(side[x][i])}rack=true;return}
    if(SCSW.includes(x)){const v=cl(side[x]);if(JSON.stringify(S[x])!==JSON.stringify(v)){S[x]=v;if(/^rk/.test(x))rack=true}return}
    lerpInto(S[x],A[x],B[x],u)});
  applyMix();if(rack)applyRack();leds()}
// GLIDE: push and the morph travels to the far end (or back) over 1–8 bars, in time; any knob turn on MORPH stops it
function morphGlide(){clearInterval(MPH.tm);MPH.go=null;if(!mpOK())return;const bars=MPG[idx(S.mph[3],5)],a=S.mph[2],b=a<.5?1:0;
  if(!bars){S.mph[2]=b;morphApply();return}const T=bars*beats()*60/S.bpm*1000,t0=performance.now();MPH.go=b;
  MPH.tm=setInterval(()=>{const u=Math.min(1,(performance.now()-t0)/T);S.mph[2]=a+(b-a)*u;morphApply();motRec({arr:S.mph,i:2,n:'MORPH'});if(u>=1){clearInterval(MPH.tm);MPH.go=null}},30)}
function morphParams(){const sc=k=>'SCENE '+(k+1)+(S.scn[k]?'':' (EMPTY)'),acc=(k,d,f)=>{MPH[k]=(MPH[k]||0)+d*15;while(Math.abs(MPH[k])>=1){const s2=Math.sign(MPH[k]);MPH[k]-=s2;f(s2)}},
    pick=(i,s2)=>{S.mph[i]=(clamp(idx(S.mph[i],4)+s2,0,3)+.5)/4;morphApply()};
  return[{n:'FROM',val:()=>sc(mpFrom()),step(k){pick(0,Math.sign(k))},turn(d){acc('f',d,s2=>pick(0,s2))}},
    {n:'TO',val:()=>sc(mpTo()),step(k){pick(1,Math.sign(k))},turn(d){acc('t',d,s2=>pick(1,s2))}},
    mk(S.mph,2,'MORPH',v=>Math.round(v*100)+'%',()=>{clearInterval(MPH.tm);MPH.go=null;morphApply()}),
    Object.assign(mk(S.mph,3,'GLIDE',v=>{const n=MPG[idx(v,5)];return MPH.go!=null?'GLIDING…':n?n+' BAR'+(n>1?'S':''):'JUMP'}),{push:morphGlide})]}
function drawMorph(t){const a=mpFrom(),b=mpTo(),A=S.scn[a],B=S.scn[b],u=clamp(S.mph[2]);
  // the two scenes and the slider between them
  const bx=(x,k,on,c)=>{g.strokeStyle=on?c:'#2a2d34';g.lineWidth=on?1.1:.7;g.strokeRect(x+.5,22.5,44,30);txt(''+(k+1),x+22,45,S.scn[k]?(on?c:COL.w):COL.dim,18,'center');lab(S.scn[k]?'SCENE':'EMPTY',x+22,30,COL.dim,'center',4.4)};
  bx(10,a,u<.5,COL.b);bx(W-55,b,u>=.5,COL.g);const x0=64,x1=W-64,y=37;ln(x0,y,x1,y,'#2a2d34',2);g.fillStyle=COL.w;g.fillRect(x0,y-1,(x1-x0)*u,2);ln(CX,y-5,CX,y+5,'#3a3d44',.8);
  circ(x0+(x1-x0)*u,y,4.5,COL.w,true);txt(Math.round(u*100)+'%',x0+(x1-x0)*u,y-8,COL.w,6,'center');if(MPH.go!=null)txt('GLIDING TO '+(MPH.go?b+1:a+1),CX,y+13,COL.o,5.5,'center');
  if(!A||!B){txt((!A?'SCENE '+(a+1):'SCENE '+(b+1))+' IS EMPTY',CX,68,COL.o,7,'center');txt('SHIFT + 5–8 STORES THE MIX AS SCENE 1–4 (HERE OR ON THE MIXER)',CX,80,COL.dim,5.5,'center');return}
  // the four track levels: where each scene has them and where the morph is now
  for(let i=0;i<4;i++){const x=14+i*38,y0=62,h=26;lab('T'+(i+1),x,y0-2,TC[i],'left',4.4);g.fillStyle='#16181c';g.fillRect(x,y0,26,h);g.fillStyle=TC[i];g.fillRect(x,y0+h*(1-S.lv[i]),26,h*S.lv[i]);
    ln(x-2,y0+h*(1-A.lv[i]),x+4,y0+h*(1-A.lv[i]),COL.b,1.2);ln(x+22,y0+h*(1-B.lv[i]),x+28,y0+h*(1-B.lv[i]),COL.g,1.2)}
  // what the two scenes do differently
  const nm={lv:'LEVELS',pn:'PANS',mute:'MUTES',solo:'SOLOS',srv:'REVERB SENDS',sdl:'DELAY SENDS',sc:'SIDECHAIN',eq:'EQ',eqf:'EQ FREQ',mb:'COMP',mb2:'COMP',ms:'MASTER',ms2:'MASTER',rk:'FX',rkOn:'FX ON',rk2:'FX',rkOn2:'FX ON',rks:'EFFECTS',rkp:'FX'},
    D=[...new Set(SCK.filter(x=>A[x]!==undefined&&B[x]!==undefined&&JSON.stringify(A[x])!==JSON.stringify(B[x])).map(x=>nm[x]||x.toUpperCase()))];
  lab('WHAT CHANGES',170,60,COL.dim,'left',4.6);if(!D.length)txt('THE TWO SCENES ARE THE SAME',170,72,COL.dim,5.5);
  D.slice(0,8).forEach((s,k)=>fitT(s,170+(k%2)*78,70+Math.floor(k/2)*7.5,'#c9c9c2',5.4,74));
  lab('LEVELS GLIDE · ON / OFF SWITCH AT 50%',W-10,96,COL.dim,'right',4.4)}
