import {createHash} from 'node:crypto';
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const text = path => readFileSync(path, 'utf8');
const url = (path, type) => 'data:' + type + ';base64,' + readFileSync(path).toString('base64');
const fonts = ['DMSans_400Regular', 'DMSans_700Bold', 'Fraunces_700Bold'].map(name => {
  const family = name.startsWith('DMSans') ? 'DM' : 'Fraunces';
  const weight = name.includes('400') ? 400 : 700;
  return `@font-face{font-family:${family};font-weight:${weight};src:url(${url('fonts/'+name+'.woff','font/woff')}) format("woff");font-display:swap}`;
}).join('');
const notices = text('fonts/dm-sans-OFL.txt') + '\n' + text('fonts/fraunces-OFL.txt');
const headLogo = text('mark.svg').trim();
const icons = [192,512].map(n => ({src:'icon-'+n+'.png',sizes:n+'x'+n,type:'image/png'}));

function build(paths, preview = false) {
  const src = preview ? 'beach-story/' : '';
  const output = 'dist/' + src;
  const packs = paths.map(path => JSON.parse(text(path)));
  const [first] = packs;
  const route = p => preview ? p.cover : p.route || p.cover;
  assert.equal(new Set(packs.map(p => p.id)).size, packs.length, 'Duplicate progress key');
  assert.equal(new Set(packs.map(route)).size, packs.length, 'Duplicate route');
  const assets = new Set();
  for (const p of packs) {
    assets.add(p.cover);
    for (const person of p.cast || []) assets.add(person.portrait);
    for (const e of [...p.words,...p.sentences]) {
      assets.add(e.image || e.id);
      if (e.exampleImage) assets.add(e.exampleImage.image);
    }
  }
  const images = Object.fromEntries([...assets].map(id => [id, url('data/illustrations/'+id+'.webp','image/webp')]));
  const code = stripTypeScriptTypes(text(src+'reader.ts'), {mode:'strip'});
  for (const p of packs) {
    const context = vm.createContext({packs, headLogo, images, console, assert,
      document:{documentElement:{dataset:{}}}, location:{hash:'#'+route(p)}});
    vm.runInContext(code.split('// Browser interface')[0]+'\n'+text(src+'test.js'), context);
    assert.equal(vm.runInContext('pack.id', context), p.id);
  }

  const title = preview ? 'Sa baybayon · Story preview | Baybay' : 'Baybay · '+first.title+' | '+first.target;
  const targets = [...new Set(packs.map(p=>p.target))];
  const manifest = {
    name:preview ? 'Baybay · Sa baybayon · Story preview' : 'Baybay · '+(targets.length>1 ? 'Language lessons' : first.target),
    short_name:preview ? 'Beach story' : 'Baybay',
    description:'Illustrated language lessons with matching and word banks.',
    start_url:'./',scope:'./',display:'standalone',background_color:'#fafbf9',theme_color:'#08746d',icons
  };
  const config = JSON.stringify({packs, images, headLogo}).replaceAll('<','\\u003c');
  const render = offline => `<!doctype html><html lang="en"${offline ? ' data-start="'+route(first)+'"' : ''}><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><link rel="icon" href="${url('mark.svg','image/svg+xml')}">
${offline ? '' : '<meta name="theme-color" content="#08746d"><link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png">'}
<style id="style">${fonts}${text(src+'reader.css')}</style></head>
<body><div id="root"></div><dialog aria-labelledby="dialog-title"></dialog><div role="status" id="announce" class="sr"></div><div id="toast" hidden></div>
<script id="content" type="application/json">${config}</script><script id="program">(()=>{const {packs,images,headLogo}=JSON.parse(document.getElementById("content").textContent);
${code}
})();</script><script type="text/plain" id="ofl">${notices}</script></body></html>`;
  mkdirSync(output, {recursive:true});
  const html = render(false);
  writeFileSync(output+'index.html', html);
  writeFileSync(preview ? 'dist/Sa-baybayon-story.html' : 'dist/Baybay-'+first.target+'.html', render(true));
  const worker = text('sw.js');
  const release = createHash('sha256').update(html+worker+JSON.stringify(manifest));
  for (const {src:icon} of icons) {
    copyFileSync('icons/'+icon, output+icon);
    release.update(readFileSync('icons/'+icon));
  }
  writeFileSync(output+'manifest.webmanifest', JSON.stringify(manifest));
  writeFileSync(output+'sw.js', worker.replace('RELEASE_ID',release.digest('hex').slice(0,12)));
  console.log('Built', output+'index.html', assets.size, 'illustrations');
}

const custom = process.argv.slice(2);
build(custom.length ? custom : ['data/beach.json','data/beach-story.json','data/park-beginner.json','data/park.json','data/hu-garden.json','data/hu-garden-story.json']);
if (!custom.length) build(['data/beach-story.json'], true);
