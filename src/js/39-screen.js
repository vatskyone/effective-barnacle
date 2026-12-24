/* ───────────── screen ───────────── */
const cv=$('#scr'),vg=cv.getContext('2d'),oc=document.createElement('canvas'),g=oc.getContext('2d'),W=334,H=130,CX=W/2,CY=57;oc.width=W*3;oc.height=H*3;g.scale(3,3);cv.width=W*3;cv.height=H*3;
/* the screen tile can be taller than 334:130. Everything is drawn at 334x130 off-screen, then copied so the header stays at the top,
   the footer sits on the bottom edge and the middle is centred: the screen fills its tile without stretching */
let VH=H;function scrSize(){const t=cv.parentNode,w=t.offsetWidth,h=t.offsetHeight;if(!w)return;const v=Math.max(H,Math.round(W*h/w));if(v!==VH){VH=v;cv.height=VH*3;oc.height=VH*3}}
let FULL=false;
function blit(){const e=(VH-H)*3,X=oc.width;if(!e||LOOK.full){vg.drawImage(oc,0,0);return}vg.fillStyle='#07080a';vg.fillRect(0,0,X,cv.height);
  if(FULL){vg.drawImage(oc,0,Math.round(e/2));return}vg.drawImage(oc,0,0,X,42,0,0,X,42);vg.drawImage(oc,0,42,X,258,0,42+Math.round(e/2),X,258);vg.drawImage(oc,0,300,X,90,0,300+e,X,90)}
addEventListener('resize',scrSize);scrSize();
const FONT='"Helvetica Neue",Helvetica,Arial,sans-serif';
