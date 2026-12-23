import { fit, logo, motion, rect, square } from './svg.mjs';
import { trail } from './pixels.mjs';

export function projectHeading({text,p}) {
  const label = motion(rect(37,23,228,36,p.cells[0],8,` stroke="${p.border}" stroke-width="1.2"`)+
    `<circle cx="56" cy="41" r="4" fill="${p.amber}"/>`+
    text(70,48,'05 // FEATURED',20,p.cells[4]),0,'rise');
  const body = label + motion(text(37,112,'Current Projects',42),.13,'rise') + trail(1063,75,p);
  return {w:1280,h:144,alt:'Current Projects',body};
}

function wrap(value, columns) {
  const lines = [];
  for (const word of value.split(/\s+/)) {
    if (!lines.length || lines.at(-1).length + word.length >= columns) lines.push(word);
    else lines[lines.length-1]+=' '+word;
  }
  return lines;
}

function outline(p,x,y,h,w=628) {
  return rect(x,y,w,h,p.bg,22,` stroke="${p.border}" stroke-width="2"`);
}

export function project({text,p},item,image) {
  const {name,badge,description,role,stack,status}=item;
  const badgeWidth=24+badge.length*10.6;
  const x=138, right=596, badgeX=right-badgeWidth;
  const color=p.cells[4];
  let body=`<defs><clipPath id="project-logo"><rect x="34" y="36" width="82" height="82" rx="15"/></clipPath></defs>`;
  body+=motion(`<g clip-path="url(#project-logo)">${square(34,36,82,'#0A101C',15)}<image x="34" y="36" width="82" height="82" href="data:image/png;base64,${image.toString('base64')}"/></g>`,.05);
  body+=motion(text(x,65,name,fit(name,badgeX-x-14,27))+
    rect(badgeX,36,badgeWidth,36,p.surface,7,` stroke="${p.cells[1]}" stroke-width="1.5"`)+
    text(badgeX+badgeWidth/2,60,badge,17,color,'middle'),.1,'rise');
  const lines=wrap(description,37);
  if (lines.length>4) throw new Error(`Shorten the description for ${name} to fit four lines.`);
  lines.forEach((line,i)=>{
    body+=motion(text(x,105+i*27,line,fit(line,right-x,20),p.muted),.2+i*.08,'rise');
  });
  let y=211;
  const rows=[['ROLE',role],['STACK',stack],['STATUS',status]];
  for (const [label,value] of rows) {
    const parts=wrap(value,33);
    const labelText=text(x,y,label,17,color);
    const valueText=parts.map((part,i)=>text(224,y+i*23,part,fit(part,right-224,18))).join('');
    body+=motion(labelText+valueText,.52+(y-221)*.003,'rise');
    y+=32+(parts.length-1)*23;
  }
  if (y>359) throw new Error(`Shorten project details for ${name}.`);
  return {w:630,h:336,frame:outline(p,1,1,370),body,
    alt:`${name} (${badge}) — ${description} Role: ${role}. Stack: ${stack}. Status: ${status}.`};
}

export function projectWide({text,p},item,image) {
  const {name,badge,description,role,stack,status}=item;
  const badgeWidth=26+badge.length*10.4;
  let body=`<defs><clipPath id="project-logo"><rect x="38" y="42" width="96" height="96" rx="18"/></clipPath></defs>`;
  body+=motion(`<g clip-path="url(#project-logo)">${square(38,42,96,'#0A101C',18)}<image x="38" y="42" width="96" height="96" href="data:image/png;base64,${image.toString('base64')}"/></g>`,.05);
  const titleX=162, right=772, badgeX=right-badgeWidth;
  body+=motion(text(titleX,74,name,fit(name,badgeX-titleX-16,30))+
    rect(badgeX,44,badgeWidth,36,p.surface,7,` stroke="${p.cells[1]}" stroke-width="1.5"`)+
    text(badgeX+badgeWidth/2,68,badge,16,p.amber,'middle'),.1,'rise');
  const lines=wrap(description,50);
  if (lines.length>3) throw new Error(`Shorten the description for ${name} to fit three wide lines.`);
  lines.forEach((line,i)=>{
    body+=motion(text(titleX,118+i*30,line,fit(line,right-titleX,21),p.muted),.2+i*.08,'rise');
  });
  body+=rect(804,40,2,140,p.border);
  const meta=[['ROLE',role],['STACK',stack],['STATUS',status]];
  meta.forEach(([label,value],i)=>{
    const y=60+i*39;
    body+=motion(text(834,y,label,16,p.cells[4])+text(934,y,value,fit(value,306,19),p.ink),.45+i*.1,'rise');
  });
  return {w:1280,h:214,frame:outline(p,1,1,294,1278),body,
    alt:`${name} (${badge}) — ${description} Role: ${role}. Stack: ${stack}. Status: ${status}.`};
}

const iconPaths={
  game:'M5 5h14l4 12-3 3-5-5H9l-5 5-3-3z M5 10h6 M8 7v6 M16 9h1 M18 12h1',
  file:'M5 2h9l5 5v15H5z M14 2v6h5 M9 12h6 M9 16h6',
  tool:'M14 4a6 6 0 0 0-6 8L2 18l4 4 6-6a6 6 0 0 0 8-7l-4 4-5-5z',
  open:'M12 4H3v17h17v-9 M13 2h9v9 M22 2 10 14',
};

function renderActionButton(p,text,item,index,w,h,frame) {
  const {label,url}=item.actions[index];
  const kind=index===0?'github':/Play/.test(label)?'game':label==='Case study'?'file':url?'open':'tool';
  const width=Math.min(272,Math.max(176,Math.ceil(label.length*11.4+70)));
  const x=index?12:w-width-12;
  const ink=url?p.ink:p.muted;
  const fill=url?p.surface:p.bg;
  const stroke=url?p.cells[2]:p.border;
  const size=fit(label,width-54,19);
  const start=x+(width-label.length*size*.6-33)/2;
  const icon=kind==='github'?logo('GitHub',start,17,23,ink):
    `<path transform="translate(${start} 16)" d="${iconPaths[kind]}" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body=motion(rect(x,2,width,54,fill,11,` stroke="${stroke}" stroke-width="1.5"`)+
    icon+text(start+33,36,label,size,ink),.82+index*.11,'rise');
  return {w,h,frame,body,alt:`${item.name} — ${label}${url?'':' (unavailable)'}`};
}

export function projectAction({p,text},item,index) {
  return renderActionButton(p,text,item,index,315,91,outline(p,index?-314:1,-32,122));
}

export function projectWideAction({p,text},item,index) {
  return renderActionButton(p,text,item,index,640,82,outline(p,index?-639:1,-213,294,1278));
}
