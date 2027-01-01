// Журнал сбоев. Грузится первым, чтобы поймать ошибку в любом другом файле.
// Хранится только на устройстве игрока: что сломалось, версия, телефон и место в игре. Имени и других личных данных здесь нет
'use strict';
(() => {
  const KEY = 'luza.err',
    MAX = 10;
  const read = () => {
    try {
      const a = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(a) ? a : [];
    } catch (e) {
      return [];
    }
  };
  let where = () => '';
  const add = (e, kind) => {
    const text = String((e && e.message) || e).slice(0, 200),
      stack = String((e && e.stack) || '')
        .split('\n')
        .filter(s => /\.js|<anonymous>/.test(s))
        .slice(0, 4)
        // из адресов нужен только файл и строка
        .map(s => s.replace(/https?:\/\/[^\s)]*\/|\?v=\w+/g, '').trim())
        .join(' | ')
        .slice(0, 400);
    let at = '';
    try {
      at = where();
    } catch (q) {}
    const log = read(),
      same = log.find(x => x.text === text && x.stack === stack && x.v === window.VER);
    if (same) {
      same.n++;
      same.t = new Date().toISOString();
    } else log.push({ t: new Date().toISOString(), v: window.VER, kind, text, stack, at, n: 1 });
    try {
      localStorage.setItem(KEY, JSON.stringify(log.slice(-MAX)));
    } catch (q) {}
  };
  addEventListener('error', e => {
    if (e.message) add(e.error || e.message, 'ошибка');
  });
  addEventListener('unhandledrejection', e => add(e.reason, 'обещание'));
  window.Report = {
    add,
    read,
    place: f => (where = f),
    text() {
      let at = '';
      try {
        at = where();
      } catch (e) {}
      const log = read();
      return [
        `FirePool ${window.VER}`,
        navigator.userAgent,
        `Экран ${innerWidth}×${innerHeight}, плотность ${window.devicePixelRatio}`,
        at,
        log.length ? '' : 'Сбоев не записано',
        ...log.map(x => `${x.t} [${x.v}] ${x.kind} ×${x.n}: ${x.text}\n  ${x.at}\n  ${x.stack}`),
      ]
        .filter(Boolean)
        .join('\n');
    },
  };
})();
