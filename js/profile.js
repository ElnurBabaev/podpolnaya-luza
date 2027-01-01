'use strict';
/* ---------- копилка, витрина, задания ---------- */
const TRAIL = {
  none: null,
  smoke: ['#f1e3c2', '#d9c495'],
  fire: ['#fbf2dc', '#efa32c', '#e2621e', '#1b1512'],
  rainbow: ['#efa32c', '#f1e3c2', '#2f7fa3', '#4d9a63', '#1b1512'],
};
const BOOM = { sparks: [OCH, PAP], confetti: [PAP, INK, OCH, '#2f7fa3', '#4d9a63'], coins: [OCH], hearts: [PAP, INK] };
const WARE = {
  ball: [
    'Биток',
    {
      classic: ['Классика', 0],
      melon: ['Арбуз', 60],
      eye: ['Глазище', 140],
      donut: ['Пончик', 260],
      gold: ['Золотой', 600],
      king: ['Корона', 1 / 0],
    },
  ],
  cue: ['Вид кия', { wood: ['Дерево', 0], candy: ['Леденец', 60], bone: ['Костяной', 160], laser: ['Лазер', 350] }],
  felt: [
    'Сукно',
    {
      green: ['Красное', 0],
      wine: ['Винное', 80],
      blue: ['Морское', 80],
      chess: ['Шахматы', 280],
      space: ['Космос', 500],
    },
  ],
  trail: ['След', { none: ['Без следа', 0], smoke: ['Дымок', 50], fire: ['Пламя', 180], rainbow: ['Радуга', 400] }],
  boom: [
    'Салют',
    { sparks: ['Искры', 0], confetti: ['Конфетти', 70], coins: ['Монетки', 180], hearts: ['Сердечки', 320] },
  ],
};
const GOALS = [
  ['Пройди первую комнату', 'foes', 1, 2],
  ['Забей 3 шара одним ударом', 'pots1', 3, 3],
  ['Набери 10 000 одним ударом', 'shot', 1e4, 3],
  ['Забери банк после трёх ударов подряд', 'heat', 3, 4],
  ['Пройди три комнаты за вечер', 'foes', 3, 4],
  ['Разгони множитель до ×100', 'mult', 100, 5],
  ['Взорви 30 бомб', 'bombs', 30, 7],
  ['Забей 100 шаров', 'pots', 100, 8],
  ['Выиграй стол не больше чем за 2 удара', 'one', 1, 8],
  ['Набери 100 000 одним ударом', 'shot', 1e5, 8],
  ['Обыграй первого босса', 'foes', 5, 20],
  ['Набери 1 000 000 одним ударом', 'shot', 1e6, 20],
  ['Выполни 10 заказов', 't:Заказ', 10, 8],
  ['Сделай 5 дуплетов', 't:Дуплет', 5, 5],
  ['Сделай 3 передачи', 't:Передача', 3, 7],
  ['Собери 5 карт за вечер', 'cards', 5, 5],
  ['Очисти стол полностью', 'swept', 1, 5],
  ['Собери суперкарту', 'fuses', 1, 7],
  ['Собери все шесть суперкарт', 'fuses', 6, 20],
  ['Обыграй хозяина подполья', 'king', 1, 30],
  ['Обыграй Дона Крысона, когда он играет всерьёз', 'king2', 1, 40],
];
let P = {
  coins: 0,
  own: [],
  on: { ball: 'classic', cue: 'wood', felt: 'green', trail: 'none', boom: 'sparks' },
  st: {},
  done: [],
  v2: 1,
  era: 3,
};
try {
  const raw = store.get('luza.profile');
  let o = null;
  try {
    o = JSON.parse(raw);
  } catch (e) {
    // запись испорчена: берём копию, сделанную при прошлом удачном запуске
    o = JSON.parse(store.get('luza.bak'));
  }
  if (o ? o.era !== 3 : best || store.get('luza.run')) {
    store.set('luza.old', JSON.stringify({ p: o, best }));
    best = 0;
    store.set('luza.best', 0);
    store.set('luza.run', '-');
    store.set('luza.profile', JSON.stringify(P));
  } else if (o) {
    P = { ...P, ...o, on: { ...P.on, ...o.on } };
    store.set('luza.bak', JSON.stringify(P));
    for (const t in WARE) if (!WARE[t][1][P.on[t]]) P.on[t] = Object.keys(WARE[t][1])[0];
  }
} catch (e) {}
const upd = () => {
  if (P.v2) return;
  P.v2 = 1;
  P.old = best;
  best = 0;
  store.set('luza.best', 0);
  save();
};
const save = () => store.set('luza.profile', JSON.stringify(P)),
  stat = (k, v) => {
    P.st[k] = Math.max(P.st[k] || 0, v);
  },
  inc = k => {
    P.st[k] = (P.st[k] || 0) + 1;
  };
const cn = n => `${fmt(n)} ${pl(n, 'монета', 'монеты', 'монет')}`;
let toastQ = [],
  toastOn = false;
function toast(t) {
  if (t) toastQ.push(t);
  if (toastOn || !toastQ.length) return;
  toastOn = true;
  const e = $('toast');
  e.textContent = toastQ.shift();
  e.hidden = false;
  play('trick', { g: 0.5, i: 1 });
  setTimeout(() => {
    e.hidden = true;
    toastOn = false;
    toast();
  }, 2300);
}
function goals() {
  GOALS.forEach((g, i) => {
    if (!P.done.includes(i) && (P.st[g[1]] || 0) >= g[2]) {
      P.done.push(i);
      P.coins += g[3];
      toast(`Задание готово, +${cn(g[3])}. ${g[0]}`);
    }
  });
  save();
}
const purse = () => `<span class="purse">${can('coin')}<b>${fmt(P.coins)}</b></span>`;

function ware(t, back) {
  show(
    `<div class="row"><h2>Магазин</h2>${purse()}</div><div class="tabs">${Object.keys(WARE)
      .map(k => `<button class="${k == t ? '' : 'alt'}" data-t="${k}" aria-pressed="${k == t}">${WARE[k][0]}</button>`)
      .join('')}</div><div class="shop">${Object.entries(WARE[t][1])
      .map(([k, [n, c]]) => {
        const id = t + ':' + k,
          own = !c || P.own.includes(id),
          on = P.on[t] == k;
        return `<button data-w="${k}" class="${on ? 'on' : ''}" ${!own && P.coins < c ? 'disabled' : ''}>${can(id)}<strong>${n}</strong><b>${on ? 'Выбрано' : own ? 'Надеть' : c < 1 / 0 ? cn(c) : 'Приз за хозяина подполья'}</b></button>`;
      })
      .join(
        '',
      )}</div><p class="sm">Вещи меняют только вид. Монеты дают за выигранные столы и задания.</p><button id="bk">Назад</button>`,
  );
  for (const b of $('card').querySelectorAll('[data-t]')) b.onclick = () => ware(b.dataset.t, back);
  for (const b of $('card').querySelectorAll('[data-w]'))
    b.onclick = () => {
      wake();
      const k = b.dataset.w,
        id = t + ':' + k,
        c = WARE[t][1][k][1];
      if (c && !P.own.includes(id)) {
        if (P.coins < c) return;
        P.coins -= c;
        P.own.push(id);
        play('chips', { g: 0.6 });
      }
      P.on[t] = k;
      save();
      paint();
      ware(t, back);
    };
  $('bk').onclick = back;
}
function tasks(back) {
  show(
    `<div class="row"><h2>Задания</h2>${purse()}</div><ul class="goals">${GOALS.map((g, i) => ({
      g,
      d: P.done.includes(i),
    }))
      .sort((a, b) => a.d - b.d)
      .map(({ g, d }) => {
        const v = Math.min(g[2], P.st[g[1]] || 0);
        return `<li class="${d ? 'done' : ''}"><span>${g[0]}</span><b>${d ? 'Готово' : '+' + g[3]}</b><div class="bar"><i style="width:${(v / g[2]) * 100}%"></i></div></li>`;
      })
      .join('')}</ul><button id="bk">Назад</button>`,
  );
  $('bk').onclick = back;
}

function wall(back) {
  const n = P.st.fuses || 0,
    k = P.st.king || 0,
    k2 = P.st.king2 || 0;
  show(
    `<h2 class="ctr">Стена славы</h2><div class="boss${k ? '' : ' off'}"><span class="bf">${face('rat')}</span><div><strong>${KING.n}</strong><p>${k ? `Хозяин подполья. Обыгран ${k} ${pl(k, 'раз', 'раза', 'раз')}${k2 ? `, из них всерьёз ${k2}` : ''}.` : 'Хозяин подполья. Ждёт за десятым столом вечера.'}${n >= 6 ? ' Теперь он играет всерьёз.' : ' Собери все шесть суперкарт, и он сыграет всерьёз.'}</p></div></div><div class="wall">${Object.keys(
      FUSE,
    )
      .map(q => {
        const c = P.st['f:' + q] || 0;
        return `<div class="fr${c ? '' : ' off'}"><span class="art" data-r="${c ? 3 : 0}">${c ? cimg(q) : '?'}</span><strong>${CARDS[q][0].replace('бомбардировка', 'бомбар&shy;дировка')}</strong><small>${c ? `Собрана ${c} ${pl(c, 'раз', 'раза', 'раз')}` : FUSE[q].map(x => CARDS[x][0]).join(' + ')}</small></div>`;
      })
      .join(
        '',
      )}</div><p class="sm">Собери суперкарту хоть раз, и её портрет останется здесь навсегда.</p>${P.top ? '<button class="alt" id="ps">Афиша лучшего вечера</button>' : ''}<button id="bk">Назад</button>`,
  );
  $('bk').onclick = back;
  if ($('ps')) $('ps').onclick = () => poster({ ...P.top, rec: 0 }, () => wall(back));
}
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let rankN = 0;
function ranks(back, set) {
  const id = ++rankN,
    head = '<h2 class="ctr">Рейтинг</h2>',
    foot = '<button id="bk">Назад</button>',
    end = () => {
      $('bk').onclick = () => {
        rankN++;
        back();
      };
    };
  if (!window.RATE) {
    show(
      `${head}<p class="ctr">Общий рейтинг скоро откроется.</p><p class="ctr">${best ? `Твой результат уже записан: <b>${best}</b> ${pl(best, 'стол', 'стола', 'столов')} за вечер.` : 'Пройди хотя бы один стол, и твой результат попадёт в него первым.'}</p>${foot}`,
    );
    return end();
  }
  show(head + '<p class="ctr" role="status">Смотрим в журнал…</p>' + foot);
  end();
  RATE.load(set)
    .then(d => {
      if (id != rankN) return;
      const row = (x, me) =>
          `<li class="${me ? 'me' : ''}"><i>${x.p}</i><span>${esc(x.n)}</span><b>${x.r} ${pl(x.r, 'стол', 'стола', 'столов')}</b><small>лучший удар ${fmt(x.s)}</small></li>`,
        m = d.me;
      show(
        `${head}<p class="sm ctr">Чем больше столов за вечер, тем выше. При равенстве решает лучший удар.</p>${d.top.length ? `<ol class="ranks">${d.top.map(x => row(x, m && !m.h && x.p == m.p)).join('')}${m && !m.h && m.p > d.top.length ? '<li class="gap">…</li>' + row(m, 1) : ''}</ol>` : '<p class="ctr">Пока пусто. Выиграй стол и стань первым.</p>'}${m ? `${m.h ? '<p class="ctr">Сейчас тебя в рейтинге не видно.</p>' : ''}<button class="alt" id="hd">${m.h ? 'Показать меня в рейтинге' : 'Скрыть меня из рейтинга'}</button>` : ''}${foot}`,
      );
      end();
      if ($('hd')) $('hd').onclick = () => ranks(back, m.h ? 0 : 1);
    })
    .catch(e => {
      if (id != rankN) return;
      show(
        `${head}<p class="ctr">${e && e.message == 'tg' ? 'Рейтинг работает только в Telegram. Открой игру через бота @fire_pool_bot.' : 'Журнал не открылся. Проверь интернет и попробуй ещё раз.'}</p>${e && e.message == 'tg' ? '' : '<button class="alt" id="ag">Ещё раз</button>'}${foot}`,
      );
      end();
      if ($('ag')) $('ag').onclick = () => ranks(back, set);
    });
}
