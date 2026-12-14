// Rebuild the self-contained browser editor with npm ci && node build.cjs in this directory.
const fs = require('node:fs');
const path = require('node:path');
const output = path.resolve(__dirname, '../../source/hot100');
const { metafile } = require('esbuild').buildSync({
  entryPoints:['editor.js'], outfile:path.join(output, 'editor.min.js'), bundle:true,
  globalName:'JavaEditor', preserveSymlinks:true, target:'es2020', minify:true, metafile:true
});
const packages = new Set(Object.keys(metafile.inputs).filter(f => f.startsWith("node_modules/")).map(f => f.match(/^node_modules\/(?:@[^/]+\/)?[^/]+/)[0]));
const licenses = [...packages].sort().map(dir => {
  const name = fs.readdirSync(dir).find(s => /^license/i.test(s));
  return dir.slice(13) + '\n' + fs.readFileSync(path.join(dir, name), 'utf8').trim();
});
fs.writeFileSync(path.join(output, 'editor.LICENSE.txt'), licenses.join('\n\n') + '\n');
