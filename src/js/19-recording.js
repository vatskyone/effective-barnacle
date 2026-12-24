/* ───────────── advanced REC (Shift + REC): source, keep/replace, start, auto stop · Shift: threshold, monitor, punch, count-in ───────────── */
const RSRC={get 0(){return'INSTRUMENT'},get 1(){return S.rm2[3]>.5?'LINE IN':'MIC'},get 2(){return'BOTH'}},RSTART=['KEY','ON SOUND','NEXT BAR'],RSTOP=[0,1,2,4,8],RPUNCH=['OFF','LOOP AREA'];
const RM={wait:0,t0:0,mic:null,lvl:0,pk:0};
const rSrc=()=>idx(S.rm[0],3),rStart=()=>idx(S.rm[2],3),rStop=()=>RSTOP[idx(S.rm[3],5)],rThr=()=>.01+S.rm2[0]*S.rm2[0]*.5;
// the input: the built-in mic or the line-in jack. On the device the helper switches the codec's input; in a browser, LINE IN picks a second input such as an audio interface
async function openInput(){const line=S.rm2[3]>.5;if(HW.ok)await hwPost('/api/input',{source:line?'line':'mic'});let dev;
  if(line&&!HW.ok){try{let ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput');if(ds.length&&!ds[0].label){const tmp=await navigator.mediaDevices.getUserMedia({audio:true});tmp.getTracks().forEach(x=>x.stop());ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput')}
    const real=ds.filter(d=>d.deviceId!=='default'&&d.deviceId!=='communications'),m=real.find(d=>/line|usb|interface|audio in/i.test(d.label))||real[1];dev=m&&m.deviceId}catch(_){}}
  return navigator.mediaDevices.getUserMedia({audio:Object.assign({echoCancellation:false,noiseSuppression:false,autoGainControl:false},dev?{deviceId:{exact:dev}}:{})})}
async function recSource(){if(!AC||!N.instRec)return;const s2=rSrc(),T=(p,v)=>p.setTargetAtTime(v,AC.currentTime,.02),kind=S.rm2[3]>.5?'line':'mic';
  T(N.instRec.gain,s2===1?0:1);
  if(s2>0&&RM.mic&&RM.kind!==kind){try{RM.mic.disconnect();RM.stream.getTracks().forEach(x=>x.stop())}catch(_){}RM.mic=null}
  if(s2>0&&!RM.mic){try{const st=await openInput();RM.stream=st;RM.kind=kind;
      RM.mic=AC.createMediaStreamSource(st);RM.mic.connect(N.micRec);RM.mic.connect(N.micMon);status((kind==='line'?'line in':'microphone')+' on for recording')}catch(_){status('no '+(kind==='line'?'line input':'microphone')+': allow it, and use localhost or HTTPS');S.rm[0]=0;T(N.instRec.gain,1);return}}
  T(N.micRec.gain,s2>0?1:0);T(N.micMon.gain,s2>0?S.rm2[1]*S.rm2[1]:0)}
function recWaitStart(){// ON SOUND / NEXT BAR: the tape rolls, recording starts later
  const m=rStart();if(!S.playing){gridToTape();S.playing=true;S.rev=false;if(AC){S.nextClick=AC.currentTime+.03;S.beatN=0}}
  if(m===1)RM.wait=1;
  else{const sr=AC.sampleRate,bs=barS(),p=S.tpos,nb=Math.ceil(p/bs-1e-6)*bs,dl=(nb-p)/sr/Math.max(.25,tapeSpeed());RM.wait=2;clearTimeout(RM.tm);RM.tm=setTimeout(()=>{if(RM.wait===2){RM.wait=0;S.rec=true;tapeSet();leds()}},dl*1000)}
  tapeSet()}
function recCancelWait(){RM.wait=0;clearTimeout(RM.tm)}
// watcher: input level, ON SOUND trigger, auto stop after N bars
setInterval(()=>{if(!AC||!N.recAn)return;N.recAn.getFloatTimeDomainData(recBuf);let p=0;for(let i=0;i<recBuf.length;i++){const a=Math.abs(recBuf[i]);if(a>p)p=a}RM.lvl=p;RM.pk=Math.max(p,RM.pk*.95);
  if(RM.wait===1&&S.playing&&p>rThr()){RM.wait=0;S.rec=true;tapeSet();leds()}
  if(S.rec&&S.playing&&!S.count){if(!RM.t0)RM.t0=AC.currentTime;const n=rStop();if(n&&(AC.currentTime-RM.t0)*tapeSpeed()>=n*barS()/AC.sampleRate){S.rec=false;RM.t0=0;tapeSet();leds();status('recorded '+n+(n>1?' bars':' bar'))}}else RM.t0=0},30);
const recBuf=new Float32Array(512);
function drawRecm(t){const now=AC.currentTime,keep=S.rm[1],src=rSrc(),st=rStart(),stop=rStop();
  // left: the REC disc, lit while recording, blinking while waiting
  const on=S.rec&&S.playing,bl=RM.wait&&Math.sin(t*10)>0;circ(34,44,19,'#4a4d54');circ(34,44,15,on||bl?COL.red:'#5a2020',true);circ(34,44,5.5,'#07080a',true);
  txt(on?'RECORDING':RM.wait===1?'WAITING FOR SOUND':RM.wait===2?'REC AT NEXT BAR':'READY',34,74,on?COL.red:RM.wait?COL.o:COL.dim,5.5,'center');
  txt('TRACK '+(S.track+1),34,84,TC[S.track],6.5,'center');
  // four panels, one per knob
  const px=[66,132,198,264],pw=62,y0=19,ph=72;px.forEach((x,i)=>{g.strokeStyle='#2a2d34';g.lineWidth=.8;g.strokeRect(x+.5,y0+.5,pw-4,ph)});
  const cx=i=>px[i]+(pw-4)/2;
  // SOURCE: keys and/or a microphone
  {const x=cx(0),c=COL.b,kOn=src!==1,mOn=src>0;g.globalAlpha=kOn?1:.25;for(let k=0;k<5;k++){g.strokeStyle=c;g.lineWidth=.9;g.strokeRect(x-22+k*6+.5,30.5,5,18)}for(const k of[0,1,3])g.fillStyle=c,g.fillRect(x-18+k*6,30,3,10);
    g.globalAlpha=mOn?1:.25;g.strokeStyle=c;g.lineWidth=1.2;if(S.rm2[3]>.5){g.strokeRect(x+11.5,28.5,6,12);ln(x+14.5,40.5,x+14.5,50,c,2);ln(x+12,44,x+17,44,c,1)}else{g.beginPath();g.roundRect(x+10,28,9,15,4.5);g.stroke();g.beginPath();g.arc(x+14.5,38,7.5,.1,Math.PI-.1);g.stroke();ln(x+14.5,45.5,x+14.5,50,c,1.2)}g.globalAlpha=1;
    txt(RSRC[src],x,64,c,6,'center');const L=clamp(RM.pk*1.6),tY=86-rThr()*1.6*24;g.fillStyle='#1c1e22';g.fillRect(x-20,70,40,18);g.fillStyle=c;g.fillRect(x-20,88-L*18,40,L*18);if(st===1)ln(x-22,clamp(88-rThr()*1.6*18,70,88),x+22,clamp(88-rThr()*1.6*18,70,88),COL.w,1)}
  // KEEP: the old take (grey) under the new one (green); 100% = overdub, 0% = replace
  {const x=cx(1),c=COL.g;for(let k=0;k<3;k++){g.fillStyle='#5d6169';g.globalAlpha=Math.max(.08,keep);g.fillRect(x-22,30+k*7,44*(.5+.5*Math.sin(k*2+1.3)),4)}g.globalAlpha=1;
    for(let k=0;k<3;k++){g.fillStyle=c;g.fillRect(x-22,52+k*-7+0,44*(.3+.4*Math.abs(Math.sin(k+t*.5))),3)}
    bigN(Math.round(keep*100)+'%',x,76,c,13,'center');txt(keep>.99?'OVERDUB':keep<.01?'REPLACE':'SOUND ON SOUND',x,88,c,5.5,'center')}
  // START: key, on sound, next bar
  {const x=cx(2),c=COL.w;RSTART.forEach((n,i)=>{const y=32+i*13,sel=i===st;if(sel){g.fillStyle=c;g.fillRect(x-25,y-7,50,10)}txt(n,x,y,sel?'#07080a':'#5d6169',6,'center')});txt('STARTS ON',x,82,COL.dim,5.5,'center')}
  // AUTO STOP: bars
  {const x=cx(3),c=COL.o;for(let k=0;k<8;k++){const on2=stop&&k<stop;g.fillStyle=on2?c:'#1c1e22';g.fillRect(x-24+k*6,34,5,14)}bigN(stop?stop+'':'∞',x,72,c,16,'center');txt(stop?(stop>1?'BARS THEN STOP':'BAR THEN STOP'):'NO AUTO STOP',x,86,c,5.5,'center')}
  txt(S.shift?'THRESHOLD · MONITOR · PUNCH · INPUT':'SHIFT ▸ MORE',W-8,98.5,S.shift?COL.o:'#4a4d54',5,'right');
  if(idx(S.rm2[2],2))txt('PUNCH: LOOP AREA',66,98.5,COL.g,5)}

