import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { DOMParser } from '@xmldom/xmldom';
import sharp from 'sharp';

const read = path => readFile(new URL(path,import.meta.url),'utf8');
const files = (await readdir(new URL('cards/',import.meta.url))).filter(f=>f.endsWith('.svg'));
const readme = await read('../README.md');
const config = JSON.parse(await read('config.json'));
const expectedLinks = [config.portfolio];
for(let i=0;i<config.projects.length;i+=2) {
  const pair=config.projects.slice(i,i+2);
  expectedLinks.push(...pair.map(project=>project.actions.find(a=>a.url)?.url).filter(Boolean));
  expectedLinks.push(...pair.flatMap(project=>project.actions.map(a=>a.url)).filter(Boolean));
}
if (config.links.length>1) expectedLinks.push(...config.links.map(item=>item.url));
assert.deepEqual([...readme.matchAll(/<a href="([^"]+)"><picture>/g)].map(m=>m[1].replaceAll('&amp;','&')),expectedLinks);
const pictures = [...readme.matchAll(/<picture><source media="\(prefers-color-scheme: dark\)" srcset="profile\/cards\/([\w-]+)-dark.svg"><img(?: align="top")? width="(\d+(?:\.\d+)?)%" src="profile\/cards\/\1-light.svg" alt="([^"]+)"><\/picture>/g)];
const expectedCards=9+(config.links.length>1?config.links.length:0)+3*config.projects.length;
const prLinks = config.spotlight.pulls.map(({number})=>
  `https://github.com/${config.spotlight.repository}/pull/${number}`);
assert.deepEqual([...readme.matchAll(/<a href="([^"]+)">PR #\d+<\/a>/g)].map(match=>match[1]),prLinks);
assert.doesNotMatch(readme,/Recent commits|GitHub stats|Coding rhythm|Contribution streak|d4cd63e/);
assert.equal(pictures.length,expectedCards,'Each image needs both themes and alt text');
assert.deepEqual(files.sort(),pictures.flatMap(([,id])=>[id+'-dark.svg',id+'-light.svg']).sort());

const safeUrls = ['url(#name-cells)','url(#white-glint)','url(#header-clip)','url(#amber-glow)','url(#window-clip)','url(#lamp-cone)','url(#project-logo)'];
const samples = [];
for (const [,id,width] of pictures) {
  const isProject = /^project-\d+$/.test(id);
  const projectIndex = isProject ? Number(id.split('-')[1])-1 : -1;
  const isWideProject = isProject && config.projects.length%2===1 && projectIndex===config.projects.length-1;
  const isAction = id.includes('-action-');
  const actionProjIndex = isAction ? Number(id.split('-')[1])-1 : -1;
  const isWideAction = isAction && config.projects.length%2===1 && actionProjIndex===config.projects.length-1;
  const isSingleLink = id==='link-1' && config.links.length===1;
  const size = isSingleLink ? 1280 : id.startsWith('link-') ? 300 : isWideAction ? 640 : isAction ? 315 :
    isWideProject ? 1280 : (isProject || ['highlights','languages','vibe','mindset'].includes(id)) ? 630 : 1280;
  const expectedWidth = isWideProject ? 99 : isWideAction ? 49.5 : ({300:23,315:24.5,630:49,1280:100})[size];
  assert.equal(+width,expectedWidth,id+' width');
  for (const theme of ['light','dark']) {
    const file = id+'-'+theme+'.svg';
    const svg = await read('cards/'+file);
    const doc = new DOMParser({onError(level,message){throw new Error(file+' '+level+' '+message)}})
      .parseFromString(svg,'image/svg+xml');
    const root = doc.documentElement;
    assert.equal(root.namespaceURI,'http://www.w3.org/2000/svg',file);
    assert.equal(root.localName,'svg',file);
    assert.equal(+root.getAttribute('width'),size,file);
    if (id==='header') assert.equal(root.getAttribute('height'),'440');
    assert.match(svg,/data:font\/woff2;base64,d09GMg/,file);
    assert.match(svg,/@keyframes .*?{/s,file);
    assert.match(svg,/prefers-reduced-motion:reduce.*animation:none/,file);
    const action=/^project-(\d+)-action-(\d+)$/.exec(id);
    const disabled=action && !config.projects[action[1]-1].actions[action[2]-1].url;
    const accent=theme==='dark'?'#38BDF8':'#2563EB';
    const amber=theme==='dark'?'#F59E0B':'#D97706';
    const expectedInk=disabled && theme==='dark'?'#94A3B8':theme==='dark'?'#F8FAFC':'#FAFAFA';
    assert.ok(svg.includes(accent) && svg.includes(amber) && svg.includes(expectedInk),file);
    let sanitized = svg;
    for (const safe of safeUrls) sanitized = sanitized.replaceAll(safe,'');
    const images = Array.from(doc.getElementsByTagName('image'));
    assert.equal(images.length,isProject?1:0,file);
    if (id==='header') {
      const grid=doc.getElementById('avatar-grid');
      assert.equal(grid?.getElementsByTagName('rect').length,1600,file);
      assert.ok(doc.getElementById('name-glint') && svg.includes('@keyframes white-sweep'),file);
      assert.equal(doc.getElementById('white-glint')?.getElementsByTagName('stop')[2].getAttribute('stop-color'),'#FFFFFF');
    }
    if (images.length) {
      const src = images[0].getAttribute('href');
      assert.match(src,/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/,file);
      const meta = await sharp(Buffer.from(src.split(',')[1],'base64')).metadata();
      assert.equal(meta.format,'png');
      const item=config.projects[projectIndex];
      const bytes=await readFile(new URL('logos/'+item.logo,import.meta.url));
      assert.equal(src.split(',')[1],bytes.toString('base64'),file);
      for(const detail of [item.name,item.badge,item.role,item.stack,item.status]) {
        assert.ok(root.getElementsByTagName('title')[0].textContent.includes(detail),file+' missing '+detail);
      }
      sanitized = sanitized.replace(`href="${src}"`,'');
    }
    assert.doesNotMatch(sanitized,/<(?:script|a|foreignObject|animate|set)\b|(?:\s|:)(?:href|on\w+)\s*=|:hover|@import|url\((?!data:font)/i,file);
    const labels = Array.from(doc.getElementsByTagName('text'),el=>el.textContent);
    assert.ok(labels.every(label=>!/\\+[nr]/.test(label)),file+' contains a displayed newline escape');
    if (id==='spotlight') {
      assert.ok(labels.includes('Selected pull requests'),file);
      assert.equal(labels.filter(label=>label==='MERGED').length,config.spotlight.pulls.length,file);
      for (const pull of config.spotlight.pulls) {
        assert.ok(labels.includes('#'+pull.number) && labels.includes(pull.detail),file);
      }
    }
    if (labels.includes('Sample data')) samples.push(file);
    const raster = await sharp(Buffer.from(svg)).resize({width:250}).png().toBuffer();
    assert.ok(raster.length>200,file);
  }
}
assert.deepEqual(samples, [], 'The published cards must use data from this profile.');
console.log(`Verified ${files.length} standalone SVGs, ${pictures.length} theme pairs and ${expectedLinks.length} linked cards. ${samples.length} SVGs show Sample data.`);
