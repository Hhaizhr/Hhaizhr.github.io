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
