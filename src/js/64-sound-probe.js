/* ───────────── sound probe: capture + measure audio (for tuning the sound without ears) ───────────── */
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let len=2;len<=n;len<<=1){const ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const a=i+k,b=a+len/2,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
function spec(x,off,n=4096){const re=new Float32Array(n),im=new Float32Array(n);for(let i=0;i<n;i++)re[i]=(x[off+i]||0)*(.5-.5*Math.cos(2*Math.PI*i/n));fft(re,im);const m=new Float32Array(n/2);for(let i=0;i<n/2;i++)m[i]=Math.hypot(re[i],im[i])/(n/4);return m}
function analyze(x,sr,note){const dB=v=>+(20*Math.log10(Math.max(v,1e-6))).toFixed(1);let pk=0,ss=0,dc=0,clip=0;
  for(let i=0;i<x.length;i++){const v=x[i],a=Math.abs(v);if(a>pk)pk=a;ss+=v*v;dc+=v;if(a>=.999)clip++}
  const B=Math.floor(sr*.005),env=[];for(let i=0;i+B<=x.length;i+=B){let e=0;for(let j=0;j<B;j++)e+=x[i+j]*x[i+j];env.push(Math.sqrt(e/B))}
  const emax=Math.max(...env),on=Math.max(0,env.findIndex(e=>e>emax*.05)),at=env.findIndex(e=>e>=emax*.9);
  const off=Math.max(0,Math.min(x.length-4200,on*B+Math.floor(sr*.1))),m=spec(x,off);
  let num=0,den=0,hf=0,lf=0;const peaks=[];for(let i=1;i<m.length-1;i++){const f=i*sr/4096,p=m[i]*m[i];num+=f*p;den+=p;if(f>5000)hf+=p;if(f<80)lf+=p;if(m[i]>m[i-1]&&m[i]>=m[i+1])peaks.push([Math.round(f),m[i]])}
  peaks.sort((a,b)=>b[1]-a[1]);
  const Wn=2048,lo=Math.floor(sr/2500),hi=Math.floor(sr/30),ac=new Float32Array(hi+2);let r0=0;for(let i=0;i<Wn;i++)r0+=x[off+i]*x[off+i];
  for(let l=lo;l<=hi+1;l++){let a=0;for(let i=0;i<Wn;i++)a+=x[off+i]*(x[off+i+l]||0);ac[l]=a/(r0||1)}
  let mx=0;for(let l=lo+1;l<=hi;l++)if(ac[l]>ac[l-1]&&ac[l]>=ac[l+1]&&ac[l]>mx)mx=ac[l];
  let f0=0,conf=0;for(let l=lo+1;l<=hi;l++)if(ac[l]>ac[l-1]&&ac[l]>=ac[l+1]&&ac[l]>=mx*.88){const y0=ac[l-1],y1=ac[l],y2=ac[l+1],dl=.5*(y0-y2)/(y0-2*y1+y2||1);f0=sr/(l+dl);conf=y1;break}
  let click=0;for(let i=on*B+1;i<on*B+Math.floor(sr*.004)&&i<x.length;i++)click=Math.max(click,Math.abs(x[i]-x[i-1]));
  let tail=0;for(let i=Math.max(0,env.length-10);i<env.length;i++)tail=Math.max(tail,env[i]);
  const exp=note!==undefined?440*2**((note-69)/12):0;
  return{rmsDb:dB(Math.sqrt(ss/x.length)),peakDb:dB(pk),loudestDb:dB(emax),tailDb:dB(tail),dc:+(dc/x.length).toFixed(4),clipped:clip,attackMs:(at-on)*5,click:+click.toFixed(3),
    f0:+f0.toFixed(1),cents:exp&&f0?Math.round(1200*Math.log2(f0/exp)):null,pitchConf:+conf.toFixed(2),centroidHz:Math.round(num/(den||1)),above5kPct:+(100*hf/(den||1)).toFixed(1),below80Pct:+(100*lf/(den||1)).toFixed(1),
    topPartials:peaks.slice(0,6).map(p=>p[0])}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
window.web1={analyze,
  capture(sec,tap='inst'){N.capI.gain.value=tap==='inst'?1:0;N.capO.gain.value=tap==='inst'?0:1;return new Promise(r=>{N.cap.port.onmessage=e=>r(e.data);N.cap.port.postMessage({n:Math.floor(sec*AC.sampleRate)})})},
  async probe({slot=S.slot,note=60,hold=.6,dur=1.3,tap='inst',show=false}={}){press('synth');if(slot>=8){S.shift=true;press('s'+(slot-8));S.shift=false}else press('s'+slot);press('t0');const c=this.capture(dur+.2,tap),t0=AC.currentTime+.1,v=voiceOn(note,t0,1);voiceOff(v,t0+hold);const x=await c;if(show)this.spectro(x,engOf().name+' · note '+note);return{engine:engOf().name,note,...analyze(x,AC.sampleRate,note)}},
  async probeDrum({kit=S.kit,key=0,dur=.9,show=false}={}){press('drum');press('s'+kit);const c=this.capture(dur+.2);drumHit(key,AC.currentTime+.1);const x=await c;
    if(show)this.spectro(x,KITS[kit]+' · '+DN[key%12]);return{kit:KITS[kit],drum:DN[key%12],...analyze(x,AC.sampleRate)}},
  async probeAll(notes=[48,60,72]){const out=[];for(let s=0;s<8;s++)for(const n of notes)out.push(await this.probe({slot:s,note:n}));return out},
  spectro(x,label=''){const c=$('#probe'),k=c.getContext('2d'),sr=AC.sampleRate,Wc=c.width,Hs=160,n=2048,cols=Wc,hop=Math.max(1,Math.floor((x.length-n)/cols));c.style.display='block';
    k.fillStyle='#000';k.fillRect(0,0,Wc,c.height);const img=k.createImageData(cols,Hs),fmin=40,fmax=16000;
    for(let cx=0;cx<cols;cx++){const m=spec(x,cx*hop,n);for(let y=0;y<Hs;y++){const f=fmin*Math.pow(fmax/fmin,1-y/Hs),bin=Math.min(n/2-1,Math.round(f*n/sr)),v=clamp((20*Math.log10(m[bin]+1e-7)+90)/80),o=(y*cols+cx)*4;
      img.data[o]=255*clamp(v*2.2-.6);img.data[o+1]=255*clamp(v*2.2-1.1);img.data[o+2]=255*clamp(v<.5?v*1.6:1.3-v);img.data[o+3]=255}}
    k.putImageData(img,0,0);k.fillStyle='#fff';k.font='10px monospace';k.fillText(label+'   (40 Hz – 16 kHz log, '+(x.length/sr).toFixed(2)+' s)',6,12);
    [100,1000,10000].forEach(f=>{const y=Hs*(1-Math.log(f/fmin)/Math.log(fmax/fmin));k.fillStyle='rgba(255,255,255,.35)';k.fillRect(0,y,Wc,1);k.fillStyle='#fff';k.fillText(f>=1000?f/1000+'k':f+'',Wc-26,y-2)});
    k.strokeStyle='#5f5';k.beginPath();const hh=c.height-Hs-6;for(let i=0;i<Wc;i++){const a=Math.floor(i/Wc*x.length),b=Math.floor((i+1)/Wc*x.length);let p=0;for(let j=a;j<b;j++)p=Math.max(p,Math.abs(x[j]));k.moveTo(i+.5,Hs+3+hh/2-p*hh/2);k.lineTo(i+.5,Hs+3+hh/2+p*hh/2)}k.stroke()},
  hide(){$('#probe').style.display='none'}};
