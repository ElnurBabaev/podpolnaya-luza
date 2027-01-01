'use strict';
const $ = i => document.getElementById(i),
  W = 360,
  H = 580,
  R = 12,
  cv = $('cv'),
  cx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a),
  pick = a => a[(Math.random() * a.length) | 0];
// Случайность игры живёт отдельно от искр и звуков и сохраняется вместе с забегом:
// после перезагрузки прерванный удар доигрывается точно так же, как шёл
let gs = (Math.random() * 2 ** 32) | 0;
const grand = () => {
  gs = (gs + 0x6d2b79f5) | 0;
  let t = Math.imul(gs ^ (gs >>> 15), 1 | gs);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const grnd = (a, b) => a + grand() * (b - a),
  gpick = a => a[(grand() * a.length) | 0];
// честное перемешивание: у sort(() => Math.random() - 0.5) часть порядков выпадает чаще других
const shuf = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (grand() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const fmt = n => {
  n = Math.round(n);
  if (LANG == 'en') {
    if (n >= 1e36) return n.toExponential(1).replace('e+', '·10^');
    for (const [v, s] of [
      [1e33, 'Dc'],
      [1e30, 'No'],
      [1e27, 'Oc'],
      [1e24, 'Sp'],
      [1e21, 'Sx'],
      [1e18, 'Qi'],
      [1e15, 'Qa'],
      [1e12, 'T'],
      [1e9, 'B'],
      [1e6, 'M'],
    ])
      if (n >= v) return (n / v).toLocaleString('en', { maximumFractionDigits: n / v < 100 ? 1 : 0 }) + s;
    return n.toLocaleString('en');
  }
  const f = (v, s) => v.toLocaleString('ru', { maximumFractionDigits: v < 100 ? 1 : 0 }) + ' ' + s;
  if (n >= 1e36) return n.toExponential(1).replace('.', ',').replace('e+', '·10^');
  for (const [v, s] of [
    [1e33, 'децлн'],
    [1e30, 'нонлн'],
    [1e27, 'октлн'],
    [1e24, 'септлн'],
    [1e21, 'секстлн'],
    [1e18, 'квнтлн'],
  ])
    if (n >= v) return f(n / v, s);
  return n >= 1e15
    ? f(n / 1e15, 'квдрлн')
    : n >= 1e12
      ? f(n / 1e12, 'трлн')
      : n >= 1e9
        ? f(n / 1e9, 'млрд')
        : n >= 1e6
          ? f(n / 1e6, 'млн')
          : n.toLocaleString('ru');
};
// дробь в тексте: 1,5 по-русски и 1.5 по-английски
const dec = x => (LANG == 'en' ? String(x) : String(x).replace('.', ','));
const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  set(k, v) {
    if (window.notMine && notMine()) return; // игру открыли в другой вкладке, пишет теперь она
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
    if (window.onStore) window.onStore(k);
  },
};
