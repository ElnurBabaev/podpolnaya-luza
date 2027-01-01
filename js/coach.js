'use strict';
/* ---------- первая партия: Тётя Роза подсказывает прямо за столом ----------
   S.tut: 1 — учимся бить, 2 — в банке лежат очки, 3 — забрал, дальше сам, 0 — урок окончен */
const COACH = {
  hit: `${_t`Поставь палец куда угодно, <b>оттяни назад</b> и отпусти. Цель — шар в кружке.`}`,
  aim: `${_t`Наведи пунктир на <b>шар в кружке</b>.`}`,
  ok: `${_t`<b>Вот так!</b> Отпускай.`}`,
  miss: `${_t`Ничего, милый, бывает. Наведи пунктир на <b>шар в кружке</b> и ударь ещё раз.`}`,
  bank: `${_t`Это твой <b>банк</b>. Упадёт белый шар в лузу — банк сгорит. Жми <b>«Забрать»</b>.`}`,
  more: `${_t`Забрал — теперь не сгорит. Добей сумму, она <b>справа вверху</b>. Шар в кружке даёт ×5.`}`,
};
// пунктир упирается в заказанный шар почти по центру, и силы хватает
const onLine = () => {
  const c = cue();
  if (!c || !order || pow < 0.25) return false;
  const q = plays().find(x => x.b == order.b && x.p == order.p);
  return !!q && Math.abs(wrap(ang - q.a)) < 0.02;
};
let coachWas = '';
function coach() {
  const e = $('coach');
  let k = '';
  if (S.tut && S.phase == 'aim')
    k =
      S.tut == 1 ? (aim && aim.on ? (onLine() ? 'ok' : 'aim') : S.used ? 'miss' : 'hit') : S.tut == 2 ? 'bank' : 'more';
  if (k == coachWas) return;
  coachWas = k;
  e.hidden = !k;
  if (!k) return;
  e.className = k;
  e.innerHTML = `${k == 'hit' || k == 'miss' ? '<i class="hand"><u></u></i>' : ''}<span class="who">${face('owl')}</span><p>${COACH[k]}</p>`;
}
// удар закончился или банк забрали: какой совет дальше
function coachStep(took) {
  if (!S.tut) return;
  if (took) S.tut = 3;
  else if (S.tut == 3) S.tut = 0;
  else S.tut = S.pot ? 2 : 1;
}
