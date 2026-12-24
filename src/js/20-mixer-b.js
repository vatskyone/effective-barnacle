/* ───────────── mixer bank B (Shift + MIXER): SENDS · SIDECHAIN · BOUNCE · EXPORT; keys 1–4 mute, 5–8 solo in mixer mode ───────────── */
const SCN=['OFF','TRACK 1','TRACK 2','TRACK 3','TRACK 4','LIVE KICK'],SC={src:0,gr:[0,0,0,0]},BN={f:[1,1,1,0],to:3,lv:.8,arm:0,a:0},
  MIX={rec:false,chunks:[],frames:0,t0:0},EXPN=['TAPE MIX','STEMS','LIVE MIXDOWN'],EXP={w:0,a:0,arm:0};
const trackOn=(i,anyS=S.solo.some(Boolean))=>!S.mute[i]&&(!anyS||!!S.solo[i]),scSrc=()=>idx(S.sc[0],6),scRel=()=>.04+S.sc[2]*S.sc[2]*.9,scThr=()=>10**((-36+S.sc[3]*30)/20);
function bounce(){if(!tape)return;const f=BN.f.map(Boolean),n=f.filter(Boolean).length;if(!n){status('choose the tracks to bounce with keys 1–4');return}if(S.rec&&S.playing){status('stop recording first');return}
  const g=S.lv.map(v=>v*v*1.3*BN.lv*1.25);ovSnap(BN.to);tape.port.postMessage({t:'bounce',f,g,to:BN.to});
  const o=ov[BN.to];for(let b=0;b<BINS;b++){let v=f[BN.to]?o[b]:o[b];for(let k=0;k<4;k++)if(k!==BN.to&&f[k])v=Math.max(v,ov[k][b]);o[b]=v}
  tapeDirty=true;status('bounced '+f.map((x,i)=>x?i+1:0).filter(Boolean).join(' + ')+' onto track '+(BN.to+1)+' · Shift + STOP undoes it')}
function wavBlob(chunks,ch,sr){let n=0;chunks.forEach(c=>n+=c.length);const h=new DataView(new ArrayBuffer(44)),w=(o,s2)=>{for(let i=0;i<s2.length;i++)h.setUint8(o+i,s2.charCodeAt(i))};
  w(0,'RIFF');h.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,ch,true);h.setUint32(24,sr,true);h.setUint32(28,sr*ch*2,true);h.setUint16(32,ch*2,true);h.setUint16(34,16,true);w(36,'data');h.setUint32(40,n*2,true);
  return new Blob([h,...chunks],{type:'audio/wav'})}
function download(blob,name){if(usbOn()){usbWrite(blob,name).then(()=>status('saved '+name+' on the USB stick')).catch(()=>status('could not write '+name+' to the USB stick'));return}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
const fileBase=()=>('KS-1 '+((pjCur()||{name:''}).name)).replace(/[^\w -]+/g,'').trim().replace(/\s+/g,'-');
async function exportStems(){if(!tape)return;const d=await dumpTape();let end=-1;d.dump.forEach(a=>{let e=a.length-1;while(e>end&&a[e]===0)e--;if(e>end)end=e});
  if(end<0){status('the tape is empty — record something first');return}let k=0;
  d.dump.forEach((a,t)=>{let e=a.length-1;while(e>=0&&a[e]===0)e--;if(e<0)return;const o=new Int16Array(end+1);for(let i=0;i<=end;i++)o[i]=Math.tanh(a[i])*32767;
    setTimeout(()=>download(wavBlob([o],1,d.sr),fileBase()+'-track'+(t+1)+'.wav'),k++*400)});status('exporting '+k+' stems, one WAV per track, all the same length')}
function mixStart(){if(!N.mixRec)return;MIX.chunks=[];MIX.frames=0;MIX.t0=performance.now();MIX.rec=true;N.mixRec.port.postMessage({on:true});status('recording the live mixdown: play, then stop it on the EXPORT page')}
function mixStop(){if(!MIX.rec)return;MIX.rec=false;N.mixRec.port.postMessage({on:false})}
function mixDone(){if(!MIX.frames){status('nothing was recorded');return}download(wavBlob(MIX.chunks,2,AC.sampleRate),fileBase()+'-mixdown.wav');status('saved the live mixdown · '+(MIX.frames/AC.sampleRate).toFixed(1)+' s');MIX.chunks=[]}
function mixBParams(){const A=applyMix,sh=S.shift,stp=(o,k,d,f)=>{o[k]+=d*15;while(Math.abs(o[k])>=1){const s2=Math.sign(o[k]);o[k]-=s2;f(s2)}};
  if(S.page===0)return[0,1,2,3].map(i=>sh?mk(S.sdl,i,'DELAY '+(i+1),pct,A):mk(S.srv,i,'REVERB '+(i+1),pct,A));
  if(S.page===1)return[mk(S.sc,0,'SOURCE',v=>SCN[idx(v,6)],A),mk(S.sc,1,'DEPTH',pct,A),mk(S.sc,2,'RELEASE',()=>Math.round(scRel()*1000)+'ms',A),mk(S.sc,3,'THRESHOLD',v=>Math.round(-36+v*30)+' dB',A)];
  if(S.page===2)return[{n:'ONTO',val:()=>'TRACK '+(BN.to+1),turn(d){stp(BN,'a',d,k=>{BN.to=clamp(BN.to+k,0,3);BN.arm=0})}},{n:'LEVEL',val:()=>pct(BN.lv),step(k){BN.lv=clamp(BN.lv+k*.02)},turn(d){BN.lv=clamp(BN.lv+d)}},
    {n:'BOUNCE',val:()=>BN.arm<.02?'NO':'YES ▸',push(){bounce()},turn(d){BN.arm=clamp(BN.arm+d*1.6);if(BN.arm>=1){BN.arm=0;bounce()}}},null];
  return[{n:'EXPORT',val:()=>EXPN[EXP.w],turn(d){if(MIX.rec)return;stp(EXP,'a',d,k=>{EXP.w=clamp(EXP.w+k,0,2);EXP.arm=0})}},null,
    {n:EXP.w===2&&MIX.rec?'STOP':'GO',val:()=>EXP.w===2&&MIX.rec?'TURN ▸':EXP.arm<.02?'NO':'YES ▸',push(){if(EXP.w===0)exportWav();else if(EXP.w===1)exportStems();else MIX.rec?mixStop():mixStart()},turn(d){EXP.arm=clamp(EXP.arm+d*1.6);if(EXP.arm>=1){EXP.arm=0;if(EXP.w===0)exportWav();else if(EXP.w===1)exportStems();else MIX.rec?mixStop():mixStart()}}},null]}
function drawMixerB(t){const pg=S.page,sh=S.shift;for(let i=0;i<4;i++){const pk=peak(N.trAn[i]);mPk[i]=Math.max(pk,mPk[i]*.9)}
  if(pg===0){// two send bars per track: reverb, delay
    for(let i=0;i<4;i++){const x=W/8+i*W/4,c=TC[i],y0=88,h=58;lab('TRK '+(i+1),x,24,trackOn(i)?c:'#3a3d44','center');
      [[S.srv[i],'REV',-12,!sh],[S.sdl[i],'DLY',4,sh]].forEach(([v,nm,dx,act])=>{g.strokeStyle=act?c:'#3a3d44';g.lineWidth=.8;g.beginPath();g.rect(x+dx+.5,y0-h+.5,8,h,2);g.stroke();if(v*h>2){g.fillStyle=c;g.globalAlpha=act?.9:.4;g.beginPath();g.rect(x+dx+2,y0-v*h+1.5,5,v*h-2.5,1.2);g.fill();g.globalAlpha=1}lab(nm,x+dx+4.5,y0+8,act?c:'#4a4d54','center',4.6)});
      const m=clamp(mPk[i]);if(m*h>1){g.fillStyle=c;g.globalAlpha=.5;g.beginPath();g.rect(x-20,y0-m*h,3,m*h,1.5);g.fill();g.globalAlpha=1}}
    return}
  if(pg===1){// sidechain: the source, how each track dips, and the shape of a dip
    const src=scSrc();bigN(SCN[src],10,46,src?COL.b:COL.dim,src===5?13:15);lab(src?src===5?'THE LIVE KICK PUMPS THE TAPE TRACKS':'PUMPS THE OTHER TRACKS':'TURN BLUE TO PICK A SOURCE',10,58,COL.dim);
    const x0=10,x1=150,y0=66,y1=94,dep=S.sc[1]*.95,rel=scRel();ln(x0,y0+.5,x1,y0+.5,'#26282e',.5);ln(x0,y1+.5,x1,y1+.5,'#26282e',.5);
    plot(u=>{const tm=u*1.2;const gr=tm<.01?dep*tm/.01:dep*Math.exp(-(tm-.01)/rel*2.3);return y0+gr*(y1-y0)},x0,x1,COL.g,1.4);g.lineTo(x1,y0);g.lineTo(x0,y0);g.closePath();g.fillStyle='rgba(98,208,99,.08)';g.fill();lab('0',x0,y1+5.5,'#4a4d54','left',4.4);lab('1.2 S',x1,y1+5.5,'#4a4d54','right',4.4);
    for(let i=0;i<4;i++){const x=180+i*36,on=src&&src!==i+1,gr=on?SC.gr[i]:0,h=60;g.strokeStyle=on?TC[i]:'#2a2d34';g.lineWidth=.8;g.beginPath();g.rect(x+.5,24.5,20,h,2.5);g.stroke();
      if(gr*h>1){g.fillStyle=TC[i];g.globalAlpha=.8;g.beginPath();g.rect(x+2,26,17,gr*h-1,1.5);g.fill();g.globalAlpha=1}lab(src===i+1?'KEY':'TRK '+(i+1),x+10,94,src===i+1?COL.b:on?TC[i]:'#3a3d44','center')}return}
  if(pg===2){// bounce: tracks picked with keys 1–4, the arrow onto the target
    for(let i=0;i<4;i++){const x=14+i*44,on=BN.f[i],y=34;if(on){g.fillStyle=TC[i];g.beginPath();g.rect(x,y,34,26,3);g.fill()}else{g.strokeStyle='#3a3d44';g.lineWidth=.8;g.beginPath();g.rect(x+.5,y+.5,33,25,3);g.stroke()}bigN(''+(i+1),x+17,y+20,on?'#07080a':'#5d6169',17,'center')}
    lab('KEYS 1–4 PICK THE TRACKS',14,26,COL.dim);const tx=230,ty=34;ln(196,47,tx-6,47,COL.o,1.4);g.fillStyle=COL.o;g.beginPath();g.moveTo(tx-6,43);g.lineTo(tx,47);g.lineTo(tx-6,51);g.fill();
    g.strokeStyle=COL.o;g.lineWidth=1.4;g.beginPath();g.rect(tx+.5,ty+.5,40,25,3);g.stroke();bigN(''+(BN.to+1),tx+20,ty+20,COL.o,17,'center');lab('TRACK',tx+20,ty+33,COL.o,'center');
    lab('LEVEL '+pct(BN.lv)+'% · SHIFT + STOP UNDOES IT',14,74,'#4a4d54');
    if(BN.arm>.02){g.strokeStyle=COL.y;g.lineWidth=.8;g.beginPath();g.rect(14.5,82.5,W-29,7,2.5);g.stroke();g.fillStyle=COL.w;g.beginPath();g.rect(16,84,Math.max(2,(W-32)*BN.arm),4,1.5);g.fill()}return}
  // export: what to export, and the live mixdown while it records
  ln(112,22,112,92,'#1a1c20',.6);EXPN.forEach((nm,i)=>{const y=22+i*14,on=i===EXP.w;if(on){g.fillStyle=COL.b;g.beginPath();g.rect(10,y-1,96,11,2.5);g.fill()}txt(nm,14,y+7.5,on?'#07080a':COL.b,7)});
  const D=['The whole tape mixed with levels, pans, mutes, sends, sidechain and the master, as one stereo WAV','Each track on its own, dry and all the same length, one WAV per track, to finish the song in another app','Records what you hear from now until you stop it: playing, knob moves and all'];
  const words=D[EXP.w].split(' ');let line='',y=28;words.forEach(wd=>{if((line+wd).length>38){txt(line,118,y,COL.w,6);line='';y+=9}line+=wd+' '});txt(line,118,y,COL.w,6);
  if(MIX.rec){const s2=(performance.now()-MIX.t0)/1000;circ(124,80,4,Math.sin(t*8)>0?COL.red:'#5a2020',true);bigN(Math.floor(s2/60)+':'+String(Math.floor(s2%60)).padStart(2,'0'),134,86,COL.red,14);
    const pk=clamp(peak(N.outAn)*1.4);g.fillStyle='#1c1e22';g.beginPath();g.rect(190,77,W-200,5,2);g.fill();g.fillStyle=COL.red;g.beginPath();g.rect(190,77,Math.max(2,(W-200)*pk),5,2);g.fill()}
  if(EXP.arm>.02){g.strokeStyle=COL.y;g.strokeRect(118.5,88.5,W-128,6);g.fillStyle=COL.w;g.fillRect(120,90,(W-131)*EXP.arm,3)}}

