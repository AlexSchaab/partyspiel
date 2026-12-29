// Vor jeder Veröffentlichung: node stempel.mjs
// Zählt die Version hoch, sobald sich gegenüber dem letzten Commit etwas geändert hat, und schreibt die Prüfsummen in sw.js.
// Mit --pruefen ändert das Skript nichts, sondern meldet nur, ob der Stempel passt.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const wurzel = new URL('./', import.meta.url);
const lies = (f) => readFileSync(new URL(f, wurzel));
const ordner = (d, endung) => readdirSync(new URL(d, wurzel), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? ordner(`${d}${e.name}/`, endung) : e.name.endsWith(endung) ? [`${d}${e.name}`] : []);
const dateien = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'fonts/mona-sans.woff2', ...ordner('bilder/', '.webp'), ...ordner('icons/', '.png'), ...ordner('js/', '.js')].sort();
const summe = (inhalt) => createHash('sha256').update(inhalt).digest('hex').slice(0, 16);
const summen = (vjs) => Object.fromEntries(dateien.map((f) => [f, summe(f === 'js/version.js' ? vjs : lies(f === './' ? 'index.html' : f))]));
const teile = (sw) => ({ version: +sw.match(/const VERSION = (\d+)/)[1], sums: sw.match(/const SUMS = (.*);/)[1] });

const sw = String(lies('sw.js')), vjs = String(lies('js/version.js')), jetzt = teile(sw);
if (process.argv.includes('--pruefen')) {
  const gut = JSON.stringify(summen(vjs)) === jetzt.sums && +vjs.match(/VERSION = (\d+)/)[1] === jetzt.version;
  console.log(gut ? `Version ${jetzt.version} ist richtig gestempelt` : 'Stempel passt nicht. Bitte node stempel.mjs ausführen.');
  process.exit(gut ? 0 : 1);
}
let alt = { version: 0, sums: '{}' };
try { alt = teile(execFileSync('git', ['show', 'HEAD:sw.js'], { cwd: wurzel, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch { /* erster Commit */ }
const mit = (n) => vjs.replace(/VERSION = \d+/, `VERSION = ${n}`);
const gleich = JSON.stringify(summen(mit(alt.version))) === alt.sums;
const version = gleich ? alt.version : alt.version + 1, neu = mit(version);
writeFileSync(new URL('js/version.js', wurzel), neu);
writeFileSync(new URL('sw.js', wurzel), sw.replace(/const VERSION = \d+/, `const VERSION = ${version}`).replace(/const SUMS = .*/, () => `const SUMS = ${JSON.stringify(summen(neu))};`));
console.log(`Version ${version}: ${dateien.length} Dateien gestempelt`);
