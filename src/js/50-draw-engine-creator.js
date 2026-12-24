/* ── the ENGINE CREATOR screen: T1 SOURCE · T2 SHAPE · T3 FILTER (Shift for four more on each) · T4 KNOBS (Shift: START FROM, RANDOM, SAVE) ── */
const UE={pg:0,tpl:0,a:{}};
const ueHere=()=>slE(S.slot)===CUS;
function ueOpen(){if(S.overlay==='erase')return;S.inst='synth';UE.pg=0;S.overlay='ue';applyPatch()}
function ueMake(){const sl=S.slot;uLab('NEW ENGINE');setEngine(sl,CUS);toast(slotNm(sl)+' PLAYS YOUR ENGINE')}
// a new random design inside musical limits: a sensible filter, gentle shaping, the knobs on the settings that changed most
function ueRandom(){const P=synthP[S.slot],U=ueOf(P),r=(a,b)=>a+Math.random()*(b-a),q=Math.random;uLab('RANDOM ENGINE');
  const v=[ueW(r(0,.84)),ueW(r(0,.84)),q()<.5?.5:([3,5,7,12,-12,-5][idx(q(),6)]+12.5)/25,r(0,1),r(0,.7),q()<.4?r(0,.7):0,q()<.25?r(0,.4):0,q()<.3?r(0,1):0,
    q()<.3?r(0,.6):0,q()<.2?r(0,.8):0,r(0,.5),q()<.25?r(0,.6):0,q()<.2?r(.6,1):.5,r(0,.5),q()<.3?r(0,.4):0,[.3,.5,.5,.7][idx(q(),4)],
    [.125,.375,.375,.875,.625][idx(q(),5)],r(.3,.8),r(0,.6),r(.4,.95),r(.1,.6),r(.3,.8),r(.1,.8),.75];
  if(idx(v[16],4)===2)v[17]=r(.1,.45);U.v=v;const lim=[17,18,19,4,3,11,8,9,10,20];U.k=lim.sort(()=>q()-.5).slice(0,4);U.k.forEach((j,i)=>P.eng[i]=U.v[j]);
  P.env=[q()<.6?0:r(0,.5),r(.25,.7),r(.3,1),r(.1,.5)];P.rnd=++RNDN;S.pre[S.slot]=0;applyPatch();toast('A NEW RANDOM ENGINE')}
// put a front knob on another setting: the knob's value goes back into the design, the new setting's value onto the knob
function ueAssign(i,k){const P=synthP[S.slot],U=ueOf(P);U.v[U.k[i]]=P.eng[i];let j=U.k[i];for(let s=0;s<UEP.length;s++){j=((j+k)%UEP.length+UEP.length)%UEP.length;if(!U.k.includes(j))break}U.k[i]=j;P.eng[i]=U.v[j]}
function ueParams(){if(!ueHere())return[0,1,2,3].map(()=>({n:'NEW ENGINE',val:()=>'PUSH',turn(){},push:ueMake}));
  const P=synthP[S.slot],U=ueOf(P),acc=(k,d,f)=>{UE.a[k]=(UE.a[k]||0)+d*15;while(Math.abs(UE.a[k])>=1){const s2=Math.sign(UE.a[k]);UE.a[k]-=s2;f(s2)}};
  if(UE.pg<3)return UEPG[UE.pg][S.shift?1:0].map(j=>{const i=U.k.indexOf(j);return mk(i>=0?P.eng:U.v,i>=0?i:j,UEP[j][0]+(i>=0?' ●':''),UEP[j][2],applyPatch)});
  if(!S.shift)return[0,1,2,3].map(i=>({n:'KNOB '+(i+1),val:()=>UEP[U.k[i]][0],step(k){ueAssign(i,k)},turn(d){acc('k'+i,d,s2=>ueAssign(i,s2))}}));
  const L=presetsSl(S.slot);UE.tpl=clamp(UE.tpl,0,L.length-1);
  return[{n:'START FROM',val:()=>L[UE.tpl][0],step(k){UE.tpl=clamp(UE.tpl+k,0,L.length-1)},turn(d){acc('t',d,s2=>UE.tpl=clamp(UE.tpl+s2,0,L.length-1))}},
    {n:'LOAD IT',val:()=>armed('ueld')?'PUSH AGAIN':'PUSH',turn(){},push(){twoStep('ueld',()=>{uLab('ENGINE LOAD');applyPreset(S.slot,UE.tpl);toast(L[UE.tpl][0]+' LOADED')})}},
    {n:'RANDOM',val:()=>armed('uernd')?'PUSH AGAIN':'PUSH',turn(){},push(){twoStep('uernd',ueRandom)}},
    {n:'SAVE',val:()=>'PUSH',turn(){},push(){openSave()}}]}
// the signal path: the two oscillators (and the sub and noise), the shaper, the filter and the four knobs
function drawUe(t){const sl=S.slot;
  if(!ueHere()){txt(slotNm(sl)+' PLAYS '+ENG[slE(sl)].name,CX,44,COL.w,10,'center');txt('PUSH ANY KNOB TO BUILD YOUR OWN ENGINE ON THIS SLOT',CX,60,COL.o,6,'center');
    txt('SHIFT + STOP UNDOES IT · 1–8 PICK ANOTHER SLOT IN SYNTH MODE',CX,72,COL.dim,5.5,'center');return}
  const P=synthP[sl],U=ueOf(P),V=j=>{const i=U.k.indexOf(j);return clamp(i>=0?P.eng[i]:U.v[j])},pg=UE.pg,on=actV().length>0,hi=(a,c=COL.b)=>{if(a){g.strokeStyle=c;g.lineWidth=.9}else{g.strokeStyle='#2a2d34';g.lineWidth=.6}};
  const WF=[SIN,TRI,SAW,SQR,x=>x<.25?1:-1,x=>Math.sin(x*91.7)*Math.sin(x*37.3+1.7)],box=(x,y,w,h,a,ti,c)=>{hi(a,c);g.strokeRect(x+.5,y+.5,w,h);lab(ti,x+3,y+7,a?c||COL.b:COL.dim,'left',4.6)};
  // oscillators
  const wa=idx(V(0),6),wb=idx(V(1),6),mx=V(3);box(8,20,74,26,pg===0,'A · '+UEW[wa]);wav(WF[wa],14,78,36,7*(.35+.65*(1-mx))*(on?1.1:1),COL.b,2,1.1);
  box(8,50,74,26,pg===0,'B · '+UEW[wb]+(ueSt(V(2))?' '+ueSg(ueSt(V(2))):''));wav(WF[wb],14,78,66,7*(.35+.65*mx),COL.g,2*2**(ueSt(V(2))/12),1.1);
  const ex=[V(5)>.005?'SUB':'',V(6)>.005?'NOISE':'',idx(V(7),3)?'×'+(idx(V(7),3)+1):''].filter(Boolean).join(' · ');lab(ex||'—',8,85,pg===0?COL.w:COL.dim,'left',4.6);
  ln(82,48,96,48,'#3a3d44',.8);
  // shaper: the curve the drive and fold make, with the FM and RING amounts beside it
  box(96,20,66,56,pg===1,'SHAPE');const cv=ueCurve(V(10),V(11));g.strokeStyle=pg===1?COL.w:'#8b8d93';g.lineWidth=1;g.beginPath();for(let i=0;i<=60;i++){const x=104+i*.83,y=60-cv[Math.round(i/60*1023)]*14;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  lab('FM '+pct(V(8))+' · RING '+pct(V(9)),99,85,pg===1?COL.w:COL.dim,'left',4.6);const pe=Math.round((V(12)-.5)*48);if(pe)lab('PITCH '+ueSg(pe),160,30,COL.dim,'right',4.2);
  ln(162,48,176,48,'#3a3d44',.8);
  // filter: its response, moving with the envelope while a note plays
  const ft=idx(V(16),4),cu=V(17),re=V(18),ea=(V(19)-.5)*2,lv=on?Math.max(0,1-(AC?AC.currentTime-(lastOn.t||0):9)/(.05+V(20)*1.5)):0,cc=clamp(cu+ea*lv*.45);
  box(176,20,90,56,pg===2,'FILTER · '+UEFT[ft]);const Q=.5+re*re*10;g.strokeStyle=pg===2?COL.o:'#8b8d93';g.lineWidth=1.1;g.beginPath();
  for(let i=0;i<=80;i++){const u=i/80,r=2**((u-cc)*7),lp=1/Math.sqrt((1-r*r)**2+(r/Q)**2),m=ft===0?lp:ft===1?Math.min(lp*lp,4):ft===2?r*r*lp:(r/Q)*lp,y=70-clamp(m,0,3.2)*12;i?g.lineTo(182+u*80,y):g.moveTo(182+u*80,y)}g.stroke();
  lab('ENV '+UEP[19][2](V(19))+' · KEY '+pct(V(21)),179,85,pg===2?COL.w:COL.dim,'left',4.6);
  ln(266,48,276,48,'#3a3d44',.8);box(276,20,50,56,false,'OUT');const lm=Math.min(1,S.lvl*2.2);g.fillStyle=COL.w;g.fillRect(296,72-lm*40,10,lm*40);lab('AGE '+pct(V(22)),279,85,COL.dim,'left',4.6);
  // the four knobs of the slot
  const KC=[COL.b,COL.g,COL.y,COL.o];g.fillStyle='#0f1013';g.fillRect(8,89,W-16,10);hi(pg===3,COL.o);g.strokeRect(8.5,89.5,W-17,9);
  U.k.forEach((j,i)=>fitT((i+1)+' '+UEP[j][0],14+i*(W-24)/4,96.5,KC[i],5.2,(W-24)/4-6));
  }
ENGDRAW.push((t,p,l)=>{const U=ueOf(synthP[S.slot]),V=j=>{const i=U.k.indexOf(j);return clamp(i>=0?p[i]:U.v[j])},WF=[SIN,TRI,SAW,SQR,x=>x<.25?1:-1,x=>Math.sin(x*91.7)*Math.sin(x*37.3+1.7)];
  const wa=idx(V(0),6),wb=idx(V(1),6),mx=V(3);wav(WF[wa],16,CX-14,CY-12,(6+l*14)*(.4+.6*(1-mx)),COL.b,2,1.4);wav(WF[wb],16,CX-14,CY+16,(6+l*14)*(.4+.6*mx),COL.g,2*2**(ueSt(V(2))/12),1.4);
  lab(UEW[wa],16,CY-24,COL.b,'left',4.6);lab(UEW[wb]+(ueSt(V(2))?' '+ueSg(ueSt(V(2))):''),16,CY+5,COL.g,'left',4.6);
  const x0=CX+6,x1=W-14,ft=idx(V(16),4),cc=V(17),Q=.5+V(18)**2*10;lab(UEFT[ft],x0,24,COL.dim);ln(x0,CY+30,x1,CY+30,'#2a2d34',.6);g.strokeStyle=COL.w;g.lineWidth=1.4;g.beginPath();
  for(let i=0;i<=90;i++){const u=i/90,r=2**((u-cc)*7),lp=1/Math.sqrt((1-r*r)**2+(r/Q)**2),m=ft===0?lp:ft===1?Math.min(lp*lp,4):ft===2?r*r*lp:(r/Q)*lp,y=CY+30-clamp(m,0,3)*(14+l*6);i?g.lineTo(x0+u*(x1-x0),y):g.moveTo(x0+u*(x1-x0),y)}g.stroke();
  ln(x0+cc*(x1-x0),CY-22,x0+cc*(x1-x0),CY+32,COL.o,.8)});
ENGPANEL.push((t,p,l)=>{const U=ueOf(synthP[S.slot]),V=j=>{const i=U.k.indexOf(j);return clamp(i>=0?p[i]:U.v[j])},KC=[COL.b,COL.g,COL.y,COL.o];
  sect(6,19,96,79,'OSCILLATORS');pknob(24,40,7,V(0),COL.b,'');lab('A '+UEW[idx(V(0),6)],36,42,COL.b,'left',4.2);pknob(24,62,7,V(1),COL.g,'');lab('B '+UEW[idx(V(1),6)],36,64,COL.g,'left',4.2);pknob(24,84,6,V(3),COL.w,'');lab('MIX',37.5,86,COL.w,'left',4.2);
  sect(108,19,96,79,'SHAPE');[[8,'FM'],[9,'RING'],[10,'DRIVE'],[11,'FOLD']].forEach(([j,n],k)=>{const x=126+(k%2)*44,y=44+Math.floor(k/2)*30;pknob(x,y,7,V(j),'#c9c9c2','');lab(n,x,y+14,COL.dim,'center',4.2)});
  sect(210,19,118,79,'FILTER · '+UEFT[idx(V(16),4)]);[[17,'CUTOFF'],[18,'RESO'],[19,'ENV'],[20,'DECAY']].forEach(([j,n],k)=>{const x=230+k*27,y=50;pknob(x,y,8,V(j),k?'#c9c9c2':COL.o,'');lab(n,x,y+16,COL.dim,'center',4)});
  U.k.forEach((j,i)=>lab((i+1)+' '+UEP[j][0],216+(i%2)*56,82+Math.floor(i/2)*8,KC[i],'left',4.2))});
