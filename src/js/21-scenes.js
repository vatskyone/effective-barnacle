/* ───────────── mixer scenes: in mixer mode, Shift + 5–8 store the mix and FX in scene 1–4, Shift + 1–4 bring it back.
   Mute, solo and the FX on/off switches change at once, the knobs glide there over one beat, the FX settings land at the end ───────────── */
const SCK=['lv','pn','mute','solo','srv','sdl','sc','eq','eqf','mb','mb2','ms','ms2','rk','rkOn','rk2','rkOn2','rks','rkp'],SCSW=['mute','solo','rkOn','rkOn2','rks','rkp'],SCFX=['rk','rk2'],SCENE={tm:0,cur:-1,msg:'',at:0};
const cl=o=>JSON.parse(JSON.stringify(o)),lerpInto=(d,a,b,u)=>{for(let i=0;i<d.length;i++){if(Array.isArray(d[i]))lerpInto(d[i],a[i],b[i],u);else if(typeof b[i]==='number'&&typeof a[i]==='number')d[i]=a[i]+(b[i]-a[i])*u}};
function sceneStore(k){S.scn[k]=cl(Object.fromEntries(SCK.map(x=>[x,S[x]])));SCENE.msg='SCENE '+(k+1)+' STORED';SCENE.at=performance.now();status('scene '+(k+1)+' stored: Shift + '+(k+1)+' brings it back')}
function sceneRecall(k){const sc=S.scn[k];if(!sc){SCENE.msg='SCENE '+(k+1)+' IS EMPTY';SCENE.at=performance.now();status('scene '+(k+1)+' is empty: Shift + '+(k+5)+' stores the mix in it');return}
  SCSW.forEach(x=>{if(sc[x]!==undefined)S[x]=cl(sc[x])});const from=cl(Object.fromEntries(SCK.map(x=>[x,S[x]]))),T=60/S.bpm*1000,t0=performance.now();clearInterval(SCENE.tm);
  SCENE.tm=setInterval(()=>{const u=Math.min(1,(performance.now()-t0)/T);SCK.forEach(x=>{if(SCSW.includes(x)||SCFX.includes(x)||sc[x]===undefined)return;lerpInto(S[x],from[x],sc[x],u)});
    if(u>=1){SCFX.forEach(x=>{if(sc[x]!==undefined)S[x]=cl(sc[x])});clearInterval(SCENE.tm);applyRack()}applyMix()},30);applyRack();SCENE.cur=k;SCENE.msg='SCENE '+(k+1);SCENE.at=performance.now()}

