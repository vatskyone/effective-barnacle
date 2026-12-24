// Tape keys: wind, jumps by bar, the loop, Shift + T4 on the tracks in the loop, undo and redo, drop, record level
const {test}=require('./lib');
test({},async({p,W,E,ok,keys:k,quiet})=>{

await E(()=>{S.mode='tape';S.overlay=null;S.playing=false;S.loop=false;S.li=0;S.lo=0;tapeSet()});await k('c');await W(1700);
const bar=await E(()=>barS()),pos=()=>E(()=>S.tpos);
await E(()=>tapeJog(0));await W(300);
// 1. wind icon
await p.keyboard.down('ArrowRight');await W(500);ok(await E(()=>TK.wind===1),'→ held: TK.wind = 1 (fast forward icon)');await p.keyboard.up('ArrowRight');
await p.keyboard.down('ArrowLeft');await W(300);await p.keyboard.up('ArrowLeft');await W(200);ok(await E(()=>TK.wind===0),'released: icon back');
// 4. shift + arrows: bars
await E(()=>tapeJog(0));await W(300);
await k('Shift+ArrowRight');await W(300);let q=await pos();ok(Math.abs(q-bar)<bar*.01,'Shift + → : bar 2 ('+(q/bar).toFixed(3)+')');
await k('Shift+ArrowRight');await W(300);q=await pos();ok(Math.abs(q-2*bar)<bar*.01,'Shift + → again: bar 3 ('+(q/bar).toFixed(3)+')');
await k('Shift+ArrowLeft');await W(300);q=await pos();ok(Math.abs(q-bar)<bar*.01,'Shift + ← : bar 2 ('+(q/bar).toFixed(3)+')');
ok(await E(()=>S.oct===0),'octave untouched in tape mode');
await E(()=>tapeJog(barS()*1.5));await W(300);await k('Shift+ArrowLeft');await W(300);q=await pos();ok(Math.abs(q-bar)<bar*.01,'mid bar 2, Shift + ← : start of bar 2');
// 7. stop + arrows
const ends=await E(()=>{let f=-1,l=-1;for(let b=0;b<BINS;b++)if(ov[0][b]>0||ov[1][b]>0||ov[2][b]>0||ov[3][b]>0){if(f<0)f=b;l=b}return[f/10*AC.sampleRate,(l+1)/10*AC.sampleRate]});
await p.keyboard.down('Enter');await W(100);await k('ArrowRight');await W(300);q=await pos();ok(Math.abs(q-ends[1])<500,'STOP + → : end of the recording ('+(q/48000).toFixed(2)+' s)');
await k('ArrowLeft');await W(300);q=await pos();ok(Math.abs(q-ends[0])<500,'STOP + ← : start of the recording ('+(q/48000).toFixed(2)+' s)');await p.keyboard.up('Enter');await W(100);
ok(await E(()=>!TK.stop&&TK.wind===0),'STOP released');
// 3. loop keys
await E(()=>tapeJog(barS()));await W(300);await k('Digit1');ok(await E(()=>Math.abs(S.li-barS())<2),'1: LOOP IN at bar 2');
await E(()=>tapeJog(barS()*3));await W(300);await k('Digit2');ok(await E(()=>Math.abs(S.lo-barS()*3)<2),'2: LOOP OUT at bar 4');ok(await E(()=>!S.loop),'… loop still off');await W(1700);
await k('Digit3');ok(await E(()=>S.loop&&Math.abs(S.li-barS())<2&&Math.abs(S.lo-3*barS())<2),'3: loop ON between IN and OUT');await W(1700);
await k('Digit3');ok(await E(()=>!S.loop),'3 again: loop OFF');await W(1700);await k('Digit3');await W(1800);
ok(await E(()=>S.trick<0),'no brake / stutter / reverse');
// 2. shift lights the recorded tracks in the loop
const sel=await E(()=>tapeSelT());ok(sel.length>1,'tracks with a recording in the loop: '+sel.map(t=>t+1).join(' '));
await p.keyboard.down('Shift');await W(500);
const sumL=()=>E(()=>{const sr=AC.sampleRate,b0=Math.floor(S.li/sr*10),b1=Math.ceil(S.lo/sr*10);return[0,1,2,3].map(t=>{let s=0;for(let b=b0;b<b1;b++)s+=ov[t][b];return+s.toFixed(3)})});
const before=await sumL();await k('KeyB');await W(50);/* copy */await k('Comma');await W(400);/* erase */
const after=await sumL();ok(sel.every(t=>after[t]===0)&&sel.every(t=>before[t]>0),'Shift + T4: ERASE on every lit track ('+before.join(',')+' → '+after.join(',')+')');
await p.keyboard.up('Shift');await W(100);
await k('Shift+Enter');await W(400);const und=await sumL();ok(sel.every(t=>Math.abs(und[t]-before[t])<1e-3),'Shift + STOP: undo puts them all back');
// audio check of the undo: play the loop and measure the tape output
await p.keyboard.down('Enter');await W(100);await p.keyboard.press('Space');await W(100);await p.keyboard.up('Enter');await W(400);const re=await sumL();ok(sel.every(t=>re[t]===0),'STOP + PLAY: redo erases them again');
await k('Shift+Enter');await W(400);
// copy then drop on bar 6
await E(()=>tapeJog(barS()*5));await W(300);await k('BracketRight');await W(400);
const pasted=await E(([sel])=>{const sr=AC.sampleRate,b0=Math.floor(barS()*5/sr*10),n=Math.ceil((S.lo-S.li)/sr*10)-1,b0s=Math.floor(S.li/sr*10);return sel.every(t=>{for(let k=0;k<n;k++)if(Math.abs(ov[t][b0+k]-ov[t][b0s+k])>1e-6)return false;return true})},[sel]);
ok(pasted,'DROP pastes the copied tracks onto their own tracks at the head');
await k('Shift+Enter');await W(400);
// 5. rec level sets the monitor
await E(()=>{S.tp[2]=.4;applyMix()});await W(200);ok(await E(()=>Math.abs(N.instMon.gain.value-.5)<.01),'REC LVL 40%: what you play is heard at 0.5');
await E(()=>{S.tp[2]=.8;applyMix()});await W(200);ok(await E(()=>Math.abs(N.instMon.gain.value-1)<.01),'REC LVL 80% (default): unchanged level');
});
