// Имя игрока: что можно, что нельзя и какие имена считаются одинаковыми

// похожие буквы двух алфавитов и цифры вместо букв: «Роза», «Poзa» и «P0зa» — одно имя
const SAME = {
  а: 'a',
  в: 'b',
  е: 'e',
  ё: 'e',
  з: '3',
  и: 'u',
  й: 'u',
  к: 'k',
  м: 'm',
  н: 'h',
  о: 'o',
  р: 'p',
  с: 'c',
  т: 't',
  у: 'y',
  х: 'x',
  0: 'o',
  1: 'l',
  i: 'l',
  '|': 'l',
};
export const skeleton = n =>
  [
    ...n
      .toLowerCase()
      .normalize('NFKC')
      .replace(/[\s._-]+/g, ''),
  ]
    .map(c => SAME[c] ?? c)
    .join('');

// корни, с которыми имя не пройдёт. Список короткий: остальное хозяин игры скрывает вручную (server/admin.mjs)
const RU = [
  'хуй',
  'хуе',
  'хуё',
  'хуя',
  'хуи',
  'пизд',
  'ебат',
  'ебан',
  'ёбан',
  'ебал',
  'ебуч',
  'ебло',
  'уеб',
  'уёб',
  'заеб',
  'заёб',
  'выеб',
  'блят',
  'бляд',
  'мудак',
  'мудил',
  'пидор',
  'пидар',
  'педик',
  'гандон',
  'гондон',
  'залуп',
  'шлюх',
  'дроч',
  'хохол',
  'хохл',
  'нигер',
  'гитлер',
];
const EN = [
  'fuck',
  'shit',
  'cunt',
  'nigger',
  'nigga',
  'faggot',
  'whore',
  'slut',
  'bitch',
  'penis',
  'pussy',
  'hitler',
  'nazi',
  'pizd',
  'blyat',
  'pidor',
  'mudak',
];
// целые слова, в которых корень стоит случайно
const FINE = ['yoshit', 'ishit', 'хохолок'];
const OWN = [
  'admin',
  'administrator',
  'moderator',
  'support',
  'firepool',
  'админ',
  'администратор',
  'модератор',
  'поддержка',
  'хозяин',
  'дон крысон',
  'don ratone',
  'тётя роза',
  'aunt rosa',
].map(skeleton);

// { n } — чистое имя, { err } — почему не подходит
export function nick(raw) {
  const n = String(raw ?? '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim();
  const len = [...n].length;
  if (len < 2 || len > 16) return { err: 'len' };
  if (!/^[\p{L}\p{M}\p{N} ._-]+$/u.test(n) || !/[\p{L}\p{N}]/u.test(n) || /\p{M}{3}/u.test(n)) return { err: 'chars' };
  const key = skeleton(n);
  if (!key) return { err: 'chars' };
  let low = n.toLowerCase();
  for (const w of FINE) low = low.replaceAll(w, ' ');
  const flat = low.replace(/[\s._-]+/g, ''),
    bone = skeleton(low);
  if (
    RU.some(w => flat.includes(w)) ||
    EN.some(w => flat.includes(w)) ||
    [...RU, ...EN].some(w => w.length > 3 && bone.includes(skeleton(w)))
  )
    return { err: 'bad' };
  if (OWN.includes(key)) return { err: 'taken' };
  return { n, key };
}
