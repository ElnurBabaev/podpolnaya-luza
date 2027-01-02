'use strict';
/* ---------- карты усиления ---------- */
const cb = (x, y, r, c) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.24}" fill="#fff" stroke="none"/>`,
  cp = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#e2ab4a"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#120607"/>`,
  ca = (d, c = '#fff6e0', w = 4) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  cf = (d, c) => `<path d="${d}" fill="${c}"/>`,
  cr = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`,
  cBomb = (x, y, r) =>
    `${cb(x, y, r, '#1d1719')}<circle cx="${x}" cy="${y + 1}" r="${r * 0.4}" fill="#e2452f"/>${ca(`M${x + r * 0.6} ${y - r * 0.7}q4-7 8-4`, '#e8cfa0', 3)}<circle cx="${x + r * 0.6 + 9}" cy="${y - r * 0.7 - 4}" r="3" fill="#ffb03c"/>`;
// ключ: [название, что делает, редкость (0 обычная, 1 редкая, 2 легендарная), сколько раз можно взять, цвет, рисунок]
const CARDS = {
  rail: [
    _t('Жёсткие борта'),
    _t('Отскок от борта даёт +45 очков вместо +15.'),
    0,
    3,
    '#2c6a4c',
    cr(4, 4, 9, 40, '#8a4a29') + ca('M42 10L17 24L42 38') + cb(38, 38, 7, '#e9b52f'),
  ],
  pong: [
    _t('Пинг-понг'),
    _t('Каждый 3-й отскок за удар даёт +1 к множителю.'),
    1,
    3,
    '#2c6a4c',
    cr(3, 4, 8, 40, '#8a4a29') + cr(37, 4, 8, 40, '#8a4a29') + ca('M14 8L34 18L14 28L34 38', '#7de0b0'),
  ],
  dup: [
    _t('Мастер дуплета'),
    _t('Трюк «Дуплет» сильнее на 3: ×6 вместо ×3.'),
    0,
    3,
    '#2c6a4c',
    cr(4, 3, 40, 8, '#8a4a29') + ca('M8 36L22 14L34 32') + cp(38, 38, 8) + cb(8, 38, 6, '#d8432f'),
  ],
  ric: [
    _t('Рикошет'),
    _t('Трюк «От борта» сильнее на 4: ×7 вместо ×3.'),
    0,
    3,
    '#2c6a4c',
    cr(4, 37, 40, 8, '#8a4a29') + ca('M8 12L22 34L38 12') + cb(8, 11, 7, '#fbf1dc') + cb(39, 11, 6, '#2f62b8'),
  ],
  deep: [
    _t('Глубокие лузы'),
    _t('Каждый шар в лузе даёт ещё +200 очков.'),
    0,
    3,
    '#7a4a18',
    cp(24, 24, 20) + ca('M24 14V32M17 26L24 33L31 26', '#ffd263'),
  ],
  wide: [
    _t('Широкие лузы'),
    _t('Все лузы становятся шире.'),
    1,
    3,
    '#7a4a18',
    cp(24, 24, 13) + ca('M8 17L2 24L8 31M40 17L46 24L40 31'),
  ],
  corner: [
    _t('Угловой игрок'),
    _t('Шар в угловой лузе даёт ×3 вместо ×2.'),
    0,
    1,
    '#7a4a18',
    cf('M3 3H45V14H14V45H3Z', '#8a4a29') + cp(14, 14, 11) + cb(34, 34, 8, '#6b3c94'),
  ],
  side: [
    _t('Серединка'),
    _t('Шар в средней лузе даёт ×3,5 вместо ×2.'),
    0,
    1,
    '#7a4a18',
    cr(3, 3, 10, 42, '#8a4a29') + cp(12, 24, 11) + cb(36, 24, 8, '#3a9a68') + ca('M27 24H26'),
  ],
  crowd: [
    _t('Полный стол'),
    _t('На стол добавляются 5 обычных шаров.'),
    1,
    2,
    '#6d2c4a',
    cb(24, 11, 8, '#e9b52f') +
      cb(14, 26, 8, '#2f62b8') +
      cb(34, 26, 8, '#d8432f') +
      cb(10, 40, 6, '#3a9a68') +
      cb(38, 40, 6, '#6b3c94'),
  ],
  sap: [
    _t('Сапёр'),
    _t('Взрыв бомбы даёт +200 очков вместо +50 и бьёт дальше.'),
    0,
    3,
    '#6d2c4a',
    cf('M24 2L29 14L41 8L37 20L47 25L36 30L40 42L28 37L23 47L18 36L6 40L11 28L1 23L13 18L8 6L20 13Z', '#ff9a3c') +
      cBomb(23, 26, 11),
  ],
  twice: [
    _t('Двойной заряд'),
    _t('Каждая бомба взрывается дважды за удар.'),
    1,
    3,
    '#6d2c4a',
    cBomb(15, 30, 12) + cBomb(33, 20, 10),
  ],
  box: [
    _t('Посылка'),
    _t('На стол добавляются бомба и магнит.'),
    1,
    2,
    '#6d2c4a',
    cr(6, 18, 36, 26, '#b06a35') +
      cr(4, 12, 40, 9, '#cf8446') +
      cr(20, 12, 8, 32, '#e2452f') +
      ca('M24 11Q12-2 12 8Q14 12 24 11Q34 12 36 8Q36-2 24 11', '#e2452f'),
  ],
  spirit: [
    _t('Дух бара'),
    _t('+2 призрака на стол, пролёт даёт +50 очков вместо +30.'),
    0,
    2,
    '#6d2c4a',
    cf('M8 44V22Q8 4 24 4T40 22V44L34 38L29 44L24 38L19 44L14 38Z', '#d9f0ee') +
      '<circle cx="18" cy="21" r="3.5" fill="#1b2a30"/><circle cx="30" cy="21" r="3.5" fill="#1b2a30"/><ellipse cx="24" cy="30" rx="3" ry="4" fill="#1b2a30"/>',
  ],
  tip: [
    _t('Щедрый хозяин'),
    _t('Заказ сильнее на 3: ×8 вместо ×5.'),
    0,
    3,
    '#1f5a6b',
    cr(8, 34, 32, 8, '#a86a14') +
      cr(8, 26, 32, 7, '#ffd263') +
      cr(8, 18, 32, 7, '#f0b52c') +
      cr(8, 10, 32, 7, '#ffd263') +
      ca('M24 4V6', '#ffd263'),
  ],
  rush: [
    _t('Срочный заказ'),
    _t('Первый выполненный заказ даёт +3 к начальному множителю до конца стола.'),
    1,
    3,
    '#1f5a6b',
    '<circle cx="24" cy="26" r="18" fill="#e2ab4a"/><circle cx="24" cy="26" r="14" fill="#fff6e0"/>' +
      cr(20, 2, 8, 6, '#e2ab4a') +
      ca('M24 17V26L31 30', '#d8432f'),
  ],
  clean: [
    _t('Чистюля'),
    _t('Трюк «Чисто» сильнее на 2: ×4 вместо ×2.'),
    0,
    2,
    '#1f5a6b',
    cb(20, 28, 15, '#2f62b8') + cf('M37 2L40 11L48 14L40 17L37 26L34 17L26 14L34 11Z', '#ffe39a'),
  ],
  team: [
    _t('Командная игра'),
    _t('Трюк «Передача» сильнее на 6: ×9 вместо ×3.'),
    0,
    2,
    '#1f5a6b',
    cb(8, 38, 7, '#fbf1dc') + cb(23, 24, 8, '#e3752a') + cb(39, 10, 8, '#3a9a68') + ca('M30 34H42V26', '#ffd263'),
  ],
  show: [
    _t('Шоумен'),
    _t('Каждый трюк и заказ дают ещё +50 очков.'),
    0,
    2,
    '#1f5a6b',
    cr(4, 34, 40, 6, '#1d1719') +
      cr(12, 8, 24, 28, '#1d1719') +
      cr(12, 26, 24, 6, '#d8432f') +
      cf('M40 2L42 8L48 10L42 12L40 18L38 12L32 10L38 8Z', '#ffe39a'),
  ],
  coll: [
    _t('Коллекционер'),
    _t('Каждый новый вид трюка за столом прибавляет +1 к начальному множителю.'),
    1,
    1,
    '#1f5a6b',
    '<g stroke="#2a1108" stroke-width="2"><rect x="5" y="12" width="20" height="28" rx="3" fill="#d8432f" transform="rotate(-14 15 26)"/><rect x="14" y="8" width="20" height="28" rx="3" fill="#ffd263"/><rect x="24" y="12" width="20" height="28" rx="3" fill="#7de0b0" transform="rotate(14 34 26)"/></g>',
  ],
  batt: [
    _t('Батарейка'),
    _t('Забитый шар даёт +26 энергии вместо +14, и каждый удар начинается с +1 к множителю.'),
    0,
    3,
    '#8a3a22',
    cr(4, 13, 36, 24, '#fff6e0') +
      cr(40, 20, 5, 10, '#fff6e0') +
      cr(8, 17, 8, 16, '#3a9a68') +
      cr(18, 17, 8, 16, '#3a9a68') +
      cr(28, 17, 8, 16, '#7de0b0'),
  ],
  wind: [
    _t('Второе дыхание'),
    _t('Энергия кончилась — получаешь ещё 20, а множитель растёт в 1,5 раза. Раз за удар.'),
    0,
    3,
    '#8a3a22',
    ca('M4 16H28Q36 16 36 10T28 4M4 26H38Q46 26 46 33T38 40M4 36H22Q28 36 28 41T22 46', '#bfe8ff'),
  ],
  start: [
    _t('Громкий старт'),
    _t('Первый удар за столом: энергии вдвое больше и +6 к множителю.'),
    0,
    2,
    '#8a3a22',
    cf('M28 1L8 27H21L15 47L40 18H26Z', '#ffd263'),
  ],
  aim: [
    _t('Длинный прицел'),
    _t('Линия прицела показывает лишний отскок и дальше ведёт шар.'),
    0,
    1,
    '#8a3a22',
    '<circle cx="24" cy="24" r="16" fill="none" stroke="#fff6e0" stroke-width="4"/>' +
      ca('M24 2V14M24 34V46M2 24H14M34 24H46', '#ffd263') +
      '<circle cx="24" cy="24" r="3" fill="#e2452f"/>',
  ],
  mag: [
    _t('Магнитные лузы'),
    _t('Лузы притягивают катящиеся рядом шары, но не биток.'),
    1,
    3,
    '#8a3a22',
    ca('M10 40V22A14 14 0 0 1 38 22V40', '#e2452f', 10) + cr(5, 36, 10, 8, '#fff6e0') + cr(33, 36, 10, 8, '#fff6e0'),
  ],
  dare: [
    _t('Азарт'),
    _t('Каждый рискованный удар подряд прибавляет ещё +2 к множителю.'),
    1,
    2,
    '#5a2f86',
    cf('M24 2Q42 20 38 33Q35 46 24 46T10 33Q8 24 17 16Q18 24 23 24Q28 16 24 2Z', '#ff6a3c') +
      cf('M25 24Q34 34 29 41Q24 46 19 41Q15 35 25 24Z', '#ffd263'),
  ],
  safe: [
    _t('Страховка'),
    _t('Промахи не сжигают банк. Первый биток в лузе за столом — тоже.'),
    1,
    1,
    '#5a2f86',
    cf('M24 3L42 9V24Q42 38 24 46Q6 38 6 24V9Z', '#4b8fc4') + cb(24, 23, 10, '#fbf1dc'),
  ],
  last: [
    _t('Последний шанс'),
    _t('Последний удар за столом приносит впятеро больше.'),
    1,
    1,
    '#5a2f86',
    cr(9, 3, 30, 5, '#e2ab4a') +
      cr(9, 40, 30, 5, '#e2ab4a') +
      cf('M12 8H36L26 24L36 40H12L22 24Z', '#fff6e0') +
      cf('M16 14H32L24 23ZM15 40L24 30L33 40Z', '#ff9a3c'),
  ],
  allin: [
    _t('Всё или ничего'),
    _t('Забитый шар умножает на 2 больше: ×4 вместо ×2. Но ударов на 1 меньше.'),
    2,
    1,
    '#5a2f86',
    '<circle cx="16" cy="32" r="13" fill="#d8432f"/><circle cx="16" cy="32" r="6" fill="#fff6e0"/><circle cx="32" cy="18" r="13" fill="#1d1719"/><circle cx="32" cy="18" r="6" fill="#ffd263"/>',
  ],
  echo: [
    _t('Эхо'),
    _t('Каждый второй шар за удар умножает счёт дважды.'),
    2,
    1,
    '#5a2f86',
    cb(12, 24, 8, '#ffd263') + ca('M24 14A14 14 0 0 1 24 34M32 8A22 22 0 0 1 32 40M40 3A30 30 0 0 1 40 45', '#d9b8ff'),
  ],
  jack: [
    _t('Джекпот'),
    _t('Забил 3 шара за один удар — счёт удара ×4.'),
    2,
    1,
    '#5a2f86',
    cf('M4 12L14 24L24 6L34 24L44 12L40 40H8Z', '#ffd263') +
      cr(8, 36, 32, 6, '#a86a14') +
      '<circle cx="24" cy="29" r="4" fill="#e2452f"/><circle cx="14" cy="30" r="3" fill="#4b8fc4"/><circle cx="34" cy="30" r="3" fill="#4b8fc4"/>',
  ],
};
// суперкарты: получаются, когда собраны обе карты из FUSE
Object.assign(CARDS, {
  madrail: [
    _t('Бешеный борт'),
    _t('Каждый отскок даёт +2 к множителю, шары почти не теряют скорость о борта.'),
    3,
    1,
    'linear-gradient(135deg,#1d7a4c,#c9a227)',
    cr(2, 2, 8, 44, '#7de0b0') +
      cr(38, 2, 8, 44, '#7de0b0') +
      ca('M12 8L36 15L12 23L36 31L12 39', '#fff0a0') +
      cb(17, 40, 7, '#d8432f'),
  ],
  carpet: [
    _t('Ковровая бомбардировка'),
    _t('Взрыв поджигает соседние шары, и они тоже взрываются. +2 бомбы на стол.'),
    3,
    1,
    'linear-gradient(135deg,#8c1f1f,#ff8a2c)',
    cf(
      'M24 1L28 11L38 5L36 16L47 17L38 24L46 33L35 33L36 45L26 38L18 47L15 36L3 39L9 28L1 20L12 18L9 6L20 12Z',
      '#ffd263',
    ) +
      cBomb(15, 28, 8) +
      cBomb(31, 22, 8) +
      cBomb(26, 37, 6),
  ],
  hole: [
    _t('Чёрная дыра'),
    _t('Одна луза затягивает всё, что катится рядом. Она там, куда указывает заказ.'),
    3,
    1,
    'linear-gradient(135deg,#2a1260,#1b6f8f)',
    '<circle cx="24" cy="24" r="10" fill="#07030a"/>' +
      ca('M24 6A18 18 0 0 1 42 24M42 24A18 18 0 0 1 30 41M24 42A18 18 0 0 1 6 24M6 24A18 18 0 0 1 16 8', '#b98cff', 5) +
      ca('M24 13A11 11 0 0 1 35 24M24 35A11 11 0 0 1 13 24', '#7de0d8', 3),
  ],
  engine: [
    _t('Вечный двигатель'),
    _t('Каждый шар в лузе даёт на 0,5 больше множителя, разгоняет остальные и держит энергию 4 секунды.'),
    3,
    1,
    'linear-gradient(135deg,#7a2a12,#e2ab4a)',
    ca('M24 24C14 8 3 14 3 24S14 40 24 24S45 14 45 24S34 40 24 24', '#fff0a0', 6) +
      cf('M26 13L18 26H24L21 37L31 22H25Z', '#ff6a3c'),
  ],
  client: [
    _t('Постоянный клиент'),
    _t('Сразу два заказа. Каждый выполненный даёт +3 к начальному множителю до конца стола, но не больше трёх раз.'),
    3,
    1,
    'linear-gradient(135deg,#14606e,#d9a531)',
    cr(6, 5, 17, 30, '#fff6e0') +
      cr(25, 13, 17, 30, '#fff6e0') +
      cb(14, 14, 5, '#d8432f') +
      cb(34, 22, 5, '#4b8fc4') +
      ca('M10 25L13 29L19 23M29 33L32 37L38 31', '#3a9a68', 3),
  ],
  king: [
    _t('Король рикошета'),
    _t('Забил шар от борта — ×10. Один раз за удар.'),
    3,
    1,
    'linear-gradient(135deg,#4a2280,#d9a531)',
    cf('M5 14L15 24L24 7L33 24L43 14L40 34H8Z', '#ffd263') +
      cr(4, 38, 40, 7, '#8a4a29') +
      ca('M12 31L24 37L36 27', '#fff6e0', 3) +
      cb(37, 25, 5, '#d8432f'),
  ],
});
// рисунки карт печатаются теми же красками: тёплое красным, холодное и дерево чёрным, светлое бумагой
{
  const lum = h => {
    const [a, b, c] = [1, 3, 5].map(i => parseInt(h.length < 5 ? h[(i + 1) / 2].repeat(2) : h.slice(i, i + 2), 16));
    return [a, b, c, (a * 0.3 + b * 0.59 + c * 0.11) / 255];
  };
  const kind = h => {
    const [a, b, c, l] = lum(h);
    return l < 0.2
      ? 'k'
      : Math.min(a, b, c) > 185 || (a > 235 && b > 200)
        ? 'w'
        : (a > 205 && b < 175) || (a > 190 && b < 110)
          ? 'r'
          : a > 200 && b > 155
            ? 'w'
            : 'k';
  };
  for (const k in CARDS)
    CARDS[k][5] =
      '<g stroke="#1b1512" stroke-width="1.7" stroke-linejoin="round">' +
      CARDS[k][5].replace(/(fill|stroke)="(#\w{3,6})"/g, (m, p, h) => {
        const q = kind(h);
        return p == 'fill'
          ? `fill="${q == 'k' ? INK : q == 'r' ? RED : '#fff8e6'}"`
          : `stroke="${q == 'r' || /^#ff[de]/.test(h) ? RED : INK}"`;
      }) +
      '</g>';
}
const FUSE = {
  madrail: ['rail', 'pong'],
  carpet: ['sap', 'twice'],
  hole: ['wide', 'mag'],
  engine: ['batt', 'wind'],
  client: ['tip', 'rush'],
  king: ['dup', 'ric'],
};
// что даёт каждый уровень парной карты
const LV = 3,
  LVT = {
    rail: n => _t`Отскок от борта даёт +${15 + 30 * n} очков вместо +15.`,
    pong: n => _t`Каждый ${[3, 2, 2][n - 1]}-й отскок за удар даёт +${n > 2 ? 2 : 1} к множителю.`,
    dup: n => _t`Трюк «Дуплет» даёт ×${3 + 3 * n} вместо ×3.`,
    ric: n => _t`Трюк «От борта» даёт ×${3 + 4 * n} вместо ×3.`,
    sap: n => _t`Взрыв бомбы даёт +${50 + 150 * n} очков вместо +50 и бьёт дальше.`,
    twice: n => _t`Каждая бомба взрывается ${[_t('дважды'), _t('трижды'), _t('четыре раза')][n - 1]} за удар.`,
    wide: n => [_t('Все лузы становятся шире.'), _t('Все лузы становятся ещё шире.'), _t('Лузы широченные.')][n - 1],
    mag: n =>
      _t`Лузы ${['', _t('сильнее '), _t('очень сильно ')][n - 1]}притягивают катящиеся рядом шары, но не биток.`,
    batt: n => _t`Забитый шар даёт +${14 + 12 * n} энергии вместо +14, старт удара +${n} к множителю.`,
    wind: n =>
      _t`${[_t('Один раз'), _t('Дважды'), _t('Трижды')][n - 1]} за удар: энергия кончилась — ещё 20 и множитель ×1,5.`,
    tip: n => _t`Заказ даёт ×${5 + 3 * n} вместо ×5.`,
    rush: n =>
      _t`${[_t('Первый заказ даёт'), _t('Первые 2 заказа дают'), _t('Первые 3 заказа дают по')][n - 1]} +3 к начальному множителю до конца стола.`,
    // карты без пары, но их можно взять несколько: пишем общий бонус
    deep: n => _t`Каждый шар в лузе даёт ещё +${200 * n} очков.`,
    clean: n => _t`Трюк «Чисто» даёт ×${2 + 2 * n} вместо ×2.`,
    team: n => _t`Трюк «Передача» даёт ×${3 + 6 * n} вместо ×3.`,
    show: n => _t`Каждый трюк и заказ дают ещё +${50 * n} очков.`,
    start: n => _t`Первый удар за столом: энергии ${n > 1 ? _t('втрое') : _t('вдвое')} больше и +${6 * n} к множителю.`,
    dare: n => _t`Каждый рискованный удар подряд прибавляет ещё +${2 * n} к множителю.`,
    crowd: n => _t`На стол добавляются ${5 * n} обычных шаров.`,
    box: n => (n > 1 ? _t`На стол добавлены ${n} бомбы и ${n} магнита.` : _t('На стол добавляются бомба и магнит.')),
    spirit: n => _t`+${2 * n} призрака на стол, пролёт даёт +${30 + 20 * n} очков вместо +30.`,
  };
const PAIR = {};
for (const k in FUSE) {
  const [a, b] = FUSE[k];
  PAIR[a] = [b, k];
  PAIR[b] = [a, k];
}
const RAR = [_t('Обычная'), _t('Редкая'), _t('Легендарная'), _t('Суперкарта')];
const has = k => S.cards[k] || S.fused[k] || 0,
  cardN = () => Object.keys({ ...S.cards, ...S.fused }).reduce((a, k) => a + (FUSE[k] ? 0 : has(k)), 0);
const cimg = k => `<svg viewBox="0 0 48 48" aria-hidden="true">${CARDS[k][5]}</svg>`;
const pips = (n, m) =>
  `<i class="pips">${Array.from({ length: m }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</i>`;
const perk = (k, tag = 'div', extra = '') => {
  const c = CARDS[k],
    n = has(k),
    up = tag == 'button',
    l = Math.min(c[3], up ? n + 1 : Math.max(1, n)),
    lab = FUSE[k]
      ? RAR[3]
      : PAIR[k]
        ? `${pips(up ? l : n, LV)}${up && !n ? _t('Новая карта') : _t`Уровень ${up ? `${n} → ${l}` : n || '—'}`}`
        : `${RAR[c[2]]}${n ? _t` · есть ${n} из ${c[3]}` : c[3] > 1 ? _t` · до ${c[3]} шт.` : ''}`;
  return `<${tag} class="perk r${c[2]}" ${extra}><span class="art" data-r="${c[2]}">${cimg(k)}</span><span class="tx"><strong>${c[0]}</strong><small>${lab}</small><span>${LVT[k] ? LVT[k](l) : c[1]}</span>${pairHint(k, up ? 1 : 0)}</span></${tag}>`;
};
const SUP = 3,
  supers = () => Object.keys(FUSE).filter(k => S.cards[k]).length,
  full = () => supers() >= SUP;
function pairHint(k, add = 0) {
  const q = x => _t`«${CARDS[x][0]}»`;
  if (FUSE[k]) return `<em>${_t`${q(FUSE[k][0])} + ${q(FUSE[k][1])}, обе 3-го уровня`}</em>`;
  if (!PAIR[k] || has(PAIR[k][1])) return '';
  const [o, z] = PAIR[k];
  if (full()) return has(o) ? `<em>${_t`Не сольётся: суперкарт уже ${SUP}`}</em>` : '';
  if (has(o) >= LV && has(k) + add >= LV) return `<em class="hot">${_t`Сольётся с ${q(o)} в ${q(z)}!`}</em>`;
  return has(o)
    ? `<em class="hot">${_t`Пара к ${q(o)} (${has(o)} ур.). Нужны обе 3-го`}</em>`
    : `<em>${_t`Прокачай до 3 вместе с ${q(o)} — получишь ${q(z)}`}</em>`;
}
function deal(rare) {
  S.upg = 0;
  const N = S.kit == 'trade' ? 2 : 3,
    w = [60, 30, 10]; // начатые пары выпадают чаще: иначе прокачать обе половины за вечер почти невозможно
  const out = [],
    want = full() ? [] : Object.keys(PAIR).filter(k => !S.fused[k] && has(k) < LV && (has(k) || has(PAIR[k][0])));
  if (rare) want.splice(0, 99, ...want.filter(k => CARDS[k][2]));
  if (want.length && grand() < 0.8) out.push(gpick(want));
  const pool = Object.keys(CARDS).filter(k => !FUSE[k] && !S.fused[k] && !out.includes(k) && has(k) < CARDS[k][3]);
  if (rare) {
    const g = pool.filter(k => CARDS[k][2]);
    if (g.length + out.length >= N) pool.splice(0, 99, ...g);
  }
  while (out.length < N && pool.length) {
    let x = grand() * pool.reduce((s, k) => s + w[CARDS[k][2]] / [13, 12, 3][CARDS[k][2]], 0),
      i = 0;
    for (; i < pool.length - 1; i++) {
      x -= w[CARDS[pool[i]][2]] / [13, 12, 3][CARDS[pool[i]][2]];
      if (x < 0) break;
    }
    out.push(pool.splice(i, 1)[0]);
  }
  S.pick = out;
}
function gain(k) {
  if (FUSE[k])
    for (const c of FUSE[k]) {
      S.fused[c] = S.cards[c];
      delete S.cards[c];
    }
  S.cards[k] = has(k) + 1;
  if (FUSE[k]) {
    inc('f:' + k);
    stat('fuses', Object.keys(FUSE).filter(q => P.st['f:' + q]).length);
  }
  const add = (...a) => S.deck.push(...a);
  if (k == 'crowd') add('plain', 'plain', 'plain', 'plain', 'plain');
  if (k == 'carpet') add('bomb', 'bomb');
  if (k == 'box') add('bomb', 'magnet');
  if (k == 'spirit') add('ghost', 'ghost');
  stat('cards', cardN());
}
function cards() {
  keepRun();
  show(
    `<div class="row"><h2>${_t`Выбери карту`}</h2>${_t`<b>${cardN() + 1}-я</b>`}</div>${S.msg ? `<p>${S.msg}</p>` : ''}<div class="perks deal">${S.pick.map(k => perk(k, 'button', `data-c="${k}"`)).join('')}</div><p class="sm">${_t`Карта действует до конца вечера.`}</p><button class="alt" id="nc">${_t`Взять 4 жетона вместо карты`}</button>`,
  );
  for (const b of $('card').querySelectorAll('[data-c]'))
    b.onclick = () => {
      wake();
      play('card', { g: 0.7 });
      takeCard(b.dataset.c);
    };
  $('nc').onclick = () => takeCard('');
}
// взял карту из предложенных или, если k пустое, четыре жетона вместо неё
function takeCard(k) {
  if (S.phase != 'card' || !S.pick || (k && !S.pick.includes(k))) return;
  rec(k ? 'c' + S.pick.indexOf(k) : 'n');
  const next = () => {
    S.phase = 'shop';
    S.pick = null;
    goals();
    roll();
    hub();
  };
  if (!k) S.money += 4;
  const z = k && take1(k);
  z ? fusion(z, next) : next();
}
function fusion(k, next) {
  S.phase = 'shop';
  S.pick = null;
  if (next) roll();
  keepRun();
  const [a, b] = FUSE[k],
    art = (q, c) => `<span class="art ${c}" data-r="${CARDS[q][2]}">${cimg(q)}</span>`;
  show(
    `<h2 class="ctr">${_t`Слияние!`}</h2><p class="ctr sm">${full() ? _t`Это последняя суперкарта за вечер: ${SUP} из ${SUP}` : _t`Суперкарта ${supers()} из ${SUP} за вечер`}</p><div class="fuse">${RAYS}${art(a, 'fa')}${art(b, 'fb')}<i class="fl"></i>${art(k, 'fz')}</div><div class="ctr fd"><strong>${CARDS[k][0]}</strong><p>${CARDS[k][1]}</p>${P.st['f:' + k] == 1 ? `<p class="new">${P.st.fuses >= 6 ? _t('Стена славы собрана! Теперь Дон Крысон играет всерьёз.') : _t`Новый портрет на стене славы: ${P.st.fuses} из 6`}</p>` : ''}</div><button id="fk">${_t`Беру!`}</button>`,
  );
  play('trick', { g: 0.6, i: 4 });
  play('boom', { g: 0.7, d: calm ? 0 : 0.62 });
  play('total', { g: 0.6, i: 2, d: calm ? 0.1 : 0.8 });
  $('fk').onclick = () => {
    goals();
    hub();
  };
}
// взял карту: если это вторая половина пары, пара сразу сливается
function take1(k) {
  gain(k);
  const p = PAIR[k],
    z = FUSE[k] ? k : !full() && p && !has(p[1]) && has(k) >= LV && has(p[0]) >= LV ? p[1] : null;
  if (z && z != k) gain(z);
  return z;
}
// прокачка за жетоны: один уровень за визит к чёрному ходу
const upCost = k => 3 + 2 * has(k),
  upList = () => Object.keys(S.cards).filter(k => !FUSE[k] && has(k) < CARDS[k][3]);
function upgrade(k) {
  if (S.phase != 'shop' || S.upg || !upList().includes(k) || S.money < upCost(k)) return false;
  rec('u' + Object.keys(CARDS).indexOf(k));
  S.money -= upCost(k);
  S.upg = 1;
  return take1(k) || true;
}
// значок купленного: наведи мышь или тапни, и всплывёт карточка с бонусом (tipOf)
const chipA = (k, nm) => `data-tip="${k}" role="button" tabindex="0" aria-label="${nm}"`;
const mine = () => {
  const kt = S.kit != 'wood',
    k = Object.keys(S.cards),
    m = Object.keys(MOD).filter(q => S.mods[q]),
    row = (t, h) => `<div><p class="sm">${t}</p><div class="minis">${h}</div></div>`,
    n = q => (q > 1 ? `<b>${q}</b>` : '');
  return (
    (kt
      ? `<div class="minis"><span class="art" ${chipA('kit:' + S.kit, _t`Кий «${KITS[S.kit].n}»`)}>${vs(KITS[S.kit].i)}</span><span class="kn">${_t`Кий «${KITS[S.kit].n}»`}</span></div>`
      : '') +
    (k.length
      ? row(
          _t('Твои карты'),
          k
            .map(
              q => `<span class="art" data-r="${CARDS[q][2]}" ${chipA(q, CARDS[q][0])}>${cimg(q)}${n(has(q))}</span>`,
            )
            .join(''),
        )
      : '') +
    (m.length
      ? row(
          _t('Улучшения стола'),
          m.map(q => `<span class="art" ${chipA(q, MOD[q][0])}>${can(q)}${n(S.mods[q])}</span>`).join(''),
        )
      : '')
  );
};
const MT = {
  spring: n => (n > 1 ? _t`Бортов-батутов: ${n}. Бьют сильнее и дают +1 к множителю за отскок.` : MOD.spring[1]),
  cannon: n =>
    n > 1
      ? _t`Луз-пушек: ${n}. Стреляют шаром обратно, до двух раз за удар. Даже битком!`
      : _t('Одна луза стреляет шаром обратно, до двух раз за удар. Даже битком!'),
  energy: n => _t`+${10 * n} энергии на старте каждого удара.`,
  cue: n => _t`+${n} к начальному множителю каждого удара.`,
};
const tipOf = k =>
  k.startsWith('kit:')
    ? `<div class="perk"><span class="art">${vs(KITS[k.slice(4)].i)}</span><span class="tx"><strong>${KITS[k.slice(4)].n}</strong><small>${_t`кий на вечер`}</small>${kitT(k.slice(4))}</span></div>`
    : CARDS[k]
      ? perk(k)
      : `<div class="perk"><span class="art">${can(k)}</span><span class="tx"><strong>${item(k)[0]}</strong><small>${MOD[k] ? _t`есть ${S.mods[k]} из ${MOD[k][3]}` : _t`в колоде: ${S.deck.filter(q => q == k).length}`}</small><span>${MT[k] ? MT[k](S.mods[k]) : item(k)[1]}</span></span></div>`;
let tipEl = null,
  tipY = 0;
function tipOff() {
  if (!tipEl) return;
  tipEl.classList.remove('sel');
  tipEl = null;
  $('tip').hidden = true;
}
function tipOn(e) {
  if (e == tipEl) return;
  tipOff();
  tipEl = e;
  e.classList.add('sel');
  const t = $('tip');
  t.innerHTML = tipOf(e.dataset.tip);
  t.hidden = false;
  for (const c of t.querySelectorAll('canvas')) icon(c, c.dataset.k);
  const a = e.getBoundingClientRect(),
    w = t.offsetWidth,
    h = t.offsetHeight,
    x = Math.max(8, Math.min(innerWidth - w - 8, a.left + a.width / 2 - w / 2)),
    up = a.top - h - 10 >= 8;
  tipY = a.top;
  t.style.left = x + 'px';
  t.style.top = (up ? a.top - h - 10 : Math.min(innerHeight - h - 8, a.bottom + 10)) + 'px';
}
