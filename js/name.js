'use strict';
/* ---------- рейтинг и имя игрока ---------- */
let rankN = 0;
function ranks(back) {
  const id = ++rankN,
    me = RATE.me(),
    head = `<div class="row"><h2>${_t`Рейтинг`}</h2><button class="alt" id="x" aria-label="${_t`Закрыть`}">×</button></div>`,
    foot = `<button class="alt" id="mn">${me ? _t`Моё имя: ${esc(me.n)}` : _t`Записать имя`}</button><button id="bk">${_t`Назад`}</button>`,
    end = () => {
      $('bk').onclick = $('x').onclick = () => {
        rankN++;
        back();
      };
      $('mn').onclick = () => {
        rankN++;
        me ? account(() => ranks(back)) : sign(() => ranks(back));
      };
    };
  show(head + `<p class="ctr" role="status">${_t`Смотрим в журнал…`}</p>` + foot);
  end();
  RATE.load()
    .then(d => {
      if (id != rankN) return;
      const m = d.me,
        on = m && !m.h && m.r,
        row = (x, mine) =>
          `<li class="${mine ? 'me' : ''}"><i>${x.p}</i><span>${esc(x.n)}</span><b>${x.r} ${pl(x.r, 'стол', 'стола', 'столов')}</b><small>${_t`лучший удар ${fmt(x.s)}`}</small></li>`;
      show(
        `${head}<p class="sm">${_t`Чем больше столов за вечер, тем выше. При равенстве решает лучший удар.`}</p>${d.top.length ? `<ol class="ranks">${d.top.map(x => row(x, on && x.n == m.n)).join('')}${on && m.p > d.top.length ? '<li class="gap">…</li>' + row(m, 1) : ''}</ol>` : `<p class="ctr">${_t`Пока пусто. Выиграй стол и стань первым.`}</p>`}${m && m.h ? `<p class="ctr">${_t`Сейчас тебя в рейтинге не видно.`}</p>` : ''}${foot}`,
      );
      end();
    })
    .catch(() => {
      if (id != rankN) return;
      show(
        `${head}<p class="ctr">${_t`Журнал не открылся. Проверь интернет и попробуй ещё раз.`}</p><button class="alt" id="ag">${_t`Ещё раз`}</button>${foot}`,
      );
      end();
      $('ag').onclick = () => ranks(back);
    });
}
const nameErr = e =>
  ({
    len: _t('В имени должно быть от 2 до 16 знаков.'),
    chars: _t('Подойдут буквы, цифры, пробел, точка, дефис и подчёркивание.'),
    bad: _t('Это имя не подходит. Выбери другое.'),
    taken: _t('Это имя уже занято. Выбери другое.'),
    code: _t('Код не подошёл. Проверь, все ли знаки на месте.'),
    many: _t('Слишком много попыток. Подожди немного.'),
  })[e.code] || _t('Не получилось. Проверь интернет и попробуй ещё раз.');
const field = (id, v, label, more = '') =>
  `<label for="${id}">${label}</label><input class="inp" id="${id}" value="${esc(v)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" ${more}><p class="err" id="er" role="alert"></p>`;
// отправка поля: кнопка ждёт ответа, ошибка пишется под полем
const submit = (id, act, done) => {
  const b = $('ok'),
    go1 = () => {
      if (b.disabled) return;
      wake();
      b.disabled = true;
      $('er').textContent = '';
      act($(id).value)
        .then(done)
        .catch(e => {
          if ($('ok') != b) return;
          b.disabled = false;
          $('er').textContent = nameErr(e);
        });
    };
  b.onclick = go1;
  $(id).onkeydown = e => {
    if (e.key == 'Enter') go1();
  };
};
// выбрать имя. next — куда идти дальше, с именем или без
function sign(next) {
  const first = S.phase == 'card';
  show(
    `<h2 class="ctr">${_t`Запиши имя в журнал`}</h2><p>${first ? _t`Первый стол твой! Выбери имя, и твои рекорды попадут в общий рейтинг.` : _t`Выбери имя, и твои рекорды попадут в общий рейтинг.`}</p>${field('nm', RATE.hint().slice(0, 16), _t`Имя, до 16 знаков`, 'maxlength="16"')}<button id="ok">${_t`Записать`}</button><button class="alt" id="no">${first ? _t`Потом` : _t`Назад`}</button><button class="alt" id="cd">${_t`У меня уже есть код`}</button><p class="sm">${_t`Имя увидят все. Почта, телефон и пароль не нужны.`}</p>`,
  );
  submit('nm', RATE.join, next);
  $('no').onclick = () => {
    RATE.later();
    next();
  };
  $('cd').onclick = () => byCode(() => sign(next), next);
}
function byCode(back, next) {
  show(
    `<h2 class="ctr">${_t`Код переноса`}</h2><p>${_t`Открой на старом устройстве «Рейтинг», потом «Моё имя» и перепиши код сюда.`}</p>${field('kd', '', _t`Код`, 'maxlength="24"')}<button id="ok">${_t`Войти`}</button><button class="alt" id="no">${_t`Назад`}</button>`,
  );
  submit('kd', RATE.login, next);
  $('no').onclick = back;
}
const codeOf = k => k.match(/.{1,4}/g).join('-');
function account(back) {
  const me = RATE.me();
  if (!me) return back();
  const self = () => account(back);
  show(
    `<div class="row"><h2>${_t`Моё имя`}</h2><button class="alt" id="x" aria-label="${_t`Закрыть`}">×</button></div>${field('nm', me.n, _t`Имя, до 16 знаков`, 'maxlength="16"')}<button id="ok">${_t`Сменить имя`}</button><p>${_t`Код переноса:`} <b class="code">${codeOf(me.k)}</b></p><p class="sm">${_t`С этим кодом имя и рекорды откроются на другом устройстве. Сохрани его и никому не показывай.`}</p><button class="alt" id="cp">${_t`Скопировать код`}</button><button class="alt" id="hd">${_t`Скрыть меня из рейтинга`}</button><button class="alt" id="pv">${_t`Что хранит сервер`}</button><button id="bk">${_t`Назад`}</button>`,
  );
  submit('nm', RATE.rename, self);
  $('cp').onclick = async () => {
    $('cp').textContent = (await copy(codeOf(me.k))) ? _t('Скопировано') : _t('Перепиши код вручную');
  };
  const h = $('hd');
  let hid = 0;
  const say = () => (h.textContent = hid ? _t('Показать меня в рейтинге') : _t('Скрыть меня из рейтинга'));
  RATE.load()
    .then(d => {
      if ($('hd') != h || !d.me) return;
      hid = d.me.h;
      say();
    })
    .catch(() => {});
  h.onclick = () =>
    RATE.hide(hid ? 0 : 1)
      .then(d => {
        hid = d.h;
        say();
      })
      .catch(e => ($('er').textContent = nameErr(e)));
  $('pv').onclick = () => stored(self, back);
  $('bk').onclick = $('x').onclick = back;
}
function stored(back, out) {
  show(
    `<h2 class="ctr">${_t`Что хранит сервер`}</h2><p>${_t`Имя, которое выбирает игрок, и день, когда оно появилось.`}</p><p>${_t`Рекорды и запись ударов тех вечеров, в которых они поставлены. По ней сервер проверяет счёт. Если счёт не сошёлся, ещё и тип телефона, чтобы найти ошибку.`}</p><p>${_t`Для игры в Telegram — зашифрованный след номера. Сам номер, имя и телефон из Telegram не сохраняются.`}</p><p class="sm">${_t`Почты, паролей и адресов в базе нет. Удалить всё можно в любой момент.`}</p><p class="err" id="er" role="alert"></p><button class="red" id="dl">${_t`Удалить имя и рекорды`}</button><button id="bk">${_t`Назад`}</button>`,
  );
  $('bk').onclick = back;
  const b = $('dl');
  b.onclick = () => {
    if (!b.dataset.sure) {
      b.dataset.sure = 1;
      b.textContent = _t('Точно? Вернуть будет нельзя');
      return;
    }
    b.disabled = true;
    RATE.drop()
      .then(out)
      .catch(e => {
        if ($('dl') != b) return;
        b.disabled = false;
        $('er').textContent = nameErr(e);
      });
  };
}
