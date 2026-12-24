const TAPE_SRC=`
class Tape extends AudioWorkletProcessor{
  constructor(o){super();this.len=Math.floor(sampleRate*o.processorOptions.secs);
    this.tr=[0,1,2,3].map(()=>new Float32Array(this.len+2));
    this.pos=0;this.cur=0;this.speed=1;this.playing=false;this.rec=false;this.track=0;this.scrub=0;
    this.loop=false;this.li=0;this.lo=0;this.keep=1;this.punch=false;this.clip=null;this.ub=null;this.uf=null;this.ut=-1;this.umin=1e12;this.umax=-1;this.newTake=false;this.n=0;this.peak=0;this.brake=false;this.st=false;this.sa=0;this.sb=0;
    this.jAt=-1;this.jTo=0;
    this.port.onmessage=e=>{const m=e.data;
      if(m.t==='dump'){this.port.postMessage({dump:this.tr.map(a=>{let e=this.len-1;while(e>=0&&a[e]===0)e--;return a.slice(0,e+1)}),sr:sampleRate});return}
      if(m.t==='undo'){this.undo();return}
      if(m.t==='getclip'){this.port.postMessage({clip:this.clip});return}
      if(m.t==='load'){this.resetU();m.tr.forEach((a,i)=>{if(a)this.tr[i].set(a.subarray(0,Math.min(a.length,this.len)))});return}
      if(m.t==='arm'){this.armAt=m.at;this.armV=m.v;return}
      if(m.t==='stut'){this.st=m.on;this.sa=this.pos;this.sb=this.pos+m.len;return}
      if(m.t==='set'){const wr=this.rec;Object.assign(this,m.v);if(this.rec&&!wr)this.newTake=true}
      else if(m.t==='seek'){this.pos=Math.max(0,Math.min(this.len-1,m.pos));this.jAt=-1}
      else if(m.t==='jump'){this.jAt=m.at;this.jTo=m.to}
      else if(m.t==='lift'){const a=Math.max(0,m.a|0),b=Math.min(this.len,m.b|0);this.beginU(m.track);this.saveR(a,b);this.clip=this.tr[m.track].slice(a,b);this.tr[m.track].fill(0,a,b);}
      else if(m.t==='drop'&&this.clip){const p=(m.at!=null?m.at:this.pos)|0,n=Math.min(this.clip.length,this.len-p);this.beginU(m.track);this.saveR(p,p+n);this.tr[m.track].set(this.clip.subarray(0,n),p);this.pos=Math.min(this.len-1,p+n);}
      else if(m.t==='bounce'){const T=this.tr[m.to],L=this.len;this.beginU(m.to);this.saveR(0,L);const keep=m.f[m.to]?m.g[m.to]:1;
        for(let j=0;j<L;j++){let v=T[j]*keep;for(let k=0;k<4;k++)if(k!==m.to&&m.f[k])v+=this.tr[k][j]*m.g[k];T[j]=v}}
      else if(m.t==='clear'){if(m.nosnap)this.resetU();else{this.beginU(m.track);this.saveR(0,this.len)}this.tr[m.track].fill(0)}
      else if(m.t==='medit'){const a=Math.max(0,m.a|0),b=Math.min(this.len,m.b|0),L=this.len;   // the same edits on several tracks (the ones lit while SHIFT is held)
        if(m.op==='copy'||m.op==='lift'){this.clips=m.tracks.map(t=>this.tr[t].slice(a,b));const c=new Float32Array(Math.max(0,b-a));this.clips.forEach(x=>{for(let j=0;j<x.length;j++)c[j]+=x[j]});this.clip=c;this.clipT=m.tracks.slice()}
        if(m.op!=='copy'){const op=m.op==='lift'?'erase':m.op;this.resetU();const mu=[],nz=(T,s,e)=>{let i0=s;while(i0<e&&!T[i0])i0++;let i1=e;while(i1>i0&&!T[i1-1])i1--;return[i0,i1]};
          m.tracks.forEach(t=>{const T=this.tr[t],sv=(s,e)=>{s=Math.max(0,s);e=Math.min(L,e);if(e>s)mu.push({t,s,d:T.slice(s,e)})};
            if(op==='erase')sv(a,b);else if(op==='crop'){sv(...nz(T,0,a));sv(...nz(T,b,L))}else sv(b,b+(b-a));
            if(op==='crop'){T.fill(0,0,a);T.fill(0,b)}else if(op==='erase')T.fill(0,a,b);else{const c=T.slice(a,b),n=Math.min(c.length,L-b);T.set(c.subarray(0,n),b)}});
          this.mu=mu}}
      else if(m.t==='mdrop'&&this.clips){const p=(m.at!=null?m.at:this.pos)|0;this.resetU();const mu=[];
        this.clipT.forEach((t,k)=>{const c=this.clips[k],n=Math.min(c.length,this.len-p),T=this.tr[t];if(n<=0)return;mu.push({t,s:p,d:T.slice(p,p+n)});T.set(c.subarray(0,n),p)});this.mu=mu;this.pos=Math.min(this.len-1,p+(this.clips[0]?this.clips[0].length:0))}
      else if(m.t==='edit'){const T=this.tr[m.track],a=Math.max(0,m.a|0),b=Math.min(this.len,m.b|0);
        if(m.op!=='copy'){this.beginU(m.track);if(m.op==='crop'){this.saveR(0,a);this.saveR(b,this.len)}else if(m.op==='erase')this.saveR(a,b);else this.saveR(b,b+(b-a))}
        if(m.op==='copy')this.clip=T.slice(a,b);else if(m.op==='crop'){T.fill(0,0,a);T.fill(0,b)}else if(m.op==='erase')T.fill(0,a,b);
        else if(m.op==='double'){const c=T.slice(a,b),n=Math.min(c.length,this.len-b);T.set(c.subarray(0,n),b)}}};}
  // undo keeps the old values of every sample the last edit or take changed (flags in uf, values in ub, range umin..umax)
  resetU(){this.mu=null;if(this.uf&&this.umax>=this.umin)this.uf.fill(0,this.umin,this.umax+1);this.umin=1e12;this.umax=-1;this.ut=-1}
  beginU(t,post){if(!this.ub){this.ub=new Float32Array(this.len+2);this.uf=new Uint8Array(this.len+2)}this.resetU();this.ut=t;if(post)this.port.postMessage({ub:t})}
  saveR(a,b){const T=this.tr[this.ut],f=this.uf,u=this.ub;a=Math.max(0,a|0);b=Math.min(this.len,b|0);for(let j=a;j<b;j++)if(!f[j]){f[j]=1;u[j]=T[j]}if(b>a){if(a<this.umin)this.umin=a;if(b-1>this.umax)this.umax=b-1}}
  undo(){if(this.mu){this.mu.forEach(e=>{const T=this.tr[e.t],c=T.slice(e.s,e.s+e.d.length);T.set(e.d,e.s);e.d=c});this.port.postMessage({undone:-2});return}   // an edit on several tracks: swap back what it changed
    if(this.ut<0||this.umax<this.umin)return;const T=this.tr[this.ut],f=this.uf,u=this.ub;for(let j=this.umin;j<=this.umax;j++)if(f[j]){const v=T[j];T[j]=u[j];u[j]=v}this.port.postMessage({undone:this.ut})}
  process(inputs,outputs){
    const inp=inputs[0],L=inp[0],R=inp[1]||inp[0],n=outputs[0][0].length,tr=this.tr;
    let target=this.scrub?this.scrub:(this.playing&&!this.brake?this.speed:0);const k=this.scrub?.0006:this.brake?.00006:.0003;
    for(let i=0;i<n;i++){
      if(this.armAt&&currentFrame+i>=this.armAt){const wr=this.rec;Object.assign(this,this.armV);if(this.rec&&!wr)this.newTake=true;this.armAt=0;this.cur=target=this.speed}
      this.cur+=(target-this.cur)*k;
      if(target===0&&Math.abs(this.cur)<.002)this.cur=0;
      const p=this.pos,i0=p|0,fr=p-i0,amp=Math.min(1,Math.abs(this.cur)*6)*(this.scrub?.5:1);
      for(let t=0;t<4;t++){const a=tr[t];outputs[t][0][i]=amp?(a[i0]+(a[i0+1]-a[i0])*fr)*amp:0;}
      let np=p+this.cur;
      if(this.rec&&this.playing&&!this.scrub&&L){
        const x=(L[i]+R[i])*.5,ax=x<0?-x:x;if(ax>this.peak)this.peak=ax;
        const j1=np|0;if(j1!==i0){if(this.newTake||this.ut!==this.track){this.beginU(this.track,1);this.newTake=false}const a=tr[this.track],uf=this.uf,ub=this.ub,st=j1>i0?1:-1;for(let j=i0;j!==j1;j+=st)if(j>=0&&j<this.len&&!(this.punch&&(j<this.li||j>=this.lo))){if(!uf[j]){uf[j]=1;ub[j]=a[j];if(j<this.umin)this.umin=j;if(j>this.umax)this.umax=j}a[j]=a[j]*this.keep+x}}
      }
      if(this.jAt>=0&&!this.scrub&&p<this.jAt&&np>=this.jAt){np=this.jTo+(np-this.jAt);this.jAt=-1;this.port.postMessage({jumped:1})}
      if(this.loop&&this.lo>this.li&&!this.scrub){if(np>=this.lo&&p<this.lo)np-=this.lo-this.li;else if(np<this.li&&p>=this.li)np+=this.lo-this.li;}
      if(this.st&&!this.scrub){if(np>=this.sb)np=this.sa;else if(np<this.sa)np=this.sb-1;}
      if(np<0){np=0;this.cur=0;this.playing=false;this.rec=false;this.port.postMessage({end:1});}
      else if(np>this.len-1){np=this.len-1;this.cur=0;this.playing=false;this.rec=false;this.port.postMessage({end:1});}
      this.pos=np;
    }
    if(++this.n>=6){this.n=0;this.port.postMessage({pos:this.pos,spd:this.cur,peak:this.peak,rec:this.rec&&this.playing,ct:currentTime+n/sampleRate});this.peak=0;}
    return true;}
}
registerProcessor('tape',Tape);
// sidechain: input 0 is the track, input 1 the key (a track or the live kick); the track dips as the key gets loud, then recovers over 'rel'
class Duck extends AudioWorkletProcessor{
  static get parameterDescriptors(){return[{name:'depth',defaultValue:0},{name:'rel',defaultValue:.2},{name:'thr',defaultValue:.25},{name:'on',defaultValue:0}]}
  constructor(){super();this.env=0;this.n=0;this.gr=0}
  process(ins,outs,p){const x=ins[0]&&ins[0][0],k=ins[1]&&ins[1][0],y=outs[0][0],n=y.length,on=p.on[0]>0,dep=p.depth[0],th=Math.max(.005,p.thr[0]),
      ra=Math.exp(-1/(sampleRate*.002)),rr=Math.exp(-1/(sampleRate*Math.max(.02,p.rel[0])));let gr=0;
    for(let i=0;i<n;i++){const a=k?Math.abs(k[i]):0;this.env=a>this.env?a+(this.env-a)*ra:a+(this.env-a)*rr;gr=on?dep*Math.min(1,this.env/th):0;y[i]=x?x[i]*(1-gr):0}
    if((this.n+=n)>=2048){this.n=0;this.port.postMessage(gr)}return true}}
registerProcessor('duck',Duck);
// live mixdown: streams the master output to the page in chunks while it records
class MixRec extends AudioWorkletProcessor{
  constructor(){super();this.on=false;this.i=0;this.L=new Float32Array(8192);this.R=new Float32Array(8192);
    this.port.onmessage=e=>{if(e.data.on){this.on=true;this.i=0}else{this.on=false;this.flush();this.port.postMessage({done:1})}}}
  flush(){if(!this.i)return;this.port.postMessage({L:this.L.slice(0,this.i),R:this.R.slice(0,this.i)});this.i=0}
  process(ins){if(this.on&&ins[0]&&ins[0][0]){const a=ins[0][0],b=ins[0][1]||a;for(let j=0;j<a.length;j++){this.L[this.i]=a[j];this.R[this.i]=b[j];if(++this.i>=8192)this.flush()}}return true}}
registerProcessor('mixrec',MixRec);
class Cap extends AudioWorkletProcessor{
  constructor(){super();this.buf=null;this.i=0;this.port.onmessage=e=>{this.buf=new Float32Array(e.data.n);this.i=0;};}
  process(inputs){if(this.buf){const L=inputs[0][0],R=inputs[0][1]||L,b=this.buf;
      for(let j=0;j<128&&this.i<b.length;j++)b[this.i++]=L?(L[j]+R[j])*.5:0;
      if(this.i>=b.length){this.port.postMessage(b,[b.buffer]);this.buf=null;}}
    return true;}
}
registerProcessor('cap',Cap);
// grab: records n frames from frame 'at' (mono), for the sampler's RECORD page
class Grab extends AudioWorkletProcessor{
  constructor(){super();this.b=null;this.i=0;this.at=0;this.port.onmessage=e=>{const m=e.data;if(m.stop){if(this.b){this.port.postMessage({d:this.b.slice(0,this.i)});this.b=null}return}this.b=new Float32Array(m.n);this.i=0;this.at=m.at}}
  process(ins){const x=ins[0];if(this.b){const L=x&&x[0],R=x&&(x[1]||x[0]),n=L?L.length:128;for(let j=0;j<n;j++){if(currentFrame+j<this.at)continue;this.b[this.i++]=L?(L[j]+R[j])*.5:0;if(this.i>=this.b.length){this.port.postMessage({d:this.b});this.b=null;break}}}return true}}
registerProcessor('grab',Grab);
// live: performance effects on the master (hold 1–8 on the FX screen): beat repeat, freeze, tape stop, and resonant sweeps
class Live extends AudioWorkletProcessor{
  constructor(){super();const n=sampleRate*4|0;this.N=n;this.L=new Float32Array(n);this.R=new Float32Array(n);this.w=0;this.m=0;this.em=0;this.mix=0;this.len=1;this.ls=0;this.rp=0;
    this.GL=Math.round(sampleRate*.08);this.FR=Math.round(sampleRate*.2);this.fill=false;this.fs=0;this.gp=[0,0];this.go=[0,0];this.sp=0;this.rate=1;this.dec=0;
    this.lp=0;this.hp=0;this.lx=0;this.hx=0;this.sw=1;this.s=new Float64Array(8);this.k=0;this.c=[0,0,0,0,0,0,0,0];
    this.port.onmessage=e=>{const m=e.data;
      if(m.rep){this.m=1;this.len=m.rep;this.ls=((this.w-m.off)%this.N+this.N)%this.N;this.rp=m.off%m.rep;this.fill=true}
      else if(m.frz){this.m=2;this.fs=(this.w-this.FR+this.N)%this.N;this.gp=[0,this.GL>>1];this.go=[0,Math.floor(Math.random()*(this.FR-this.GL))]}
      else if(m.stop){this.m=3;this.sp=(this.w-1+this.N)%this.N;this.rate=1;this.dec=1/(sampleRate*m.T)}
      else if(m.off)this.m=0;
      if(m.lp!==undefined)this.lp=m.lp;if(m.hp!==undefined)this.hp=m.hp;if(m.T&&!m.stop)this.sw=m.T}}
  coef(fc,k){const g=Math.tan(Math.PI*Math.min(fc,sampleRate*.45)/sampleRate),a1=1/(1+g*(g+k));return[a1,g*a1,g*g*a1,k]}
  svf(x,s,i,c,hi){const v3=x-s[i+1],v1=c[0]*s[i]+c[1]*v3,v2=s[i+1]+c[1]*s[i]+c[2]*v3;s[i]=2*v1-s[i];s[i+1]=2*v2-s[i+1];return hi?x-c[3]*v1-v2:v2}
  process(ins,outs){const x=ins[0],o=outs[0],L=x&&x[0],R=x&&(x[1]||x[0]),oL=o[0],oR=o[1]||o[0],n=oL.length,N=this.N,BL=this.L,BR=this.R,GL=this.GL,s=this.s;
    // sweep positions move every block: towards 1 over the sweep time while held, back to 0 in 0.15 s when let go
    const st=n/(this.sw*sampleRate),bk=n/(.15*sampleRate);this.lx=this.lp?Math.min(1,this.lx+st):Math.max(0,this.lx-bk);this.hx=this.hp?Math.min(1,this.hx+st):Math.max(0,this.hx-bk);
    const lpOn=this.lx>1e-4,hpOn=this.hx>1e-4,cl=lpOn?this.coef(18000*2**(-this.lx*6.2),.55):null,ch=hpOn?this.coef(20*2**(this.hx*7.3),.6):null;if(!lpOn)s.fill(0,0,4);if(!hpOn)s.fill(0,4,8);
    for(let j=0;j<n;j++){const xl=L?L[j]:0,xr=R?R[j]:0;
      if(this.m)this.em=this.m;this.mix+=((this.m?1:0)-this.mix)*.004;if(!this.m&&this.mix<.001){this.mix=0;this.em=0}
      const wr=this.em!==2&&!(this.em===1&&!this.fill);if(wr){BL[this.w]=xl;BR[this.w]=xr}
      let yl=xl,yr=xr;
      if(this.em){let el=0,er=0;
        if(this.em===1){const i=(this.ls+this.rp)%N,e=this.fill?1:Math.min(1,this.rp/96,(this.len-this.rp)/96);el=BL[i]*e;er=BR[i]*e;if(++this.rp>=this.len){this.rp=0;this.fill=false}}
        else if(this.em===2){for(let k=0;k<2;k++){const p=this.gp[k],wv=.5-.5*Math.cos(p/GL*6.2832),i=(this.fs+this.go[k]+p)%N;el+=BL[i]*wv;er+=BR[i]*wv;if(++this.gp[k]>=GL){this.gp[k]=0;this.go[k]=Math.floor(Math.random()*(this.FR-GL))}}}
        else{const i0=Math.floor(this.sp),f=this.sp-i0,a=i0%N,b=(i0+1)%N,gg=Math.min(1,this.rate*3);el=(BL[a]+(BL[b]-BL[a])*f)*gg;er=(BR[a]+(BR[b]-BR[a])*f)*gg;this.sp+=this.rate;if(this.sp>=N)this.sp-=N;this.rate=Math.max(0,this.rate-this.dec)}
        yl=xl*(1-this.mix)+el*this.mix;yr=xr*(1-this.mix)+er*this.mix}
      if(wr)this.w=(this.w+1)%N;
      if(lpOn){yl=this.svf(yl,s,0,cl,0);yr=this.svf(yr,s,2,cl,0)}
      if(hpOn){yl=this.svf(yl,s,4,ch,1);yr=this.svf(yr,s,6,ch,1)}
      oL[j]=yl;oR[j]=yr}
    return true}}
registerProcessor('live',Live);
class Lofi extends AudioWorkletProcessor{
  static get parameterDescriptors(){return[{name:'hold',defaultValue:1,minValue:1,maxValue:64},{name:'bits',defaultValue:16,minValue:2,maxValue:16},{name:'noise',defaultValue:0,minValue:0,maxValue:1}]}
  constructor(){super();this.c=0;this.h=[0,0];this.g=1;this.tg=1;this.dt=0;this.env=0;this.hs=0}
  process(ins,outs,p){const x=ins[0],y=outs[0],n=y[0].length,hold=Math.max(1,Math.round(p.hold[0])),lev=Math.pow(2,p.bits[0]-1),nz=p.noise[0];
    for(let s=0;s<n;s++){
      if(--this.dt<=0){this.dt=sampleRate*(.04+Math.random()*.3);this.tg=Math.random()<nz*.45?.08:1}
      this.g+=(this.tg-this.g)*.003;
      const a=x.length?x[0][s]:0;this.env=Math.max(Math.abs(a),this.env*.9995);
      if(this.c++%hold===0)for(let ch=0;ch<2;ch++){const v=x.length?x[Math.min(ch,x.length-1)][s]:0;this.h[ch]=Math.round(v*lev)/lev}
      this.hs=this.hs*.5+(Math.random()*2-1)*.5;
      const st=(this.hs*.12+(Math.random()<.002?(Math.random()*2-1)*.6:0))*nz*Math.min(1,this.env*3);
      for(let ch=0;ch<y.length;ch++)y[ch][s]=this.h[ch]*this.g+st}
    return true}
}
registerProcessor('lofi',Lofi);
// one note of the worklet engines (BOW, REED, PRISM, BYTE): silent until its start frame; 'off' lifts the bow or stops the breath;
// 'end' frees it, and it frees itself 10 s after 'off' if 'end' never comes. A sample that is not a finite number resets the note.
class NoteP extends AudioWorkletProcessor{
  static get parameterDescriptors(){return[{name:'detune',defaultValue:0,automationRate:'k-rate'}]}
  constructor(o){super();const q=o.processorOptions;this.q=q;this.f=q.f;this.k=q.p;this.t0=q.t0;this.offAt=1e15;this.dead=false;this.age=0;
    this.port.onmessage=e=>{const m=e.data;if(m.off!=null)this.offAt=Math.min(this.offAt,m.off);if(m.end)this.dead=true}}
  process(ins,outs,p){if(this.dead||currentFrame>this.offAt+sampleRate*10)return false;const o=outs[0],n=o[0].length;for(const c of o)c.fill(0);
    if(currentFrame+n<=this.t0)return true;const s0=Math.max(0,this.t0-currentFrame);
    if(!this.run(o,s0,n,this.f*Math.pow(2,p.detune[0]/1200),ins)){this.reset();for(const c of o)c.fill(0)}
    this.age+=(n-s0)/sampleRate;return true}}
const p2=x=>{let n=1;while(n<x)n<<=1;return n};
// BOW: a bowed string. Two delay lines meet at the bow (nut side and bridge side); the bow grips and slips by a friction curve
// that PRESSURE widens, the bridge end loses 5 % each trip, and the bow speed rises at note-on and stops at 'off'. Bowing near
// the bridge needs more pressure and a slower bow, so POSITION adds both; the bow also presses harder for the first moment
// of each note, as players do, so the string starts cleanly instead of slipping twice per period (an octave up)
class Bow extends NoteP{
  constructor(o){super(o);const N=p2(sampleRate/18),k=this.k;this.M=N-1;this.nk=new Float32Array(N);this.br=new Float32Array(N);this.w=0;this.lp=0;this.v=0;
    this.beta=.27-k[1]*.23;this.sl=5-4*Math.min(.98,.3+k[0]*.6+k[1]*.3);this.vmax=.12*(1-.55*k[1]);this.nz=.0015+k[0]*.005;
    this.a=0;this.b0=.95;this.atk=1/(.05*sampleRate);this.rel=1/(.03*sampleRate)}
  reset(){this.nk.fill(0);this.br.fill(0);this.lp=0;this.v=0}
  run(o,s0,n,fr){const y=o[0],M=this.M,nk=this.nk,br=this.br,a=this.a,b0=this.b0,sr=sampleRate,w0=2*Math.PI*Math.min(fr,sr*.45)/sr,
      pd=Math.atan2(a*Math.sin(w0),1-a*Math.cos(w0))/w0,D=Math.max(2.5,sr/fr-pd),Lb=Math.max(2.5,D*this.beta),Ln=Math.max(1,D-Lb),
      ib=Lb|0,fb=Lb-ib,iN=Ln|0,fn=Ln-iN,off=this.offAt-currentFrame,sl=this.sl*(1-.5*Math.exp(-this.age/.08)),vm=this.vmax,nz=this.nz*(1+5*Math.max(0,1-this.age/.12));
    let w=this.w,lp=this.lp,v=this.v,ok=true;
    // the first block starts the string already moving once per period, which steers it into the note rather than its octave
    if(!this.seeded){this.seeded=1;const A=.5*vm,Dl=Ln+Lb;for(let m=0;m<Ln+2;m++)nk[(w-1-m)&M]=A*Math.sin(2*Math.PI*m/Dl);for(let m=0;m<Lb+2;m++)br[(w-1-m)&M]=-A*Math.sin(2*Math.PI*(m+Ln)/Dl)}
    for(let j=s0;j<n;j++){
      v+=j<off?(vm-v)*this.atk:-Math.min(v,vm*this.rel);
      const bo=br[(w-ib)&M]*(1-fb)+br[(w-ib-1)&M]*fb,no=nk[(w-iN)&M]*(1-fn)+nk[(w-iN-1)&M]*fn;
      lp=b0*bo+a*lp;const bref=-lp,nref=-no;let nv=0;
      if(v>1e-6){const dv=v*(1+(Math.random()-.5)*nz)-(bref+nref),x=Math.abs(dv*sl)+.75;let f=1/(x*x*x*x);f=f>1?1:f<.01?.01:f;nv=dv*f}
      nk[w]=bref+nv;br[w]=nref+nv;w=(w+1)&M;y[j]=bo;if(!(bo<8&&bo>-8))ok=false}
    if(Math.abs(lp)<1e-20)lp=0;this.w=w;this.lp=lp;this.v=v;return ok}}
registerProcessor('bow',Bow);
// REED: two small blown pipes, crossfaded by PIPE. The flute: an air jet across an open pipe (all harmonics). The clarinet: a reed on
// a closed pipe (hollow, odd harmonics). BREATH is the pressure, NOISE the breath noise and the chiff at the start, VIBRATO a breath vibrato.
// The very top of BREATH overblows: up an octave while PIPE leans to the flute, a twelfth while it leans to the clarinet, as the real ones do
class Reed extends NoteP{
  constructor(o){super(o);const N=p2(sampleRate/12),k=this.k,sr=sampleRate;this.M=N-1;this.bore=new Float32Array(N);this.jet=new Float32Array(N);this.cl=new Float32Array(N);this.w=0;
    this.flp=0;this.dcx=0;this.dcy=0;this.cz=0;this.env=0;this.vph=0;const ob=k[0]>.9,om=k[1]<.5?2:3;this.mf=this.mc=ob?om:1;
    this.pf=Math.min(1.22,1.04+.18*k[0]+.08*Math.min(1,Math.max(0,(110-this.f)/50)));this.pc=.74+.16*k[0];this.clp=0;this.gF=Math.cos(k[1]*Math.PI/2);this.gC=Math.sin(k[1]*Math.PI/2);this.ng=.03+.3*k[2];this.chf=4*k[2];this.vg=k[3]*.12;
    this.atk=1/(.03*sr);this.rel=1/(.04*sr)}
  reset(){this.bore.fill(0);this.jet.fill(0);this.cl.fill(0);this.flp=this.dcx=this.dcy=this.cz=this.clp=0}
  run(o,s0,n,fr){const y=o[0],M=this.M,sr=sampleRate,bore=this.bore,jet=this.jet,cl=this.cl,fa=Math.exp(-2*Math.PI*Math.min(sr*.45,4*fr*this.mf)/sr),doF=this.gF>.02,doC=this.gC>.02,off=this.offAt-currentFrame;
    // flute: the bore is tuned to 2/3 of the note and the jet adds 0.35 of it, so the loop sounds the note as its second mode;
    // the loss filters follow the pitch (cutoff 4 × the note for the flute, 10 × for the clarinet), which keeps notes from squealing
    // or jumping to another mode anywhere on the keyboard
    const ff=Math.min(fr*this.mf*.66666,sr*.2),wf=2*Math.PI*ff/sr,pdf=Math.atan2(fa*Math.sin(wf),1-fa*Math.cos(wf))/wf,Lb=Math.max(2,sr/ff-pdf),Lj=Math.max(1,Lb*.35),
      ib=Lb|0,fb=Lb-ib,ij=Lj|0,fj=Lj-ij,fcl=Math.min(fr*this.mc,sr*.2),ca=Math.exp(-2*Math.PI*Math.min(sr*.45,10*fcl)/sr),wc=2*Math.PI*fcl/sr,Lc=Math.max(1,.5*sr/fcl-.5-Math.atan2(ca*Math.sin(wc),1-ca*Math.cos(wc))/wc),ic=Lc|0,fc=Lc-ic,
      vd=this.vg*Math.min(1,Math.max(0,(this.age-.25)/.5)),vi=2*Math.PI*5.2/sr,ch=1+this.chf*Math.exp(-this.age/.035);
    let w=this.w,flp=this.flp,dcx=this.dcx,dcy=this.dcy,cz=this.cz,clp=this.clp,env=this.env,vph=this.vph,ok=true;
    for(let j=s0;j<n;j++){
      env+=j<off?(1-env)*this.atk:-Math.min(env,this.rel);vph+=vi;
      const mod=1+this.ng*ch*(Math.random()*2-1)+vd*Math.sin(vph);let out=0;
      if(doF){const bo=bore[(w-ib)&M]*(1-fb)+bore[(w-ib-1)&M]*fb;flp=(1-fa)*bo+fa*flp;const t=-flp-dcx+.9995*dcy;dcx=-flp;dcy=t;  // the open end reflects inverted
        jet[w]=this.pf*env*mod-.5*t;const x=jet[(w-ij)&M]*(1-fj)+jet[(w-ij-1)&M]*fj;let jt=x*(x*x-1);jt=jt>1?1:jt<-1?-1:jt;bore[w]=jt+.5*t;out+=this.gF*.3*bo}
      if(doC){const co=cl[(w-ic)&M]*(1-fc)+cl[(w-ic-1)&M]*fc,fz=(1-ca)*.5*(co+cz)+ca*clp;cz=co;clp=fz;const bc=this.pc*env*mod,pd=-.95*fz-bc;let rt=.7-.3*pd;rt=rt>1?1:rt<-1?-1:rt;cl[w]=bc+pd*rt;out+=this.gC*co}
      w=(w+1)&M;y[j]=out;if(!(out<8&&out>-8))ok=false}
    if(Math.abs(flp)<1e-20)flp=0;if(Math.abs(dcy)<1e-20)dcy=0;this.w=w;this.flp=flp;this.dcx=dcx;this.dcy=dcy;this.cz=cz;this.clp=Math.abs(clp)<1e-20?0:clp;this.env=env;this.vph=vph%6.2832;return ok}}
registerProcessor('reed',Reed);
// PRISM: 32 sine partials. TILT sets how fast they fall off, STRETCH moves them off the harmonic series (bells, metal), ODD/EVEN
// keeps the odd or the even ones, SHIMMER fades each in and out on its own slow cycle and spreads them left and right.
// Loudness stays the same across TILT; partials near the top of the audio band fade out; high partials mellow over a few seconds
class Prism extends NoteP{
  constructor(o){super(o);const k=this.k,st=Math.abs(k[1]-.5)<.04?0:(k[1]-.5)*.44,tilt=2.6-2.3*k[0],oe=k[2],sh=k[3];let ss=0;
    this.r=new Float64Array(32);this.a=new Float64Array(32);this.gl=new Float64Array(32);this.gr=new Float64Array(32);this.ph=new Float64Array(32);
    this.lr=new Float64Array(32);this.lph=new Float64Array(32);this.cur=new Float64Array(32);this.dk=new Float64Array(32);this.sh=sh;
    for(let i=0;i<32;i++){const n=i+1;let w=Math.pow(n,-tilt);if(n>1)w*=n%2?Math.min(1,2*(1-oe)):Math.min(1,2*oe);this.r[i]=Math.pow(n,1+st);this.a[i]=w;ss+=w*w;
      const pan=n===1?0:Math.sin(n*2.39996)*sh*Math.min(1,.3+n/12);this.gl[i]=Math.cos((pan+1)*Math.PI/4);this.gr[i]=Math.sin((pan+1)*Math.PI/4);
      this.ph[i]=Math.random()*4096;this.lr[i]=(.08+Math.random()*.5)*(.4+sh*2.2)*2*Math.PI;this.lph[i]=Math.random()*6.2832;this.dk[i]=i*.02*(1+Math.abs(st)*27)}
    const g=.35/Math.sqrt(ss||1);for(let i=0;i<32;i++)this.a[i]*=g;
    if(!Prism.T){const T=new Float32Array(4097);for(let i=0;i<=4096;i++)T[i]=Math.sin(i/4096*2*Math.PI);Prism.T=T}}
  reset(){this.cur.fill(0)}
  run(o,s0,n,fr){const L=o[0],R=o[1]||o[0],sr=sampleRate,T=Prism.T,bt=(n-s0)/sr,top=.45*sr,m=n-s0;let ok=true;
    for(let i=0;i<32;i++){const fi=fr*this.r[i];this.lph[i]+=this.lr[i]*bt;
      const fade=fi>=top?0:fi>.4*sr?(top-fi)/(.05*sr):1,mod=1-this.sh*.85*(.5+.5*Math.sin(this.lph[i])),tgt=this.a[i]*fade*mod*Math.exp(-this.age*this.dk[i]);
      let amp=this.cur[i];const da=(tgt-amp)/m;this.cur[i]=tgt;if(tgt<1e-6&&amp<1e-6)continue;
      const inc=fi/sr*4096,gl=this.gl[i],gr=this.gr[i];let ph=this.ph[i];
      for(let j=s0;j<n;j++){ph+=inc;if(ph>=4096)ph-=4096;const i0=ph|0,s=T[i0]+(T[i0+1]-T[i0])*(ph-i0);amp+=da;L[j]+=s*amp*gl;if(R!==L)R[j]+=s*amp*gr}
      this.ph[i]=ph}
    for(let j=s0;j<n;j++)if(!(L[j]<8&&L[j]>-8))ok=false;return ok}}
registerProcessor('prism',Prism);
// BYTE: tiny integer formulas, tuned to the note (p: 256 per period) and stepped at the tempo (s), then BITS drops the low bits
const BYTEF=[${BYTEF.map(String).join(',')}];
class Byte extends NoteP{
  constructor(o){super(o);const k=this.k,fi=Math.min(7,Math.floor(k[0]*8));this.F=BYTEF[fi];this.g=.5*[1.08,.57,1.02,.87,1.33,1.16,.87,.87][fi];  // the formulas, levelled to each other
   this.mask=(255<<Math.min(7,Math.floor(k[1]*8)))&255;this.sh=Math.min(7,Math.floor(k[2]*8));
    this.ri=this.q.bpm/60*[1,2,4,8][Math.min(3,Math.floor(k[3]*4))]*256/sampleRate;this.pp=0;this.rr=0;this.hx=0;this.hy=0}
  reset(){this.hx=this.hy=0}
  run(o,s0,n,fr){const y=o[0],pi=fr*256/sampleRate,F=this.F,m=this.mask,k=this.sh;let pp=this.pp,rr=this.rr,hx=this.hx,hy=this.hy;
    for(let j=s0;j<n;j++){const ri=rr|0,v=((F(pp|0,ri>>8,k,ri&255)&255)&m)/127.5-1,h=v-hx+.999*hy;hx=v;hy=h;y[j]=h*this.g;
      pp+=pi;if(pp>=16777216)pp-=16777216;rr+=this.ri;if(rr>=1073741824)rr-=1073741824}
    this.pp=pp;this.rr=rr;this.hx=hx;this.hy=Math.abs(hy)<1e-20?0:hy;return hy<8&&hy>-8}}
registerProcessor('byte',Byte);
const SINT=(()=>{const T=new Float32Array(4097);for(let i=0;i<=4096;i++)T[i]=Math.sin(i/4096*2*Math.PI);return T})(),sinp=ph=>{const x=(ph-Math.floor(ph))*4096,i=x|0;return SINT[i]+(SINT[i+1]-SINT[i])*(x-i)};
// SPIRAL: an endless glissando. Eight octave layers of the note glide together; each fades in at the bottom and out at the top
// (a bell over the octaves), so the sound keeps rising (or falling) and never gets higher. DIRECTION's middle stops it on the note
class Spiral extends NoteP{
  constructor(o){super(o);const k=this.k,d=(k[1]-.5)*2;this.ph=new Float64Array(8);this.am=new Float64Array(8);this.tg=new Float64Array(8);this.phi=0;
    this.dir=Math.abs(d)<.08?0:Math.sign(d)*(Math.abs(d)-.08)/.92;this.spo=16*Math.pow(2,-k[0]*5);this.wp=1+(1-k[2])*5;this.h2=k[3]*.5;this.h3=k[3]*k[3]*.35;
    for(let i=0;i<8;i++)this.ph[i]=Math.random()}
  reset(){this.am.fill(0)}
  run(o,s0,n,fr){const y=o[0],sr=sampleRate,m=n-s0;this.phi+=this.dir*m/sr/this.spo;
    if(this.phi>=1){this.phi-=1;for(let i=7;i>0;i--){this.ph[i]=this.ph[i-1];this.am[i]=this.am[i-1]}this.ph[0]=0;this.am[0]=0}
    if(this.phi<0){this.phi+=1;for(let i=0;i<7;i++){this.ph[i]=this.ph[i+1];this.am[i]=this.am[i+1]}this.ph[7]=0;this.am[7]=0}
    const lo=fr/16,tg=this.tg;let ss=0;for(let i=0;i<8;i++){const x=i+this.phi,f=lo*Math.pow(2,x);tg[i]=f>sr*.42?0:Math.pow(Math.sin(Math.PI*x/8),this.wp);ss+=tg[i]*tg[i]}
    const g=.3/Math.sqrt(ss||1),h2=this.h2,h3=this.h3;
    for(let i=0;i<8;i++){const t=tg[i]*g;let a=this.am[i];const da=(t-a)/m;this.am[i]=t;if(t<1e-5&&a<1e-5)continue;const inc=lo*Math.pow(2,i+this.phi)/sr;let ph=this.ph[i];
      for(let j=s0;j<n;j++){ph+=inc;if(ph>=1)ph-=1;a+=da;y[j]+=a*(sinp(ph)+h2*sinp(2*ph)+h3*sinp(3*ph))}this.ph[i]=ph}
    return y[n-1]<8&&y[n-1]>-8}}
registerProcessor('spiral',Spiral);
// CHAOS: a Rössler attractor run at audio rate, timed so it loops once per period of the note (its loop time is nearly the same
// at every setting, ROSST). CHAOS raises c: one clean loop, then the orbit splits in two (an octave below joins), four, and finally
// never repeats: a rattle, then noise. SHAPE mixes the smooth x with the spiky z; SPREAD sends y to the right for width
const ROSST=[5.7419,5.7544,5.7681,5.7653,5.7654,5.7695,5.7756,5.7871,5.7963,5.8069,5.8172,5.8261,5.8319,5.8381,5.8124,5.8185,5.844,5.8631,5.8482],ROSSA=[4.6,4.9,5.3,6,6.5,6.9,7.3,7.6,8.1,8.5,8.9,9.3,9.7,10.1,10.5,10.9,11.2,11.6,12];
class Chaos extends NoteP{
  constructor(o){super(o);const k=this.k,u=k[0]*18,i0=Math.min(17,u|0),fu=u-i0;this.c=2.4+k[0]*3.6;this.T=ROSST[i0]+(ROSST[i0+1]-ROSST[i0])*fu;this.A=ROSSA[i0]+(ROSSA[i0+1]-ROSSA[i0])*fu;
    this.sh=k[1];this.sp=k[3];this.x=1+Math.random()*.1;this.y=0;this.z=0;this.hx=[0,0];this.hy=[0,0]}
  reset(){this.x=1;this.y=0;this.z=0;this.hx=[0,0];this.hy=[0,0]}
  run(o,s0,n,fr){const L=o[0],R=o[1]||o[0],c=this.c,dt=this.T*fr/sampleRate,ns=Math.max(1,Math.ceil(dt/.04)),h=dt/ns,A=this.A,sh=this.sh,sp=this.sp;let x=this.x,y=this.y,z=this.z;
    const F=(x,y,z,d)=>{d[0]=-y-z;d[1]=x+.2*y;d[2]=.2+z*(x-c)},k1=[0,0,0],k2=[0,0,0],k3=[0,0,0],k4=[0,0,0];
    for(let j=s0;j<n;j++){for(let q=0;q<ns;q++){F(x,y,z,k1);F(x+h/2*k1[0],y+h/2*k1[1],z+h/2*k1[2],k2);F(x+h/2*k2[0],y+h/2*k2[1],z+h/2*k2[2],k3);F(x+h*k3[0],y+h*k3[1],z+h*k3[2],k4);
        x+=h/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]);y+=h/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1]);z+=h/6*(k1[2]+2*k2[2]+2*k3[2]+k4[2])}
      const zs=Math.min(1.5,z/(A*1.2)),l=(1-sh)*x/A+sh*(zs*1.1-.2),r=(1-sp)*l+sp*((1-sh)*y/A+sh*(zs*1.1-.2));
      this.hx[1]=l-this.hx[0]+.999*this.hx[1];this.hx[0]=l;this.hy[1]=r-this.hy[0]+.999*this.hy[1];this.hy[0]=r;L[j]=this.hx[1]*.45;if(R!==L)R[j]=this.hy[1]*.45}
    this.x=x;this.y=y;this.z=z;return Number.isFinite(x)&&Math.abs(x)<100&&Math.abs(z)<200}}
registerProcessor('chaos',Chaos);
// TALK, part 1: one analysis bank per source (the mic or a tape track). It splits the sound into 16 bands from 120 Hz to 7 kHz and
// outputs each band rectified, on 16 channels, for every TALK note to follow
const TALKF=Array.from({length:16},(_,i)=>120*Math.pow(7000/120,i/15)),bpq=(fc,Q)=>{const w=2*Math.PI*fc/sampleRate,al=Math.sin(w)/(2*Q),a0=1+al;return[al/a0,0,-al/a0,-2*Math.cos(w)/a0,(1-al)/a0]};
class TalkAn extends AudioWorkletProcessor{
  constructor(){super();this.c=TALKF.map(f=>bpq(f,5));this.s=TALKF.map(()=>[0,0,0,0]);this.lv=1e-4}
  // a slow level follower evens out the source: a quiet mic and a loud track drive TALK the same (quieter than -50 dB is left alone)
  process(ins,outs){const x=ins[0]&&ins[0][0],o=outs[0],n=o[0].length;if(x){let q=0;for(let j=0;j<n;j++)q+=x[j]*x[j];this.lv+=(q/n-this.lv)*n/(.5*sampleRate)}const nm=.1/Math.max(Math.sqrt(this.lv),.003);
    for(let b=0;b<16;b++){const ch=o[b];if(!ch)continue;const c=this.c[b],s=this.s[b];if(!x){ch.fill(0);continue}
      for(let j=0;j<n;j++){const v=x[j],y=c[0]*v+c[1]*s[0]+c[2]*s[1]-c[3]*s[2]-c[4]*s[3];s[1]=s[0];s[0]=v;s[3]=s[2];s[2]=Math.abs(y)<1e-20?0:y;ch[j]=(y<0?-y:y)*nm}}
    return true}}
registerProcessor('talkan',TalkAn);
// TALK, part 2: one note. Each band's level (followed fast or slow by SMOOTH) shapes the same band of a buzzing carrier at the
// note's pitch: a saw, with NOISE for the hiss of S and T. FORMANT shifts the carrier's bands up or down for a smaller or bigger voice
class Talk extends NoteP{
  constructor(o){super(o);const k=this.k,sr=sampleRate,fs=Math.abs(k[2]-.5)<.04?0:(k[2]-.5)*1.4;this.c=TALKF.map(f=>bpq(Math.min(sr*.45,f*Math.pow(2,fs)),5));this.s=TALKF.map(()=>[0,0,0,0]);
    this.e=new Float64Array(16);this.at=Math.exp(-1/(.002*sr));this.rl=Math.exp(-1/((.012+k[3]*k[3]*.25)*sr));this.nz=k[1]*.8;this.ph=Math.random();this.cnt=0;this.g=6*Math.pow(220/this.f,.33)}  // low notes spread over more bands, so they get more level
  reset(){this.e.fill(0);this.s.forEach(s=>s.fill(0))}
  run(o,s0,n,fr,ins){const y=o[0],x=ins&&ins[0],inc=fr/sampleRate,nz=this.nz,at=this.at,rl=this.rl;let ph=this.ph,ok=true;
    for(let j=s0;j<n;j++){ph+=inc;if(ph>=1)ph-=1;let saw=2*ph-1;if(ph<inc){const t=ph/inc;saw-=t+t-t*t-1}else if(ph>1-inc){const t=(ph-1)/inc;saw-=t*t+t+t+1}
      const cv=saw*(1-nz*.6)+nz*(Math.random()*2-1);let out=0;
      for(let b=0;b<16;b++){const m=x&&x[b]?x[b][j]:0,e=this.e[b],ne=m>e?m+(e-m)*at:m+(e-m)*rl;this.e[b]=ne;const c=this.c[b],s=this.s[b],v=c[0]*cv+c[1]*s[0]+c[2]*s[1]-c[3]*s[2]-c[4]*s[3];s[1]=s[0];s[0]=cv;s[3]=s[2];s[2]=v;out+=v*ne}
      y[j]=out*this.g;if(!(out<8&&out>-8))ok=false}
    this.ph=ph;if((this.cnt+=n)>=2048){this.cnt=0;this.port.postMessage({env:Array.from(this.e)})}return ok}}
registerProcessor('talk',Talk);
// BOWL: a singing bowl, or a gong with GONG. Six modes of the ring at their own ratios, each a pair of close resonances that beat
// slowly (BEAT), the pair panned apart. STRIKE hits it with a soft mallet at note-on; RUB circles the rim with a stick, so the low
// modes swell and sustain while the key is held. A gong's modes are denser and its pitch rises a little as the hit dies away
const BWR=[[1,2.71,5.15,8.17,11.6,15.7],[1,1.52,2.07,2.68,3.36,4.1]],BWA=[[1,.6,.4,.25,.15,.1],[1,.8,.7,.55,.45,.35]];
class Bowl extends NoteP{
  constructor(o){super(o);const k=this.k,G=k[3];this.r=BWR[0].map((r,i)=>r+(BWR[1][i]-r)*G);this.a=BWA[0].map((a,i)=>a+(BWA[1][i]-a)*G);
    this.dt=this.r.map((_,i)=>(14-8*G)/(1+i*(.8+G*.6)));this.bt=(.25+k[2]*k[2]*3);this.st=k[0];this.rub=k[1];this.gl=-.03*G;
    this.s=new Float64Array(24);this.co=new Float64Array(12);this.rr=new Float64Array(12);this.gs=new Float64Array(12);this.gr=new Float64Array(12);this.re=0;this.lp=0;this.lp2=0;this.hit=Math.max(2,Math.round(sampleRate*(.4+1.2*(1-k[0]))/this.f))}  // the mallet touches for 0.4–1.6 periods: harder is shorter
  reset(){this.s.fill(0)}
  run(o,s0,n,fr){const L=o[0],R=o[1]||o[0],sr=sampleRate,off=this.offAt-currentFrame,gl=1+this.gl*Math.exp(-this.age/.8),co=this.co,rr=this.rr,gs=this.gs,gr=this.gr;let ok=true;
    // each resonator: the strike path is scaled by sin(w) so every mode rings at its own level; the rub path also by √(1-r), since noise builds up more in a long-ringing mode
    for(let i=0;i<6;i++)for(let p=0;p<2;p++){const q=i*2+p,f=Math.min(sr*.45,fr*this.r[i]*gl+(p?.5:-.5)*this.bt*(1+i*.4)),r=Math.exp(-6.91/(this.dt[i]*sr)),w=2*Math.PI*f/sr,sw=Math.sin(w);
      co[q]=2*r*Math.cos(w);rr[q]=r*r;gs[q]=sw*this.a[i];gr[q]=sw*Math.sqrt(1-r)*this.a[i]*(i?i<2?.35:.1:1)}
    const s=this.s,rub=this.rub,hk=this.hit,lc=Math.exp(-2*Math.PI*Math.min(4000,fr*2.5)/sr),rs=3,ks=Math.sqrt(this.st)*Math.PI/(2*hk);
    for(let j=s0;j<n;j++){const fj=currentFrame+j-this.t0;this.re+=((j<off?rub:0)-this.re)/(sr*(j<off?1.2:.15));
      const ex=fj>=0&&fj<hk?Math.sin(Math.PI*fj/hk)*ks:0;this.lp=(1-lc)*(Math.random()*2-1)+lc*this.lp;this.lp2=(1-lc)*this.lp+lc*this.lp2;const rx=this.lp2*this.re*rs;
      let l=0,r=0;for(let q=0;q<12;q++){const y=co[q]*s[2*q]-rr[q]*s[2*q+1]+gs[q]*ex+gr[q]*rx;s[2*q+1]=s[2*q];s[2*q]=y;if(q&1)r+=y;else l+=y}
      L[j]=l*.9+r*.25;if(R!==L)R[j]=r*.9+l*.25;if(!(l<50&&l>-50))ok=false}
    return ok}}
registerProcessor('bowl',Bowl);
// TABLE: wavetables. Each set's 8 frames become spectra (harmonics 1–512, all at the same loudness) and, when a note first needs them,
// 2048-sample tables per level: level l keeps harmonics up to 512>>l. A note reads the two levels around the most harmonics its pitch
// allows (under 0.45 × the sample rate, counting WARP's squeeze), between the two frames around its position (POSITION, moved by MOTION)
const TBLK='${TBLK}',TBLF=[${TBLF.map(String).join(',')}],TBN=2048,TBS=[],TBL=[];
function fftc(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let len=2;len<=n;len<<=1){const ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const a=i+k,b=a+len/2,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
function tbSpec(s){if(TBS[s])return TBS[s];const F=TBLF[s],out=[];
  for(let i=0;i<8;i++){const u=i/7,re=new Float64Array(513),im=new Float64Array(513);
    if(TBLK[s]==='h')for(let n=1;n<=512;n++)im[n]=F(u,n);
    else{const r=new Float64Array(TBN),q=new Float64Array(TBN);for(let j=0;j<TBN;j++)r[j]=F(u,j/TBN);fftc(r,q);for(let n=1;n<=512;n++){re[n]=2*r[n]/TBN;im[n]=-2*q[n]/TBN}}
    let e=0;for(let n=1;n<=512;n++)e+=re[n]*re[n]+im[n]*im[n];const g=.32/Math.sqrt(e/2||1);for(let n=1;n<=512;n++){re[n]*=g;im[n]*=g}out.push([re,im])}
  return TBS[s]=out}
function tbLevel(s,l){const key=s*16+l;if(TBL[key])return TBL[key];const sp=tbSpec(s),H=512>>l,fr=[];
  for(let i=0;i<8;i++){const re=sp[i][0],im=sp[i][1],r=new Float64Array(TBN),q=new Float64Array(TBN);
    for(let n=1;n<=H;n++){r[n]=r[TBN-n]=re[n]*TBN/2;q[n]=im[n]*TBN/2;q[TBN-n]=-q[n]}
    fftc(r,q);const T=new Float32Array(TBN+1);for(let j=0;j<TBN;j++)T[j]=r[j]/TBN;T[TBN]=T[0];fr.push(T)}
  return TBL[key]=fr}
class Table extends NoteP{
  constructor(o){super(o);const k=this.k,m=(k[2]-.5)*2,mu=(Math.abs(m)-.04)/.96;this.s=Math.min(7,Math.floor(k[0]*8));this.P=k[1];
    this.mm=Math.abs(m)<.04?0:m<0?-1:1;this.tau=.04*Math.pow(2,(1-mu)*6.5);this.rate=.06*Math.pow(2,mu*5.5);this.lph=Math.random();
    this.d=.5-.45*k[3];this.k1=.5/this.d;this.k2=.5/(1-this.d);this.ph=0;this.pos=-1;this.hx=0;this.hy=0}
  reset(){this.hx=this.hy=0}
  posAt(a){const P=this.P;if(this.mm<0)return P+(1-P)*Math.exp(-a/this.tau);if(this.mm>0){let x=P+.5*Math.sin(6.283185*(this.lph+a*this.rate));if(x<0)x=-x;if(x>1)x=2-x;return x}return P}
  run(o,s0,n,fr){const y=o[0],sr=sampleRate,inc=fr/sr,Hm=.45*sr/(fr*this.k1);if(Hm<1)return true;
    let lf=Math.log2(512/Hm);if(lf<0)lf=0;if(lf>9)lf=9;const l0=Math.floor(lf),wl=lf-l0,A=tbLevel(this.s,l0),B=wl>0?tbLevel(this.s,Math.min(9,l0+1)):A;
    const p1=this.posAt(this.age+(n-s0)/sr)*7,p0=this.pos<0?this.posAt(this.age)*7:this.pos,dp=(p1-p0)/(n-s0),d=this.d,k1=this.k1,k2=this.k2;this.pos=p1;
    let ph=this.ph,p=p0,hx=this.hx,hy=this.hy;
    for(let j=s0;j<n;j++){p+=dp;const i0=p<6?(p|0):6,fu=p-i0,pw=ph<d?ph*k1:.5+(ph-d)*k2,x=pw*TBN,jx=x|0,fx=x-jx;
      let a=A[i0],b=A[i0+1],v=(a[jx]+(a[jx+1]-a[jx])*fx)*(1-fu)+(b[jx]+(b[jx+1]-b[jx])*fx)*fu;
      if(wl>0){a=B[i0];b=B[i0+1];v+=((a[jx]+(a[jx+1]-a[jx])*fx)*(1-fu)+(b[jx]+(b[jx+1]-b[jx])*fx)*fu-v)*wl}
      const h=v-hx+.9985*hy;hx=v;hy=h;y[j]=h;ph+=inc;if(ph>=1)ph-=1}
    this.ph=ph;this.hx=hx;this.hy=Math.abs(hy)<1e-20?0:hy;return hy<8&&hy>-8}}
registerProcessor('table',Table);
// SYNC: hard sync. A master saw at the note restarts a second saw (the slave) every period, so the slave's own pitch (SYNC × the note)
// sounds as a peak that tears through the tone; SWEEP starts it higher at each note and lets it fall, DETUNE adds a second pair a few
// cents apart, to the right. Both saws are band-limited at their own wrap and at each restart (polyBLEP); the output runs one sample
// behind so that both sides of a jump can be smoothed
class Sync extends NoteP{
  constructor(o){super(o);const k=this.k;this.r0=Math.pow(2,k[0]*3);this.sw=k[1]*k[1]*36;this.tau=.06+k[1]*.45;this.dt=k[2]*k[2]*.0116;this.two=this.dt>1e-5;
    this.pm=[.5,Math.random()];this.ps=[.5,.5];this.pv=[0,0];this.hx=[0,0];this.hy=[0,0];this.rr=-1}
  reset(){this.ps=[0,0];this.pv=[0,0];this.hx=[0,0];this.hy=[0,0]}
  run(o,s0,n,fr){const L=o[0],R=o[1]||o[0],sr=sampleRate,r1=this.r0*Math.pow(2,this.sw*Math.exp(-(this.age+(n-s0)/sr)/this.tau)/12),r0=this.rr<0?r1:this.rr,dr=(r1-r0)/(n-s0),np=this.two?2:1;this.rr=r1;let ok=true;
    for(let c=0;c<np;c++){const df=np===1?1:c?1+this.dt/2:1-this.dt/2,im=fr*df/sr;let pm=this.pm[c],ps=this.ps[c],pv=this.pv[c],hx=this.hx[c],hy=this.hy[c],rr=r0;
      for(let j=s0;j<n;j++){rr+=dr;let is=im*rr;if(is>.42)is=.42;pm+=im;ps+=is;let cur=0;
        if(pm>=1){pm-=1;const t=pm/im;let pa=ps-t*is;if(pa>=1){pa-=1;const to=t+pa/is;pv-=to*to;cur+=(1-to)*(1-to)}pv-=pa*t*t;cur+=pa*(1-t)*(1-t);ps=t*is}
        else if(ps>=1){ps-=1;const t=ps/is;pv-=t*t;cur+=(1-t)*(1-t)}
        cur+=2*ps-1;const v=pv;pv=cur;const h=v-hx+.999*hy;hx=v;hy=h;
        if(np===1){L[j]=h*.42;if(R!==L)R[j]=h*.42}else if(c===0){L[j]=h*.36;if(R!==L)R[j]=h*.13}else{L[j]+=h*.13;if(R!==L)R[j]+=h*.36}}
      this.pm[c]=pm;this.ps[c]=ps;this.pv[c]=pv;this.hx[c]=hx;this.hy[c]=Math.abs(hy)<1e-20?0:hy;if(!(hy<8&&hy>-8))ok=false}
    return ok}}
registerProcessor('sync',Sync);
// KINK: phase distortion. A cosine read with its phase bent by KINKQ (the SHAPE, as far as DEPTH), so it sweeps like a filter without
// having one; DECAY lets the bend relax and the sound mellow. RESO blends in a cosine at a higher multiple that dies away over each
// period, a resonant peak that the bend sweeps. Fast parts of the bend last 4 samples or more, against aliasing at the top
const KINKQ=${String(KINKQ)};
class Kink extends NoteP{
  constructor(o){super(o);const k=this.k;this.sh=Math.min(3,Math.floor(k[0]*4));this.dp=k[1];this.tau=k[2]>.97?1e9:.03*Math.pow(2,k[2]*8);this.rs=k[3];this.ph=0;this.hx=0;this.hy=0;this.a=-1}
  reset(){this.hx=this.hy=0}
  run(o,s0,n,fr){const y=o[0],sr=sampleRate,inc=fr/sr,a1=this.dp*Math.exp(-(this.age+(n-s0)/sr)/this.tau),a0=this.a<0?this.dp*Math.exp(-this.age/this.tau):this.a,da=(a1-a0)/(n-s0),
      dm=Math.min(.5,Math.max(.01,4*inc)),Rm=Math.max(1,.3/inc),sh=this.sh,rs=this.rs,TP=6.283185307;this.a=a1;let a=a0,ph=this.ph,hx=this.hx,hy=this.hy;
    for(let j=s0;j<n;j++){a+=da;let v=-Math.cos(TP*KINKQ(sh,a,ph,dm));if(rs>0){const R=Math.min(Rm,1+a*15);v=v*(1-rs)+rs*2.6*(1-ph)*(1-Math.cos(TP*ph*R))*.5}
      const h=v-hx+.9985*hy;hx=v;hy=h;y[j]=h*.5;ph+=inc;if(ph>=1)ph-=1}
    this.ph=ph;this.hx=hx;this.hy=Math.abs(hy)<1e-20?0:hy;return hy<8&&hy>-8}}
registerProcessor('kink',Kink);
// FUZZ: an electric guitar. A plucked string (a delay line one period long with a gentle loss filter, started by a burst of pick noise)
// heard through a pickup (PICKUP: a comb from the warm neck to the thin bridge), then a fuzz: asymmetric soft clipping, FUZZ is its
// gain (cleaner settings get some level back). FEEDBACK lets the amp drive the string while the key is held: the string's own sound a
// whole number of periods later (so every harmonic stays in step), up to 3 × what the string loses, held to a level that
// FEEDBACK sets: a little rings longer, a third sustains; above 55 % the octave takes over after a second, as a guitar's
// feedback blooms. Letting go damps the string
class Fuzz extends NoteP{
  constructor(o){super(o);const N=p2(sampleRate/18),k=this.k;this.M=N-1;this.d=new Float32Array(N);this.w=0;this.lp=0;this.pu=.3-.24*k[0];
    this.G=1+50*k[1]*k[1];this.bs=.3*k[1];this.pg=.32/Math.tanh(this.G*.32)*(1+1.2*(1-k[1])*(1-k[1]));this.fb=k[2];this.t60=Math.min(9,7*Math.pow(110/this.f,.45));
    this.F=new Float32Array(2048);this.fw=0;this.b1=this.b2=this.c1=this.c2=0;this.hx=this.hy=0;this.g=-1}
  reset(){this.d.fill(0);this.F.fill(0);this.lp=this.b1=this.b2=this.c1=this.c2=this.hx=this.hy=this.e=0}
  run(o,s0,n,fr){const y=o[0],M=this.M,d=this.d,F=this.F,sr=sampleRate,a=.25,w0=2*Math.PI*Math.min(fr,sr*.45)/sr,cw=Math.cos(w0),pd=Math.atan2(a*Math.sin(w0),1-a*cw)/w0,
      D=Math.max(2,sr/fr-pd),iD=D|0,fD=D-iD,P=Math.max(1,D*this.pu),iP=P|0,fP=P-iP,pre=.8/(2*Math.sin(Math.PI*P/D)),Hm=(1-a)/Math.sqrt(1-2*a*cw+a*a),
      gOn=Math.pow(10,-3/(this.t60*fr))/Hm,gOff=Math.pow(10,-3/(.09*fr))/Hm,off=this.offAt-currentFrame,
      fq=Math.min(2*fr,sr*.4),bw=2*Math.PI*fq/sr,al=Math.sin(bw)/12,b0=al/(1+al),a1=-2*Math.cos(bw)/(1+al),a2=(1-al)/(1+al),
      Df=Math.min(2047,Math.round(Math.max(1,Math.round(.004*fr))*sr/fr)),fbT=this.fb*3*(1-Math.pow(10,-3/(this.t60*fr)))*Math.min(1,this.age/.3),tgt=.3+.3*this.fb,ke=1/(.03*sr),bl=Math.min(1,Math.max(0,(this.fb-.55)/.45))*(1-Math.exp(-Math.max(0,this.age-.8)/1.2)),G=this.G,bs=this.bs,tb=Math.tanh(bs),pg=this.pg;
    if(!this.seeded){this.seeded=1;const L=Math.ceil(D)+2,e=new Float32Array(L),pk=Math.max(1,Math.round(D*.13));let q=0,mx=0;
      for(let m=0;m<L;m++){q+=((Math.random()*2-1)-q)*.55;e[m]=q}for(let m=L-1;m>=pk;m--)e[m]-=e[m-pk];for(let m=0;m<L;m++)mx=Math.max(mx,Math.abs(e[m]));
      for(let m=0;m<L;m++)d[(this.w-1-m)&M]=e[m]*.8/(mx||1)}
    let g=this.g<0?gOn:this.g,lp=this.lp,w=this.w,e=this.e||0,b1=this.b1,b2=this.b2,c1=this.c1,c2=this.c2,fw=this.fw,hx=this.hx,hy=this.hy;
    for(let j=s0;j<n;j++){const on=j<off;g+=((on?gOn:gOff)-g)*.004;
      lp=(1-a)*(d[(w-iD)&M]*(1-fD)+d[(w-iD-1)&M]*fD)+a*lp;let q=1;if(e>tgt){q=tgt/e;q*=q;q*=q}const s=g*lp+(on?fbT*q*F[(fw-Df)&2047]:0);d[w]=s;e+=((s<0?-s:s)-e)*ke;
      const z=(Math.tanh(G*pre*(s-(d[(w-iP)&M]*(1-fP)+d[(w-iP-1)&M]*fP))+bs)-tb)*pg,bp=b0*(s-c2)-a1*b1-a2*b2;c2=c1;c1=s;b2=b1;b1=bp;F[fw]=s+(bp*3-s)*bl;fw=(fw+1)&2047;
      const h=z-hx+.9985*hy;hx=z;hy=h;y[j]=h;w=(w+1)&M}
    this.g=g;this.e=e;this.lp=Math.abs(lp)<1e-20?0:lp;this.w=w;this.b1=Math.abs(b1)<1e-20?0:b1;this.b2=Math.abs(b2)<1e-20?0:b2;this.c1=c1;this.c2=c2;this.fw=fw;this.hx=hx;this.hy=Math.abs(hy)<1e-20?0:hy;
    return hy<8&&hy>-8&&lp<50&&lp>-50}}
registerProcessor('fuzz',Fuzz);`;
