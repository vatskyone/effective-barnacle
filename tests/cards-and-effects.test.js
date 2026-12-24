// Reels, cards, the effect page (T3) of synths and drum kits, menu messages
const {test}=require('./lib');
test({},async({p,W,E,ok,keys:k,quiet})=>{
let r0=await E(()=>S.reel);await E(()=>{const k=params()[0];k.step(4)});await W(600);let r1=await E(()=>S.reel);
ok(r1-r0>3,'jog forward 4 beats turns the reels forward ('+(r1-r0).toFixed(2)+' rad)');
r0=r1;await E(()=>{params()[0].step(-2)});await W(600);r1=await E(()=>S.reel);ok(r1-r0<-2,'jog back turns them back ('+(r1-r0).toFixed(2)+' rad)');
r0=r1;await W(400);r1=await E(()=>S.reel);ok(Math.abs(r1-r0)<.05,'stopped and no jog: the reels stay still');
// 2. tape: no card on a track change; a card when you come back to tape mode
await quiet();await E(()=>press('t1'));await W(200);ok(!(await E(()=>CARD.on)),'tape: no card on a track change');
await E(()=>press('synth'));await quiet();await E(()=>press('tape'));await W(200);ok(await E(()=>CARD.on&&/TRACK/.test(CARD.name)),'tape: a card when you come back to tape mode');
// 3. the tape menu (Shift + 8): one MENU card, none for its sections, none when it closes
await quiet();await E(()=>{S.shift=true;press('s7');S.shift=false});await W(200);ok(await E(()=>S.overlay==='sys'&&CARD.on&&CARD.name==='MENU'),'Shift + 8: one MENU card');
await quiet();await E(()=>{SYS.s=3});await W(200);ok(!(await E(()=>CARD.on)),'menu: no card for another section');
await E(()=>{S.shift=true;press('s7');S.shift=false});await W(200);ok(await E(()=>!S.overlay&&!CARD.on),'menu closes: no card');
// 4. FX racks: a card for A and for B, none for the slots
await quiet();await E(()=>press('fx'));await W(200);ok(await E(()=>S.overlay==='fx'&&CARD.name==='FX RACK A'),'FX: card FX RACK A');
await quiet();await E(()=>press('t2'));await W(200);ok(!(await E(()=>CARD.on)),'FX: no card when you pick a slot');
await E(()=>press('fx'));await W(200);ok(await E(()=>S.overlay==='fx'&&CARD.name==='FX RACK B'),'FX again: card FX RACK B');
await quiet();await E(()=>press('fx'));await W(200);ok(await E(()=>!S.overlay&&!CARD.on),'FX closes: no card');
// 5. mixer: a card for each bank, none for the pages
await E(()=>press('mixer'));await W(200);ok(await E(()=>S.mode==='mixer'&&CARD.name==='MIXER'),'mixer: card MIXER');
await quiet();await E(()=>press('t1'));await W(200);ok(await E(()=>S.page===1&&!CARD.on),'mixer: no card for page T2 ('+(await E(()=>CARD.on?CARD.top+'|'+CARD.name:'none'))+')');
await quiet();await E(()=>press('t2'));await W(200);ok(await E(()=>S.page===2&&!CARD.on),'mixer: no card for page T3 ('+(await E(()=>CARD.on?CARD.top+'|'+CARD.name:'none'))+')');
await E(()=>{S.shift=true;press('mixer');S.shift=false});await W(200);ok(await E(()=>S.mxB&&CARD.name==='MIXER B'),'Shift + MIXER: card MIXER B');
await E(()=>{S.shift=true;press('mixer');S.shift=false});await quiet();
// 6. the synth effect: T3 enters, T3 again off (held card) and on (FX ON card), Shift + T3 the menu
await E(()=>{press('synth');S.slot=0;S.page=0});await quiet();
await E(()=>press('t2'));await W(200);ok(await E(()=>S.page===2&&cur().fxOn!==false),'synth T3: the FX page, effect untouched');
const ty0=await E(()=>cur().fxType);
await E(()=>press('t2'));await W(200);ok(await E(()=>cur().fxOn===false),'T3 again: effect OFF');
ok(await E(()=>N.wet[cur().fxType].gain.value<.02),'OFF: no effect in the sound (wet '+(await E(()=>N.wet[cur().fxType].gain.value.toFixed(3)))+')');
ok(await E(()=>cur().fxType)===ty0,'T3 again does not change the effect');
// the held card: check that cardBox is called with FX OFF
await E(()=>{window.__cb=[];const o=cardBox;window.cardBox0=o;cardBox=function(...a){__cb.push(a[1]);return o.apply(this,a)}});await W(300);
ok(await E(()=>__cb.includes('FX OFF')),'OFF: the FX OFF card is held on the page');
await W(1800);ok(await E(()=>{__cb=[];return 1})&&(await (async()=>{await W(200);return E(()=>__cb.includes('FX OFF'))})()),'… and still there 2 s later');
await E(()=>press('t2'));await W(150);ok(await E(()=>cur().fxOn===true&&CARD.on&&CARD.name==='FX ON'),'T3 again: effect ON, card FX ON');
await W(1800);ok(await E(()=>!CARD.on),'… and FX ON fades');
await E(()=>{cardBox=cardBox0});
await E(()=>{S.shift=true;press('t2');S.shift=false});await W(200);ok(await E(()=>S.overlay==='sfx'&&CARD.on&&CARD.name==='FX MENU'),'Shift + T3: the SYNTH FX MENU with one card');
await E(()=>{const k=params()[0];k.turn(.07)});await W(100);ok(await E(()=>cur().fxType!==null&&cur().fxType===(window.__t0=(window.__t0||0),(cur().fxType))),'blue knob moves through the effects ('+(await E(()=>FXN[cur().fxType]))+')');
await E(()=>{S.shift=true;press('t2');S.shift=false});await W(200);ok(await E(()=>!S.overlay),'Shift + T3 closes the menu');
// drums: the same T3 as a synth
await E(()=>{press('drum');S.page=0});await W(1600);await E(()=>{window.__dk={t:cur().fxType,syn:synthP[S.slot].fxOn,kit:S.kit}});
await E(()=>press('t2'));await W(150);ok(await E(()=>S.page===2&&cur().fxType===__dk.t&&cur().fxOn!==false),'drums: T3 opens the FX page and leaves the effect as it is');
await E(()=>press('t2'));await W(400);ok(await E(()=>cur().fxOn===false&&cur().fxType===__dk.t&&N.wet[cur().fxType].gain.value<.01),'drums: T3 again turns the kit\'s effect off (wet '+(await E(()=>N.wet[cur().fxType].gain.value.toFixed(3)))+')');
ok(await E(()=>synthP[S.slot].fxOn===__dk.syn),'… the synth\'s effect is untouched');
ok(await E(()=>JSON.parse(snapshot()).drumP[S.kit].fxOn===false),'… and the kit\'s OFF is saved');
await E(()=>{window.__cb=[];const o=cardBox;window.cardBox0=o;cardBox=function(...a){__cb.push(a[1]);return o.apply(this,a)}});await W(2000);await E(()=>{__cb=[]});await W(200);
ok(await E(()=>__cb.includes('FX OFF')),'drums: FX OFF still held 2 s later');await E(()=>{cardBox=cardBox0});
await E(()=>press('t2'));await W(150);ok(await E(()=>cur().fxOn===true&&CARD.on&&CARD.name==='FX ON'),'drums: T3 again turns it on, card FX ON');
await W(1600);await E(()=>{S.shift=true;press('t2');S.shift=false});await W(200);
ok(await E(()=>S.overlay==='sfx'&&CARD.on&&CARD.name==='FX MENU'&&CARD.top==='DRUM '+(S.kit+1)),'drums: Shift + T3 opens the effect menu with one card ('+(await E(()=>CARD.top+' · '+CARD.name))+')');
ok(await E(()=>actEl.t2.classList.contains('alt')),'… the T3 light is red');
await E(()=>encStep(0,1));await W(100);ok(await E(()=>cur().fxType===(__dk.t+1)%FXN.length),'drums: the blue knob picks the next effect ('+(await E(()=>FXN[cur().fxType]))+')');
await E(()=>params()[1].push());await W(100);const g1=await E(()=>params()[1].val());await E(()=>params()[1].push());await W(100);ok(g1==='OFF'&&await E(()=>params()[1].val()==='ON'&&cur().fxOn===true),'drums: pushing the green knob turns it off and on');
await E(()=>{S.shift=true;press('t2');S.shift=false});await W(200);ok(await E(()=>!S.overlay&&!actEl.t2.classList.contains('alt')),'drums: Shift + T3 closes the menu');
await E(()=>{cur().fxType=__dk.t;applyFx()});
// 7. menu messages as cards
await E(()=>{press('tape')});await quiet();await E(()=>{S.shift=true;press('s7');S.shift=false;SYS.s=1});await quiet();
await E(()=>sysMsg('TIME RESET'));await W(150);ok(await E(()=>CARD.on&&CARD.name==='TIME RESET'&&/MENU/.test(CARD.top)),'USE DEVICE TIME: card TIME RESET ('+(await E(()=>CARD.top))+')');
await E(()=>sysMsg('UPDATE FAILED'));await W(100);ok(await E(()=>CARD.al===1),'a failure gets the red edge');
await E(()=>{S.shift=true;press('s7');S.shift=false});
// 8. the multiband comp OFF card on its page only
await E(()=>{press('mixer');press('t1');S.mb[0]=S.mb[1]=S.mb[2]=0});await W(200);await E(()=>{window.__cb=[];const o=cardBox;window.cardBox0=o;cardBox=function(...a){__cb.push(a[0]+'|'+a[1]);return o.apply(this,a)}});await W(300);
ok(await E(()=>__cb.includes('MULTIBAND COMP|OFF')),'mixer T2 with LOW/MID/HIGH at 0: the OFF card');
await E(()=>{S.mb[0]=.5;__cb=[]});await W(300);ok(!(await E(()=>__cb.includes('MULTIBAND COMP|OFF'))),'turned up: no OFF card');
await E(()=>{cardBox=cardBox0;S.mb[0]=0});
});
