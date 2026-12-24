// The tests' shared part: opens the app in a headless Chromium with a stand-in for the Raspberry Pi's helper (/api/…),
// makes the demo song in the page's memory, and counts the checks. Nothing leaves this machine and nothing is saved.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const MIME={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
async function openApp({url='index.html?web1&hw',demo=true,storage={},viewport={width:1400,height:900}}={}){
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),p=await b.newPage({viewport});
  await p.route('http://localhost:8779/**',r=>{const u=new URL(r.request().url()),q=u.pathname,J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)});
    if(q.startsWith('/api/')){if(q==='/api/events')return r.fulfill({status:204,body:''});
      if(q==='/api/usb')return J({ok:true,drive:{label:'STICK',free:14.2e9},files:[{name:'MY SONG.web1',size:2400000}]});return J({ok:true,soc:84,volts:3.98,charging:false,plugged:false})}
    const f=path.join(ROOT,decodeURIComponent(q));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});
    r.fulfill({status:200,contentType:MIME[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await p.addInitScript(s=>{try{if(sessionStorage.getItem('t'))return;sessionStorage.setItem('t','1');localStorage.setItem('web1.intro','1');for(const k in s)localStorage.setItem(k,s[k])}catch(_){}},storage);
  // waits by the wall clock and by the sound clock: on a busy machine the sound can fall behind, and a test must not measure too early
  await p.addInitScript(()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms)),on=()=>typeof AC!=='undefined'&&AC&&AC.state==='running';
    window.tWait=async ms=>{const a=on()?AC.currentTime:null,w=performance.now();await sl(ms);while(a!==null&&on()&&AC.currentTime-a<ms/1000-.03&&performance.now()-w<ms+8000)await sl(15)}});
  const T={p,b,fails:0,errs:0};const seen={};p.on('pageerror',e=>{T.errs++;if(!seen[e.message]){seen[e.message]=1;console.log('FAIL page error: '+e.message)}});   // each error once
  await p.goto('http://localhost:8779/'+url);await p.waitForTimeout(1200);
  await p.evaluate(async()=>{await initAudio();S.sys.tips=0});await p.waitForFunction(()=>typeof WK!=='undefined'&&WK===true,null,{timeout:30000});
  if(demo){await p.evaluate(()=>demoMake(false));await p.waitForFunction(()=>!DEMO.busy,null,{timeout:90000});await p.waitForTimeout(800)}
  T.W=ms=>p.evaluate(ms=>tWait(ms),ms).catch(()=>p.waitForTimeout(ms));   // (a page that reloads meanwhile: just wait)
  T.E=(f,a)=>p.evaluate(f,a);
  T.ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)T.fails++};
  T.keys=async c=>{for(const x of c.split(' ')){if(!x)continue;await p.keyboard.press(x);await T.W(200)}};   // computer keys, one after the other
  T.quiet=()=>T.W(1700);                                                                                       // let any card fade
  return T}
// runs one test file: test(T => …); the process ends with 1 when a check or the page failed
function test(opt,fn){(async()=>{const T=await openApp(opt);await fn(T);console.log('page errors',T.errs,'· fails',T.fails);await T.b.close();process.exit(T.errs||T.fails?1:0)})().catch(e=>{console.error(e);process.exit(1)})}
module.exports={test,openApp,ROOT};
