import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const cliEntry = path.resolve('node_modules/@tailwindcss/cli/dist/index.mjs');
const extraThemes = ['dark', 'paper', 'slate'];

function runTw(input, output) {
  execFileSync(process.execPath, [cliEntry, '-i', input, '-o', output, '--minify'], {
    stdio: 'inherit',
  });
}

fs.mkdirSync('assets/themes', { recursive: true });
for (const f of fs.readdirSync('assets/themes')) {
  if (!extraThemes.includes(f.replace(/\.css$/, ''))) {
    fs.unlinkSync(path.join('assets/themes', f));
  }
}

runTw('src/tailwind.css', 'assets/tailwind.css');

for (const id of extraThemes) {
  runTw(`themes/${id}/theme.css`, `assets/themes/${id}.css`);
}

const mainKB = (fs.statSync('assets/tailwind.css').size / 1024).toFixed(1);
console.log(`Built assets/tailwind.css (${mainKB} KB) + ${extraThemes.length} on-demand theme files.`);
