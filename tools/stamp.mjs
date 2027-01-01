// Номер версии в index.html: отпечаток всех файлов игры. Запускать перед публикацией: node tools/stamp.mjs
// Без нового номера телефоны игроков возьмут старые файлы из кэша.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root));
export function version() {
  const hash = createHash('sha256').update(read('tg.js')).update(read('report.js')).update(read('lang.js'));
  for (const dir of ['js', 'sounds', 'img'])
    for (const f of readdirSync(new URL(dir, root)).sort()) hash.update(f).update(read(`${dir}/${f}`));
  return hash.digest('hex').slice(0, 8);
}
export const stamped = () => /window\.VER="(\w+)"/.exec(read('index.html').toString())[1];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const v = version();
  const html = read('index.html').toString();
  writeFileSync(
    new URL('index.html', root),
    html.replace(/window\.VER="\w+"/, `window.VER="${v}"`).replace(/(tg|report|lang)\.js\?v=\w+/g, `$1.js?v=${v}`),
  );
  console.log('версия', v);
}
