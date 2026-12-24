/* project starters: NEW with START = LO-FI BEAT, HOUSE LOOP or TRAP SKETCH sets the tempo, the key (scale lock on), a keys sound on A1 and a bass on A2,
   a drum machine beat (running), a chord progression in ENDLESS (tap the low C) and FOLLOW BASS on A2 */
const TPL={1:{bpm:82,sw:.35,key:2,scl:2,keys:[23,3],bass:[18,1],prog:[5,0,1],bst:0,ct:2,
    d:{0:[0,7,10],2:[4,12],6:[0,2,4,6,8,10,12,14],11:[3,11]},v:{6:[.9,.5]},r:{}},
  2:{bpm:124,sw:.08,key:9,scl:2,keys:[10,2],bass:[9,3],prog:[3,0,1],bst:2,ct:1,
    d:{0:[0,4,8,12],3:[4,12],8:[2,6,10,14],6:[1,3,5,7,9,11,13,15]},v:{6:[.45,.45],8:[.8,.8]},r:{}},
  3:{bpm:140,sw:0,key:0,scl:2,keys:[1,2],bass:[18,3],prog:[2,0,2],bst:0,ct:1,
    d:{0:[0,10],3:[8],6:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],8:[14]},v:{6:[.8,.5]},r:{6:{6:2,14:1,15:1}}}};
function tplApply(id){const T=TPL[id];if(!T)return;S.bpm=T.bpm;S.tm[0]=(T.bpm-40)/160;S.tm[1]=T.sw;
  S.kc[0]=(T.key+.5)/12;S.kc[1]=(T.scl+.5)/SCL.length;S.kc[2]=.25;S.kc[3]=(T.ct+.5)/CHD.length;
  setEngine(0,T.keys[0]);applyPreset(0,T.keys[1]);setEngine(1,T.bass[0]);applyPreset(1,T.bass[1]);S.slot=0;S.inst='synth';S.mode='synth';S.overlay=null;
  const pt=dmPat();for(const r in T.d)T.d[r].forEach((i,j)=>{pt.s[r][i]=1;const v=T.v[r];if(v)pt.v[r][i]=v[j%2];const rr=T.r[r];if(rr&&rr[i])pt.r[r][i]=(rr[i]+.5)/4});
  DM.pats[0]=pt;DM.pe=0;DM.sq2[0]=.5/8;DM.sq2[1]=0;DM.sq[3]=1;
  S.kp=[T.prog[0],T.prog[1],T.prog[2]];progMake();S.kc[3]=.5/CHD.length;  // chords in the progression; single notes on the keys
  S.bs=[2,T.bst,1,.8];applyRack&&applyRack();toast(TPLN[id]+' · TAP THE LOW C FOR THE CHORDS');status(TPLN[id]+': the beat is running; tap the low C to play the chords, and play over them on the keys (scale lock is on)')}
{const id=+(localStorage.getItem('web1.tpl')||0);localStorage.removeItem('web1.tpl');if(id)setTimeout(()=>tplApply(id),300)}
