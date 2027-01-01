// Переигрывает вечер настоящими файлами игры, только без экрана и звука.
// Вход — номер случайности и журнал решений (js/log.js), выход — что получилось на самом деле
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const noop = () => {};
const canvas2d = () =>
  new Proxy(
    { measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop: noop }) },
    { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => ((t[k] = v), true) },
  );
function element() {
  return {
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
}
// заглушка страницы: ею же пользуются тесты игры
export function page({ storage = new Map(), lang = 'ru', ...more } = {}) {
  const els = {};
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
    ...more,
  };
  ctx.window = ctx;
  return { ctx: vm.createContext(ctx), els };
}
export const filesOf = root =>
  JSON.parse(
    /const FILES ?= ?(\[[^\]]+\])/
      .exec(readFileSync(join(root, 'tg.js'), 'utf8'))[1]
      .replace(/'/g, '"')
      .replace(/,\s*\]/, ']'),
  );

const scripts = new Map(); // разобранные файлы игры, по одной записи на версию
function load(root) {
  if (!scripts.has(root)) {
    const one = p => new vm.Script(readFileSync(join(root, p), 'utf8'), { filename: p });
    scripts.set(root, [one('lang.js'), ...filesOf(root).map(f => one(`js/${f}.js`))]);
    if (scripts.size > 4) scripts.delete(scripts.keys().next().value);
  }
  return scripts.get(root);
}

// Выполняется внутри игры. Каждое решение проходит через те же функции, что и у игрока;
// игра сама пишет журнал, и если решение в нём не появилось, значит, оно невозможно
const DRIVER = String.raw`(log => {
  const { seed, h, a } = log, [, kit, tut, bits, lay] = h, own = k => Object.prototype.hasOwnProperty.call(k[0], k[1]);
  if (!own([KITS, kit]) || (lay && !own([LAYS, lay]))) return { err: 'head' };
  pop = burst = wave = live = coach = show = toast = () => {};
  hud = keepRun;
  Object.keys(FUSE).forEach((k, i) => { if (bits & (1 << i)) P.st['f:' + k] = 1; });
  P.st.fuses = Object.keys(FUSE).filter(k => P.st['f:' + k]).length;
  P.st.shots = 9;
  lastLay = lay;
  window.RATE = { ticket: () => ({ t: 'sim', s: seed }), push() {}, ask: () => false };
  const settle = () => { while (__later.length) { const f = __later.shift(); if (f === won || f === over) f(); } };
  const n36 = s => (/^-?[0-9a-z]{1,6}$/.test(s) ? parseInt(s, 36) : NaN);
  const act = x => {
    const v = x.slice(1);
    if (x[0] == 's') {
      const [p, q] = v.split(',').map(n36);
      if (!(Math.abs(p) <= 3141593 && q >= 50 && q <= 1000)) return;
      if (S.phase == 'intro') sit();
      shoot(p / A6, q / 1000);
      for (let i = 0; S.phase == 'roll'; i++) {
        if (i > 30000) return;
        step(DT);
        if (!moving()) endShot();
      }
      fx = []; sparks = [];
    } else if (x == 't') takeIt();
    else if (x[0] == 'c') S.pick && S.pick[+v] && takeCard(S.pick[+v]);
    else if (x == 'n') takeCard('');
    else if (x[0] == 'b') buy(+v);
    else if (x[0] == 'u') { const k = Object.keys(CARDS)[+v]; k && upgrade(k); }
    else if (x == 'r') reroll();
    else if (x == 'x') onward();
    else if (x == 'd0' || x == 'd1') enter(+x[1]);
    settle();
  };
  begin(kit, !!tut);
  settle();
  for (let i = 0; i < a.length; i++) {
    act(a[i]);
    if (LG.a.length != i + 1 || LG.a[i] !== a[i]) return { err: 'move', at: i, phase: S.phase, r: S.round, s: S.bsh };
  }
  return { r: S.round, s: S.bsh, m: S.bm, kit: S.kit, vic: S.vic ? 1 : 0, cards: Object.keys(S.cards).join(' ') };
})`;

export function replay(root, log) {
  const later = [];
  const { ctx } = page({
    loadFailed: true, // главный экран не запускаем
    setTimeout: f => later.push(f),
    __later: later,
    console: { warn: noop, error: noop, log: noop },
  });
  for (const s of load(root)) s.runInContext(ctx);
  return vm.runInContext(DRIVER, ctx)(log);
}
