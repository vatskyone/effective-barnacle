/* ───────────── audio ───────────── */
let WKURL=null,AC=null,tape=null,N={},noiseBuf,scopeBuf=new Float32Array(1024),mBuf=new Float32Array(256);
const ov=[0,1,2,3].map(()=>new Float32Array(BINS));let clipOv=null,lastBin=-1;
// tape undo: the worklet keeps the audio, this keeps the track's overview from before the change
const UNDO={t:-1,ov:null,m:null,done:false};function ovSnap(t){UNDO.t=t;UNDO.ov=ov[t].slice();UNDO.m=null;UNDO.done=false;if(typeof uTape==='function')uTape()}
function ovSnapM(ts){UNDO.t=-2;UNDO.ov=null;UNDO.m=ts.map(t=>[t,ov[t].slice()]);UNDO.done=false;if(typeof uTape==='function')uTape()}   // an edit on several tracks
function tapeUndo(){if(!tape)return;if(S.rec&&S.playing){status('stop recording first');return}if(UNDO.t<0&&!(UNDO.t===-2&&UNDO.m)){status('nothing to undo on the tape');return}tape.port.postMessage({t:'undo'})}
const voices=[],held={};
const gn=v=>{const g=AC.createGain();g.gain.value=v;return g};
const flt=(type,f,q=1)=>{const b=AC.createBiquadFilter();b.type=type;b.frequency.value=Math.min(f,20000);b.Q.value=q;return b};
const osc=(type,f,t,det=0)=>{const o=AC.createOscillator();if(typeof type==='string')o.type=type;else o.setPeriodicWave(type);o.frequency.value=f;o.detune.value=det;o.start(t);return o};
const nz=(t)=>{const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.start(t,Math.random()*1.5);return s};
