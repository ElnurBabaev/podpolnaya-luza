'use strict';
/* ---------- расстановки ---------- */
const spiral = (x, y, n, g = 24) => {
  const o = [[x, y]];
  for (let q = 1; o.length < n; q++)
    for (let i = 0; i < 6 * q && o.length < n; i++) {
      const t = (i / (6 * q)) * 6.283;
      o.push([x + Math.cos(t) * g * q, y + Math.sin(t) * g * q]);
    }
  return o.slice(0, n);
};
const arc = (x, y, r, n, t0 = 0) =>
  Array.from({ length: n }, (_, i) => [x + Math.cos(t0 + (i / n) * 6.283) * r, y + Math.sin(t0 + (i / n) * 6.283) * r]);
const FIRST = [200, 230]; // биток в первой партии: близко к цели, чтобы первый удар почти всегда удавался
const LAYS = {
  pock: [
    _t('Шары у луз'),
    n => {
      const o = [],
        P0 = shuf([
          [32, 32, 1, 1],
          [W - 32, 32, -1, 1],
          [28, H / 2, 1, -0.5],
          [W - 28, H / 2, -1, -0.5],
          [32, H - 32, 1, -1],
          [W - 32, H - 32, -1, -1],
        ]);
      for (let q = 0; o.length < n; q++)
        for (const [x, y, a, b] of P0) {
          if (o.length >= n) break;
          const e = q * 30;
          o.push([x + a * (e + grnd(0, 14)), y + b * (e + grnd(0, 14))]);
        }
      return o;
    },
  ],
  chain: [
    _t('Цепочка'),
    n => {
      const o = [],
        f = gpick([-1, 1]),
        h = grnd(30, 70);
      for (let i = 0; i < n; i++) {
        const row = (i / 11) | 0,
          t = (i % 11) / (Math.min(n, 11) - 1 || 1);
        o.push([W / 2 + f * (t - 0.5) * 290, 150 + row * 46 + Math.sin(t * 6.283) * h]);
      }
      return o;
    },
  ],
  bomb: [
    _t('Вокруг бомбы'),
    n => {
      const o = [[W / 2, 190]],
        t = grnd(0, 1);
      o.push(...arc(W / 2, 190, 62, Math.min(6, n - 1), t));
      if (n > 7) o.push(...arc(W / 2, 190, 108, Math.min(9, n - 7), t));
      while (o.length < n) o.push([grnd(40, W - 40), grnd(330, 360)]);
      return o;
    },
  ],
  piles: [
    _t('Две кучки'),
    n => {
      const f = gpick([0, 1]),
        k = n >> 1;
      return [...spiral(f ? 95 : 265, 120, n - k, 38), ...spiral(f ? 265 : 95, 255, k, 38)];
    },
  ],
  stairs: [
    _t('Лесенка'),
    n => {
      const f = gpick([-1, 1]);
      return Array.from({ length: n }, (_, i) => {
        const r = (i / 8) | 0,
          q = i % 8;
        return [W / 2 + f * (-125 + q * 36 + r * 14), (n > 16 ? 50 : 80) + q * 34 - r * 40 + (r ? 0 : grnd(-4, 4))];
      });
    },
  ],
  wall: [
    _t('Стена с дырой'),
    n => {
      const g = gpick([1, 2, 3, 4, 5, 6, 7, 8]),
        o = [];
      for (let r = 0; o.length < n; r++)
        for (let i = 0; i < 10 && o.length < n; i++)
          if (i != g && i != (g + 1) % 10) o.push([36 + i * 32, 235 - r * 44]);
      return o;
    },
  ],
  ring: [
    _t('Подкова'),
    n => {
      const k = Math.min(n, 13),
        f = grnd(-0.12, 0.12),
        o = Array.from({ length: k }, (_, i) => {
          const t = 2.36 + f + (i / (k - 1 || 1)) * 4.71;
          return [W / 2 + Math.cos(t) * 112, 195 + Math.sin(t) * 112];
        });
      if (n > k) o.push(...spiral(W / 2, 195, n - k));
      return o;
    },
  ],
  romb: [
    _t('Ромб'),
    n => {
      const m = Math.ceil(Math.sqrt(n)),
        g = m < 4 ? 56 : m < 5 ? 42 : 34,
        o = [];
      for (let i = 0; i < m; i++)
        for (let j = 0; j < m; j++) o.push([W / 2 + (i - j) * g * 0.76, 195 + (i + j - m + 1) * g * 0.76]);
      o.sort((a, b) => Math.hypot(a[0] - W / 2, a[1] - 195) - Math.hypot(b[0] - W / 2, b[1] - 195));
      if (n == 7) return o.filter((_, i) => i != 1 && i != 4);
      return o.slice(m * m - n);
    },
  ],
  cross: [
    _t('Крест'),
    n => {
      const o = [[W / 2, 195]],
        t = gpick([0, 0.785]);
      for (let q = 1; o.length < n && q < 4; q++)
        for (let i = 0; i < 4 && o.length < n; i++)
          o.push([W / 2 + Math.cos(t + i * 1.571) * 44 * q, 195 + Math.sin(t + i * 1.571) * 44 * q]);
      for (let i = 0; o.length < n; i++)
        o.push([
          W / 2 + Math.cos(t + 0.785 + i * 1.571) * (62 + (i >> 2) * 36),
          195 + Math.sin(t + 0.785 + i * 1.571) * (62 + (i >> 2) * 36),
        ]);
      return o;
    },
  ],
  snail: [
    _t('Улитка'),
    n => {
      const o = [];
      let t = grnd(0, 6.28),
        q = n < 10 ? 34 : 24;
      for (let i = 0; i < n; i++) {
        o.push([W / 2 + Math.cos(t) * q, 190 + Math.sin(t) * q]);
        t += (n < 10 ? 46 : 33) / q;
        q += ((n < 10 ? 46 : 33) / q) * (n < 10 ? 13 : 7);
      }
      return o;
    },
  ],
  rain: [
    _t('Россыпь'),
    n => {
      const o = [];
      for (let i = 0; o.length < n && i < 4000; i++) {
        const x = grnd(36, W - 36),
          y = grnd(36, H - 190),
          m = i < 2000 ? 52 : 30;
        if (o.every(q => Math.hypot(q[0] - x, q[1] - y) > m)) o.push([x, y]);
      }
      return o;
    },
  ],
  pyr: [
    _t('Пирамида'),
    n => {
      const o = [];
      for (let r = 0; o.length < n; r++)
        for (let q = 0; q <= r && o.length < n; q++)
          o.push([W / 2 + (q - r / 2) * (R * 2 + 1.5), Math.max(30, 175 - r * (R * 1.75 + 1.5))]);
      return o;
    },
  ],
  // первая в жизни партия: первый шар висит у левой верхней лузы прямо напротив битка
  first: [
    _t('Первая партия'),
    () => [
      [29.5, 33.4],
      [262, 96],
      [300, 150],
      [236, 168],
      [310, 214],
      [196, 110],
      [318, 92],
    ],
  ],
};
function rack() {
  order = order2 = null;
  const c = cue();
  const names = Object.keys(LAYS).filter(
    k => k != 'first' && k != S.lay && !(S.fst && k == 'pyr') && (k != 'bomb' || S.deck.includes('bomb')),
  );
  for (let t = 0; t < 12; t++) {
    S.lay = S.tut == 1 && !S.used ? 'first' : gpick(names);
    const d = S.lay == 'first' ? [...S.deck] : shuf([...S.deck]);
    if (S.lay == 'bomb') {
      d.splice(d.indexOf('bomb'), 1);
      d.unshift('bomb');
    }
    if (c && S.lay == 'first') [c.x, c.y] = FIRST;
    balls = c ? [c] : [];
    const fix = S.lay == 'pock' || S.lay == 'pyr' || S.lay == 'first',
      mir = S.lay == 'first' ? 1 : gpick([1, -1]),
      sx = fix ? 0 : grnd(-18, 18),
      sy = fix ? 0 : 14 + grnd(-26, 20),
      j = S.lay == 'pyr' || S.lay == 'first' ? 0 : 2.5,
      q0 = grnd(0, 7) | 0;
    LAYS[S.lay]
      [1](d.length)
      .forEach(([x, y], i) =>
        balls.push(
          mk(d[i], W / 2 + (x - W / 2) * mir + sx + grnd(-j, j), y + sy + grnd(-j, j), { c: COL[(i + q0) % 7] }),
        ),
      );
    for (let k = 0; k < 40; k++) separate();
    brk = S.lay == 'pyr';
    if (brk || !c || plays().length > 0) break;
  }
  S.fst = false;
  lastLay = S.lay;
  store.set('luza.lay', lastLay);
}
