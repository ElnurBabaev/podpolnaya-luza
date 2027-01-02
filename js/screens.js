'use strict';
function show(h) {
  tipOff();
  $('ov').classList.remove('home', 'boot');
  $('ov').classList.toggle('wallp', S.phase == 'menu');
  $('card').innerHTML = h;
  $('ov').hidden = false;
  $('ov').scrollTop = 0;
  const gl = $('card').querySelector('.goal');
  if (gl) {
    const m = gl.parentElement.clientWidth - gl.previousElementSibling.offsetWidth - 14;
    if (gl.offsetWidth > m)
      gl.style.fontSize = Math.floor((parseFloat(getComputedStyle(gl).fontSize) * m) / gl.offsetWidth) + 'px';
  }
  for (const c of $('card').querySelectorAll('canvas[data-k]')) icon(c, c.dataset.k);
  const b = $('card').querySelector('button:not(:disabled)');
  if (b) b.focus({ preventScroll: true });
}
const go = () => {
  $('ov').hidden = true;
  cv.focus({ preventScroll: true });
};
const can = k => `<canvas data-k="${k}" width="16" height="16"></canvas>`;
// переключатель языка: на кнопке язык, на который она меняет. Незаконченный вечер сохранён, после перезагрузки его можно продолжить
const langBtn = (c = 'lang') =>
    `<button class="${c}" id="lg" lang="${LANG == 'en' ? 'ru' : 'en'}">${LANG == 'en' ? 'Русский' : 'English'}</button>`,
  langWire = () => {
    $('lg').onclick = () => {
      store.set('luza.lang', LANG == 'en' ? 'ru' : 'en');
      location.reload();
    };
  };
// главный экран. later — как продолжить отложенный забег
let later = null;
const scene = () =>
  `<div class="scene">${SCENE}<h1 aria-label="FirePool"><em aria-hidden="true">Fire</em><span aria-hidden="true">P${OB8}${OB3}L</span></h1>${port(later ? foe().a : 'owl')}${langBtn()}</div>`;
function menu() {
  S.phase = 'menu';
  const h = later;
  show(
    `${scene()}<div class="panel">${h ? `<button id="go">${_t`Продолжить`}<small>${where()}, ${foe().n}</small></button><button class="alt" id="nw">${_t`Новая игра`}</button>` : `<button id="go">${_t`Играть`}</button>`}<nav${window.RATE ? '' : ' class="five"'}><button id="wd">${_t`Магазин`}</button>${window.RATE ? `<button id="rt">${_t`Рейтинг`}</button>` : ''}<button id="gl">${_t`Задания`}<small>${_t`${P.done.length} из ${GOALS.length}`}</small></button><button id="hw">${_t`Правила`}</button><button id="sb">${_t`Настройки`}</button><button id="wl">${_t`Стена славы`}<small>${_t`${P.st.fuses || 0} из 6`}</small></button></nav><div class="foot"><span>${best ? _t`Рекорд: ${best} ${pl(best, 'стол', 'стола', 'столов')}` : _t('Бильярд с бомбами')}</span>${purse()}</div></div>`,
  );
  $('ov').classList.add('home');
  if (document.activeElement) document.activeElement.blur();
  const fresh1 = () => {
    wake();
    kits(menu);
  };
  $('go').onclick = () => {
    if (!h) return fresh1();
    wake();
    later = null;
    h();
  };
  if (h) {
    const b = $('nw');
    b.onclick = () => {
      if (S.round && !b.dataset.sure) {
        b.dataset.sure = 1;
        b.textContent = _t('Точно? Забег сгорит');
        b.className = 'red';
        return;
      }
      fresh1();
    };
  }
  langWire();
  $('wd').onclick = () => ware('ball', menu);
  if (window.RATE) $('rt').onclick = () => ranks(menu);
  $('sb').onclick = () => settings(menu);
  $('hw').onclick = () => help(menu);
  $('gl').onclick = () => tasks(menu);
  $('wl').onclick = () => wall(menu);
}
// выйти из-за стола, не теряя забег
function leave() {
  const ph = S.phase;
  later = () => {
    S.phase = ph;
    go();
    hud();
  };
  menu();
}
const pl = (n, a, b, c) =>
  LANG == 'en'
    ? _t(n == 1 ? a : b)
    : n % 10 == 1 && n % 100 != 11
      ? a
      : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20)
        ? b
        : c;
const where = () => (S.round <= KR ? _t`Стол ${S.round + 1} из ${KR + 1}` : _t`Без конца, стол ${S.round + 1}`);
// дорога вечера: столы, босс посередине и хозяин подполья в конце
const road = () =>
  S.round > KR
    ? ''
    : `<div class="road" aria-hidden="true">${Array.from({ length: KR + 1 }, (_, i) => `<i class="${i < S.round ? 'done' : i == S.round ? 'now' : ''}${i % 5 == 4 ? ' big' : ''}">${i == KR ? face('rat') : ''}</i>`).join('')}</div>`;
// Правила вводятся по одному-три за комнату. Урок комнаты виден, пока её ни разу не прошли
const LESSONS = [
  [
    ['cue', _t('Удар'), _t('потяни палец назад в любом месте экрана и отпусти')],
    ['plain', _t('Заказ'), _t('подсвеченный шар в подсвеченную лузу даёт ×5')],
    ['coin', _t('Банк'), _t('очки за удар копятся в банке. Нажми «Забрать», пока биток не упал в лузу и не сжёг их')],
  ],
  [
    ['plain', _t('Точный удар'), _t('шар от битка сразу упал в лузу. После него ещё 5 шаров умножают счёт')],
    ['energy', _t('Энергия'), _t('каждый стук её тратит, каждый забитый шар добавляет. Кончилась — шары встают')],
    ['ball:classic', _t('Промах'), _t('теперь удар без забитых шаров сжигает четверть банка')],
  ],
  [
    [
      'trail:fire',
      _t('Риск'),
      _t('не забирай банк и забивай подряд: каждый следующий удар начнётся с множителем выше'),
    ],
    ['doll', _t('Трюки'), _t('от борта, дуплет, передача, два шара за удар. Все они умножают друг друга')],
  ],
  [['chip', _t('Слияние'), _t('у парных карт три уровня. Доведи обе до третьего, и они станут суперкартой')]],
];
const lesson = () =>
  !S.tut && S.round < LESSONS.length && (P.st.foes || 0) <= S.round
    ? `<ul class="how">${LESSONS[S.round].map(([k, t, d]) => `<li>${can(k)}<span><b>${t}:</b> ${d}</span></li>`).join('')}</ul>`
    : '';
// kept — стол уже восстановлен из сохранения, расставлять заново не надо
function intro(kept) {
  payT = 0;
  $('take').classList.remove('bump');
  if (kingNow() && P.st.fuses >= 6) S.kg = 1;
  S.phase = 'intro';
  S.score = S.pot = S.heat = S.bs = 0;
  S.shots = maxS();
  note = '';
  if (!kept) table();
  hud();
  const f = foe();
  show(
    `${bill(f.a, f.n)}${road()}<p class="ctr sm">${where()}${kingNow() ? _t('. Финал вечера') : f.boss ? _t('. Босс') : _t`. Дальше ${f.c == 1 ? _t('финал') : _t('босс')}: ${bossName(f.c)}`}</p><p class="quo">${_t`«${f.s}»`}</p><div class="need"><span>${_t`Набери<br>за ${S.shots} ${pl(S.shots, 'удар', 'удара', 'ударов')}`}</span><b class="goal">${fmt(f.t)}</b></div>${f.r ? `<p class="law"><strong>${S.hard ? _t('Злое правило') : _t('Правило босса')}</strong>${f.ir || f.r}</p>` : ''}<p class="ctr sm">${_t`Расстановка: ${LAYS[S.lay][0].toLowerCase()}`}</p>${lesson()}${mine()}<button id="go">${_t`Играть`}</button>`,
  );
  $('go').onclick = () => {
    wake();
    sit();
  };
}
// сел за стол
function sit() {
  if (S.phase != 'intro') return;
  S.phase = 'aim';
  mult = startM();
  go();
  hud();
}
function won() {
  const hard = S.hard,
    boss = !!foe().boss,
    was = P.st.foes || 0,
    pay = 5 + S.shots + (foe().b ? 1 : 0) + (hard ? 3 : 0) - (S.kit == 'trade' ? 2 : 0);
  const gold = 1 + Math.min(S.round + 1, 9) + (kingNow() ? 15 : 0),
    kw = kingNow(),
    f1 = kw && !P.own.includes('ball:king');
  if (kw) {
    inc('king');
    if (S.kg) inc('king2');
    S.vic = 1; // вечер выигран, что бы ни было дальше
    S.win = f1 ? 2 : 1; // на экране победы ещё не выбрали, закончить или играть дальше
    S.gold = gold;
    if (f1) P.own.push('ball:king');
  }
  S.money += pay;
  P.coins += gold;
  stat('foes', S.round + 1);
  if (S.used <= 2) stat('one', 1);
  S.round++;
  S.tut = 0;
  S.hard = 0;
  S.path = -1;
  goals();
  for (const k in KITS) if (KITS[k].need > was && kitOn(k)) toast(_t`Открыт новый кий: «${KITS[k].n}»`);
  if (S.round > best && S.v == 3) {
    best = S.round;
    S.rec = 1;
    store.set('luza.best', best);
  }
  S.phase = 'card';
  S.msg = _t`+${pay} ${pl(pay, 'жетон', 'жетона', 'жетонов')} на вечер и +${cn(gold)} в копилку${boss ? _t('. Босс обыгран! Следующий круг злее, а карты сейчас только редкие') : S.round % 5 == 4 ? _t`. Впереди босс: ${bossName((S.round / 5) | 0)}` : ''}`;
  deal(hard || boss);
  if (hard) S.msg += _t('. За злую комнату карты только редкие и легендарные');
  topOf(evening());
  if (window.RATE) {
    RATE.push();
    // первый выигранный стол: самое время спросить имя для рейтинга
    if (!kw && RATE.ask()) {
      keepRun();
      return sign(cards);
    }
  }
  if (!kw) return cards();
  play('trick', { g: 0.6, i: 4 });
  play('total', { g: 0.7, i: 3, d: 0.3 });
  crown();
}
/* ---------- выбор кия, развилка, случайные встречи ---------- */
function begin(k, again) {
  // с билетом сервера вечер идёт в рейтинг
  const tk = window.RATE ? RATE.ticket() : null;
  if (tk) gs = tk.s | 0;
  S = fresh(k);
  later = null;
  // самый первый вечер начинается с урока за столом
  if (!P.st.shots || again) S.tut = 1;
  logStart(tk);
  P.kit = k;
  save();
  if (k == 'trade') {
    S.phase = 'shop';
    table();
    hud();
    roll();
    shop(_t('Барыга заходит с чёрного хода. Закупись перед первым столом.'));
  } else intro();
}
function kits(back) {
  if (!P.st.shots) return begin('wood');
  const on = KITS[P.kit] && kitOn(P.kit) ? P.kit : 'wood';
  show(
    `<div class="row"><h2>${_t`Выбери кий`}</h2><button class="alt" id="x" aria-label="${_t`Назад`}">×</button></div><div class="perks">${Object.keys(
      KITS,
    )
      .map(k => {
        const q = KITS[k],
          o = kitOn(k);
        return `<button class="perk${o ? '' : ' lock'}" data-kit="${k}" ${o ? '' : 'disabled'} ${k == on ? 'data-own' : ''}><span class="art">${vs(q.i)}</span><span class="tx"><strong>${q.n}</strong>${o ? '' : `<small>${_t`Пройди ${q.need} ${pl(q.need, 'стол', 'стола', 'столов')} за вечер`}</small>`}${kitT(k)}</span></button>`;
      })
      .join(
        '',
      )}</div><p class="sm">${_t`Кий остаётся с тобой до конца вечера: девять столов, а за десятым Дон Крысон.`}</p>`,
  );
  $('x').onclick = back;
  for (const b of $('card').querySelectorAll('[data-kit]'))
    b.onclick = () => {
      wake();
      play('card', { g: 0.7 });
      begin(b.dataset.kit);
    };
}
const hub = () => {
  S.phase = 'shop';
  shop();
};
const onward = () => {
  if (S.phase != 'shop') return;
  rec('x');
  S.round && S.round % 5 != 4 ? path() : intro();
};
// две двери внутри круга: обычная комната у Розы или злая с правилом одного из боссов
function path() {
  S.hard = 0;
  if (S.path !== S.round) {
    S.path = S.round;
    S.hb = gpick([1, 2, 3, 4, 5]);
  }
  S.phase = 'path';
  keepRun();
  const p = S.round % 5,
    boss = bossName((S.round / 5) | 0);
  const door = h => {
    S.hard = h;
    const f = foe(),
      o = `<button class="door${h ? ' evil' : ''}" data-d="${h}"><span class="dp">${face(f.a)}</span><small>${h ? _t('Злая комната') : _t('Обычная комната')}</small><strong>${f.n}</strong><b>${fmt(f.t)}</b><strong class="ds">${maxS()} ${pl(maxS(), 'удар', 'удара', 'ударов')}</strong><span>${f.r || _t('Без особых правил.')}</span><em>${h ? _t('Награда: редкая или легендарная карта и +3 жетона') : _t('Награда: карта на выбор')}</em></button>`;
    S.hard = 0;
    return o;
  };
  show(
    `<h2 class="ctr">${_t`Комната ${p + 1} из 4`}</h2>${road()}<p class="ctr sm">${_t`${where()}. В конце круга ждёт <b>${boss}</b>`}</p><div class="doors">${door(0)}${door(1)}</div>${mine()}`,
  );
  for (const b of $('card').querySelectorAll('[data-d]'))
    b.onclick = () => {
      wake();
      play('card', { g: 0.7 });
      enter(+b.dataset.d);
    };
}
function enter(h) {
  if (S.phase != 'path') return;
  rec('d' + h);
  S.hard = h;
  intro();
}
const evening = () => ({
  r: S.round,
  s: S.bsh || 0,
  m: S.bm || 0,
  kit: S.kit,
  f: S.vic && S.round == KR + 1 ? 'rat' : foe().a,
  w: S.vic ? 1 : 0,
  c: Object.keys(S.cards).slice(0, 7),
  rec: S.rec || 0,
});
function topOf(d) {
  const t = P.top;
  if (d.r && S.v == 3 && (!t || d.r > t.r || (d.r == t.r && d.s > t.s))) {
    P.top = d;
    save();
  }
}
const imgOf = u =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = u;
  });
const svgOf = (q, w, h = w) =>
  imgOf(
    'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        q
          .replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `)
          .replace(
            /xmlns="http:\/\/www.w3.org\/2000\/svg"([^>]*)xmlns="http:\/\/www.w3.org\/2000\/svg"/,
            'xmlns="http://www.w3.org/2000/svg"$1',
          ),
      ),
  );
async function drawPoster(d) {
  const w = 1080,
    h = 1350,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d'),
    F = (z, b = 700) => `${b} ${z}px Oswald,"Arial Narrow",sans-serif`;
  if (document.fonts)
    await Promise.all([700, 600, 500].map(b => document.fonts.load(F(60, b), 'Ая0A×').catch(() => {})));
  x.fillStyle = RED;
  x.fillRect(0, 0, w, h);
  x.fillStyle = '#981c13';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * 6.2832 + 0.07;
    x.beginPath();
    x.moveTo(540, 620);
    x.arc(540, 620, 1300, a, a + 0.17);
    x.fill();
  }
  const fit = (t, z, m, b) => {
    x.font = F(z, b);
    const q = x.measureText(t).width;
    if (q > m) x.font = F((z * m) / q, b);
  };
  // название: FIRE и POOL с шарами вместо O
  x.textBaseline = 'alphabetic';
  x.textAlign = 'left';
  x.font = F(178);
  const g = x.createLinearGradient(0, 60, 0, 215);
  const a1 = x.measureText('FIRE').width,
    a2 = x.measureText('P').width,
    a3 = x.measureText('L').width,
    bz = 142,
    tot = a1 + 44 + a2 + bz * 2 + 20 + a3;
  let X = 540 - tot / 2;
  const Y = 212;
  x.fillStyle = OCH;
  x.fillText('FIRE', X, Y);
  X += a1 + 44;
  x.fillStyle = PAP;
  x.fillText('P', X, Y);
  X += a2 + 6;
  const [b8, b3] = await Promise.all([
      svgOf(OB8.replace(/<text[^]*?<\/text>/, ''), bz * 2),
      svgOf(OB3.replace(/<text[^]*?<\/text>/, ''), bz * 2),
    ]),
    dig = t => {
      x.save();
      x.fillStyle = INK;
      x.textAlign = 'center';
      x.font = F(62);
      x.fillText(t, X + bz / 2, Y - bz / 2 + 22);
      x.restore();
    };
  x.drawImage(b8, X, Y - bz - 1, bz, bz);
  dig('8');
  X += bz + 6;
  x.drawImage(b3, X, Y - bz - 1, bz, bz);
  dig('3');
  X += bz + 8;
  x.fillText('L', X, Y);
  // портрет
  const I = HOST.includes(d.f) ? await imgOf(src('l-' + d.f)) : await svgOf(RAT, 1000),
    ph = 640,
    pw = (ph * (I.naturalWidth || 1)) / (I.naturalHeight || 1);
  x.drawImage(I, 540 - pw / 2, 876 - ph, pw, ph);
  // бумага снизу
  const n = [
    [0, 862],
    [90, 850],
    [200, 868],
    [330, 846],
    [470, 864],
    [610, 848],
    [760, 870],
    [900, 850],
    [1000, 866],
    [1080, 852],
  ];
  const paper = (dy, q) => {
    x.fillStyle = q;
    x.beginPath();
    n.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b + dy));
    x.lineTo(w, h);
    x.lineTo(0, h);
    x.fill();
  };
  paper(0, INK);
  paper(14, PAP);
  x.textAlign = 'center';
  x.fillStyle = INK;
  const big = d.w
    ? _t('Подполье твоё')
    : d.r
      ? _t`${d.r} ${pl(d.r, 'стол', 'стола', 'столов')} за вечер`
      : _t('Первый стол не сдался');
  fit(big.toUpperCase(), 124, 960);
  x.fillText(big.toUpperCase(), 540, 1008);
  x.fillStyle = '#a51f16';
  const l2 = _t`${d.w ? _t`${d.r} ${pl(d.r, 'стол', 'стола', 'столов')} за вечер. ` : ''}Лучший удар ${fmt(d.s)}, множитель ×${fmt(d.m)}`;
  fit(l2, 54, 960, 600);
  x.fillText(l2, 540, 1080);
  // карты вечера
  const cs = [...d.c];
  const z = 96,
    gp = 16,
    W1 = (z + gp) * (cs.length + 1) - gp;
  let cxp = 540 - W1 / 2;
  const box = async (q, r) => {
    x.fillStyle = r > 1 ? '#f3c9ae' : '#fbf2dc';
    x.fillRect(cxp, 1116, z, z);
    x.drawImage(await svgOf(q, z * 2), cxp + 9, 1125, z - 18, z - 18);
    x.strokeStyle = INK;
    x.lineWidth = 6;
    x.strokeRect(cxp, 1116, z, z);
    cxp += z + gp;
  };
  await box(vs((KITS[d.kit] || KITS.wood).i), 0);
  for (const k of cs) if (CARDS[k]) await box(cimg(k), CARDS[k][2]);
  x.fillStyle = INK;
  x.fillRect(0, 1246, w, 104);
  x.fillStyle = PAP;
  x.font = F(46, 600);
  x.textAlign = 'left';
  x.fillText(_t`Кий «${(KITS[d.kit] || KITS.wood).n}»`, 54, 1315);
  x.textAlign = 'right';
  x.fillText('@fire_pool_bot', w - 54, 1315);
  if (d.rec) {
    x.save();
    x.translate(866, 330);
    x.rotate(0.16);
    x.fillStyle = INK;
    x.beginPath();
    for (let i = 0; i < 36; i++) {
      const q = i % 2 ? 112 : 132,
        a = (i / 36) * 6.2832;
      x.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    x.fill();
    x.fillStyle = OCH;
    x.beginPath();
    x.arc(0, 0, 104, 0, 7);
    x.fill();
    x.fillStyle = INK;
    x.textAlign = 'center';
    x.font = F(44);
    x.fillText(_t('НОВЫЙ'), 0, -4);
    x.fillText(_t('РЕКОРД'), 0, 46);
    x.restore();
  }
  return c;
}
let posN = 0;
async function poster(d, back) {
  const id = ++posN,
    head = `<div class="row"><h2>${_t`Афиша`}</h2><button class="alt" id="x" aria-label="${_t`Закрыть`}">×</button></div>`,
    end = () => {
      $('x').onclick = () => {
        posN++;
        back();
      };
    };
  show(head + `<p class="ctr" role="status">${_t`Печатаем…`}</p>`);
  end();
  let c;
  try {
    c = await drawPoster(d);
  } catch (e) {
    if (id == posN) {
      show(head + `<p class="ctr">${_t`Афиша не напечаталась. Проверь интернет и попробуй ещё раз.`}</p>`);
      end();
    }
    return;
  }
  if (id != posN) return;
  const txt = d.w
    ? _t`Дон Крысон обыгран! ${d.r} ${pl(d.r, 'стол', 'стола', 'столов')} за вечер в FirePool, лучший удар ${fmt(d.s)}. Повторишь?`
    : d.r
      ? _t`Мой вечер в FirePool: ${d.r} ${pl(d.r, 'стол', 'стола', 'столов')}, лучший удар ${fmt(d.s)}. Обыграешь?`
      : _t('Попробуй пройти первый стол в FirePool!');
  let url = '',
    file = null;
  try {
    url = c.toDataURL('image/png');
    const b = await new Promise(ok => c.toBlob(ok, 'image/png'));
    file = new File([b], 'FirePool.png', { type: 'image/png' });
  } catch (e) {}
  if (id != posN) return;
  let can = false;
  try {
    can = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
  } catch (e) {}
  show(
    `${head}<div class="post"></div>${can ? `<button id="sh">${_t`Отправить афишу`}</button>` : ''}${window.tgShare ? `<button class="${can ? 'alt' : ''}" id="tgs">${_t`Позвать друзей в Telegram`}</button>` : url && !can && !window.claude ? `<a class="btn" id="dl" download="FirePool.png">${_t`Скачать картинку`}</a>` : ''}<p class="sm ctr">${can ? _t('Картинку можно и сохранить: подержи на ней палец.') : _t('Чтобы сохранить афишу, подержи на ней палец или сделай скриншот.')}</p>`,
  );
  end();
  const p = $('card').querySelector('.post');
  if (url) {
    const i = new Image();
    i.alt = txt;
    i.src = url;
    p.append(i);
    if ($('dl')) $('dl').href = url;
  } else p.append(c);
  if ($('sh')) $('sh').onclick = () => navigator.share({ files: [file], text: txt }).catch(() => {});
  if ($('tgs')) $('tgs').onclick = () => window.tgShare(txt);
}
// победа: вечер выигран. Можно закончить на этом или играть дальше без конца
function crown() {
  keepRun();
  const f1 = S.win == 2,
    n = P.st.king,
    left = 6 - (P.st.fuses || 0),
    d = evening();
  show(
    `<div class="won">${bill('rat', _t('Подполье твоё'))}</div><p class="quo">${_t`«${S.kg ? _t('Всерьёз, говоришь? Ну, снимаю корону. Носи.') : _t('Сорок лет за этим столом. Ладно. Ключи на стойке, свет погасишь сам.')}»`}</p><ul class="pts"><li><span>${_t`Пройдено столов`}</span><b>${S.round}</b></li><li><span>${_t`Лучший удар`}</span><b>${fmt(d.s)}</b></li><li><span>${_t`Лучший множитель`}</span><b>×${fmt(d.m)}</b></li><li><span>${_t`В копилку`}</span><b>+${cn(S.gold || 0)}</b></li></ul>${f1 ? `<div class="prize">${can('ball:king')}<span><strong>${_t`Биток «Корона»`}</strong><br>${_t`Такой есть только у победителей. Надеть можно в магазине.`}</span></div>` : `<p class="ctr">${_t`Это победа номер <b>${n}</b>.`}</p>`}${left > 0 ? `<p class="sm ctr">${_t`Но это он ещё поддавался. Собери все шесть суперкарт (есть ${6 - left}), и Дон сыграет всерьёз.`}</p>` : ''}<button id="fin">${_t`Закончить победой`}</button><button class="alt" id="ps">${_t`Афиша победы`}</button><button class="alt" id="kk">${_t`Играть без конца`}</button>`,
  );
  $('fin').onclick = () => {
    S.phase = 'over';
    keepRun();
    later = null;
    menu();
  };
  $('ps').onclick = () => poster(d, crown);
  $('kk').onclick = () => {
    S.win = 0;
    cards();
  };
}
function roll() {
  const all = [
    ...Object.keys(BALL).filter(() => S.deck.length < 20),
    ...Object.keys(MOD).filter(k => S.mods[k] < MOD[k][3]),
  ];
  S.offers = shuf(all).slice(0, 4);
}
const item = k => BALL[k] || MOD[k];
function buy(i) {
  const k = S.offers[i];
  if (S.phase != 'shop' || !k || S.money < item(k)[2]) return false;
  rec('b' + i);
  S.money -= item(k)[2];
  if (BALL[k]) S.deck.push(k);
  else S.mods[k]++;
  S.offers[i] = null;
  play('chips', { g: 0.6 });
  return true;
}
function shop(msg = '') {
  keepRun();
  show(
    `<div class="row"><h2>${_t`Чёрный ход`}</h2><span class="purse">${can('chip')}<b>${S.money}</b></span></div>${msg ? `<p>${msg}</p>` : ''}<div class="shop">${S.offers.map((k, i) => (k ? `<button data-i="${i}" ${S.money < item(k)[2] ? 'disabled' : ''}>${can(k)}<strong>${item(k)[0]}</strong><span>${item(k)[1]}</span><b>${item(k)[2]} ${pl(item(k)[2], 'жетон', 'жетона', 'жетонов')}</b></button>` : `<button disabled>${_t`Куплено`}</button>`)).join('')}</div>${
      upList().length
        ? `<div><p class="sm">${_t`Прокачка карт${S.upg ? _t('. На сегодня всё, приходи после следующего стола.') : _t(', один уровень за визит')}`}</p><div class="ups">${upList()
            .sort((a, b) => !!PAIR[b] - !!PAIR[a] || has(b) - has(a))
            .map(
              k =>
                `<button class="alt" data-u="${k}" ${S.upg || S.money < upCost(k) ? 'disabled' : ''}><span class="art" data-r="${CARDS[k][2]}">${cimg(k)}</span><span><strong>${CARDS[k][0]}</strong>${pips(has(k), CARDS[k][3])}<small>${_t`Ур. ${has(k) + 1}: ${LVT[k] ? LVT[k](has(k) + 1) : CARDS[k][1]}`}</small></span><b>${upCost(k)}</b></button>`,
            )
            .join('')}</div></div>`
        : ''
    }${mine()}<div><p class="sm">${_t`Твои шары`}</p><div class="deck">${S.deck.map(k => can(k).replace('<canvas', `<canvas ${chipA(k, BALL[k][0])}`)).join('')}</div></div><div class="row"><button class="alt" id="re" ${S.money < 1 ? 'disabled' : ''}>${_t`Другой товар за 1`}</button><button id="nx">${_t`Дальше`}</button></div><button class="alt" id="hw">${_t`Как играть`}</button>`,
  );
  $('hw').onclick = () => help(() => shop());
  for (const b of $('card').querySelectorAll('[data-i]'))
    b.onclick = () => {
      if (buy(+b.dataset.i)) shop();
    };
  for (const b of $('card').querySelectorAll('[data-u]'))
    b.onclick = () => {
      const k = b.dataset.u,
        z = upgrade(k);
      if (!z) return;
      play('card', { g: 0.7 });
      goals();
      z === true ? shop(_t`${CARDS[k][0]}: теперь ${has(k)}-й уровень. ${LVT[k] ? LVT[k](has(k)) : ''}`) : fusion(z);
    };
  $('re').onclick = reroll;
  $('nx').onclick = onward;
}
function reroll() {
  if (S.phase != 'shop' || S.money < 1) return;
  rec('r');
  S.money--;
  roll();
  shop();
}
function over() {
  if (window.RATE) RATE.push();
  S.phase = 'over';
  const pd = evening();
  topOf(pd);
  const f = foe();
  show(
    `${S.vic ? bill('rat', _t('Подполье всё равно твоё')) : bill(f.a, _t('Стол за хозяином'))}<p class="quo">${S.vic ? _t('Дон Крысон обыгран, а это главное за вечер.') : _t`${f.n} забирает кий до завтра.`}</p><p class="ctr">${_t`Набрано <b>${fmt(S.score)}</b> из <b>${fmt(f.t)}</b>. Пройдено столов: <b>${S.round}</b>, рекорд: <b>${best}</b>.`}</p>${mine()}<div class="row"><span>${_t`В копилке`}</span>${purse()}</div><button id="go">${_t`Ещё вечер`}</button><button class="alt" id="ps">${_t`Афиша вечера`}</button><button class="alt" id="mm">${_t`Главный экран`}</button>`,
  );
  later = null;
  $('mm').onclick = menu;
  $('go').onclick = () => kits(over);
  $('ps').onclick = () => poster(pd, over);
}
