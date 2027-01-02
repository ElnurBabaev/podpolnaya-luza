'use strict';
/* ---------- рисование: линогравюра в две краски, третья (охра) только у огня и наград ---------- */
// сукно печатается своей краской: ровный тон и тёмный тон для цифр и рисунка
const FELT = {
  green: ['#c2281d', '#981c13'],
  wine: ['#7f1d40', '#5e122d'],
  blue: ['#1f5c80', '#15435f'],
  chess: ['#2f6f4e', '#235a3e'],
  space: ['#2c2644', '#1d1930'],
  dark: ['#251d19', '#3b2f29'],
};
const HEART = ['.#.#.', '#####', '#####', '.###.', '..#..'],
  COIN = ['.##.', '####', '####', '.##.'];
function ray(x, y, dx, dy) {
  let t = 1e9,
    h = null,
    n = null;
  for (const b of balls) {
    if (b.k == 'cue') continue;
    const ox = b.x - x,
      oy = b.y - y,
      p = ox * dx + oy * dy;
    if (p <= 0) continue;
    const q = ox * ox + oy * oy - p * p,
      s = (b.r + R) ** 2;
    if (q < s) {
      const u = p - Math.sqrt(s - q);
      if (u < t && u > -2) {
        t = Math.max(0, u);
        h = b;
      }
    }
  }
  const w = (u, a, b) => {
    if (u > 0 && u < t) {
      t = u;
      h = null;
      n = [a, b];
    }
  };
  if (dx) w(((dx > 0 ? W - R : R) - x) / dx, -1, 1);
  if (dy) w(((dy > 0 ? H - R : R) - y) / dy, 1, -1);
  return { t, h, n };
}
const GR = (() => {
  // случайность с зерном: рисунок стола одинаковый при каждой перерисовке
  const seed = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  // неровный, вырезанный ножом контур
  const cut = (c, q, pts, a) => {
    c.beginPath();
    pts.forEach(([x, y], i) => {
      const [u, v] = pts[(i + 1) % pts.length],
        n = Math.max(1, (Math.hypot(u - x, v - y) / 36) | 0);
      for (let k = 0; k < n; k++)
        c.lineTo(x + ((u - x) * k) / n + (q() - 0.5) * a, y + ((v - y) * k) / n + (q() - 0.5) * a);
    });
    c.closePath();
  };
  const blob = (c, q, x, y, r, a, n = 16) => {
    const p = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 6.2832,
        z = r + (q() - 0.5) * a;
      p.push([x + Math.cos(t) * z, y + Math.sin(t) * z]);
    }
    c.beginPath();
    p.forEach((u, i) => {
      const v = p[(i + 1) % n],
        m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
      if (!i) c.moveTo((p[n - 1][0] + u[0]) / 2, (p[n - 1][1] + u[1]) / 2);
      c.quadraticCurveTo(u[0], u[1], m[0], m[1]);
    });
    c.closePath();
  };
  const burstPath = (c, x, y, a, b, n, t = 0) => {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? b : a,
        u = t + (i * Math.PI) / n;
      c.lineTo(x + Math.cos(u) * r, y + Math.sin(u) * r);
    }
    c.closePath();
  };
  const disc = (c, x, y, r, f) => {
      c.fillStyle = f;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    },
    hoop = (c, x, y, r, w, s) => {
      c.strokeStyle = s;
      c.lineWidth = w;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.stroke();
    };
  const crownP = (c, x, y, s, f) => {
    c.fillStyle = f;
    c.beginPath();
    [
      [-10, 7],
      [-12, -6],
      [-5, -1],
      [0, -9],
      [5, -1],
      [12, -6],
      [10, 7],
    ].forEach(([a, b]) => c.lineTo(x + a * s, y + b * s));
    c.closePath();
    c.fill();
  };
  const heart = (c, x, y, z, q) => {
    c.fillStyle = q;
    c.beginPath();
    c.moveTo(x, y + z);
    c.bezierCurveTo(x - z * 2, y - z * 0.3, x - z * 0.8, y - z * 1.5, x, y - z * 0.4);
    c.bezierCurveTo(x + z * 0.8, y - z * 1.5, x + z * 2, y - z * 0.3, x, y + z);
    c.fill();
  };
  const coin = (c, x, y, z) => {
    disc(c, x, y, z, INK);
    disc(c, x, y, z * 0.84, OCH);
    hoop(c, x, y, z * 0.62, z * 0.09, INK);
    c.fillStyle = INK;
    c.fillRect(x - z * 0.11, y - z * 0.38, z * 0.22, z * 0.76);
  };
  /* шар. Чётные номера светлые, нечётные чёрные: так они читаются и без цвета */
  function ballArt(c, b, r, edge) {
    const q = seed(b.k.length * 977 + COL.indexOf(b.c) * 131 + ((r * 10) | 0) + 7),
      k = b.k,
      num = COL.indexOf(b.c) + 1,
      skin = k == 'cue' ? P.on.ball : '';
    const cres = (col = INK) => {
      c.strokeStyle = col;
      c.lineWidth = r * 0.17;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(0, 0, r * 0.72, 0.15, 1.35);
      c.stroke();
    };
    if (k == 'ghost') {
      c.globalAlpha = 0.82;
      disc(c, 0, 0, r, PAP);
      c.setLineDash([r * 0.42, r * 0.3]);
      hoop(c, 0, 0, r, r * 0.17, edge);
      c.setLineDash([]);
      disc(c, -r * 0.32, -r * 0.15, r * 0.17, INK);
      disc(c, r * 0.32, -r * 0.15, r * 0.17, INK);
      c.fillStyle = INK;
      c.beginPath();
      c.ellipse(0, r * 0.36, r * 0.17, r * 0.25, 0, 0, 7);
      c.fill();
      c.globalAlpha = 1;
      return;
    }
    blob(c, q, 0, 0, r + r * 0.17, r * 0.08);
    c.fillStyle = edge;
    c.fill();
    if (k == 'cue') {
      if (skin == 'king') {
        disc(c, 0, 0, r, INK);
        hoop(c, 0, 0, r * 0.9, r * 0.14, PAP);
        crownP(c, 0, r * 0.05, r * 0.058, OCH);
      } else if (skin == 'gold') {
        disc(c, 0, 0, r, OCH);
        burstPath(c, 0, 0, r * 0.72, r * 0.26, 5, -1.571);
        c.fillStyle = INK;
        c.fill();
      } else if (skin == 'donut') {
        disc(c, 0, 0, r, PAP);
        disc(c, 0, 0, r * 0.86, INK);
        disc(c, 0, 0, r * 0.32, PAP);
        c.strokeStyle = PAP;
        c.lineWidth = r * 0.14;
        c.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
          const t = i * 0.698 + 0.2,
            z = r * (i % 2 ? 0.5 : 0.68);
          c.beginPath();
          c.moveTo(Math.cos(t) * z, Math.sin(t) * z);
          c.lineTo(Math.cos(t + 0.24) * z, Math.sin(t + 0.24) * z);
          c.stroke();
        }
      } else if (skin == 'eye') {
        disc(c, 0, 0, r, PAP);
        c.strokeStyle = RED;
        c.lineWidth = r * 0.09;
        c.beginPath();
        for (const t of [0.5, 1.9, 3.4, 5.1]) {
          c.moveTo(Math.cos(t) * r * 0.95, Math.sin(t) * r * 0.95);
          c.lineTo(Math.cos(t + 0.2) * r * 0.76, Math.sin(t + 0.2) * r * 0.76);
          c.lineTo(Math.cos(t - 0.06) * r * 0.62, Math.sin(t - 0.06) * r * 0.62);
        }
        c.stroke();
        disc(c, 0, 0, r * 0.55, RED);
        disc(c, 0, 0, r * 0.33, INK);
        disc(c, -r * 0.13, -r * 0.15, r * 0.11, PAP);
      } else if (skin == 'melon') {
        disc(c, 0, 0, r, PAP);
        c.save();
        c.beginPath();
        c.arc(0, 0, r, 0, 7);
        c.clip();
        c.strokeStyle = INK;
        c.lineWidth = r * 0.24;
        for (const z of [-0.72, -0.24, 0.24, 0.72]) {
          c.beginPath();
          c.moveTo(z * r * 0.5, -r * 1.05);
          for (let i = 1; i <= 6; i++)
            c.lineTo(
              z * r * (1 + 0.75 * Math.sin((i / 6) * 3.14) - 0.4) + (i % 2 ? r * 0.07 : -r * 0.07),
              -r * 1.05 + i * r * 0.35,
            );
          c.stroke();
        }
        c.restore();
      } else {
        disc(c, 0, 0, r, PAP);
        cres();
      }
      return;
    }
    if (k == 'bomb') {
      if (b.used) {
        disc(c, 0, 0, r, PAP);
        disc(c, 0, 0, r * 0.84, INK);
        c.strokeStyle = PAP;
        c.lineWidth = r * 0.2;
        c.beginPath();
        c.moveTo(-r * 0.35, -r * 0.35);
        c.lineTo(r * 0.35, r * 0.35);
        c.moveTo(r * 0.35, -r * 0.35);
        c.lineTo(-r * 0.35, r * 0.35);
        c.stroke();
        return;
      }
      disc(c, 0, 0, r * 1.05, INK);
      c.strokeStyle = PAP;
      c.lineCap = 'round';
      c.lineWidth = r * 0.2;
      c.beginPath();
      c.arc(0, 0, r * 0.66, 3.3, 4.6);
      c.stroke();
      c.strokeStyle = edge;
      c.lineWidth = r * 0.26;
      c.beginPath();
      c.moveTo(r * 0.6, -r * 0.75);
      c.quadraticCurveTo(r * 0.95, -r * 1.4, r * 1.35, -r * 1.15);
      c.stroke();
      burstPath(c, r * 1.42, -r * 1.16, r * 0.72, r * 0.27, 8);
      c.fillStyle = OCH;
      c.fill();
      return;
    }
    if (k == 'doll') {
      disc(c, 0, 0, r, INK);
      hoop(c, 0, 0, r * 0.9, r * 0.12, PAP);
      c.fillStyle = PAP;
      c.beginPath();
      c.ellipse(0, -r * 0.06, r * 0.52, r * 0.56, 0, 0, 7);
      c.fill();
      c.fillStyle = INK;
      c.beginPath();
      c.ellipse(0, -r * 0.5, r * 0.44, r * 0.24, 0, 0, 7);
      c.fill();
      disc(c, -r * 0.2, -r * 0.08, r * 0.09, INK);
      disc(c, r * 0.2, -r * 0.08, r * 0.09, INK);
      disc(c, -r * 0.3, r * 0.16, r * 0.12, RED);
      disc(c, r * 0.3, r * 0.16, r * 0.12, RED);
      c.strokeStyle = INK;
      c.lineWidth = r * 0.09;
      c.beginPath();
      c.arc(0, r * 0.1, r * 0.15, 0.3, 2.84);
      c.stroke();
      return;
    }
    if (k == 'magnet') {
      disc(c, 0, 0, r, PAP);
      c.strokeStyle = INK;
      c.lineCap = 'butt';
      c.lineWidth = r * 0.34;
      c.beginPath();
      c.moveTo(-r * 0.42, r * 0.5);
      c.lineTo(-r * 0.42, -r * 0.05);
      c.arc(0, -r * 0.05, r * 0.42, Math.PI, 0);
      c.lineTo(r * 0.42, r * 0.5);
      c.stroke();
      c.fillStyle = RED;
      c.fillRect(-r * 0.59, r * 0.28, r * 0.34, r * 0.26);
      c.fillRect(r * 0.25, r * 0.28, r * 0.34, r * 0.26);
      return;
    }
    const solid = num % 2;
    disc(c, 0, 0, r, solid ? INK : PAP);
    if (solid) {
      hoop(c, 0, 0, r * 0.9, r * 0.13, PAP);
      disc(c, 0, 0, r * 0.6, PAP);
    } else cres();
    if (r > 7) {
      c.fillStyle = INK;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `700 ${r * 1.12}px Oswald,"Arial Narrow",sans-serif`;
      c.fillText(num, 0, r * 0.06);
    }
  }
  let BS = {},
    fontsOk = false;
  function ball(c, b, alpha = 1, z = 0) {
    z = z || sc;
    const edge = night ? PAP : INK,
      id = [b.k, b.c, b.r, b.k == 'cue' ? P.on.ball : '', b.used ? 1 : 0, night, z.toFixed(2)].join();
    let s = BS[id];
    if (!s) {
      s = BS[id] = document.createElement('canvas');
      const m = b.r * 2.3;
      s.width = s.height = Math.ceil(m * 2 * z);
      const g = s.getContext('2d');
      g.setTransform(z, 0, 0, z, m * z, m * z);
      ballArt(g, b, b.r, edge);
    }
    const m = b.r * 2.3;
    c.globalAlpha = alpha;
    c.drawImage(s, b.x - m, b.y - m, m * 2, m * 2);
    c.globalAlpha = 1;
  }
  /* кий: чёрный, с светлой вставкой; скины меняют резьбу */
  function stick(c, x0, y0, x1, y1, w, v, edge = INK) {
    const L = Math.hypot(x1 - x0, y1 - y0),
      ux = (x1 - x0) / L,
      uy = (y1 - y0) / L,
      nx = -uy,
      ny = ux,
      hw = a => w * (0.5 + (0.55 * a) / L),
      seg = (a, b, f, k = 1) => {
        b = Math.min(b, L);
        if (a >= b) return;
        c.fillStyle = f;
        c.beginPath();
        for (const [t, s] of [
          [a, 1],
          [a, -1],
          [b, -1],
          [b, 1],
        ])
          c.lineTo(x0 + ux * t + nx * hw(t) * s * k, y0 + uy * t + ny * hw(t) * s * k);
        c.closePath();
        c.fill();
      };
    seg(-1.5, L, edge, 1.35);
    if (edge != INK) seg(0, L, INK, 1.05);
    if (v == 'candy') {
      for (let a = 7; a < L - 4; a += 16) seg(a, a + 9, a % 32 < 16 ? PAP : RED, 0.72);
    } else if (v == 'bone') {
      seg(8, L - 4, PAP, 0.72);
      for (let a = 26; a < L - 8; a += 24) seg(a, a + 5, INK, 0.72);
    } else if (v == 'laser') {
      seg(5, L - 3, OCH, 0.62);
      for (let a = 14; a < L - 6; a += 12) seg(a, a + 4, PAP, 0.3);
    } else {
      seg(9, L * 0.47, PAP, 0.62);
      seg(L * 0.52, L * 0.54, PAP, 0.72);
      seg(L * 0.57, L * 0.59, PAP, 0.72);
    }
  }
  let sc = 1,
    night = false;
  const RX = 34,
    RT = 36,
    RB = 32,
    /* поля холста с запасом */ FX = 22,
    FT = 28,
    FB = 16,
    /* сколько из них занимает место на экране */ bg = document.createElement('canvas');
  // центры луз на рисунке
  const PC = [
    [8, 8, 22],
    [W - 8, 8, 22],
    [8, H - 8, 22],
    [W - 8, H - 8, 22],
    [1, H / 2, 18.5],
    [W - 1, H / 2, 18.5],
  ];
  const wx = () => (has('wide') ? 1 + 2 * has('wide') : 0),
    pr = i => PC[i][2] + wx();
  // широкие лузы растут внутрь стола, чтобы не вылезать за край экрана
  const pc = i => {
    const [x, y] = PC[i],
      e = wx();
    return [x + (x < W / 2 ? e : -e), i > 3 ? y : y + (y < H / 2 ? e : -e)];
  };
  const cloth = () => FELT[foe().b == 'dark' ? 'dark' : P.on.felt] || FELT.green;
  function paint() {
    const box = $('tb'),
      w = box.clientWidth,
      h = box.clientHeight,
      k = Math.min(w / (W + FX * 2), h / (H + FT + FB)),
      d = Math.min(3, window.devicePixelRatio || 1);
    if (k <= 0) return;
    cv.style.width = (W + RX * 2) * k + 'px';
    cv.style.height = (H + RT + RB) * k + 'px';
    cv.style.margin = `${(FT - RT) * k}px ${(FX - RX) * k}px ${(FB - RB) * k}px`;
    if (Math.abs(sc - k * d) > 0.001) BS = {};
    sc = k * d;
    cv.width = bg.width = ((W + RX * 2) * sc) | 0;
    cv.height = bg.height = ((H + RT + RB) * sc) | 0;
    const c = bg.getContext('2d'),
      q = seed(77),
      f = foe(),
      F = P.on.felt,
      dk = f.b == 'dark',
      [T, D] = cloth();
    night = dk || F == 'space';
    c.setTransform(sc, 0, 0, sc, RX * sc, RT * sc);
    c.clearRect(-RX, -RT, W + RX * 2, H + RT + RB);
    // борт и сукно
    cut(
      c,
      q,
      [
        [-9, -FT + 2],
        [W + 9, -FT + 2],
        [W + 9, H + 9],
        [-9, H + 9],
      ],
      1.8,
    );
    c.fillStyle = INK;
    c.fill();
    cut(
      c,
      q,
      [
        [0, 0],
        [W, 0],
        [W, H],
        [0, H],
      ],
      1.6,
    );
    c.fillStyle = T;
    c.fill();
    if (night) {
      c.strokeStyle = PAP;
      c.lineWidth = 1.6;
      c.stroke();
    }
    c.save();
    c.beginPath();
    c.rect(0, 0, W, H);
    c.clip();
    if (F == 'chess' && !dk) {
      c.fillStyle = D;
      c.globalAlpha = 0.55;
      for (let x = 0; x < 9; x++) for (let y = 0; y < 15; y++) if ((x + y) % 2) c.fillRect(x * 40, y * 40, 40, 40);
      c.globalAlpha = 1;
    }
    if (F == 'space' && !dk)
      for (let i = 0; i < 64; i++) {
        const x = (i * i * 37) % W,
          y = (i * i * 53) % H;
        c.fillStyle = i % 9 ? PAP : OCH;
        if (i % 5) disc(c, x, y, 0.7 + (i % 3) * 0.35, c.fillStyle);
        else {
          burstPath(c, x, y, 4.2, 1.1, 4);
          c.fill();
        }
      }
    // следы резца по краям
    c.fillStyle = INK;
    for (let i = 0; i < 130; i++) {
      const s = (q() * 4) | 0,
        t = q(),
        l = 4 + q() * (i % 7 ? 12 : 26),
        a = (q() - 0.5) * 4,
        b = 1.2 + q() * 1.6,
        v = s < 2,
        L = v ? H : W,
        p = 16 + t * (L - 32),
        e = s % 2 ? (v ? W : H) + 1 : -1,
        z = s % 2 ? -1 : 1;
      c.beginPath();
      if (v) {
        c.moveTo(e, p);
        c.lineTo(e + z * l, p + a);
        c.lineTo(e, p + b);
      } else {
        c.moveTo(p, e);
        c.lineTo(p + a, e + z * l);
        c.lineTo(p + b, e);
      }
      c.fill();
    }
    if (dk) {
      c.strokeStyle = D;
      c.lineWidth = 1.5;
      for (let i = -H; i < W; i += 13) {
        c.beginPath();
        c.moveTo(i + (q() - 0.5) * 4, 0);
        c.lineTo(i + H, H);
        c.stroke();
      }
    }
    if (f.b == 'tilt') {
      c.save();
      c.translate(W / 2, H / 2);
      c.rotate(S.tilt);
      c.fillStyle = D;
      for (const x of [-78, 0, 78]) {
        c.beginPath();
        for (const [a, b] of [
          [-30, -74],
          [34, 0],
          [-30, 74],
          [0, 0],
        ])
          c.lineTo(x + a + (q() - 0.5) * 3, b + (q() - 0.5) * 3);
        c.closePath();
        c.fill();
      }
      c.restore();
    }
    c.restore();
    // борт-батут: светлая пружина вдоль борта
    const rail = (s, x, y, l, v) => {
      if (SPR.indexOf(s) >= S.mods.spring) return;
      c.fillStyle = INK;
      v ? c.fillRect(x, y, 9, l) : c.fillRect(x, y, l, 9);
      c.strokeStyle = OCH;
      c.lineWidth = 2.4;
      c.lineJoin = 'miter';
      c.beginPath();
      for (let a = 3, i = 0; a < l - 1; a += 6, i++) {
        const z = i % 2 ? 1.6 : 7.4;
        v ? c.lineTo(x + z, y + a) : c.lineTo(x + a, y + z);
      }
      c.stroke();
    };
    rail('l', -7, 34, H / 2 - 62, 1);
    rail('l', -7, H / 2 + 28, H / 2 - 62, 1);
    rail('r', W - 2, 34, H / 2 - 62, 1);
    rail('r', W - 2, H / 2 + 28, H / 2 - 62, 1);
    rail('t', 34, -7, W - 68);
    rail('b', 34, H - 2, W - 68);
    // лузы
    PC.forEach((_, i) => {
      const [x, y] = pc(i),
        r = pr(i),
        gun = CAN.indexOf(i) < S.mods.cannon,
        eat = eats(i);
      blob(c, q, x, y, r, 1.6);
      c.fillStyle = INK;
      c.fill();
      if (eat) {
        disc(c, x, y, r - 1.5, RED);
        c.fillStyle = PAP;
        c.strokeStyle = INK;
        c.lineWidth = 1.2;
        for (let a = 0; a < 10; a++) {
          const t = a * 0.6283 + 0.2,
            z = r - 1;
          c.beginPath();
          c.moveTo(x + Math.cos(t - 0.27) * z, y + Math.sin(t - 0.27) * z);
          c.lineTo(x + Math.cos(t + 0.27) * z, y + Math.sin(t + 0.27) * z);
          c.lineTo(x + Math.cos(t) * (z - 10), y + Math.sin(t) * (z - 10));
          c.closePath();
          c.fill();
          c.stroke();
        }
        disc(c, x, y, r - 11, INK);
      } else {
        blob(c, q, x, y, r - 5.5, 1);
        c.strokeStyle = gun ? OCH : PAP;
        c.lineWidth = gun ? 2.6 : 1.8;
        c.stroke();
        if (gun) {
          c.setLineDash([3, 3.4]);
          hoop(c, x, y, r - 10, 2.6, OCH);
          c.setLineDash([]);
        }
      }
    });
    // непропечатки краски
    if (IMG.speck) {
      const z = 700;
      c.save();
      c.globalAlpha = night ? 0.35 : 0.9;
      c.beginPath();
      c.rect(-9, -FT + 2, W + 18, H + FT + 7);
      c.clip();
      c.drawImage(IMG.speck, -20, -FT, z, z);
      c.restore();
    }
  }
  /* счёт напечатан на сукне под шарами: сверху очки, ниже множитель во весь стол */
  let numW = {};
  const fitF = (t, w, max) => {
    const k = t + fontsOk;
    if (!numW[k]) {
      if (Object.keys(numW).length > 300) numW = {};
      cx.font = '700 100px Oswald,"Arial Narrow",sans-serif';
      numW[k] = cx.measureText(t).width / 100 || 1;
    }
    return Math.min(max, w / numW[k]);
  };
  const tone = (a, b, t) =>
    '#' +
    [1, 3, 5]
      .map(i =>
        Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  let numTop = NB - 160;
  function score() {
    const l = S.phase == 'roll' ? fireLv(mult) : 0,
      t = '×' + fmt(mult),
      z = fitF(t, W - 80, 176),
      win = S.phase == 'roll' && chips * mult + S.pot + S.score >= foe().t,
      col = tone(cloth()[1], night ? PAP : INK, night ? Math.min(0.5, l * 0.1) : l * 0.17);
    numTop = NB - z * 0.81;
    cx.textAlign = 'center';
    cx.textBaseline = 'alphabetic';
    const j = calm ? 0 : Math.max(0, l - 1) * 0.8;
    cx.save();
    cx.translate(W / 2 + rnd(-j, j), NB - z * 0.4 + rnd(-j, j));
    const p = calm ? 0 : punch;
    cx.scale(1 + p * 0.13, 1 + p * 0.13);
    cx.rotate(p * -0.03);
    cx.font = `700 ${z}px Oswald,"Arial Narrow",sans-serif`;
    if (l > 3) {
      cx.lineJoin = 'round';
      cx.lineWidth = 9;
      cx.strokeStyle = INK;
      cx.strokeText(t, 0, z * 0.405);
    }
    cx.fillStyle = l > 3 ? PAP : col;
    cx.fillText(t, 0, z * 0.405);
    cx.restore();
    if (chips > 0) {
      const s = fmt(chips),
        y = fitF(s, W - 90, win ? 76 : 62);
      cx.textAlign = 'left';
      cx.font = `700 ${y}px Oswald,"Arial Narrow",sans-serif`;
      cx.fillStyle = win ? OCH : col;
      if (win) {
        cx.lineJoin = 'round';
        cx.lineWidth = 6;
        cx.strokeStyle = INK;
        cx.strokeText(s, 18, numTop - 18);
      }
      cx.fillText(s, 18, numTop - 18);
    }
  }
  // полоса над столом: правило хозяина, а сразу после удара — что получилось
  let band = '',
    bandN = '',
    bandL = 0;
  function strip() {
    const on = bandL > 0 && bandN,
      t = on ? bandN : band;
    if (!t) return;
    if (on) {
      cx.fillStyle = PAP;
      cx.fillRect(31, -FT + 5, W - 62, FT - 10);
    }
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.font = `600 ${Math.min(14, fitF(t, W - (on ? 72 : 78), 14))}px Oswald,"Arial Narrow",sans-serif`;
    cx.fillStyle = on ? INK : PAP;
    cx.fillText(t, W / 2, -FT / 2 + 1);
  }
  function guide() {
    const c = cue();
    if (!c) return;
    let x = c.x,
      y = c.y,
      dx = Math.cos(ang),
      dy = Math.sin(ang);
    cx.lineCap = 'butt';
    cx.strokeStyle = PAP;
    const sh = foe().b == 'short' ? foe().lv : 0,
      far = has('aim');
    for (let i = 0; i < 2 + far - (sh > 0); i++) {
      const r = ray(x, y, dx, dy);
      if (sh > 1 && r.t > 110) {
        r.t = 110;
        r.h = r.n = null;
      }
      const ex = x + dx * r.t,
        ey = y + dy * r.t;
      cx.lineWidth = 3;
      cx.setLineDash([11, 7]);
      cx.beginPath();
      cx.moveTo(x + (i ? 0 : dx * (R + 6)), y + (i ? 0 : dy * (R + 6)));
      cx.lineTo(ex - (r.h ? dx * (R + 2) : 0), ey - (r.h ? dy * (R + 2) : 0));
      cx.stroke();
      cx.setLineDash([]);
      if (r.h) {
        hoop(cx, ex, ey, R, 2.6, PAP);
        const nx = r.h.x - ex,
          ny = r.h.y - ey,
          l = Math.hypot(nx, ny) || 1,
          u = nx / l,
          v = ny / l,
          q = 62 + 110 * far;
        cx.lineWidth = 3.2;
        cx.beginPath();
        cx.moveTo(r.h.x + u * (r.h.r + 8), r.h.y + v * (r.h.r + 8));
        cx.lineTo(r.h.x + u * q, r.h.y + v * q);
        cx.stroke();
        break;
      }
      x = ex;
      y = ey;
      if (!r.n) break;
      dx *= r.n[0];
      dy *= r.n[1];
    }
    const d = R + 6 + pow * 62,
      ux = Math.cos(ang),
      uy = Math.sin(ang),
      bx = c.x - ux * d,
      by = c.y - uy * d;
    stick(cx, bx, by, bx - ux * 200, by - uy * 200, 7, P.on.cue, night ? PAP : INK);
    cx.lineCap = 'butt';
    cx.lineWidth = 7;
    cx.strokeStyle = INK;
    cx.beginPath();
    cx.arc(c.x, c.y, R + 8, -1.57, -1.57 + 6.283 * pow);
    cx.stroke();
    cx.lineWidth = 3.6;
    cx.strokeStyle = pow > 0.8 ? OCH : PAP;
    cx.stroke();
  }
  function draw() {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.clearRect(0, 0, cv.width, cv.height);
    const q = calm ? 0 : shake;
    cx.setTransform(sc, 0, 0, sc, (RX + rnd(-q, q) * 0.5) * sc, (RT + rnd(-q, q) * 0.5) * sc);
    cx.drawImage(bg, -RX, -RT, bg.width / sc, bg.height / sc);
    cx.save();
    cx.beginPath();
    cx.rect(1, 1, W - 2, H - 2);
    cx.clip();
    cx.beginPath();
    cx.rect(-20, -40, W + 40, H + 80);
    if (fH > 4)
      for (const i of [2, 3, 4, 5]) {
        const [x, y] = pc(i),
          r = pr(i);
        cx.moveTo(x + r, y);
        cx.arc(x, y, r, 0, 7);
      }
    cx.clip('evenodd');
    fireDraw();
    score();
    cx.restore();
    strip();
    const dark = foe().b == 'dark',
      see = [75, 48, 0][foe().lv],
      c = cue(),
      now = calm ? 0 : performance.now() / 1000;
    if (S.hole >= 0) {
      const [x, y] = pc(S.hole);
      cx.lineWidth = 3;
      for (const z of [0, 0.33, 0.66]) {
        const k = 1 - ((now / 0.9 + z) % 1);
        cx.globalAlpha = 0.8 * (1 - k) + 0.1;
        cx.strokeStyle = z ? INK : PAP;
        cx.beginPath();
        cx.arc(x, y, 18 + 140 * k, now * 6 + z * 9, now * 6 + z * 9 + 4.4);
        cx.stroke();
      }
      cx.globalAlpha = 1;
    }
    for (const o of orders())
      if (o && S.phase == 'aim') {
        const [x, y] = pc(o.p),
          r = pr(o.p),
          b = o.b,
          m = o.id == 1 ? PAP : OCH,
          z = calm ? 0 : Math.sin(now * 5) * 1.3;
        burstPath(cx, x, y, r + 7 + z * 0.6, r + 1.5, 18, now * 0.25);
        cx.fillStyle = m;
        cx.fill();
        disc(cx, x, y, r, INK);
        cx.lineCap = 'butt';
        for (const [w, col] of [
          [7.4, INK],
          [4, m],
        ]) {
          cx.strokeStyle = col;
          cx.lineWidth = w;
          for (let a = 0; a < 4; a++) {
            cx.beginPath();
            cx.arc(
              b.x,
              b.y,
              b.r + 8 + z,
              a * 1.571 + 0.3 - (w > 5 ? 0.05 : 0) + now * 0.4,
              a * 1.571 + 1.27 + (w > 5 ? 0.05 : 0) + now * 0.4,
            );
            cx.stroke();
          }
        }
      }
    for (const b of balls) {
      let a = 1;
      if (dark && b.k != 'cue' && !b.ord)
        a = Math.max(b.glow, c && Math.hypot(b.x - c.x, b.y - c.y) < see ? 0.8 : 0.09);
      if (b.mag > 0) {
        cx.lineWidth = 2.4;
        cx.strokeStyle = PAP;
        for (const z of [0, 0.33, 0.66]) {
          cx.globalAlpha = 0.6;
          cx.beginPath();
          cx.arc(b.x, b.y, 20 + 150 * ((b.mag * 1.6 + z) % 1), 0, 7);
          cx.stroke();
        }
        cx.globalAlpha = 1;
      }
      ball(cx, b, Math.min(1, a));
    }
    if (S.phase == 'aim' && (aim ? aim.on : keys)) guide();
    for (const p of sparks) {
      cx.globalAlpha = Math.max(0, Math.min(1, p.l * 1.5));
      if (p.g == HEART) heart(cx, p.x, p.y, 5.5, p.c);
      else if (p.g) coin(cx, p.x, p.y, 5.5);
      else {
        const z = 1.6 + 3.4 * p.l,
          t = p.x * 0.09 + p.y * 0.07;
        cx.fillStyle = p.c;
        cx.beginPath();
        cx.moveTo(p.x + Math.cos(t) * z, p.y + Math.sin(t) * z);
        cx.lineTo(p.x + Math.cos(t + 2.3) * z * 0.7, p.y + Math.sin(t + 2.3) * z * 0.7);
        cx.lineTo(p.x + Math.cos(t + 3.9) * z * 0.7, p.y + Math.sin(t + 3.9) * z * 0.7);
        cx.fill();
      }
    }
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.lineJoin = 'round';
    for (const p of fx) {
      cx.globalAlpha = Math.min(1, p.l * 1.8);
      if (p.ring) {
        const r = 125 * (1 - p.l) + 6;
        cx.globalAlpha = Math.min(1, p.l * 1.3);
        burstPath(cx, p.x, p.y, r, r * 0.8, 14, p.x);
        cx.strokeStyle = p.l > 0.6 ? OCH : PAP;
        cx.lineWidth = 1 + 7 * p.l;
        cx.stroke();
        continue;
      }
      const bad = p.c == INK;
      cx.font = `700 ${p.s * (1 + 0.35 * Math.min(1, Math.max(0, p.l - 0.8) * 5))}px Oswald,"Arial Narrow",sans-serif`;
      const hw = cx.measureText(p.t).width / 2,
        x = Math.max(hw + 3, Math.min(W - hw - 3, p.x));
      cx.lineWidth = bad ? 6 : 5.5;
      cx.strokeStyle = bad ? PAP : INK;
      cx.strokeText(p.t, x, p.y);
      cx.fillStyle = p.c;
      cx.fillText(p.t, x, p.y);
    }
    cx.globalAlpha = 1;
  }
  /* значки в магазине и справке */
  function icon(el, k) {
    el.width = el.height = 120;
    const c = el.getContext('2d');
    c.setTransform(1.25, 0, 0, 1.25, 0, 0);
    c.clearRect(0, 0, 96, 96);
    const n0 = night;
    night = false;
    try {
      icon1(c, k);
    } finally {
      night = n0;
    }
  }
  function icon1(c, k) {
    const at = (x, y, r, o, kk = 'plain') => {
        c.save();
        c.translate(x, y);
        ballArt(c, { k: kk, c: COL[0], r, ...o }, r, INK);
        c.restore();
      },
      as = (t, v, f) => {
        const q = P.on[t];
        P.on[t] = v;
        f();
        P.on[t] = q;
      };
    if (BALL[k]) return at(k == 'bomb' ? 42 : 48, k == 'bomb' ? 54 : 48, k == 'bomb' ? 30 : 38, {}, k);
    const [t, v] = k.split(':');
    if (v) {
      if (t == 'ball') as('ball', v, () => at(48, 48, 38, {}, 'cue'));
      if (t == 'felt') {
        const [T, D] = FELT[v],
          q = seed(5);
        cut(
          c,
          q,
          [
            [6, 6],
            [90, 6],
            [90, 90],
            [6, 90],
          ],
          2,
        );
        c.fillStyle = INK;
        c.fill();
        c.fillStyle = T;
        c.fillRect(14, 14, 68, 68);
        if (v == 'chess') {
          c.fillStyle = D;
          for (let i = 0; i < 4; i++)
            for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(14 + i * 17, 14 + j * 17, 17, 17);
        }
        if (v == 'space')
          for (let i = 1; i < 14; i++) {
            c.fillStyle = i % 5 ? PAP : OCH;
            burstPath(c, 18 + ((i * i * 37) % 60), 18 + ((i * i * 53) % 60), i % 3 ? 3 : 5, 1.3, 4);
            c.fill();
          }
        else {
          c.fillStyle = D;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.font = '700 46px Oswald,sans-serif';
          c.fillText('×5', 48, 50);
        }
      }
      if (t == 'cue') stick(c, 80, 16, 12, 84, 11, v);
      if (t == 'trail') {
        if (v == 'none') {
          c.fillStyle = INK;
          c.fillRect(24, 44, 48, 8);
        } else {
          for (let i = 0; i < 12; i++) {
            disc(c, 12 + i * 4, 84 - i * 4 + Math.sin(i * 2) * 5, 4.6 + i * 0.6, INK);
            disc(c, 12 + i * 4, 84 - i * 4 + Math.sin(i * 2) * 5, 3 + i * 0.6, TRAIL[v][i % TRAIL[v].length]);
          }
          as('ball', 'classic', () => at(68, 30, 19, {}, 'cue'));
        }
      }
      if (t == 'boom') {
        if (v == 'hearts') (heart(c, 30, 30, 14, INK), heart(c, 66, 56, 17, RED), heart(c, 28, 74, 10, INK));
        else if (v == 'coins') (coin(c, 30, 30, 17), coin(c, 68, 40, 15), coin(c, 44, 72, 18));
        else
          for (let i = 0; i < 24; i++) {
            const a = i * 0.9,
              z = 10 + i * 1.45;
            c.save();
            c.translate(48 + Math.cos(a) * z, 48 + Math.sin(a) * z);
            c.rotate(a);
            c.fillStyle = INK;
            c.fillRect(-6, -5, 12, 10);
            c.fillStyle = BOOM[v][i % BOOM[v].length];
            c.fillRect(-4, -3, 8, 6);
            c.restore();
          }
      }
      return;
    }
    if (k == 'coin') return coin(c, 48, 48, 40);
    if (k == 'chip') {
      disc(c, 48, 48, 41, INK);
      disc(c, 48, 48, 37, RED);
      c.strokeStyle = PAP;
      c.lineWidth = 11;
      c.setLineDash([14, 14.4]);
      c.beginPath();
      c.arc(48, 48, 31, 0, 7);
      c.stroke();
      c.setLineDash([]);
      disc(c, 48, 48, 18, INK);
      disc(c, 48, 48, 14, PAP);
      return;
    }
    c.lineWidth = 7;
    c.lineCap = 'butt';
    c.lineJoin = 'miter';
    if (k == 'spring') {
      c.fillStyle = INK;
      c.fillRect(6, 6, 24, 84);
      c.strokeStyle = INK;
      c.beginPath();
      c.moveTo(36, 12);
      for (let i = 0; i < 6; i++) c.lineTo(i % 2 ? 36 : 56, 22 + i * 12);
      c.lineTo(36, 90);
      c.stroke();
      c.strokeStyle = RED;
      c.beginPath();
      c.moveTo(62, 48);
      c.lineTo(84, 48);
      c.stroke();
      c.fillStyle = RED;
      c.beginPath();
      c.moveTo(76, 32);
      c.lineTo(94, 48);
      c.lineTo(76, 64);
      c.fill();
    }
    if (k == 'cannon') {
      disc(c, 38, 58, 34, INK);
      hoop(c, 38, 58, 26, 4, PAP);
      c.setLineDash([6, 6]);
      hoop(c, 38, 58, 17, 4, PAP);
      c.setLineDash([]);
      at(68, 26, 17, { c: COL[1] });
    }
    if (k == 'oil') {
      c.fillStyle = INK;
      c.beginPath();
      c.moveTo(48, 4);
      c.bezierCurveTo(104, 72, 74, 92, 48, 92);
      c.bezierCurveTo(22, 92, -8, 72, 48, 4);
      c.fill();
      c.strokeStyle = PAP;
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(48, 62, 17, 1.7, 3);
      c.stroke();
    }
    if (k == 'energy') {
      c.beginPath();
      for (const [x, y] of [
        [58, 4],
        [16, 54],
        [44, 54],
        [34, 94],
        [80, 40],
        [52, 40],
      ])
        c.lineTo(x, y);
      c.closePath();
      c.fillStyle = RED;
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = INK;
      c.stroke();
    }
    if (k == 'cue') stick(c, 82, 14, 12, 84, 12, 'wood');
  }

  return {
    icon,
    paint,
    draw,
    say(t, n) {
      band = t;
      if (n !== bandN) {
        bandN = n;
        bandL = n ? 3.4 : 0;
      }
    },
    tick(dt) {
      if (bandL > 0) bandL -= dt;
    },
    redo() {
      fontsOk = true;
      BS = {};
      paint();
    },
  };
})();
const icon = (e, k) => GR.icon(e, k),
  paint = () => GR.paint(),
  draw = () => GR.draw();
let last = 0,
  acc = 0,
  tt = 0;
const DT = 1 / 240;
// после удара: очки × множитель пересчитываются в банк, потом таблички показывают старт следующего удара
function payStep(dt) {
  if (payT <= 0) return;
  if (S.phase != 'aim') {
    payT = 0;
    $('take').classList.remove('bump');
    return;
  }
  payT -= dt;
  const b = $('take'),
    k = Math.min(1, Math.max(0, (1.15 - payT) / 0.75));
  if (payB > payA && S.pot == payB && !held()) {
    if ($('tv')) $('tv').textContent = fmt(payA + (payB - payA) * (1 - Math.pow(1 - k, 3)));
    b.classList.toggle('bump', k < 1);
  }
  if (payT <= 0) {
    b.classList.remove('bump');
    chips = 0;
    mult = startM();
    shown = '';
    hud();
  }
}
// Одна ошибка в кадре игру не останавливает. Десять подряд — показываем, что делать, а не замерший стол
let badN = 0;
function frame(t) {
  try {
    tick(t);
    badN = 0;
  } catch (e) {
    if (!badN++ || badN == 10) broke(e, badN < 10);
    if (badN >= 10) return;
  }
  requestAnimationFrame(frame);
}
function tick(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  if (S.phase == 'roll' && $('ov').hidden) {
    let few = 0,
      top = 0;
    for (const b of balls) {
      const v = Math.hypot(b.vx, b.vy);
      few += v > 12;
      top = Math.max(top, v);
    }
    few = few <= 2;
    const lazy = top < 75 && !near && !balls.some(b => b.mag > 0 || b.fuse > 0);
    if (stop > 0 && !calm) stop -= dt;
    else acc += dt * ((slo = near && few && !calm) ? 0.35 : lazy ? 2.4 : 1);
    while (acc > DT && S.phase == 'roll') {
      acc -= DT;
      step(DT);
      if (!moving()) {
        acc = 0;
        endShot();
      }
    }
    live();
    const c = cue(),
      T = TRAIL[P.on.trail];
    if (T && c && Math.hypot(c.vx, c.vy) > 50 && sparks.length < 200)
      for (let i = 0; i < 2; i++)
        sparks.push({
          x: c.x + rnd(-7, 7),
          y: c.y + rnd(-7, 7),
          vx: rnd(-12, 12),
          vy: rnd(-12, 12),
          l: 1,
          c: T[((tt++ % (T.length * 3)) / 3) | 0],
        });
  }
  shake = Math.max(0, shake - dt * 32);
  for (const p of fx) {
    p.l -= dt * (p.s > 40 ? 0.7 : 1.3);
    if (!p.ring && !p.hold) p.y -= dt * 32;
  }
  fx = fx.filter(p => p.l > 0);
  for (const p of sparks) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.l -= dt * (p.g ? 1.1 : 2);
  }
  sparks = sparks.filter(p => p.l > 0);
  if (S.phase != 'roll') slo = false;
  payStep(dt);
  musStep();
  GR.tick(dt);
  edgePow(dt);
  fireStep(dt);
  // на главном экране стол закрыт целиком: не тратим на него батарею
  if (S.phase != 'menu') draw();
}
