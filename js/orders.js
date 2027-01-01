'use strict';
/* ---------- заказ и трюки ---------- */
let winds = 0,
  rails = 0,
  lastPot = -9,
  order = null,
  order2 = null,
  brk = true,
  isBrk = false,
  first = null,
  preW = 0,
  touched = null,
  tricks = [],
  kinged = false;
const startE = () => (S.kit == 'aim' ? 16 : 24) + 10 * S.mods.energy;
const clear = (x0, y0, x1, y1, pad, skip) => {
  const dx = x1 - x0,
    dy = y1 - y0,
    L = Math.hypot(dx, dy) || 1;
  return !balls.some(b => {
    if (skip.includes(b) || b.k == 'ghost') return false;
    const t = ((b.x - x0) * dx + (b.y - y0) * dy) / L;
    if (t < 0 || t > L) return false;
    return Math.abs((b.x - x0) * dy - (b.y - y0) * dx) / L < b.r + pad - 0.5;
  });
};
// Все прямые удары, которые можно сыграть: какой шар, в какую лузу, под каким углом бить
function plays() {
  const c = cue(),
    out = [];
  if (!c) return out;
  for (const b of balls) {
    if (b.k == 'cue' || b.k == 'ghost') continue;
    for (let i = 0; i < 6; i++) {
      if (eats(i)) continue;
      const p = POCK[i],
        px = Math.max(4, Math.min(W - 4, p[0])),
        py = Math.max(4, Math.min(H - 4, p[1])),
        dx = px - b.x,
        dy = py - b.y,
        d = Math.hypot(dx, dy) || 1,
        ux = dx / d,
        uy = dy / d;
      if (i > 3 && Math.abs(ux) < 0.5) continue;
      const gx = b.x - ux * (b.r + R),
        gy = b.y - uy * (b.r + R);
      if (gx < R || gx > W - R || gy < R || gy > H - R) continue;
      const ex = gx - c.x,
        ey = gy - c.y,
        e = Math.hypot(ex, ey) || 1,
        cos = (ex * ux + ey * uy) / e;
      if (cos < 0.5) continue;
      if (!clear(b.x, b.y, px, py, b.r, [b, c]) || !clear(c.x, c.y, gx, gy, R, [b, c])) continue;
      out.push({ b, p: i, a: Math.atan2(ey, ex), e: (d + e * 0.6) / cos });
    }
  }
  return out.sort((a, b) => a.e - b.e);
}
const orders = () => [order, order2];
function newOrder() {
  order = order2 = null;
  S.hole = -1;
  for (const b of balls) b.ord = 0;
  const all = brk ? [] : plays();
  if (all.length) {
    const o = (S.lay == 'first' && !S.used && all.find(x => x.b == balls[1] && !x.p)) || gpick(all.slice(0, 5));
    o.b.ord = 1;
    order = { b: o.b, p: o.p, id: 1 };
    if (has('client')) {
      const q = all.filter(x => x.b != o.b).slice(0, 5);
      if (q.length) {
        const z = gpick(q);
        z.b.ord = 2;
        order2 = { b: z.b, p: z.p, id: 2 };
      }
    }
  }
  if (has('hole')) S.hole = order ? order.p : gpick([0, 1, 2, 3].filter(i => !eats(i)));
}
const TK = {
  'Заказ': () => 5 + 3 * has('tip'),
  'Чисто': () => 2 + 2 * has('clean'),
  'Дуплет': () => 3 + 3 * has('dup'),
  'От борта': () => 3 + 4 * has('ric'),
  'Передача': () => 3 + 6 * has('team'),
  'Пара': () => 2,
  'Хет-трик': () => 3,
  'Чистка': () => 5,
  'Король': () => 10,
};
function trick(n) {
  const k = TK[n]();
  mult = Math.ceil(mult * k);
  chips += 50 * has('show');
  if (!S.seen.includes(n)) S.seen.push(n);
  if (n == 'Заказ' && (S.rush | 0) < (has('client') ? 3 : has('rush'))) {
    S.rush = (S.rush | 0) + 1;
    pop(W / 2, H * 0.3, _t('Старт +3'), PAP, 26);
  }
  tricks.push(n);
  inc('t:' + n);
  fx.push({
    x: W / 2,
    y: H * 0.36 + 34 * ((tricks.length - 1) % 5),
    t: _t(n) + ' ×' + k,
    c: n == 'Заказ' ? OCH : PAP,
    s: n == 'Заказ' ? 34 : 28,
    l: 1.6,
    hold: 1,
  });
  sTrick(tricks.length - 1);
}
function judge(b, i) {
  // шар b упал в лузу i
  if (isBrk) return;
  for (const o of [order, order2])
    if (o && b.ord === o.id && o.p == i) {
      for (const q of balls) if (q.ord === o.id) q.ord = 0;
      if (o == order) order = null;
      else order2 = null;
      trick('Заказ');
    }
  if (has('king') && !kinged && (b.wl || (b == first && preW))) {
    kinged = true;
    trick('Король');
  }
  if (b.shots == 0 && b.hits == 1) {
    if (b.by == 'cue' && b == first) {
      if (preW) trick('От борта');
      if (b.wl) trick('Дуплет');
      if (!preW && !b.wl && touched.size == 1) trick('Чисто');
    } else if (b.by && b.by == first) trick('Передача');
  }
  if (shotPots == 2) trick('Пара');
  if (shotPots == 3) trick('Хет-трик');
  if (shotPots == 5) trick('Чистка');
}
