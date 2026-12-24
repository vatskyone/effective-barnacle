// Makes the screenshots for the KS-1 guide: node guide/tools/capture.js
// Needs Playwright with Chromium. Serves the repo from disk inside the browser (no server needed).
// Writes guide/img/*.png: KS-1's screens.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'../..'),OUT=path.join(ROOT,'guide/img'),BG='#0c0d0f';
const MIME={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
fs.mkdirSync(OUT,{recursive:true});
const only=process.argv[2]?new RegExp(process.argv[2]):null;  // node capture.js "^drum" makes just those

(async()=>{
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const open=async(fresh)=>{
    const p=await b.newPage({viewport:{width:1400,height:900},deviceScaleFactor:3});
    await p.route('http://localhost:8779/**',r=>{const u=new URL(r.request().url()),f=path.join(ROOT,decodeURIComponent(u.pathname));
      if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});
      r.fulfill({status:200,contentType:MIME[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
    await p.route('http://localhost:8779/api/**',r=>{const u=new URL(r.request().url()).pathname,J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)});
      if(u==='/api/ping')return J({ok:true,helper:'1',dev:false});if(u==='/api/power')return J({ok:true,soc:84,volts:3.98,charging:false,plugged:false});
      if(u==='/api/usb')return J({ok:true,drive:{label:'KS-1 STICK',free:14.2e9},files:[{name:'MY SONG.web1',size:2400000},{name:'BREAKS.wav',size:880000}]});
      if(u==='/api/update')return J({ok:true,current:'a1b2c3d',latest:'a1b2c3d',behind:0,dirty:false});if(u==='/api/events')return r.fulfill({status:204,body:''});return J({ok:true})});  // the device's helper, faked (the device answers the same)
    if(!fresh)await p.addInitScript(()=>{try{localStorage.setItem('web1.intro','1')}catch(_){}});
    p.on('pageerror',e=>console.log('pageerror',e.message));
    await p.goto('http://localhost:8779/index.html?web1&hw');await p.waitForTimeout(1500);
    await p.addStyleTag({content:'html,body{background:'+BG+'!important}'});
    return p};
  const done=[];
  const shot=async(p,id,kind,cap)=>{if(only&&!only.test(id))return;await p.waitForTimeout(kind==='dev'?500:350);
    await p.evaluate(()=>{if(typeof CARD!=='undefined')CARD.on=0});await p.waitForTimeout(60);   // the name card that shows on each change would cover the picture
    await (await p.$('#scr')).screenshot({path:path.join(OUT,id+'.png')});
    done.push(id);process.stdout.write(id+' ')};
  const k=async(p,combo,hold)=>{for(const c of combo.split(' ')){if(!c)continue;await p.keyboard.press(c.replace(/^Shift\+(.)$/,(m,x)=>'Shift+'+x));await p.waitForTimeout(hold||220)}};
  const ev=(p,f,a)=>p.evaluate(f,a);
  const t1=p=>p.evaluate(()=>{S.page=0;S.overlay=null});  // T1 without pressing it: on T1 the T1 key opens the sampler
  const calm=p=>ev(p,()=>{S.overlay=null;S.help=false;S.shift=false;if(typeof leds==='function')leds()});
  const knob=async(p,i,steps)=>{const e=(await p.$$('.enc'))[i],bx=await e.boundingBox();await p.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);for(let s=0;s<Math.abs(steps);s++){await p.mouse.wheel(0,steps>0?-40:40);await p.waitForTimeout(30)}};
  const shiftShot=async(p,id,cap)=>{await p.keyboard.down('Shift');await p.waitForTimeout(250);await shot(p,id,'scr',cap);await p.keyboard.up('Shift');await p.waitForTimeout(150)};

  /* ── FIRST START: a fresh device, the demo song and the tour ── */
  {const p=await open(true);
    await p.waitForFunction(()=>typeof TOUR!=='undefined'&&TOUR&&TOUR.on,null,{timeout:60000});await p.waitForTimeout(2500);await shot(p,'start-01-tour1','dev');
    await k(p,'Space');await p.waitForTimeout(1500);await shot(p,'start-02-tour2','dev');
    await k(p,'v');await p.waitForTimeout(900);await shot(p,'start-03-tour3','dev');
    await knob(p,0,6);await p.waitForTimeout(900);await shot(p,'start-04-tour4','dev');
    await k(p,'z');await k(p,'a d g');await p.waitForTimeout(900);await shot(p,'start-05-tour5','dev');
    await k(p,'n');await p.waitForTimeout(900);await shot(p,'start-06-tour6','dev');
    await k(p,'c');await p.waitForTimeout(900);await shot(p,'start-07-tour7','dev');
    await k(p,'i');await p.keyboard.down('2');await p.waitForTimeout(700);await shot(p,'start-08-tour8','dev');await p.keyboard.up('2');
    await p.waitForTimeout(900);await shot(p,'start-09-tourend','dev');
    await p.close()}

  /* ── every screen, from a set-up project (the demo song) ── */
  const p=await open(false);
  await ev(p,async()=>{await initAudio();S.sys.tips=0});await p.waitForFunction(()=>typeof WK!=='undefined'&&WK===true,null,{timeout:20000});
  await ev(p,()=>demoMake(false));await p.waitForFunction(()=>!DEMO.busy,null,{timeout:60000});await p.waitForTimeout(1500);
  await ev(p,()=>{S.sys.tips=0;if(typeof TOUR!=='undefined'&&TOUR)TOUR.on=false});await calm(p);

  // synth mode
  await k(p,'z 1');await t1(p);await shot(p,'synth-t1');await shiftShot(p,'synth-t1-macro');
  await k(p,'n');await shot(p,'synth-t2');await k(p,'m');await shot(p,'synth-t3');await k(p,',');await shot(p,'synth-t4');await ev(p,()=>{const P=cur();window.__r=[P.fxType,P.lfo.slice(),(P.lfo2||[]).slice()];P.fxType=8;P.lfo=[6.5/12,.7,10.5/12,0];P.lfo2=[2.5/12,.4,3.5/12,1.5/6]});await k(p,',');await shot(p,'synth-t4-beat');await ev(p,()=>{const P=cur();P.fxType=__r[0];P.lfo=__r[1];P.lfo2=__r[2];applyPatch()});
  await k(p,'b');await k(p,'Shift+M');await shot(p,'synth-fxb');await calm(p);
  await k(p,'z');await t1(p);await k(p,'n');await shiftShot(p,'synth-play');await calm(p);
  await k(p,'z');await k(p,'Shift+Z');await shot(p,'menu-t1');await k(p,'n');await shot(p,'menu-t2');await calm(p);
  await k(p,'z');await t1(p);await k(p,'Shift+B');await shot(p,'save-preset');await calm(p);
  await k(p,'z');await k(p,'Shift+Comma');await shot(p,'synth-chords');await k(p,'Shift+Comma');await shot(p,'synth-freeplay');await k(p,'Shift+Comma');await shot(p,'synth-scalelock');await calm(p);
  // key & chords
  await k(p,'z');await k(p,'Shift+Backquote');await k(p,'b');await shot(p,'key-t1');
  await k(p,'n');await ev(p,()=>KR[2]());await shot(p,'key-t2');
  await k(p,'m');await ev(p,()=>params()[0].step(2));await p.waitForTimeout(400);await shot(p,'key-t3');await ev(p,()=>params()[0].step(-2));
  await k(p,',');await ev(p,()=>{S.ml=[0,1,.6,0,1,0];mlMake()});await p.waitForTimeout(800);await shot(p,'key-t4');
  await ev(p,()=>{seq.on=false;KC.ch&&0});await k(p,'Shift+Backquote');await calm(p);
  // the engine creator
  await k(p,'c');await k(p,'Shift+6');await ev(p,()=>{const p0=params()[0];p0&&p0.push&&p0.push()});await p.waitForTimeout(300);await shot(p,'ue-t1');
  await k(p,'n');await shot(p,'ue-t2');await k(p,'m');await shot(p,'ue-t3');await k(p,',');await shot(p,'ue-t4');await calm(p);
  await ev(p,()=>undoAny());await calm(p);

  // engine gallery: every engine's picture on T1, on slot 8 so the song's sounds stay
  const NE=await ev(p,()=>NENG),names=[];
  for(let e=0;e<NE;e++){const n=await ev(p,e=>{S.mode='synth';S.slot=7;S.page=0;S.overlay=null;if(slE(7)!==e)setEngine(7,e);applyPreset(7,1);return ENG[e].name},e);names.push(n);
    if(!only||only.test('eng-'+String(e).padStart(2,'0')))await p.waitForTimeout(1600);await shot(p,'eng-'+String(e).padStart(2,'0'))}  // let the UNDO label fade
  fs.writeFileSync(path.join(OUT,'engines.json'),JSON.stringify(names));
  await ev(p,()=>{S.slot=0});await calm(p);

  // drum mode, note repeat, the sampler, the drum machine
  await k(p,'x 1');await t1(p);await shot(p,'drum-t1');await k(p,'n');await shot(p,'drum-t2');await k(p,'m');await shot(p,'drum-t3');await k(p,',');await shot(p,'drum-t4');
  await t1(p);await k(p,'Shift+Comma');await shot(p,'drum-repeat');await calm(p);
  await k(p,'x');await t1(p);await k(p,'Shift+4');await k(p,'m');await k(p,'Space');await p.waitForTimeout(600);await ev(p,()=>KR[2]());await p.waitForTimeout(3600);await k(p,'Enter');await k(p,'b');await shot(p,'sampler-t1');await k(p,'n');await shot(p,'sampler-t2');await k(p,'m');await shot(p,'sampler-t3');await k(p,',');await shot(p,'sampler-t4');await calm(p);
  await k(p,'x');await k(p,'Shift+X');await k(p,'b');await shot(p,'dm-t1');await k(p,'n');await shot(p,'dm-t2');await k(p,'m');await shot(p,'dm-t3');await k(p,',');await shot(p,'dm-t4');
  await k(p,',');await shot(p,'dm-dice');await calm(p);

  // tape mode and its menus
  await k(p,'c b');await ev(p,()=>{if(typeof tape!=='undefined'&&tape)tape.port.postMessage({t:'set',v:{pos:AC.sampleRate*20}})});await p.waitForTimeout(500);await shot(p,'tape');
  for(const[i,n]of[[1,'cassette'],[2,'reel'],[3,'wire']]){await ev(p,i=>{S.tc[0]=(i+.5)/4},i);await shot(p,'tape-'+n)}await ev(p,()=>{S.shift=true;TCU.on=true;S.tc[0]=.375});await p.waitForTimeout(200);await shot(p,'tape-character');await ev(p,()=>{S.shift=false;S.tc[0]=0});
  await k(p,'Shift+R');await shot(p,'tape-advrec');await calm(p);
  await k(p,'c');await k(p,'Shift+C');await shot(p,'tape-erase');await calm(p);
  await k(p,'c');await k(p,'Shift+Digit3');await shot(p,'tape-sections');await k(p,'n');await shot(p,'tape-song');await calm(p);
  await k(p,'c');await k(p,'Shift+5');await shot(p,'tape-motion');await k(p,'n');await shot(p,'tape-build');await calm(p);
  await k(p,'c');await k(p,'Shift+7');await shot(p,'projects');await calm(p);
  await k(p,'c');await k(p,'Shift+8');await shot(p,'system');await ev(p,()=>params()[0].step(3));await shot(p,'system-storage');await ev(p,()=>params()[0].step(99));await shot(p,'system-about');await calm(p);

  // mixer
  await k(p,'v b');await shot(p,'mixer-t1');await k(p,'n');await ev(p,()=>{window.__mb=S.mb.slice();S.mb[0]=.45;S.mb[1]=.3;S.mb[2]=.2;applyMix()});await p.waitForTimeout(300);await shot(p,'mixer-t2');await ev(p,()=>{S.mb.splice(0,S.mb.length,...__mb);applyMix()});await k(p,'m');await shot(p,'mixer-t3');await k(p,',');await shot(p,'mixer-t4');
  await k(p,'b');await k(p,'Shift+V');await k(p,'b');await shot(p,'mixerb-t1');await k(p,'n');await shot(p,'mixerb-t2');await k(p,'m');await shot(p,'mixerb-t3');await k(p,',');await shot(p,'mixerb-t4');await calm(p);
  await k(p,'v');await k(p,'Shift+Comma');await shot(p,'mixer-morph');await calm(p);

  // sequencers
  await k(p,'z Equal b');await shot(p,'seq-t1');await k(p,'n');await shot(p,'seq-t2');await k(p,'m');await shot(p,'seq-t3');await k(p,',');await shot(p,'seq-t4');
  const hold=ns=>ev(p,ns=>ns.forEach(n=>noteOn(n)),ns),let0=ns=>ev(p,ns=>ns.forEach(n=>noteOff(n)),ns),ch=[60,64,67,72];   // the two that play the notes you hold
  await k(p,'b b');await ev(p,()=>{window.__r=S.sqp[4][0];S.sqp[4][0]=.3});await hold(ch);await p.waitForTimeout(900);await shot(p,'seq-bus');await let0(ch);await ev(p,()=>{S.sqp[4][0]=__r});
  await k(p,'m m');await ev(p,()=>{window.__r=S.sqp[5].slice();S.sqp[5][0]=.3;S.sqp[5][5]=.5});await hold(ch);await p.waitForTimeout(900);await shot(p,'seq-frogs');await let0(ch);await ev(p,()=>{S.sqp[5].splice(0,8,...__r)});await calm(p);

  // FX
  await k(p,'z i');await shot(p,'fx-a');await k(p,'i');await shot(p,'fx-b');await calm(p);
  await k(p,'Shift+I');await shot(p,'fx-menu');await calm(p);
  await k(p,'i');await p.keyboard.down('2');await p.waitForTimeout(500);await shot(p,'fx-live');await p.keyboard.up('2');await calm(p);

  // tempo and feel, help
  await k(p,'Backquote');await shot(p,'tempo');await shiftShot(p,'tempo-shift');await k(p,'n');await shot(p,'tempo-feel');await calm(p);
  await k(p,'z');await k(p,'Minus');await shot(p,'help');await calm(p);
  await k(p,'z');

  await p.close();await b.close();console.log('\n'+done.length+' pictures in guide/img');console.log(execFileSync('python3',[path.join(__dirname,'shrink.py'),OUT]).toString().trim())})().catch(e=>{console.error(e);process.exit(1)});
