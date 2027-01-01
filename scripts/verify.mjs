import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const directory = process.argv[2] ?? '.';
const repository = 'https://github.com/MinecraftEclipseClient/Eclipse-Releases/releases/download/';
const read = file => readFile(join(directory,file));
const manifest = JSON.parse(await read('latest.json'));
if (!/^\d+\.\d+\.\d+$/.test(manifest.version) || !Number.isFinite(Date.parse(manifest.pub_date))) throw Error('Invalid manifest version or date');
const tag = 'launcher-v' + manifest.version;
if (process.argv[3] && process.argv[3] !== tag) throw Error('Release tag does not match package version');
const target = manifest.platforms?.['windows-x86_64'];
const files = await readdir(directory);
const names = files.filter(name => name.endsWith('.exe'));
if (names.length !== 1 || !/^[\w. -]+\.exe$/.test(names[0])) throw Error('Expected the single NSIS bundler executable');
const [installer] = names;
const expected = [installer, installer + '.sig', 'latest.json', 'release-notes.md'];
if (files.length !== expected.length + 1 || !files.includes('SHA256SUMS.txt') || !expected.every(name => files.includes(name))) {
  throw Error('Unexpected release asset set');
}
const signature = (await read(installer+'.sig')).toString('utf8').trim();
if (target?.url !== repository+tag+'/'+encodeURIComponent(installer) || target.signature !== signature || !signature ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(signature)) throw Error('Manifest, package URL or signature mismatch');
const notes = (await read('release-notes.md')).toString('utf8').trim();
if (!notes || notes !== manifest.notes) throw Error('Release notes mismatch');
const checksums = (await read('SHA256SUMS.txt')).toString('utf8').trim().split(/\r?\n/);
if (checksums.length !== expected.length) throw Error('Unexpected checksum entries');
for (const name of expected) {
  const digest = createHash('sha256').update(await read(name)).digest('hex');
  if (!checksums.includes(digest+'  '+name)) throw Error('Checksum mismatch for '+name);
}
console.log('Complete release files and checksums for ' + tag);
