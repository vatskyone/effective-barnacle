/* ───────────── MIDI: clock out (24 per beat, start / stop with the tape), clock in (follow another device's tempo and transport),
   notes out from the sequencers or from everything you play, on one channel. Settings live in the system menu (MIDI) ───────────── */
const MIDI={out:[],ins:0,next:0,was:false,fromIn:false,ticks:[]};
const midiTs=t=>{try{const o=AC.getOutputTimestamp();return o.performanceTime+(t-o.contextTime)*1000}catch(_){return performance.now()+(t-AC.currentTime)*1000}};
function midiSend(d,t){if(!MIDI.out.length)return;const ts=t!=null&&AC?midiTs(t):undefined;MIDI.out.forEach(o=>{try{o.send(d,ts)}catch(_){}})}
// while clock out is off it still follows the transport, so START / STOP are right when it is turned on
function midiClock(now,bn){if(!S.midi[0]||!MIDI.out.length){MIDI.k=null;MIDI.was=S.playing;return}const beat=60/S.bpm;gridSync(MIDI,1/24,bn,beat);
  if(S.playing!==MIDI.was){MIDI.was=S.playing;if(S.playing&&AC&&S.tpos>AC.sampleRate*.05){const sx=Math.round(S.tpos/AC.sampleRate/(60/S.bpm)*4);midiSend([0xF2,sx&127,(sx>>7)&127],now);midiSend([0xFB],now)}else midiSend([S.playing?0xFA:0xFC],now)}/* from the middle of the tape: SONG POSITION, then CONTINUE */for(;;){const t0=beatT(MIDI.k/24,bn,now,beat);if(t0>=now+.1)break;midiSend([0xF8],Math.max(now,t0));MIDI.k++}}  // 24 ticks a beat, on the shared grid
// drums go out as General MIDI drum notes on their own channel (10 by default): the 12 pads, and the kits' HIGH pads as their alternates
const GMD=[36,37,38,39,41,43,42,45,46,56,49,70],GMH=[35,37,40,39,48,50,44,47,46,53,57,69];
function midiDrum(k,vel,t){if(!MIDI.out.length||!S.midi[4]||MIDI.fromIn)return;const ch=S.midi[5],n=(k>=12?GMH:GMD)[k%12];midiSend([0x90|ch,n,clamp(Math.round(vel*127),1,127)],t);midiSend([0x80|ch,n,0],(t??(AC?AC.currentTime:0))+.08)}
// the four knobs as controllers CC 70–73 on the notes channel, when they change (KNOBS OUT)
const MCC=[-1,-1,-1,-1];function midiKnob(i,p){if(!S.midi[6]||!MIDI.out.length||!p||!p.arr||typeof p.arr[p.i]!=='number')return;const v=Math.round(clamp(p.arr[p.i])*127);if(v===MCC[i])return;MCC[i]=v;midiSend([0xB0|S.midi[3],70+i,v])}
function midiNote(n,vel,t,dur){if(!MIDI.out.length)return;const ch=S.midi[3];midiSend([0x90|ch,clamp(n,0,127),clamp(Math.round(vel*127),1,127)],t);if(dur!=null)midiSend([0x80|ch,clamp(n,0,127),0],t+dur)}

