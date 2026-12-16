// node test/check-hot100.cjs [--java]  (JDK 11+)
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const vm = require('node:vm');

const source = ['bank.js', 'drills.js'].map(file =>
  fs.readFileSync(path.join(__dirname, '..', 'source', 'hot100', file), 'utf8')).join('\n');
const { PROBLEMS, TEMPLATES, TOP20_IDS, PROBLEM_DOCS, ACM_SPECS, DRILLS, buildAcmProgram } =
  vm.runInNewContext(source + '\n({PROBLEMS, TEMPLATES, TOP20_IDS, PROBLEM_DOCS, ACM_SPECS, DRILLS, buildAcmProgram})');

const judge = require('../source/hot100/judge.js');
assert(judge.equivalent(1, '', '[0, 1]', '[1,0]\n'));
assert(judge.equivalent(5, 'babad', 'bab', 'aba'));
assert(!judge.equivalent(5, 'babad', 'bab', 'bad'));
assert(judge.equivalent(49, '', '[[eat, tea], [bat]]', '[[bat],[tea,eat]]'));
assert(!judge.equivalent(49, '', '[[a, b], [c]]', '[[a,c],[b]]'));
assert(judge.equivalent(108, '2\n1 2', '1 null 2', '2 1'));
assert(!judge.equivalent(108, '2\n1 2', '1 null 2', '2 null 1'));
assert(judge.equivalent(108, '5\n-10 -3 0 5 9', '0 -10 5 -3 9', '0 -3 9 -10 5'));
assert(!judge.equivalent(108, '5\n-10 -3 0 5 9', '0 -10 5 -3 9', '0 -3 9 5 -10'));
assert(!judge.equivalent(20, '', 'true', 'false'));
assert(judge.equivalent(4, '', '1.0', '1'));

assert.equal(PROBLEMS.length, 100);
assert.equal(new Set(PROBLEMS.map(p => p.id)).size, 100);
assert.equal(TEMPLATES.length, 16);
assert.equal(TOP20_IDS.size, 20);
for (const id of TOP20_IDS) assert(PROBLEMS.some(p => p.id === id));
for (const p of PROBLEMS) {
  assert(TEMPLATES.some(t => t.id === p.tpl), p.title);
  const method = p.code.replaceAll('§§','');
  const wrapped = buildAcmProgram(p, method);
  assert.equal(wrapped.code.split('\n').slice(wrapped.offset, wrapped.offset + method.split('\n').length).join('\n'), method);
  const cases = judge.cases(p.id, ACM_SPECS[p.id], DRILLS[p.id]);
  assert.equal(new Set(cases.map(([input])=>input)).size, cases.length, p.title);
  const { detail, slug, ex } = PROBLEM_DOCS[p.id];
  assert(detail && slug && ex && ACM_SPECS[p.id].desc, p.title);
  assert.equal(DRILLS[p.id].length, 4);
  for (const code of [p.code, buildAcmProgram(p)]) {
    assert.match(code, /§§.+?§§/);
    assert(!code.replace(/§§.+?§§/g, '').includes('§'), p.title);
  }
}
console.log('Validated 100 problems, drills, code blanks and template references.');

if (process.argv.includes('--java')) {
  const cwd = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'hot100-'));
  try {
    const programs = PROBLEMS.flatMap(p => [
      {p, dir:'acm'+p.id, code:buildAcmProgram(p).replaceAll('§§', '')},
      {p, dir:'method'+p.id, code:buildAcmProgram(p, p.code.replaceAll('§§','')).code}
    ]);
    const files = programs.map(({dir,code}) => {
      fs.mkdirSync(path.join(cwd, dir));
      const file = dir + '/Main.java';
      fs.writeFileSync(path.join(cwd, file), 'package ' + dir + ';\n' + code);
      return file;
    });
    execFileSync('javac', ['-encoding', 'UTF-8', ...files], {cwd});
    for (const {p:{id,title},dir} of programs) {
      const sample = ACM_SPECS[id];
      for (const [input, expected] of judge.cases(id, sample, DRILLS[id])) {
        const output = execFileSync('java', ['-cp', '.', dir + '.Main'], {
          cwd, input: input + '\n', encoding: 'utf8', timeout: 5000
        });
        assert(judge.equivalent(id,input,expected,output), '#' + id + ' ' + title + ' ' + JSON.stringify({input,expected,output}));
      }
    }
    console.log('Compiled 100 ACM programs and 100 method submissions and verified all sample, boundary and additional judge cases.');
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

// Test scheduling without waiting in real time or touching browser storage.
let now = Date.now();
const practice = fs.readFileSync(path.join(__dirname, '../source/hot100/practice.js'), 'utf8');
const model = vm.runInNewContext(source + '\n' + practice + `
  let data = readBackup({1:'green', 3:'yellow'});
  ({ data, due, wrong, rate, recommend, readBackup, searchProblems, optionsFor, normalized, signature })
`, { Date:{now:()=>now}, localStorage:{setItem(){}} });
assert(model.due(3));
assert(!model.due(1));
assert.equal(model.recommend('smart').id, 3);
assert.throws(() => model.readBackup({'nonsense':'green'}));
assert.throws(() => model.readBackup({3:'unknown'}));
assert.equal(model.searchProblems('#1').length, 1);
assert.equal(model.searchProblems('twoSum')[0].id, 1);
assert.equal(model.normalized('x + 1;'), model.normalized('x+1'));
assert.notEqual(model.normalized('x++'), model.normalized('x + +'));
for (const p of PROBLEMS) {
  const options = model.optionsFor(p).map(t => t.id);
  assert.equal(new Set(options).size, 4);
  assert(options.includes(p.tpl));
  assert(model.signature(p), p.title);
}
model.rate(3, 'red');
assert(!model.due(3) && model.wrong(3));
now += 600000;
assert(model.due(3));
model.rate(3, 'green');
assert(!model.due(3) && !model.wrong(3));
for (const days of [3, 7, 14, 30, 30]) {
  now += days * 86400000 - 1;
  assert(!model.due(3));
  now++;
  assert(model.due(3));
  model.rate(3,'green');
}
model.data.drafts[3] = {blind:'int a;',acm:'class Main {}'};
assert.deepEqual(model.readBackup(JSON.parse(JSON.stringify(model.data))).drafts[3], {blind:'int a;',acm:'class Main {}'});
console.log('Verified backup migration, spaced review, search, signatures and quiz choices.');

require('./check-hot100-runner.cjs')().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
