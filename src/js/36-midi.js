/* ── MIDI ── */
let midiOK=false,sus=false;const susNotes=new Set(),midiKi={};
function initMidi(){const b=$('#midi');if(midiOK)return;if(!navigator.requestMIDIAccess){b.textContent='midi: not supported here';return}
  navigator.requestMIDIAccess().then(ma=>{midiOK=true;const hook=()=>{let k=0;ma.inputs.forEach(i=>{i.onmidimessage=onMidi;k++});MIDI.ins=k;MIDI.out=[...ma.outputs.values()];
    b.textContent='midi: '+(k?k+' in':'no input')+(MIDI.out.length?' · '+MIDI.out.length+' out':'')};hook();ma.onstatechange=hook},()=>b.textContent='midi: blocked')}
function onMidi(e){if(!AC)return;const st=e.data[0],d1=e.data[1],d2=e.data[2],c=st&0xf0;
  if(st>=0xF8){if(!S.midi[1])return;// clock in: follow the tempo (averaged over a beat) and the transport
    if(st===0xF8){const T=MIDI.ticks;T.push(e.timeStamp);if(T.length>97)T.shift();if(T.length===97){const f=60000/((T[96]-T[0])/96*24),bpm=Math.round(f);if(bpm>=40&&bpm<=200&&Math.abs(f-S.bpm)>.75){S.bpm=bpm;S.tm[0]=(bpm-40)/160;applyRack()}}}  /* tempo from 4 beats of ticks, moved only by a real change: a tempo flickering by 1 BPM would shift the tape's bars and the grid */
    else if(st===0xFA||st===0xFB){if(!S.playing)press('play')}else if(st===0xFC){if(S.playing)press('stop')}return}
  MIDI.fromIn=true;try{
  if(c===0x90&&d2>0){const ki=d1-base();if(keyEl[ki]){keyEl[ki].classList.add('on');midiKi[d1]=ki}susNotes.delete(d1);noteOn(d1,d2/127)}
  else if(c===0x80||c===0x90){if(midiKi[d1]!==undefined){keyEl[midiKi[d1]].classList.remove('on');delete midiKi[d1]}if(sus)susNotes.add(d1);else noteOff(d1)}
  else if(c===0xe0)N.bend.offset.setTargetAtTime(((d2<<7|d1)-8192)/8192*200,AC.currentTime,.005);
  else if(c===0xb0){if(d1===1){cur().lfo[1]=d2/127;applyLfo()}else if(d1===7){S.ms[0]=d2/127;applyMix()}
    else if(d1===64){sus=d2>=64;if(!sus){susNotes.forEach(n=>noteOff(n));susNotes.clear()}}}}finally{MIDI.fromIn=false}}
