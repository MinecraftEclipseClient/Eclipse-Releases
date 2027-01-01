import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const check = fileURLToPath(new URL('./verify.mjs',import.meta.url));
test('checks exact artifact inventory, URL, release tag and hashes', async t => {
  const directory = await mkdtemp(join(tmpdir(),'eclipse-release-contract-'));
  t.after(() => rm(directory,{force:true,recursive:true}));
  const installer = 'Eclipse Client_0.1.3_x64-setup.exe';
  const signature = 'Zml4dHVyZQ==';
  const manifest = { version:'0.1.3',notes:'Fixture',pub_date:'2026-01-01T00:00:00Z',platforms:{
    'windows-x86_64':{signature,url:'https://github.com/MinecraftEclipseClient/Eclipse-Releases/releases/download/launcher-v0.1.3/'+encodeURIComponent(installer)},
  }};
  const files = new Map([
    [installer,'isolated installer inventory fixture'],[installer+'.sig',signature],
    ['latest.json',JSON.stringify(manifest)],['release-notes.md','Fixture'],
  ]);
  const hashes=[];
  for(const [name,value] of files){
    await writeFile(join(directory,name),value);
    hashes.push(createHash('sha256').update(value).digest('hex')+'  '+name);
  }
  await writeFile(join(directory,'SHA256SUMS.txt'),hashes.join('\n'));
  const invoke = tag => spawnSync(process.execPath,[check,directory,tag],{encoding:'utf8'});
  assert.equal(invoke('launcher-v0.1.3').status,0);
  assert.match(invoke('launcher-v0.1.4').stderr,/Release tag/);
  const extra=join(directory,'should-not-be-published.log');
  await writeFile(extra,'unexpected fixture');
  assert.match(invoke('launcher-v0.1.3').stderr,/Unexpected release asset set/);
  await rm(extra);
  await writeFile(join(directory,installer),'different fixture bytes');
  assert.match(invoke('launcher-v0.1.3').stderr,/Checksum mismatch/);
});
