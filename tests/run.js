// Runs every test: node tests/run.js (or only some: node tests/run.js tape). Needs Playwright with its Chromium.
// Each file opens its own browser; they run side by side, one processor left free so the sound keeps its timing.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const only=process.argv.slice(2),all=fs.readdirSync(__dirname).filter(f=>f.endsWith('.test.js')).filter(f=>!only.length||only.some(o=>f.includes(o)));
all.sort((a,b)=>/cards/.test(b)-/cards/.test(a));   // the longest first
const jobs=[['index.html is built from src/',[path.join(__dirname,'..','tools','build.js'),'--check']],...all.map(f=>[f,[path.join(__dirname,f)]])],bad=[];
const run=([name,args])=>new Promise(res=>{const t=Date.now(),out=[],c=spawn(process.execPath,args),k=setTimeout(()=>{out.push('took more than 5 minutes\n');c.kill()},300000);
  c.stdout.on('data',d=>out.push(d));c.stderr.on('data',d=>out.push(d));
  c.on('close',code=>{clearTimeout(k);console.log('\n── '+name+'\n'+out.join('').trimEnd()+'\n'+(code===0?'passed':'FAILED')+' in '+((Date.now()-t)/1000).toFixed(0)+' s');if(code!==0)bad.push(name);res()})});
(async()=>{const n=Math.max(1,os.cpus().length-1);await Promise.all(Array.from({length:n},async()=>{while(jobs.length)await run(jobs.shift())}));
  console.log(bad.length?'\nFAILED: '+bad.join(', '):'\nall passed');process.exit(bad.length?1:0)})();
