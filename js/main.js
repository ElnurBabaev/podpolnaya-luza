'use strict';
/* ---------- управление ---------- */
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// Сдвиг пальца делим на «вдоль кия» (сила) и «поперёк» (поворот). Пока палец в основном тянет назад, боковая дрожь гасится.
function drag(e) {
  if (!aim) return;
  const dx = aim.x - e.clientX,
    dy = aim.y - e.clientY,
    l = Math.hypot(dx, dy),
    was = aim.on;
  aim.on = l > 14;
  aim.cx = e.clientX;
  aim.cy = e.clientY;
  aim.edge = e.clientX < 10 || e.clientX > innerWidth - 10 || e.clientY < 10 || e.clientY > innerHeight - 10;
  if (!aim.on) return showPull();
  const T = Math.atan2(dy, dx),
    now = e.timeStamp,
    k = SENS[sens][0];
  aim.base = 0.12 + (l - 14) / 130;
  pow = Math.min(1, aim.base + aim.ex);
  if (!was || l < 26 || k == 1) ang = T;
  else {
    const d = wrap(T - aim.t),
      side = Math.abs(d) * l,
      pull = Math.abs(l - aim.l);
    aim.s = aim.s * 0.75 + side;
    aim.p = aim.p * 0.75 + pull;
    const turn = aim.s / (aim.s + aim.p + 0.01),
      gate = Math.min(1, Math.max(0, (turn - 0.3) / 0.4)),
      v = side / Math.max(4, now - aim.n),
      fast = Math.min(1, Math.max(0, (v - 0.45) / 0.9));
    ang += d * gate * (k + (1 - k) * fast);
  }
  aim.t = T;
  aim.l = l;
  aim.n = now;
  showPull();
}
// палец упёрся в край экрана — сила продолжает расти, пока он там; отвёл от края — вернулась к обычной
function edgePow(dt) {
  if (!aim || !aim.on) return;
  const was = aim.ex;
  aim.ex = aim.edge ? Math.min(1, aim.ex + dt * 0.8) : Math.max(0, aim.ex - dt * 2.5);
  if (aim.ex != was) {
    pow = Math.min(1, aim.base + aim.ex);
    showPull();
  }
}
// кружок там, где палец начал, и линия к пальцу: видно, что шар трогать не нужно
function showPull() {
  const p = $('pull');
  if (!aim || S.phase != 'aim') {
    p.hidden = true;
    coach();
    return;
  }
  p.hidden = false;
  const dx = aim.cx - aim.x,
    dy = aim.cy - aim.y;
  p.style.transform = `translate(${aim.x}px,${aim.y}px)`;
  p.style.setProperty('--c', aim.on && pow > 0.8 ? OCH : PAP);
  coach();
  const l = p.lastElementChild;
  l.style.width = Math.max(0, Math.hypot(dx, dy) - 22) + 'px';
  l.style.transform = `rotate(${Math.atan2(dy, dx)}rad) translate(22px,-50%)`;
}

const app = $('app');
app.addEventListener('pointerdown', e => {
  if (S.phase != 'aim' || aim || e.button || e.target.closest('button')) return;
  e.preventDefault();
  wake();
  keys = false;
  cv.focus({ preventScroll: true });
  aim = {
    x: e.clientX,
    y: e.clientY,
    cx: e.clientX,
    cy: e.clientY,
    id: e.pointerId,
    on: false,
    t: 0,
    l: 0,
    n: 0,
    s: 0,
    p: 0,
    ex: 0,
    base: 0,
    edge: false,
  };
  try {
    app.setPointerCapture(e.pointerId);
  } catch (_) {}
  showPull();
});
app.addEventListener('pointermove', e => {
  if (aim && e.pointerId == aim.id) drag(e);
});
app.addEventListener('pointerup', e => {
  if (!aim || e.pointerId != aim.id) return;
  const a = aim;
  aim = null;
  showPull();
  if (a.on) shoot(ang, pow);
});
app.addEventListener('pointercancel', e => {
  if (aim && e.pointerId == aim.id) {
    aim = null;
    showPull();
  }
});
cv.addEventListener('keydown', e => {
  if (S.phase != 'aim') return;
  const k = e.key,
    s = e.shiftKey ? 0.005 : 0.03;
  if (k == 'ArrowLeft') ang -= s;
  else if (k == 'ArrowRight') ang += s;
  else if (k == 'ArrowUp') pow = Math.min(1, pow + 0.05);
  else if (k == 'ArrowDown') pow = Math.max(0.12, pow - 0.05);
  else if (k == ' ') {
    e.preventDefault();
    wake();
    keys = false;
    return shoot(ang, pow);
  } else return;
  e.preventDefault();
  keys = true;
});
addEventListener('resize', () =>
  requestAnimationFrame(() => {
    paint();
  }),
);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden)
    requestAnimationFrame(() => {
      paint();
    });
});
const ro = new ResizeObserver(() => {
  paint();
});
ro.observe($('tb'));
function start() {
  upd();
  if (!store.get('luza.profile')) save();
  let d = null;
  try {
    const v = store.get('luza.run');
    if (v && v != '-') d = JSON.parse(v);
  } catch (e) {}
  if (d && d.deck && d.v == 3 && !['menu', 'over'].includes(d.phase)) {
    S = { ...fresh(), ...d };
    // прошлый запуск сломался на этом ударе: возвращаем стол до удара и не повторяем его
    if (store.get('luza.safe') == '1') delete S.sh;
    store.set('luza.safe', '0');
    if (!S.ord || S.ord.length != 5) S.ord = newOrd();
    delete S.ev;
    delete S.nx;
    const ph = S.phase == 'event' ? 'shop' : S.phase;
    S.shots = Math.min(S.shots, maxS());
    // карты и товары, которых в игре больше нет, из старых сохранений выбрасываем
    for (const o of [S.cards, S.fused]) for (const k in o) if (!CARDS[k]) delete o[k];
    if (S.pick) S.pick = S.pick.filter(k => CARDS[k]);
    S.deck = S.deck.filter(k => BALL[k]);
    S.offers = S.offers.filter(k => !k || item(k));
    if (Number.isInteger(S.gs)) gs = S.gs;
    logLoad();
    const u = S.used,
      q = S.rush,
      kept = !!S.tb;
    if (kept) unpackTable(S.tb);
    else {
      // сохранение старой версии: положения шаров в нём нет
      const g0 = gs;
      table();
      S.used = u;
      S.rush = q | 0;
      // между столами шары нужны только для вида за окном: случайность и прошлый стол остаются как были
      if (!['aim', 'intro'].includes(ph)) {
        gs = g0;
        for (const k of ['lay', 'fst', 'kb', 'tilt', 'eat', 'seen', 'safe', 'swept', 'hole']) if (k in d) S[k] = d[k];
        store.set('luza.lay', (lastLay = S.lay));
      }
    }
    hud();
    later = () => {
      S.phase = ph;
      if (ph == 'card' && S.win) crown();
      else if (ph == 'card' && S.pick) cards();
      else if (ph == 'shop' || ph == 'event') hub();
      else if (ph == 'path') path();
      else if (ph == 'won') won();
      else if (ph == 'intro') intro(kept);
      else if (kept) {
        const sh = S.sh;
        delete S.sh;
        note = sh ? _t('Доигрываем прерванный удар') : '';
        S.phase = 'aim';
        go();
        if (sh) shoot(sh.a, sh.p);
        else hud();
      } else {
        S.used = u || (S.shots < maxS() ? 1 : 0);
        chips = 0;
        mult = startM();
        S.phase = 'aim';
        if (S.shots <= 0) S.shots = 1;
        hud();
        go();
      }
    };
  } else {
    table();
    hud();
  }
  menu();
  requestAnimationFrame(frame);
  if (document.fonts)
    Promise.all(['700 40px Oswald', '600 14px Oswald'].map(f => document.fonts.load(f, '×0Аа')))
      .then(() => GR.redo())
      .catch(() => {});
}
const hot = window.claude && window.claude.hot;
const launch = () => {
  try {
    start();
  } catch (e) {
    return broke(e);
  }
  // тяжёлое качаем, когда главный экран уже на месте
  loadSounds();
  restPics();
};
pics().then(() => {
  if (window.loadFailed || window.frozen) return; // на экране уже просьба обновить
  if (hot && hot.ready) hot.ready(launch);
  else launch();
});
window.mainOk = true;
