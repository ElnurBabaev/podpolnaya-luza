// Связка игры с Telegram. Вне Telegram всё это молча отключается, и игра работает как обычный сайт.
'use strict';
const TG = window.Telegram && window.Telegram.WebApp;
const inTG = !!(TG && TG.platform && TG.platform !== 'unknown');
const since = v => inTG && TG.isVersionAtLeast(v);
const tgTry = f => {
  try {
    return f();
  } catch (e) {
    console.warn('telegram', e);
  }
};
// что храним в облаке Telegram: монеты и скины, рекорд, настройки, незаконченный забег
const CLOUD = [
  'luza.profile',
  'luza.best',
  'luza.run',
  'luza.gfx',
  'luza.mus',
  'luza.sens',
  'luza.vol',
  'luza.mute',
  'luza.old',
  'luza.lang',
  'luza.ts',
];
const cloudKey = k => k.replace('.', '_'),
  ls = {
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
    },
  };
// Играет только последняя открытая вкладка: две сразу затирали бы друг другу монеты и вечер
const TAB = Math.random().toString(36).slice(2);
ls.set('luza.tab', TAB);
window.notMine = () => {
  const v = ls.get('luza.tab');
  return !!v && v !== TAB;
};
const tabCheck = () => {
  if (window.frozen || !notMine()) return;
  window.frozen = true;
  if (window.hush) hush(true);
  document.getElementById('lock').hidden = false;
  document.getElementById('here').onclick = () => location.reload();
};
addEventListener('storage', e => {
  if (e.key === 'luza.tab') tabCheck();
});
addEventListener('pageshow', tabCheck);
addEventListener('visibilitychange', tabCheck);
const cloudOn = since('6.9') && !!TG.CloudStorage;
const dirty = new Set();
let cloudT = 0,
  cloudReady = false;
function flush() {
  clearTimeout(cloudT);
  cloudT = 0;
  if (!cloudOn || !cloudReady || !dirty.size || notMine()) return;
  ls.set('luza.ts', Date.now());
  dirty.add('luza.ts');
  for (const k of dirty) {
    const v = ls.get(k);
    if (v != null && v.length <= 4096) tgTry(() => TG.CloudStorage.setItem(cloudKey(k), v, () => {}));
  }
  dirty.clear();
}
// игра зовёт это при каждом сохранении; в облако отправляем пачкой, не чаще раза в полторы секунды
window.onStore = k => {
  if (CLOUD.includes(k)) {
    dirty.add(k);
    if (!cloudT) cloudT = setTimeout(flush, 1500);
  }
};
// Играли с двух устройств: основа — та копия, что новее, а вещи, задания и рекорды берём из обеих
const parse = v => {
  try {
    return JSON.parse(v);
  } catch (e) {
    return null;
  }
};
function mergeProfile(a, b) {
  const x = parse(a),
    y = parse(b);
  if (!x || !y || x.era !== y.era) return a || b;
  const both = (p, q) => [...new Set([...(p || []), ...(q || [])])];
  x.own = both(x.own, y.own);
  x.done = both(x.done, y.done);
  x.st = x.st || {};
  for (const k in y.st || {}) x.st[k] = Math.max(x.st[k] || 0, y.st[k] || 0);
  if (y.top && (!x.top || y.top.r > x.top.r || (y.top.r === x.top.r && y.top.s > x.top.s))) x.top = y.top;
  return JSON.stringify(x);
}
const eraOf = v => (parse(v) || {}).era;
// перед стартом игры берём из облака то, что новее, чем на этом устройстве
const hydrate = () =>
  new Promise(done => {
    if (!cloudOn) {
      cloudReady = true;
      return done();
    }
    let over = false;
    const end = () => {
      if (!over) {
        over = true;
        done();
      }
    };
    setTimeout(end, 1800);
    tgTry(() =>
      TG.CloudStorage.getItems(CLOUD.map(cloudKey), (err, r) => {
        if (err || !r) return end();
        const c = +r.luza_ts || 0,
          l = +ls.get('luza.ts') || 0;
        // облако ответило, когда игра уже идёт: наше новее — сохраняем как обычно, облачное новее — не трогаем, сведём при следующем запуске
        if (over) {
          if (c <= l) {
            cloudReady = true;
            flush();
          }
          return;
        }
        cloudReady = true;
        const mine = ls.get('luza.profile'),
          theirs = r.luza_profile,
          same = mine && theirs && eraOf(mine) === eraOf(theirs),
          best = Math.max(+ls.get('luza.best') || 0, +r.luza_best || 0);
        if (c > l)
          for (const k of CLOUD) {
            const v = r[cloudKey(k)];
            if (v) ls.set(k, v);
          }
        if (same) {
          ls.set('luza.profile', c > l ? mergeProfile(theirs, mine) : mergeProfile(mine, theirs));
          ls.set('luza.best', best);
        }
        if (mine) {
          for (const k of CLOUD) dirty.add(k);
          window.onStore('luza.ts');
        }
        end();
      }),
    );
  });
// вибрация
let buzz = ls.get('luza.buzz') != '0',
  lastBuzz = 0;
const canBuzz = since('6.1') && !!TG.HapticFeedback && /android|ios/.test(TG.platform);
const FEEL = {
  cue: 'medium',
  pocket: 'medium',
  boom: 'heavy',
  hit: 'light',
  pop: 'light',
  chips: 'light',
  card: 'light',
};
window.onSfx = (name, g) => {
  if (!canBuzz || !buzz) return;
  const t = performance.now();
  if (name == 'bad') return tgTry(() => TG.HapticFeedback.notificationOccurred('error'));
  if (name == 'trick') return tgTry(() => TG.HapticFeedback.notificationOccurred('success'));
  const f = FEEL[name];
  if (!f || (name == 'hit' && g < 0.3)) return;
  if (t - lastBuzz < (name == 'hit' ? 70 : 25)) return;
  lastBuzz = t;
  tgTry(() => TG.HapticFeedback.impactOccurred(f));
};
const buzzT = () => (buzz ? _t('Вибрация: включена') : _t('Вибрация: выключена'));
window.buzzBtn = () => (canBuzz ? `<button class="alt" id="bz">${buzzT()}</button>` : '');
window.buzzWire = () => {
  const b = document.getElementById('bz');
  if (b)
    b.onclick = () => {
      buzz = !buzz;
      ls.set('luza.buzz', buzz ? '1' : '0');
      b.textContent = buzzT();
      window.onSfx('boom', 1);
    };
};
if (inTG) {
  tgTry(() => TG.ready());
  tgTry(() => TG.expand());
  // без этого жест «оттянуть кий вниз» сворачивает приложение
  if (since('7.7')) tgTry(() => TG.disableVerticalSwipes());
  if (since('6.1')) {
    tgTry(() => TG.setHeaderColor('#f1e3c2'));
    tgTry(() => TG.setBackgroundColor('#f1e3c2'));
  }
  if (since('7.10')) tgTry(() => TG.setBottomBarColor('#f1e3c2'));
  // стол вертикальный: держим экран так, если игру открыли не боком
  if (since('8.0') && innerHeight > innerWidth) tgTry(() => TG.lockOrientation());
  document.documentElement.classList.add('tg');
  // позвать друзей: Telegram сам покажет выбор чата
  window.tgShare = t =>
    tgTry(() =>
      TG.openTelegramLink(
        'https://t.me/share/url?url=' +
          encodeURIComponent('https://t.me/fire_pool_bot') +
          '&text=' +
          encodeURIComponent(t),
      ),
    );
  // высоте от Telegram не верим: после сворачивания она остаётся от маленького окна. Размер берём у страницы, а здесь только просим развернуть и перерисовываем
  const wake2 = () => {
    tgTry(() => {
      if (!TG.isExpanded) TG.expand();
    });
    for (const t of [60, 350, 900]) setTimeout(() => dispatchEvent(new Event('resize')), t);
  };
  for (const e of ['activated', 'safeAreaChanged', 'contentSafeAreaChanged']) tgTry(() => TG.onEvent(e, wake2));
  tgTry(() => TG.onEvent('deactivated', () => window.hush && hush(true)));
  tgTry(() => TG.onEvent('activated', () => window.hush && hush(false)));
  tgTry(() =>
    TG.onEvent('viewportChanged', e => {
      if (e && e.isStateStable) dispatchEvent(new Event('resize'));
    }),
  );
  addEventListener('visibilitychange', () => {
    if (!document.hidden) wake2();
  });
  addEventListener('focus', wake2);
}
addEventListener('visibilitychange', () => {
  if (document.hidden) flush();
});
addEventListener('pagehide', flush);
// общий рейтинг: Google-таблица через Apps Script. Пока адреса нет, кнопки «Рейтинг» в игре тоже нет.
// Результат присылает телефон игрока, поэтому сервер должен проверять подпись TG.initData и отсеивать невозможные числа
const RATE_URL = window.RATE_TEST || '';
if (RATE_URL)
  window.RATE = (() => {
    let sent = '';
    const mine = () => {
      let st = {};
      try {
        const p = JSON.parse(ls.get('luza.profile'));
        if (p.era !== 3) return { r: 0, s: 0 };
        st = p.st || {};
      } catch (e) {
        return { r: 0, s: 0 };
      }
      return { r: +ls.get('luza.best') || 0, s: Math.floor(st.s2 || 0) };
    };
    const ask = async h => {
      if (!inTG || !TG.initData) throw Error('tg');
      const m = mine(),
        c = new AbortController(),
        t = setTimeout(() => c.abort(), 20000);
      try {
        const a = await fetch(RATE_URL, {
            method: 'POST',
            body: JSON.stringify({ d: TG.initData, ...m, ...(h == null ? {} : { h }) }),
            signal: c.signal,
          }),
          d = await a.json();
        if (d.err) throw Error(d.err);
        sent = m.r + ':' + m.s;
        ls.set('luza.sent', sent);
        return d;
      } finally {
        clearTimeout(t);
      }
    };
    // в фоне отправляем, только если результат вырос
    return {
      load: ask,
      push() {
        const m = mine();
        if (inTG && (m.r || m.s) && m.r + ':' + m.s != (sent || ls.get('luza.sent')))
          ask().catch(e => console.warn('рейтинг', e.message));
      },
    };
  })();
// файлы игры, порядок важен: они делят общую область видимости, как раньше один game.js
const FILES = [
  'core',
  'art',
  'foes',
  'state',
  'profile',
  'orders',
  'cards',
  'layouts',
  'sound',
  'physics',
  'turn',
  'coach',
  'screens',
  'draw',
  'menus',
  'main',
];
if (LANG == 'en') FILES.unshift('en');
const fileUrl = f => `js/${f}.js?v=${window.VER || ''}`;
// пока ждём облако, файлы уже качаются
for (const f of FILES) {
  const l = document.createElement('link');
  l.rel = 'preload';
  l.as = 'script';
  l.href = fileUrl(f);
  document.head.append(l);
}
const loadFail = () => {
  if (window.loadFailed) return;
  window.loadFailed = true;
  const c = document.getElementById('card');
  document.getElementById('ov').className = '';
  c.innerHTML = `<h2 class="ctr">${_t('Не загрузилось')}</h2><p class="ctr">${_t('Проверь интернет и попробуй ещё раз. Не помогло — обнови браузер.')}</p><button id="rl">${_t('Обновить')}</button>`;
  document.getElementById('rl').onclick = () => location.reload();
};
// файл скачался, но браузер его не понял: без этого экран загрузки висел бы вечно
addEventListener('error', e => {
  if (!window.mainOk && /\/js\//.test(e.filename || '')) loadFail();
});
// полоса загрузки: каждый файл и портрет Розы двигают её вперёд
let bootN = 0;
window.bootStep = () => {
  const b = document.getElementById('bb');
  if (b) b.style.width = Math.min(100, (++bootN / (FILES.length + 1)) * 100) + '%';
};
setTimeout(() => {
  const b = document.getElementById('bt');
  if (b) b.textContent = _t('Интернет медленный. Ещё немного…');
}, 8000);
hydrate().then(() => {
  // язык мог приехать из облака вместе с остальными настройками
  if (LANG != guessLang()) {
    LANG = guessLang();
    pageLang();
    if (LANG == 'en') FILES.unshift('en');
    else FILES.shift();
  }
  if (window.RATE) RATE.push();
  for (const f of FILES) {
    const s = document.createElement('script');
    s.async = false;
    s.onerror = loadFail;
    s.onload = () => {
      bootStep();
    };
    s.src = fileUrl(f);
    document.body.append(s);
  }
});
