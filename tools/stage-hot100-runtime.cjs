const fs = require('node:fs');
const path = require('node:path');
const repo = path.resolve(__dirname, '..');
const pkg = path.join(repo, 'node_modules', '@project516', 'java-web');
const runtime = path.join(repo, 'public', 'hot100', 'judge-runtime');
const dist = path.join(pkg, 'dist');
fs.mkdirSync(path.join(runtime, 'jdk'), { recursive: true });
for (const file of ['java-web-worker.js', 'boot.pack']) {
  fs.copyFileSync(path.join(dist, file), path.join(runtime, file));
}
// Keep the upstream JDK image intact; only the jars needed by a submission
// are requested by the VM, not the full directory.
fs.cpSync(path.join(dist, 'jdk'), path.join(runtime, 'jdk'), { recursive: true });
fs.copyFileSync(path.join(pkg, 'LICENSE'), path.join(runtime, 'LICENSE-java-web.txt'));
const version = JSON.parse(fs.readFileSync(path.join(pkg, 'package.json'), 'utf8')).version;
fs.writeFileSync(path.join(runtime, 'SOURCE.txt'),
  `java-web ${version}, AGPL-3.0-only, unmodified browser worker.\n` +
  'Corresponding source and build instructions: https://github.com/Project516/java-web/tree/b875737a0100280959461560296c0467c28d5921\n' +
  `Published package: https://www.npmjs.com/package/@project516/java-web/v/${version}\n` +
  'Bundled OpenJDK: GPL-2.0 with Classpath Exception; see jdk/legal.\n' +
  'OpenJDK source: https://github.com/openjdk/jdk25u\n');

// java-web reads 64 KiB JDK ranges synchronously. Ship the ranges observed in
// the HOT 100 corpus together so the first javac doesn't make dozens of trips.
// This is only an optimization. Unlisted bytes still come from the original JDK.
if (version === '0.1.3') {
  const { gzipSync } = require('node:zlib');
  const profile = {
    'boot.pack': null, 'jdk/app.pack': null, 'jdk/javac.pack': null,
    'jdk/jdk.compiler.jar': [0,1,3,4,8,15,16,18,19,27,28,37,42,45,46,47,51,52,53,54,55,56,61,73,79,83,89,90,93,114,115,116,117,120,123,125,126,127,128,129],
    'jdk/jdk.internal.opt.jar': [2],
    'jdk/image.jar': [66,67,68,74,100,149,150,152,153,154,155,180,181,192,193,195,197,227,228,240,314,315,316,482,483,489]
  };
  const index = [], chunks = [];
  for (const [name, blocks] of Object.entries(profile)) {
    const file = fs.readFileSync(path.join(dist, name));
    const blockSize = 65536;
    for (let i = 0; i < (blocks?.length ?? 1); i++) {
      const start = blocks ? blocks[i] * blockSize : 0;
      while (blocks && blocks[i+1] === blocks[i]+1) i++;
      const bytes = file.subarray(start, blocks ? (blocks[i]+1) * blockSize : file.length);
      index.push([name, start, bytes.length, file.length]);
      chunks.push(bytes);
    }
  }
  const header = Buffer.from(JSON.stringify(index) + '\n');
  const pack = gzipSync(Buffer.concat([header, ...chunks]), {level: 6});
  fs.writeFileSync(path.join(runtime, 'preload-' + version + '.bin'), pack);
  console.log('Java preload bundle: ' + (pack.length / 1048576).toFixed(2) + ' MiB');
}
