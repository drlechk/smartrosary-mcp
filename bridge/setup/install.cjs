// One interactive, per-user install. No firmware, browser or networking actions.
const fs=require('node:fs');
const {join,resolve,dirname}=require('node:path');
const {homedir}=require('node:os');
const {spawnSync}=require('node:child_process');
const readline=require('node:readline/promises');
const home=resolve(process.env.CODEX_HOME || join(homedir(),'.codex'));
const name='smartrosary-webmcp';
const skill=join(home,'skills',name);
const version=fs.readFileSync(join(__dirname,'version.txt'),'utf8').trim();
const german=/^de/i.test(process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale);
const say=(de,en)=>german?de:en;
const bundle=join(home,'smartrosary-bridge',version);
function codex(...args){
  if(process.platform==='win32'){
    const npmCLI=join(process.env.APPDATA||homedir(),'npm','node_modules','@openai','codex','bin','codex.js');
    if(fs.existsSync(npmCLI))return spawnSync(process.execPath,[npmCLI,...args],{encoding:'utf8'});
  }
  return spawnSync('codex',args,{encoding:'utf8'});
}
async function install(){
  if(!/^\d+\.\d+\.\d+$/.test(version) || parseInt(process.versions.node)<22)throw Error('Node.js 22+ required. https://nodejs.org/');
  if(codex('--version').status!==0)throw Error('Codex CLI required. https://developers.openai.com/codex/cli/');
  const listed=codex('mcp','list','--json');
  if(listed.status!==0)throw Error('Codex MCP unavailable');
  const current=JSON.parse(listed.stdout).find(m=>m.name==='smartrosary');
  if(current && !current.transport?.args?.some(p=>resolve(p).startsWith(dirname(bundle)+require('node:path').sep) && p.endsWith('server.mjs')))
    throw Error('A different MCP configuration called smartrosary already exists.');
  console.log('Smart Rosary '+version+'  ·  Codex');
  console.log(say('Installiert oder aktualisiert den Skill und die lokale MCP-Brücke für dein Benutzerkonto.','Installs or updates the skill and the local MCP bridge for your user account.'));
  console.log(home);
  const prompt=readline.createInterface({input:process.stdin,output:process.stdout});
  let answer;
  try{answer=await prompt.question(say('Mit Eingabe installieren, mit N abbrechen. ','Press Enter to install or N to cancel. '));}
  finally{prompt.close();}
  if(answer.trim()!=='')return;
  const stamp=String(Date.now());
  const target=join(dirname(bundle),version+'-'+stamp);
  fs.mkdirSync(target,{recursive:true});
  for(const file of ['server.mjs','LICENSE','NOTICE.txt'])fs.copyFileSync(join(__dirname,file),join(target,file));
  const backup=join(target,'previous-skill');
  const next=join(target,'new-skill');
  fs.cpSync(join(__dirname,name),next,{recursive:true});
  fs.mkdirSync(dirname(skill),{recursive:true});
  const old=fs.existsSync(skill);
  if(old)fs.renameSync(skill,backup);
  let moved=false;
  try{
    fs.renameSync(next,skill);
    moved=true;
    const added=codex('mcp','add','smartrosary','--',process.execPath,join(target,'server.mjs'));
    if(added.status!==0)throw Error('Codex could not register Smart Rosary.');
  }catch(error){
    if(moved)fs.renameSync(skill,next);
    if(old)fs.renameSync(backup,skill);
    throw error;
  }
  console.log(say('Fertig. Öffne eine neue Codex-Sitzung und bitte um smartrosary_pair.','Done. Open a new Codex session and ask for smartrosary_pair.'));
  console.log('https://drlechk.github.io/smartrosary-howto/howto/dashboard.html#webmcp-skill');
}
install().catch(error=>{console.error(error.message);process.exitCode=1;});
