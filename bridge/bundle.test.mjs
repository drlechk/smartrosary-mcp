import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const dir=mkdtempSync(join(tmpdir(),'smartrosary bundle '));
const folder=join(dir,'Smart Rosary');
test('the offline desktop ZIP contains the original skill and an independently runnable bridge',()=>{
  execFileSync('unzip',['-q','../dist/smartrosary-codex.zip','-d',dir]);
  assert.ok(readFileSync(join(folder,'smartrosary-webmcp.zip')).equals(readFileSync('../skills/smartrosary-webmcp.zip')));
  for(const name of ['Install macOS.command','Install Windows.cmd','Start.html','NOTICE.txt',
      'smartrosary-webmcp/agents/openai.yaml','smartrosary-webmcp/assets/smart-rosary.png'])
    assert.ok(existsSync(join(folder,name)),name);
  execFileSync(process.execPath,['--check',join(folder,'install.cjs')]);
  execFileSync('bash',['-n',join(folder,'Install macOS.command')]);
  execFileSync(process.execPath,['--test',resolve('bridge.test.mjs')],{
    env:{...process.env,NODE_TEST_CONTEXT:undefined,SMARTROSARY_TEST_SERVER:join(folder,'server.mjs')}
  });
});
