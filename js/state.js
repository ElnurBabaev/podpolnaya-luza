'use strict';
/* ---------- шары и товары ---------- */
const BALL = {
  plain: [_t('Обычный шар'), _t('Ещё один шар, который можно забить.'), 2],
  bomb: [_t('Бомба'), _t('От удара взрывается и расшвыривает соседей.'), 4],
  doll: [_t('Матрёшка'), _t('От сильного удара распадается на две, а те ещё на две.'), 5],
  magnet: [_t('Магнит'), _t('Задели — стягивает всех к себе.'), 4],
  ghost: [_t('Призрак'), _t('Сквозь него пролетают, а он летит следом. +30.'), 3],
};
const MOD = {
  spring: [_t('Борт-батут'), _t('Один борт бьёт сильнее и даёт +1 к множителю за отскок.'), 4, 4],
  cannon: [_t('Луза-пушка'), _t('Одна луза стреляет шаром обратно. Даже битком!'), 5, 6],
  oil: [_t('Масло'), _t('Шары катятся заметно дольше.'), 4, 3],
  energy: [_t('Вторая смена'), _t('+10 энергии на старте каждого удара.'), 4, 6],
  cue: [_t('Тяжёлый кий'), _t('+1 к начальному множителю каждого удара.'), 5, 3],
};
let lastLay = store.get('luza.lay') || '';
// кии с характером: выбираешь один на вечер, открываются победами (need — столов за вечер)
const cuL =
  '<path d="M5 45L42 5" stroke="#1b1512" stroke-width="6"/><path d="M6 44L41 6" stroke="#f1e3c2" stroke-width="2"/>';
const KITS = {
  wood: {
    n: _t('Дежурный'),
    need: 0,
    up: _t('Обычный кий без сюрпризов.'),
    i: cuL + '<circle cx="35" cy="35" r="8" fill="#f1e3c2" stroke="#1b1512" stroke-width="3"/>',
  },
  bomb: {
    n: _t('Подрывник'),
    need: 1,
    up: _t('Начинаешь с тремя бомбами вместо одной.'),
    dn: _t('На стол 4 удара вместо 5, и нет матрёшки.'),
    i:
      cuL +
      '<circle cx="31" cy="32" r="12" fill="#1b1512"/><path d="M36 21Q40 13 45 17" stroke="#1b1512" stroke-width="3" fill="none"/><path d="M45 10l1.500 5 5 1-4 3 1 5-4-3-4 2 1-5-3-4 5 0z" fill="#efa32c"/><circle cx="27" cy="28" r="3" fill="#f1e3c2"/>',
  },
  aim: {
    n: _t('Снайпер'),
    need: 2,
    up: _t('Точный удар зажигает цепочку на 8 шаров вместо 5.'),
    dn: _t('Энергии на старте меньше: 16 вместо 24.'),
    i:
      cuL +
      '<circle cx="28" cy="28" r="13" fill="#f1e3c2" stroke="#1b1512" stroke-width="3.500"/><path d="M28 9V21M28 35V47M9 28H21M35 28H47" stroke="#1b1512" stroke-width="3.500"/><circle cx="28" cy="28" r="4" fill="#c2281d"/>',
  },
  dare: {
    n: _t('Сорвиголова'),
    need: 3,
    up: _t('Каждый рискованный удар подряд даёт +2 к множителю вместо +1.'),
    dn: _t('Промах сжигает половину банка, и с первого же стола.'),
    i:
      cuL +
      '<rect x="17" y="18" width="25" height="25" rx="3" fill="#c2281d" stroke="#1b1512" stroke-width="3.500" transform="rotate(-12 30 30)"/><g fill="#f1e3c2"><circle cx="23" cy="26" r="2.600"/><circle cx="30" cy="31" r="2.600"/><circle cx="37" cy="36" r="2.600"/><circle cx="35" cy="23" r="2.600"/><circle cx="25" cy="38" r="2.600"/></g>',
  },
  trade: {
    n: _t('Барыга'),
    need: 5,
    up: _t('5 жетонов на старте, и вечер начинается с «Чёрного хода».'),
    dn: _t('После победы карта из двух, а не из трёх, и на 2 жетона меньше: доля поставщика.'),
    i:
      cuL +
      '<circle cx="29" cy="31" r="13" fill="#c2281d" stroke="#1b1512" stroke-width="3.500"/><circle cx="29" cy="31" r="7" fill="#f1e3c2" stroke="#1b1512" stroke-width="2.500"/><path d="M29 18V23M29 39V44M16 31H21M37 31H42" stroke="#f1e3c2" stroke-width="4"/>',
  },
};
const vs = q => `<svg viewBox="0 0 48 48" aria-hidden="true">${q}</svg>`,
  kitOn = k => (P.st.foes || 0) >= KITS[k].need;
const kitT = k => `<span>${KITS[k].up}</span>${KITS[k].dn ? `<em class="dn">${KITS[k].dn}</em>` : ''}`;
const fresh = (kit = 'wood') => ({
  kit,
  ord: newOrd(),
  hb: 1,
  hard: 0,
  path: -1,
  bsh: 0,
  bm: 0,
  rec: 0,
  ...base0(),
  ...(kit == 'bomb'
    ? { deck: ['plain', 'plain', 'plain', 'plain', 'bomb', 'bomb', 'bomb'] }
    : kit == 'trade'
      ? { money: 5 }
      : {}),
});
const base0 = () => ({
  round: 0,
  money: 0,
  deck: ['plain', 'plain', 'plain', 'plain', 'plain', 'bomb', 'doll'],
  mods: { spring: 0, cannon: 0, oil: 0, energy: 0, cue: 0 },
  score: 0,
  shots: 6,
  pot: 0,
  heat: 0,
  phase: 'menu',
  tilt: 0,
  eat: 0,
  offers: [],
  cards: {},
  fused: {},
  used: 0,
  hole: -1,
  pick: null,
  msg: '',
  lay: lastLay,
  fst: true,
  seen: [],
  rush: false,
  safe: false,
  swept: false,
  kg: 0,
  vic: 0,
  win: 0,
  tut: 0,
  kb: 'tilt',
  bs: 0,
  v: 3,
  upg: 0,
});
let S = fresh(),
  balls = [],
  fx = [],
  sparks = [],
  chips = 0,
  mult = 1,
  energy = 0,
  events = 0,
  rollT = 0,
  shake = 0,
  shotPots = 0,
  aim = null,
  ang = -Math.PI / 2,
  pow = 0.7,
  keys = false,
  scratch = false,
  near = false,
  best = +store.get('luza.best') || 0;
const maxS = () => Math.max(1, 5 - has('allin') - (S.kit == 'bomb' ? 1 : 0) - (S.hard ? HARD.shots : 0));
let eTop = 24;
const POCK = [
  [-3, -3, 27],
  [W + 3, -3, 27],
  [-3, H + 3, 27],
  [W + 3, H + 3, 27],
  [-9, H / 2, 25],
  [W + 9, H / 2, 25],
];
const CAN = [4, 5, 0, 1, 2, 3],
  SPR = ['l', 'r', 't', 'b'];
const COL = ['#e9b52f', '#2f62b8', '#d8432f', '#6b3c94', '#e3752a', '#3a9a68', '#8c2635'];
const mk = (k, x, y, o = {}) => ({
  k,
  x,
  y,
  vx: 0,
  vy: 0,
  r: R,
  c: pick(COL),
  lv: 3,
  cd: 0,
  mag: 0,
  glow: 0,
  shots: 0,
  used: false,
  a: 0,
  ...o,
});
function separate() {
  for (let i = 0; i < balls.length; i++)
    for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i],
        b = balls[j],
        dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy) || 0.01,
        o = a.r + b.r + 0.4 - d;
      if (o > 0) {
        const m = a.k == 'cue' ? 0 : b.k == 'cue' ? 1 : 0.5;
        a.x -= (dx / d) * o * m;
        a.y -= (dy / d) * o * m;
        b.x += (dx / d) * o * (1 - m);
        b.y += (dy / d) * o * (1 - m);
      }
    }
  for (const b of balls) {
    b.x = Math.max(b.r, Math.min(W - b.r, b.x));
    b.y = Math.max(b.r, Math.min(H - b.r, b.y));
  }
}
const cue = () => balls.find(b => b.k == 'cue');
function putCue() {
  let x = W / 2,
    y = H - 150;
  for (let i = 0; i < 60 && balls.some(b => Math.hypot(b.x - x, b.y - y) < b.r + R + 3); i++) {
    x = grnd(60, W - 60);
    y = grnd(H - 210, H - 60);
  }
  balls.push(mk('cue', x, y));
}
const setPock = () => POCK.forEach((p, i) => (p[2] = (i < 4 ? 27 : 25) + (has('wide') ? 1 + 2 * has('wide') : 0)));
// Стол целиком для сохранения. Координаты округляются и у живых шаров: удар после загрузки обязан совпасть с прерванным
const r2 = v => Math.round(v * 100) / 100,
  dollR = lv => (lv == 3 ? R : lv == 2 ? 8.6 : 6.6);
function packTable() {
  return {
    b: balls.map(b => {
      b.x = r2(b.x);
      b.y = r2(b.y);
      return [b.k, b.x, b.y, COL.indexOf(b.c), b.lv, b.ord | 0];
    }),
    o: orders().map(o => (o ? o.p : -1)),
    k: brk ? 1 : 0,
  };
}
function unpackTable(t) {
  fx = [];
  sparks = [];
  setPock();
  balls = t.b.map(([k, x, y, c, lv, ord]) =>
    mk(k, x, y, { c: COL[c] || COL[0], lv, ord, r: k == 'doll' ? dollR(lv) : R }),
  );
  [order, order2] = t.o.map((p, i) => {
    const b = p < 0 ? null : balls.find(q => q.ord === i + 1);
    return b ? { b, p, id: i + 1 } : null;
  });
  brk = !!t.k;
  chips = 0;
  mult = startM();
  energy = eTop = startE();
  paint();
}
function table() {
  balls = [];
  fx = [];
  sparks = [];
  setPock();
  S.seen = [];
  S.rush = S.used = 0;
  S.safe = S.swept = false;
  S.tilt = (gpick([0, 1, 2, 3]) * Math.PI) / 2;
  S.eat = gpick([0, 1]);
  newRule();
  putCue();
  rack();
  chips = 0;
  mult = 1;
  energy = eTop = startE();
  newOrder();
  paint();
}
