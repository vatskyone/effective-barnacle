// BUS and FROGS, played with the real keys: where they are, what they play, HOLD, clearing, and saves from before they existed
const {test}=require('./lib');
test({demo:false},async({W,E,ok,p,keys})=>{
await E(()=>{S.mode='synth';S.inst='synth';S.slot=0;S.page=0;S.bpm=120;S.tm[0]=.5;S.tm[1]=0;S.hz.fill(0);window.HIT=[];const t0=trig;trig=function(n,t,d,v){HIT.push({n,t,v,b:beatNow(t).b});return t0.apply(this,arguments)}});
const st=()=>E(()=>({ov:S.overlay,ty:seq.type,pl:seq.playing,pads:[...seq.pads],n:HIT.length,lit:[0,1,2,3].map(i=>actEl['t'+i].classList.contains('lit')),alt:[0,2].map(i=>actEl['t'+i].classList.contains('alt'))}));
const T=async i=>{await E(i=>press('t'+i),i);await W(60)};
await E(()=>{S.overlay=null;press('seq')});await W(80);await T(1);await T(0);let s=await st();ok(s.ov==='seq'&&s.ty===0,'T1 is CHAIN');
await T(0);s=await st();ok(s.ty===4&&s.lit[0]&&s.alt[0],'T1 again is BUS, its key in the other light');await T(0);s=await st();ok(s.ty===0&&!s.alt[0],'and again is CHAIN');
await T(2);await T(2);s=await st();ok(s.ty===5&&s.lit[2]&&s.alt[1],'T3 again is FROGS');
// the bumps: as many as asked, never further apart than they need to be
const eu=await E(()=>{seq.type=4;const q=S.sqp[4],keep=[...q];let bad='';for(let n=2;n<=16;n++)for(let k=1;k<=n;k++)for(const tr of[0,.6]){q[2]=(n-2+.5)/15;q[1]=(k-.5)/16;q[5]=tr;const L=[];for(let i=0;i<n;i++)if(busBump(i))L.push(i);
  const g=L.map((x,i)=>i+1<L.length?L[i+1]-x:n-x+L[0]);if(busN()!==n||busK()!==k||L.length!==k||Math.max(...g)-Math.min(...g)>1)bad+=n+'/'+k+' '}Object.assign(q,keep);return bad});ok(!eu,'BUMPS on the ROAD: the right number, spread evenly '+eu);
const play=async(setup,ms=2200)=>{await E(setup);await E(()=>{HIT.length=0;seq.pads=[];seq.held.clear();seq.on=true;S.overlay='seq';[60,64,67].forEach(n=>noteOn(n))});await W(ms);const r=await E(()=>({h:HIT.slice(),pads:[...seq.pads],fp:frogPads()}));await E(()=>[60,64,67].forEach(n=>noteOff(n)));await W(250);return{...r,after:await E(()=>({pl:seq.playing,pads:seq.pads.length}))}};
let r=await play(()=>{seq.type=4;S.sqp[4]=[.6,.2,.4,0,.35,0,.5,0]});   // 1/16, 4 bumps, 8 steps, ALL: on every other 16th
const steps=[...new Set(r.h.map(h=>Math.round(h.b*4)))];ok(r.h.length>=9&&r.h.length%3===0&&steps.every(k=>k%2===0),'BUS, ALL: the three passengers sing together on each bump ('+r.h.length+' notes, '+steps.length+' bumps)');
ok(!r.after.pl&&r.after.pads===0,'BUS stops when the keys are let go');
r=await play(()=>{S.sqp[4][3]=.5});ok(r.h.slice(0,6).map(h=>h.n).join()==='60,64,67,60,64,67','BUS, IN TURN: one after the other ('+r.h.map(h=>h.n).join(' ')+')');
r=await play(()=>{S.sqp[4][3]=.9;S.sqp[4][6]=.7;S.sqp[4][7]=1});ok(r.h.every(h=>[72,76,79].includes(h.n)),'BUS, RANDOM an octave up: only the notes held');ok(r.after.pl&&r.after.pads===3,'HOLD keeps the bus going');
await E(()=>noteOn(72));await W(150);s=await st();ok(s.pads.join()==='72','with HOLD, a new note takes the place of the old ones');await E(()=>noteOff(72));
await E(()=>{const k=params;S.shift=true;const h=params()[3];S.sqp[4][7]=0;h.turn(-.01);S.shift=false});await W(100);s=await st();ok(!s.pl&&!s.pads.length,'HOLD off: the notes go');
r=await play(()=>{seq.type=5;S.sqp[5]=[.6,0,.3,0,.5,0,0,0]});ok(r.h.length>=12&&r.h.every(h=>[60,64,67].includes(h.n)),'FROGS: one frog plays every step, on the notes held ('+r.h.length+')');
ok(r.h.every((h,i)=>!i||h.n!==r.h[i-1].n),'the frog always hops to another pad');
r=await play(()=>{S.sqp[5]=[.6,.99,.9,0,.5,.99,.99,0]});// the hops are random, so check the pads themselves and each note, not whether a frog happens to reach the top
const soft=r.h.filter(h=>h.v<.57),loud=r.h.filter(h=>h.v>=.57);ok(r.fp.join()==='60,64,67,72,76,79,84,88,91'&&soft.length>0&&soft.every(h=>r.fp.includes(h.n+12))&&loud.every(h=>r.fp.includes(h.n)),'three frogs, three octaves of pads, splashes an octave lower and softer ('+soft.length+' of '+r.h.length+')');
r=await play(()=>{S.sqp[5]=[.6,0,.3,.99,.5,0,0,0]});ok(r.h.length<10,'NAP up: the frog mostly sleeps ('+r.h.length+')');
await E(()=>{S.sqp[5][7]=1;seq.held.clear();noteOn(60);noteOff(60)});await W(200);await E(()=>{S.shift=true;press('seq');S.shift=false});s=await st();ok(!s.pads.length&&!s.pl,'Shift + SEQ empties the pond');
await E(()=>{noteOn(60);noteOff(60)});await W(100);await E(()=>press('stop'));s=await st();ok(!s.pads.length&&!s.pl,'STOP stops it');
});
