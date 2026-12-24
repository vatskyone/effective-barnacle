/* ── note repeat: hold SHIFT (or set MODE to ON on the NOTE REPEAT screen, Shift + T4 in drum mode) and each pad you hold plays
   again and again on the beat grid, at RATE (1/4 to 1/32, straight or triplet). The first hit is the press itself; the repeats fall
   on the grid lines after it, from the shared beat clock, so they sit with the tape, the drum machine and the sequencers. SWING
   delays every second hit, RAMP makes the hits grow louder (UP) or die away (DOWN) over a bar. Works in drum mode and in the drum machine ── */
const RPN=['1/4','1/4T','1/8','1/8T','1/16','1/16T','1/32','1/32T'],RPB=[1,2/3,.5,1/3,.25,1/6,.125,1/12],RPM=['OFF','HOLD SHIFT','ON'];
const RP={held:new Map(),act:false,fl:{}};
const rpMode=()=>idx(S.rp[3],3),rpSt=()=>RPB[idx(S.rp[0],8)],rpOn=()=>rpMode()===2||(rpMode()===1&&S.shift);
const rpRamp=()=>Math.round((S.rp[2]*2-1)*100);
function rpDown(k,vel,dm,t){if(!AC)return;RP.held.set(k,{vel,dm,kit:S.kit,b0:beatNow(t).b,k:null,first:rpOn()})}
function rpTick(now,bn,beat){let act=false;if(!RP.held.size){RP.act=false;return}const on=rpOn(),st=rpSt(),bpb=beats(),rm=rpRamp()/100;
  RP.held.forEach((h,k)=>{if(!on||(h.dm&&S.overlay!=='dm')||(!h.dm&&S.inst!=='drum')){h.k=null;return}act=true;
    // the next grid line: after a press, one at least 0.4 of a step after it (no double hit); when SHIFT comes later, the next line from now
    if(h.k==null||h.st!==st){const from=h.first&&h.st==null?h.b0+st*.4:bn.b;h.k=Math.ceil(from/st-1e-6);if(!h.first||h.st!=null)h.b0=bn.b;h.st=st}
    for(let i=0;i<64;i++){const b=h.k*st,t0=beatT(b,bn,now,beat);if(t0>=now+.1)break;const odd=h.k&1;h.k++;if(t0<now-.03)continue;
      const sec=st*beat/Math.max(.5,bn.r),tt=Math.max(now,t0)+(odd?S.rp[1]*.5*sec:0),p=clamp((b-h.b0)/bpb),v=h.vel*Math.max(.08,rm>0?1-rm*.85*(1-p):1+rm*.85*p);
      if(h.dm)dmHit(k,tt,v);else{const kt=S.kit;S.kit=h.kit;try{drumHit(k,tt,v,sec*.9)}finally{S.kit=kt}}
      if(S.midi[2]===2&&!h.dm)midiDrum(k,v,tt);setTimeout(()=>{RP.fl[k]=performance.now();S.pad=h.dm?S.pad:k},Math.max(0,(tt-now)*1000))}});
  RP.act=act}
function drawRpt(t){const st=rpSt(),bpb=beats(),n=Math.min(48,Math.round(bpb/st)),md=rpMode(),rm=rpRamp()/100,x0=150,x1=W-12,y0=88,hh=56;
  txt(RPN[idx(S.rp[0],8)],14,58,COL.b,30);txt(md===0?'REPEAT IS OFF':md===1?'HOLD SHIFT + PADS':'HOLD ANY PAD',14,74,md?COL.o:COL.dim,7);
  txt('SWING '+Math.round(50+S.rp[1]*25)+'%',14,86,COL.g,6);
  // one bar of repeats: each hit where it falls (every second one late by the swing), as tall as it plays
  const bb=AC?beatNow().b:0,ph=((bb%bpb)+bpb)%bpb;g.strokeStyle='#2a2d33';g.lineWidth=.6;for(let i=0;i<=bpb;i++){const x=x0+(x1-x0)*i/bpb;ln(x,y0+3,x,y0+6,'#4a4d54',.6)}
  ln(x0,y0+.5,x1,y0+.5,'#2a2d33',.6);
  for(let i=0;i<n;i++){const off=(i&1)?S.rp[1]*.5:0,x=x0+(x1-x0)*(i+off)/n,p=i/n,v=Math.max(.08,rm>0?1-rm*.85*(1-p):1+rm*.85*p),
      lit=RP.act&&ph>=(i+off)*st&&ph<(i+off)*st+st*.6;g.fillStyle=lit?COL.w:(i&1)&&S.rp[1]>.02?COL.g:COL.b;g.fillRect(x,y0-v*hh,Math.max(1.2,(x1-x0)/n*.45),v*hh)}
  const px=x0+(x1-x0)*ph/bpb;ln(px,y0-hh-4,px,y0+6,COL.o,.8);
  const ks=[...RP.held.keys()].map(k=>padNm(k%12)).filter((v,i,a)=>a.indexOf(v)===i);txt(ks.length?ks.join(' · '):'',x1,26,RP.act?COL.w:COL.dim,6,'right')}
