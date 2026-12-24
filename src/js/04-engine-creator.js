/* ── ENGINE CREATOR: an engine you build yourself (tape mode Shift + 6, or T4 in the synths & presets menu). It is the CUSTOM engine,
   the last one in the list: two oscillators, a sub and noise, FM and ring, a shaper, a filter with its own envelope and a pitch envelope.
   The slot keeps its design in P.ue: v holds the 24 settings, k the four of them that sit on the slot's own knobs (their values live in P.eng) ── */
const CUS=NENG-1,UEW=['SINE','TRI','SAW','SQUARE','PULSE','NOISE'],UEFT=['LOW 12','LOW 24','HIGH','BAND'],UEPN=['SOURCE','SHAPE','FILTER','KNOBS'];
const ueSt=v=>idx(v,25)-12,ueOct=v=>idx(v,5)-2,ueSg=n=>(n>0?'+':'')+n,ueW=v=>(idx(v,6)+.5)/6;
const UEP=[['WAVE A',ueW(.4),v=>UEW[idx(v,6)]],['WAVE B',ueW(.4),v=>UEW[idx(v,6)]],['TUNE B',.5,v=>ueSg(ueSt(v))+' ST'],['MIX',.5,v=>v<.02?'A ONLY':v>.98?'B ONLY':'A '+Math.round((1-v)*100)+' · B '+Math.round(v*100)],
  ['DETUNE',.3,v=>Math.round(v*v*50)+'¢'],['SUB',0,pct],['NOISE',0,pct],['STACK',0,v=>'×'+(idx(v,3)+1)],
  ['FM',0,pct],['RING',0,pct],['DRIVE',.15,pct],['FOLD',0,pct],
  ['PITCH ENV',.5,v=>{const s=Math.round((v-.5)*48);return s?ueSg(s)+' ST':'OFF'}],['PITCH TIME',.25,v=>Math.round((.005+v*v*.5)*1000)+'ms'],['VIBRATO',0,pct],['OCTAVE',.5,v=>ueSg(ueOct(v))],
  ['FILTER',.375,v=>UEFT[idx(v,4)]],['CUTOFF',.55,v=>{const f=40*2**(v*9);return f<1000?Math.round(f)+'Hz':(f/1000).toFixed(1)+'k'}],['RESO',.2,pct],['FILTER ENV',.65,v=>{const a=Math.round((v-.5)*200);return a?ueSg(a):'0'}],
  ['ENV DECAY',.35,v=>Math.round((.015+v*v*2)*1000)+'ms'],['KEY TRACK',.5,pct],['AGE',.4,pct],['LEVEL',.75,pct]];
const UEPG=[[[0,1,2,3],[4,5,6,7]],[[8,9,10,11],[12,13,14,15]],[[16,17,18,19],[20,21,22,23]]];
const ueDef=()=>({v:UEP.map(p=>p[1]),k:[17,18,19,4]});
function ueOf(P){let U=P.ue;if(!U||typeof U!=='object')U=P.ue=ueDef();if(!Array.isArray(U.v))U.v=[];for(let j=0;j<UEP.length;j++)if(typeof U.v[j]!=='number'||!isFinite(U.v[j]))U.v[j]=UEP[j][1];U.v.length=UEP.length;
  if(!Array.isArray(U.k)||U.k.length!==4||U.k.some(j=>!Number.isInteger(j)||j<0||j>=UEP.length))U.k=[17,18,19,4];return U}
// the design with the knob values written in, to save or to copy
const ueSnap=P=>{const U=ueOf(P),v=U.v.slice();U.k.forEach((j,i)=>v[j]=P.eng[i]);return{v,k:U.k.slice()}};
// factory designs: [name, settings that differ from the start, the four knobs, envelope, [effect, mix], type]
const UEF=[['SQUARE BASS',{0:ueW(.6),2:.02,3:.3,5:.6,15:.3,17:.35,18:.35,19:.75,20:.3},[17,18,19,5],[0,.35,.6,.15],[0,.08]],
  ['FM BELL',{0:ueW(0),1:ueW(0),2:.98,3:0,8:.45,16:ueW2(0),17:.9,19:.5,22:.15},[8,2,17,4],[0,.7,0,.6],[1,.35]],
  ['RING METAL',{0:ueW(.4),1:ueW(.6),2:.7,9:.8,17:.75,18:.3},[9,2,17,18],[0,.6,.3,.5],[1,.3]],
  ['FOLD LEAD',{0:ueW(.2),1:ueW(.2),4:.25,10:.3,11:.55,14:.3,17:.7},[11,17,14,10],[0,.45,.85,.25],[0,.25]],
  ['ZAP PERC',{0:ueW(0),3:0,6:.3,12:.95,13:.3,17:.7,19:.5},[12,13,6,17],[0,.25,0,.15],[1,.2]],
  ['BIG STACK',{4:.45,7:.9,16:ueW2(0),17:.6,18:.15},[4,17,18,3],[.4,.6,.9,.6],[1,.4]],
  ['HOLLOW PAD',{0:ueW(.7),1:ueW(.2),2:.98,3:.4,14:.15,16:ueW2(3),17:.55,18:.3,19:.5,22:.7,23:1},[17,18,3,22],[.5,.6,.9,.7],[1,.45]],
  ['ACID',{3:0,10:.45,17:.3,18:.75,19:.9,20:.2},[17,18,19,20],[0,.3,.5,.12],[0,.15]],
  ['WIND',{0:ueW(.9),3:0,16:ueW2(3),17:.5,18:.6,19:.5,21:1},[17,18,21,23],[.5,.5,.9,.7],[1,.4]]];
function ueW2(i){return(i+.5)/4}
const ueFac=k=>{const[,o,kn]=UEF[k],D=ueDef();for(const j in o)D.v[+j]=o[j];D.k=kn.slice();return D};
PRESETS.push(UEF.map((d,k)=>{const D=ueFac(k);return[d[0],D.k.map(j=>D.v[j]),d[3],d[4]]}));PTY.push('LBKXLCPPBX');
// the design that preset k of the CUSTOM engine starts from
function uePre(k){if(!k)return ueDef();if(k<=UEF.length)return ueFac(k-1);const u=S.up[CUS]&&S.up[CUS][k-1-UEF.length];return u&&u.ue?JSON.parse(JSON.stringify(u.ue)):ueDef()}
const favKey=(e,k)=>e+':'+presetsOf(e)[k][0],isFav=(e,k)=>(S.sys.fav||[]).includes(favKey(e,k));
function soundsOf(ty){const L=[];for(let e=0;e<NENG;e++)presetsOf(e).forEach((p,k)=>{const t=soundTy(e,k);if(ty===7?isFav(e,k):t===ty)L.push({e,k,n:k?p[0]:ENG[e].name,u:!!p[4]})});return L}
const soundTy=(e,k)=>{const y=PTY[e]||'L';return TYL[y[Math.min(k>PRESETS[e].length?4:k,y.length-1)]]};  // your own presets keep the type they always had (the fifth letter)
let prevT=0;function soundPick(it){const sl=S.slot;S.inst='synth';if(slE(sl)!==it.e)setEngine(sl,it.e);applyPreset(sl,it.k);applyPatch();leds();clearTimeout(prevT);prevT=setTimeout(soundPreview,140)}
function soundPreview(){if(!AC||voices.some(v=>!v.off&&!v.prev))return;const ty=soundTy(slE(S.slot),S.pre[S.slot]),t=AC.currentTime+.02,b=48+12*S.oct,
    seqs=[[[b-12,0,.45],[b-5,.25,.3]],[[b,0,.6],[b+4,0,.6],[b+7,0,.6]],[[b,0,1],[b+4,0,1],[b+7,0,1],[b+11,0,1]],[[b+12,0,.2],[b+16,.2,.2],[b+19,.4,.35]],[[b+12,0,.3],[b+19,.22,.3]],[[b,0,.2],[b,.18,.2]],[[b,0,.8]]][Math.min(6,ty)];
  seqs.forEach(([n,dt,du])=>{const v=voiceOn(n,t+dt,.85);v.prev=1;voiceOff(v,t+dt+du)})}
const presetsOf=e=>[['INIT'],...PRESETS[e],...S.up[e].map(u=>[u.n,null,null,null,1])],presetsSl=sl=>presetsOf(slE(sl));
function applyPreset(sl,k){const P=synthP[sl],e=slE(sl),d=ENGDEF[e];P.rnd=0;if(e===CUS)P.ue=uePre(k);
  if(!k){P.eng=[...d.eng];P.env=[...d.env];P.fxType=d.fxType;P.fx=JSON.parse(JSON.stringify(d.fx))}
  else if(k>PRESETS[e].length){const u=S.up[e][k-1-PRESETS[e].length];P.eng=[...u.eng];P.env=[...u.env];P.fxType=u.ft;P.fx=JSON.parse(JSON.stringify(u.fx));P.lfo=[...u.lfo];if(u.lfo2)P.lfo2=[...u.lfo2];if(u.mac)P.mac=[...u.mac]}
  else{const[,eng,env,fx]=PRESETS[e][k-1];P.eng=[...eng];if(env)P.env=[...env];if(fx){P.fxType=fx[0];P.fx=fxDef(fx[0],fx[1])}}
  S.pre[sl]=k;if(sl===S.slot&&S.inst==='synth')applyPatch()}
// put engine e in slot sl, starting from that engine's own sound
// a new random sound for the slot, kept inside musical limits (gentle envelope, a light effect, a little LFO now and then)
let RNDN=0;function randomize(sl){const P=synthP[sl],r=(a,b)=>a+Math.random()*(b-a),ft=Math.floor(Math.random()*4);P.eng=P.eng.map(()=>r(.08,.92));P.env=[r(0,.3),r(.25,.75),r(.45,1),r(.15,.55)];
  P.fxType=ft;P.fx=fxDef(ft,r(.1,.35));P.lfo=[r(.2,.7),Math.random()<.35?r(.05,.25):0,Math.random(),Math.random()];P.rnd=++RNDN;S.pre[sl]=0;if(sl===S.slot&&S.inst==='synth')applyPatch()}
function setEngine(sl,e){const P=synthP[sl],d=ENGDEF[e];P.e=e;P.rnd=0;P.eng=[...d.eng];P.env=[...d.env];P.fxType=d.fxType;P.fx=JSON.parse(JSON.stringify(d.fx));P.lfo=[...d.lfo];P.lfo2=[...LF2D];P.mac=[...MACD];S.pre[sl]=0;if(e===CUS)P.ue=ueDef();if(sl===S.slot&&S.inst==='synth')applyPatch()}
const MENU={e:0,p:0,g:0,pg:0,ty:0,si:0,a:0,b:0,s:0,et:-1e9};
