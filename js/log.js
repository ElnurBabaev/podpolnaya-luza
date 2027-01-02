'use strict';
/* ---------- журнал вечера ----------
   Вечер целиком повторяется из начальных условий и списка решений. Сервер по нему переигрывает вечер сам
   и только тогда верит рекорду. Записываются решения игрока, случайность берётся из номера gs.
   s угол,сила — удар · t — забрал банк · c номер — карта · n — жетоны вместо карты · b номер — товар
   u номер — прокачка · r — другой товар · x — дальше · d0/d1 — дверь */
let LG = null; // { t: билет сервера, h: начало вечера, a: [решения] }; null — вечер вне рейтинга
let lgWas = '';
const rec = a => {
  if (LG) LG.a.push(a);
};
const fuseBits = () => Object.keys(FUSE).reduce((m, k, i) => m + (P.st['f:' + k] ? 1 << i : 0), 0);
const logStart = tk => {
  LG = tk ? { t: tk.t, h: [window.VER || '', S.kit, S.tut, fuseBits(), S.lay], a: [] } : null;
  S.tk = tk ? tk.t : '';
};
// журнал пишется перед самим вечером, а в вечере лежит, сколько в нём решений: оборвётся между ними — лишнее отрежем
const logKeep = () => {
  S.ln = LG ? LG.a.length : 0;
  const v = LG ? JSON.stringify({ t: LG.t, h: LG.h, a: LG.a.join(' ') }) : '';
  if (v && v != lgWas) store.set('luza.log', v);
  lgWas = v;
};
const logLoad = () => {
  LG = null;
  try {
    const q = JSON.parse(store.get('luza.log')),
      a = q.a ? q.a.split(' ') : [];
    if (S.tk && q.t == S.tk && a.length >= S.ln) LG = { t: q.t, h: q.h, a: a.slice(0, S.ln) };
  } catch (e) {}
  if (!LG) S.tk = '';
};
// Угол и сила округляются до того, что помещается в журнал: удар и его повтор начинаются одинаково
const A6 = 1e6,
  aimInt = a => Math.round((a - 4 * PI2 * Math.round(a / (4 * PI2))) * A6),
  powInt = p => Math.round(Math.min(1, Math.max(0.05, p)) * 1000);
