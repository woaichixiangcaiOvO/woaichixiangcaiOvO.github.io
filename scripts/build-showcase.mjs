import assert from 'node:assert/strict';
import { cp, lstat, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const output = new URL('../build/showcase/', import.meta.url);
const portfolio = 'https://woaichixiangcaiovo.github.io/ovo-portfolio/';
const previous = await lstat(output).catch(error => {
  if (error.code !== 'ENOENT') throw error;
});
if (previous && !previous.isDirectory()) throw new Error('Showcase output must be a real directory');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

const sharedFiles = [
  '.nojekyll',
  'release.json',
  'shared.js',
  'chinese-wrap.css',
  'chinese-wrap.js',
  'design/yingyu-case',
  'design/bounce-case',
  'design/studio-projector/v0.6/assets',
  'design/studio-desktop/computer-route-preview/share-preview.css',
];
await Promise.all(sharedFiles.map(relative =>
  cp(new URL(relative, dist), new URL(relative, output), { recursive: true })));

for (const id of ['yingyu', 'bounce']) {
  const directory = new URL(`works/${id}/`, output);
  const source = await readFile(new URL(`works/${id}/index.html`, dist), 'utf8');
  const entry = '<a class="share-studio" href="../../?enter=1" data-en="Enter studio →">进入工作室 →</a>';
  assert(source.includes(entry), `${id} is missing the portfolio return link`);
  const html = source.replace(entry,
    `<a class="share-studio" href="${portfolio}" data-en="Back to portfolio →">返回作品集 →</a>`);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), html);
}

function page(title, metadata = '') {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  ${metadata}
</head>
<body>
  <main>
    <h1>OvO 作品集</h1>
    <p><a href="${portfolio}">打开新版作品集</a></p>
  </main>
</body>
</html>
`;
}

const redirect = `<meta http-equiv="refresh" content="0;url=${portfolio}">
  <link rel="canonical" href="${portfolio}">`;
await writeFile(new URL('index.html', output), page('OvO · 作品集', redirect));
await writeFile(new URL('404.html', output), page('页面未找到 · OvO'));
