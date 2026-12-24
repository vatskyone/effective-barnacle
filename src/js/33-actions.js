/* ───────────── actions ───────────── */
const downNote={};
function noteOn1(n,vel=1){const now=AC.currentTime,ty=seq.type;wake();if(S.overlay==='erase')return;TOUR.notes++;
  if(S.overlay==='dm'){dmKey(mod24(n-base()),now,vel);return}
  if(seq.on){
    if(ty===0){
      if(S.shift&&S.overlay==='seq'){seq.steps.push(n);if(seq.steps.length>32)seq.steps.shift();trig(n,now,.15);return}
      if(seq.steps.length){seq.held.add(n);seq.tr=n-seq.steps[0];if(!seq.playing){seq.playing=true;seq.i=S.sqp[0][2]>=.25&&S.sqp[0][2]<.5?seq.steps.length-1:0;seq.cnt=0;seq.dirS=1;seq.k=null}return}}
    else if(ty===3){
      // SHIFT + keys add a step (keys pressed together make a chord); keys alone play the chain transposed from the low C
      if(S.shift&&S.overlay==='seq'){const C=seq.ch;if(seq.ins.size&&C.length)C[C.length-1].n.push(n);else{C.push({n:[n],len:1});if(C.length>64)C.shift()}seq.ins.add(n);trig(n,now,.15);return}
      if(seq.ch.length){seq.held.add(n);seq.tr=n-base();if(!seq.playing){seq.playing=true;seq.i=0;seq.sub=0;seq.cnt=0;seq.k=null}return}}
    else if(ty===1){if(S.overlay==='seq'&&!S.shift){const st=seq.pat[patStep()],j=st.indexOf(n);if(j>=0)st.splice(j,1);else{st.push(n);trig(n,now,.15)}return}}
    else if(ty>=4){padsOn(n);return}
    else{seq.held.add(n);if(!seq.playing){seq.playing=true;seq.i=0;seq.cnt=0;seq.k=null}return}}
  const tq=qt(now);
  if(S.midi[2]===2&&!MIDI.fromIn){if(S.inst==='drum')midiDrum(mod24(n-base()),vel,tq);else midiNote(n,vel,tq)}
  if(S.inst==='drum'){S.pad=mod24(n-base());drumHit(S.pad,tq,vel);rpDown(S.pad,vel,0,tq);return}
  if(held[n]){voiceOff(held[n],tq);htEnd(n,tq)}held[n]=voiceOn(n,tq,vel);held[n].qt=tq;htAdd(n,tq)}
function noteOff1(n){if(S.midi[2]===2&&!MIDI.fromIn&&MIDI.out.length&&S.inst!=='drum')midiSend([0x80|S.midi[3],clamp(n,0,127),0]);if(S.overlay==='dm'&&DM.page===3)dmUp(mod24(n-base()));seq.ins.delete(n);RP.held.delete(mod24(n-base()));if(S.inst==='drum'&&AC)padRelease(mod24(n-base()));
  if(seq.type>=4)padsOff(n);
  else if(seq.held.delete(n)&&!seq.held.size&&(seq.type===2||(seq.type===0&&S.sqp[0][3]<=.5)||(seq.type===3&&S.sqp[3][3]<=.5)))seq.playing=false;
  if(held[n]){const te=Math.max(AC.currentTime,(held[n].qt||0)+.06);voiceOff(held[n],te);htEnd(n,te);delete held[n]}}
