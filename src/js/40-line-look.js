/* ── KS-1 line look: every screen text drawn with a monoline pen type, lines with a heavier pen, grey helper lines in dim violet,
   no header bar, pictures on the screen's whole height, and one two-line card for names, alerts and messages ── */
const LOOK={col:true,pen:true,txt:true,full:false,s:1};
let SH=H,ZT=0,ZB=H,ZC=H/2,ZH=H;const RH=39;   // screen height; the picture zone (top, bottom, centre, height); the knob row's height
const PW={m:1.9,s:1.5,h:.85,t:1.15};            // the pen: main lines, second lines, helper lines, thin details
const LC={dv:'#3B3452',dv2:'#2C2640',dv3:'#4A4166',lb:'#8E8AA6',bg:'#07080A',card:'#D6D6D2',ink:'#07080A',ink2:'#5B5A63'};
// the pen type: cap height 1, y down. M/L points, A cx cy rx ry a0 a1 (degrees, 0 = right, 90 = down), O whole ellipse, Z closes, | new stroke
const SF=(()=>{const SRC={
'0':[.5,'M0 .25 A.25 .25 .25 .25 180 360 L.5 .75 A.25 .75 .25 .25 0 180 Z'],'1':[.3,'M0 .17 L.3 0 L.3 1'],'2':[.5,'A.25 .25 .25 .25 180 382 L0 1 L.5 1'],
'3':[.52,'M.03 0 L.48 0 L.2 .37 A.25 .685 .27 .315 266 512'],'4':[.54,'M.4 1 L.4 0 L0 .7 L.54 .7'],
'5':[.5,'M.46 0 L.04 0 L.02 .44 L.25 .44 A.25 .69 .25 .25 270 360 L.5 .76 A.26 .76 .24 .24 0 90 L.02 1'],'6':[.5,'M.41 0 L.04 .6|O.25 .74 .25 .26'],
'7':[.48,'M0 0 L.48 0 L.12 1'],'8':[.5,'O.25 .23 .21 .23|O.25 .73 .25 .27'],'9':[.5,'O.25 .26 .25 .26|M.46 .4 L.09 1'],
'A':[.5,'M0 1 L.25 0 L.5 1|M.08 .68 L.42 .68'],'B':[.5,'M0 1 L0 0 L.25 0 A.25 .25 .22 .25 -90 90 L0 .5|M.25 .5 A.26 .75 .24 .25 -90 90 L0 1'],
'C':[.5,'A.25 .25 .25 .25 -25 -180 L0 .75 A.25 .75 .25 .25 180 25'],'D':[.5,'M0 0 L.22 0 A.22 .28 .28 .28 -90 0 L.5 .72 A.22 .72 .28 .28 0 90 L0 1 Z'],
'E':[.44,'M.44 0 L0 0 L0 1 L.44 1|M0 .5 L.38 .5'],'F':[.44,'M.44 0 L0 0 L0 1|M0 .5 L.38 .5'],
'G':[.5,'A.25 .25 .25 .25 -25 -180 L0 .75 A.25 .75 .25 .25 180 0 L.5 .56 L.28 .56'],'H':[.48,'M0 0 L0 1|M.48 0 L.48 1|M0 .5 L.48 .5'],'I':[0,'M0 0 L0 1'],
'J':[.4,'M.4 0 L.4 .8 A.2 .8 .2 .2 0 180'],'K':[.48,'M0 0 L0 1|M.46 0 L0 .62|M.15 .45 L.48 1'],'L':[.42,'M0 0 L0 1 L.42 1'],'M':[.62,'M0 1 L0 0 L.31 .64 L.62 0 L.62 1'],
'N':[.5,'M0 1 L0 0 L.5 1 L.5 0'],'O':[.52,'M0 .26 A.26 .26 .26 .26 180 360 L.52 .74 A.26 .74 .26 .26 0 180 Z'],'P':[.48,'M0 1 L0 0 L.22 0 A.22 .26 .26 .26 -90 90 L0 .52'],
'Q':[.52,'M0 .26 A.26 .26 .26 .26 180 360 L.52 .74 A.26 .74 .26 .26 0 180 Z|M.3 .76 L.55 1.04'],'R':[.48,'M0 1 L0 0 L.22 0 A.22 .26 .26 .26 -90 90 L0 .52|M.22 .52 L.48 1'],
'S':[.5,'A.25 .245 .24 .245 -20 -270 A.25 .745 .25 .255 -90 160'],'T':[.5,'M0 0 L.5 0|M.25 0 L.25 1'],'U':[.5,'M0 0 L0 .75 A.25 .75 .25 .25 180 0 L.5 0'],
'V':[.5,'M0 0 L.25 1 L.5 0'],'W':[.7,'M0 0 L.17 1 L.35 .3 L.53 1 L.7 0'],'X':[.5,'M0 0 L.5 1|M.5 0 L0 1'],'Y':[.5,'M0 0 L.25 .52 L.5 0|M.25 .52 L.25 1'],
'Z':[.48,'M0 0 L.48 0 L0 1 L.48 1'],' ':[.26,''],'.':[.1,'M.05 1 L.05 1'],',':[.06,'M.06 .9 L0 1.12'],':':[.1,'M.05 .4 L.05 .4|M.05 1 L.05 1'],';':[.06,'M.06 .4 L.06 .4|M.06 .9 L0 1.12'],
'-':[.3,'M0 .56 L.3 .56'],'−':[.36,'M0 .56 L.36 .56'],'–':[.4,'M0 .56 L.4 .56'],'—':[.6,'M0 .56 L.6 .56'],'+':[.4,'M0 .56 L.4 .56|M.2 .36 L.2 .76'],
'×':[.34,'M0 .42 L.34 .78|M.34 .42 L0 .78'],'/':[.34,'M0 1 L.34 0'],'\\':[.34,'M0 0 L.34 1'],'%':[.5,'M.04 1 L.46 0|O.1 .15 .1 .15|O.4 .85 .1 .15'],"'":[0,'M0 0 L0 .26'],
'"':[.14,'M0 0 L0 .26|M.14 0 L.14 .26'],'(':[.18,'A.32 .5 .32 .58 240 120'],')':[.18,'A-.14 .5 .32 .58 -60 60'],'[':[.2,'M.2 -.04 L0 -.04 L0 1.04 L.2 1.04'],
']':[.2,'M0 -.04 L.2 -.04 L.2 1.04 L0 1.04'],'!':[0,'M0 0 L0 .7|M0 1 L0 1'],'=':[.4,'M0 .45 L.4 .45|M0 .68 L.4 .68'],'<':[.3,'M.3 .36 L0 .58 L.3 .8'],
'>':[.3,'M0 .36 L.3 .58 L0 .8'],'°':[.2,'O.1 .12 .1 .12'],'·':[0,'M0 .56 L0 .56'],'•':[.16,'O.08 .56 .08 .08|M.08 .56 L.08 .56'],
'#':[.5,'M.17 .2 L.11 .96|M.39 .2 L.33 .96|M0 .42 L.5 .42|M0 .72 L.5 .72'],'?':[.44,'A.22 .22 .22 .22 180 405 L.22 .62 L.22 .72|M.22 1 L.22 1'],
'↑':[.36,'M.18 1 L.18 0|M0 .2 L.18 0 L.36 .2'],'↓':[.36,'M.18 0 L.18 1|M0 .8 L.18 1 L.36 .8'],'→':[.6,'M0 .56 L.6 .56|M.42 .38 L.6 .56 L.42 .74'],
'←':[.6,'M.6 .56 L0 .56|M.18 .38 L0 .56 L.18 .74'],'↔':[.7,'M0 .56 L.7 .56|M.16 .4 L0 .56 L.16 .72|M.54 .4 L.7 .56 L.54 .72'],
'~':[.44,'A.11 .56 .11 .08 180 360 A.33 .56 .11 .08 180 0'],'_':[.5,'M0 1.08 L.5 1.08'],'*':[.4,'M.2 .2 L.2 .64|M0 .31 L.4 .53|M.4 .31 L0 .53'],
'&':[.56,'M.54 1 L.13 .45 A.22 .21 .13 .21 158 382 L.07 .7 A.23 .77 .16 .23 180 35 L.5 .56'],'▸':[.32,'M0 .3 L.32 .56 L0 .82 Z'],'▶':[.4,'M0 .22 L.4 .56 L0 .9 Z'],
'◀':[.4,'M.4 .22 L0 .56 L.4 .9 Z'],'●':[.4,'O.2 .56 .2 .2|O.2 .56 .1 .1|M.2 .56 L.2 .56'],'○':[.4,'O.2 .56 .2 .2'],
'■':[.4,'M0 .36 L.4 .36 L.4 .76 L0 .76 Z|M.1 .46 L.3 .46 L.3 .66 L.1 .66 Z|M.2 .56 L.2 .56'],'□':[.4,'M0 .36 L.4 .36 L.4 .76 L0 .76 Z'],
'♩':[.34,'O.12 .86 .12 .1|M.24 .86 L.24 .08'],'⚡':[.36,'M.26 0 L.02 .56 L.32 .5 L.08 1'],'✓':[.44,'M0 .56 L.16 .8 L.44 .3'],'✕':[.4,'M0 .36 L.4 .76|M.4 .36 L0 .76'],
'½':[.6,'M0 .17 L.12 .1 L.12 .5|M.08 1 L.5 0|M.34 .64 A.46 .63 .12 .12 180 382 L.32 1 L.58 1']};
  const G={};for(const ch in SRC){const [w,src]=SRC[ch],st=[];
    for(const part of src.split('|')){if(!part.trim())continue;const tk=part.trim().match(/[MLAOZ]|-?\d*\.?\d+/g);let i=0,pts=[],cmd='';const num=()=>parseFloat(tk[i++]);
      while(i<tk.length){const x=tk[i];if(/[MLAOZ]/.test(x)){cmd=x;i++}
        if(cmd==='M'){if(pts.length)st.push(pts);pts=[[num(),num()]]}else if(cmd==='L')pts.push([num(),num()]);
        else if(cmd==='A'||cmd==='O'){const cx=num(),cy=num(),rx=num(),ry=num();let a0=0,a1=360;if(cmd==='A'){a0=num();a1=num()}
          const n=Math.max(6,Math.ceil(Math.abs(a1-a0)/7));for(let j=0;j<=n;j++){const a=(a0+(a1-a0)*j/n)*Math.PI/180;pts.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}}
        else if(cmd==='Z'){if(pts.length)pts.push(pts[0].slice())}}
      if(pts.length)st.push(pts)}
    G[ch]={w,s:st}}
  return G})();
// keys 1–8: their numbers in the screen's line font
document.querySelectorAll('.k.sl .num').forEach(e=>{const gl=SF[e.textContent];if(!gl)return;const d=gl.s.map(st=>'M'+st.map(q=>q[0].toFixed(3)+' '+q[1].toFixed(3)).join('L')).join('');
  const oc=e.textContent==='1'?.3:gl.w/2,hw=Math.max(oc,gl.w-oc);   // the 1 is centred on its stem, not on its box
  e.innerHTML=`<svg viewBox="${oc-hw} 0 ${2*hw} 1" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${d}"/></svg>`;e.setAttribute('aria-label',e.textContent||'')});
// T1–T4: their names in the screen's line font, bigger and centred in the ring
const sfSvg=(t,ls)=>{let x=0,d='';for(const ch of t){const gl=SF[ch];if(!gl)continue;d+=gl.s.map(st=>'M'+st.map(q=>(q[0]+x).toFixed(3)+' '+q[1].toFixed(3)).join('L')).join('');x+=gl.w+ls}x-=ls;
  return`<svg viewBox="0 0 ${x.toFixed(3)} 1" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${d}"/></svg>`};
document.querySelectorAll('.k .el[data-t]').forEach(e=>e.innerHTML=sfSvg(e.dataset.t,.18));   // the grey SHIFT labels under LIFT and CUT: 1–4 and JOIN
['t0','t1','t2','t3'].forEach((a,i)=>{const e=actEl[a]&&actEl[a].querySelector('.ring');if(e)e.innerHTML=`<span class="tn" aria-label="T${i+1}">${sfSvg('T'+(i+1),.18)}</span>`});
const sfNorm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();
const sfLs=s=>/^[\d.,:%×+−\-–/ ]+$/.test(s)?.16:.2;
function sfWidth(s,h,lsPx){let w=0;const ls=sfLs(s)*h+(lsPx||0);for(const ch of s){const gl=SF[ch];w+=(gl?gl.w*h:.55*h)+ls}return Math.max(0,w-ls)}
const sfPen=(h,wt)=>(h<6?Math.max(.62,.7+(h-4)*.095):Math.min(1.55,.62+h*.045))*(wt>=600?1.3:wt<=300?.92:1);
// the screen's own canvas: text, line widths and colours go through the line look
const PR=CanvasRenderingContext2D.prototype,D_LW=Object.getOwnPropertyDescriptor(PR,'lineWidth'),D_SS=Object.getOwnPropertyDescriptor(PR,'strokeStyle'),D_FS=Object.getOwnPropertyDescriptor(PR,'fillStyle');
const _fillText=PR.fillText,_strokeText=PR.strokeText,_measure=PR.measureText;
const FI={};function fontInfo(f){let r=FI[f];if(r)return r;const m=/(\d*\.?\d+)px/.exec(f),w=/\bbold\b/.test(f)?700:(+((/(^|\s)([1-9]00)(\s|$)/.exec(f)||[])[2]||400));
  r=FI[f]={size:m?+m[1]:10,wt:w};return r}
const lsOf=()=>{const v=g.letterSpacing;return v?parseFloat(v)||0:0};
const SFMIN=3.9;   // the smallest cap height on the screen
// draw s with the pen type at x, y in colour c; returns its width
function sfText(s,x,y,c,h,al,o){o=o||{};s=sfNorm(s);const ls=o.ls==null?0:o.ls,w=sfWidth(s,h,ls),lw=o.lw||sfPen(h,o.wt||400);
  let cx=x-(al==='center'||al==='c'?w/2:al==='right'||al==='end'||al==='r'?w:0);const top=y-h,adv=sfLs(s)*h+ls;
  g.save();D_SS.set.call(g,c);D_LW.set.call(g,lw/(o.sc||1));g.lineCap='round';g.lineJoin='round';g.setLineDash([]);g.beginPath();const miss=[],dots=[];
  for(const ch of s){const gl=SF[ch];if(!gl){miss.push([ch,cx]);cx+=.55*h+adv;continue}
    for(const st of gl.s){if(st.length===1||st.length===2&&st[0][0]===st[1][0]&&st[0][1]===st[1][1]){dots.push([cx+st[0][0]*h,top+st[0][1]*h]);continue}g.moveTo(cx+st[0][0]*h,top+st[0][1]*h);
      for(let i=1;i<st.length;i++)g.lineTo(cx+st[i][0]*h,top+st[i][1]*h)}
    cx+=gl.w*h+adv}
  g.stroke();if(dots.length){D_FS.set.call(g,c);const r=Math.max(lw/(o.sc||1)/2,h*.062);g.beginPath();dots.forEach(([dx,dy])=>{g.moveTo(dx+r,dy-r*.35);g.arc(dx,dy-r*.35,r,0,6.2832)});g.fill()}
  if(miss.length){D_FS.set.call(g,c);g.font=(h*1.4)+'px "Helvetica Neue",Helvetica,Arial,sans-serif';g.textAlign='left';g.textBaseline='alphabetic';g.letterSpacing='0px';miss.forEach(([ch,mx])=>_fillText.call(g,ch,mx,y))}
  g.restore();return w}
function sfCanvasText(s,x,y,c,maxW,k,cl){const f=fontInfo(g.font),h=Math.max(SFMIN,f.size*.714)*(k||1),ls=lsOf()*(k||1);let w=sfWidth(sfNorm(s),h,ls);const al=g.textAlign,bl=g.textBaseline;
  if(cl){const ww=maxW!=null&&w>maxW?maxW:w;if(al==='center')x=Math.max(cl[0]+ww/2,Math.min(cl[1]-ww/2,x));else if(al==='right'||al==='end')x=Math.max(cl[0]+ww,Math.min(cl[1],x));else x=Math.max(cl[0],Math.min(cl[1]-ww,x))}
  let yy=bl==='middle'?y+h/2:bl==='top'||bl==='hanging'?y+h:y;if(cl&&cl.length>2)yy=Math.max(cl[2]+h,Math.min(cl[3],yy));
  if(maxW!=null&&w>maxW&&w>0){g.save();const ox=al==='center'?x:al==='right'||al==='end'?x:x;g.translate(ox,0);g.scale(maxW/w,1);sfText(s,0,yy,c,h,al,{ls,wt:f.wt,sc:LOOK.s});g.restore();return}
  sfText(s,x,yy,c,h,al,{ls,wt:f.wt,sc:LOOK.s})}
g.fillText=function(s,x,y,m){if(!LOOK.txt)return _fillText.call(g,s,x,y,...(m==null?[]:[m]));if(MAP.cut){s=MAP.cut(s);if(!s)return}const c=txtC(g.__fs,g.__fsm,D_FS.get.call(g));if(MAP.on){MP(x,y);const X=_X,Y=_Y;MAP.on=false;try{sfCanvasText(s,X,Y,c,m==null?m:m*MAP.ax,tsOf(),MAP.cl)}finally{MAP.on=true}}else sfCanvasText(s,x,y,c,m)};
g.strokeText=function(s,x,y,m){if(!LOOK.txt)return _strokeText.call(g,s,x,y,...(m==null?[]:[m]));if(MAP.cut){s=MAP.cut(s);if(!s)return}const c=txtC(g.__ss,g.__ssm,D_SS.get.call(g));if(MAP.on){MP(x,y);const X=_X,Y=_Y;MAP.on=false;try{sfCanvasText(s,X,Y,c,m==null?m:m*MAP.ax,tsOf(),MAP.cl)}finally{MAP.on=true}}else sfCanvasText(s,x,y,c,m)};
g.measureText=function(s){if(!LOOK.txt)return _measure.call(g,s);const f=fontInfo(g.font),h=Math.max(SFMIN,f.size*.714),w=sfWidth(sfNorm(s),h,lsOf()),al=g.textAlign;
  const L=al==='center'?w/2:al==='right'||al==='end'?w:0;return{width:w,actualBoundingBoxLeft:L,actualBoundingBoxRight:w-L,actualBoundingBoxAscent:h,actualBoundingBoxDescent:0,fontBoundingBoxAscent:h*1.2,fontBoundingBoxDescent:h*.3}};
// the pen: thin lines drawn a little heavier, hairlines kept as helper lines
const penW=v=>v<.75?Math.max(.8,v*1.15):v<=4?.9+.8*v:v;
// grey helpers and grey text become dim violet and lavender, same lightness; colours, whites and near-black stay
const CM=new Map();
function colMap(v,f){if(typeof v!=='string')return v;const ck=(f||'')+v;let r=CM.get(ck);if(r!==undefined)return r;r=v;
  let m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v),R,G,B,A=1;
  if(m){let hx=m[1];if(hx.length===3)hx=hx.split('').map(x=>x+x).join('');R=parseInt(hx.slice(0,2),16);G=parseInt(hx.slice(2,4),16);B=parseInt(hx.slice(4,6),16)}
  else if((m=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(v))){R=+m[1];G=+m[2];B=+m[3];A=m[4]==null?1:+m[4]}
  if(R!=null){const mx=Math.max(R,G,B),mn=Math.min(R,G,B);
    if(mx-mn<=14&&mx<=205&&mx>=19){const L=(mx+mn)/510;let hsl;
      if(f==='t'&&L>=.33)hsl='hsl(248,13%,60%)';
      else{const nl=f==='f'?Math.min(.7,L*1.04+.01):Math.min(.74,L*1.13+.025),sa=f==='f'?.13+.08*(1-L/.8):.17+.12*(1-L/.8);hsl=`hsl(252,${Math.round(sa*100)}%,${Math.round(nl*100)}%)`}
      r=A<1?hsl.replace('hsl','hsla').replace(')',`,${A})`):hsl}}
  if(CM.size>4000)CM.clear();CM.set(ck,r);return r}
Object.defineProperty(g,'lineWidth',{configurable:true,get(){return D_LW.get.call(this)},set(v){D_LW.set.call(this,LOOK.pen?penW(+v)/LOOK.s:v)}});
Object.defineProperty(g,'strokeStyle',{configurable:true,get(){return D_SS.get.call(this)},set(v){this.__ss=v;D_SS.set.call(this,LOOK.col?colMap(v):v);this.__ssm=D_SS.get.call(this)}});
Object.defineProperty(g,'fillStyle',{configurable:true,get(){return D_FS.get.call(this)},set(v){this.__fs=v;D_FS.set.call(this,LOOK.col?colMap(v,'f'):v);this.__fsm=D_FS.get.call(this)}});
// the colour a text is drawn in: grey text becomes lavender (only while the colour last set through the look is still the one in use)
const txtC=(raw,mapped,now)=>LOOK.col&&raw!=null&&now===mapped?colMap(raw,'t'):now;
function lookOff(){LOOK.col=LOOK.pen=LOOK.txt=false}function lookOn(){LOOK.col=LOOK.pen=LOOK.txt=true}
// a screen drawn for the line look sets its own exact pen: run f with the automatic pen off
function penOff(f){const p=LOOK.pen;LOOK.pen=false;try{return f()}finally{LOOK.pen=p}}
// drawing tools with the exact pen
const pl=(x1,y1,x2,y2,c,w)=>{D_SS.set.call(g,c);D_LW.set.call(g,w||PW.m);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
const pc=(x,y,r,c,w)=>{if(r<=.1)return;D_SS.set.call(g,c);D_LW.set.call(g,w||PW.m);g.beginPath();g.arc(x,y,r,0,6.2832);g.stroke()};
const pd=(x,y,r,c)=>{D_FS.set.call(g,c);g.beginPath();g.arc(x,y,Math.max(.1,r),0,6.2832);g.fill()};
const pp=(fn,x0,x1,c,w,n)=>{n=n||160;D_SS.set.call(g,c);D_LW.set.call(g,w||PW.m);g.beginPath();for(let i=0;i<=n;i++){const u=i/n,x=x0+(x1-x0)*u,y=fn(u);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()};
const prr=(x,y,w,h,c,lw,r)=>{D_SS.set.call(g,c);D_LW.set.call(g,lw||PW.m);g.beginPath();if(r)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.stroke()};
const pf=(x,y,w,h,c,r)=>{D_FS.set.call(g,c);g.beginPath();if(r)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()};
const pT=(s,x,y,h,c,al,o)=>sfText(s,x,y,c,h,al||'left',o);   // text by cap height
const pTW=(s,h,ls)=>sfWidth(sfNorm(s),h,ls||0);
const pL=(s,x,y,c,al,h)=>sfText(s,x,y,c,h||4.2,al||'left',{ls:1});  // a small tracked label

