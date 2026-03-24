/**
 * build.js — Simple build script
 * Copies src/ into build/static/ for packaging
 */
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, 'src');
const dest = path.join(__dirname, 'build', 'static');

fs.mkdirSync(dest, { recursive: true });

fs.readdirSync(src).forEach(file => {
  fs.copyFileSync(path.join(src, file), path.join(dest, file));
  console.log(`Copied: ${file} → build/static/${file}`);
});

console.log('\n✅ Build complete → build/static/');
