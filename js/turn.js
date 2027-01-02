'use strict';
/* ---------- ход игры ---------- */
const startM = () =>
  1 +
  S.heat * (1 + 2 * has('dare') + (S.kit == 'dare' ? 1 : 0)) +
  has('batt') +
  has('coll') * S.seen.length +
  (S.used ? 0 : 6 * has('start')) +
  S.mods.cue +
  3 * (S.rush | 0);
// точный удар: шар, в который попал биток (или который толкнул этот шар), сразу ушёл в лузу, ни обо что больше не стукнувшись
const CH = { cold: 2, hot: 5, pot: 0.1, rail: 0.01 },
  sharp = (b, i) =>
    b.shots == 0 &&
    !!first &&
    ((b.hits == 1 && ((b.by == 'cue' && b == first) || b.by == first)) ||
      (b == first && orders().some(o => o && b.ord === o.id && o.p == i)));
let hot5 = false,
  keyN = 2,
  base5 = 0,
  bites = [],
  sat = false,
  payT = 0,
  payA = 0,
  payB = 0,
  stop = 0;
function shoot(a, p) {
  if (S.phase != 'aim') return;
  const c = cue();
  if (!c) return;
  const ai = aimInt(a),
    pi = powInt(p);
  a = ai / A6;
  p = pi / 1000;
  // в памяти телефона лежит стол до удара и сам удар: закрыл игру на полпути — он повторится, а не пропадёт
  S.sh = { a, p };
  keepRun();
  delete S.sh;
  rec('s' + ai.toString(36) + ',' + pi.toString(36));
  S.phase = 'roll';
  S.shots--;
  inc('shots');
  chips = 0;
  sat = false;
  base5 = 0;
  hot5 = false;
  keyN = CH.cold;
  bites = [];
  const fs = !S.used;
  mult = startM();
  S.used++;
  payT = 0;
  energy = eTop = Math.round(startE() * (brk ? 2 : 1) * (fs ? 1 + has('start') : 1));
  winds = rails = 0;
  isBrk = brk;
  brk = false;
  first = null;
  preW = 0;
  touched = new Set();
  tricks = [];
  events = 0;
  rollT = 0;
  lastPot = -9;
  kinged = false;
  shotPots = 0;
  scratch = false;
  near = false;
  for (const b of balls) {
    b.used = false;
    b.lit = false;
    b.fuse = 0;
    b.booms = 0;
    b.shots = 0;
    b.cd = 0;
    b.hits = 0;
    b.wl = 0;
    b.by = null;
  }
  c.vx = dcos(a) * 1350 * p;
  c.vy = dsin(a) * 1350 * p;
  c.glow = 1;
  play('cue', { g: 0.35 + 0.5 * p, x: c.x });
  hud();
}
let note = '';
function endShot() {
  let got = chips * mult,
    plus = '';
  const risk = S.heat > 0;
  if (has('last') && S.shots <= 0) {
    got *= 5;
    plus += _t(' Последний шанс: ×5.');
  }
  if (has('jack') && shotPots >= 3) {
    got *= 4;
    plus += _t(' Джекпот: ×4!');
  }
  for (const b of balls) b.vx = b.vy = 0;
  if (scratch) {
    payA = payB = 0;
    payT = 1;
  }
  if (scratch && has('safe') && !S.safe) {
    S.safe = true;
    note = _t('Страховка спасла банк. Счёт за этот удар пропал.');
    S.heat = 0;
    putCue();
  } else if (scratch) {
    note = S.pot + got > 0 ? _t`Биток в лузе: ${fmt(S.pot + got)} сгорело.` : _t('Биток в лузе.');
    S.pot = 0;
    S.heat = 0;
    S.bs = 0;
    putCue();
    shake = 10;
  } else {
    const q = !shotPots && S.pot > 0 && !has('safe') && missQ(),
      cut = q ? Math.floor(S.pot * q[0]) : 0;
    S.pot -= cut;
    S.bs = (S.bs || 0) + 1;
    payA = S.pot;
    S.pot += got;
    payB = S.pot;
    payT = got ? 1.15 : 0.5;
    S.heat = shotPots ? S.heat + 1 : 0;
    stat('shot', got);
    S.bsh = Math.max(S.bsh || 0, got);
    S.bm = Math.max(S.bm || 0, mult);
    if (S.v == 3) stat('s2', got);
    stat('mult', mult);
    stat('pots1', shotPots);
    const fz = !hot5 && shotPots > 2 && !isBrk ? _t('Цепочка без точного удара. ') : '';
    note =
      fz +
      (tricks.length
        ? tricks.map(n => _t(n)).join(', ') + '!'
        : shotPots
          ? ''
          : cut
            ? _t`Промах! Сгорело ${fmt(cut)}: ${q[1].replace('половину', 'половина')} банка.`
            : risk
              ? _t('Ни одного шара в лузе — множитель риска сброшен.')
              : _t('Ни одного шара в лузе.'));
    if (cut) {
      pop(W / 2, H * 0.62, '−' + fmt(cut), INK, 30);
      play('bad', { g: 0.45 });
    }
    note += plus;
    if (got) sTotal(got);
    if (got) pop(W / 2, H * 0.72, '+' + fmt(got), OCH, 44);
  }
  if (foe().b == 'steal' && S.shots > 0) {
    let n = 0;
    for (; n <= foe().lv; n++) {
      const t = balls.filter(b => b.k != 'cue');
      if (t.length < 3) break;
      const b = gpick(t);
      balls.splice(balls.indexOf(b), 1);
      burst(b.x, b.y, PAP, 12);
      pop(b.x, b.y, _t('Стащил!'), PAP, 20);
    }
    if (n) play('whoosh', { g: 0.5 });
  }
  if (balls.filter(b => b.k != 'cue').length < 2) {
    const swept = balls.length < 2;
    balls = balls.filter(b => b.k == 'cue');
    if (swept && !S.swept) {
      S.swept = true;
      S.money += 2;
      stat('swept', 1);
      note += _t(' Стол очищен: +2 жетона!');
    }
    rack();
    pop(W / 2, H * 0.82, LAYS[S.lay][0], PAP, 24);
  }
  for (let k = 0; k < 20; k++) separate();
  S.tilt = (gpick([0, 1, 2, 3]) * Math.PI) / 2;
  S.phase = 'aim';
  coachStep();
  if (kingNow()) {
    newRule();
    S.eat = gpick([0, 1]);
  }
  newOrder();
  if (foe().b == 'tilt' || kingNow()) paint();
  if (S.shots <= 0) {
    if (S.pot) take();
    else lose();
  }
  goals();
  hud();
}
function take() {
  if (S.phase != 'aim' || !S.pot || held()) return;
  S.bs = 0;
  stat('heat', S.heat);
  goals();
  S.score += S.pot;
  S.pot = 0;
  S.heat = 0;
  coachStep(true);
  note = _t('Забрал. Множитель снова с ×1.');
  play('chips', { g: 0.75 });
  if (S.score >= foe().t) {
    S.phase = 'won';
    hud();
    setTimeout(won, 700);
  } else if (S.shots <= 0) lose();
  else hud();
}
// сама кнопка: банк забирает игрок, а не последний удар
function takeIt() {
  if (S.phase != 'aim' || !S.pot || held()) return;
  rec('t');
  take();
}
$('take').onclick = () => {
  wake();
  takeIt();
};
function lose() {
  S.phase = 'over';
  hud();
  setTimeout(over, 700);
}
let runWas = '';
function keepRun() {
  if (S.phase == 'roll') return;
  const on = ['aim', 'card', 'shop', 'won', 'intro', 'path'].includes(S.phase);
  S.gs = gs;
  logKeep();
  if (S.phase == 'aim' || S.phase == 'intro') S.tb = packTable();
  else delete S.tb;
  const v = on ? JSON.stringify(S) : S.phase == 'over' ? '-' : '';
  if (v && v != runWas) {
    runWas = v;
    store.set('luza.run', v);
  }
}
// длинные числа и имена ужимаются, а не обрезаются
const fitW = e => {
  if (!e || !e.clientWidth) return;
  e.style.fontSize = '';
  const z = parseFloat(getComputedStyle(e).fontSize),
    w = Math.max(e.scrollWidth, e.children.length > 1 ? [...e.children].reduce((a, c) => a + c.scrollWidth, 8) : 0);
  if (w > e.clientWidth) e.style.fontSize = Math.max(11, Math.floor(((z * e.clientWidth) / w) * 2 - 0.6) / 2) + 'px';
};
const takeT = v => `<span>${_t`Забрать`}</span><b id="tv">${fmt(v)}</b>`;
function hud() {
  keepRun();
  const f = foe(),
    roll = S.phase == 'roll';
  $('who').textContent = f.n;
  $('goal').innerHTML = `<i>${fmt(S.score)}</i> / ${fmt(f.t)}`;
  $('gb').style.width = Math.min(100, (S.score / f.t) * 100) + '%';
  $('rule').textContent =
    f.r ||
    `${kingNow() || f.boss ? _t('Босс') : _t`Комната ${f.p + 1} из 4`}. ${LAYS[S.lay] ? LAYS[S.lay][0] : _t('Обычные правила')}.`;
  if ($('pic').dataset.k != f.a) {
    $('pic').dataset.k = f.a;
    $('pic').innerHTML = face(f.a);
  }
  const m = maxS();
  $('shots').innerHTML = Array.from({ length: m }, (_, i) => `<i class="${i < S.shots ? '' : 'off'}"></i>`).join('');
  $('shots').setAttribute('aria-label', _t`Осталось ударов: ${S.shots}`);
  const t = $('take'),
    bank = !roll && S.pot > 0,
    hl = S.phase == 'aim' && bank ? held() : 0,
    enough = S.score + S.pot >= f.t;
  t.disabled = !(S.phase == 'aim' && bank) || hl > 0;
  t.innerHTML = hl
    ? `<span>${_t`Ещё ${hl} ${pl(hl, 'удар', 'удара', 'ударов')}`}</span><b>${fmt(S.pot)}</b><em>${_t`Ставка: банк пока у Лиса`}</em>`
    : takeT(S.pot) +
      `<em>${enough ? _t('Хватит для победы!') : S.heat ? _t`или рискни: старт ×${startM()}${missQ() ? _t`, промах −${missQ()[2]}` : ''}` : missQ() ? _t`промах сожжёт ${missQ()[1]}` : _t('или бей дальше')}</em>`;
  t.classList.toggle('win', bank && enough && !hl);
  $('hud').className = roll ? 'go' : bank ? 'bank' : '';
  if (!roll)
    $('pot').textContent =
      (P.st.shots || 0) < 4 && S.phase == 'aim'
        ? _t('Тяни палец в любом месте экрана, не обязательно от шара.')
        : brk
          ? _t('Разбой: энергии вдвое больше, трюки не считаются.')
          : order
            ? _t('Забей подсвеченный шар в подсвеченную лузу.')
            : _t('Прямого удара нет. Попробуй от борта!');
  coach();
  GR.say($('rule').textContent, note);
  shown = '';
  live();
  fitW($('foe').querySelector('.t'));
  fitW(t.querySelector('b'));
  fitW(t.querySelector('em'));
}
/* ---------- огонь на множителе ---------- */
// пороги множителя: [с какого, высота, краски от края к середине]. Чем выше, тем больше огонь; под конец он обугливается по краям
const OR = '#e2621e',
  FIRE = [
    [10, 95, [OR, OR, OCH]],
    [40, 150, [OR, OCH, PAP]],
    [200, 215, [OR, OCH, PAP]],
    [2000, 280, [INK, OR, OCH]],
    [5e4, 350, [INK, OCH, PAP]],
  ];
const NB = H - 44; // нижний край цифр на сукне
let fT = 0,
  fH = 0,
  fC = FIRE[0][2],
  shown = '',
  punch = 0;
const fireLv = m => {
  let l = 0;
  for (const f of FIRE) if (m >= f[0]) l++;
  return l;
};
// огонь считается по точкам: шум ползёт вверх, жар падает с высотой, завитки даёт двойное искажение шума
const FN = new Float32Array(65536);
{
  let q = 9;
  for (let i = 0; i < 65536; i++) {
    q = (q * 16807) % 2147483647;
    FN[i] = q / 2147483647;
  }
}
const noise = (x, y) => {
  const a = Math.floor(x),
    b = Math.floor(y);
  let u = x - a,
    v = y - b;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const i = a & 255,
    j = (b & 255) << 8,
    k = (a + 1) & 255,
    l = ((b + 1) & 255) << 8;
  return (FN[i + j] * (1 - u) + FN[k + j] * u) * (1 - v) + (FN[i + l] * (1 - u) + FN[k + l] * u) * v;
};
const sm = (a, b, x) => {
  x = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
// жар → чистые контуры, как вырезанные из линолеума: обходим сетку и собираем замкнутые линии по уровню
const FZ = 5.5,
  FW = Math.ceil(W / FZ) + 3,
  FM = 88,
  FF = new Float32Array(FW * FM),
  FX = new Int32Array(FW * FM * 2),
  FPX = new Float32Array(FW * FM * 2),
  FPY = new Float32Array(FW * FM * 2),
  SEG = [
    [],
    [3, 2],
    [2, 1],
    [3, 1],
    [1, 0],
    [3, 0, 1, 2],
    [2, 0],
    [3, 0],
    [0, 3],
    [0, 2],
    [0, 1, 2, 3],
    [0, 1],
    [1, 3],
    [1, 2],
    [2, 3],
    [],
  ];
function contour(c, rows, lim, base) {
  FX.fill(-1);
  const at = (e, i, j) => {
    let k, a, b;
    if (e == 0 || e == 2) {
      const J = e ? j : j + 1;
      k = (J * FW + i) * 2;
      a = FF[J * FW + i];
      b = FF[J * FW + i + 1];
      FPX[k] = i + (lim - a) / (b - a || 1e-6);
      FPY[k] = J;
    } else {
      const I = e == 1 ? i + 1 : i;
      k = (j * FW + I) * 2 + 1;
      a = FF[j * FW + I];
      b = FF[(j + 1) * FW + I];
      FPX[k] = I;
      FPY[k] = j + (lim - a) / (b - a || 1e-6);
    }
    return k;
  };
  for (let j = 0; j < rows - 1; j++)
    for (let i = 0; i < FW - 1; i++) {
      const o = j * FW + i,
        q = (FF[o] > lim) | ((FF[o + 1] > lim) << 1) | ((FF[o + FW + 1] > lim) << 2) | ((FF[o + FW] > lim) << 3),
        g = SEG[q];
      for (let n = 0; n < g.length; n += 2) FX[at(g[n], i, j)] = at(g[n + 1], i, j);
    }
  c.beginPath();
  for (let k = 0; k < FX.length; k++) {
    if (FX[k] < 0) continue;
    let e = k,
      f = 1,
      n = 0;
    while (FX[e] >= 0 && n++ < 4000) {
      const z = FX[e],
        x = (FPX[e] - 1) * FZ,
        y = base - (FPY[e] - 5) * FZ;
      f ? c.moveTo(x, y) : c.lineTo(x, y);
      f = 0;
      FX[e] = -1;
      e = z;
    }
    c.closePath();
  }
  c.fill();
}
function fireDraw() {
  if (fH < 4) return;
  const base = H + 6,
    t = calm ? 3 : 3 + fT,
    rows = Math.min(FM, Math.ceil(((fH + 50) * 1.55) / FZ) + 9);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < FW; i++) {
      const x = (i - 1) * FZ,
        y = (j - 5) * FZ;
      if (!j || !i || i == FW - 1 || j == rows - 1) {
        FF[j * FW + i] = 0;
        continue;
      }
      const mid = 1 - Math.pow(Math.abs((x / W) * 2 - 1), 4) * 0.4,
        tall = (fH + 50) * mid * (0.42 + 1.0 * noise(x * 0.021 + t * 0.5, t * 0.8)),
        v = Math.max(0, y) / tall;
      if (v > 1.5) {
        FF[j * FW + i] = 0;
        continue;
      }
      const a = noise(x * 0.016 + 3, y * 0.012 - t * 1.4) - 0.5,
        c = noise(x * 0.03 + a * 2.4 + 20, y * 0.014 - t * 1.9) - 0.5,
        sx = x + (a * 52 + Math.sin(y * 0.036 - t * 4.2 + a * 5) * 13) * Math.min(1.2, v + 0.15),
        n =
          noise(sx * 0.04, y * 0.0115 - t * 2.3 + c * 1.2) * 0.74 + noise(sx * 0.085 + 50, y * 0.024 - t * 3.6) * 0.26,
        s = Math.max(0, 14 - x, x - W + 14) / 14;
      FF[j * FW + i] = Math.max(
        0,
        1 - v * 0.92 - s * s * 0.5 + (n - 0.5) * (0.85 + 1.1 * Math.min(1, v + 0.1)) + Math.min(0, y) / 28,
      );
    }
  (fC[0] == INK ? [0.3, 0.44, 0.92] : [0.3, 0.66, 1]).forEach((l, i) => {
    cx.fillStyle = fC[i];
    contour(cx, rows, l, base);
  });
}
// станок: «чик — чух», темп растёт вместе с множителем
let prT = 0,
  prN = 0,
  prQ = 0,
  fl0 = 0;
const PRESS = [3.4, 4.6, 6, 7.4, 9, 11];
function pressStep(dt, l) {
  if (S.phase == 'roll' && mult > 2 && !slo && $('ov').hidden) {
    if (musOn()) {
      const q = [2, 3, 3, 4, 4, 6][l],
        b = beat(),
        at = n => {
          const f = (n % q) / q;
          return Math.floor(n / q) + (q == 2 && n % 2 ? 0.66 : f);
        };
      if (prQ != q) {
        prQ = q;
        prN = Math.ceil(b * q);
      }
      let k = 0;
      while (at(prN) < b + 0.07 && k++ < 4) {
        const d = ((at(prN) - b) * 60) / MUS.bpm;
        if (d > -0.03)
          play('press', { g: (prN % 2 ? 0.26 : 0.34) + 0.03 * l, i: prN % 2, r: 1 + 0.025 * l, d: Math.max(0, d) });
        prN++;
      }
      return void prStrike(l);
    }
    prT -= dt * PRESS[l];
    if (prT <= 0) {
      prT = Math.max(0, prT + 1);
      play('press', { g: (prN % 2 ? 0.26 : 0.34) + 0.03 * l, i: prN++ % 2, r: 1 + 0.025 * l });
    }
  } else prT = prN = prQ = 0;
  prStrike(l);
}
const prStrike = l => {
  if (l && !fl0) play('strike', { g: 0.45 });
  fl0 = l;
};
function fireStep(dt) {
  fT += dt;
  const m = S.phase == 'roll' ? mult : 0,
    l = fireLv(m);
  pressStep(dt, l);
  const want = l ? FIRE[l - 1][1] : 0;
  if (l) fC = FIRE[l - 1][2];
  fH += (want - fH) * Math.min(1, dt * (want > fH ? 6 : 2.4));
  sFire($('ov').hidden ? l : 0);
  punch = Math.max(0, punch - dt * 4.5);
  if (!calm && l > 1 && sparks.length < 120 && Math.random() < dt * l * 7)
    sparks.push({
      x: rnd(30, W - 30),
      y: H - fH * rnd(0.4, 1),
      vx: rnd(-20, 20),
      vy: -rnd(50, 150),
      l: 1,
      c: pick([OCH, PAP, OR]),
    });
}
const setT = (e, t) => {
  if (e.textContent !== t) e.textContent = t;
};
function live() {
  const t = '×' + fmt(mult);
  if (t != shown) {
    if (S.phase == 'roll' && shown) punch = Math.min(1.2, punch + 0.55);
    shown = t;
    setT($('mu'), t);
  }
  setT($('ch'), fmt(chips));
  $('eb').style.width = Math.min(100, (energy / eTop) * 100) + '%';
  if (S.phase == 'roll') {
    const g = chips * mult,
      w = g + S.pot + S.score >= foe().t;
    $('hud').className = w ? 'go win' : 'go';
    const h = `<small>${w ? _t('Хватит!') : _t('За удар')}<u>${S.pot ? _t`в банке ${fmt(S.pot)}` : w ? _t('стол твой') : _t('бьём')}</u></small><b>${fmt(g)}</b>`;
    if ($('pot').dataset.h !== h) {
      const p = $('pot');
      p.dataset.h = h;
      p.innerHTML = h;
      p.classList.remove('tt');
      const [l, b] = p.children,
        over = () => l.offsetWidth + b.offsetWidth + 36 - p.clientWidth;
      if (over() > 0) {
        p.classList.add('tt');
        if (S.pot) l.lastChild.textContent = _t`банк ${fmt(S.pot)}`;
        const m = p.clientWidth - l.offsetWidth - 24;
        if (b.offsetWidth > m) b.style.fontSize = Math.max(14, Math.floor((30 * m) / b.offsetWidth)) + 'px';
      }
    }
  } else $('pot').dataset.h = '';
}
