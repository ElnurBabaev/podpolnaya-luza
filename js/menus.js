'use strict';
/* ---------- справка ---------- */
const li = (p, t, d) => `<li>${p}<span><strong>${t}</strong><br>${d}</span></li>`;
const HELP = {
  goal: [
    'Цель',
    () =>
      `<p>Набери нужную сумму, пока не кончились удары. Пройди девять столов и обыграй за десятым хозяина подполья, Дона Крысона.</p><ul class="how">${li(can('cue'), 'Удар', 'Поставь палец в любое место экрана, оттяни от цели и отпусти. Чем дальше тянешь, тем сильнее. Упёрся в край экрана — подержи палец там, и сила дорастёт. Передумал — верни палец в кружок. Чувствительность меняется в меню, кнопка с тремя полосками. Там же можно начать новую игру.')}${li(can('coin'), 'Забрать', 'Очки за удар лежат в банке. В счёт они идут, только когда нажмёшь «Забрать».')}${li(can('trail:fire'), 'Рискнуть', 'Не забрал и бьёшь дальше? За каждый удар подряд с забитым шаром следующий начинается с множителем на 1 больше. Ничего не забил — множитель риска сгорает, а со второго стола и четверть банка. В каждом новом круге промах дороже.')}${li(can('ball:classic'), 'Осторожно, биток', 'Белый шар в лузе сжигает весь банк. После последнего удара банк забирается сам.')}${li(can('chip'), 'Награда', 'После победы выбираешь карту усиления. Жетоны тратишь у «Чёрного хода» в этом забеге. Монеты копишь на скины.')}<li>${vs(KITS.aim.i)}<span><strong>Кий на вечер</strong><br>Перед игрой выбираешь кий: у каждого своя сила и своя слабость. Новые открываются победами.</span></li><li>${face('owl')}<span><strong>Круг</strong><br>Четыре комнаты у Тёти Розы, пятый стол — босс со своим правилом. За босса дают редкие карты.</span></li><li>${face('dog')}<span><strong>Две двери</strong><br>Перед комнатой выбираешь: обычная или злая. За злой сумма в полтора раза больше, на удар меньше и правило одного из боссов, сразу на ступень злее. Зато карты только редкие и легендарные и +3 жетона.</span></li></ul>`,
  ],
  pts: [
    'Очки',
    () =>
      `<p>Счёт за удар = <b>очки × множитель</b>. Обе цифры напечатаны прямо на сукне. Чем больше множитель, тем сильнее он горит. Очки стали жёлтыми — этого удара хватит, чтобы выиграть стол.</p><ul class="pts">${[
        ['Первые 2 шара за удар', '+100 и ×2'],
        ['Точный удар', 'ещё 5 шаров по ×2'],
        ['Остальные шары', `+100 и +${CH.pot * 200}% к множителю`],
        ['Заказ хозяина', '×5'],
        ['Трюк', 'от ×2 до ×5'],
        ['Взрыв бомбы', '+50'],
        ['Пролёт сквозь призрака', '+30'],
        ['Стук шаров', '+5'],
        ['Отскок от борта', '+15'],
        ['Отскок от борта-батута', '+1 к множителю'],
        ['Шар в зубастой лузе', 'множитель ÷2, раз за удар'],
      ]
        .map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`)
        .join(
          '',
        )}</ul><p>Стуки, отскоки и взрывы тратят энергию. Кончилась — шары быстро встают. Каждый забитый шар добавляет <b>14</b> энергии, так что реакцию надо кормить точными ударами.</p><p class="sm">Если шары стоят пирамидой, первый удар — разбой: энергии вдвое больше, но заказа и трюков нет.</p>`,
  ],
  tr: [
    'Трюки',
    () =>
      `<p><b>Точный удар</b> — шар, который задел биток, сразу упал в лузу, больше ни обо что не стукнувшись. От борта и передача тоже считаются, и заказ, если биток задел его первым. Точный удар зажигает цепочку: ещё 5 шаров умножают счёт и дают трюки. Без него так делают только первые два.</p><p>Трюки перемножаются. Заказ и «Чисто» вместе дают ×${TK['Заказ']() * TK['Чисто']()}.</p><ul class="pts">${[
        ['Заказ. Подсвеченный шар в подсвеченную лузу'],
        ['Чисто. Биток задел только этот шар, и тот сразу упал в лузу'],
        ['Дуплет. Шар после удара битка отскочил от борта и упал'],
        ['От борта. Биток сначала коснулся борта, потом забил'],
        ['Передача. Первый шар толкнул второй, и второй упал'],
        ['Пара. Два шара за удар'],
        ['Хет-трик. Три шара за удар'],
        ['Чистка. Пять шаров за удар'],
        ['Король. Любой шар от борта, если есть карта «Король рикошета»'],
      ]
        .map(([a]) => {
          const [n, d] = a.split('. '),
            b = TK[n]();
          return `<li><span><strong>${n}</strong><br>${d}</span><b>×${b}</b></li>`;
        })
        .join('')}</ul>`,
  ],
  cards: [
    'Карты',
    () =>
      `<p>После каждого выигранного стола бери одну карту из трёх. Она работает до конца вечера, повторы складываются. У тебя: <b>${cardN()}</b>.</p><p><strong>Слияния.</strong> У парных карт три уровня. Бери такую карту снова или прокачивай её за жетоны у «Чёрного хода». Когда обе карты пары дойдут до третьего уровня, они сольются в суперкарту. Эффекты обеих сохранятся. За вечер можно собрать не больше трёх суперкарт, так что выбирай, какие.</p><div class="perks">${Object.keys(
        CARDS,
      )
        .sort((a, b) => !!S.cards[b] - !!S.cards[a] || !!FUSE[b] - !!FUSE[a] || CARDS[a][2] - CARDS[b][2])
        .map(k => perk(k, 'div', has(k) ? 'data-own' : ''))
        .join('')}</div>`,
  ],
  combo: [
    'Комбо',
    () =>
      `<p>Предметы усиливают друг друга. Вот что работает вместе:</p><ul class="how">${li(can('doll'), 'Матрёшка + луза-пушка', 'Осколков много, и каждый может залететь в лузу несколько раз. Каждый раз ×2.')}${li(can('magnet'), 'Магнит + бомба', 'Магнит собирает толпу, бомба её расшвыривает.')}${li(can('spring'), 'Борт-батут + масло', 'Шары долго не тормозят, а каждый отскок от батута даёт +1 к множителю.')}${li(can('cannon'), 'Луза-пушка + риск', 'Пушка выстрелит и битком, так что банк уцелеет. Но не больше двух раз за удар.')}${li(can('energy'), 'Много шаров + Вторая смена', 'Больше шаров долетит до луз, а каждый забитый снова кормит реакцию.')}</ul>`,
  ],
  balls: [
    'Шары',
    () =>
      `<ul class="how">${li(can('ball:classic'), 'Биток', 'Им ты бьёшь. Забил шар или прошла секунда с небольшим — биток тормозит и тяжелеет, чтобы цепная реакция не утащила его в лузу. Но в начале удара он летит свободно, так что целься с умом.')}${Object.entries(
        BALL,
      )
        .map(([k, v]) => li(can(k), v[0], HB[k] || v[1]))
        .join(
          '',
        )}</ul><p class="sm">Шары каждый раз стоят по-разному: у луз, цепочкой, вокруг бомбы, стеной, ромбом, крестом и ещё шестью способами. В новой игре расстановка всегда другая. Когда остаётся меньше двух, выставляется новая расстановка. Забил все до одного — получаешь 2 жетона, один раз за стол.</p>`,
  ],
  table: [
    'Стол',
    () =>
      `<p>Улучшения из «Чёрного хода» действуют до конца забега.</p><ul class="how">${Object.entries(MOD)
        .map(([k, v]) => li(can(k), `${v[0]} · ${S.mods[k]} из ${v[3]}`, HM[k] || v[1]))
        .join('')}</ul>`,
  ],
  foes: [
    'Боссы',
    () =>
      `<p>Вечер идёт кругами: <b>четыре комнаты</b> у Тёти Розы, пятый стол — <b>босс</b> со своим правилом. За босса дают только редкие карты. За злой дверью то же правило сразу на ступень злее и на удар меньше, зато карта лучше.</p><ul class="how">${FOES.slice(
        1,
      )
        .map(f => li(face(f.a), f.n, f.r.map((x, i) => (i ? `<b>Круг ${i + 1}.</b> ` : '') + x).join('<br>')))
        .join(
          '',
        )}</ul><ul class="how">${li(face('rat'), KING.n, 'Финал вечера, десятый стол. ' + kingOf().ir)}</ul><p class="sm">Обыграешь Дона Крысона — вечер выигран. Можно закончить или играть без конца, пока хватит сил. ${P.st.fuses >= 6 ? 'Все шесть суперкарт собраны, поэтому он играет всерьёз.' : 'Собери все шесть суперкарт, и он сыграет всерьёз.'}</p>`,
  ],
};
const HB = {
  plain: 'Без сюрпризов: стучит, отскакивает и падает в лузы.',
  bomb: 'От удара взрывается и расшвыривает соседей. +50 очков, один взрыв за удар.',
  magnet: 'Если его задеть, почти секунду тянет к себе шары поблизости.',
  ghost: 'Шары пролетают сквозь него, а он летит следом. +30 очков за пролёт.',
};
const HM = { cannon: 'Луза стреляет шаром обратно, до двух раз за удар. Даже битком!' };
let hTab = 'goal';
function help(back) {
  show(
    `<div class="row"><h2>Как играть</h2><button class="alt" id="x" aria-label="Закрыть справку">×</button></div><div class="tabs six">${Object.keys(
      HELP,
    )
      .map(
        k =>
          `<button class="${k == hTab ? '' : 'alt'}" data-h="${k}" aria-pressed="${k == hTab}">${HELP[k][0]}</button>`,
      )
      .join(
        '',
      )}</div>${hTab == 'goal' && S.phase == 'menu' && !later ? '<button class="alt" id="les">Сыграть урок за столом</button>' : ''}${HELP[hTab][1]()}<button id="bk">Назад</button>`,
  );
  for (const b of $('card').querySelectorAll('[data-h]'))
    b.onclick = () => {
      hTab = b.dataset.h;
      help(back);
    };
  $('bk').onclick = $('x').onclick = back;
  if ($('les'))
    $('les').onclick = () => {
      wake();
      begin('wood', true);
    };
  $('card').querySelector(`[data-h=${hTab}]`).focus({ preventScroll: true });
}

/* ---------- сбои ---------- */
if (window.Report)
  Report.place(
    () => `Этап ${S.phase}, стол ${S.round + 1}, кий ${S.kit}, карты ${Object.keys(S.cards).join(' ') || 'нет'}`,
  );
async function copy(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch (e) {}
  const a = $('rep');
  if (!a) return false;
  a.select();
  try {
    return document.execCommand('copy');
  } catch (e) {
    return false;
  }
}
const repBox = () => `<textarea id="rep" readonly rows="6" aria-label="Отчёт">${esc(Report.text())}</textarea>`,
  repWire = () => {
    $('cp').onclick = async () => {
      $('cp').textContent = (await copy($('rep').value)) ? 'Скопировано' : 'Выдели текст и скопируй';
    };
  };
function trouble(back) {
  show(
    `<div class="row"><h2>Что-то не так?</h2><button class="alt" id="x" aria-label="Закрыть">×</button></div><p>Скопируй отчёт и пришли тому, кто дал тебе игру. Напиши рядом, что случилось.</p>${repBox()}<p class="sm">В отчёте модель браузера, размер экрана и место в игре. Имени и переписки в нём нет.</p><button id="cp">Скопировать отчёт</button><button class="alt" id="bk">Назад</button>`,
  );
  repWire();
  $('bk').onclick = $('x').onclick = back;
}
// quiet — только записать, игра попробует продолжить сама
function broke(e, quiet) {
  console.error(e);
  if (window.Report) Report.add(e, 'сбой');
  if (quiet) return;
  store.set('luza.safe', '1');
  show(
    `<h2 class="ctr">Кий сломался</h2><p class="ctr">Игра споткнулась об ошибку. Монеты и вещи целы, стол вернётся таким, каким был до удара.</p><button id="rl">Вернуться в игру</button><button class="alt" id="nr">Начать новый вечер</button>${window.Report ? `${repBox()}<button class="alt" id="cp">Скопировать отчёт</button>` : ''}`,
  );
  $('rl').onclick = () => location.reload();
  $('nr').onclick = () => {
    store.set('luza.run', '-');
    location.reload();
  };
  if (window.Report) repWire();
}

/* ---------- настройки ---------- */
const SENS = [
  [0.12, 'Очень плавно', 'Для точных ударов. Прицел поворачивается еле-еле.'],
  [0.28, 'Плавно', 'Дрожь пальца почти не сбивает прицел.'],
  [0.5, 'Средне', 'Золотая середина.'],
  [0.8, 'Быстро', 'Прицел поворачивается почти вслед за пальцем.'],
  [1, 'Без сглаживания', 'Прицел точно повторяет палец, как было раньше.'],
];
let sens = Math.max(0, Math.min(4, Math.round(+(store.get('luza.sens') ?? 1)) || 0));
function sounds(back) {
  show(
    `<div class="row"><h2>Звуки и музыка</h2><button class="alt" id="x" aria-label="Закрыть звуки">×</button></div><label for="mus">Музыка: <b id="mn"></b></label><input type="range" id="mus" min="0" max="100" step="5" value="${Math.round(musV * 100)}"><label for="vol">Звуки: <b id="vn"></b></label><input type="range" id="vol" min="0" max="100" step="5" value="${mute ? 0 : Math.round(vol * 100)}"><p>Нажми на набор, чтобы послушать и выбрать.</p><div class="packs">${Object.entries(
      PACKS,
    )
      .map(
        ([k, p]) =>
          `<button data-p="${k}" class="pack${k == pack ? ' on' : ''}" aria-pressed="${k == pack}"><strong>${p.n}</strong><span>${p.d}</span></button>`,
      )
      .join(
        '',
      )}</div><p class="sm">Музыка сыграна на инструментах банка FluidR3 GM, автор Фрэнк Вен.</p><button id="bk">Назад</button>`,
  );
  const z = $('mus'),
    zu = () => {
      $('mn').textContent = +z.value ? z.value + '%' : 'выключена';
    };
  zu();
  z.oninput = () => {
    musV = z.value / 100;
    store.set('luza.mus', musV);
    wake();
    if (mu5) mu5.vol.gain.setTargetAtTime(musV, ac.currentTime, 0.03);
    zu();
  };
  const i = $('vol'),
    up = () => {
      $('vn').textContent = +i.value ? i.value + '%' : 'без звука';
    };
  up();
  i.oninput = () => {
    vol = i.value / 100;
    mute = !vol;
    store.set('luza.vol', vol);
    store.set('luza.mute', mute ? '1' : '0');
    wake();
    setVol();
    up();
  };
  i.onchange = () => play('trick', { g: 0.55 });
  for (const b of $('card').querySelectorAll('[data-p]'))
    b.onclick = () => {
      pack = b.dataset.p;
      store.set('luza.pack', pack);
      if (mute) {
        mute = false;
        vol = vol || 0.8;
        store.set('luza.vol', vol);
        store.set('luza.mute', '0');
        i.value = Math.round(vol * 100);
        up();
      }
      wake();
      setVol();
      for (const q of $('card').querySelectorAll('[data-p]')) {
        q.classList.toggle('on', q == b);
        q.setAttribute('aria-pressed', q == b);
      }
      demo();
    };
  $('bk').onclick = $('x').onclick = back;
}
function restart() {
  wake();
  aim = null;
  showPull();
  kits(() => settings(go));
}
function settings(back) {
  show(
    `<div class="row"><h2>${back == go ? 'Перерыв' : 'Настройки'}</h2><button class="alt" id="x" aria-label="Закрыть">×</button></div>${back == go ? mine() + '<button class="alt" id="hp">Как играть</button>' : ''}<label for="sens">Чувствительность прицела: <b id="sn"></b></label><input type="range" id="sens" min="0" max="4" step="1" value="${sens}"><p class="sm" id="sd" style="min-height:42px"></p>${back == go ? '' : '<p>Тянуть можно с любого места экрана. Тянешь назад — меняется сила. Ведёшь вбок — поворачивается кий. Быстрое движение вбок поворачивает его сразу далеко.</p>'}<button class="alt" id="snd"></button>${window.buzzBtn ? window.buzzBtn() : ''}${back == go ? '<button class="red" id="ng">Новая игра</button><button class="alt" id="mm">Главный экран</button>' : ''}${window.Report ? '<button class="alt" id="tr">Сообщить о проблеме</button>' : ''}<button id="bk">${back == go ? 'Вернуться к столу' : 'Назад'}</button>`,
  );
  const i = $('sens'),
    up = () => {
      sens = +i.value;
      $('sn').textContent = SENS[sens][1];
      $('sd').textContent = SENS[sens][2];
      i.setAttribute('aria-valuetext', SENS[sens][1]);
    },
    sn = () => {
      $('snd').textContent = 'Звуки и музыка';
    };
  up();
  sn();
  i.oninput = () => {
    up();
    store.set('luza.sens', sens);
  };
  if ($('hp')) $('hp').onclick = () => help(() => settings(back));
  $('snd').onclick = () => sounds(() => settings(back));
  // на первом столе терять нечего — начинаем сразу, дальше просим второе нажатие
  if ($('mm')) $('mm').onclick = leave;
  if ($('tr')) $('tr').onclick = () => trouble(() => settings(back));
  if (window.buzzWire) window.buzzWire();
  const ng = $('ng');
  if (ng)
    ng.onclick = () => {
      if (S.round && !ng.dataset.sure) {
        ng.dataset.sure = 1;
        ng.textContent = 'Точно? Карты и жетоны сгорят';
        return;
      }
      restart();
    };
  $('bk').onclick = $('x').onclick = back;
}
{
  const o = $('ov'),
    at = e => e.target.closest && e.target.closest('[data-tip]');
  let touch = false;
  o.addEventListener('pointerover', e => {
    if (e.pointerType == 'touch') return;
    const t = at(e);
    t ? tipOn(t) : tipOff();
  });
  o.addEventListener('pointerleave', e => {
    if (e.pointerType != 'touch') tipOff();
  });
  o.addEventListener(
    'pointerdown',
    e => {
      touch = e.pointerType == 'touch';
    },
    true,
  );
  o.addEventListener('click', e => {
    const t = at(e);
    if (t && !(touch && t == tipEl)) tipOn(t);
    else tipOff();
  });
  o.addEventListener('keydown', e => {
    const t = at(e);
    if (t && (e.key == 'Enter' || e.key == ' ')) {
      e.preventDefault();
      t == tipEl ? tipOff() : tipOn(t);
    } else if (e.key == 'Escape' || e.key == 'Tab') tipOff();
  });
  o.addEventListener(
    'scroll',
    () => {
      if (tipEl && Math.abs(tipEl.getBoundingClientRect().top - tipY) > 4) tipOff();
    },
    { passive: true },
  );
  addEventListener('resize', tipOff);
}
$('st').onclick = () => {
  if (S.phase == 'aim' || S.phase == 'roll') {
    aim = null;
    showPull();
    settings(go);
  }
};
