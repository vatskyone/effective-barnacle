/* ── MOTION: automation. With ARM on (tape mode, Shift + 5) and the tape rolling forwards (PLAY or REC), every knob you turn on the FX
   rack, a sound (engine, envelope, effect, LFO, macro), a drum kit or the mixer is recorded against the tape's time, and played back
   every time the tape passes there, with the tape, its loops and its speed. Live FX held on the FX screen (1–8) are recorded too.
   Each recorded knob is a lane: points [tape seconds, value]. Touching a knob takes it over while you turn it (and just after), then
   the lane plays again; while armed, a held knob writes over what was there. BUILD writes ready-made rises and drops into lanes. ── */
const MOT={arm:false,pg:0,sel:0,ca:0,bl:2,bs:0,bw:0,touch:{},tw:{},lv:[],busy:false,fl:0};
const MOTS=['rk','rk2','rkOn','rkOn2','lv','pn','eq','eqf','mb','mb2','ms','ms2','srv','sdl','sc','mph','tc'];
const motFwd=()=>!!(AC&&S.playing&&!S.rev&&S.tposAt&&S.trick<0&&!S.count),motSec=now=>beatNow(now).b*60/S.bpm;
// where a knob's values live, as a path that survives a reload: S.rk.2 (slot A3's values), P.4.eng (synth slot 5's engine knobs), D.0.fx.1…
function motPath(a){for(const k of MOTS){const o=S[k];if(o===a)return'S.'+k;if(Array.isArray(o)){const j=o.indexOf(a);if(j>=0)return'S.'+k+'.'+j}}
  for(const[R,L]of[['P',synthP],['D',drumP]])for(let s=0;s<L.length;s++){const P=L[s];for(const k in P){const o=P[k];if(o===a)return R+'.'+s+'.'+k;if(Array.isArray(o)&&Array.isArray(o[0])){const j=o.indexOf(a);if(j>=0)return R+'.'+s+'.'+k+'.'+j}}}return null}
function motArr(p){const q=p.split('.');let o=q[0]==='S'?S[q[1]]:q[0]==='P'?(synthP[+q[1]]||{})[q[2]]:q[0]==='D'?(drumP[+q[1]]||{})[q[2]]:null;const r=q[0]==='S'?q[2]:q[3];if(o&&r!=null)o=o[+r];return Array.isArray(o)?o:null}
function motName(p,i,n){const q=p.split('.');if(q[0]==='S'&&/^rk/.test(q[1])){const s=(/2$/.test(q[1])?4:0)+(+(q[2]??i)),E=FXL[rkTy(s)];return FXSL[s]+' '+E.n+' · '+(q[1].startsWith('rkOn')?'ON':n||E.k[i]||'')}
  if(q[0]==='S')return'MIX · '+(n||q[1].toUpperCase()+' '+(i+1));if(q[0]==='P')return slotNm(+q[1])+' '+ENG[slE(+q[1])].name+' · '+n;if(q[0]==='D')return'KIT '+(+q[1]+1)+' · '+n;return n||''}
const motApply=p=>p==='S.mph'?morphApply():p[0]==='S'?(/^S\.rk/.test(p)?applyRack():p==='S.tc'?applyTape():applyMix()):p[0]==='L'?0:applyPatch();
function motLane(p,i,n,step){const L=S.mot.lanes;let l=L.find(x=>x.p===p&&x.i===i);if(!l){l={p,i,n:motName(p,i,n),s:step?1:0,pts:[]};L.push(l);MOT.sel=L.length-1}return l}
// write v at time t, wiping what the lane had since this pass last wrote (so a held or moved knob writes over the old moves)
function motWrite(l,t,v){const P=l.pts,k=l.p+'#'+l.i,tl=MOT.tw[k],a=tl!=null&&t>tl&&t-tl<.6?tl:t-.001;let i=0;while(i<P.length&&P[i][0]<=a)i++;let j=i;while(j<P.length&&P[j][0]<=t)j++;
  P.splice(i,j-i,[+t.toFixed(3),+(+v).toFixed(4)]);MOT.tw[k]=t}
function motAt(P,t,step){if(!P.length)return null;if(t<=P[0][0])return P[0][1];let lo=0,hi=P.length-1;if(t>=P[hi][0])return P[hi][1];while(hi-lo>1){const m=(lo+hi)>>1;if(P[m][0]<=t)lo=m;else hi=m}
  if(step)return P[lo][1];const[a,va]=P[lo],[b,vb]=P[hi];return va+(vb-va)*(t-a)/(b-a)}
// a knob was turned (from the knob code): it is touched, and recorded when armed and the tape rolls
function motRec(p){if(!p||!p.arr)return;const path=motPath(p.arr);if(!path)return;const k=path+'#'+p.i;MOT.touch[k]=performance.now();
  if(!MOT.arm||!motFwd())return;motWrite(motLane(path,p.i,p.n,typeof p.arr[p.i]==='boolean'),motSec(AC.currentTime),+p.arr[p.i])}
function motLive(i,on){if(MOT.busy||!MOT.arm||!motFwd())return;motWrite(motLane('L',i,'LIVE FX · '+LVN[i],1),motSec(AC.currentTime),on?1:0)}
// live FX that the lanes are holding let go (the tape stopped, or PLAY went off)
function motLetGo(){if(!MOT.lv.some(Boolean))return;MOT.busy=true;MOT.lv.forEach((v,i)=>{if(v)liveKey(i,false)});MOT.lv=[];MOT.busy=false}
// every 20 ms: held knobs keep writing while armed; the lanes play back
function motTick(now){const fwd=motFwd(),L=S.mot.lanes,pn=performance.now();
  if(!fwd){motLetGo();MOT.tw={};return}
  const t=motSec(now),ap=new Set();
  for(const l of L){const k=l.p+'#'+l.i,a=l.p==='L'?null:motArr(l.p);if(l.p!=='L'&&!a)continue;
    if(pn-(MOT.touch[k]||0)<500){if(MOT.arm&&a&&t-(MOT.tw[k]??-9)>.04)motWrite(l,t,+a[l.i]);continue}
    if(!S.mot.on)continue;const v=l.p==='L'&&l.pts.length&&t<l.pts[0][0]?0:motAt(l.pts,t,l.s);if(v==null)continue;
    if(l.p==='L'){const on=v>.5;if(!!MOT.lv[l.i]!==on){MOT.lv[l.i]=on;MOT.busy=true;liveKey(l.i,on);MOT.busy=false}continue}
    const cur=a[l.i];if(typeof cur==='boolean'){if(cur!==(v>.5)){a[l.i]=v>.5;ap.add(l.p)}}else if(Math.abs(cur-v)>1e-4){a[l.i]=v;ap.add(l.p)}}
  ap.forEach(motApply);if(ap.size)MOT.fl=pn}
/* BUILD: a rise or a drop written into lanes over 2–16 bars, from the bar the tape is on (or over the loop), using the effects in the rack:
   RISE opens a low-pass FILTER and brings up the REVERB, with the GATE chopping the last quarter; SWEEP UP lifts a high-pass FILTER and the
   DELAY; BREAKDOWN closes the FILTER down; FADE IN brings the four tracks up. At the end everything goes back as it was: the drop */
const BLDL=[2,4,8,16],BLDS=['RISE','SWEEP UP','BREAKDOWN','FADE IN'];
function bldPlan(){const fs=S.rks.indexOf(4),rs=S.rks.indexOf(3),gs=S.rks.indexOf(5),ds=S.rks.indexOf(2),W=[],sl=s=>s<4?['S.rk.'+s,'S.rkOn',s]:['S.rk2.'+(s-4),'S.rkOn2',s-4];
  const fx=(s,i,f)=>{if(s<0)return;const[p,po,j]=sl(s);W.push({p,i,f});W.push({p:po,i:j,f:()=>1,st:1})};
  const st=MOT.bs;
  if(st===0){fx(fs,0,u=>.1+.4*u**1.6);fx(fs,1,u=>.2+.45*u);fx(rs,3,u=>.1+.5*u);if(gs>=0){const[p,po,j]=sl(gs);W.push({p:po,i:j,f:u=>u>=.75?1:0,st:1});W.push({p,i:0,f:u=>u<.875?.625:.875})}}
  else if(st===1){fx(fs,0,u=>.52+.42*u**1.4);fx(fs,1,u=>.3+.35*u);fx(ds,3,u=>.1+.35*u)}
  else if(st===2){fx(fs,0,u=>.5-.32*Math.sqrt(u));fx(fs,1,u=>.25+.3*u)}
  else for(let i=0;i<4;i++)W.push({p:'S.lv',i,f:(c=>u=>c*u*u)(S.lv[i])});
  return W}
function buildWrite(){if(!AC)return;uLab('BUILD');const sr=AC.sampleRate,bar=barS()/sr,n=BLDL[MOT.bl],t0=MOT.bw&&S.loop?S.li/sr:Math.floor(S.tpos/sr/bar+1e-6)*bar,t1=MOT.bw&&S.loop?S.lo/sr:t0+n*bar,W=bldPlan();
  if(!W.length){status(MOT.bs===2||MOT.bs===0?'BUILD needs a FILTER in the rack: Shift + FX':'BUILD needs a FILTER or DELAY in the rack: Shift + FX');return}
  W.forEach(w=>{const a=motArr(w.p);if(!a)return;const l=motLane(w.p,w.i,null,w.st),P=l.pts,was=motAt(P,t1+.02,l.s)??+a[w.i],bef=motAt(P,t0-.02,l.s)??+a[w.i];
    for(let k=P.length-1;k>=0;k--)if(P[k][0]>=t0-.011&&P[k][0]<=t1+.011)P.splice(k,1);
    const add=[[t0-.01,bef]],N=Math.max(8,Math.round((t1-t0)/bar*8));for(let k=0;k<=N;k++)add.push([t0+(t1-t0-.01)*k/N,w.f(k/N)]);add.push([t1,was]);
    add.forEach(([t,v])=>P.push([+t.toFixed(3),+(+v).toFixed(4)]));P.sort((x,y)=>x[0]-y[0])});
  status(BLDS[MOT.bs]+' written: bars '+(Math.round(t0/bar)+1)+'–'+Math.round(t1/bar)+' · '+W.length+' lanes');toast(BLDS[MOT.bs]+' WRITTEN')}
function motParams(){const L=S.mot.lanes,st=(k,d,f)=>{MOT['a'+k]=(MOT['a'+k]||0)+d*15;while(Math.abs(MOT['a'+k])>=1){const s2=Math.sign(MOT['a'+k]);MOT['a'+k]-=s2;f(s2)}};
  if(MOT.pg===1)return[{n:'LENGTH',val:()=>MOT.bw&&S.loop?'LOOP':BLDL[MOT.bl]+' BARS',turn(d){st('l',d,k=>MOT.bl=clamp(MOT.bl+k,0,3))}},
    {n:'STYLE',val:()=>BLDS[MOT.bs],turn(d){st('s',d,k=>MOT.bs=clamp(MOT.bs+k,0,BLDS.length-1))}},
    {n:'WHERE',val:()=>MOT.bw?'LOOP':'FROM HERE',turn(d){st('w',d,k=>MOT.bw=k>0?1:0)}},
    {n:'WRITE',val:()=>armed('bld')?'PUSH AGAIN':'PUSH',turn(){},push(){twoStep('bld',buildWrite)}}];
  return[{n:'ARM',val:()=>MOT.arm?'REC':'OFF',turn(d){st('r',d,k=>MOT.arm=k>0)},push(){MOT.arm=!MOT.arm}},
    {n:'LANE',val:()=>L.length?(MOT.sel+1)+'/'+L.length:'NONE',turn(d){st('n',d,k=>MOT.sel=clamp(MOT.sel+k,0,Math.max(0,L.length-1)))}},
    {n:'PLAY',val:()=>S.mot.on?'ON':'OFF',turn(d){st('p',d,k=>{S.mot.on=k>0?1:0;motLetGo()})},push(){S.mot.on=S.mot.on?0:1;motLetGo()}},
    {n:'CLEAR',val:()=>armed('mclr')?'PUSH AGAIN':MOT.ca?'ALL':'THIS LANE',turn(d){st('c',d,k=>MOT.ca=k>0?1:0)},push(){if(!L.length)return;twoStep('mclr',()=>{uLab('MOTION CLEAR');if(MOT.ca)L.length=0;else L.splice(MOT.sel,1);MOT.sel=clamp(MOT.sel,0,Math.max(0,L.length-1));toast('MOTION CLEARED')})}}]}
function drawMot(t){const L=S.mot.lanes,sr=AC?AC.sampleRate:48000,head=S.tpos/sr,bar=AC?barS()/sr:2,gx0=150,gx1=W-10,gy0=26,gy1=86;
  if(MOT.pg===1){const n=BLDL[MOT.bl],Wp=bldPlan(),t0=Math.floor(head/bar+1e-6)*bar;txt(BLDS[MOT.bs],12,40,COL.b,16);txt(MOT.bw&&S.loop?'OVER THE LOOP':'BARS '+(Math.round(t0/bar)+1)+'–'+(Math.round(t0/bar)+n),12,52,COL.g,6.5);
    const names=[...new Set(Wp.map(w=>motName(w.p,w.i)))];names.slice(0,4).forEach((s,k)=>fitT(s,12,64+k*7.5,'#8b8d93',5.5,130));if(!names.length)fitT('PUT A FILTER IN THE RACK (SHIFT + FX)',12,64,COL.o,5.5,130);
    g.strokeStyle='#2a2d33';g.lineWidth=.7;g.strokeRect(gx0+.5,gy0+.5,gx1-gx0,gy1-gy0);for(let k=1;k<n;k++){const x=gx0+(gx1-gx0)*k/n;ln(x,gy0,x,gy1,'#1d2025',.5)}
    Wp.filter(w=>!w.st).forEach((w,k)=>plot(u=>gy1-w.f(u)*(gy1-gy0),gx0,gx1,TC[k%4],1.4,120));txt('PUSH RED TWICE TO WRITE',W-10,95,COL.dim,5.5,'right');return}
  if(!L.length){txt('NO MOTION YET',CX,48,COL.w,10,'center');txt(MOT.arm?'ROLL THE TAPE (PLAY OR REC) AND TURN ANY KNOB':'TURN BLUE TO ARM, THEN PLAY AND TURN ANY KNOB',CX,62,MOT.arm?COL.red:COL.dim,6,'center');txt('T2: BUILD A RISE OR A DROP',CX,74,COL.dim,5.5,'center');return}
  const s0=clamp(MOT.sel-2,0,Math.max(0,L.length-6));for(let k=s0;k<Math.min(L.length,s0+6);k++){const y=22+(k-s0)*10.4,sel=k===MOT.sel;if(sel){g.strokeStyle=COL.b;g.lineWidth=.8;g.strokeRect(8.5,y+.5,134,9)}
    fitT(L[k].n,12,y+7,sel?COL.w:'#8b8d93',5.6,104);txt(''+L[k].pts.length,139,y+7,COL.dim,5,'right')}
  const l=L[MOT.sel],tm=Math.max(8,head+2,...L.map(x=>x.pts.length?x.pts[x.pts.length-1][0]+1:0)),X=s=>gx0+(gx1-gx0)*s/tm;
  g.strokeStyle='#2a2d33';g.lineWidth=.7;g.strokeRect(gx0+.5,gy0+.5,gx1-gx0,gy1-gy0);for(let b=bar;b<tm;b+=bar*(tm/bar>40?4:1))ln(X(b),gy0,X(b),gy1,'#1d2025',.5);
  if(l&&l.pts.length){g.strokeStyle=COL.g;g.lineWidth=1.3;g.beginPath();l.pts.forEach(([s,v],k)=>{const x=X(s),y=gy1-clamp(v)*(gy1-gy0);if(!k)g.moveTo(gx0,y);if(l.s&&k)g.lineTo(x,gy1-clamp(l.pts[k-1][1])*(gy1-gy0));g.lineTo(x,y)});g.lineTo(gx1,gy1-clamp(l.pts[l.pts.length-1][1])*(gy1-gy0));g.stroke()}
  ln(X(head),gy0-2,X(head),gy1+2,COL.o,.9);
  const rec=MOT.arm&&motFwd();txt(MOT.arm?(rec?'● RECORDING MOTION':'● ARMED: PLAY OR REC, THEN TURN A KNOB'):S.mot.on?'PLAYING BACK · TOUCH A KNOB TO TAKE IT OVER':'PLAYBACK OFF',10,95,MOT.arm?(rec&&Math.floor(t*3)%2?COL.dim:COL.red):COL.dim,5.5)}
function keyDown(ki){initAudio();if(S.shift)S.shiftUsed=true;if(!AC||downNote[ki]!==undefined)return;const n=base()+ki;downNote[ki]=n;keyEl[ki].classList.add('on');noteOn(n,1)}
function keyUp(ki){const n=downNote[ki];if(n===undefined)return;delete downNote[ki];keyEl[ki].classList.remove('on');noteOff(n)}
