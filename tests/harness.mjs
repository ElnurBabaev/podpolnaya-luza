// Поднимает игру без браузера: настоящие файлы из js/, вместо страницы заглушки.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { filesOf, page } from '../server/sim.mjs';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
export const ROOT = fileURLToPath(root);
export const FILES = filesOf(ROOT);

// storage переживает «перезагрузку»: передай его в следующий boot
export async function boot({ storage = new Map(), seed = 1, lang = 'ru', ...more } = {}) {
  let s = seed;
  const rng = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const { ctx, els } = page({ storage, lang, ...more });
  const run = code => vm.runInContext(code, ctx);
  ctx.__rng = rng;
  run('Math.random=__rng');
  vm.runInContext(read('lang.js'), ctx, { filename: 'lang.js' });
  for (const f of run('LANG') == 'en' ? ['en', ...FILES] : FILES)
    vm.runInContext(read(`js/${f}.js`), ctx, { filename: `js/${f}.js` });
  run('live=()=>{}');
  await new Promise(done => setTimeout(done, 5)); // start() ждёт картинки
  return { run, storage, els, rng };
}
// докатить текущий удар до конца
export const settle = g =>
  g.run(
    `{let n=0;while(S.phase=='roll'&&n++<20000){step(DT);if(!moving())endShot()}if(n>=20000)throw Error('шары не встали')}`,
  );
