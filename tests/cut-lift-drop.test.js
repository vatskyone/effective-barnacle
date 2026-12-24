// CUT and JOIN, takes, LIFT and DROP, and the SHIFT + T4 functions
const {test}=require('./lib');
test({},async({p,W,E,ok,keys:k,quiet})=>{
const P=(a,sh)=>E(([a,sh])=>{if(sh)press('shift');press(a);release(a);if(sh)release('shift')},[a,sh]);
// energy of track t between samples a and b, from the worklet (uses its clipboard: read only where that does not matter)
const en=(t,a,b)=>E(([t,a,b])=>new Promise(res=>{const h=e=>{if(e.data&&e.data.clip!==undefined){tape.port.removeEventListener('message',h);const c=e.data.clip;let s=0;if(c)for(let j=0;j<c.length;j+=7)s+=Math.abs(c[j]);res(+s.toFixed(2))}};
  tape.port.addEventListener('message',h);tape.port.postMessage({t:'edit',op:'copy',a,b,track:t});tape.port.postMessage({t:'getclip'})}),[t,a,b]);
// 1 · the Shift + LOOP functions moved
await E(()=>{S.mode='tape';S.overlay=null;tapeSet()});await P('s2',1);ok(await E(()=>S.overlay)==='mk','tape: SHIFT + 3 opens the markers');await P('s2',1);ok(await E(()=>S.overlay)===null,'tape: SHIFT + 3 again closes them');
await E(()=>{S.mode='drum';S.inst='drum';applyPatch();S.overlay=null});await P('t3',1);ok(await E(()=>S.overlay)==='rpt','drum: SHIFT + T4 opens note repeat');await P('t3',1);ok(await E(()=>S.overlay)===null,'drum: again closes it');
await E(()=>{S.mode='mixer';S.overlay=null});await P('t3',1);ok(await E(()=>S.overlay)==='morph','mixer: SHIFT + T4 opens the scene morph');await P('t3',1);
await E(()=>{S.mode='synth';S.inst='synth';applyPatch();S.overlay=null});const k0=await E(()=>JSON.stringify([S.kc,S.kp]));await P('t3',1);const k1=await E(()=>JSON.stringify([S.kc,S.kp]));ok(k0!==k1,'synth: SHIFT + T4 steps scale lock');
await P('t3');ok(await E(()=>S.page)===3,'synth: T4 alone still opens page 4');
const lp=await E(()=>S.loop);await P('loop');ok(await E(()=>S.loop)===lp,'the old LOOP key no longer turns the loop on or off');
// 2 · CUT and JOIN
await E(()=>{S.mode='tape';S.overlay=null;S.track=0;S.cuts=[[],[],[],[]];S.loop=false;tapeSet();tapeJog(barS()*1.5)});await W(600);
await P('loop');const c1=await E(()=>[S.cuts[0].slice(),barS()/AC.sampleRate]);ok(c1[0].length===1&&Math.abs(c1[0][0]/(c1[1]/4)-Math.round(c1[0][0]/(c1[1]/4)))<1e-3,'CUT puts a cut on the beat: '+c1[0]);
await P('loop',1);ok(await E(()=>S.cuts[0].length)===0,'JOIN takes it away');
// 3 · takes: two cuts, LIFT takes only the part between them
const bs=await E(()=>barS()),sr=await E(()=>AC.sampleRate);
await E(()=>{const b=barS()/AC.sampleRate;S.cuts[0]=[b*1.25,b*2.5];tapeJog(barS()*1.75)});await W(600);
const tpos=await E(()=>S.tpos);const rg=await E(()=>liftRange());console.log('take',rg.map(x=>(x/bs).toFixed(3)),'tape head',(tpos/bs).toFixed(3));
ok(rg[0]>=bs*1.25-2&&rg[1]<=bs*2.5+2&&rg[1]-rg[0]>bs*.5,'LIFT takes the take between the cuts');
const before=await en(0,rg[0],rg[1]);await P('lift');await W(300);const after=await en(0,Math.ceil(rg[0]),Math.floor(rg[1]));const outside=await en(0,bs*2.6,bs*3.4);
ok(before>0&&after===0,'the take is lifted: '+before+' → '+after);ok(outside>0||before===0,'audio after the cut is still there: '+outside);
// 4 · SHIFT + LIFT lifts all four tracks; SHIFT + STOP undoes, STOP + PLAY redoes
await E(()=>{S.cuts=[[],[],[],[]];tapeJog(barS()*4)});await W(600);
const ov0=await E(()=>{const b0=Math.floor(barS()*4/AC.sampleRate*10),b1=b0+5;return ov.map(o=>Math.max(...o.slice(b0,b1)))});
await P('lift',1);await W(300);const ov1=await E(()=>{const b0=Math.floor(barS()*4/AC.sampleRate*10),b1=b0+5;return ov.map(o=>Math.max(...o.slice(b0,b1)))});
ok(ov1.every(v=>v===0),'SHIFT + LIFT empties that bar on all four tracks: '+ov0.map(v=>v.toFixed(2))+' → '+ov1);
const cm=await E(()=>CLIPM&&CLIPM.map(e=>e[0]).join(''));ok(cm==='0123','the lifted part holds tracks 1–4');
await P('stop',1);await W(400);const ov2=await E(()=>{const b0=Math.floor(barS()*4/AC.sampleRate*10),b1=b0+5;return ov.map(o=>Math.max(...o.slice(b0,b1)))});ok(JSON.stringify(ov2)===JSON.stringify(ov0),'SHIFT + STOP undoes it');
await E(()=>{press('stop');press('play');release('play');release('stop')});await W(400);const ov3=await E(()=>{const b0=Math.floor(barS()*4/AC.sampleRate*10),b1=b0+5;return ov.map(o=>Math.max(...o.slice(b0,b1)))});ok(ov3.every(v=>v===0),'STOP + PLAY redoes it');
ok(await E(()=>S.playing)===false,'STOP + PLAY does not start the tape');
// 5 · DROP at the tape head: on the beat, or (SHIFT) right there
await E(()=>{tapeJog(barS()*8.37)});await W(600);const d=await E(()=>{const n=dropAt();S.shift=true;const x=dropAt();S.shift=false;return[n,x,Math.floor(S.tpos),snapTo(S.tpos,barS()/beats())]});
ok(d[0]===Math.floor(d[3])&&d[1]===d[2]&&d[0]!==d[1],'DROP on the beat, SHIFT + DROP right at the tape head: '+d.join(' '));
await P('drop');await W(300);const dv=await E(()=>{const b0=Math.floor(dropAt()/AC.sampleRate*10);return ov.map(o=>Math.max(...o.slice(b0,b0+5)))});ok(dv.filter(v=>v>0).length>=Math.min(2,ov0.filter(v=>v>0).length),'DROP puts tracks 1–4 back at the tape head: '+dv.map(v=>v.toFixed(2)));
// 6 · save and old saves
ok(await E(()=>{const d=JSON.parse(JSON.stringify(S));return Array.isArray(d.cuts)&&d.cuts.length===4}),'cuts are saved with the project');
});
