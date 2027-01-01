// Язык игры. Русский текст лежит прямо в коде и служит ключом, английский — в js/en.js (его качают только те, кому он нужен).
// В коде: _t('Назад') или _t`Стол ${n} из ${m}`. Во втором случае ключ — «Стол {0} из {1}»
'use strict';
window.EN = {
  // это видно ещё до загрузки игры, поэтому лежит здесь
  'Меню': 'Menu',
  'Бильярдный стол. Стрелки влево и вправо меняют прицел, вверх и вниз силу, пробел — удар':
    'Pool table. Left and right arrows aim, up and down set the power, space shoots',
  'Очки': 'Points',
  ', множитель': ', multiplier',
  'энергия': 'energy',
  'удары': 'shots',
  'Поверни телефон вертикально': 'Turn your phone upright',
  'Игра открыта в другой вкладке': 'The game is open in another tab',
  'Чтобы ничего не потерялось, здесь она остановлена.': 'It is paused here so nothing gets lost.',
  'Играть здесь': 'Play here',
  'Расставляем шары…': 'Racking the balls…',
  'Интернет медленный. Ещё немного…': 'Slow connection. Almost there…',
  'Не загрузилось': 'Could not load',
  'Проверь интернет и попробуй ещё раз. Не помогло — обнови браузер.':
    'Check your connection and try again. If that does not help, update your browser.',
  'Обновить': 'Reload',
};
const _t = (s, ...v) => {
  let q = typeof s == 'string' ? s : s.reduce((a, p, i) => `${a}{${i - 1}}${p}`);
  if (LANG == 'en') {
    const k = q.trim(),
      e = EN[k];
    if (e != null) q = q.replace(k, () => e);
  }
  return v.length ? q.replace(/\{(\d)\}/g, (_, i) => v[i]) : q;
};
// Выбранный игроком язык важнее всего, потом язык Telegram, потом первый знакомый из языков браузера
const RU_LIKE = /^(ru|be|uk|kk|ky|uz|tg)\b/i;
const guessLang = () => {
  let own = null,
    tg = '';
  try {
    own = localStorage.getItem('luza.lang');
  } catch (e) {}
  if (own == 'ru' || own == 'en') return own;
  try {
    tg = Telegram.WebApp.initDataUnsafe.user.language_code;
  } catch (e) {}
  for (const l of [tg, ...(navigator.languages || [navigator.language])]) {
    if (RU_LIKE.test(l || '')) return 'ru';
    if (/^en\b/i.test(l || '')) return 'en';
  }
  return 'en';
};
let LANG = guessLang();
// надписи, которые стоят прямо в index.html
const PAGE = [];
const pageLang = () => {
  const d = document;
  if (!d.body || !d.createTreeWalker) return;
  if (!PAGE.length) {
    const w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const s = n.data;
      if (/[А-Яа-яЁё]/.test(s) && n.parentNode.nodeName != 'SCRIPT') PAGE.push(() => (n.data = _t(s)));
    }
    for (const e of d.body.querySelectorAll('[aria-label]')) {
      const s = e.getAttribute('aria-label');
      PAGE.push(() => e.setAttribute('aria-label', _t(s)));
    }
  }
  d.documentElement.lang = LANG;
  for (const f of PAGE) f();
};
pageLang();
