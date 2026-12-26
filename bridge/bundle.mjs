import {build} from 'esbuild';
import {readFileSync, readdirSync, writeFileSync, mkdirSync, cpSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const folder='dist/Smart Rosary';
mkdirSync(folder,{recursive:true});
const result=await build({
  absWorkingDir:process.cwd(),entryPoints:['bridge/server.mjs'],bundle:true,format:'esm',platform:'node',target:'node22',
  outfile:folder+'/server.mjs',metafile:true,
  banner:{js:"import {createRequire as makeRequire} from 'node:module'; const require=makeRequire(import.meta.url);"}
});
const packages=new Set();
for(const name of Object.keys(result.metafile.inputs)){
  const match=name.match(/^(.+node_modules\/(?:@[^/]+\/)?[^/]+)/);
  if(match)packages.add(match[1]);
}
const notices=[];
for(const pkg of [...packages].sort()){
  const meta=JSON.parse(readFileSync(pkg+'/package.json'));
  const license=readdirSync(pkg).find(file=>/^licen[cs]e(\.|$)/i.test(file));
  if(!license)throw Error('Missing license for '+pkg);
  notices.push(meta.name+' '+meta.version+'\n'+readFileSync(join(pkg,license),'utf8'));
}
writeFileSync(folder+'/NOTICE.txt',notices.join('\n\n'));
const {version}=JSON.parse(readFileSync('package.json'));
writeFileSync(folder+'/version.txt',version+'\n');
for(const file of ['install.cjs','Install macOS.command','Install Windows.cmd','Start.html']){
  cpSync('bridge/setup/'+file,folder+'/'+file);
}
cpSync('LICENSE',folder+'/LICENSE');
cpSync('skills/smartrosary-webmcp.zip',folder+'/smartrosary-webmcp.zip');
execFileSync('python3',['scripts/desktop.py'],{stdio:'inherit'});
