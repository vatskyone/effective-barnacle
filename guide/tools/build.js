// Builds the KS-1 guide page from GUIDE.md: node guide/tools/build.js
// Writes guide/index.html. Pictures come from guide/img (make them with capture.js). The PDF is made by pdf.js from this page.
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../..'),G=path.join(ROOT,'guide'),IMG=path.join(G,'img');
const md=fs.readFileSync(path.join(G,'MANUAL.md'),'utf8');  // the manual for the physical KS-1 (GUIDE.md is the one for the app in a browser)
const has=f=>fs.existsSync(path.join(IMG,f));
const ENGINES=has('engines.json')?JSON.parse(fs.readFileSync(path.join(IMG,'engines.json'),'utf8')):[];
const TOC=JSON.parse(process.env.GUIDE_PAGES||'null');
const MARK=process.env.GUIDE_MARK==='1',mk=id=>MARK?'<span class="mk">@@'+id+'@@</span>':'';  // invisible markers pdf.js finds in the PDF's text, to learn each heading's page  // page numbers for the printed contents, filled in by pdf.js on its second pass
const C=['b','g','w','o'];  // the four knob colours, in order

/* ───────── Markdown → HTML (just what GUIDE.md uses) ───────── */
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const slug=s=>s.replace(/<[^>]+>/g,'').replace(/[*`]/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu,'').replace(/\s/g,'-');
function inline(s){const code=[];s=s.replace(/`([^`]+)`/g,(m,c)=>{code.push(c);return'\u0000'+(code.length-1)+'\u0000'});
  s=esc(s).replace(/&lt;(https?:[^&]+)&gt;/g,'<a href="$1">$1</a>')
   .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g,'$1<i>$2</i>')
   .replace(/\[([^\]]+)\]\(([^)]+)\)/g,(m,t,u)=>'<a href="'+(u.startsWith('#')?u:u.replace(/^hardware\//,'https://github.com/vatskyone/effective-barnacle/tree/main/hardware/'))+'">'+t+'</a>');
  return s.replace(/\u0000(\d+)\u0000/g,(m,i)=>'<kbd>'+esc(code[+i])+'</kbd>')}
const isTable=(L,i)=>/^\s*\|/.test(L[i])&&L[i+1]&&/^\s*\|[\s:|-]+\|\s*$/.test(L[i+1]);
const LI=/^(\s*)([-*]|\d+\.)\s+(.*)$/;
function blocks(L){const out=[];let i=0;
  while(i<L.length){const l=L[i];
    if(!l.trim()){i++;continue}
    let m=l.match(/^(#{1,6})\s+(.*)$/);if(m){out.push({t:'h',n:m[1].length,s:m[2]});i++;continue}
    if(/^---+\s*$/.test(l)){i++;continue}
    if(/^```/.test(l)){const c=[];i++;while(i<L.length&&!/^```/.test(L[i]))c.push(L[i++]);i++;out.push({t:'code',s:c.join('\n')});continue}
    if(isTable(L,i)){const rows=[];while(i<L.length&&/^\s*\|/.test(L[i])){rows.push(L[i].trim());i++}out.push({t:'table',rows});continue}
    m=l.match(LI);if(m){const ind=m[1].length,ord=/\d/.test(m[2]),items=[];
      while(i<L.length){const mm=L[i].match(LI);if(!mm||mm[1].length!==ind)break;const body=[mm[3]],w=ind+mm[2].length+1;i++;
        while(i<L.length){const x=L[i];if(!x.trim()){const nx=L[i+1];if(nx!==undefined&&nx.trim()&&(nx.length-nx.trimStart().length)>ind&&!(nx.match(LI)&&nx.match(LI)[1].length===ind)){body.push('');i++;continue}break}
          const xi=x.length-x.trimStart().length;if(xi<=ind&&(x.match(LI)||xi<ind||!body.length))break;if(xi<=ind&&!x.match(LI)){body.push(x.trim());i++;continue}body.push(x.slice(Math.min(xi,w)));i++}
        items.push(body)}
      out.push({t:'list',ord,items});continue}
    const p=[];while(i<L.length&&L[i].trim()&&!/^(#{1,6})\s/.test(L[i])&&!isTable(L,i)&&!LI.test(L[i])&&!/^```/.test(L[i]))p.push(L[i++].trim());out.push({t:'p',s:p.join(' ')})}
  return out}
const cells=r=>r.replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(c=>c.trim());
function table(rows){const h=cells(rows[0]),b=rows.slice(2).map(cells);let cont=false;
  return'<div class="tbl"><table><thead><tr>'+h.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>'+b.map(r=>{const k=!r[0];cont=k;return'<tr'+(k?' class="cont"':'')+'>'+r.map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>'}).join('')+'</tbody></table></div>'}
function render(B,ctx){return B.map(b=>{
  if(b.t==='p')return'<p>'+inline(b.s)+'</p>';
  if(b.t==='code')return'<pre><code>'+esc(b.s)+'</code></pre>';
  if(b.t==='table')return table(b.rows);
  if(b.t==='list'){const tag=b.ord?'ol':'ul';return'<'+tag+'>'+b.items.map(it=>{const sub=blocks(it);if(sub.length===1&&sub[0].t==='p')return'<li>'+inline(sub[0].s)+'</li>';return'<li>'+render(sub,ctx)+'</li>'}).join('')+'</'+tag+'>'}
  if(b.t==='h')return ctx.heading(b);return''}).join('\n')}

/* ───────── figures ───────── */
const fig=(f,cap,cls)=>has(f)?'<figure class="'+(cls||'')+'"><img src="img/'+f+'" alt="'+esc(cap||'')+'" loading="lazy"><figcaption>'+cap+'</figcaption></figure>':'';
const screens=(list,cols)=>{const s=list.filter(([f])=>has(f+'.png'));return s.length?'<div class="shots c'+(cols||Math.min(s.length,2))+'">'+s.map(([f,c])=>fig(f+'.png',c,'scr')).join('')+'</div>':''};
function gallery(){const s=ENGINES.map((n,i)=>[('eng-'+String(i).padStart(2,'0')),n]).filter(([f])=>has(f+'.png'));if(!s.length)return'';
  return'<div class="gallery">'+s.map(([f,n],i)=>'<figure class="scr"><img src="img/'+f+'.png" alt="'+esc(n)+'" loading="lazy"><figcaption><span class="gi">'+String(i+1).padStart(2,'0')+'</span>'+esc(n)+'</figcaption></figure>').join('')+'</div>'}

// the screen, explained
function anatomy(){if(!has('synth-t1.png'))return'';return'<figure class="anat"><div class="an"><img src="img/synth-t1.png" alt="The synth screen">'+
  '<span class="lab l-top">① the picture of the sound, from the top edge down</span><span class="lab l-bot">② the knob row: four names, four values in the knobs\' colours</span></div>'+
  '<figcaption>Every screen works the same way: the four values along the bottom belong to the four knobs of the same colour.</figcaption></figure>'}

const FIG={
  'power-battery-and-charging':()=>screens([['system','SYSTEM → BATTERY: the level, charging, and POWER OFF']],1),
  '3-synth-mode':()=>anatomy()+screens([['synth-t1','T1 · the sound engine'],['synth-t2','T2 · the envelope'],['synth-t3','T3 · the effect'],['synth-t4','T4 · the LFOs']]),
  'the-macro-shift--knobs-on-t1':()=>screens([['synth-t1-macro','Shift held on T1: the macro and three more settings']],1),
  'effects':()=>screens([['synth-t3','T3 · the slot\'s effect (T3 again turns it off or on)'],['synth-fxb','Shift + T3 · the SYNTH FX MENU: pick the effect']]),
  'lfo-1-and-lfo-2-t4':()=>screens([['synth-t4','T4 · two LFOs, in Hz'],['synth-t4-beat','T4 again · in time with the tempo, on the effect\'s own knob']]),
  'synths--presets-menu-shift--synth':()=>screens([['menu-t1','T1 · by slot: synth, preset, engine'],['menu-t2','T2 · by type: every sound, with previews']]),
  'saving-your-own-presets-shift--t1':()=>screens([['save-preset','Shift + T1 · save a preset']],1),
  'key--chords-shift--tempo':()=>screens([['key-t1','T1 · KEY: key, scale and chords'],['synth-chords','Shift + T4 in synth mode: chords on every key (a card says CHORDS · A MINOR · TRIAD)']]),
  't2-progression':()=>screens([['key-t2','T2 · PROGRESSION, written into the ENDLESS sequencer']],1),
  't3-follow-bass':()=>screens([['key-t3','T3 · FOLLOW BASS']],1),
  't4-melody':()=>screens([['key-t4','T4 · MELODY: a HOOK over two bars']],1),
  'the-engine-library-39-engines-for-16-slots':()=>'<p class="note">All the engines, as they look on T1 with their first preset.</p>'+gallery(),
  'the-engine-creator-tape-mode-shift--6-or-t4-in-the-menu':()=>screens([['ue-t1','T1 · SOURCE'],['ue-t2','T2 · SHAPE'],['ue-t3','T3 · FILTER'],['ue-t4','T4 · the four front knobs']]),
  'play-modes-glide-drift-and-velocity-shift--t2':()=>screens([['synth-play','Shift + T2 · play mode, glide, drift, velocity']],1),
  '4-drum-mode':()=>screens([['drum-t1','T1 · the kit: every pad\'s sound'],['drum-t2','T2 · the mix of the pads'],['drum-t3','T3 · the kit\'s effect (T3 again turns it off or on)'],['drum-t4','T4 · the LFOs']]),
  'note-repeat-hold-shift--pads':()=>screens([['drum-repeat','Shift + T4 in drum mode · NOTE REPEAT']],1),
  'drum-machine':()=>screens([['dm-t1','T1 · VOICE 1'],['dm-t2','T2 · VOICE 2'],['dm-t3','T3 · FILTER'],['dm-t4','T4 · STEPS'],['dm-dice','T4 again · DICE & FILL']]),
  '5-sampler':()=>screens([['sampler-t1','T1 · EDIT'],['sampler-t2','T2 · SLICE'],['sampler-t3','T3 · RECORD'],['sampler-t4','T4 · FROM TAPE']]),
  '6-tape-mode':()=>screens([['tape','The tape: four tracks, two reels, the playhead']],1),
  'tape-characters-shift--knobs':()=>screens([['tape-character','Shift + knobs · the tape\'s character'],['tape-cassette','CASSETTE'],['tape-reel','REEL'],['tape-wire','WIRE']]),
  'advanced-rec-shift--rec':()=>screens([['tape-advrec','Shift + REC · advanced recording']],1),
  'erasing-the-whole-tape-shift--tape':()=>screens([['tape-erase','Shift + TAPE · erase the tape']],1),
  'system-menu-shift--8':()=>screens([['system','BATTERY'],['system-storage','STORAGE, with the USB stick'],['system-about','ABOUT: version and updates']],2),
  'sections-shift--3':()=>screens([['tape-sections','Shift + 3 · SECTIONS']],1),
  'song-mode-t2-on-sections':()=>screens([['tape-song','T2 · SONG mode']],1),
  'motion-shift--5':()=>screens([['tape-motion','T1 · LANES: recorded knob moves'],['tape-build','T2 · BUILD']]),
  '7-mixer-mode':()=>screens([['mixer-t1','T1 · LEVEL & PAN'],['mixer-t2','T2 · MULTIBAND COMP'],['mixer-t3','T3 · EQ'],['mixer-t4','T4 · MASTER']]),
  'scene-morph-shift--t4-in-mixer-mode':()=>screens([['mixer-morph','SCENE MORPH']],1),
  'mixer-bank-b-shift--mixer':()=>screens([['mixerb-t1','T1 · SENDS'],['mixerb-t2','T2 · SIDECHAIN'],['mixerb-t3','T3 · BOUNCE'],['mixerb-t4','T4 · EXPORT']]),
  '8-sequencers':()=>screens([['seq-t1','T1 · CHAIN'],['seq-t2','T2 · PATTERN (here with a melody from KEY & CHORDS)'],['seq-t3','T3 · ARP'],['seq-t4','T4 · ENDLESS (here with a progression)'],['seq-bus','T1 again · BUS, four notes aboard'],['seq-frogs','T3 again · FROGS, on four notes']]),
  '9-fx-rack':()=>screens([['fx-a','FX bank A'],['fx-b','FX bank B']]),
  'the-fx-menu-shift--fx':()=>screens([['fx-menu','Shift + FX · pick the effect in each slot']],1),
  'live-fx-hold-18':()=>screens([['fx-live','Holding 2 on the FX screen']],1),
  '10-tempo-count-in-quantize-and-feel':()=>screens([['tempo','The tempo screen'],['tempo-shift','With Shift: swing, beats, snap, metronome']]),
  'feel-t2-on-the-tempo-screen':()=>screens([['tempo-feel','T2 · FEEL']],1),
  '13-saving-and-exporting':()=>screens([['mixerb-t4','Shift + MIXER, T4 · EXPORT to the USB stick'],['system-storage','SYSTEM → STORAGE · the USB stick']]),
  'projects-shift--7':()=>screens([['projects','Shift + 7 in tape mode · PROJECTS']],1),
  'start-here':()=>screens([['help','The HELP key: what every key does on the screen you are on']],1),
};

/* ───────── the hand-written chapters ───────── */
const TOUR=[['1','Press PLAY','The demo song plays from the tape: drums, bass, pads and a lead, on four tracks.'],
  ['2','Press MIXER','The four tracks, one colour each: blue, green, yellow, red.'],
  ['3','Turn the blue knob','The four knobs change the four coloured values. Here: track 1\'s level, one click at a time.'],
  ['4','Press SYNTH, play some keys','The keyboard is set to the song\'s key, A minor, so every note fits.'],
  ['5','Press T2','T1–T4 pick the page. 1–8, and Shift + 1–8, pick the sound.'],
  ['6','Press TAPE','T1–T4 pick the track. REC records on it.'],
  ['7','Press FX, then hold 2','The master effects, and a live beat repeat on the song.'],
  ['8','Press any key','Where to find help, and how to start your own song.']];
const firstStart=()=>`
<section class="chapter" id="first-start"><div class="ch-head ch-o"><span class="ch-n">0</span><h2>First start${mk('first-start')}</h2></div>
<p class="lead">From the box to playing your own sounds over a song in ten minutes. The first time you switch KS-1 on, it makes a demo song and walks you through the keys with a short tour.</p>

<h3 id="what-you-need">What you need</h3>
<div class="cards">
<div class="card c-b"><b>Charge</b><span>A USB-C charger. A full battery plays for about 6 hours, and you can play while it charges.</span></div>
<div class="card c-g"><b>Sound</b><span>The speaker is built in. For headphones or a sound system, use the OUT socket on the left side.</span></div>
<div class="card c-w"><b>A USB stick</b><span>Optional: for exporting WAV files, backing up projects and loading samples.</span></div>
<div class="card c-o"><b>More gear</b><span>Optional: a microphone is built in; another instrument goes into IN; USB MIDI gear connects to USB-C.</span></div>
</div>

<h3 id="charge-it">1 · Charge it</h3>
<p>Plug a USB-C charger into the port in the back. The charge light next to it is on while the battery charges. Once KS-1 is on, SYSTEM → BATTERY shows the charge and whether it is charging, and below 15% a card with a red edge warns you.</p>

<h3 id="switch-it-on">2 · Switch it on</h3>
<p>Slide the switch in the right side to <b>ON</b>. KS-1 starts with the sound ready. The very first time, it makes a <b>demo song</b> with its own sounds on the four tape tracks, in a project called DEMO SONG: drums on track 1, bass on 2, pads on 3 and a lead on 4, in A minor at 108 BPM. The tape screen shows it, and the tour starts at the bottom of the screen. Every time after that, KS-1 opens straight into the project you were in.</p>
${screens([['start-01-tour1','The tape screen with the demo song, and the first step of the tour. The key to press blinks red.']],1)}

<h3 id="the-tour">3 · The guided tour</h3>
<p>Eight steps, each pointing at one key or knob: its light blinks red. Use it and the tour moves on. <b>Shift + STOP</b> ends the tour; <b>SYSTEM → ABOUT → GUIDED TOUR</b> starts it again.</p>
<div class="tour">${TOUR.map(([n,t,d],i)=>{const f=i===7?'start-09-tourend':'start-0'+(i+2)+'-tour'+(i+2);
  return`<div class="step"><div class="st-txt"><span class="st-n c-${C[i%4]}">${n}</span><b>${t}</b><p>${d}</p></div>${fig(f+'.png',i===7?'The end of the tour: where to find help.':'After step '+n+'.','scr')}</div>`}).join('')}</div>

<h3 id="the-one-rule">4 · The one rule: colours</h3>
<p>KS-1 has four knobs: <b class="t-b">blue</b>, <b class="t-g">green</b>, <b class="t-w">yellow</b> and <b class="t-o">red</b>. On every screen, the four values along the bottom are drawn in the same four colours, and each knob changes the value of its colour. The knobs click as they turn: one click is one step. Hold <b>Shift</b> and they change four more values, shown while you hold it. Press a knob to <b>push</b> it: it puts the value back to its default, or does the knob's action, such as SAVE.</p>
${anatomy()}

<h3 id="switch-it-off">5 · Switch it off</h3>
<p>In tape mode press <b>Shift + 8</b> for the system menu. It opens on <b>BATTERY</b>: turn the green knob to <b>POWER OFF</b> and push the yellow knob twice. KS-1 saves everything, shows SAVED and shuts down; then slide the switch to OFF. The switch on its own cuts the power at once, so use POWER OFF first.</p>

<h3 id="where-next">6 · Where next</h3>
<div class="cards">
<a class="card c-b" href="#14-your-first-song-in-10-steps"><b>Make a song</b><span>Your first song in 10 steps: a beat, a bassline, chords, a lead, a mix and a WAV file.</span></a>
<a class="card c-g" href="#1-the-device-at-a-glance"><b>Learn the keys</b><span>The device at a glance, and every key combination.</span></a>
<a class="card c-w" href="#start-here"><b>Shortcuts to good sounds</b><span>Starters, sounds by type, no-wrong-notes mode, undo.</span></a>
<a class="card c-o" href="#15-troubleshooting"><b>Something's wrong?</b><span>No sound, odd notes, a bass that plays by itself: troubleshooting.</span></a>
</div>
<div class="tip"><b>The HELP key is always there.</b> Press <b>HELP</b> (the <b>?</b> key under the volume knob) on any screen to see what every key does there. Hold it to peek. <b>Shift + HELP</b> opens the controls card.</div>
</section>`;

const conventions=`<div class="conv"><h3>How to read this guide</h3><ul>
<li><b>SYNTH</b>, <b>T1</b>, <b>REC</b>: keys on KS-1, in capitals as they are printed.</li>
<li><b>Shift + 7</b>: hold SHIFT and press 7.</li>
<li><b class="t-b">Blue</b> · <b class="t-g">green</b> · <b class="t-w">yellow</b> · <b class="t-o">red</b>: the four knobs, and the values of the same colour on screen.</li>
<li><b>Turn</b> a knob: one click is one step. <b>Push</b> a knob: press it down.</li>
<li>The pictures are KS-1's real screens.</li></ul></div>`;

/* ───────── assemble ───────── */
const L=md.split('\n');let start=L.findIndex(l=>/^## /.test(l));
const intro=blocks(L.slice(1,start)).filter(b=>b.t==='p').map(b=>({...b,s:b.s.replace(/\s*This guide also comes as an illustrated page.*$/,'')}));  // the paragraph under the title, less the line that points here
const B=blocks(L.slice(start)).filter((b,i,a)=>!(b.t==='p'&&b.s==='**Contents**')&&!(b.t==='list'&&a[i-1]&&a[i-1].t==='p'&&a[i-1].s==='**Contents**'));
const toc=[];let chap=-1,open=false,pendingFig=null;
const ctx={heading(b){const id=slug(b.s),txt=inline(b.s.replace(/^\d+\.\s+/,''));let h='';
  if(b.n===2){const m=b.s.match(/^(\d+)\.\s/),n=m?m[1]:'';chap++;toc.push({id,t:b.s.replace(/^\d+\.\s+/,''),n,sub:[]});
    h=(open?'</section>':'')+'<section class="chapter" id="'+id+'"><div class="ch-head ch-'+C[(chap+1)%4]+'">'+(n?'<span class="ch-n">'+n+'</span>':'<span class="ch-n ch-dot">●</span>')+'<h2>'+txt+mk(id)+'</h2></div>';open=true}
  else{if(b.n===3&&toc.length)toc[toc.length-1].sub.push({id,t:b.s});h='<h'+b.n+' id="'+id+'">'+txt+mk(id)+'</h'+b.n+'>'}
  return h+(FIG[id]?'<!--FIG:'+id+'-->':'')}};
let body=render(B,ctx)+(open?'</section>':'');
// a heading's figures go after the first paragraph or table under it
body=body.replace(/<!--FIG:([^>]+)-->([\s\S]*?)(<\/p>|<\/table><\/div>|<\/ul>|<\/ol>|(?=<h[2-4] )|(?=<section)|(?=<\/section>))/g,(m,id,mid,end)=>mid+end+FIG[id]());
// in print, a section starts on a new page once the page before it is about half full (more room, easier reading)
const paginate=h=>{let w=0;return h.replace(/<section|<h3 |<img |<tr|<\/p>|<\/li>|[^<]+/g,m=>{
  if(m==='<section'){w=0;return m}
  if(m==='<h3 '){const pb=w>1500;if(pb)w=0;return pb?'<h3 class="pb" ':m}
  if(m==='<img ')w+=900;else if(m==='<tr')w+=110;else if(m==='</p>'||m==='</li>')w+=60;else w+=m.length;return m})};
body=paginate(body);
const missing=Object.keys(FIG).filter(id=>!body.includes('id="'+id+'"'));if(missing.length)console.warn('figures with no heading:',missing.join(', '));

const pg=id=>MARK?'<span class="pg">000</span>':TOC&&TOC[id]?'<span class="pg">'+TOC[id]+'</span>':'';
const tocHtml='<nav class="toc"><h2>Contents</h2><ol><li><a href="#first-start"><span class="tn">0</span>First start</a>'+pg('first-start')+'</li>'+toc.map(c=>'<li><a href="#'+c.id+'"><span class="tn">'+(c.n||'●')+'</span>'+esc(c.t)+'</a>'+pg(c.id)+(c.sub.length?'<ul>'+c.sub.map(s=>'<li><a href="#'+s.id+'">'+inline(s.t)+'</a>'+pg(s.id)+'</li>').join('')+'</ul>':'')+'</li>').join('')+'</ol></nav>';
const side='<aside class="side"><a class="brand" href="#top">KS-1 <span>guide</span></a><a class="dl" href="KS-1-guide.pdf" download>Download PDF ↓</a><ol><li><a href="#first-start">0 · First start</a></li>'+toc.map(c=>'<li><a href="#'+c.id+'">'+(c.n?c.n+' · ':'')+esc(c.t)+'</a></li>').join('')+'</ol></aside>';
const today=new Date().toISOString().slice(0,10);

const html=`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>KS-1 Guide · KESSA-ONE</title><meta name="description" content="The complete guide to the KS-1 (KESSA-ONE), the open-source synth, drum machine, sampler and 4-track tape recorder in one portable instrument.">
<style>${fs.readFileSync(path.join(__dirname,'guide.css'),'utf8')}</style></head>
<body id="top">${side}<main>
<header class="cover">
  <div class="cv-top"><span>KS-1 Guide</span><span>${today}</span></div>
  <h1>KS-1<span>KESSA-ONE</span></h1>
  <p class="cv-sub">The open-source synthesizer: a synth, drum machine, sampler and 4-track tape recorder in one portable instrument.</p>
  <div class="cv-bar"><i class="b"></i><i class="g"></i><i class="w"></i><i class="o"></i></div>
  <div class="cv-foot"><span>Designed and built by Snow Bayles · 2026</span><a class="dl screen" href="KS-1-guide.pdf" download>Download the PDF ↓</a></div>
</header>
${tocHtml}
<section class="chapter intro"><div class="ch-head ch-b"><span class="ch-n ch-dot">●</span><h2>About this guide</h2></div>
${intro.map(b=>'<p>'+inline(b.s)+'</p>').join('')}
<p>It covers everything: charging and the first start, the guided tour, the device and its keys, every mode, menu and screen, and a step-by-step first song. The pictures are KS-1's real screens.</p>${conventions}</section>
${paginate(firstStart())}
${body}
<footer class="end"><div class="cv-bar"><i class="b"></i><i class="g"></i><i class="w"></i><i class="o"></i></div><p>KS-1 · KESSA-ONE · designed and built by Snow Bayles · 2026</p><p class="screen"><a href="KS-1-guide.pdf" download>Download this guide as a PDF</a></p></footer>
</main>
<script>/* highlight the chapter you are reading in the side bar */
(()=>{const L=[...document.querySelectorAll('.side ol a')],M=new Map(L.map(a=>[a.getAttribute('href').slice(1),a]));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){L.forEach(a=>a.classList.remove('on'));const a=M.get(e.target.id);a&&a.classList.add('on')}}),{rootMargin:'-20% 0px -75% 0px'});
document.querySelectorAll('section.chapter[id]').forEach(s=>io.observe(s))})();</script>
</body></html>`;
fs.writeFileSync(path.join(G,'index.html'),html);
console.log('guide/index.html',(html.length/1024).toFixed(0)+' KB,',toc.length+1,'chapters,',(html.match(/<img /g)||[]).length,'pictures')
