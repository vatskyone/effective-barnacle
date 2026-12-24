/* the fit: most drawings are made for a 334 x 86 picture (y 14 to 100; the tape screens 334 x 130).
   Each point, box, circle and label moves into the picture zone and the lines keep the new pen weights.
   'v' spreads the drawing over the zone's height (circles keep their size);
   'u' scales it evenly about a centre (for scenes with round parts that must stay round) */
const FITD={ts:1.15,big:1.1};   // the default text growth in the spread pictures
// per screen: 'u' scales the whole drawing evenly (bb: its extent in the 334 x 86 picture, or s with a centre cx, cy);
// rg: rigid regions [x0,y0,x1,y1,k] whose contents grow evenly in place (k, default 1.4) while the rest spreads over the height
const FIT={
  'eng:10':{m:'u',s:1.45},                                                        // ORBIT: the planet and its ring
  'eng:32':{m:'u',bb:[108,20,318,96]},                                            // TABLE: the eight frames
  'eng:11':{rg:[[9,15,43,100],[85,13,249,96],[291,15,325,100]]},                  // VELVET: the speaker columns and the amp
  'eng:12':{rg:[[4,21,77,95,1.08],[93,9,236,101,1.2],[271,24,324,98,1.35]]},    // BRASS: the meter, the keyboard, the sliders
  'eng:18':{rg:[[46,14,131,100,1.3]]},                                            // BOOM: the speaker
  'eng:21':{rg:[[72,36,129,96,1.2],[136,36,194,96,1.2],[204,37,261,96,1.2]]},     // VOWEL: the three singers
  'eng:28':{rg:[[80,16,254,100,1.5]]},                                          // SPIRAL: the spiral
  'eng:29':{m:'u',s:1.4,cx:167,cy:59},                                            // CHAOS: the attractor
  'eng:31':{m:'u',bb:[102,30,232,96]},                                            // BOWL: the bowl
  'eng:35':{rg:[[18,14,118,100]]},                                                // RING: the ring
  'eng:37':{m:'u',bb:[17,21,246,94]},                                             // BELLOWS: the bellows
  'ov:dm:0':{rg:[[93,46,139,94],[214,46,260,94]]},'ov:dm:1':{rg:[[93,46,139,94],[214,46,260,94]]},   // drum machine voices: the knobs
  'ov:dm:2':{rg:[[95,13,186,100,1.25]]}};                                         // drum machine filter: the mode dial
// SOUND FX: the two values on the right left the screen (the knob row shows them), so each picture grows evenly over the whole width
[[0,[24,14,234,95]],[2,[22,16,234,90]],[3,[22,20,236,94]],[4,[24,18,230,95]],[5,[24,14,242,86]],[6,[70,14,174,98]],[7,[20,14,240,98]]].forEach(([n,bb])=>{FIT['fx:'+n]=FIT['dfx:'+n]={m:'u',bb}});
function fitOn(){const id=scrId(),f=FIT[id]||{},y0=FULL?0:14,h0=FULL?130:86,c0=y0+h0/2;MAP.warn=0;MAP.on=true;MAP.cl=null;MAP.rg=null;
  if(f.m==='u'){const b=f.bb,s=b?Math.min(f.max||1.6,(ZH-6)/(b[3]-b[1]),(W-12)/(b[2]-b[0])):f.s?Math.min(f.s,ZH/h0*1.3):Math.min(ZH/h0,1.6),cx=f.cx!=null?f.cx:b?(b[0]+b[2])/2:CX,cy=f.cy!=null?f.cy:b?(b[1]+b[3])/2:c0;
    MAP.ax=MAP.ay=MAP.rs=s;MAP.bx=CX-s*cx;MAP.by=ZC-s*cy;MAP.ts=MAP.big=f.ts||Math.min(s,1.25);MAP.cl=[3,W-3,ZT+2,ZB-2]}   // labels pushed off the screen by the scale come back to its edge
  else{const ay=(f.ay||1)*ZH/h0;MAP.ax=f.ax||1;MAP.bx=CX-MAP.ax*CX;MAP.ay=ay;MAP.by=ZC-ay*c0;MAP.rs=f.rs||1;MAP.ts=f.ts||FITD.ts;MAP.big=f.big||FITD.big}
  // rigid regions: [x0,y0,x1,y1,k] in the drawing's own coordinates; the region's centre moves with the fit, its contents scale evenly by k
  if(f.rg)MAP.rg=f.rg.map(r=>{const cx=(r[0]+r[2])/2,cy=(r[1]+r[3])/2,k=r[4]||Math.min(MAP.ay,1.4);return [r[0],r[1],r[2],r[3],MX(cx),MY(cy),cx,cy,k]})}
function fitOff(){MAP.on=false;MAP.rg=null;MAP.cl=null}
// a small widget drawn rigid: its anchor moves with the fit, its own shape keeps its proportions (knobs stay round, pointers stay inside)
function rigid(fn,ix,iy,k){return function(...a){if(!MAP.on)return fn.apply(this,a);const x=a[ix],y=a[iy],q={ax:MAP.ax,ay:MAP.ay,bx:MAP.bx,by:MAP.by,rs:MAP.rs,rg:MAP.rg};MP(x,y);const s=k?k():_K,X=_X,Y=_Y;
  MAP.ax=MAP.ay=MAP.rs=s;MAP.bx=X-s*x;MAP.by=Y-s*y;MAP.rg=null;try{return fn.apply(this,a)}finally{Object.assign(MAP,q)}}}
// a round knob in the line look: a thin dim track, the value arc and the pointer in the knob's colour; light enough that names beside it stay clear
let pknob=function(x,y,r,v,c,lb){const a0=Math.PI*.75,a1=Math.PI*2.25,a=a0+(a1-a0)*clamp(v),R=r+2;
  penOff(()=>{g.lineCap='round';g.strokeStyle=LC.dv;g.lineWidth=1;g.beginPath();g.arc(x,y,R,a0,a1);g.stroke();g.strokeStyle=c;g.lineWidth=1.25;g.beginPath();g.arc(x,y,R,a0,a);g.stroke();
    g.fillStyle=LC.bg;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill();g.strokeStyle=LC.dv3;g.lineWidth=.8;g.stroke();
    g.strokeStyle=c;g.lineWidth=1.3;g.beginPath();g.moveTo(x+Math.cos(a)*r*.2,y+Math.sin(a)*r*.2);g.lineTo(x+Math.cos(a)*r*.85,y+Math.sin(a)*r*.85);g.stroke()});
  if(lb)lab(lb,x,y+r+9,c,'center',4.6)};
pknob=rigid(pknob,0,1);
// part of a drawing scaled evenly by k about (x, y), which itself moves with the fit
function rigidAt(x,y,k,fn,dy,dx){if(!MAP.on)return fn();const q={ax:MAP.ax,ay:MAP.ay,bx:MAP.bx,by:MAP.by,rs:MAP.rs,rg:MAP.rg};MP(x,y);const X=_X+(dx||0),Y=_Y+(dy||0);
  MAP.ax=MAP.ay=MAP.rs=k;MAP.bx=X-k*x;MAP.by=Y-k*y;MAP.rg=null;try{return fn()}finally{Object.assign(MAP,q)}}

