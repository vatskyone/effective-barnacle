/* the sample view, shared by the synth sampler and the drum pad editor:
   q = {a,b (0–1), rv, md, fi, fo (seconds), D}, heads = sounding voices {t0,rate,a,b (s),rv,md,D}, flash = a hit just now */
function drawSampleView(label,lit,pk,q,heads,flash){const x0=20,ww=W-40,w=ww/160,{rv,md,D}=q,a=q.a,b=Math.max(a+.005,Math.min(1,q.b));lab(label,8,24,lit?COL.w:COL.dim);
  {const X0=x0+(rv?1-b:a)*ww,X1=x0+(rv?1-a:b)*ww;g.fillStyle='rgba(242,242,236,.045)';g.fillRect(X0,29,X1-X0,66)}ln(x0,CY,x0+ww,CY,'#1a1c20',.6);
  for(let i=0;i<160;i++){const u=i/160,h=1+pk[rv?159-i:i]*30,uu=rv?1-u:u;g.fillStyle=uu>=a&&uu<=b?COL.w:'#3a3d44';g.fillRect(x0+i*w,CY-h,w-.4,h*2)}
  const X=u=>x0+(rv?1-u:u)*ww,xa=X(a),xb=X(b),fi=Math.min(b-a,q.fi/D),fo=Math.min(b-a,q.fo/D);ln(xa,30,xa,94,COL.b,1.5);ln(xb,30,xb,94,COL.g,1.5);[[xa,COL.b],[xb,COL.g]].forEach(([x,c])=>{g.fillStyle=c;g.beginPath();g.moveTo(x-3,29);g.lineTo(x+3,29);g.lineTo(x,33);g.closePath();g.fill()});
  g.strokeStyle=COL.o;g.lineWidth=1;if(fi*ww>1){g.beginPath();g.moveTo(X(a),CY+31);g.lineTo(X(a+fi),CY-31);g.stroke();g.lineTo(X(a+fi),CY+31);g.closePath();g.fillStyle='rgba(255,79,62,.045)';g.fill()}
  if(fo*ww>1&&md<2){g.beginPath();g.moveTo(X(b-fo),CY-31);g.lineTo(X(b),CY+31);g.stroke();g.lineTo(X(b-fo),CY+31);g.closePath();g.fillStyle='rgba(255,79,62,.045)';g.fill()}
  if(md===2){const l0=Math.min(xa,xb),l1=Math.max(xa,xb);ln(l0,93,l1,93,COL.g,1.4);ln(l0,90.5,l0,95.5,COL.g,1);ln(l1,90.5,l1,95.5,COL.g,1)}
  const now=AC.currentTime;heads.forEach(v=>{if(now<v.t0||(v.end!==undefined&&now>v.end))return;const el=(now-v.t0)*v.rate,L=v.b-v.a;let o;
    if(v.md===2)o=el%L;else if(el<=L)o=el;else return;const x=X((v.rv?v.b-o:v.a+o)/v.D);
    g.shadowColor=COL.o;g.shadowBlur=5;ln(x,30,x,96,COL.o,1.4);g.shadowBlur=0;circ(x,30,2,COL.o,true)});
  circ(W-14,22.5,2.6,COL.o,!!flash);lab(SMODE[md]+(rv?' · REVERSE':''),W-22,24,COL.w,'right');
  lab(S.shift?'SHIFT ▸ PLAY · FADES · LEVEL':'SHIFT ▸ PLAY MODE',W-8,99,S.shift?COL.o:'#4a4d54','right',4.6)}
/* ── SAMPLER (T1 again in synth or drum mode, Shift + 4 in drum mode): T1 EDIT · T2 SLICE · T3 RECORD · T4 FROM TAPE ──
   it works on the selected pad (drum mode) or on the synth slot (synth mode) */
const SMPX={to:'pad',pg:0,sl:[0,6,0,.5],rc:[0,2,0,0],tp:[0,4,0],ft:[0,1],go:0,ck:'',cp:null},RS={on:0,at:0,end:0,st:null,node:null,to:null};
const RLN=['1 BEAT','2 BEATS','1 BAR','2 BARS','4 BARS'],RLB=[1,2,4,8,16];
function smpOpen(){S.overlay='pse';SMPX.pg=0;SMPX.go=0;SMPX.to=S.inst==='drum'?'pad':'slot'}
const smpTarget=()=>SMPX.to==='pad'?'DRUM '+(S.kit+1)+' · '+padNm(S.pad|0):'SYNTH '+slotNm(S.slot);
function smpKnobs(P){return S.shift?[mk(P.smp,4,'PLAY',v=>SMODE[idx(v,3)]),mk(P.smp,6,'FADE IN',fadeF),mk(P.smp,7,'FADE OUT',fadeF),mk(P.smp,3,'LEVEL')]
  :[mk(P.smp,0,'START'),mk(P.smp,1,'END'),mk(P.smp,2,'TUNE',tuneF),mk(P.smp,5,'REVERSE',v=>v>.5?'ON':'OFF')]}
// a knob that does something when pushed, or turned all the way to YES
function goK(label,fn,busy){return{n:label,val:()=>(busy&&busy())||(SMPX.go<.02?(HW.ok?'PUSH':'TURN ▸'):'YES ▸'),push(){SMPX.go=0;fn()},turn(d){SMPX.go=clamp(SMPX.go+d*1.6);if(SMPX.go>=1){SMPX.go=0;fn()}}}}
function smpSrc(){if(SMPX.to==='pad'){const ps=padSmp[S.kit][S.pad|0];if(!ps)return null;const q=padPar(S.kit,S.pad|0),d=ps.buf.getChannelData(0),n=d.length;return{d,sr:ps.buf.sampleRate,a:Math.floor(clamp(q[0],0,.98)*n),b:Math.floor(Math.min(1,q[1])*n)}}
  const sm=slotSmp[S.slot];if(!sm)return null;const p=synthP[S.slot].smp,d=sm.buf.getChannelData(0),n=d.length;return{d,sr:sm.buf.sampleRate,a:Math.floor(clamp(p[0],0,.98)*n),b:Math.floor(Math.min(1,p[1])*n)}}
/* FIT TO TEMPO (Shift on the SLICE page): the part between START and END is stretched to a whole number of bars at the tempo.
   KEEP PITCH ON time-stretches it (WSOLA: overlapping grains laid at the new spacing, each lined up with the last so nothing clicks);
   OFF changes its speed like tape, so the pitch moves too */
const FITB=['AUTO','1/4 BAR','1/2 BAR','1 BAR','2 BARS','4 BARS','8 BARS'],FITV=[0,.25,.5,1,2,4,8];
function fitBars(s){const L=(s.b-s.a)/s.sr,bar=barS()/AC.sampleRate,ch=SMPX.ft[0]|0;if(ch)return FITV[ch];let best=1,bd=1e9;for(const v of FITV.slice(1)){const d=Math.abs(Math.log(L/(v*bar)));if(d<bd){bd=d;best=v}}return best}
function wsola(x,ratio){const N=1024,Hs=512,Ha=Hs/ratio,tol=384,n=Math.max(1,Math.round(x.length*ratio)),y=new Float32Array(n+N),w=new Float32Array(N),at=i=>i>=0&&i<x.length?x[i]:0;
  for(let i=0;i<N;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/N);let prev=0;
  for(let k=0;k*Hs<n;k++){const nom=Math.round(k*Ha);let best=0;
    if(k){const nat=prev+Hs;let bc=-Infinity;for(let d=-tol;d<=tol;d+=4){const p=nom+d;if(p<0||p>=x.length)continue;let c=0;for(let j=0;j<N;j+=8)c+=at(p+j)*at(nat+j);if(c>bc){bc=c;best=d}}}
    const p=Math.max(0,nom+best),o=k*Hs;prev=p;for(let j=0;j<N&&o+j<y.length;j++)y[o+j]+=at(p+j)*(k===0&&j<N/2?1:w[j])}
  return y.slice(0,n)}
// for loops: each 16th of the loop is stretched on its own and starts exactly on its new grid line, so hits on the grid are never lost; short crossfades join them
function fitStretch(x,n,segs){const y=new Float32Array(n),X=96,L=x.length;
  for(let i=0;i<segs;i++){const a=Math.round(i*L/segs),b=Math.round((i+1)*L/segs),oa=Math.round(i*n/segs),ob=Math.round((i+1)*n/segs),r=(ob-oa)/Math.max(1,b-a),
      part=wsola(x.subarray(a,Math.min(L,b+2048)),r),need=Math.min(part.length,ob-oa+X);
    for(let j=0;j<need&&oa+j<n;j++){y[oa+j]+=part[j]*(j>=ob-oa?1-(j-(ob-oa))/X:1)}}
  return y}
function varispeed(x,n){const y=new Float32Array(n),r=x.length/n;for(let i=0;i<n;i++){const f=i*r,a=Math.floor(f),u=f-a;y[i]=(x[a]||0)*(1-u)+(x[a+1]||0)*u}return y}
function fitGo(){const s=smpSrc();if(!s){status('nothing to fit: load or record a sample first');return}if(s.b-s.a<1024){status('the part between START and END is too short');return}
  const bars=fitBars(s),n=Math.round(bars*barS()/AC.sampleRate*s.sr),lim=s.sr*(SMPX.to==='pad'?6:10);if(n>lim){status(bars+' bars at '+S.bpm+' BPM is longer than a sample can be: pick fewer BARS');toast('TOO LONG · PICK FEWER BARS');return}
  const src=s.d.slice(s.a,s.b),keep=(SMPX.ft[1]|0)===1,out=keep?fitStretch(src,n,Math.max(1,Math.round(bars*16))):varispeed(src,n),pk=out.reduce((m,v)=>Math.max(m,Math.abs(v)),0),_n=pk>.98&&out.forEach((v,i)=>out[i]=v*.98/pk),nm=(bars<1?(bars===.5?'1/2':'1/4'):bars)+(bars>1?' BARS':' BAR');
  if(SMPX.to==='pad'){const ps=padSmp[S.kit][S.pad|0];setPadSample(S.kit,S.pad|0,out,s.sr,false,(ps&&ps.name||'sample')+' · FIT',true)}
  else{setSample(S.slot,out,s.sr,false,true);const p=synthP[S.slot].smp;p[0]=0;p[1]=1}
  SMPX.ck='';toast('FIT TO '+nm+' · '+S.bpm+' BPM');status('the sample now lasts exactly '+nm.toLowerCase()+' at '+S.bpm+' BPM'+(keep?', at the same pitch':' (its pitch moved with the speed)'))}
// SLICE: EVEN cuts the part between START and END into equal slices; AT HITS cuts where the sound jumps up (SENSE sets how small a jump counts)
function slicePts(s){const n=2+(SMPX.sl[1]|0),{d,sr,a,b}=s,key=[d.length,a,b,n,SMPX.sl[0]|0,SMPX.sl[3].toFixed(2),SMPX.to,S.kit,S.pad,S.slot].join();if(SMPX.ck===key)return SMPX.cp;let pts;
  if(!(SMPX.sl[0]|0))pts=Array.from({length:n},(_,k)=>Math.round(a+(b-a)*k/n));
  else{const F=Math.round(sr*.01),E=[];for(let i=a;i<b;i+=F){let e=0;const j1=Math.min(b,i+F);for(let j=i;j<j1;j++)e+=d[j]*d[j];E.push(10*Math.log10(e/F+1e-12))}
    const top=Math.max(...E),need=7-6*SMPX.sl[3],cand=[];for(let j=1;j<E.length;j++){const lo=Math.min(E[j-1],E[Math.max(0,j-2)],E[Math.max(0,j-3)]);if(E[j]>top-45&&E[j]-lo>need)cand.push([E[j]-lo,j])}
    cand.sort((x,y)=>y[0]-x[0]);const pick=[0];for(const[,j]of cand){if(pick.length>=n)break;if(pick.every(p=>Math.abs(p-j)>=6))pick.push(j)}pts=pick.sort((x,y)=>x-y).map(j=>a+j*F)}
  SMPX.ck=key;SMPX.cp=pts;return pts}
function sliceParams(){if(S.shift)return[stepK(SMPX.ft,0,'BARS',FITB),goK('FIT',fitGo),stepK(SMPX.ft,1,'KEEP PITCH',['OFF','ON']),null];return[stepK(SMPX.sl,0,'MODE',['EVEN','AT HITS']),stepK(SMPX.sl,1,'SLICES',Array.from({length:23},(_,i)=>''+(i+2))),goK('SLICE',sliceGo),mk(SMPX.sl,3,'SENSE',pct)]}
function sliceGo(){const s=smpSrc();if(!s){status('nothing to slice: record a sample on T3, or take one from the tape on T4');return}
  const pts=slicePts(s),e=[...pts.slice(1),s.b],d=s.d.slice(),kt=S.kit;pts.forEach((p,k)=>{if(e[k]-p>64)setPadSample(kt,k,d.subarray(p,e[k]),s.sr,false,'SLICE '+(k+1),true)});
  SMPX.ck='';if(SMPX.to==='pad')S.pad=0;status(pts.length+' slices on kit '+(kt+1)+' '+KITS[kt]+' — play them in drum mode, slice 1 on the lowest key');leds()}
// RECORD (resampling): MASTER records what you hear, INPUT the mic or line in (INPUT in advanced REC); NOW or on the NEXT BAR, for a set length
function recParams(){return[stepK(SMPX.rc,0,'SOURCE',['MASTER','INPUT']),stepK(SMPX.rc,1,'LENGTH',RLN),goK('REC',smpRec,()=>RS.on?(AC.currentTime<RS.at?'WAIT · STOP':'STOP'):''),stepK(SMPX.rc,3,'START',['NOW','NEXT BAR'])]}
const recSecs=()=>Math.min(RLB[SMPX.rc[1]|0]*60/S.bpm,SMPX.to==='pad'?6:10);
// one-press resample (drum mode, Shift + 5): records what you hear onto the selected pad, for the RECORD page's LENGTH;
// on the next bar while something plays, straight away otherwise. Press it again to stop early
function quickResample(){if(RS.on){smpRec();return}const k=[SMPX.to,SMPX.rc[0],SMPX.rc[3]];SMPX.to='pad';SMPX.rc[0]=0;SMPX.rc[3]=S.playing||dmRun()||seq.playing?1:0;
  smpRec();[SMPX.to,SMPX.rc[0],SMPX.rc[3]]=k;if(RS.on)toast('RESAMPLE → '+padNm(S.pad|0)+' · '+RLN[SMPX.rc[1]|0])}
async function smpRec(){if(!AC||!N.grab){status('recording needs a browser with audio worklets');return}
  if(RS.on){N.grab.port.postMessage({stop:1});return}
  const sr=AC.sampleRate,secs=recSecs(),inp=SMPX.rc[0]|0;
  if(inp){try{RS.st=await openInput();RS.node=AC.createMediaStreamSource(RS.st);RS.node.connect(N.grabIn)}catch(_){status('no input: allow the microphone, or record the MASTER');return}}
  N.grabM.gain.value=inp?0:1;let at=AC.currentTime+.05;
  if(SMPX.rc[3]|0){const bn=beatNow(),bd=60/S.bpm/bn.r,bpb=beats(),nb=Math.ceil(bn.b/bpb-1e-6)*bpb;at=AC.currentTime+(nb-bn.b)*bd;if(at<AC.currentTime+.03)at+=bpb*bd}
  RS.on=1;RS.at=at;RS.end=at+secs;RS.to={to:SMPX.to,kit:S.kit,pad:S.pad|0,slot:S.slot};N.grab.port.postMessage({at:Math.round(at*sr),n:Math.round(secs*sr)});
  status('recording '+(inp?'the input':'what you hear')+' into '+smpTarget()+(SMPX.rc[3]|0?' from the next bar':'')+'…')}
function grabDone(d){const R2=RS.to;RS.on=0;if(RS.node){try{RS.node.disconnect()}catch(_){}RS.node=null}if(RS.st){RS.st.getTracks().forEach(x=>x.stop());RS.st=null}
  if(!R2||!d||d.length<64){status('nothing was recorded');return}putNorm(R2,d,'RESAMPLE')}
function putNorm(R2,d,name){let pk=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v}if(pk<1e-4){status('that is silent: nothing to put in the sampler');return false}
  const g=.9/pk;for(let i=0;i<d.length;i++)d[i]*=g;if(R2.to==='pad')setPadSample(R2.kit,R2.pad,d,AC.sampleRate,false,name,true);else setSample(R2.slot,d,AC.sampleRate,false,true);SMPX.ck='';leds();return true}
// FROM TAPE: the lifted piece (LIFT or COPY), the loop area or the bar at the head; one track or all four mixed
const clipQ=[],getClip=()=>new Promise(r=>{clipQ.push(r);tape.port.postMessage({t:'getclip'})});
function tapeParams(){return[stepK(SMPX.tp,0,'FROM',['LIFTED','LOOP','BAR']),stepK(SMPX.tp,1,'TRACK',['1','2','3','4','ALL']),goK('TAKE',tapeTake),null]}
function tapeSpan(from){const sr=AC.sampleRate;if(from===0)return[0,S.clipLen||0];if(from===1)return S.loop?[S.li,S.lo]:null;const A=Math.floor(snapTo(S.tpos,barS()/beats()));return[A,Math.min(A+Math.floor(barS()),TAPE_SECS*sr)]}
async function tapeTake(){if(!tape)return;const R2={to:SMPX.to,kit:S.kit,pad:S.pad|0,slot:S.slot},from=SMPX.tp[0]|0,tr=SMPX.tp[1]|0;let d;
  if(from===0){const c=await getClip();if(!c||!c.length){status('nothing lifted yet: press LIFT, or Shift + T1 (COPY), in tape mode');return}d=c.slice()}
  else{const sp=tapeSpan(from);if(!sp){status('no loop set: press LOOP in tape mode first, or take the BAR');return}const D=await dumpTape(),A=Math.floor(sp[0]),B=Math.floor(sp[1]);d=new Float32Array(Math.max(0,B-A));
    for(let t=0;t<4;t++){if(tr<4&&t!==tr)continue;const a=D.dump[t],k=tr<4?1:S.lv[t]*(trackOn(t)?1:0);if(!k)continue;for(let i=0;i<d.length;i++)d[i]+=(a[A+i]||0)*k}}
  if(putNorm(R2,d,'TAPE'))status('took '+(d.length/AC.sampleRate).toFixed(2)+' s of tape into '+(R2.to==='pad'?padNm(R2.pad)+' · kit '+(R2.kit+1):'synth '+slotNm(R2.slot)))}
// tape mode: Shift + 4 sends the lifted piece straight to the sampler (the synth slot, or the selected pad in drum mode)
async function clipToSampler(){if(!tape)return;if(!S.clipLen){status('LIFT or COPY a piece of tape first; then Shift + 4 sends it to the sampler');return}
  const R2={to:S.inst==='drum'?'pad':'slot',kit:S.kit,pad:S.pad|0,slot:S.slot},c=await getClip();if(!c||!c.length)return;
  if(putNorm(R2,c.slice(),'TAPE'))status('the lifted piece is now on '+(R2.to==='pad'?padNm(R2.pad)+' in kit '+(R2.kit+1)+' — press DRUM to play it':'synth '+slotNm(R2.slot)+' — press SYNTH to play it'))}
function drawSampler(t){const pg=SMPX.pg;
  if(pg===0){if(SMPX.to==='pad')drawPadSmp();else if(slotSmp[S.slot])drawSmp(synthP[S.slot].smp);else{txt('NO SAMPLE IN '+slotNm(S.slot),CX,48,COL.w,9,'center');txt('T3 RECORDS ONE (RESAMPLE OR INPUT) · T4 TAKES ONE FROM THE TAPE',CX,62,COL.dim,5.5,'center');txt('OR: LOAD SAMPLE · DROP A FILE ON THE PAGE',CX,72,COL.dim,5.5,'center')}return}
  if(pg===1){const s=smpSrc();if(!s){txt('NOTHING TO SLICE YET',CX,48,COL.w,9,'center');txt('T3 RECORDS A SAMPLE · T4 TAKES ONE FROM THE TAPE',CX,62,COL.dim,6,'center');return}
    const pts=slicePts(s),x0=20,ww=W-40,A=s.a,B=s.b,X=i=>x0+(i-A)/Math.max(1,B-A)*ww;
    ln(x0,CY+4,x0+ww,CY+4,'#1a1c20',.6);for(let i=0;i<160;i++){const j0=Math.floor(A+(B-A)*i/160),j1=Math.floor(A+(B-A)*(i+1)/160);let m=0;for(let j=j0;j<j1;j+=8)m=Math.max(m,Math.abs(s.d[j]));const h=1+m*28;g.fillStyle='#6a6e76';g.fillRect(x0+i*ww/160,CY+4-h,ww/160-.4,h*2)}
    if(S.shift){const bars=fitBars(s),nb=Math.max(1,Math.round(bars*beats())),L=(B-A)/s.sr,T=bars*barS()/AC.sampleRate;for(let k=0;k<=nb;k++){const x=x0+k/nb*ww,bar=k%beats()===0;ln(x,29,x,94,bar?COL.o:'#5a3a26',bar?1.2:.7)}
      lab('FIT TO TEMPO · '+L.toFixed(2)+' S → '+FITB[FITV.indexOf(bars)]+(SMPX.ft[0]|0?'':' (AUTO)')+' = '+T.toFixed(2)+' S AT '+S.bpm+' BPM',8,24,COL.o);lab((SMPX.ft[1]|0)?'KEEP PITCH':'SPEED + PITCH',W-8,24,COL.dim,'right');return}
    pts.forEach((p,k)=>{const x=X(p),c=TC[k%4],tw=k<9?6:8.5;ln(x,33,x,94,c,1);g.fillStyle=c;g.beginPath();g.rect(x-.5,28,tw,6,1.5);g.fill();txt(''+(k+1),x+tw/2-.5,32.6,'#07080a',4.6,'center')});
    lab(pts.length+' SLICES → KIT '+(S.kit+1)+' '+KITS[S.kit]+' · PADS 1–'+pts.length,8,24,COL.w);lab('SLICE 1 = LOWEST KEY · SHIFT ▸ FIT',W-8,24,COL.dim,'right');return}
  if(pg===2){const now=AC.currentTime,inp=SMPX.rc[0]|0,secs=recSecs(),rec=RS.on&&now>=RS.at,wait=RS.on&&now<RS.at;
    const on=rec||(wait&&Math.sin(t*12)>0);circ(42,50,17,on?COL.red:'#3a3d44',false);circ(42,50,13,on?COL.red:'#1c1e22',true);lab('REC',42,52,on?'#07080a':'#5d6066','center',5.4);lab(rec?'RECORDING':wait?'WAITING FOR THE BAR':'READY',42,80,rec||wait?COL.red:COL.w,'center',5.4);
    txt(inp?'INPUT · '+(S.rm2[3]>.5?'LINE IN':'MIC'):'MASTER · WHAT YOU HEAR',90,30,COL.w,7);lab(secs.toFixed(2)+' S · '+RLN[SMPX.rc[1]|0]+' AT '+S.bpm+' BPM'+(SMPX.rc[3]|0?' · FROM THE NEXT BAR':''),90,40,COL.dim);
    const x0=90,ww=W-100,f=rec?clamp((now-RS.at)/(RS.end-RS.at)):0,nbt=Math.max(1,Math.round(secs/(60/S.bpm)));g.strokeStyle='#33363d';g.lineWidth=1;g.beginPath();g.rect(x0+.5,54.5,ww,10,3);g.stroke();if(f>0){g.fillStyle=COL.red;g.beginPath();g.rect(x0+1.5,55.5,Math.max(2,(ww-2)*f),8,2.4);g.fill()}
    if(nbt<=32)for(let k=1;k<nbt;k++){const x=x0+k/nbt*ww;ln(x,66.5,x,68.5,'#3a3d44',.6)}
    lab('INTO '+smpTarget(),90,80,COL.o);lab(SMPX.to==='pad'?'UP TO 6 S ON A PAD':'UP TO 10 S IN A SLOT',90,89,COL.dim,'left',4.8);return}
  const from=SMPX.tp[0]|0,tr=SMPX.tp[1]|0,sp=tapeSpan(from),sr=AC.sampleRate;
  txt(['THE LIFTED PIECE (LIFT OR COPY)','THE LOOP AREA','THE BAR AT THE TAPE HEAD'][from],20,28,COL.w,7);if(from)lab(tr<4?'TRACK '+(tr+1):'ALL FOUR TRACKS, MIXED',20,37,COL.dim);
  if(!sp||sp[1]<=sp[0]){txt(from===0?'NOTHING LIFTED YET':'NO LOOP SET',CX,64,COL.dim,8,'center')}
  else{const b0=Math.floor(sp[0]/sr*10),b1=Math.max(b0+1,Math.ceil(sp[1]/sr*10)),x0=20,ww=W-40,nb=b1-b0;
    for(let k=0;k<4;k++){const y=46+k*9,src=from===0?(k===S.track?clipOv:null):ov[k],use=from===0?k===S.track:tr===4||tr===k;lab('T'+(k+1),8,y+5,use?TC[k]:'#3a3d44','left',4.6);g.fillStyle='#121418';g.beginPath();g.rect(x0,y,ww,6,2);g.fill();if(!src)continue;
      g.fillStyle=TC[k];g.globalAlpha=use?1:.2;for(let b=0;b<nb;b++){const v=from===0?src[b]:src[b0+b];if(v>0){const h=1+v*4.5;g.fillRect(x0+b*ww/nb,y+3-h/2,Math.max(.6,ww/nb-.3),h)}}g.globalAlpha=1}
    lab(((sp[1]-sp[0])/sr).toFixed(2)+' S',W-8,28,COL.dim,'right')}
  lab('INTO '+smpTarget(),20,96,COL.o)}
function drawPadSmp(){const k=S.pad|0,ps=padSmp[S.kit][k];
  if(!ps){lab(padNm(k),8,24,COL.dim);txt('NO SAMPLE ON '+padNm(k),CX,52,COL.w,9,'center');txt('HIT A PAD, THEN LOAD SAMPLE',CX,66,COL.dim,7,'center');return}
  const p=padPar(S.kit,k);drawSampleView(padNm(k)+' · '+ps.name.slice(0,22),1,ps.pk,{a:p[0],b:p[1],rv:p[3]>.5,md:idx(p[4],3),fi:fadeS(p[5]),fo:fadeS(p[6]),D:ps.buf.duration},
    padPlay.filter(v=>v.k===k&&v.kit===S.kit),S.flash[k]&&performance.now()-S.flash[k]<180)}
function drawSave(t){const sl=S.slot,U=S.up[sl],hit=svHit(),now=performance.now(),fl=SAVE.msg&&now-SAVE.at<1400;
  const pj=SAVE.kind==='project';if(pj){bigN(''+(PJ.sel+1),40,58,COL.w,32,'center');txt('PROJECT',40,72,COL.dim,6.5,'center');txt('NAME',40,88,COL.o,8,'center')}
  else{bigN(slotNm(sl),40,58,COL.w,32,'center');txt(engOf().name,40,72,COL.dim,6.5,'center');txt('SAVE',40,88,COL.o,8,'center')}
  const x0=84,bw=23;for(let i=0;i<SVL;i++){const x=x0+i*bw,on=i===SAVE.cur,c=SAVE.name[i];
    if(on){g.fillStyle=COL.b;g.fillRect(x,20,bw-3,28)}else{g.strokeStyle='#2a2d34';g.lineWidth=.8;g.strokeRect(x+.5,20.5,bw-4,27)}
    if(c!==' ')bigN(c,x+(bw-3)/2,42,on?'#07080a':COL.w,19,'center');else if(on&&Math.sin(t*8)>0)g.fillStyle='#07080a',g.fillRect(x+5,42,bw-13,2)}
  ln(x0+SAVE.cur*bw,51,x0+SAVE.cur*bw+bw-3,51,COL.g,1.5);
  txt(pj?(HW.ok?'PUSH YELLOW':'TURN YELLOW TO YES')+' TO RENAME THE PROJECT':hit>=0?'SAVING OVERWRITES "'+svName()+'"':'NEW PRESET · '+U.length+'/16 SAVED ON '+slotNm(sl),x0,61,hit>=0?COL.o:COL.dim,6);
  if(!OS1)txt('OR TYPE THE NAME · ENTER SAVES · ESC CLOSES',x0,70,'#4a4d54',5.5);
  const bar=(y,lab,v,c,ok)=>{txt(lab,x0,y+7,ok?c:'#3a3d44',6.5);const bx=x0+44,w=W-10-bx;g.strokeStyle=ok?c:'#2a2d34';g.lineWidth=.8;g.strokeRect(bx+.5,y+.5,w,8);
    if(ok){g.fillStyle=c;g.fillRect(bx+1.5,y+1.5,(w-2)*v,6);txt(v>.02?'YES':'NO',bx+w-3,y+6.8,v>.6?'#07080a':c,5.5,'right')}};
  bar(76,pj?'RENAME':'SAVE',SAVE.arm,COL.y,true);if(!pj)bar(88,'DELETE',SAVE.del,COL.o,hit>=0);}
function drawSmp(p){const sm=slotSmp[S.slot],D=sm.buf.duration;
  drawSampleView(slotNm(S.slot)+' · SAMPLE · '+D.toFixed(1)+' S',1,sm.pk,{a:p[0],b:p[1],rv:p[5]>.5,md:idx(p[4],3),fi:fadeS(p[6]),fo:fadeS(p[7]),D},
    voices.map(v=>v.e.sp).filter(Boolean),AC.currentTime-lastOn.t<.18&&AC.currentTime>=lastOn.t)}
