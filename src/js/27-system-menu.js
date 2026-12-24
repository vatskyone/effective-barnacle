/* ───────────── system menu (Shift + 8 in tape mode): battery, time, timezone, storage, display, about ───────────── */
const SYSN=['BATTERY','TIME','TIMEZONE','STORAGE','DISPLAY','MIDI','CPU','SOUND','ABOUT'],
  TZL=[[null,'AUTO (THIS DEVICE)'],[-600,'HONOLULU'],[-480,'LOS ANGELES'],[-420,'DENVER'],[-360,'CHICAGO'],[-300,'NEW YORK'],[-180,'SAO PAULO'],[0,'LONDON'],[60,'PARIS'],[120,'ATHENS'],[180,'MOSCOW'],[240,'DUBAI'],[330,'MUMBAI'],[420,'BANGKOK'],[480,'SINGAPORE'],[540,'TOKYO'],[600,'SYDNEY'],[720,'AUCKLAND']],
  SLEEPS=[0,1,5,10,30],SYS={s:0,i:0,sf:.5/6,iff:0,acc:0,arm:0,msg:'',at:0,bat:null,est:null};
let lastIn=performance.now();const wake=()=>{lastIn=performance.now()};
// performance: frames per second of the screen, the audio load where the browser reports it, and the voice limit (AUTO lowers it when the device struggles)
const PERF={fps:60,n:0,t0:0,load:null,peak:null,under:null,vmax:12,good:0},VLIM=[0,4,6,8,10,12,16];
const vmax=()=>S.sys.vl||PERF.vmax;
function perfTick(){if(S.sys.vl||document.visibilityState!=='visible'||!AC)return;const busy=(PERF.load!=null&&PERF.load>.85)||PERF.fps<24,sounding=voices.filter(v=>!v.off).length;
  if(busy&&sounding>=4){PERF.vmax=Math.max(4,Math.min(PERF.vmax,sounding)-2);PERF.good=0}else if(!busy&&++PERF.good>=5&&PERF.vmax<12){PERF.vmax++;PERF.good=0}}
const tzMin=()=>{const z=TZL[S.sys.tz+1];if(!z||z[0]===null)return-new Date().getTimezoneOffset();const o=zoneOffset(TZN[S.sys.tz+1]);return o==null?z[0]:o},
  tzNm=()=>{const z=TZL[S.sys.tz+1];if(!z||z[0]===null)return'AUTO';const m=z[0],h=Math.trunc(m/60),mm=Math.abs(m%60);return'UTC'+(m<0?'−':'+')+Math.abs(h)+(mm?':'+mm:'')+' '+z[1]},
  devNow=()=>new Date(Date.now()+S.sys.toff*60000+tzMin()*60000),
  clockStr=(sec)=>{const d=devNow();let h=d.getUTCHours();const ap=S.sys.h24?'':h<12?' AM':' PM';if(!S.sys.h24)h=h%12||12;const p=n=>String(n).padStart(2,'0');return(S.sys.h24?p(h):h)+':'+p(d.getUTCMinutes())+(sec?':'+p(d.getUTCSeconds()):'')+ap},
  dateStr=()=>{const d=devNow();return['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getUTCDay()]+' '+d.getUTCDate()+' '+['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getUTCMonth()]+' '+d.getUTCFullYear()};
const mb=v=>v<1e6?Math.round(v/1e3)+' KB':v<1e9?(v/1e6).toFixed(1)+' MB':(v/1e9).toFixed(2)+' GB';
const nSmp=()=>slotSmp.filter(Boolean).length+padSmp.flat().filter(Boolean).length,nUp=()=>S.up.reduce((a,u)=>a+u.length,0);
const TW=()=>HW.ok?'PUSH YELLOW':'TURN YELLOW';   // the confirm hint: on the device the yellow knob is pushed
function sysMsg(m){SYS.msg=m;SYS.at=performance.now();msgCard('MENU · '+(SYSN[SYS.s]||''),m,'gear')}
// items: n name · v() value · adj(steps) changes it · act() runs after the yellow knob is turned all the way to YES · go() runs at once
function sysItems(){const y=S.sys,b=SYS.bat;switch(SYS.s){
  case 0:if(HW.ok){const P=HW.power||{};return[{n:'LEVEL',v:()=>P.ok?Math.round(P.soc)+'%':'NO READING'},{n:'POWER',v:()=>!P.ok?'—':P.charging?'CHARGING':P.plugged?'PLUGGED IN · FULL':'ON BATTERY'},
      {n:'VOLTAGE',v:()=>P.ok&&P.volts?P.volts.toFixed(2)+' V':'—'},{n:'POWER OFF',v:()=>'SAVES FIRST',act:()=>{hwPost('/api/shutdown',{});sysMsg('TURNING OFF…')}}]}
    return[{n:'LEVEL',v:()=>b?Math.round(b.level*100)+'%':'NO BATTERY INFO'},{n:'POWER',v:()=>!b?'—':b.charging?'CHARGING':'ON BATTERY'},
    {n:'TIME LEFT',v:()=>{if(!b)return'—';const t=b.charging?b.chargingTime:b.dischargingTime;if(!isFinite(t)||!t)return b.charging&&b.level>=1?'FULL':'—';return Math.floor(t/3600)+' H '+Math.round(t%3600/60)+' MIN'+(b.charging?' TO FULL':'')}}];
  case 1:return[{n:'HOUR',v:()=>clockStr().split(':')[0],adj:k=>hwTime(3600*k)||(y.toff+=60*k)},{n:'MINUTE',v:()=>clockStr().split(':')[1].slice(0,2),adj:k=>hwTime(60*k)||(y.toff+=k)},
    {n:'FORMAT',v:()=>y.h24?'24 H':'12 H',adj:()=>y.h24=y.h24?0:1},{n:'DATE',v:dateStr,adj:k=>hwTime(86400*k)||(y.toff+=1440*k)},{n:'USE DEVICE TIME',v:()=>y.toff?'RESET':'IN USE',act:()=>{y.toff=0;sysMsg('TIME RESET')}}];
  case 2:return[{n:'ZONE',v:tzNm,adj:k=>{y.tz=clamp(y.tz+k,-1,TZL.length-2);tzApply()}},{n:'LOCAL TIME',v:()=>clockStr(1)}];
  case 3:return[{n:'PROJECTS',v:()=>pjm().list.length+' · OPEN THEM',go:pjPage},...(HW.ok?[{n:'USB STICK',v:()=>usbOn()?HW.usb.drive.label+' · '+mb(HW.usb.drive.free||0)+' FREE':'NONE',go:()=>{hwUsb()}},
      {n:'LOAD SAMPLE FROM USB',v:()=>'OPEN',go:()=>usbOpen('audio')},{n:'BACKUP TO USB',v:()=>usbOn()?'ALL PROJECTS':'NO STICK',act:()=>{if(usbOn())pjSaveFile(pjm().list.slice(),'backup');else sysMsg('NO USB STICK')}},
      {n:'EJECT USB',v:()=>usbOn()?'SAFE TO PULL OUT':'—',go:()=>{if(usbOn())hwPost('/api/usb/eject',{}).then(()=>{hwUsb();sysMsg('USB EJECTED')})}}]:[]),{n:'USED',v:()=>SYS.est?mb(SYS.est.usage||0)+' OF '+mb(SYS.est.quota||0):'—'},{n:'SAMPLES',v:()=>nSmp()+' FILES'},{n:'USER PRESETS',v:()=>nUp()+''},
    {n:'ERASE SAMPLES',v:()=>nSmp()?TW():'EMPTY',act:()=>{if(!nSmp())return;slotSmp.forEach((x,i)=>{if(x){slotSmp[i]=null;idb.del('smp'+i).catch(()=>{})}});padSmp.forEach((r,kt)=>r.forEach((x,p)=>{if(x){r[p]=null;idb.del(padK(kt,p)).catch(()=>{})}}));sysMsg('SAMPLES ERASED');sysEst()}},
    {n:'ERASE PRESETS',v:()=>nUp()?TW():'EMPTY',act:()=>{if(!nUp())return;S.up.forEach(u=>u.length=0);S.pre.forEach((k,sl)=>{if(k>PRESETS[slE(sl)].length)S.pre[sl]=0});sysMsg('PRESETS ERASED')}},
    {n:'ERASE TAPE',v:()=>'OPEN',go:eraseOpen},{n:'ERASE EVERYTHING',v:()=>TW(),act:()=>{sysMsg('ERASING…');setTimeout(wipeAll,400)}}];
  case 4:return[{n:'BRIGHTNESS',v:()=>Math.round(y.bri*100)+'%',adj:k=>y.bri=clamp(Math.round((y.bri+k*.1)*10)/10,.2,1)},
    {n:'SCREEN SLEEP',v:()=>y.sleep?y.sleep+' MIN':'OFF',adj:k=>y.sleep=SLEEPS[clamp(SLEEPS.indexOf(y.sleep)+k,0,SLEEPS.length-1)]},{n:'SYNTH SCREEN',v:()=>y.sv?'PANEL':'PICTURE',adj:()=>y.sv=y.sv?0:1},{n:'TAPE VIEW',v:()=>y.tv?'TRACK FOCUS':'TAPE FOCUS',adj:()=>y.tv=y.tv?0:1},{n:'TIPS',v:()=>y.tips?'ON':'OFF',adj:()=>{y.tips=y.tips?0:1;if(y.tips){TIPN={};try{localStorage.removeItem('web1.tips')}catch(_){}}}}];
  case 5:return[{n:'CONNECT',v:()=>midiOK?MIDI.ins+' IN · '+MIDI.out.length+' OUT':TW(),go:initMidi},{n:'CLOCK OUT',v:()=>S.midi[0]?'ON':'OFF',adj:()=>S.midi[0]=S.midi[0]?0:1},
    {n:'CLOCK IN',v:()=>S.midi[1]?'FOLLOW':'OFF',adj:()=>S.midi[1]=S.midi[1]?0:1},{n:'NOTES OUT',v:()=>['OFF','SEQUENCERS','EVERYTHING'][S.midi[2]],adj:k=>S.midi[2]=clamp(S.midi[2]+k,0,2)},
    {n:'CHANNEL',v:()=>''+(S.midi[3]+1),adj:k=>S.midi[3]=clamp(S.midi[3]+k,0,15)},{n:'DRUMS OUT',v:()=>S.midi[4]?'GM DRUMS':'OFF',adj:()=>S.midi[4]=S.midi[4]?0:1},
    {n:'DRUM CHANNEL',v:()=>''+(S.midi[5]+1),adj:k=>S.midi[5]=clamp(S.midi[5]+k,0,15)},{n:'KNOBS OUT',v:()=>S.midi[6]?'CC 70–73':'OFF',adj:()=>S.midi[6]=S.midi[6]?0:1}];
  case 6:return[{n:'AUDIO LOAD',v:()=>PERF.load!=null?Math.round(PERF.load*100)+'% · PEAK '+Math.round((PERF.peak||0)*100)+'%':'NOT REPORTED'},{n:'SCREEN',v:()=>Math.round(PERF.fps)+' FPS'},
    {n:'VOICES',v:()=>voices.filter(v=>!v.off).length+' OF '+vmax()},{n:'VOICE LIMIT',v:()=>S.sys.vl?S.sys.vl+' VOICES':'AUTO ('+PERF.vmax+')',adj:k=>S.sys.vl=VLIM[clamp(VLIM.indexOf(S.sys.vl)+k,0,VLIM.length-1)]},
    {n:'DROPOUTS',v:()=>PERF.under!=null?(PERF.under*100).toFixed(1)+'%':'NOT REPORTED'}];
  case 7:return[{n:'FX CHARACTER',v:()=>y.fxc?'CLEAN':'VINTAGE',adj:()=>{y.fxc=y.fxc?0:1;applyFx();applyRack()}},{n:'DRUM CHARACTER',v:()=>y.drc?'CLEAN':'VINTAGE',adj:()=>{y.drc=y.drc?0:1;drChar()}}];
  default:return[{n:'DEVICE',v:()=>NAME},{n:'VERSION',v:()=>'0.40 · 2026'+(HW.upd&&HW.upd.current?' · '+HW.upd.current:'')},{n:'DESIGN',v:()=>'SNOW BAYLES'},{n:'ENGINES',v:()=>NENG+' ENGINES · 16 SLOTS · 8 KITS'},{n:'GUIDED TOUR',v:()=>TOUR.on?'RUNNING':'START ▸',go:()=>{S.overlay=null;tourStart()}},{n:'DEMO SONG',v:()=>'NEW PROJECT',act:demoProject},
    ...(HW.ok?[{n:'CHECK FOR UPDATE',v:()=>!HW.upd?TW():HW.upd.ok?(HW.upd.behind?HW.upd.behind+' NEW':'UP TO DATE'):'NO CONNECTION',go:()=>{sysMsg('CHECKING…');hwApi('/api/update').then(u=>{HW.upd=u;sysMsg(u.ok?(u.behind?u.behind+' UPDATES':'UP TO DATE'):'NO CONNECTION')}).catch(()=>sysMsg('NO CONNECTION'))}},
      {n:'INSTALL UPDATE',v:()=>HW.upd&&HW.upd.behind?TW():'—',act:()=>{if(!(HW.upd&&HW.upd.behind))return;sysMsg('UPDATING…');hwPost('/api/update',{}).then(r=>{if(r&&r.ok){sysMsg('UPDATED · RESTARTING');setTimeout(()=>location.reload(),2500)}else sysMsg('UPDATE FAILED')})}}]:[]),{n:'TAPE',v:()=>'4 TRACKS × '+TAPE_SECS+' S'},{n:'MIDI',v:()=>midiOK?'CONNECTED':'NOT CONNECTED'}]}}
function sysEst(){if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(e=>SYS.est=e).catch(()=>{})}
function sysOpen(){S.overlay='sys';SYS.arm=0;SYS.acc=0;sysEst();if(navigator.getBattery&&!SYS.bat)navigator.getBattery().then(b=>SYS.bat=b).catch(()=>{})}
function sysParams(){const it=sysItems(),cur=it[clamp(SYS.i,0,it.length-1)];return[
  {n:'SECTION',val:()=>SYSN[SYS.s],step(k){const s2=clamp(SYS.s+k,0,SYSN.length-1);if(s2!==SYS.s){SYS.s=s2;SYS.sf=(s2+.5)/SYSN.length;SYS.i=0;SYS.iff=0;SYS.arm=0}},turn(d){SYS.sf=clamp(SYS.sf+d);const s2=idx(SYS.sf,SYSN.length);if(s2!==SYS.s){SYS.s=s2;SYS.i=0;SYS.iff=0;SYS.arm=0}}},
  {n:'ITEM',val:()=>(SYS.i+1)+'/'+it.length,step(k){const n2=sysItems().length,i2=clamp(SYS.i+k,0,n2-1);SYS.i=i2;SYS.iff=(i2+.5)/n2;SYS.arm=0;SYS.acc=0},turn(d){SYS.iff=clamp(SYS.iff+d*2,0,.999);const i2=Math.floor(SYS.iff*sysItems().length);if(i2!==SYS.i){SYS.i=i2;SYS.arm=0;SYS.acc=0}}},
  cur.adj?{n:'SET',val:()=>cur.v(),step(k){cur.adj(k)},push(){cur.adj(1)},turn(d){SYS.acc+=d*12;while(Math.abs(SYS.acc)>=1){const k=Math.sign(SYS.acc);SYS.acc-=k;cur.adj(k)}}}
  :cur.act?{n:'CONFIRM',val:()=>armed('sys'+cur.n)?'PUSH AGAIN':SYS.arm<.02?'NO':'YES ▸',push(){if(/ERASE|POWER|INSTALL/.test(cur.n))twoStep('sys'+cur.n,cur.act);else cur.act()},turn(d){SYS.arm=clamp(SYS.arm+d*1.6);if(SYS.arm>=1){SYS.arm=0;cur.act()}}}
  :cur.go?{n:'OPEN',val:()=>HW.ok?'PUSH ▸':'TURN ▸',step(k){if(k>0){cur.go();leds()}},push(){cur.go();leds()},turn(d){SYS.acc+=d;if(SYS.acc>.15){SYS.acc=0;cur.go();leds()}}}:null,null]}
function drawSys(t){const it=sysItems(),sel=clamp(SYS.i,0,it.length-1),cur=it[sel],L=48,y0=20,now=performance.now();
  // left: a picture of the section
  const q=Math.min(1.4,ZH/86);g.save();g.translate(L,ZC);g.scale(q,q);g.translate(-L,-58);LOOK.s=q;
  g.strokeStyle=COL.w;g.lineWidth=1;
  if(SYS.s===0){const hp=HW.ok&&HW.power&&HW.power.ok?HW.power:null,b=hp?{level:hp.soc/100,charging:hp.charging}:SYS.bat,lv=b?b.level:0;g.strokeRect(L-24.5,40.5,46,24);g.fillStyle=COL.w;g.fillRect(L+22,47,3,10);g.fillStyle=lv<.2?COL.red:COL.g;if(b)g.fillRect(L-22,43,41*lv,19);
    bigN(b?Math.round(lv*100)+'%':'—',L,84,COL.w,14,'center');if(b&&b.charging)txt('CHARGING',L,92,COL.o,5.5,'center')}
  else if(SYS.s<3){const r=20,cx=L,cy=50,d=devNow(),hh=d.getUTCHours()%12+d.getUTCMinutes()/60,mm=d.getUTCMinutes()+d.getUTCSeconds()/60;circ(cx,cy,r,COL.w);
    for(let k=0;k<12;k++){const a=k/12*6.283;ln(cx+Math.sin(a)*(r-3),cy-Math.cos(a)*(r-3),cx+Math.sin(a)*(r-1),cy-Math.cos(a)*(r-1),COL.dim,.8)}
    ln(cx,cy,cx+Math.sin(hh/12*6.283)*11,cy-Math.cos(hh/12*6.283)*11,COL.w,1.6);ln(cx,cy,cx+Math.sin(mm/60*6.283)*16,cy-Math.cos(mm/60*6.283)*16,COL.b,1.2);
    const sc=d.getUTCSeconds()/60*6.283;ln(cx,cy,cx+Math.sin(sc)*17,cy-Math.cos(sc)*17,COL.o,.6);txt(clockStr(),cx,84,COL.w,8,'center');txt(SYS.s===2?tzNm().split(' ')[0]:dateStr().slice(0,10),cx,93,COL.dim,5.5,'center')}
  else if(SYS.s===3){const e=SYS.est,u=e&&e.quota?e.usage/e.quota:0;g.strokeRect(L-14.5,26.5,28,40);g.beginPath();g.moveTo(L+3.5,26.5);g.lineTo(L+13.5,36.5);g.stroke();
    for(let k=0;k<4;k++)g.fillRect(L-10+k*6,22,3,4);g.fillStyle=COL.g;g.fillRect(L-12,64-Math.max(1,u*36),24,Math.max(1,u*36));txt(e?mb(e.usage||0):'—',L,82,COL.w,8,'center');txt('SD CARD',L,92,COL.dim,5.5,'center')}
  else if(SYS.s===4){const r=8+S.sys.bri*6;circ(L,48,r,COL.w,true);for(let k=0;k<8;k++){const a=k/8*6.283+t*.3;ln(L+Math.cos(a)*(r+3),48+Math.sin(a)*(r+3),L+Math.cos(a)*(r+7),48+Math.sin(a)*(r+7),COL.o,1.2)}txt(Math.round(S.sys.bri*100)+'%',L,84,COL.w,8,'center')}
  else if(SYS.s===6){const ld=PERF.load!=null?PERF.load:clamp(1-PERF.fps/60),a0=Math.PI*.8,a1=Math.PI*2.2;g.strokeStyle='#2a2d34';g.lineWidth=5;g.beginPath();g.arc(L,54,18,a0,a1);g.stroke();
    g.strokeStyle=ld>.8?COL.red:ld>.6?COL.o:COL.g;g.beginPath();g.arc(L,54,18,a0,a0+(a1-a0)*clamp(ld));g.stroke();txt(PERF.load!=null?Math.round(ld*100)+'%':Math.round(PERF.fps)+' FPS',L,58,COL.w,7,'center');txt(PERF.load!=null?'AUDIO':'SCREEN',L,84,COL.dim,5.5,'center')}
  else if(SYS.s===5){circ(L,48,17,COL.w);for(let k=0;k<5;k++){const a=Math.PI*(1.15+k*.175);circ(L+Math.cos(a)*10,48-Math.sin(a)*-10,1.8,midiOK?COL.g:COL.dim,true)}g.fillStyle=COL.w;g.fillRect(L-3,62,6,3);
    txt(midiOK?(MIDI.ins+' IN · '+MIDI.out.length+' OUT'):'NOT CONNECTED',L,80,midiOK?COL.g:COL.dim,6,'center');txt(S.midi[0]?'CLOCK OUT':S.midi[1]?'FOLLOWS CLOCK':'',L,90,COL.o,5.5,'center')}
  else if(SYS.s===7){const it7=sysItems()[clamp(SYS.i,0,1)],V=it7.v()==='VINTAGE';[-11,11].forEach((dx,k)=>{circ(L+dx,46,9,V?COL.w:COL.dim);for(let j=0;j<3;j++){const a=j*2.094+(V?t*1.4:0);ln(L+dx,46,L+dx+Math.cos(a)*7,46+Math.sin(a)*7,V?COL.o:COL.dim,1)}});
    ln(L-11,55,L+11,55,COL.dim,.8);txt(V?'VINTAGE':'CLEAN',L,74,V?COL.o:COL.w,8,'center');txt(it7.n,L,84,COL.dim,5.5,'center')}
  else{bigN(NAME,L,58,COL.w,11,'center');txt('SYSTEM',L,72,COL.dim,6,'center')}
  LOOK.s=1;g.restore();
  // middle: sections · right: items with their values
  const top=ZT+9,rh=Math.min(17,(ZH-18)/6),fs=Math.min(6,rh*.4);
  const list=(x0,w,rows,sel,c,val)=>{const n=rows.length,st=clamp(sel-2,0,Math.max(0,n-6));for(let r=0;r<6&&st+r<n;r++){const i=st+r,y=top+r*rh,by=y+rh/2-1+fs/2;
      if(i===sel)pf(x0,y,w,rh-2,c);pT(rows[i],x0+5,by,fs,i===sel?LC.bg:c,'left',{ls:.4});if(val){const v=val(i);pT(v,x0+w-5,by,fs*.86,i===sel?LC.bg:COL.w,'right',{ls:.3})}}
    if(n>6){const H6=rh*6-2,hh=H6*6/n;pl(x0+w+4,top,x0+w+4,top+H6,LC.dv2,PW.s);pl(x0+w+4,top+H6*st/n,x0+w+4,top+H6*st/n+hh,c,PW.s)}};
  list(98,62,SYSN,SYS.s,COL.b);list(170,156,it.map(x=>x.n),sel,COL.g,i=>{const v=it[i].v();return v.length>18?v.slice(0,18):v});
  if(cur.act&&SYS.arm>.02){const ay=ZB-30;g.fillStyle='rgba(7,8,10,.9)';g.fillRect(170,ay,156,26);prr(172.5,ay+14.5,150,8,COL.w,PW.s);pf(174.5,ay+16.5,147*SYS.arm,4,COL.w);pT(cur.n+'?',174,ay+10,4.6,COL.red,'left',{ls:.6})}
}
