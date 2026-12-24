/* ── MELODY (T4 in KEY & CHORDS): write a phrase in the key into the PATTERN sequencer. STYLE shapes it: HOOK (a motif that comes back),
   LEAD (a flowing line, mostly steps), BASS (roots and fifths, low), ARP (broken chords), RIFF (a short syncopated cell repeated).
   Strong beats land on chord tones: the tonic chord, or the chords of the progression made on T2 (as if both start on bar 1) ── */
const MLS=['HOOK','LEAD','BASS','ARP','RIFF'],MLL=['1 BAR','2 BARS','4 BARS'],MLR=['1 OCTAVE','2 OCTAVES'],MLO=['LOW','MIDDLE','HIGH'],MLA=['OFF','ON'];
const mlStr=i=>i%16===0?1:i%8===0?.85:i%4===0?.7:i%2===0?.5:.3;  // how strong each of the 16 steps is
function mlMake(){const m=S.ml,st=m[0]|0,bars=[1,2,4][m[1]|0],dens=clamp(m[2]),span=(m[3]|0)?14:7,oc=(m[4]|0)-1,acid=!!(m[5]|0),sc=kScale(),L=sc.length,r=kRoot(),R=Math.random;
  const low=base()+r+12*oc-(st===2?12:0),mid=(d)=>low+sc[((d%L)+L)%L]+12*Math.floor(d/L);  // scale degree → note
  const bpS=bars*4/16,P=KC.prog&&KC.prog.length&&KC.ch===seq.ch?KC.prog:null,lenB=[2,4,8][S.kp[2]|0];
  const chordAt=i=>{if(!P)return 0;const b=i*bpS,k=Math.floor(b/lenB)%P.length;return P[k].d};  // the chord's root degree under step i
  const tones=i=>{const c=chordAt(i);return[c,c+2,c+4]},near=(d,T)=>{let best=d,bd=99;for(const t0 of T)for(let o=-2;o<=2;o++){const t=t0+o*L,dd=Math.abs(t-d);if(dd<bd){bd=dd;best=t}}return best};
  // rhythm: which steps play
  let on=Array(16).fill(false);const w=i=>{const s=mlStr(i);return st===4?(i%2?.9:s):st===2?s*s:st===3?.75+s*.25:s};
  if(st===4){const cl=R()<.5?3:6,cell=Array.from({length:cl},(_,k)=>k===0||R()<dens*.9);if(dens<.8&&cell.every(Boolean))cell[1+Math.floor(R()*(cl-1))]=false;for(let i=0;i<16;i++)on[i]=cell[i%cl]}
  else{const n=Math.round(clamp(3+dens*11*[1,1,.8,1.1,1][st],3,16)),sc2=[...Array(16).keys()].map(i=>[i?w(i)+R()*.55:9,i]).sort((a,b)=>b[0]-a[0]);
    sc2.slice(0,n).forEach(([,i])=>on[i]=true)}  // DENSITY sets how many steps play; the strong steps win, with some chance
  if(st===0)for(let i=8;i<16;i++)on[i]=i<14?on[i-8]:on[i]||R()<.4;  // HOOK: the second half answers the first with the same rhythm
  while(on.filter(Boolean).length<3)on[Math.floor(R()*16)]=true;
  // pitch, as scale degrees above the low note
  const deg=Array(16).fill(null),top=span;let d=st===2?0:Math.floor(R()*3)*2;
  for(let i=0;i<16;i++){if(!on[i])continue;const T=tones(i),strong=mlStr(i)>=.7;
    if(st===2){d=strong||R()<.55?T[0]:R()<.5?T[0]+4:R()<.5?T[0]+L:T[0]+(R()<.5?1:-1)}
    else if(st===3){const k=deg.filter(x=>x!=null).length,pat=[0,1,2,1,0,1,2,3];const ix=pat[k%pat.length];d=T[ix%3]+(ix===3?L:0)}
    else{const r2=R(),stp=r2<.62?1:r2<.86?2:3,dir=d>top-2?-1:d<2?1:R()<.5?-1:1;d+=dir*stp*(st===1?1:R()<.7?1:2);if(strong||st===4&&R()<.5)d=near(d,T)}
    deg[i]=clamp(d,st===2?-2:-1,top)}
  if(st===0)for(let i=8;i<13;i++)if(deg[i-8]!=null&&on[i])deg[i]=deg[i-8];  // HOOK: the motif comes back, then a new ending
  if(st===4){for(let i=6;i<16;i++)if(on[i]&&deg[i%6]!=null&&R()<.8)deg[i]=deg[i%6]}
  // end on a chord tone of the last chord (the tonic when there is no progression), and resolve a lead to the root
  const last=deg.map((x,i)=>x!=null?i:-1).filter(i=>i>=0).pop();if(last!=null){const T=tones(last);deg[last]=st===1||st===0?near(deg[last],[T[0]]):near(deg[last],T)}
  uLab('MELODY');const ps=seq.ps;
  for(let i=0;i<16;i++){seq.pat[i]=deg[i]==null?[]:[mid(deg[i])];ps.p[i]=1;ps.c[i]=0;ps.r[i]=0;ps.lk[i]=null;ps.a[i]=0;ps.sl[i]=0;ps.v[i]=deg[i]==null?.9:+(.72+mlStr(i)*.2+R()*.06).toFixed(2)}
  if(acid)for(let i=0;i<16;i++){if(deg[i]==null)continue;if(R()<.22){ps.a[i]=1;ps.v[i]=1}if(i&&deg[i-1]!=null&&R()<.25)ps.sl[i]=1}
  S.sqp[1][1]=[.6,.4,.15][m[1]|0];S.sqp[1][2]=.99;if(idx(S.sqp[1][3],3)===0)S.sqp[1][3]=.9;seq.type=1;seq.on=true;seq.lkPg=false;
  status(MLS[st]+' in '+NOTE_N[r]+' '+(SCL[kSi()][0]==='OFF'?'MAJOR':SCL[kSi()][0])+(P?' over '+P.map(p=>p.nm).join(' – '):'')+': in the PATTERN sequencer, playing now (RUN on its screen, or Shift on this page, stops it)')}
function melParams(){if(S.shift)return[stepK(S.ml,3,'RANGE',MLR),stepK(S.ml,4,'OCTAVE',MLO),stepK(S.ml,5,'ACCENT·SLIDE',MLA),mk(S.sqp[1],3,'RUN',v=>['OFF','TAPE','ON'][idx(v,3)])];
  return[stepK(S.ml,0,'STYLE',MLS),stepK(S.ml,1,'LENGTH',MLL),goK('MAKE',mlMake),mk(S.ml,2,'DENSITY',v=>v<.3?'SPARSE':v<.7?'MEDIUM':'BUSY')]}
// the phrase in the PATTERN sequencer as a piano roll, with the chords it follows on top
function drawMel(t){const r=kRoot(),P=KC.prog&&KC.prog.length&&KC.ch===seq.ch?KC.prog:null,m=S.ml,bars=[1,2,4][m[1]|0];
  txt(MLS[m[0]|0]+' · '+MLL[m[1]|0]+' · '+(m[2]<.3?'SPARSE':m[2]<.7?'MEDIUM':'BUSY'),8,24,COL.w,6);txt(NOTE_N[r]+' '+(kSi()?SCL[kSi()][0]:'MAJOR (SCALE OFF)'),W-8,24,COL.g,6,'right');
  const all=seq.pat.flat();if(!all.length){txt(HW.ok?'PUSH YELLOW TO WRITE A MELODY':'TURN YELLOW TO WRITE A MELODY',CX,54,COL.w,8,'center');txt('IT GOES INTO THE PATTERN SEQUENCER'+(P?' AND FOLLOWS YOUR PROGRESSION':' · MAKE A PROGRESSION ON T2 AND IT FOLLOWS THE CHORDS'),CX,67,COL.dim,5.5,'center');return}
  const x0=10,x1=W-10,y0=36,y1=90,w=(x1-x0)/16;let lo=Math.min(...all),hi=Math.max(...all);if(hi-lo<12){lo-=Math.floor((12-(hi-lo))/2);hi=lo+12}
  const Y=n=>y1-(n-lo)/(hi-lo)*(y1-y0-6)-3;
  // the key's notes as faint lines, the tonic brighter
  const sc=kScale();for(let n=lo;n<=hi;n++){const pc=((n-r)%12+12)%12;if(sc.includes(pc))ln(x0,Y(n),x1,Y(n),pc===0?'#24272e':'#16181c',.6)}
  for(let i=0;i<=16;i++)ln(x0+i*w,y0-2,x0+i*w,y1,i%4?'#14161a':'#262930',.6);
  if(P){const lenB=[2,4,8][S.kp[2]|0],bpS=bars*4/16;let prev=-1;for(let i=0;i<16;i++){const k=Math.floor(i*bpS/lenB)%P.length;if(k!==prev){lab(P[k].nm,x0+i*w+2,y0+2,COL.o,'left',4.6);prev=k}}}
  const cur=seq.on&&seq.type===1&&seq.playing?seq.cur:-1,ps=seq.ps;
  for(let i=0;i<16;i++)seq.pat[i].forEach(n=>{const x=x0+i*w,c=i===cur?COL.o:ps.a[i]?COL.w:COL.b;g.globalAlpha=.45+.55*Math.min(1,ps.v[i]);g.fillStyle=c;g.fillRect(x+1,Y(n)-2,w-2,4);g.globalAlpha=1;
    if(ps.sl[i])ln(x-2,Y(n),x+1,Y(n),COL.g,1.2)});
  lab((idx(S.sqp[1][3],3)?'PATTERN '+['','TAPE','ON'][idx(S.sqp[1][3],3)]:'PATTERN OFF')+' · '+NOTE_N[((lo%12)+12)%12]+(Math.floor(lo/12)-1)+'–'+NOTE_N[((hi%12)+12)%12]+(Math.floor(hi/12)-1),W-10,98,COL.dim,'right',4.6)}
