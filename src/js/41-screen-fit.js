/* ── the fit: a drawing not redrawn for the new screen is mapped into the picture zone point by point.
   x' = ax·x + bx, y' = ay·y + by; circles and ellipses keep their shape (radius × rs); text keeps its size (× ts when the fit scales evenly) ── */
const MAP={on:false,ax:1,bx:0,ay:1,by:0,rs:1,ts:1,big:1,warn:0,rg:null,cl:null,
  cut:s=>{s=String(s);const i=s.indexOf('SHIFT ▸');return i<0?s:s.slice(0,i).replace(/[\s·]+$/,'')}};   // key hints ('SHIFT ▸ …') leave the screen
const MX=x=>MAP.ax*x+MAP.bx,MY=y=>MAP.ay*y+MAP.by;
// rigid regions (MAP.rg): a part of the drawing scaled evenly about its own centre, so round or square things keep their shape.
// each region: [x0,y0,x1,y1, X,Y (where its centre goes), cx,cy (its centre), k]
let _X=0,_Y=0,_K=1;
const MR=(x,y)=>{const R=MAP.rg;if(R)for(let i=0;i<R.length;i++){const r=R[i];if(x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3])return r}return null};
function MP(x,y){const r=MAP.rg?MR(x,y):null;if(r){_X=r[4]+(x-r[6])*r[8];_Y=r[5]+(y-r[7])*r[8];_K=r[8]}else{_X=MAP.ax*x+MAP.bx;_Y=MAP.ay*y+MAP.by;_K=MAP.rs}}
function tsOf(){const f=fontInfo(g.font);return f.size>=9?MAP.big:MAP.ts}
{const P0={};['moveTo','lineTo','quadraticCurveTo','bezierCurveTo','arc','arcTo','ellipse','rect','roundRect','fillRect','strokeRect','clearRect','drawImage','createLinearGradient','createRadialGradient','translate','rotate','scale','transform']
  .forEach(n=>P0[n]=PR[n]);
  g.moveTo=function(x,y){if(!MAP.on)return P0.moveTo.call(this,x,y);MP(x,y);return P0.moveTo.call(this,_X,_Y)};
  g.lineTo=function(x,y){if(!MAP.on)return P0.lineTo.call(this,x,y);MP(x,y);return P0.lineTo.call(this,_X,_Y)};
  g.quadraticCurveTo=function(a,b,x,y){if(!MAP.on)return P0.quadraticCurveTo.call(this,a,b,x,y);MP(a,b);const A=_X,B=_Y;MP(x,y);return P0.quadraticCurveTo.call(this,A,B,_X,_Y)};
  g.bezierCurveTo=function(a,b,c,d,x,y){if(!MAP.on)return P0.bezierCurveTo.call(this,a,b,c,d,x,y);MP(a,b);const A=_X,B=_Y;MP(c,d);const C=_X,D=_Y;MP(x,y);return P0.bezierCurveTo.call(this,A,B,C,D,_X,_Y)};
  g.arc=function(x,y,r,a0,a1,cc){if(!MAP.on)return P0.arc.call(this,x,y,r,a0,a1,cc);MP(x,y);return P0.arc.call(this,_X,_Y,Math.max(0,r*_K),a0,a1,cc)};
  g.arcTo=function(a,b,c,d,r){if(!MAP.on)return P0.arcTo.call(this,a,b,c,d,r);MP(a,b);const A=_X,B=_Y;MP(c,d);return P0.arcTo.call(this,A,B,_X,_Y,r*_K)};
  g.ellipse=function(x,y,rx,ry,ro,a0,a1,cc){if(!MAP.on)return P0.ellipse.call(this,x,y,rx,ry,ro,a0,a1,cc);MP(x,y);return P0.ellipse.call(this,_X,_Y,Math.max(0,rx*_K),Math.max(0,ry*_K),ro,a0,a1,cc)};
  // a box follows the region its centre is in
  const box=(f,x,y,w,h,...rr)=>{const r=MAP.rg?MR(x+w/2,y+h/2):null;let x0,y0,x1,y1;
    if(r){const k=r[8];x0=r[4]+(x-r[6])*k;y0=r[5]+(y-r[7])*k;x1=x0+w*k;y1=y0+h*k}else{x0=MX(x);y0=MY(y);x1=MX(x+w);y1=MY(y+h)}
    return f.call(g,x0,y0,x1-x0,y1-y0,...rr)};
  g.rect=function(x,y,w,h){return MAP.on?box(P0.rect,x,y,w,h):P0.rect.call(this,x,y,w,h)};
  g.roundRect=function(x,y,w,h,r){return MAP.on?box(P0.roundRect,x,y,w,h,r):P0.roundRect.call(this,x,y,w,h,r)};
  g.fillRect=function(x,y,w,h){return MAP.on?box(P0.fillRect,x,y,w,h):P0.fillRect.call(this,x,y,w,h)};
  g.strokeRect=function(x,y,w,h){return MAP.on?box(P0.strokeRect,x,y,w,h):P0.strokeRect.call(this,x,y,w,h)};
  g.clearRect=function(x,y,w,h){return MAP.on?box(P0.clearRect,x,y,w,h):P0.clearRect.call(this,x,y,w,h)};
  g.drawImage=function(im,...a){if(!MAP.on)return P0.drawImage.call(this,im,...a);
    if(a.length===2)return box((x,y,w,h)=>P0.drawImage.call(g,im,x,y,w,h),a[0],a[1],im.width||0,im.height||0);
    if(a.length===4)return box((x,y,w,h)=>P0.drawImage.call(g,im,x,y,w,h),a[0],a[1],a[2],a[3]);
    const [sx,sy,sw,sh,dx,dy,dw,dh]=a;return box((x,y,w,h)=>P0.drawImage.call(g,im,sx,sy,sw,sh,x,y,w,h),dx,dy,dw,dh)};
  g.createLinearGradient=function(a,b,c,d){if(!MAP.on)return P0.createLinearGradient.call(this,a,b,c,d);MP(a,b);const A=_X,B=_Y;MP(c,d);return P0.createLinearGradient.call(this,A,B,_X,_Y)};
  g.createRadialGradient=function(a,b,r0,c,d,r1){if(!MAP.on)return P0.createRadialGradient.call(this,a,b,r0,c,d,r1);MP(a,b);const A=_X,B=_Y,K=_K;MP(c,d);return P0.createRadialGradient.call(this,A,B,r0*K,_X,_Y,r1*_K)};
  ['translate','rotate','scale','transform'].forEach(n=>{g[n]=function(...a){if(MAP.on)MAP.warn++;return P0[n].apply(this,a)}})}
