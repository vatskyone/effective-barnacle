/* ── LIVE FX (hold 1–8 while the FX screen is open): 1–4 repeat the last 1/4, 1/8, 1/16 or 1/32 in time, 5 freezes the sound,
   6 closes a low-pass and 7 opens a high-pass over two beats, 8 slows everything to a stop. They work on everything you hear ── */
const LVN=['REPEAT 1/4','REPEAT 1/8','REPEAT 1/16','REPEAT 1/32','FREEZE','SWEEP DOWN','SWEEP UP','TAPE STOP'],LVS=['1/4','1/8','1/16','1/32','FRZ','LP','HP','STOP'],LV={held:[]};
function liveKey(i,on){if(!N.live)return;motLive(i,on);const H=LV.held,j=H.indexOf(i);if(on&&j<0)H.push(i);if(!on&&j>=0)H.splice(j,1);
  const P=N.live.port,bd=60/S.bpm;
  if(i===5||i===6){P.postMessage(i===5?{lp:on?1:0,T:bd*2}:{hp:on?1:0,T:bd*2});return}
  const top=[...H].reverse().find(k=>k<5||k===7);if(top===undefined){P.postMessage({off:1});return}
  if(top<4){const div=[1,.5,.25,.125][top],len=Math.round(div*bd*AC.sampleRate),b=beatNow().b/div;P.postMessage({rep:len,off:Math.round((b-Math.floor(b))*len)})}
  else if(top===4)P.postMessage({frz:1});else P.postMessage({stop:1,T:bd*1.5})}
function drawRack(t){drawRack0(t);drawLive(t)}
// the FX MENU: the 8 slots in their chain on the left, the effect of the one picked on the right with its preset and what it is,
// and the library around it (turn EFFECT to go through it; the sound changes as you turn)
const FXM={sl:0};
