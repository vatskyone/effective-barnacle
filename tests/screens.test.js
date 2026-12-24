// Every screen draws: each one is opened, left to run a moment, and has to put something on the display without an error,
// leave nothing outside it, and keep to its own knob row
const {test}=require('./lib');
test({},async({W,E,ok})=>{
const N=await E(()=>({eng:ENG.length+(typeof CUS!=='undefined'&&CUS>=ENG.length?1:0),fx:FXN.length,seq:SEQT.length}));
const list=[];const add=(n,js)=>list.push([n,js]);
for(let e=0;e<N.eng;e++)add('engine '+e,`syn(0);setEngine(7,${e});applyPreset(7,1)`);
for(let e=0;e<N.eng;e+=5)add('panel '+e,`syn(0);setEngine(7,${e});S.sys.sv=1`),add('macro '+e,`syn(0);setEngine(7,${e});S.shift=true`);
for(let i=0;i<N.fx;i++)add('effect '+i,`syn(2);cur().fxType=${i};applyFx()`),add('kit effect '+i,`drm(2);cur().fxType=${i};applyFx()`);
add('envelope','syn(1)');add('lfo','syn(3)');add('lfo 2','syn(3);S.shift=true');add('drum','drm(0)');add('drum mix','drm(1)');add('drum lfo','drm(3)');
for(const t of [0,1])for(const m of ['','S.playing=true','S.playing=true;S.rev=true','S.loop=true;S.li=0;S.lo=barS()*2','S.shift=true'])add('tape '+t+' '+m,`S.mode='tape';S.sys.tv=${t};${m}`);
for(let i=0;i<4;i++)add('mixer '+i,`S.mode='mixer';S.mxB=false;S.page=${i};S.mb=[.5,.5,.5,.2]`),add('mixer B '+i,`S.mode='mixer';S.mxB=true;S.page=${i}`);
for(let i=0;i<8;i++)add('rack '+i,`syn(0);S.overlay='fx';S.rkB=${i>3};S.rkSel=${i%4};S.rkOn=[true,true,true,true];S.rkOn2=[true,true,true,true]`);
for(let i=0;i<N.seq;i++)add('sequencer '+i,`syn(0);S.overlay='seq';seq.type=${i};seq.on=false`),add('sequencer on '+i,`syn(0);S.overlay='seq';seq.type=${i};seq.on=true`);
for(const [o,v,n] of [['dm','DM.page',4],['pse','SMPX.pg',4],['key','KC.pg',2],['menu','MENU.pg',3],['tempo','HZ.pg',2],['mot','MOT.pg',2],['mk','MK.pg',2],['sys','SYS.s',6]])for(let i=0;i<n;i++)add(o+' '+i,`${o==='dm'?'drm(0)':'syn(0)'};S.overlay='${o}';${v}=${i}`);
for(const o of ['sfx','erase','proj','save','morph','rpt','recm','fxm','usb'])add(o,`syn(0);S.overlay='${o}'`);
for(const m of ['synth','drum','tape','mixer'])add('help '+m,`S.mode='${m}';S.inst='${m==='drum'?'drum':'synth'}';S.page=0;S.help=true`);
await E(()=>{window.__e=[];window.addEventListener('error',e=>__e.push(e.message));window.syn=p=>{S.mode='synth';S.inst='synth';S.slot=7;S.page=p};window.drm=p=>{S.mode='drum';S.inst='drum';S.page=p}});
const bad=[];for(const [n,js] of list){
  const r=await E(async js=>{__e.length=0;S.help=false;S.shift=false;S.overlay=null;S.playing=false;S.rev=false;S.rec=false;S.loop=false;S.sys.sv=0;seq.on=false;(0,eval)(js);MAP.warn=0;await new Promise(r=>setTimeout(r,90));CARD.on=0;await new Promise(r=>setTimeout(r,60));
    const c=document.querySelector('#scr'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let lit=0;for(let i=0;i<d.length;i+=4*7)if(Math.max(d[i],d[i+1],d[i+2])>90)lit++;return{e:__e.slice(),lit,w:MAP.warn}},js);
  if(r.e.length||r.lit<40||r.w)bad.push(n+' ('+(r.e[0]||(r.w?'drawn outside the fit':'empty'))+')')}
await E(()=>{seq.on=false;S.overlay=null});
ok(!bad.length,list.length+' screens draw'+(bad.length?', but not: '+bad.join(', '):''));
});
