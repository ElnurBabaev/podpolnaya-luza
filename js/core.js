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
const fmt = n => {
  n = Math.round(n);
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
const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
    if (window.onStore) window.onStore(k);
  },
};
