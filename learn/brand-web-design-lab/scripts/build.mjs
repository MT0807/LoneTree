import {cp, mkdir, readdir, readFile} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {chapters, topics} from '../modules/course.js';
import {brands, resources} from '../modules/library.js';
import {experiments} from '../modules/experiments.js';

const source=dirname(dirname(fileURLToPath(import.meta.url)));
const output=resolve(process.argv[2] || join(source,'dist'));
assert.notEqual(output,source,'Use a separate build directory');
const javascript=await readdir(join(source,'modules'));
for (const file of javascript) execFileSync(process.execPath,['--check',join(source,'modules',file)]);
assert.equal(chapters.length,8);
assert.equal(resources.length,10);
assert.equal(brands.length,3);
assert.equal(experiments.length,18);
assert.equal(new Set(experiments.map(row=>row[0])).size,experiments.length);
for (const [id, ...translations] of chapters) {
  assert.ok(translations.every(value=>typeof value==='string' && value.length>0));
  assert.ok(topics.some(term=>term.chapter===id));
  assert.ok(experiments.some(row=>row[1]===id));
}
for (const term of topics) {
  assert.ok([term.en,term.zh,...term.principle,...term.application,term.code].every(value=>typeof value==='string' && value.length>0));
  assert.ok(chapters.some(row=>row[0]===term.chapter));
}
for (const experiment of experiments) assert.ok(experiment.length===11 && experiment.every(value=>typeof value==='string' && value.length>0));
await mkdir(output,{recursive:true});
for (const file of ['index.html','styles.css','plate.svg','mark.svg','modules']) await cp(join(source,file),join(output,file),{recursive:true});
const index=await readFile(join(output,'index.html'),'utf8');
assert.match(index,/<script type="module" src="modules\/app\.js"/);
console.log('Built '+output+' | '+chapters.length+' chapters, '+experiments.length+' experiments, '+topics.length+' vocabulary records, '+resources.length+' resources.');
