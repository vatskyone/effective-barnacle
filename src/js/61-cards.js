/* ── line look: which screens are laid out for the new picture zone, the knob row, values in the corners, and the name card ── */
// a short id for the screen on show (the same screen keeps its id while its knobs move)
function scrId(){const o=S.overlay;if(o)return 'ov:'+o+(o==='menu'?':'+MENU.pg:o==='sys'?':'+SYS.s:o==='dm'?':'+(DM.hold&&DM.hold.pg<3?DM.hold.pg:DM.page):o==='tempo'?':'+HZ.pg:o==='key'?':'+KC.pg:o==='pse'?':'+SMPX.pg:o==='mot'?':'+MOT.pg:o==='ue'?':'+UE.pg:o==='mk'?':'+MK.pg:o==='seq'?':'+seq.type:'');
  if(S.mode==='tape')return 'tape:'+(S.sys.tv?1:0);if(S.mode==='mixer')return (S.mxB?'mixb:':'mix:')+S.page;
  if(S.page===0){if(S.inst==='drum')return 'drum:0';if(slotSmp[S.slot]&&engOf()===SMP)return 'smp';if(S.shift)return 'macro';return (S.sys.sv?'panel:':'eng:')+slE(S.slot)}
  if(S.page===1)return S.inst==='drum'?'drum:1':'env';if(S.page===2)return S.inst==='drum'?'dfx:'+cur().fxType:'fx:'+cur().fxType;return 'lfo'}
const NEWL=new Set(['ov:sfx','macro','ov:tempo:0','ov:proj','eng:2','eng:0','eng:22','fx:1','dfx:1','fx:8','dfx:8','ov:fx','drum:0','tape:0','tape:1','mix:0','mix:1','mix:2','mix:3','ov:menu:0','env','ov:erase','mixb:0','mixb:2','ov:seq:0','ov:seq:2','ov:seq:3','ov:seq:4','ov:seq:5']);
const newLayout=()=>{const id=scrId();return NEWL.has(id)||id.startsWith('ov:sys')};
// screens that show the four values in the picture's corners instead of the knob row
const FSCR=new Set(['fx:1','dfx:1','ov:erase']);const fScreen=()=>FSCR.has(scrId());
// a unit after a number goes up into the knob's name: DECAY · MS over 324
const UNIT=/^([-+−]?(?:\d+(?:[.,]\d+)?|[.,]\d+))\s*(%|KHZ|HZ|MS|S|BARS?|BPM|ST|OCT|DB)$/;
function unitSplit(n,v){v=String(v);const m=UNIT.exec(sfNorm(v).trim());return m?[n+' · '+m[2],m[1]]:[n,v]}
// the knob row: a small name over a big number in the knob's colour
function knobRow(){const y=SH-RH;pl(0,y,W,y,LC.dv2,.8);params().forEach((p,i)=>{if(!p)return;const x=i*W/4+W/8,[n,v]=unitSplit(p.n,p.val());pT(n,x,y+10.5,4.2,LC.lb,'center',{ls:1});
  const h=17,mw=W/4-10,w=pTW(v,h);pT(v,x,SH-7,w>mw?h*mw/w:h,TC[i],'center')})}
// values in the corners: 1 top left, 2 bottom left, 3 top right, 4 bottom right
function cornerVals(){const P=params(),pos=[[10,30,'left'],[10,SH-8,'left'],[W-10,30,'right'],[W-10,SH-8,'right']];
  P.forEach((p,i)=>{if(!p||i>3)return;const [x,y,al]=pos[i],[n,v]=unitSplit(p.n,p.val());pT(n,x,y-20,4.2,TC[i],al,{ls:1});pT(v,x,y,15,TC[i],al)})}
/* the card: a light-grey box in the middle over a dimmed picture, the key's icon on the left, a small line over the big name.
   It shows when the engine, slot, page, mode, preset or overlay changes; alerts (low battery) get a yellow name, recording a red icon square; messages use it too */
const CARD={on:0,t0:0,top:'',name:'',ic:'',al:0,hold:0,key:undefined,base:undefined,pk:undefined,mot:undefined,toast:0,bat:undefined,scn:0};
function cardShow(top,name,ic,al,hold){CARD.on=1;CARD.t0=performance.now();CARD.top=top;CARD.name=name;CARD.ic=ic;CARD.al=al?1:0;CARD.hold=hold?CARD.t0+8000:0;CARD.msg=0}
// a message from the MENU, PROJECTS or SAVE as a card: a yellow name when something went wrong or needs you; one still working (…) stays up till the next one, at most 8 s
function msgCard(top,m,ic){cardShow(top,m,ic,/FAILED|NO CONNECTION|NO USB|COULD NOT|NOT A |FULL|WILL BE CUT|FIRST/.test(m),/…$/.test(m));CARD.msg=1}
const cardParts=title=>String(title||'').split(' · ').map(s=>s.trim()).filter(Boolean).filter(s=>!/^(SHIFT|FX|T\d|T1–T4)\s*▸/.test(s)).map(s=>s.replace(/\s*▸.*$/,'').trim()).filter(Boolean);
function cardIcon(){if(S.help)return 'help';const o=S.overlay;
  if(o)return {dm:'drum',pse:'inp',key:'keys',recm:'rec',erase:'erase',sys:'gear',save:'disk',usb:'usb',proj:'folder',menu:'list',tempo:'tempo',mot:'motion',morph:'morph',ue:'wrench',rpt:'repeat',seq:'seq',fx:'fx',fxm:'fx',sfx:'fx',mk:'flag'}[o]||'list';
  if(S.mode==='tape')return 'tape';if(S.mode==='mixer')return 'mixer';if(S.page===2)return 'fx';return S.inst==='drum'?'drum':'synth'}   // the effect page of a synth or a kit: the effect icon
// a section gets one card when you come in, not one for each page or setting inside it: the MENU, the FX racks A and B, the FX MENU, the mixer banks A and B, the tape (not each track)
function cardSec(){const o=S.overlay;if(S.help)return null;if(o==='sys')return['','MENU','gear'];if(o==='fx')return['','FX RACK '+(S.rkB?'B':'A'),'fx'];if(o==='fxm')return['','FX MENU','fx'];
  if(o==='sfx')return[S.inst==='drum'?'DRUM '+(S.kit+1):'SYNTH '+slotNm(S.slot),'FX MENU','fx'];if(!o&&S.mode==='mixer')return['',S.mxB?'MIXER B':'MIXER','mixer'];return null}
function cardKeyOf(parts){const o=S.overlay;if(!S.help){if(o==='sys')return 'sys';if(o==='fx')return 'fx|'+(S.rkB?'B':'A');if(o==='fxm')return 'fxm';if(o==='sfx')return 'sfx';
    if(!o&&S.mode==='mixer')return 'mixer|'+(S.mxB?'B':'A');if(!o&&S.mode==='tape')return 'tape|'+parts.slice(0,2).join('|')}
  if(o==='menu')return 'menu|'+MENU.pg;if(o==='proj')return 'proj';if(o==='morph')return 'morph';if(o==='ue')return 'ue|'+S.slot+'|'+UE.pg;
  return parts.filter(s=>s!=='MACRO'&&s!=='MORE'&&!/^STEP \d+/.test(s)&&!/^CHAIN /.test(s)&&s!=='LOCKS').map(s=>s.replace(/^LFO [12]$/,'LFO').replace(/^\d+ MARKERS?$/,'MARKERS')).join('|')}
function cardTick(title){const now=performance.now(),quiet=S.count||DEMO.busy||(typeof TOUR!=='undefined'&&TOUR.on);
  const parts=cardParts(title),key=cardKeyOf(parts);
  const back=!S.overlay&&!S.help&&key===CARD.base,sec=cardSec(),   // back from an overlay or the help to the screen under it: no card
    busy=CARD.on&&CARD.msg&&now-CARD.t0<1100;                       // nor while a message card is up (SAVED, then the save screen closes)
  if(key!==CARD.key){if(busy){}else if(!quiet&&parts.length&&!back&&sec)cardShow(sec[0],sec[1],sec[2],0);else if(!quiet&&parts.length&&!back){const dk=!S.overlay&&!S.help&&parts.length===3&&/^DRUM \d+$/.test(parts[0])&&KMODEL.includes(parts[2]);   // a drum kit: its name big, the kit model on the top line
      if(dk)cardShow(parts[0]+' · '+parts[2],parts[1],cardIcon(),0);else cardShow(parts.length>1?parts.slice(0,-1).join(' · '):'',parts[parts.length-1],cardIcon(),0)}CARD.key=key}
  if(!S.overlay&&!S.help)CARD.base=key;
  const pk=S.inst==='synth'?S.slot+'|'+slE(S.slot)+'|'+S.pre[S.slot]+'|'+(synthP[S.slot].rnd||0):null;
  if(pk!==CARD.pk){const was=CARD.pk;CARD.pk=pk;if(was&&pk&&was.split('|').slice(0,2).join()===pk.split('|').slice(0,2).join()&&!quiet&&!['menu','ue','save'].includes(S.overlay)){
    const P=synthP[S.slot],nm=P.rnd?'RANDOM #'+P.rnd:(presetsSl(S.slot)[S.pre[S.slot]]||['PRESET'])[0];cardShow('SYNTH '+slotNm(S.slot)+' · '+engOf().name,nm,'synth',0)}}
  const ma=!!MOT.arm;if(CARD.mot!==undefined&&ma!==CARD.mot)cardShow('MOTION',ma?'RECORDING':(S.mot.lanes.length?'SAVED':'OFF'),ma?'rec':'motion',0);CARD.mot=ma;
  const hp=HW.power&&HW.power.ok?HW.power:null,lo=!!(hp&&hp.soc<15&&!hp.charging);if(CARD.bat!==undefined&&lo&&!CARD.bat)cardShow('BATTERY',Math.round(hp.soc)+'%','bat',1);CARD.bat=lo;
  if(SCENE.at&&SCENE.at!==CARD.scn){CARD.scn=SCENE.at;if(now-SCENE.at<400&&SCENE.msg)cardShow('MIXER',SCENE.msg,'mixer',0)}   // a scene stored or recalled
  if(TOAST.s&&TOAST.at!==CARD.toast){CARD.toast=TOAST.at;if(now-TOAST.at<400){const tp=String(TOAST.s).split(' · ');cardShow(tp.length>1?tp[0]:(parts[0]||''),tp.length>1?tp.slice(1).join(' · '):TOAST.s,cardIcon(),0)}}
  if(S.count){const left=Math.max(1,Math.ceil(S.count.b0-beatNow().b-1e-6));cardBox('',''+left,'rec',0,1,20);return}   // the count-in: the beats left, held till the take starts
  if(PJ.busy&&PJ.msg){cardBox('PROJECTS',PJ.msg,'folder',0,1);return}   // a project being opened, copied or saved: the card stays till it is done
  if(S.overlay==='fx'&&LV.held.length){const H2=LV.held,k=H2[H2.length-1],o=H2.filter(i=>i!==k).map(i=>LVS[i]);cardBox(o.length?'LIVE FX · + '+o.join(' + '):'LIVE FX',LVN[k],'fx',0,1);return}   // a live FX: held as long as its key
  if(!S.overlay&&!S.help&&S.mode==='mixer'&&!S.mxB&&S.page===1&&!S.mb.slice(0,3).some(v=>v>.01)){cardBox('MULTIBAND COMP','OFF','mixer',0,1);return}   // the compressor is off (LOW, MID and HIGH at 0): the card stays on its page
  if(!S.overlay&&!S.help&&(S.mode==='synth'||S.mode==='drum')&&S.page===2&&cur().fxOn===false){cardBox(FXN[cur().fxType],'FX OFF','fx',0,1);return}   // the synth's or the kit's effect is off: the card stays while you are on its FX page
  drawCard(now)}
const CIC={cut:'M20.6 7a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 1 1 5.2 0M20.6 17a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 1 1 5.2 0M15.8 8.4L4 15M15.8 15.6L4 9',lift:'M12 16V4M7 9l5-5 5 5M5 20h14',loop:'M17 3l3 3-3 3M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20M7 21l-3-3 3-3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4',synth:'M2 12c3-9 6-9 9 0s6 9 9 0',drum:'M19 12a7 7 0 1 1-14 0a7 7 0 1 1 14 0M14 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
 tape:'M11 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M21 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M7 16h10',mixer:'M6 4v16M12 4v16M18 4v16M4 9h4M10 15h4M16 7h4',
 seq:'M3 18h4v-4h4v-4h4V6h6',tempo:'M8 20l3-16h2l3 16zM12 16l4-6',inp:'M20 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M2 12h8M7 9l3 3-3 3',
 gear:'M12 8.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
 folder:'M3 6.5h6l2 2.5h10v10.5H3z',disk:'M4.5 4h12l3 3v13h-15zM8 4v5h7V4M8 20v-6h8v6',usb:'M8 3h8v6H8zM10.5 5.5h.01M13.5 5.5h.01M6 9h12v9a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z',
 help:'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8v.5M12 17.2v.3',list:'M4 6h16M4 12h16M4 18h11',
 keys:'M3 5h18v14H3zM8 5v14M13 5v14M18 5v14',motion:'M3 17c3 0 4-10 8-10s5 7 10 7M3 20.5h18',
 morph:'M9 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M23 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M10 12h4',wrench:'M2 13c2.5-7 5-7 7.5 0s5 7 7.5 0M19.5 3v6M16.5 6h6',
 repeat:'M4 11a7 7 0 0 1 12-4.5l2 2M18 3v5.5h-5.5M20 13a7 7 0 0 1-12 4.5l-2-2M6 21v-5.5h5.5',erase:'M6 6l12 12M18 6L6 18',flag:'M6 21V3.5M6 4h11l-3 4 3 4H6',
 rec:'M12 5.5a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13',bat:'M3 8h15v8H3zM18 10.5h2.5v3H18',alb:'M4 4h16v16H4zM16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0'};
const CIP={};
function cardIco(k,cx,cy,s,c){c=c||LC.ink;if(k==='fx'){sfText('FX',cx,cy+s*.3,c,s*.6,'center',{lw:1.6});return}const p=CIP[k]||(CIP[k]=new Path2D(CIC[k]||CIC.list));
  g.save();g.translate(cx-s/2,cy-s/2);g.scale(s/24,s/24);D_SS.set.call(g,c);D_LW.set.call(g,1.6*24/s);g.lineCap='round';g.lineJoin='round';g.stroke(p);if(k==='rec'){D_FS.set.call(g,c);g.fill(p)}g.restore()}
function drawCard(now){if(!CARD.on)return;const FI=120,HO=1000,FO=300;if(CARD.hold&&now<CARD.hold&&now-CARD.t0>FI)CARD.t0=now-FI;const e=now-CARD.t0;if(e>FI+HO+FO){CARD.on=0;return}const a=e<FI?e/FI:e<FI+HO?1:1-(e-FI-HO)/FO;
  cardBox(CARD.top,CARD.name,CARD.ic,CARD.al,a)}
// the card itself, in the middle of the whole screen (its physical top and bottom edges), over the dimmed picture; big: a bigger name (the count-in's number).
// A cream frame holding two cells: the icon in a square on the left (red with a cream disc only for a record card), the words in a black cell on the right;
// rounded corners. al (something went wrong or needs you): the name in yellow
function cardBox(top0,name0,ic,al,a,big){g.save();const lk=[LOOK.col,LOOK.pen,LOOK.txt];lookOff();g.setLineDash([]);g.globalAlpha=a*.8;D_FS.set.call(g,LC.bg);g.fillRect(0,0,W,SH);g.globalAlpha=a;
  const hT=4.6,hN=big||13,top=sfNorm(top0),nm=sfNorm(name0),maxT=W-96;let nh=hN,wN=sfWidth(nm,nh,0);if(wN>maxT){nh=hN*maxT/wN;wN=maxT}
  let th=hT,wT=sfWidth(top,th,.9);if(wT>maxT){th=hT*maxT/wT;wT=maxT}
  const P=3,G=3,ch=Math.max(top?40:34,Math.round(nh+(top?27:21))),rw=Math.max(Math.round(Math.max(wN,wT)+28),top?0:Math.max(34,Math.round(nh+21))),bw=P+ch+G+rw+P,bh=ch+2*P,bx=Math.round(CX-bw/2),by=Math.round(SH/2-bh/2),rec=ic==='rec';
  D_FS.set.call(g,LC.card);g.beginPath();g.roundRect(bx,by,bw,bh,8);g.fill();
  const lx=bx+P,cy=by+P,rx=lx+ch+G;D_FS.set.call(g,rec?'#FF4F3E':LC.bg);g.beginPath();g.roundRect(lx,cy,ch,ch,5.5);g.fill();D_FS.set.call(g,LC.bg);g.beginPath();g.roundRect(rx,cy,rw,ch,5.5);g.fill();
  if(rec){D_FS.set.call(g,LC.card);g.beginPath();g.arc(lx+ch/2,cy+ch/2,ch*.2,0,6.2832);g.fill()}else cardIco(ic,lx+ch/2,cy+ch/2,Math.min(19,ch*.5),LC.card);
  const tx=rx+14,nc=al?'#FFCF45':COL.w;
  if(top){sfText(top,tx,cy+12.5,LC.lb,th,'left',{ls:.9,lw:1.05});sfText(nm,tx,cy+ch-8.5,nc,nh,'left',{lw:nh>15?1.8:1.5})}else sfText(nm,rx+rw/2,cy+ch/2+nh/2,nc,nh,'center',{lw:nh>15?1.8:1.5});   // one line: centred in its cell (the count-in: the beats left, alone)
  LOOK.col=lk[0];LOOK.pen=lk[1];LOOK.txt=lk[2];g.restore()}
