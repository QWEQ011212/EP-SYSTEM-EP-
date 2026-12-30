'use strict';
// EP public source runner. No shell interpolation, lifecycle downloads or remote credentials.
const fs=require('node:fs'), path=require('node:path'), os=require('node:os'), crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');
const base=__dirname, version='2.0.1';
const output=path.join(base,'EP-Workspace');
const metadata=JSON.parse(fs.readFileSync(path.join(base,'ep-files.json'),'utf8'));
const digest=buf=>crypto.createHash('sha256').update(buf).digest('hex');
const read=filename=>{
  if(!/^[^/\\]+$/.test(filename)||['.','..'].includes(filename))throw Error('Invalid file name');
  const p=path.join(base,filename);
  if(!fs.lstatSync(p).isFile())throw Error('Missing local file: '+filename);
  const buf=fs.readFileSync(p);
  if(!metadata.files[filename]||digest(buf)!==metadata.files[filename])throw Error('Integrity check failed: '+filename);
  return buf;
};
const rootVersion=digest(Buffer.from(JSON.stringify(metadata)));
function extract(directory,name){
 const file=path.join(base,name);
 read(name);
 const win=process.platform==='win32', mac=process.platform==='darwin';
 const cmd=win ? path.join(process.env.SystemRoot,'System32','tar.exe') : mac?'/usr/bin/tar':'unzip';
 const args=mac||win?['-xf',file,'-C',directory]:['-q',file,'-d',directory];
 const result=spawnSync(cmd,args,{stdio:'inherit',shell:false,windowsHide:true});
 if(result.status!==0)throw Error('Cannot open '+name+'. Use the system archive tool on macOS or Windows 10/11. Linux requires unzip.');
}
function assemble(){
 if(fs.existsSync(output)){
  if(!fs.lstatSync(output).isDirectory()||!fs.existsSync(path.join(output,'verified.txt'))||fs.readFileSync(path.join(output,'verified.txt'),'utf8')!==rootVersion)
    throw Error('EP-Workspace already exists with a different version. Rename it first. It will not be overwritten.');
  return;
 }
 const tmp=fs.mkdtempSync(path.join(base,'.ep-unpack-'));
 try{
  extract(tmp,metadata.core);
  const media=path.join(tmp,'build','shared','media');
  fs.mkdirSync(media,{recursive:true});
  const seen=new Set();
  for (const [source,label] of Object.entries(metadata.frames)){
   const text=read(source).toString('utf8').trim(),prefix='window.'+label+'=';
   if(!text.startsWith(prefix)||!text.endsWith(';'))throw Error('Invalid training frame collection');
   const data=JSON.parse(text.slice(prefix.length,-1));
   for(const [k,raw] of Object.entries(data)){
    if(!/^b[0-9]+\.jpg$/.test(k)||seen.has(k))throw Error('Unexpected image ID');
    const buf=Buffer.from(raw,'base64');
    if (buf[0]!==255||buf[1]!==216)throw Error('Invalid JPEG');
    fs.writeFileSync(path.join(media,k),buf,{flag:'wx'});seen.add(k);
   }
  }
  if(seen.size!==212)throw Error('Incomplete training scenes');
  for(const [file,k] of Object.entries(metadata.movies)){
    if(!/^b[0-9]+\.mp4$/.test(k))throw Error('Unexpected clip ID');
    fs.writeFileSync(path.join(media,k),read(file),{flag:'wx'});
  }
  if(fs.readdirSync(media).length!==220)throw Error('Missing video clips');
  fs.writeFileSync(path.join(tmp,'verified.txt'),rootVersion,{flag:'wx'});
  fs.renameSync(tmp,output);
  console.log('EP Training '+version+' · 212 images and 8 offline movies ready');
 }finally{if(fs.existsSync(tmp))fs.rmSync(tmp,{recursive:true,force:true})}
}
function start(){
 const major=parseInt(process.versions.node,10);
 if(major<24)throw Error('Please install Node.js 24 LTS or later.');
 if(metadata.version!==version)throw Error('Mismatched release manifest');
 if(process.argv.includes('--check')){
   for(const name of Object.keys(metadata.files))read(name);
   console.log('EP '+version+': SHA-256 matched for '+Object.keys(metadata.files).length+' files.');
   return;
 }
 assemble();
 if(process.argv.includes('--prepare'))return;
 const entry=path.join(output,'build','desktop','main.cjs');
 if(!fs.existsSync(entry))throw Error('EP workspace missing. Start with a clean source directory.');
 for(const dep of ['express','@electric-sql/pglite','pg']){
  try{require.resolve(dep,{paths:[path.dirname(entry)]})}catch{throw Error('Install dependencies first with npm ci --omit=dev --ignore-scripts');}
 }
 if(process.argv.slice(2).length)throw Error('Use npm start, npm run check or npm run unpack.');
 require(entry);
}
try{start()}catch(e){console.error('EP Training: '+e.message);process.exitCode=1}
