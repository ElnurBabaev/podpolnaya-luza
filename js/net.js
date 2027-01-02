'use strict';
/* ---------- связь с сервером: имя, билеты на вечер, рекорды ----------
   Адрес API ставит сам сервер, когда отдаёт страницу. Без него (GitHub Pages, пробная сборка) рейтинга нет, а игра та же.
   Билет — номер случайности на один вечер, выданный сервером: вечер с ним попадает в рейтинг. Он берётся заранее,
   поэтому без интернета один вечер всё равно зачтётся, а рекорд уйдёт, когда связь вернётся */
if (window.API)
  window.RATE = (() => {
    const get = (k, d) => {
        try {
          return JSON.parse(store.get(k)) || d;
        } catch (e) {
          return d;
        }
      },
      put = (k, v) => store.set(k, v == null ? '' : JSON.stringify(v)),
      tgData = () => {
        try {
          return Telegram.WebApp.initData || '';
        } catch (e) {
          return '';
        }
      };
    let me = get('luza.me', null),
      busy = false,
      again = false;
    const setMe = d => {
      me = d;
      put('luza.me', d);
    };
    const call = async (path, body = {}, key = me && me.k) => {
      const c = new AbortController(),
        t = setTimeout(() => c.abort(), 30000);
      try {
        const a = await fetch(window.API + path, {
          method: 'POST',
          headers: { 'content-type': 'application/json', ...(key ? { authorization: 'Bearer ' + key } : {}) },
          body: JSON.stringify(body),
          signal: c.signal,
        });
        let d = {};
        try {
          d = await a.json();
        } catch (e) {}
        if (!a.ok) {
          if (a.status == 401 && me && key == me.k) setMe(null);
          throw Object.assign(Error(d.err || 'net'), {
            code: d.err || 'net',
            final: a.status < 500 && a.status != 429,
          });
        }
        return d;
      } finally {
        clearTimeout(t);
      }
    };
    const refill = () => {
      // билет живёт на сервере 60 дней, меняем заранее
      const was = get('luza.tk', null);
      if (!was || Date.now() - was.at > 20 * 864e5)
        call('/ticket')
          .then(d => put('luza.tk', { ...d, at: Date.now() }))
          .catch(() => {});
    };
    // рекорд отправляется вместе с журналом вечера; не вышло — лежит на устройстве и ждёт
    const flush = async () => {
      if (busy) return void (again = true);
      busy = true;
      try {
        for (const o of get('luza.out', [])) {
          if (!me) break;
          let ok = null;
          try {
            ok = await call('/run', o);
          } catch (e) {
            if (!e.final || e.code == 'auth') break;
            console.warn('рейтинг', e.code);
          }
          // пока ждали ответ, тот же вечер мог уйти дальше: убираем только то, что отправили
          put(
            'luza.out',
            get('luza.out', []).filter(x => x.t != o.t || x.r != o.r || x.s != o.s),
          );
          if (ok) put('luza.sent', { r: ok.r, s: ok.s });
        }
      } finally {
        busy = false;
        if (again) {
          again = false;
          flush();
        }
      }
    };
    const enterAs = d => {
      setMe({ n: d.n, k: d.k });
      put('luza.sent', { r: d.r || 0, s: d.s || 0 });
      flush();
      return d;
    };
    const wakeUp = async () => {
      refill();
      // в Telegram игрок узнаётся сам, даже на новом телефоне
      if (!me && tgData()) {
        try {
          const d = await call('/tg', { d: tgData() });
          if (d.k) enterAs(d);
        } catch (e) {}
      }
      flush();
    };
    addEventListener('online', wakeUp);
    setTimeout(wakeUp, 300);
    return {
      me: () => me,
      // спросить имя один раз; дальше только из окна рейтинга
      ask: () => !me && !store.get('luza.ask'),
      later: () => store.set('luza.ask', '1'),
      hint: () => {
        try {
          return Telegram.WebApp.initDataUnsafe.user.first_name || '';
        } catch (e) {
          return '';
        }
      },
      ticket() {
        const t = get('luza.tk', null);
        put('luza.tk', null);
        setTimeout(refill, 0);
        return t;
      },
      push() {
        const r = S.round,
          s = S.bsh || 0,
          was = get('luza.sent', { r: 0, s: 0 });
        if (LG && r && (r > was.r || s > was.s)) {
          const rest = get('luza.out', []).filter(x => x.t != LG.t && (x.r > r || x.s > s));
          put('luza.out', [...rest.slice(-2), { t: LG.t, h: LG.h, a: LG.a.join(' '), r, s }]);
        }
        flush();
      },
      load: async () => {
        await flush();
        return call('/top');
      },
      join: n => call('/join', { n, d: tgData() }, '').then(enterAs),
      login: c => call('/login', { c }, '').then(enterAs),
      rename: n =>
        call('/name', { n }).then(d => {
          setMe({ ...me, n: d.n });
          return d;
        }),
      hide: h => call('/hide', { h }),
      drop: () =>
        call('/drop').then(() => {
          setMe(null);
          put('luza.sent', null);
          put('luza.out', null);
        }),
    };
  })();
