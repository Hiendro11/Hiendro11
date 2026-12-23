import { drawAvatar } from './avatar.mjs';
import { fit, logo, motion, rect, repeat, square } from './svg.mjs';
import { nameGrid, sprite, trail } from './pixels.mjs';
import { languageShares } from './metrics.mjs';

const title = ({text,p},icon,label) =>
  motion(sprite(icon,38,36,4,p)+text(86,61,label,30),0,'rise');
const card = (w,h,alt,body) => ({w,h,alt,body});

const rainDrops = Array.from({length:16},(_,i)=>({
  x:440+(i*53)%810,
  len:34+(i*17)%42,
  dur:(2.6+(i*0.37)%2.2).toFixed(2),
  delay:(-((i*0.51)%4.0)).toFixed(2),
  op:(i%5===0?0.17:0.10).toFixed(2),
  amber:i%6===0,
}));

export function header(c,config,avatar) {
  const {text,p} = c, {name,pixelName,username,location,role,portfolio} = config;
  const parsed = new URL(portfolio);
  const site = parsed.hostname==='github.com' ? parsed.hostname+parsed.pathname.replace(/\/$/,'') : parsed.hostname;
  const visit = parsed.hostname==='github.com' ? 'Visit GitHub profile' : 'Visit my portfolio';
  const rain = `<defs>
<clipPath id="header-clip"><rect x="2" y="2" width="1276" height="436" rx="20"/></clipPath>
<radialGradient id="amber-glow" cx="1" cy="0" r="0.65">
  <stop offset="0%" stop-color="${p.amber}" stop-opacity="0.16"/>
  <stop offset="100%" stop-color="${p.amber}" stop-opacity="0"/>
</radialGradient>
</defs>
<g clip-path="url(#header-clip)">
  <rect x="2" y="2" width="1276" height="436" fill="url(#amber-glow)"/>
  ${rainDrops.map(d=>`<line class="rain" x1="${d.x}" y1="0" x2="${d.x-14}" y2="${d.len}" stroke="${d.amber?p.amber:p.rain}" stroke-opacity="${d.op}" stroke-width="1.6" stroke-linecap="round" style="--rt:${d.dur}s;--rd:${d.delay}s"/>`).join('')}
</g>`;

  // Corner reticle framing the pixel portrait.
  const b=p.cells[3], a=p.amber;
  const reticle =
    `<path d="M30 48V28h20M374 28h20v20M30 372v20h20M374 392h20v-20" fill="none" stroke="${b}" stroke-width="2.5" stroke-linecap="round"/>`+
    `<rect x="30" y="28" width="6" height="6" rx="1.5" fill="${a}"/>`;

  const dots = `<circle cx="434" cy="49" r="5" fill="${p.amber}"/>`+
    `<circle cx="452" cy="49" r="5" fill="${p.cells[3]}"/>`+
    `<circle cx="470" cy="49" r="5" fill="${p.muted}" fill-opacity="0.5"/>`;

  const handle = '@'+username;
  const handleW = Math.round(handle.length * 14.8);
  const statusPill = rect(1018,32,226,34,p.surface,17,` stroke="${p.border}" stroke-width="1.5"`)+
    `<circle class="pulse-dot" cx="1038" cy="49" r="4.5" fill="${p.ok}"/>`+
    text(1052,54,'BACKEND · GMT+7',14,p.muted);

  const linkPill = rect(894,370,350,40,p.surface,10,` stroke="${p.cells[2]}" stroke-width="1.5"`)+
    text(1204,396,site,fit(site,282,18),p.cells[4],'end')+
    `<path d="M1214 395l14-14m-11 0h11v11" fill="none" stroke="${p.amber}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;

  const body = rain +
    rect(30,28,364,364,p.surface,18,` stroke="${p.border}" stroke-width="1.5"`) +
    drawAvatar(avatar,p) + reticle +
    text(212,415,'pixel // 40×40',14,p.muted,'middle') +
    motion(dots + text(492,57,'>_',24,p.amber) + text(532,57,handle,23,p.muted) +
      `<rect class="blink" x="${538+handleW}" y="38" width="11" height="22" rx="2" fill="${p.cells[3]}"/>`,.1,'rise') +
    motion(statusPill,.16,'rise') +
    nameGrid(pixelName ?? name,p) +
    motion(text(428,342,name+' · '+role,fit(name+' · '+role,814,27)),.72,'rise') +
    rect(428,358,816,1.5,p.border) +
    motion(sprite('pin',428,378,3.2,p)+text(462,397,location,fit(location,160,20),p.muted)+
      sprite('moon',598,378,3.2,p)+text(632,397,'Java · Spring',19,p.muted),.88,'rise') +
    motion(linkPill,.94,'rise');
  return card(1280,440,`${name} (@${username}) — ${role} · ${location} · ${visit}`,body);
}

export function vibe(c,config) {
  const {text,p} = c;
  const items = config.vibe.items;
  const scene = `<defs>
<clipPath id="window-clip"><rect x="36" y="96" width="184" height="168" rx="14"/></clipPath>
<linearGradient id="lamp-cone" x1="0.82" y1="0.22" x2="0.45" y2="1">
  <stop offset="0%" stop-color="${p.amber}" stop-opacity="0.34"/>
  <stop offset="100%" stop-color="${p.amber}" stop-opacity="0"/>
</linearGradient>
</defs>
<g clip-path="url(#window-clip)">
  <rect x="36" y="96" width="184" height="168" fill="${p.surface}"/>
  <circle cx="72" cy="128" r="14" fill="${p.amber}"/>
  <circle cx="79" cy="124" r="12" fill="${p.surface}"/>
  <circle cx="104" cy="148" r="3" fill="${p.cells[3]}" fill-opacity="0.6"/>
  <circle cx="122" cy="166" r="4.5" fill="${p.amber}" fill-opacity="0.5"/>
  <circle cx="62" cy="176" r="4" fill="${p.cells[4]}" fill-opacity="0.45"/>
  <circle cx="88" cy="192" r="3" fill="${p.amber}" fill-opacity="0.4"/>
  <circle cx="144" cy="182" r="3.5" fill="${p.cells[3]}" fill-opacity="0.5"/>
  <line x1="128" y1="96" x2="128" y2="264" stroke="${p.border}" stroke-width="2"/>
  <line x1="36" y1="204" x2="220" y2="204" stroke="${p.border}" stroke-width="2"/>
  <polygon points="184,148 118,246 218,246" fill="url(#lamp-cone)"/>
  <rect x="36" y="232" width="184" height="32" fill="${p.cells[0]}"/>
  <rect x="74" y="208" width="52" height="30" rx="4" fill="${p.cells[1]}" stroke="${p.cells[3]}" stroke-width="1.5"/>
  <rect x="66" y="238" width="68" height="5" rx="2.5" fill="${p.cells[3]}"/>
  <line x1="184" y1="150" x2="184" y2="232" stroke="${p.amber}" stroke-width="3"/>
  <rect x="166" y="143" width="36" height="6" rx="3" fill="${p.amber}"/>
  <rect x="172" y="231" width="24" height="5" rx="2" fill="${p.amber}"/>
  ${rainDrops.slice(0,5).map((d,i)=>`<line class="rain" x1="${52+i*30}" y1="96" x2="${44+i*30}" y2="116" stroke="${p.rain}" stroke-opacity="0.22" stroke-width="1.2" style="--rt:${(2.5+i*0.3).toFixed(1)}s;--rd:-${i*0.7}s"/>`).join('')}
</g>
<rect x="36" y="96" width="184" height="168" rx="14" fill="none" stroke="${p.border}" stroke-width="1.8"/>`;

  const rows = items.slice(0,4).map(({label,value},i)=>{
    const y = 122 + i*40;
    return motion(text(244,y,label,14,p.cells[4])+
      text(364,y,value,fit(value,232,17),p.ink),.14+i*.1,'rise');
  }).join('');

  const swatches = [p.cells[1],p.cells[2],p.cells[3],p.cells[4],p.amber,p.ok]
    .map((col,i)=>square(244+i*28,272,20,col,5)).join('');
  const eq = repeat(6,i=>`<rect class="eq" x="${514+i*13}" y="${274}" width="8" height="18" rx="2" fill="${i===5?p.amber:p.cells[3]}" style="--ed:-${(i*0.23).toFixed(2)}s"/>`);

  const body = title(c,'terminal','Space & vibe') +
    text(594,59,'$ neofetch --mini',17,p.muted,'end') +
    scene + rows + swatches + eq;
  const alt = 'Space and vibe — ' + items.map(i=>`${i.label}: ${i.value}`).join(', ');
  return card(630,320,alt,body);
}

export function mindset(c,config) {
  const {text,p} = c;
  const rules = config.mindset;
  const accents = [p.amber, p.cells[3], p.cells[4], p.ok];
  const rows = rules.slice(0,4).map((line,i)=>{
    const y = 96 + i*51;
    return motion(
      rect(48,y+11,3,20,accents[i],1.5)+
      text(66,y+27,String(i+1).padStart(2,'0'),16,accents[i])+
      text(102,y+27,line,fit(line,474,17),p.ink),
      .14+i*.11,'rise'
    );
  }).join('');

  const body = title(c,'compass','How I roll') +
    text(594,59,'0x04 // ETHOS',17,p.amber,'end') + rows;
  return card(630,320,'How I roll — '+rules.join('. '),body);
}

export function highlights(c, entries) {
  const {text,p} = c;
  let body = title(c,'branch','Engineering highlights');
  entries.forEach(({title: heading,lines},i)=>{
    const y=121+i*88;
    const color=i===0?p.amber:p.cells[3];
    if (i) body+=rect(48,y-88,3,88,p.cells[2]);
    body+=motion(square(42,y-12,15,color,3)+text(76,y,heading,23,p.ink)+
      lines.map((line,j)=>text(76,y+26+j*23,line,20,p.muted)).join(''),.12+i*.15,'rise');
  });
  return card(630,405,'Engineering highlights — '+entries.map(entry=>entry.title+'. '+entry.lines.join(' ')).join(' '),body);
}

export function stack(c,{stack}) {
  if (!stack.length || stack.length>16) throw new Error('Choose between 1 and 16 stack tools.');
  const {text,p} = c;
  const columns=stack.length>8 ? Math.ceil(stack.length/2) : stack.length;
  const step=Math.min(203,Math.floor(1218/columns)), tile=step-14;
  const body = title(c,'stack','Tech stack')+trail(1063,40,p)+stack.map((name,i)=>{
    const row=Math.floor(i/columns), count=Math.min(columns,stack.length-row*columns);
    const x=(1280-count*step+14)/2+(i%columns)*step, y=94+row*step;
    const iconSize=Math.round(tile*.39);
    return motion(rect(x,y,tile,tile,p.surface,16,` stroke="${p.border}" stroke-width="1.5"`) +
      logo(name,x+(tile-iconSize)/2,y+Math.round(tile*.17),iconSize,p.ink) +
      text(x+tile/2,y+Math.round(tile*.813),name,fit(name,tile-12,Math.round(tile*.14)),p.ink,'middle'),.08+i*.098,'flip');
  }).join('');
  return card(1280,118+Math.ceil(stack.length/columns)*step,'Tools — '+stack.join(', '),body);
}

export function languages(c,data,sample,focus) {
  const {p,text} = c;
  const shares = languageShares(focus ?? data.ownLanguages ?? data.languages);
  const colors = [p.cells[3],p.cells[4],p.cells[2],p.amber,p.muted,p.ink];
  const grid = shares.flatMap(({percent},i)=>Array(percent).fill(colors[i]));
  const rightMeta = focus ? 'Focus estimate' : sample ? 'Sample data' :
    data.languageScope?.startsWith('own ') ? (shares.length ? `Own · ${shares[0].name} ${shares[0].percent}%` : 'Own repos') :
    shares.length ? `Incl. forks · ${shares[0].name} ${shares[0].percent}%` : '';
  let body = title(c,'grid','Languages') + (rightMeta ? text(594,59,rightMeta,17,p.muted,'end') : '');
  body += repeat(100,i=>motion(square(38+i%10*26,110+Math.floor(i/10)*26,22,grid[i]??p.cells[0],4),.05+i*.015));
  if (!shares.length) body+=text(334,241,'No language data',23,p.muted);
  shares.forEach(({name,percent},i)=>{
    const y = 245 + (i-(shares.length-1)/2)*45;
    body+=motion(square(328,y-16,17,colors[i],3)+text(359,y,name,fit(name,169,22))+
      text(594,y,percent+'%',22,p.ink,'end'),.2+i*.16,'rise');
  });
  const label=focus?'Estimated personal language focus':`Repository bytes · ${data.languageScope ?? 'all owned public repos, including forks'}`;
  return card(630,405,label+' — '+(shares.map(s=>s.name+' '+s.percent+'%').join(', ')||'No language data'),body);
}

export function spotlight(c,{repository,pulls}) {
  const {text,p} = c;
  let body=title(c,'branch','Selected pull requests')+
    text(1240,59,repository.split('/').at(-1),20,p.muted,'end');
  pulls.forEach(({number,title: heading,detail},i)=>{
    const y=119+i*80;
    if (i) body+=rect(38,y-35,1204,1,p.border);
    body+=motion(square(40,y-14,12,p.ok,3)+
      text(66,y,'#'+number,23,p.cells[4])+text(158,y,heading,24,p.ink)+
      text(1240,y,'MERGED',16,p.ok,'end')+
      text(158,y+30,detail,fit(detail,1075,21),p.muted),.12+i*.15,'rise');
  });
  const alt='Selected pull requests — '+pulls.map(pull=>`#${pull.number} ${pull.title}. ${pull.detail}`).join(' ');
  return card(1280,103+pulls.length*80,alt,body);
}

export function link(c,{name}) {
  const {p,text} = c;
  const size = fit(name,196,27), x=(300-name.length*size*.6-56)/2;
  return card(300,100,name,motion(logo(name,x,31,38,p.cells[4]),.08,'flip')+
    motion(text(x+56,60,name,size),.21,'rise'));
}

export function linkBanner(c,{name,url}) {
  const {p,text} = c;
  const cmd = `open ${url}`;
  const cmdW = Math.round(cmd.length * 13.4);
  const pill = rect(1008,24,234,56,p.surface,12,` stroke="${p.cells[2]}" stroke-width="1.6"`)+
    logo(name,1040,38,28,p.cells[4])+
    text(1084,60,name,23,p.ink)+
    `<path d="M1198 57l14-14m-11 0h11v11" fill="none" stroke="${p.amber}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body = motion(text(38,60,'$',24,p.amber)+text(68,60,cmd,22,p.ink)+
    `<rect class="blink" x="${74+cmdW}" y="41" width="11" height="22" rx="2" fill="${p.cells[3]}"/>`,.08,'rise')+
    motion(pill,.22,'rise');
  return card(1280,104,`${name} — ${url}`,body);
}

export function footer(c,config) {
  const {p,text} = c;
  const tagline = config.vibe.tagline;
  const bar = repeat(25,i=>motion(square(397+i*19,35,15,i>=21?p.amber:p.cells[2+Math.floor(i/10)],3),.28+i*.045));
  const steam = `<path class="steam" d="M83 102c-2-3 2-5 0-8" fill="none" stroke="${p.amber}" stroke-width="1.6" stroke-linecap="round" style="--sd:0s"/>`+
    `<path class="steam" d="M90 101c-2-3 2-5 0-8" fill="none" stroke="${p.amber}" stroke-width="1.6" stroke-linecap="round" style="--sd:-1.4s"/>`;
  const body = motion(text(39,52,'$',26,p.amber)+text(73,52,'git push origin main',24),.08,'rise')+
    bar +
    motion(text(1211,52,'Everything up-to-date',22,p.ok,'end')+
      `<path d="M1221 44l6 6 12-13" fill="none" stroke="${p.ok}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,1.5,'rise') +
    rect(38,76,1204,1.2,p.border) +
    sprite('moon',38,94,3.2,p) + steam + sprite('coffee',72,97,3.2,p) +
    text(110,111,tagline,17,p.muted) +
    text(1241,111,`${config?.location ?? 'Vietnam'} · UTC+7`,16,p.muted,'end');
  return card(1280,132,`git push origin main — Everything up-to-date. ${tagline}`,body);
}
