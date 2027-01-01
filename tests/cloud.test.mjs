import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const src = ['lang', 'tg'].map(f => readFileSync(new URL(`../${f}.js`, import.meta.url), 'utf8')).join('\n');
const prof = o => JSON.stringify({ era: 3, coins: 0, own: [], done: [], st: {}, ...o });

// запускает tg.js с поддельным Telegram; late — облако отвечает уже после начала игры
function run({ local, cloud, late = false, err = null }) {
  const ls = new Map(Object.entries(local)),
    sent = {};
  let answer,
    timers = [];
  const noop = () => {};
  const el = () => ({ dataset: {} });
  const ctx = {
    navigator: { language: 'ru' },
    console,
    performance: { now: () => 0 },
    Date,
    location: {},
    innerWidth: 390,
    innerHeight: 844,
    localStorage: { getItem: k => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, String(v)) },
    document: {
      createElement: el,
      getElementById: el,
      head: { append: noop },
      body: { append: noop },
      documentElement: { classList: { add: noop } },
      addEventListener: noop,
    },
    addEventListener: noop,
    dispatchEvent: noop,
    setTimeout: (f, t) => timers.push([f, t]),
    clearTimeout: noop,
    Telegram: {
      WebApp: new Proxy(
        {
          platform: 'ios',
          isVersionAtLeast: () => true,
          HapticFeedback: {},
          CloudStorage: {
            getItems: (_, cb) => (answer = () => cb(err, cloud)),
            setItem: (k, v) => (sent[k] = v),
          },
        },
        { get: (t, k) => (k in t ? t[k] : noop) },
      ),
    },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const fire = () => {
    const q = timers;
    timers = [];
    q.forEach(([f]) => f());
  };
  if (late) fire();
  answer();
  fire();
  return { ls, sent };
}

test('два устройства: монеты от свежей копии, вещи и рекорды от обеих', () => {
  const { ls } = run({
    local: {
      'luza.ts': '100',
      'luza.best': '9',
      'luza.profile': prof({ coins: 500, own: ['ball:eye'], st: { foes: 9, pots: 3 } }),
    },
    cloud: {
      luza_ts: '200',
      luza_best: '4',
      luza_profile: prof({ coins: 40, own: ['cue:bone'], st: { foes: 4, pots: 80 } }),
    },
  });
  const p = JSON.parse(ls.get('luza.profile'));
  assert.equal(p.coins, 40);
  assert.deepEqual(p.own.sort(), ['ball:eye', 'cue:bone']);
  assert.deepEqual(p.st, { foes: 9, pots: 80 });
  assert.equal(ls.get('luza.best'), '9');
});

test('прошлый сезон с новым не смешивается', () => {
  const now = prof({ coins: 5 });
  const { ls } = run({
    local: { 'luza.ts': '200', 'luza.profile': now },
    cloud: { luza_ts: '100', luza_profile: prof({ era: 2, own: ['ball:gold'] }) },
  });
  assert.equal(ls.get('luza.profile'), now);
});

test('новое устройство берёт всё из облака', () => {
  const cloud = prof({ coins: 77 });
  const { ls } = run({ local: {}, cloud: { luza_ts: '100', luza_profile: cloud, luza_run: '{"x":1}' } });
  assert.equal(ls.get('luza.profile'), cloud);
  assert.equal(ls.get('luza.run'), '{"x":1}');
});

test('облако опоздало и оно новее: не затираем ни там, ни тут', () => {
  const mine = prof({ coins: 1 });
  const { ls, sent } = run({
    late: true,
    local: { 'luza.ts': '100', 'luza.profile': mine },
    cloud: { luza_ts: '200', luza_profile: prof({ coins: 9 }) },
  });
  assert.equal(ls.get('luza.profile'), mine);
  assert.deepEqual(sent, {});
});
