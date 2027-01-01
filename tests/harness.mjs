// Поднимает игру без браузера: настоящие файлы из js/, вместо страницы заглушки.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
export const FILES = eval(/const FILES ?= ?(\[[^\]]+\])/.exec(read('tg.js'))[1]);

const noop = () => {};
const canvas2d = () =>
  new Proxy(
    { measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop: noop }) },
    { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => ((t[k] = v), true) },
  );
function element() {
  const e = {
    style: { setProperty: noop },
    dataset: {},
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    children: [],
    hidden: false,
    innerHTML: '',
    textContent: '',
    clientWidth: 390,
    clientHeight: 700,
    offsetWidth: 10,
    getContext: canvas2d,
    querySelectorAll: () => [],
    querySelector: () => null,
    append: noop,
    focus: noop,
    blur: noop,
    setAttribute: noop,
    addEventListener: noop,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }),
  };
  return e;
}

// storage переживает «перезагрузку»: передай его в следующий boot
export async function boot({ storage = new Map(), seed = 1, lang = 'ru' } = {}) {
  const els = {};
  let s = seed;
  const rng = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const ctx = {
    console,
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)) },
    matchMedia: () => ({ matches: false }),
    document: {
      getElementById: id => (els[id] ??= element()),
      createElement: element,
      addEventListener: noop,
      hidden: false,
      activeElement: null,
    },
    addEventListener: noop,
    requestAnimationFrame: noop,
    ResizeObserver: class {
      observe() {}
    },
    Image: class {
      set src(_) {
        this.onload?.();
      }
    },
    performance: { now: () => 0 },
    getComputedStyle: () => ({ fontSize: '16px' }),
    setTimeout: noop,
    clearTimeout: noop,
    fetch: () => new Promise(noop),
    innerWidth: 390,
    innerHeight: 844,
    navigator: { language: lang },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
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
