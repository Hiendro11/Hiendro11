import { motion, rect, square, repeat } from './svg.mjs';

// Five bits per row, seven rows per glyph.
const font = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[15,16,16,16,16,16,15],
  D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[15,16,16,23,17,17,15], H:[17,17,17,31,17,17,17], I:[31,4,4,4,4,4,31],
  J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17], O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16], Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
  V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,27,17], X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
  0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
  3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
  6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
  9:[14,17,17,15,1,1,14],' ':[0,0,0,0,0,0,0],
};

export function nameGrid(name,p) {
  const letters = name.toUpperCase().normalize('NFD').replace(/\p{Mark}/gu,'').replaceAll('Đ','D');
  if (!/^[A-Z0-9 ]{1,8}$/.test(letters)) throw new Error('Use 1 to 8 letters or digits for the pixel name.');
  const cols = Math.max(29,letters.length*6+1), step = Math.floor(816/cols);
  const left = 830 - cols*step/2, top = 198 - 7*step/2;
  const start = (cols-(letters.length*6-1))/2;
  let seed = 246;
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  let graph = '', lit = '', mask = '';
  for (let x=0; x<cols; x++) {
    let column = '', lights = '';
    const index = x-start, letter = letters[Math.floor(index/6)];
    for (let y=0; y<7; y++) {
      const a = left+x*step, b = top+y*step, size = step - (step>22 ? 4 : 3);
      const active = letter && index%6<5 && (font[letter][y] & (16>>(index%6)));
      const roll = random();
      column += square(a,b,size,p.cells[roll<.68?0:roll<.93?1:2],step*.13);
      mask += square(a,b,size,'white',step*.13);
      if (active) lights += square(a,b,size,'inherit',step*.13);
    }
    graph += motion(column,.012*x,'rise');
    if (lights) lit += motion(lights,.34+x/cols*1.14);
  }
  const sweep=`<defs>
<clipPath id="name-cells">${mask}</clipPath>
<linearGradient id="white-glint" x1="0" y1="0" x2="1" y2=".28">
  <stop stop-color="#FFFFFF" stop-opacity="0"/>
  <stop offset=".32" stop-color="#FFFFFF" stop-opacity=".24"/>
  <stop offset=".5" stop-color="#FFFFFF" stop-opacity=".98"/>
  <stop offset=".68" stop-color="#FFFFFF" stop-opacity=".24"/>
  <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
</linearGradient></defs>
<style>
@media (prefers-reduced-motion:no-preference){
 #name-glint{animation:white-sweep 12s ease-in-out infinite}
}
@keyframes white-sweep{
 0%,14%,48%,49%,81%,100%{transform:translateX(0)}
 30%,31%,64%,65%{transform:translateX(1080px)}
}
</style>
<g clip-path="url(#name-cells)"><rect id="name-glint" x="164" y="80" width="246" height="226" fill="url(#white-glint)"/></g>`;
  return graph + `<g fill="${p.cells[3]}">${lit}</g>` + sweep;
}

const sprites = {
  branch:['333..333','3.3..3.3','333..333','.3....3.','.3..333.','.3333...','333.....','3.3.....','333.....'],
  stack:['...3...','.33333.','3333333','..333..','33...33','..333..','33...33','..333..'],
  stats:['.....33','.....33','..33.33','..33.33','3.33.33','3.33.33','3.33.33'],
  grid:['33.33.33','33.33.33','........','33.33.33','33.33.33','........','33.33.33','33.33.33'],
  flame:['...3...','..33...','..333.3','.333333','3333333','333.333','.3...3.','..333..'],
  folder:['333.....','33333333','3......3','33333333','33333333','33333333','33333333'],
  pin:['..333..','.3...3.','3..3..3','3..3..3','.3...3.','..3.3..','...3...'],
  terminal:['33333333','3......3','3.3....3','3..3...3','3.3.33.3','3......3','33333333'],
  compass:['..3333..','.3....3.','3...4..3','3..43..3','3..3...3','.3....3.','..3333..'],
  pulse:['.....4..','..3..4..','..3.34..','3.3333.3','333..333','.....3..','.....3..'],
  moon:['..AAA..','.AA....','AA.....','AA.....','AA.....','.AA...A','..AAA..'],
  coffee:['.33333..','.3333333','.33333.3','.3333333','.33333..','3333333.'],
};
export function sprite(name,x,y,unit,p) {
  const rows = sprites[name] ?? sprites.folder;
  return rows.map((line,j)=>repeat(line.length,i=>{
    const ch = line[i];
    if (ch==='.') return '';
    const fill = ch==='A' ? p.amber : p.cells[Number(ch)];
    return rect(x+i*unit,y+j*unit,unit,unit,fill,.45);
  })).join('');
}

export function trail(x,y,p,count=9,withAmber=true) {
  return repeat(count,i=>{
    const fill = withAmber && i===count-1 ? p.amber : p.cells[Math.floor(4*i/(count-1))];
    return motion(square(x+i*20,y,14,fill,2),i*.08);
  });
}
