/* save mode (Shift + T1 on a synth): name a preset with the knobs or the keyboard, then turn yellow to save or red to delete */
const SCH=' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-',SVL=10,SAVE={name:[],cur:0,cf:0,pf:0,arm:0,del:0,msg:'',at:0,back:null,kind:'preset',done:null};
const svName=()=>SAVE.name.join('').trim(),svHit=()=>SAVE.kind==='project'?-1:S.up[slE(S.slot)].findIndex(u=>u.n===svName());
function openName(name,done){SAVE.back=S.overlay==='save'?SAVE.back:S.overlay;SAVE.kind='project';SAVE.done=done;SAVE.name=name.toUpperCase().padEnd(SVL).slice(0,SVL).split('').map(c=>SCH.includes(c)?c:' ');SAVE.arm=SAVE.del=0;SAVE.msg='';svCur(Math.min(SVL-1,name.length));S.overlay='save'}
function svCur(c){SAVE.cur=clamp(c,0,SVL-1);SAVE.pf=SAVE.cur+.5;SAVE.cf=Math.max(0,SCH.indexOf(SAVE.name[SAVE.cur]))+.5}
function openSave(){const sl=S.slot,E2=slE(sl),U=S.up[E2],k=S.pre[sl]-1-PRESETS[E2].length,nm=k>=0&&U[k]?U[k].n:'USER '+(U.length+1);
  SAVE.back=S.overlay==='save'?SAVE.back:S.overlay;SAVE.kind='preset';SAVE.name=nm.toUpperCase().padEnd(SVL).slice(0,SVL).split('').map(c=>SCH.includes(c)?c:' ');SAVE.arm=SAVE.del=0;SAVE.msg='';
  svCur(Math.min(SVL-1,nm.length));S.overlay='save'}
function svMsg(m){SAVE.msg=m;SAVE.at=performance.now();msgCard(SAVE.kind==='project'?'NAME PROJECT':'SAVE PRESET',m,'disk')}
function doSave(){if(SAVE.kind==='project'){const n=svName()||'PROJECT';if(SAVE.done)SAVE.done(n);svMsg('RENAMED');setTimeout(()=>{if(S.overlay==='save'&&SAVE.kind==='project'){S.overlay=SAVE.back;leds()}},700);return}
  const sl=S.slot,E2=slE(sl),U=S.up[E2],P=synthP[sl],n=svName()||'USER',j0=U.findIndex(u=>u.n===n);
  if(j0<0&&U.length>=16){svMsg('FULL · DELETE ONE FIRST');return}
  const e={n,eng:[...P.eng],env:[...P.env],ft:P.fxType,fx:JSON.parse(JSON.stringify(P.fx)),lfo:[...P.lfo],lfo2:[...(P.lfo2||LF2D)],mac:[...(P.mac||MACD)]};if(E2===CUS)e.ue=ueSnap(P);const j=j0<0?U.push(e)-1:(U[j0]=e,j0);
  S.pre[sl]=1+PRESETS[E2].length+j;svMsg(j0<0?'SAVED':'OVERWRITTEN')}
function doDel(){const sl=S.slot,E2=slE(sl),U=S.up[E2],j=svHit();if(j<0)return;U.splice(j,1);const k=1+PRESETS[E2].length+j;
  synthP.forEach((P2,s2)=>{if(P2.e!==E2)return;if(S.pre[s2]===k)S.pre[s2]=0;else if(S.pre[s2]>k)S.pre[s2]--});svMsg('DELETED')}
function saveParams(){const yes=(v,f)=>v<.02?'NO':v<1?'YES ▸':'';return[
  {n:'LETTER',val:()=>{const c=SAVE.name[SAVE.cur];return c===' '?'SPACE':c},step(k){SAVE.cf=((Math.floor(SAVE.cf)+k)%SCH.length+SCH.length)%SCH.length+.5;SAVE.name[SAVE.cur]=SCH[Math.floor(SAVE.cf)];SAVE.arm=SAVE.del=0},turn(d){SAVE.cf=((SAVE.cf+d*15)%SCH.length+SCH.length)%SCH.length;SAVE.name[SAVE.cur]=SCH[Math.floor(SAVE.cf)];SAVE.arm=SAVE.del=0}},
  {n:'CURSOR',val:()=>(SAVE.cur+1)+'/'+SVL,step(k){svCur(SAVE.cur+k)},turn(d){SAVE.pf=clamp(SAVE.pf+d*10,0,SVL-.01);const c=Math.floor(SAVE.pf);if(c!==SAVE.cur){SAVE.cur=c;SAVE.cf=Math.max(0,SCH.indexOf(SAVE.name[c]))+.5}}},
  {n:SAVE.kind==='project'?'RENAME':'SAVE',val:()=>yes(SAVE.arm),push(){doSave()},turn(d){SAVE.arm=clamp(SAVE.arm+d*1.6);if(SAVE.arm>=1){SAVE.arm=0;doSave()}}},
  SAVE.kind==='project'?null:{n:'DELETE',val:()=>svHit()<0?'—':armed('pdel')?'PUSH AGAIN':yes(SAVE.del),push(){if(svHit()>=0)twoStep('pdel',doDel)},turn(d){if(svHit()<0)return;SAVE.del=clamp(SAVE.del+d*1.6);if(SAVE.del>=1){SAVE.del=0;doDel()}}}]}
function svKey(e){const c=e.code;if(e.shiftKey&&c==='KeyB')return false;let ch=null;
  if(/^Key[A-Z]$/.test(c))ch=c.slice(3);else if(/^Digit\d$/.test(c))ch=c.slice(5);else if(c==='Space')ch=' ';else if(c==='Minus')ch='-';
  if(ch!==null){SAVE.name[SAVE.cur]=ch;svCur(SAVE.cur+1);SAVE.arm=SAVE.del=0;return true}
  if(c==='Backspace'){if(!(SAVE.cur===SVL-1&&SAVE.name[SAVE.cur]!==' '))svCur(SAVE.cur-1);SAVE.name[SAVE.cur]=' ';svCur(SAVE.cur);return true}
  if(c==='ArrowLeft'||c==='ArrowRight'){svCur(SAVE.cur+(c==='ArrowLeft'?-1:1));return true}
  if(c==='Enter'){doSave();if(SAVE.kind==='project'||SAVE.msg!=='FULL · DELETE ONE FIRST')S.overlay=SAVE.back;leds();return true}
  if(c==='Escape'){S.overlay=SAVE.back;leds();return true}
  return!/^(Shift|Meta|Alt|Control)/.test(c)}

const KITS=['BOX','DEEP','TINY','DIRT','TAPE','CLICK','AIR','ROOM'];
const drumP=[
  mkP([.5,.5,.5,.1],[.8,.8,.7,.7],1,0),  mkP([.3,.75,.3,.2],[.9,.7,.6,.7],1,.1),
  mkP([.8,.25,.7,0],[.8,.8,.7,.7],0,.15),mkP([.45,.5,.6,.8],[.8,.8,.7,.7],2,.3),
  mkP([.4,.6,.25,.4],[.8,.8,.6,.7],0,.2),mkP([.65,.12,.8,.2],[.8,.8,.8,.7],1,.1),
  mkP([.6,.7,.9,0],[.7,.8,.8,.7],1,.4),  mkP([.5,.6,.5,.15],[.8,.8,.7,.7],1,.5)];
drumP.forEach(P=>P.km=[0,1]);  // km = [MODEL, CHOKE]
const cur=()=>S.inst==='synth'?synthP[S.slot]:drumP[S.kit];
const base=()=>48+12*S.oct;
const mod24=x=>((x%24)+24)%24;

