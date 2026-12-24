/* ── drum machine (Shift + DRUM): 12 pads, each built from 2 synth voices + a filter, and a 16-step pattern ──
   voice v=[TUNE, WAVE, DECAY, BEND] · filter f=[MODE, CUTOFF, RESO, MIX] · sq=[PAD, LENGTH, LEVEL, RUN] */
const dmV=(a,b,f)=>({v:[a,b],f}),fm=k=>(k+.5)/8;
const DM={page:0,pad:0,i:0,next:0,cur:-1,sq:[.5/12,1,.8,0],
  pads:[dmV([.18,0,.45,.75],[.8,.9,.05,0],[fm(1),.55,.2,.15]),   dmV([.72,.6,.06,.1],[.85,.9,.04,0],[fm(3),.72,.5,.4]),
        dmV([.45,.3,.16,.3],[.7,.9,.3,0],[fm(2),.45,.2,.6]),     dmV([.6,.9,.26,0],[.62,.9,.09,0],[fm(3),.56,.45,.5]),
        dmV([.3,0,.4,.5],[.6,.9,.05,0],[fm(1),.6,.1,.15]),       dmV([.37,0,.38,.5],[.6,.9,.05,0],[fm(1),.6,.1,.15]),
        dmV([.95,.9,.07,0],[.9,.6,.05,0],[fm(2),.86,.2,.3]),     dmV([.44,0,.36,.5],[.6,.9,.05,0],[fm(1),.6,.1,.15]),
        dmV([.95,.9,.4,0],[.9,.6,.3,0],[fm(2),.82,.2,.3]),       dmV([.7,.6,.42,0],[.78,.6,.42,0],[fm(6),.62,.2,.5]),
        dmV([.97,.9,.8,0],[.85,.6,.6,0],[fm(2),.76,.3,.4]),      dmV([.9,.9,.12,0],[.95,.9,.08,0],[fm(3),.8,.5,.4])],
  // 8 patterns: s = steps on/off, v = velocity, p = chance, r = roll (1–4 hits), n = nudge (.5 = on the beat), rot = generator rotation, len = length
  pats:[dmPat(Array.from({length:12},(_,r)=>Array.from({length:16},(_,i)=>+(r===0&&i%4===0||r===2&&i%8===4||r===6&&i%2===0&&i!==14||r===8&&i===14)))),...Array.from({length:7},()=>dmPat())],pe:0,pp:0,cp:-1,sq2:[.5/8,0,0,0],hold:null,gz:[.5,0,0],loopN:0,fillHold:false,hist:{},
  get pat(){return this.pats[this.pe].s}};
function dmPat(s0){const A=x=>Array.from({length:12},()=>Array(16).fill(x));return{s:s0||A(0),v:A(1),p:A(1),r:A(0),n:A(.5),c:A(0),lk:A(null),rot:Array(12).fill(0),len:16,pl:Array(12).fill(0)}}  // c = condition, lk = step locks, pl = a pad's own length (0 = the pattern's)
const dmPL=(pt,r)=>Math.min(16,(pt.pl&&pt.pl[r])||pt.len);
const dmChain=()=>1+Math.round(DM.sq2[1]*7);
function dmEuclid(k){// spread the selected pad's hits evenly over the pattern (keeping its rotation)
  const pt=DM.pats[DM.pe],r=DM.pad,L=dmPL(pt,r),h=clamp(pt.s[r].slice(0,L).filter(Boolean).length+k,0,L),o=pt.rot[r];
  for(let i=0;i<L;i++){const j=((i-o)%L+L)%L;pt.s[r][i]=h&&Math.floor(j*h/L)!==Math.floor((j-1)*h/L)?1:0}}
function dmRotate(k){const pt=DM.pats[DM.pe],r=DM.pad,L=dmPL(pt,r);['s','v','p','r','n','c','lk'].forEach(f=>{const a=pt[f][r].slice(0,L);for(let i=0;i<L;i++)pt[f][r][((i+k)%L+L)%L]=a[i]});pt.rot[r]+=k}
/* ── step conditions (drum machine and PATTERN): ALWAYS, A OF B passes, FILL, NO FILL, FIRST ── */
const CONDN=['ALWAYS','1 OF 2','2 OF 2','1 OF 3','2 OF 3','3 OF 3','1 OF 4','2 OF 4','3 OF 4','4 OF 4','FILL','NO FILL','FIRST'],CONDAB=[0,[1,2],[2,2],[1,3],[2,3],[3,3],[1,4],[2,4],[3,4],[4,4]];
// fills: hold → in the drum machine, or automatically on the last pass of every 2, 4 or 8 (DICE & FILL page)
const fillOn=n=>DM.fillHold||(DM.gz[2]>0&&(n+1)%[1,2,4,8][DM.gz[2]|0]===0);
function condOK(c,n){c=c|0;if(!c)return true;if(c<10){const[a,b]=CONDAB[c];return n%b===a-1}return c===10?fillOn(n):c===11?!fillOn(n):n===0}
// a knob that steps through a list (stored as a whole number), for both the screen knobs and the hardware clicks
const ST=(o,k,d,f)=>{o[k]=(o[k]||0)+d*15;while(Math.abs(o[k])>=1){const s2=Math.sign(o[k]);o[k]-=s2;f(s2)}};
function stepK(o,k,n,names,cb){const st=s=>{const v=clamp((o[k]|0)+s,0,names.length-1);if(v!==(o[k]|0)){o[k]=v;cb&&cb()}};return{n,val:()=>names[o[k]|0],step:st,turn(d){ST(o,'_a'+k,d,st)}}}
// step locks: a drum machine step can change any VOICE 1, VOICE 2 or FILTER knob just for itself (keys 0–3, 4–7, 8–11)
function dmLocked(P,lk){const v=[P.v[0].slice(),P.v[1].slice()],f=P.f.slice();for(const k in lk){const j=+k;if(j<4)v[0][j]=lk[k];else if(j<8)v[1][j-4]=lk[k];else f[j-8]=lk[k]}return{v,f}}
const DMFM=[[x=>Math.round(dmFr(x))+'',x=>DMW[idx(x,4)],x=>{const d=dmDec(x);return d<1?Math.round(d*1000)+'ms':d.toFixed(1)+'s'},pct],
  [x=>DMF[idx(x,8)],x=>{const f=dmCut(x);return f<1000?Math.round(f)+'':(f/1000).toFixed(1)+'k'},pct,x=>Math.round((1-x)*100)+'/'+Math.round(x*100)]];
function dmLockParams(h){const r=DM.pad,st=h.st,L=DM.pats[DM.pe].lk[r],P=DM.pads[r],pg=h.pg,base=pg<2?P.v[pg]:P.f,nm=pg<2?['TUNE','WAVE','DECAY','BEND']:['MODE','CUTOFF','RESO','MIX'],fm=DMFM[pg<2?0:1];
  return[0,1,2,3].map(i=>{const key=pg*4+i;return{n:nm[i],val:()=>{const v=L[st]&&L[st][key];return v==null?fm[i](base[i]):'● '+fm[i](v)},
    turn(d){h.turned=true;const o=L[st]||(L[st]={});o[key]=clamp((o[key]??base[i])+d)},push(){if(L[st]){delete L[st][key];if(!Object.keys(L[st]).length)L[st]=null}}}})}
// PATTERN locks: the slot's four engine knobs, just for the selected step (T2 again); push a knob to clear its lock
function patVelK(){const ps=seq.ps,st=patStep(),set=u=>{if(u>1.04){ps.a[st]=1;ps.v[st]=1}else{ps.a[st]=0;ps.v[st]=clamp(u)}};
  return{n:'VELOCITY',arr:ps.v,i:st,val:()=>ps.a[st]?'ACCENT':pct(ps.v[st]),turn(d){set((ps.a[st]?1.1:ps.v[st])+d)},step(k){if(ps.a[st]){if(k<0)set(1)}else set(ps.v[st]>=1&&k>0?1.1:ps.v[st]+k*.05)}}}
function patRollK(){const ps=seq.ps,st=patStep(),set=u=>{if(u<-.04){ps.sl[st]=1;ps.r[st]=0}else{ps.sl[st]=0;ps.r[st]=clamp(u)}};
  return{n:'ROLL',arr:ps.r,i:st,val:()=>ps.sl[st]?'SLIDE':(1+idx(ps.r[st],4))+'×',turn(d){set((ps.sl[st]?-.1:ps.r[st])+d)},
    step(k){const n=idx(ps.r[st],4);if(ps.sl[st]){if(k>0)set(.125)}else if(n===0&&k<0)set(-.1);else set((clamp(n+k,0,3)+.5)/4)}}}
function patLockParams(){const st=patStep(),E=engOf(),P=cur(),lk=seq.ps.lk;if(E===SMP||S.inst!=='synth')return[null,null,null,null];
  return[0,1,2,3].map(i=>({n:E.pn[i],val:()=>{const v=lk[st]&&lk[st][i];return v==null?'—':(E.fmt&&E.fmt[i]?E.fmt[i](v):pct(v))},
    turn(d){const L=lk[st]||(lk[st]={});L[i]=clamp((L[i]??P.eng[i])+d)},push(){if(lk[st]){delete lk[st][i];if(!Object.keys(lk[st]).length)lk[st]=null}}}))}
/* ── DICE & FILL (T4 again in the drum machine): roll a new pattern, step back through the rolls, set fills ── */
const dmCopy=pt=>JSON.parse(JSON.stringify(pt));
function dmGrooveParams(){if(S.shift)return[mk(DM.sq,2,'LEVEL'),null,null,null];const G=DM.gz,H=DM.hist,n=H.pe===DM.pe&&H.list?H.i:0;return[{n:'DICE',val:()=>{const H2=DM.hist,k=H2.pe===DM.pe&&H2.list?H2.i:0;return k?'ROLL '+k:(HW.ok?'PUSH':'TURN ▸')},step(k){dmDiceStep(k)},turn(d){ST(DM,'_dc',d,dmDiceStep)},push(){dmRoll()}},
  stepK(G,1,'WHAT',['ALL PADS','THIS PAD']),mk(G,0,'DENSITY',pct),stepK(G,2,'FILL',['OFF','EVERY 2','EVERY 4','EVERY 8'])]}
function dmRoll(){const H=DM.hist;if(H.pe!==DM.pe||!H.list){H.pe=DM.pe;H.list=[dmCopy(DM.pats[DM.pe])];H.i=0}
  H.list.splice(H.i+1);dmDice(DM.pats[DM.pe],DM.gz[1]?[DM.pad]:null,DM.gz[0]);H.list.push(dmCopy(DM.pats[DM.pe]));if(H.list.length>17)H.list.shift();H.i=H.list.length-1;
  status('roll '+H.i+' on pattern '+(DM.pe+1)+(DM.gz[1]?' · '+DN[DM.pad]:'')+' — turn back to go to the previous one')}
function dmDiceStep(k){const H=DM.hist,ok=H.pe===DM.pe&&H.list;if(k>0){if(ok&&H.i<H.list.length-1){H.i++;Object.assign(DM.pats[DM.pe],dmCopy(H.list[H.i]))}else dmRoll()}
  else if(ok&&H.i>0){H.i--;Object.assign(DM.pats[DM.pe],dmCopy(H.list[H.i]));status(H.i?'roll '+H.i:'back to the pattern before the dice')}}
// a musical random pattern: kick on the one, snare backbeat, hats on 8ths (16ths when busy), toms as a FILL at the end
function dmDice(pt,rows,dn){const L=pt.len,Rn=Math.random,rs=rows||[0,1,2,3,4,5,6,7,8,9,10,11],on=r=>rs.includes(r),q=i=>i%4===0,e=i=>i%2===0;
  const set=(r,i,v=1,p=1,c=0,rl=0)=>{pt.s[r][i]=1;pt.v[r][i]=v;pt.p[r][i]=p;pt.c[r][i]=c;pt.r[r][i]=rl;pt.n[r][i]=.5;pt.lk[r][i]=null};
  rs.forEach(r=>{for(let i=0;i<16;i++){pt.s[r][i]=0;pt.v[r][i]=1;pt.p[r][i]=1;pt.c[r][i]=0;pt.r[r][i]=0;pt.n[r][i]=.5;pt.lk[r][i]=null}pt.rot[r]=0});
  for(let i=0;i<L;i++){
    if(on(0)&&(i===0||(q(i)&&Rn()<.3+.4*dn)||(e(i)&&Rn()<.08+.25*dn)||Rn()<.03+.06*dn))set(0,i,q(i)?1:.8);
    if(on(2)){if(i%8===4)set(2,i,1);else if(!q(i)&&Rn()<.04+.16*dn)set(2,i,.35,Rn()<.5?.6:1)}
    if(on(3)&&i%8===4&&Rn()<.25+.3*dn)set(3,i,.9);
    if(on(1)&&!e(i)&&Rn()<.05+.18*dn)set(1,i,.7);
    if(on(6)&&(e(i)||dn>.55&&Rn()<dn*.8))set(6,i,q(i)?.9:e(i)?.7:.45,e(i)?1:.8);
    if(on(8)&&i%4===2&&Rn()<.12+.3*dn){set(8,i,.8);if(on(6))pt.s[6][i]=0}
    if(i>=L-4)[4,5,7].forEach(r=>{if(on(r)&&Rn()<.15+.35*dn)set(r,i,.85,1,10)});
    if(on(10)&&i===0&&Rn()<.25)set(10,i,.8);
    if(on(9)&&!e(i)&&Rn()<.03+.1*dn)set(9,i,.6);
    if(on(11)&&Rn()<.1+.4*dn)set(11,i,.35+Rn()*.3)}
  if(on(2)&&L>=16&&Rn()<.3+.3*dn)set(2,L-1,.6,1,10,.34)}
function dmDiceInfo(){const H=DM.hist,n=H.pe===DM.pe&&H.list?H.i:0,pips=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][(n+5)%6],x=10,y=73;
  g.strokeStyle=COL.w;g.lineWidth=1;g.strokeRect(x+.5,y+.5,17,17);pips.forEach(p=>circ(x+4.2+(p%3)*4.6,y+4.2+Math.floor(p/3)*4.6,1.3,COL.w,true));
  txt(n?'ROLL '+n:'DICE',x+22,y+7,COL.w,6);txt((DM.gz[1]?DN[DM.pad]:'ALL PADS')+' · '+pct(DM.gz[0])+'%',x+22,y+15,COL.dim,5);
  txt('FILL '+['OFF','EVERY 2','EVERY 4','EVERY 8'][DM.gz[2]|0]+' · HOLD →',x,y+25,DM.fillHold?COL.o:COL.dim,4.8)}
