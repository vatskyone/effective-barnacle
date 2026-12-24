'use strict';
const $=s=>document.querySelector(s);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const idx=(v,n)=>Math.min(n-1,Math.floor(v*n));
const pct=v=>Math.round(v*100)+'';
const COL={b:'#4DA6F2',g:'#62D063',w:'#f2f2ec',y:'#FFCF45',o:'#FF4F3E',dim:'#5d6066',red:'#FF4F3E'};
const TC=[COL.b,COL.g,COL.y,COL.o];
let TAPE_SECS=60,BINS=600;  // the tape's length is a project setting (S.tlen minutes), fixed once the page has loaded

/* ───────────── state ───────────── */
const S={tlen:1,mode:'synth',inst:'synth',page:0,slot:0,kit:0,oct:0,shift:false,overlay:null,bpm:100,
  tm:[.4,0,.25,.5],            // tempo page: bpm, swing, beats, click level
  sqp:[[.6,.5,0,0],[0,.6,1,0],[.6,.5,0,.3],[.3,.55,.5,0],[.6,.28,.99,0,.35,0,.5,0],[.6,.5,.3,.1,.5,0,.1,0]], // seq params per type: chain, pattern, arp, endless, bus, frogs (the last two: 5–8 with Shift)
  trick:-1,revHold:false,
  tc:[0,.4,.4,.35],            // tape character: type, wear, wobble, hiss
  tp:[0,.3,.8,.5],             // tape: (jog), loop bars, rec level, speed
  lv:[.8,.8,.8,.8],pn:[.5,.5,.5,.5],eq:[.5,.5,.5,.5],eqf:[.49,.5,.61,.59],mb:[0,0,0,0],mb2:[.45,.5,.3,.4],ms:[.75,.3,.8,0],ms2:[1,.4,.3,.5],
  track:0,playing:false,rec:false,rev:false,loop:false,li:0,lo:0,tpos:0,tspd:0,reel:0,
  cuts:[[],[],[],[]],          // CUT key: the cuts on each track, in seconds; they split a track's recording into takes
  rk:[[.35,0,.6,1],[.3,.5,.8,.5],[.55,.4,.3,.3],[.45,.5,.5,.3]],rkOn:[false,false,false,false],rkSel:0,
  rk2:[[.35,.3,0,1],[.33,.8,.2,1],[.3,.6,.5,.6],[.4,.5,.3,.8]],rkOn2:[false,false,false,false],rkB:false,rks:[0,1,2,3,4,5,6,7],rkp:[0,0,0,0,0,0,0,0],mot:{on:1,lanes:[]}, // FX rack bank B: FILTER GATE FLANGER LO-FI
  tq:[.5,0,1],count:null,fb:0,fbT:0,lastBeat:-1e9,tposAt:0,
  metro:false,help:false,helpAt:0,bendK:null,pre:Array(16).fill(0),up:Array.from({length:16},()=>[]),scn:[null,null,null,null],midi:[0,0,0,0,1,9,0],mute:[0,0,0,0],solo:[0,0,0,0],srv:[0,0,0,0],sdl:[0,0,0,0],sc:[0,.5,.35,.4],mxB:false,kc:[0,0,0,0],kc2:[0,0,0,1],mk:Array(6).fill(null),mkn:[0,1,2,3,4,5],kp:[0,0,1],bs:[0,0,1,.8],rm:[0,1,0,0],rm2:[.3,0,0,0],sys:{tz:-1,toff:0,h24:1,bri:1,sleep:0,clk:0,vl:0,tips:1,tv:0,sv:0,fxc:0,drc:0},hz:[0,0,.5,0,.1667,1],mph:[.125,.375,0,.5],ml:[0,0,.55,0,1,0],rp:[.5625,0,.5,.5],nextClick:0,beatN:0,lvl:0,flash:new Float32Array(24),clipLen:0};
const seq={on:false,type:0,pat:Array.from({length:16},()=>[]),ps:{v:Array(16).fill(.9),p:Array(16).fill(1),c:Array(16).fill(0),r:Array(16).fill(0),lk:Array(16).fill(null),a:Array(16).fill(0),sl:Array(16).fill(0)},lkPg:false,loopN:0,pads:[],turn:0,steps:[],ch:[],ins:new Set(),sub:0,held:new Set(),playing:false,i:0,cnt:0,next:0,tr:0,dirS:1,cur:-1};
