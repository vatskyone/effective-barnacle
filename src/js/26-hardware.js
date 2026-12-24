/* ───────────── the KS-1 device: when the page is served by the helper on the Pi (hardware/pi/web1-helper.py), these work too:
   real battery and charging, setting the system clock and timezone, a USB stick for projects, samples and WAVs, software updates,
   and saving everything before the device turns off ───────────── */
const HW={ok:false,ver:null,power:null,usb:null,upd:null,off:false};
async function hwApi(path,opt){const r=await fetch(path,Object.assign({cache:'no-store'},opt||{}));if(!r.ok)throw new Error(path+' '+r.status);const ct=r.headers.get('content-type')||'';return ct.includes('json')?r.json():r.arrayBuffer()}
const hwPost=(p,b)=>hwApi(p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b||{})}).catch(()=>null);
async function hwInit(){if(!/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return;
  try{const c=new AbortController();setTimeout(()=>c.abort(),1200);const r=await fetch('/api/ping',{cache:'no-store',signal:c.signal});if(!r.ok)return;const j=await r.json();if(!j.ok)return;HW.ok=true;HW.ver=j}catch(_){return}
  hwPower();setInterval(hwPower,15000);hwUsb();
  try{const es=new EventSource('/api/events');es.addEventListener('shutdown',hwShutdown);es.addEventListener('usb',hwUsb)}catch(_){}}
async function hwPower(){try{HW.power=await hwApi('/api/power')}catch(_){HW.power=null}}
async function hwUsb(){try{HW.usb=await hwApi('/api/usb')}catch(_){HW.usb=null}}
const usbOn=()=>!!(HW.ok&&HW.usb&&HW.usb.drive);
// the device is turning off: stop recording, save the settings and the tape, then tell the helper it may power off
async function hwShutdown(){if(HW.off)return;HW.off=true;try{if(S.rec){S.rec=false;tapeSet()}clearInterval(saveTimer);localStorage.setItem(LSK,snapshot());if(tape&&!PJ.busy)await saveTape()}catch(_){}await hwPost('/api/saved',{})}
async function usbWrite(blob,name){const r=await fetch('/api/usb/file?name='+encodeURIComponent(name),{method:'PUT',body:blob});if(!r.ok)throw new Error('usb '+r.status);hwUsb()}
// a list of the stick's files to load a project or a sample (blue picks, a push or the yellow knob loads it)
const UB={kind:'project',sel:0,a:0,ret:null};
function usbOpen(kind){if(!HW.ok){status('the USB stick works on the KS-1 device');return}UB.local=null;UB.kind=kind;UB.sel=0;UB.a=0;UB.ret={o:S.overlay,m:S.mode,i:S.inst};S.overlay='usb';hwUsb()}
const usbFiles=()=>UB.local&&UB.kind!=='project'?UB.local:(HW.usb&&HW.usb.files||[]).filter(f=>UB.kind==='project'?/\.web1$/i.test(f.name):/\.(wav|mp3|aiff?|flac|ogg|m4a)$/i.test(f.name));
/* preview: the file under the cursor plays (up to 4 s, faded out) as you scroll; the last few are kept decoded */
const UBC=new Map();let ubT=0;
const ubBytes=f=>f.file?f.file.arrayBuffer():hwApi('/api/usb/file?name='+encodeURIComponent(f.name));
function ubStop(){if(UB.pv){try{UB.pv.g.gain.setTargetAtTime(0,AC.currentTime,.03);UB.pv.s.stop(AC.currentTime+.2)}catch(_){}UB.pv=null}}
function ubPreview(){clearTimeout(ubT);ubT=setTimeout(async()=>{if(!AC||S.overlay!=='usb'||UB.kind==='project')return;const f=usbFiles()[UB.sel];if(!f)return;const key=f.name+':'+f.size;
  try{let b=UBC.get(key);if(!b){b=await AC.decodeAudioData(await ubBytes(f));UBC.set(key,b);if(UBC.size>12)UBC.delete(UBC.keys().next().value)}
    if(usbFiles()[UB.sel]!==f||S.overlay!=='usb')return;ubStop();const s2=AC.createBufferSource(),g2=gn(.8),t=AC.currentTime,d=Math.min(4,b.duration);s2.buffer=b;s2.connect(g2);g2.connect(N.out);
    if(d<b.duration){g2.gain.setValueAtTime(.8,t+d-.3);g2.gain.linearRampToValueAtTime(0,t+d)}s2.start(t);s2.stop(t+d+.05);UB.pv={s:s2,g:g2,at:t,d,key};UB.dur=b.duration}catch(_){status('could not play '+f.name)}},170)}
async function usbLoad(){const f=usbFiles()[UB.sel];if(!f)return;ubStop();status('loading '+f.name+'…');try{const buf=await ubBytes(f);
    if(UB.kind==='project')await pjLoadFile(new File([buf],f.name));else{S.overlay=UB.ret&&UB.ret.o==='pse'?'pse':null;await decodeToSample(buf,f.name)}}catch(_){status('could not read '+f.name)}}
function usbParams(){return[{n:'FILE',val:()=>{const n=usbFiles().length;return n?(UB.sel+1)+'/'+n:'NONE'},step(k){const o=UB.sel;UB.sel=clamp(UB.sel+k,0,Math.max(0,usbFiles().length-1));if(UB.sel!==o)ubPreview()},turn(d){UB.f=(UB.f||0)+d*15;while(Math.abs(UB.f)>=1){const s2=Math.sign(UB.f);UB.f-=s2;this.step(s2)}}},
  UB.kind==='project'?null:{n:'HEAR',val:()=>UB.pv&&AC&&AC.currentTime<UB.pv.at+UB.pv.d?'PLAYING':'PUSH',push(){ubPreview()},turn(d){if(d>.05)ubPreview()}},{n:'LOAD',val:()=>usbFiles().length?(UB.a<.02?'PUSH':'YES ▸'):'—',push(){usbLoad()},turn(d){UB.a=clamp(UB.a+d*1.6);if(UB.a>=1){UB.a=0;usbLoad()}}},null]}
function drawUsb(t){const fs=usbFiles(),dr=UB.local&&UB.kind!=='project'?{label:'FOLDER',local:1}:HW.usb&&HW.usb.drive;
  if(!dr){txt('NO USB STICK',CX,52,COL.w,10,'center');txt('PLUG ONE IN: FILES GO IN ITS KS-1 FOLDER',CX,66,COL.dim,6,'center');return}
  txt(dr.local?'FOLDER · '+fs.length+' FILES · TURN BLUE TO HEAR EACH ONE':dr.label+' · '+mb(dr.free||0)+' FREE',8,24,COL.dim,6);txt(UB.kind==='project'?'PROJECTS (.web1)':'SAMPLES (WAV · MP3 · AIFF · FLAC)',W-8,24,COL.o,6,'right');
  if(!fs.length){txt('NOTHING TO LOAD HERE YET',CX,56,COL.w,8,'center');txt('PUT FILES IN THE KS-1 FOLDER OF THE STICK',CX,68,COL.dim,6,'center');return}
  const st=clamp(UB.sel-3,0,Math.max(0,fs.length-7));for(let r=0;r<7&&st+r<fs.length;r++){const i=st+r,f=fs[i],y=30+r*10,on=i===UB.sel;if(on){g.fillStyle=COL.b;g.fillRect(8,y-1,W-16,9.5)}
    txt(f.name.slice(0,44),12,y+6.5,on?'#07080a':COL.w,6.5);if(on&&UB.pv&&AC&&AC.currentTime<UB.pv.at+UB.pv.d){const u=(AC.currentTime-UB.pv.at)/UB.pv.d;g.fillStyle='#07080a';g.fillRect(8,y+7.6,(W-16)*u,.9)}txt(mb(f.size),W-12,y+6.5,on?'#07080a':COL.dim,6,'right')}}
// the IANA names of the timezone list, so summer time is right and the device's clock can follow the choice
const TZN=[null,'Pacific/Honolulu','America/Los_Angeles','America/Denver','America/Chicago','America/New_York','America/Sao_Paulo','Europe/London','Europe/Paris','Europe/Athens','Europe/Moscow','Asia/Dubai','Asia/Kolkata','Asia/Bangkok','Asia/Singapore','Asia/Tokyo','Australia/Sydney','Pacific/Auckland'];
function zoneOffset(z){try{const d=new Date(),p=x=>new Date(d.toLocaleString('en-US',{timeZone:x}));return Math.round((p(z)-p('UTC'))/60000)}catch(_){return null}}
let tzTimer=0;function tzApply(){clearTimeout(tzTimer);tzTimer=setTimeout(()=>{const z=TZN[S.sys.tz+1];if(HW.ok&&z)hwPost('/api/timezone',{zone:z}).then(r=>status(r&&r.ok?'device timezone set to '+z:'could not set the timezone'))},700)}
function hwTime(sec){if(!HW.ok)return false;hwPost('/api/time',{epoch:Math.round(Date.now()/1000+sec)}).then(r=>{if(r&&r.ok)status('device clock set')});return true}

