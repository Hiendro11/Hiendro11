import test from 'node:test';
import assert from 'node:assert/strict';
import { canvas } from './svg.mjs';
import { languages, stack } from './cards.mjs';

test('the language focus is explicitly distinguished from repository metrics', () => {
  const data={languages:{PHP:15}};
  const custom=languages(canvas('light'),data,false,{Java:52,'C#':48});
  assert.match(custom.body,/>Focus estimate</);
  assert.match(custom.alt,/Java 52%, C# 48%/);
  assert.match(languages(canvas('light'),data,false).alt,/Repository bytes · all owned public repos, including forks — PHP 100%/);
});

test('the six primary tools fill a centered single row', () => {
  const tools=['Next.js','Node.js','Java','PHP','CSS','Python'];
  const {body}=stack(canvas('light'),{stack:tools});
  assert.equal(body.match(/class="flip"/g).length,6);
  const tiles=[...body.matchAll(/<rect x="([\d.]+)" y="94" width="(\d+)"/g)];
  assert.equal(tiles.length,6);
  assert.equal(+tiles[0][1],1280-Number(tiles.at(-1)[1])-Number(tiles.at(-1)[2]));
});

test('the expanded tech stack uses two rows of six equal tiles', () => {
  const tools=['Java','Spring Boot','MySQL','Redis','Apache Kafka','Docker',
    'Kubernetes','AWS EC2','Linux','Temporal','Terraform','GitHub Actions'];
  const {body,alt}=stack(canvas('dark'),{stack:tools});
  const tiles=[...body.matchAll(/<rect x="([\d.]+)" y="(94|297)" width="189"/g)];
  assert.equal(tiles.length,12);
  assert.deepEqual(tiles.slice(0,6).map(tile=>tile[1]),tiles.slice(6).map(tile=>tile[1]));
  for (const tool of tools) assert.ok(alt.includes(tool));
});
