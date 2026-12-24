// Builds the app: node tools/build.js
// Joins src/index.html, src/css/*.css and src/js/*.js (in the order of their numbers) into the one file index.html.
// Nothing is changed or minified: the parts are only put one after the other, so line by line it is the same code.
//   node tools/build.js --check   builds nothing: says whether index.html matches src/ (the tests run it)
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..'),SRC=path.join(ROOT,'src'),OUT=path.join(ROOT,'index.html');
const num=f=>parseInt(f,10);
const parts=(dir,ext)=>fs.readdirSync(path.join(SRC,dir)).filter(f=>f.endsWith(ext)).sort((a,b)=>num(a)-num(b)||(a<b?-1:1)).map(f=>path.join(SRC,dir,f));
function build(){
  const js=parts('js','.js'),css=parts('css','.css');
  for(const f of js)try{new vm.Script(fs.readFileSync(f,'utf8'),{filename:path.relative(ROOT,f)})}catch(e){console.error(e.stack.split('\n').slice(0,5).join('\n'));process.exit(1)}   // each part has to be whole statements
  const all=l=>l.map(f=>fs.readFileSync(f,'utf8')).join('').replace(/\n$/,'');
  return fs.readFileSync(path.join(SRC,'index.html'),'utf8').replace('@@css@@',()=>all(css)).replace('@@js@@',()=>all(js))}
module.exports={build};
if(require.main===module){const html=build();
  if(process.argv.includes('--check')){const same=fs.existsSync(OUT)&&fs.readFileSync(OUT,'utf8')===html;
    console.log(same?'index.html matches src/':'index.html does not match src/: change the files in src/ and run node tools/build.js');process.exit(same?0:1)}
  fs.writeFileSync(OUT,html);console.log('index.html',(html.length/1024).toFixed(0)+' KB from',parts('js','.js').length,'scripts and',parts('css','.css').length,'style sheets')}
