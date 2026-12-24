
function txt(s,x,y,c,size=8,al='left'){g.fillStyle=c;g.font=`${size}px ${FONT}`;g.textAlign=al;g.fillText(s,x,y)}
// text centred in a box by its drawn letters (not the font's line box), so a label sits in the exact middle of its outline
function boxTxt(s,cx,cy,c,font){g.font=font;g.textAlign='left';g.textBaseline='alphabetic';const m=g.measureText(s);g.fillStyle=c;g.fillText(s,cx-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2+m.actualBoundingBoxLeft,cy+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)}
function ln(x1,y1,x2,y2,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function circ(x,y,r,c,fill){g.beginPath();g.arc(x,y,Math.max(.1,r),0,6.2832);if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=1;g.stroke()}}
function plot(fn,x0,x1,c,w=1,n=160){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<=n;i++){const u=i/n,x=x0+(x1-x0)*u,y=fn(u);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
let zc=0;
function readScope(){if(!AC)return;N.instAn.getFloatTimeDomainData(scopeBuf);let s=0;for(let i=0;i<1024;i+=4)s+=scopeBuf[i]*scopeBuf[i];S.lvl+=(Math.min(1,Math.sqrt(s/256)*4)-S.lvl)*.3;
  zc=0;for(let i=1;i<400;i++)if(scopeBuf[i-1]<0&&scopeBuf[i]>=0){zc=i;break}}
const scope=(x0,x1,cy,amp,c,w=1)=>plot(u=>cy-clamp(scopeBuf[zc+Math.floor(u*600)]*amp,-30,30),x0,x1,c,w,200);
const hash=i=>{const x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x)};

const since=()=>Math.max(0,AC.currentTime-lastOn.t),fx2x=fr=>24+(W-48)*Math.log(fr/20)/Math.log(1000);
const lpResp=(fr,fc,q)=>{const r=fr/fc;return 1/Math.sqrt((1-r*r)**2+(r/q)**2)};
function respCurve(fc,q1,q2,top,k,y0,c){g.beginPath();for(let i=0;i<=220;i++){const u=i/220,fr=20*1000**u,db=20*Math.log10(lpResp(fr,fc,q1)*lpResp(fr,fc,q2)),x=24+(W-48)*u,y=clamp(top-db*k,18,y0);i?g.lineTo(x,y):g.moveTo(x,y)}
  g.strokeStyle=c;g.lineWidth=1.6;g.stroke()}
let neonS=0;
// pixel sprites for the game-style screens: one character per pixel, '.' is empty
const spr=(rows,x,y,px,pal)=>{for(let j=0;j<rows.length;j++){const r=rows[j];for(let i=0;i<r.length;i++){const c=r[i];if(c!=='.'){g.fillStyle=pal[c];g.fillRect(x+i*px,y+j*px,px+.05,px+.05)}}}};
const SHIP=['.bb.........','.bbbb.......','obbbbbbww...','oobbbbbbbbbw','obbbbbbww...','.bbbb.......','.bb.........'];
// small labels: tracked capitals; meters: a slim track with a round coloured fill (and an optional label on the left)
const lab=(s,x,y,c,al='left',sz=5.2)=>{g.letterSpacing='.55px';txt(s,x,y,c,sz,al);g.letterSpacing='0px'};
const ALIEN=[['...gg...','.gggggg.','gg.ww.gg','gggggggg','.g.gg.g.','g.g..g.g'],['...gg...','.gggggg.','gg.ww.gg','gggggggg','.g.gg.g.','.g.g.g.g']];
const HERO={st:[],sh:[],fo:[],pa:[],sc:0,lt:-1,last:0,y:CY};const CHS={x:1,y:1,z:0,tr:[],sx:3};
// the newest note that has started and is held, or was let go less than rt seconds ago (for the engine screens)
const newestV=rt=>{const now=AC.currentTime;let v0=null;voices.forEach(v=>{if(v.t0>now+.02||(v.off&&now-(v.offAt??now)>rt))return;if(!v0||v.t0>v0.t0)v0=v});return v0};
