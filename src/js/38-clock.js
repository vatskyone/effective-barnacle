/* ── beat clock: one grid shared by metronome, count-in, quantize and snapping.
   Follows the tape's bars while it rolls forward, otherwise a free-running clock. ── */
const gridToTape=()=>{if(AC){S.playAt=AC.currentTime+.003}};  // PLAY: the beat clock follows the tape from the moment it starts to roll
function metroSet(on){on=!!on;if(on===S.metro)return;S.metro=on;if(AC){S.nextClick=AC.currentTime+.05;S.beatN=0}leds()}
const CIN=['OFF','1 BAR','2 BARS'],QZN=['OFF','1/4','1/8','1/16','1/32'],QST=[0,1,.5,.25,.125];
const ciBars=()=>idx(S.tq[0],3),qStep=()=>QST[idx(S.tq[1],5)],snapOn=()=>S.tq[2]>.5;
function beatNow(t=AC.currentTime){const bd=60/S.bpm;
  if(S.count)return{b:S.count.b0+(t-S.count.end)/bd,r:1};
  if(S.playing&&!S.rev&&S.tposAt&&S.trick<0){const sr=AC.sampleRate,st=S.tposAt<(S.playAt||0),t0=st?S.playAt:S.tposAt,c0=st?0:S.tspd,dt=Math.max(0,t-t0);
    // the tape eases to its speed (as in the tape processor), so the grid follows it exactly, from the spin-up after PLAY on
    const tg=tapeSpeed(),tau=1/(.0003*sr),e=Math.exp(-dt/tau),d=tg-c0;return{b:(S.tpos/sr+tg*dt-d*tau*(1-e))/bd,r:Math.max(.05,tg-d*e)}}
  if(S.playing&&!S.rev&&S.tspd>.3&&S.tposAt)return{b:(S.tpos/AC.sampleRate+(t-S.tposAt)*S.tspd)/bd,r:S.tspd};  // brake and stutter
  return{b:S.fb+(t-S.fbT)/bd,r:1}}
// time to play a note pressed now: next grid line, or now if it is only a hair late
function qt(now){const st=qStep();if(!st||!AC)return now;const{b,r}=beatNow(now),sec=60/S.bpm/r,late=(b-Math.floor(b/st)*st)*sec;
  if(late<.03)return now;return now+(Math.ceil(b/st)*st-b)*sec}
/* the shared grid: the drum machine, the sequencers and MIDI clock out put every step on the beat clock above (the tape's
   bars while it rolls, otherwise the free-running clock), so they stay on the beat together and with the metronome.
   X.k is the number of X's next step counted from beat 0 and sb the beats per step, so step X.k falls on beat X.k*sb.
   gridSync returns 'start' (first step), 'jump' (the clock jumped: a seek, a tape loop, PLAY from the middle, or a stall
   long enough to miss a step; X lands back on the right step, never late) or '' when X is on time. */
const md=(a,n)=>((a%n)+n)%n,beatT=(b,bn,now,beat)=>{let t=now+(b-bn.b)*beat/Math.max(bn.r,.25);for(let i=0;i<3;i++){const q=beatNow(t);t-=(q.b-b)*beat/Math.max(q.r,.25)}return t};  // when the clock reaches beat b (exact while the tape spins up)
function gridSync(X,sb,bn,beat){const sec=beat/bn.r,late=.03/sec,first=Math.ceil((bn.b-late)/sb-1e-6);
  if(X.k==null){X.k=first;X.sb=sb;return'start'}
  if(X.sb!==sb){X.k=Math.ceil(X.k*X.sb/sb-1e-6);X.sb=sb}  // the rate changed: the next step of the new rate
  const nb=X.k*sb;if(nb>bn.b+sb+.3/sec){X.k=Math.ceil(bn.b/sb-1e-6);return'jump'}  // the clock went back (a tape loop): the step on the loop's first beat was already played as the one after the loop's end
  if(nb<bn.b-late){X.k=first;return'jump'}return''}
const gridAt=(X,t,sb)=>{X.sb=sb;X.k=Math.round(beatNow(t).b/sb)};  // X's next step is the one at time t (song parts)
// the drum machine's place for step k: the step in its pattern (or in the chain of patterns) that falls on that beat
function dmAlign(k){const C=dmChain();
  if(C>1){let T=0;for(let p=0;p<C;p++)T+=DM.pats[p].len;let r=md(k,T),p=0;while(r>=DM.pats[p].len){r-=DM.pats[p].len;p++}
    DM.pp=p;DM.i=r;DM.tot=r;DM.loopN=md(Math.floor(k/T)*C+p-(r===0?1:0),840)}
  else{const L=DM.pats[DM.pp].len;DM.i=md(k,L);DM.tot=md(k,720720);DM.loopN=md(Math.floor(k/L)-(DM.i===0?1:0),840)}}
// PATTERN's RUN: OFF, TAPE (plays while the tape rolls forwards, from the first beat of the take after a count-in) or ON
const PRUN=['OFF','TAPE','ON'],patRun=()=>idx(S.sqp[1][3],3),tapeRolls=()=>(S.playing&&!S.rev)||!!S.count;
// the drum machine's RUN works the same way: OFF, TAPE (plays only while the tape rolls forwards) or ON
const dmRunM=()=>idx(DM.sq[3],3),dmRun=()=>dmRunM()===2||(dmRunM()===1&&tapeRolls());
const snapTo=(pos,unit)=>snapOn()?Math.max(0,Math.round(pos/unit)*unit):pos;
function countIn(){const sr=AC.sampleRate,bd=60/S.bpm,nb=ciBars()*beats(),p=Math.min(snapTo(S.tpos,barS()),TAPE_SECS*sr-1),b0=p/sr/bd,
    k0=Math.ceil(b0-1e-6)-nb,end=AC.currentTime+.12+(b0-k0)*bd;
  if(p!==S.tpos)tape.port.postMessage({t:'seek',pos:p});
  S.count={b0,end,k0};S.rec=true;S.rev=false;S.lastBeat=k0-1;
  tape.port.postMessage({t:'arm',at:Math.round(end*sr),v:{playing:true,rec:true,track:S.track,speed:tapeSpeed(),scrub:0}});
  clearTimeout(countIn.t);countIn.t=setTimeout(()=>{if(!S.count)return;S.count=null;S.playing=true;S.tpos=p;S.tposAt=end;leds()},Math.max(0,(end-AC.currentTime)*1000))}
function cancelCount(){if(!S.count)return;clearTimeout(countIn.t);tape.port.postMessage({t:'arm',at:0});S.count=null;S.rec=false;
  countClicks.forEach(o=>{try{o.stop()}catch(_){}});countClicks.length=0}
const countClicks=[];

/* ───────────── clock: sequencer + metronome ───────────── */
setInterval(()=>{if(!AC)return;const now=AC.currentTime,beat=60/S.bpm;let bn=beatNow(now);midiClock(now,bn);songTick(now);if(N.lfx)lfoTick(now);
  if(dmRun()){const sb=.25,d=sb*beat/Math.max(.5,bn.r),ev=gridSync(DM,sb,bn,beat);if(ev==='start')DM.pp=dmChain()>1?0:DM.pe;if(ev)dmAlign(DM.k);
    for(;;){const t0=beatT(DM.k*sb,bn,now,beat);if(t0>=now+.1)break;if(dmRunM()===1&&S.count&&DM.k*sb<S.count.b0-1e-6){DM.k++;dmAlign(DM.k);continue}  // RUN TAPE with a count-in: the drums start with the take
      const pt=DM.pats[DM.pp],L=pt.len,i=DM.i%L,tt=Math.max(now,t0)+((DM.k&1)?S.tm[1]*d*.6:0);
      if(i===0)DM.loopN=(DM.loopN+1)%840;
      const pos=[];for(let r=0;r<12;r++){const j=pt.pl&&pt.pl[r]?(DM.tot||0)%pt.pl[r]:i;pos.push(j);
        if(pt.s[r][j]&&condOK(pt.c[r][j],DM.loopN)&&(pt.p[r][j]>=1||Math.random()<pt.p[r][j])){const rt=1+idx(pt.r[r][j],4),[hd,hv]=hum(0,DM.k*sb,r),t0=Math.max(now,tt+hd+(pt.n[r][j]-.5)*d*.9);for(let q=0;q<rt;q++)dmHit(r,t0+q*d/rt,pt.v[r][j]*hv*(q?.8:1),pt.lk[r][j])}}
      const pp=DM.pp;setTimeout(()=>{DM.cur=i;DM.cp=pp;DM.curR=pos},Math.max(0,(tt-now)*1000));DM.i=i+1;DM.tot=(DM.tot||0)+1;if(DM.i>=L){DM.i=0;const C=dmChain(),np=C>1?(DM.pp+1)%C:DM.pe;if(np!==DM.pp)DM.tot=0;DM.pp=np}DM.k++}}
  else{DM.k=null;DM.cur=-1}
  const ty=seq.type;
  if(!seq.on)seq.playing=false;
  else if(ty===1){const rm=patRun(),run=rm===2||(rm===1&&tapeRolls());if(run&&!seq.playing){seq.playing=true;seq.cnt=0;seq.k=null}else if(!run)seq.playing=false}
  if(seq.playing){const q=S.sqp[ty],sb=4/[4,8,16,32][idx(ty===1?q[1]:q[0],4)],d=sb*beat/Math.max(.5,bn.r);gridSync(seq,sb,bn,beat);
    while(seq.playing){const nb=seq.k*sb,t0=beatT(nb,bn,now,beat);if(t0>=now+.1)break;
      if(ty===1&&S.count&&nb<S.count.b0-1e-6){seq.k++;continue}  // RUN TAPE with a count-in: the pattern starts with the take
      const[hd,hv]=hum(1,nb),tt=Math.max(now,Math.max(now,t0)+((seq.k&1)?S.tm[1]*d*.6:0)+hd);let shown=-1;
      if(ty===0){const L=seq.steps.length,dir=idx(q[2],4);if(!L){seq.playing=false;break}const i=clamp(seq.i,0,L-1);shown=i;
        trig(seq.steps[i]+seq.tr,tt,d*(.1+q[1]*.9),.9*hv);
        if(dir===0)seq.i=(i+1)%L;else if(dir===1)seq.i=(i-1+L)%L;else if(dir===3)seq.i=Math.floor(Math.random()*L);
        else{if(L<2)seq.i=0;else{if(i+seq.dirS>=L||i+seq.dirS<0)seq.dirS=-seq.dirS;seq.i=i+seq.dirS}}}
      else if(ty===3){const L=seq.ch.length;if(!L){seq.playing=false;break}const i=seq.i%L,st=seq.ch[i],oc=(idx(q[2],5)-2)*12;
        if(!seq.sub)st.n.forEach(n=>trig(n+seq.tr+oc,tt,d*st.len*(.1+q[1]*.9),.9*hv));shown=i;if(++seq.sub>=st.len){seq.sub=0;seq.i=(i+1)%L}}
      else if(ty===1){const L=patLen(),i=md(seq.k,L),ps=seq.ps;seq.loopN=md(Math.floor(seq.k/L),840);  // the step that falls on this beat
        if(seq.pat[i].length&&condOK(ps.c[i],seq.loopN)&&(ps.p[i]>=1||Math.random()<ps.p[i]))patPlay(i,tt,d,L,hv);else patSlideEnd(tt);shown=i;seq.i=(i+1)%L}
      else if(ty>=4){if(!seq.pads.length){seq.playing=false;break}(ty===4?busStep:frogStep)(seq.k,tt,d,hv,now);shown=0}
      else{const hs=[...seq.held].sort((x,y)=>x-y);if(!hs.length){seq.playing=false;break}
        const oc=1+idx(q[3],3),list=[];for(let o=0;o<oc;o++)hs.forEach(n=>list.push(n+12*o));const L=list.length,md=idx(q[2],4);let i;
        if(md===0)i=seq.cnt%L;else if(md===1)i=L-1-seq.cnt%L;else if(md===2){const P=Math.max(1,2*L-2),k=seq.cnt%P;i=k<L?k:P-k}else i=Math.floor(Math.random()*L);
        trig(list[i],tt,d*(.1+q[1]*.9),.9*hv);shown=i}
      setTimeout(()=>seq.cur=shown,Math.max(0,(tt-now)*1000));seq.cnt++;seq.k++}}
  else{seq.k=null;seq.cur=-1;patSlideEnd(now)}
  bassTick(now,beat);rpTick(now,bn,beat);motTick(now);
  bn=beatNow(now);S.fb=bn.b;S.fbT=now;
  if(!S.count&&(bn.b-S.lastBeat>4||bn.b<S.lastBeat-1))S.lastBeat=Math.ceil(bn.b)-1;
  if(S.metro||S.count){const bpb=beats();
    for(let k=S.lastBeat+1;;k++){const tt=now+(k-bn.b)*beat/bn.r;if(tt>now+.1)break;
      if(S.count&&!S.metro&&k>=S.count.k0+ciBars()*bpb){S.lastBeat=k;continue}
      const o=click(Math.max(tt,now),((k%bpb)+bpb)%bpb===0||(S.count&&k===S.count.k0));if(S.count)countClicks.push(o);S.lastBeat=k}}
  if(!S.count)countClicks.length=0;
},20);

