// Makes guide/WEB-1-guide.pdf (A4) from the guide page: node guide/tools/pdf.js
// Two passes: the first finds the page of every heading, the second prints them in the contents. Needs pdftotext (poppler) and Python with pypdf.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'../..'),G=path.join(ROOT,'guide'),OUT=path.join(G,'WEB-1-guide.pdf'),TMP=path.join(G,'_pass1.pdf');
const MIME={'.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'};
const build=env=>execFileSync('node',[path.join(__dirname,'build.js')],{env:{...process.env,...env},stdio:'inherit'});
const foot='<div style="width:100%;font:7.5px \'JetBrains Mono\',monospace;color:#7b7e85;padding:0 15mm;display:flex;justify-content:space-between;letter-spacing:.12em"><span>WEB-1 GUIDE</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>';
async function pdf(file){const b=await chromium.launch(),p=await b.newPage();
  await p.route('http://localhost:8780/**',r=>{const f=path.join(G,decodeURIComponent(new URL(r.request().url()).pathname));
    if(!f.startsWith(G)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MIME[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await p.goto('http://localhost:8780/index.html',{waitUntil:'load'});await p.evaluate(()=>{document.querySelectorAll('img[loading]').forEach(i=>i.loading='eager')});
  await p.waitForFunction(()=>[...document.images].every(i=>i.complete),null,{timeout:60000});await p.emulateMedia({media:'print'});
  await p.pdf({path:file,format:'A4',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:foot,outline:true,tagged:true});await b.close()}
(async()=>{
  build({GUIDE_MARK:'1'});await pdf(TMP);
  const pages=execFileSync('pdftotext',['-enc','UTF-8',TMP,'-']).toString().split('\f'),map={};
  pages.forEach((t,i)=>{for(const m of t.matchAll(/@@(.+?)@@/g))if(!map[m[1]])map[m[1]]=i+1});
  fs.unlinkSync(TMP);console.log('headings placed:',Object.keys(map).length,'· pages:',pages.length-1);
  build({GUIDE_PAGES:JSON.stringify(map)});await pdf(OUT);execFileSync('python3',[path.join(__dirname,'darken.py'),OUT]);  // dark margins (needs pypdf)
  console.log('guide/WEB-1-guide.pdf',(fs.statSync(OUT).size/1048576).toFixed(1)+' MB')})().catch(e=>{console.error(e);process.exit(1)});
