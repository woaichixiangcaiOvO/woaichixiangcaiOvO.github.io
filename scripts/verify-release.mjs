import {readdir,readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const showcase = process.argv.includes('--showcase');
const root=fileURLToPath(new URL(showcase ? '../build/showcase/' : '../dist/',import.meta.url));
async function walk(dir){const files=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())files.push(...await walk(p));else files.push(p);}return files;}
const requiredFiles = ['index.html', '404.html', 'works/yingyu/index.html', 'works/bounce/index.html', 'release.json'];
if (showcase) {
  const portfolio = 'https://woaichixiangcaiovo.github.io/ovo-portfolio/';
  const home = await readFile(path.join(root, 'index.html'), 'utf8');
  assert(home.includes(`http-equiv="refresh" content="0;url=${portfolio}"`));
  for (const id of ['yingyu', 'bounce']) {
    const html = await readFile(path.join(root, 'works', id, 'index.html'), 'utf8');
    assert(html.includes(`class="share-studio" href="${portfolio}"`));
  }
  for (const directory of ['profile', 'vendor', 'models', 'design/studio-desktop/three-preview']) {
    await assert.rejects(stat(path.join(root, directory)), { code: 'ENOENT' });
  }
} else {
  requiredFiles.push('profile/index.html', 'vendor/three/LICENSE', 'vendor/@dimforge/rapier3d-compat/LICENSE');
}
for (const required of requiredFiles) assert((await stat(path.join(root, required))).isFile(), `Missing ${required}`);
const files=await walk(root);let checked=0;
for(const file of files){const relative=path.relative(root,file).replaceAll('\\','/');assert(!/(?:^|\/)(?:\.env(?:\.|$)|\.git(?:\/|$)|node_modules\/)/.test(relative),`Unexpected private file: ${relative}`);if(!relative.endsWith('.html'))continue;
  const html=await readFile(file,'utf8');
  for(const match of html.matchAll(/\b(?:src|href|poster)="([^"]+)"/g)){
    const reference=match[1];if(/^(?:#|data:|https?:|mailto:|tel:|about:)/.test(reference))continue;
    const url=new URL(reference,'https://release.local/'+relative);
    const local=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    assert(!path.relative(root,local).split(path.sep).includes('..'),`Escaping reference: ${reference}`);
    assert(await stat(local).catch(()=>null),`${relative}: missing ${reference}`);checked++;
  }
}
console.log(JSON.stringify({files:files.length,localReferences:checked,privateBuildFiles:false,release:JSON.parse(await readFile(path.join(root,'release.json'),'utf8'))},null,2));
