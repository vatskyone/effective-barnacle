/* ───────────── device UI ───────────── */
const dev=$('#dev'),keyEl=[],actEl={},encEl=[],KR=[],KDEF=[];let volEl;
const kkey=p=>p.n+S.mode+S.slot+(S.overlay||'')+S.rkSel+(S.shift?'^':'')+(S.overlay==='pse'?S.kit+'_'+S.pad+SMPX.to+SMPX.pg:'');
/* hardware knobs: encStep(knob, clicks) and encPush(knob) are called by hw.html for each encoder click and push.
   One click moves a list or a menu exactly one step, and a value to its next shown value (faster turns skip ahead);
   a push confirms the action on that knob (SAVE, BOUNCE, OPEN…) or, on a plain value, resets it. On a computer,
   double-clicking a knob does the same as a push. */
const ENC=[0,1,2,3].map(()=>({t:0,n:0})),PUSH2={k:'',at:0};
const armed=k=>PUSH2.k===k&&performance.now()-PUSH2.at<3000;
function twoStep(k,fn){if(armed(k)){PUSH2.k='';fn()}else{PUSH2.k=k;PUSH2.at=performance.now();status('push again to confirm')}}  // erasing needs two pushes
function encStep(i,k){initAudio();wake();if(S.shift)S.shiftUsed=true;const p=params()[i];k=Math.round(k);if(!p||!k)return;uLab(p.n);setTimeout(()=>midiKnob(i,p),0);
  if(p.step)p.step(k);
  else if(p.arr){const a=p.arr,ix=p.i,fm=p.fm,D=new Set(),E=ENC[i],kd=KDEF[i];for(let q=0;q<=200;q++)D.add(fm(q/200));if(kd&&!kd.has(kkey(p)))kd.set(kkey(p),a[ix]);
    const now=performance.now(),fast=D.size>24&&now-E.t<70?Math.min(6,E.n+1):1;E.t=now;E.n=fast;
    let v=a[ix];const dir=Math.sign(k);for(let s=0;s<Math.abs(k)*fast;s++){const c0=fm(v);let w=v;for(let q=0;q<800;q++){w=clamp(w+dir/800);if(fm(w)!==c0||w<=0||w>=1)break}if(fm(w)===c0)break;v=w}
    if(v!==a[ix]){p.turn(v-a[ix]);motRec(p)}}
  else p.turn(k/15+Math.sign(k)*1e-4);
  leds()}
function encPush(i){initAudio();wake();if(KR[i])KR[i]()}
window.encStep=encStep;window.encPush=encPush;
const svg=d=>`<svg viewBox="0 0 24 24">${d}</svg>`;
const ICON={fx:'FX',synth:svg('<path d="M2 12c3-9 6-9 9 0s6 9 9 0"/>'),drum:svg('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/>'),
  tape:svg('<circle cx="7" cy="12" r="4"/><circle cx="17" cy="12" r="4"/><path d="M7 16h10"/>'),mixer:svg('<path d="M6 4v16M12 4v16M18 4v16M4 9h4M10 15h4M16 7h4"/>'),
  play:svg('<path class="f" d="M8 5l11 7-11 7z"/>'),stop:svg('<rect class="f" x="6.5" y="6.5" width="11" height="11" rx="1"/>'),rec:svg('<circle class="f" cx="12" cy="12" r="7.2"/>'),
  left:svg('<path d="M14 6l-6 6 6 6"/>'),right:svg('<path d="M10 6l6 6-6 6"/>'),loop:svg('<circle cx="18" cy="7" r="2.6"/><circle cx="18" cy="17" r="2.6"/><path d="M15.8 8.4L4 15M15.8 15.6L4 9"/>')+'<span class="el" data-t="JOIN"></span>',
  lift:svg('<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>')+'<span class="el" data-t="1–4"></span>',drop:svg('<path d="M12 3v12M7 10l5 5 5-5M5 20h14"/>')+'<span class="el"><i class="dot"></i></span>',
  seq:svg('<path d="M3 18h4v-4h4v-4h4V6h6"/>'),tempo:svg('<path d="M8 20l3-16h2l3 16zM12 16l4-6"/>'),help:'<span class="num" style="font-size:13px">?</span>',shift:'shift',metro:svg('<circle cx="12" cy="12" r="7"/><path d="M12 8v4l3 2"/>'),
  inp:svg('<circle cx="15" cy="12" r="5"/><path d="M2 12h8M7 9l3 3-3 3"/>'),alb:svg('<rect x="4" y="4" width="16" height="16" rx="1.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>')};
const POS={};if(OS1)[['synth','drum','tape','mixer','t0','t1','t2','t3','s0','s1','s2','s3','s4','s5','s6','s7','fx'],['lift','drop','loop','rec','play','stop','left','right','shift','seq','tempo','help','inp','alb']].forEach((r,j)=>r.forEach((a,i)=>POS[a]=[1+i*2,2+j,2]));
function addKey(col,row,act,html,color){if(OS1){const p=POS[act];col=p[0]+'/span '+p[2];row=p[1]}const b=document.createElement('button');b.className='k';b.style.gridColumn=col;b.style.gridRow=row;b.innerHTML='<span class="ring">'+(html||ICON[act]||act)+'</span><i class="led"></i>';
  if(color)b.style.setProperty('--c',color);b.dataset.a=act;dev.appendChild(b);actEl[act]=b;bindPress(b,()=>press(act),()=>release(act));return b}
function bindPress(el,dn,up){let down=false;el.addEventListener('pointerdown',e=>{e.preventDefault();down=true;try{el.setPointerCapture(e.pointerId)}catch(_){}el.classList.add('on');dn()});
  const u=()=>{if(!down)return;down=false;el.classList.remove('on');up&&up()};el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u)}
let ROT=false;const dragY=e=>ROT?-e.clientX:e.clientY;
function bindTurn(el,turn,reset){let y=null,tap=0,mv=0;el.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();y=dragY(e);mv=0;el.setPointerCapture(e.pointerId);
    if(reset&&e.pointerType!=='mouse'&&e.timeStamp-tap<320){tap=0;reset()}});
  el.addEventListener('pointermove',e=>{if(y===null)return;const n=dragY(e);mv+=Math.abs(y-n);turn((y-n)/(e.shiftKey?900:220));y=n});
  const u=e=>{if(y!==null)tap=mv<6?e.timeStamp:0;y=null};el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u);
  el.addEventListener('wheel',e=>{e.preventDefault();initAudio();turn(-e.deltaY/1500)},{passive:false});
  if(reset)el.addEventListener('dblclick',reset)}
(function build(){
  const sp=document.createElement('div');sp.className='spk';dev.appendChild(sp);
  volEl=document.createElement('div');volEl.className='vol';volEl.innerHTML='<div class="cap"></div>';dev.appendChild(volEl);
  bindTurn(volEl,d=>{S.ms[0]=clamp(S.ms[0]+d);applyMix();volEl.style.setProperty('--a',(S.ms[0]*270-135)+'deg')});
  volEl.style.setProperty('--a',(S.ms[0]*270-135)+'deg');
  const pr=document.createElement('div');pr.className='pair';dev.appendChild(pr);if(OS1){addKey(0,0,'help');addKey(0,0,'tempo');pr.remove()}else{pr.remove();addKey(3,2,'help')}
  const sc=document.createElement('div');sc.className='scr';sc.innerHTML='<canvas id="scr"></canvas><canvas class="glow" id="glow"></canvas>';dev.appendChild(sc);
  ['b','g','w','o'].forEach((c,i)=>{const e=document.createElement('div');e.className='enc';e.style.gridColumn=OS1?(15+i*5)+'/span 5':(9+i*2)+'/'+(11+i*2);e.style.setProperty('--c',`var(--${c})`);
    e.innerHTML='<div class="base"><div class="cap"></div></div>';dev.appendChild(e);encEl.push(e);let ang=0;const defs=KDEF[i]=new Map();
    KR[i]=()=>{const p=params()[i];if(p&&p.push){p.push();return}if(p&&p.arr){let v=kdefault(p);const k=kkey(p);if(typeof v!=='number'&&defs.has(k))v=defs.get(k);if(typeof v==='number'){uLab(p.n);p.turn(v-p.arr[p.i]);toast(p.n+' RESET')}}};
    bindTurn(e,d=>{wake();if(S.shift)S.shiftUsed=true;const p=params()[i];if(p)uLab(p.n);setTimeout(()=>midiKnob(i,p),0);ang+=d*320;e.style.setProperty('--a',ang+'deg');if(!p)return;if(p.arr){const k=kkey(p);if(!defs.has(k))defs.set(k,p.arr[p.i])}p.turn(d);motRec(p)},
      ()=>KR[i]())});
  addKey(OS1?0:4,1,'fx','FX<span class="dots">'+TC.map(c=>`<i style="--c:${c}"></i>`).join('')+'</span>',COL.o);if(!OS1)addKey(4,2,'tempo');addKey(17,1,'inp');addKey(17,2,'alb');addKey(17,3,'seq',null,COL.g).style.color='#62D063';
  ['synth','drum','tape','mixer'].forEach((m,i)=>addKey(i+1,3,m,null,TC[i]).style.color=['#4DA6F2','#62D063','#FF4F3E',''][i]);
  for(let i=0;i<4;i++)addKey(5+i,3,'t'+i,'T'+(i+1),TC[i]);
  // keys 1–8: a small number with its label under it; 1–3 are the tape's loop keys, in green: IN, OUT and a loop icon; 4–6 are red icons (a tape for SAMPLE, a reversed R for RESAMPLE, dots); 7 and 8 are M1 (project) and M2 (menu), in the number's colour
  // 4 SAMPLE: a tape · 5 RESAMPLE: a reversed R · 6: a dot and three small dots (all in red)
  const TAPEI='<svg viewBox="0 0 30 24" class="w"><circle cx="7" cy="14" r="4.5"/><circle cx="20" cy="14" r="4.5"/><path d="M7 18.5h13M24 5.5a6 6 0 0 1 3 4.5"/></svg>',
    RSMPI='<svg viewBox="0 0 24 24"><path d="M16 21V3h-4.5a4.25 4.25 0 0 0 0 8.5H16M12 11.5L7.5 21"/></svg>',
    DOTSI='<svg viewBox="0 0 24 24" class="w"><circle cx="3" cy="12" r="2.4" class="f"/><circle cx="10" cy="12" r="1.1" class="f"/><circle cx="15.5" cy="12" r="1.1" class="f"/><circle cx="21" cy="12" r="1.1" class="f"/></svg>';
  const LOOPI='<svg viewBox="0 0 24 24"><path d="M17 3l3 3-3 3M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20M7 21l-3-3 3-3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4"/></svg>';
  const TRK=['<span class="sub g">in</span>','<span class="sub g">out</span>','<span class="sub g ic">'+LOOPI+'</span>','<span class="sub ic r">'+TAPEI+'</span>','<span class="sub ic r">'+RSMPI+'</span>','<span class="sub ic r">'+DOTSI+'</span>','<span class="sub m">m1</span>','<span class="sub m">m2</span>'];for(let i=0;i<8;i++)addKey(9+i,3,'s'+i,`<span class="num">${i+1}</span>`+(TRK[i]?(TRK[i][0]==='<'?TRK[i]:`<span class="sub">${TRK[i]}</span>`):'<span class="sub" style="visibility:hidden">·</span>'),'#3a3b3d').classList.add('sl');
  [['lift','drop','loop'],['rec','play','stop'],['left','right','shift']].forEach((r,j)=>r.forEach((a,i)=>{const b=addKey(i+1,4+j,a,null,a==='rec'?'#FF4F3E':a==='play'?COL.g:COL.b);if(j===0)b.style.color='#FF4F3E'}));
  const row=document.createElement('div');row.className='bkrow';if(!OS1)dev.appendChild(row);
  const WS=[0,2,4,5,7,9,11];
  if(OS1){const kb=document.createElement('div'),br=document.createElement('div'),wr=document.createElement('div');kb.className='okb';br.className='obk';wr.className='owk';kb.append(br,wr);dev.appendChild(kb);
    for(let w=0;w<14;w++){const ki=12*Math.floor(w/7)+WS[w%7],b=document.createElement('button');b.className='k wk';wr.appendChild(b);keyEl[ki]=b;bindPress(b,()=>keyDown(ki),()=>keyUp(ki));
      if([0,1,3,4,5].includes(w%7)){const k=document.createElement('div');k.className='bk';k.style.left=`calc((100% + 6px)/14*${w+1} - 27px)`;br.appendChild(k);keyEl[ki+1]=k;bindPress(k,()=>keyDown(ki+1),()=>keyUp(ki+1))}}}
  else for(let w=0;w<14;w++){const ki=12*Math.floor(w/7)+WS[w%7],b=document.createElement('button');b.className='k wk';b.style.gridColumn=4+w;dev.appendChild(b);keyEl[ki]=b;bindPress(b,()=>keyDown(ki),()=>keyUp(ki));
    if([0,1,3,4,5].includes(w%7)){const k=document.createElement('div');k.className='bk';const c=(w+1)*67-1,o=w%7,l=o===0||o===3?w*67:c-32.5,r=o===1||o===5?(w+1)*67+65:c+32.5;k.style.left=l+'px';k.style.width=(r-l)+'px';k.style.setProperty('--cx',(c-l)+'px');row.appendChild(k);keyEl[ki+1]=k;bindPress(k,()=>keyDown(ki+1),()=>keyUp(ki+1))}}
  const tg=document.createElement('div');tg.className='tag';tg.textContent=OS1?NAME:'KS-1';dev.appendChild(tg);
  const rl=document.createElement('div');rl.className='rail';rl.innerHTML='<div class="mic"><i></i><i></i><i></i><i></i></div>'+[0,1,2,3,4].map(i=>`<i class="vu${i===0?' r':''}"></i>`).join('');dev.appendChild(rl);
})();
function fit(){const DW=OS1?906:1215,DH=dev.offsetHeight||452,cs=getComputedStyle(document.body),pad=(a,b)=>(parseFloat(cs[a])||0)+(parseFloat(cs[b])||0),w=$('#wrap');
  let aw=innerWidth-(OS1?pad('paddingLeft','paddingRight')+6:24),ah=innerHeight-(OS1?pad('paddingTop','paddingBottom')+6:110);
  ROT=OS1&&innerHeight>innerWidth;/* OS-1 is a landscape device: on an upright phone it is drawn turned, so it still fills the screen */
  if(ROT){const s=Math.min(ah/DW,aw/DH,1.5);dev.style.transform=`translate(${DH*s}px,0) rotate(90deg) scale(${s})`;w.style.width=DH*s+'px';w.style.height=DW*s+'px';return}
  const ch=document.documentElement.classList.contains('th-walnut')?34:0;/* the walnut theme's wood cheeks stick out 34 px each side */
  const s=Math.min(aw/(DW+2*ch),ah/(DH+(ch?16:0)),1.5);dev.style.transform=`translate(${ch*s}px,${(ch?8:0)*s}px) scale(${s})`;w.style.width=(DW+2*ch)*s+'px';w.style.height=(DH+(ch?16:0))*s+'px'}
addEventListener('resize',fit);fit();
if(OS1){/* phone plumbing: tools live in the help sheet, iOS audio unlock, no page zoom or scroll */
  $('#help .card').prepend($('#bar'));aSess('playback');
  const unlock=()=>{initAudio();if(AC&&AC.state!=='running')AC.resume()};['touchend','pointerup','click'].forEach(t=>addEventListener(t,unlock,true));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC&&AC.state!=='running')AC.resume()});
  ['gesturestart','gesturechange','dblclick'].forEach(t=>addEventListener(t,e=>e.preventDefault(),{passive:false}));
  addEventListener('touchmove',e=>{if(!e.target.closest('#help .card'))e.preventDefault()},{passive:false});
  addEventListener('orientationchange',()=>setTimeout(fit,250))}
