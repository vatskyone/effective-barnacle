// Tape audio, read back from the tape itself: erase, undo and drop move the sound, not only the picture
const {test}=require('./lib');
test({},async({p,W,E,ok,keys:k,quiet})=>{
await E(()=>{S.mode='tape';S.overlay=null;S.playing=false;tapeSet()});await k('c');await W(1500);
// energy of the tape's own tracks in the loop, read back from the worklet with a copy of each track
const energy=()=>E(()=>new Promise(res=>{const out=[];let t=0;const h=e=>{if(e.data&&e.data.clip!==undefined){const c=e.data.clip;let s=0;if(c)for(let j=0;j<c.length;j+=7)s+=Math.abs(c[j]);out.push(+s.toFixed(2));t++;if(t<4)ask();else{tape.port.removeEventListener('message',h);res(out)}}};
  const ask=()=>{tape.port.postMessage({t:'edit',op:'copy',a:S.li,b:S.lo,track:t});tape.port.postMessage({t:'getclip'})};tape.port.addEventListener('message',h);ask()}));
await E(()=>{S.li=barS();S.lo=barS()*3;S.loop=true;tapeSet()});await W(200);
const e0=await energy();console.log('tracks in the loop',e0.join(' '));
const sel=await E(()=>tapeSelT());
await p.keyboard.down('Shift');await k('Comma');await p.keyboard.up('Shift');await W(400);
const e1=await energy();ok(sel.every(t=>e1[t]===0),'tape audio erased on lit tracks: '+e1.join(' '));
await k('Shift+Enter');await W(500);const e2=await energy();ok(sel.every(t=>Math.abs(e2[t]-e0[t])<.01),'undo brings the audio back: '+e2.join(' '));
// copy all, drop at bar 6, check the audio there
await p.keyboard.down('Shift');await k('KeyB');await p.keyboard.up('Shift');await W(200);
await E(()=>{S.loop=false;tapeSet();tapeJog(barS()*5)});await W(400);await k('BracketRight');await W(400);
await E(()=>{S.li=barS()*5;S.lo=barS()*7;tapeSet()});const e3=await energy();ok(sel.every(t=>Math.abs(e3[t]-e0[t])<.01*Math.max(1,e0[t])),'dropped audio on bars 6–7 equals the copy: '+e3.join(' '));
});
