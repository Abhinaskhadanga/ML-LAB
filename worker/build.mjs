import fs from 'node:fs';
import { createHash } from 'node:crypto';

// The GitHub upload splits the SciPy wheel. Rebuild it before collecting assets.
const runtime = 'dist/client/python-runtime';
const { file_name: wheel, sha256 } = JSON.parse(
  fs.readFileSync(`${runtime}/pyodide-lock.json`, 'utf8')
).packages.scipy;
const scipy = Buffer.concat(
  [1, 2].map(part => fs.readFileSync(`runtime-parts/${wheel}.part${part}`))
);
if (createHash('sha256').update(scipy).digest('hex') !== sha256) {
  throw new Error('SciPy checksum mismatch. Restore both files in runtime-parts and rebuild.');
}
fs.writeFileSync(`${runtime}/${wheel}`, scipy);

const root='dist/client/',pages={};
for(const f of [...fs.readdirSync(root).filter(f=>/\.(html|js|mjs|css)$/.test(f)),'python-runtime/pyodide-lock.json'])pages['/'+f]=fs.readFileSync(root+f,'utf8');
fs.writeFileSync('dist/server/index.js','const pages='+JSON.stringify(pages)+';\nconst runtimeFiles='+JSON.stringify(fs.readdirSync(root+'python-runtime'))+';\n'+fs.readFileSync('worker/service.mjs','utf8'));
