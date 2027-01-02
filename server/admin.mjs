// Хозяйство. DATA_DIR тот же, что у сервера
//   node server/admin.mjs stats            сколько игроков и вечеров
//   node server/admin.mjs hide <имя>       убрать из рейтинга
//   node server/admin.mjs show <имя>       вернуть
//   node server/admin.mjs rename <имя> <новое>
//   node server/admin.mjs odd              рекорды, которые не сошлись
//   node server/admin.mjs backup <папка>   копия базы, хранит последние 14
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { open } from './db.mjs';
import { nick, skeleton } from './nick.mjs';

const data = process.env.DATA_DIR || fileURLToPath(new URL('../data/', import.meta.url));
const { raw } = open(join(data, 'firepool.db'));
const [cmd, a, b] = process.argv.slice(2);
const one = s => raw.prepare(s).get();
const need = n => {
  const p = raw.prepare('SELECT * FROM players WHERE key=?').get(skeleton(n || ''));
  if (!p) throw Error(`Игрока «${n}» нет`);
  return p;
};
const DO = {
  stats() {
    const day = Date.now() - 864e5;
    console.log(
      'игроков',
      one('SELECT COUNT(*) n FROM players').n,
      '· новых за сутки',
      one(`SELECT COUNT(*) n FROM players WHERE born>${day}`).n,
    );
    console.log(
      'вечеров с рекордом',
      one('SELECT COUNT(*) n FROM runs').n,
      '· за сутки',
      one(`SELECT COUNT(*) n FROM runs WHERE at>${day}`).n,
    );
    console.log('не сошлись', one('SELECT COUNT(*) n FROM odd').n);
  },
  hide: () => (raw.prepare('UPDATE players SET hidden=2 WHERE id=?').run(need(a).id), console.log('скрыт')),
  show: () => (raw.prepare('UPDATE players SET hidden=0 WHERE id=?').run(need(a).id), console.log('снова в рейтинге')),
  rename() {
    const n = nick(b);
    if (n.err) throw Error('Имя не подходит: ' + n.err);
    raw.prepare('UPDATE players SET nick=?, key=? WHERE id=?').run(n.n, n.key, need(a).id);
    console.log('готово');
  },
  odd() {
    for (const x of raw
      .prepare('SELECT o.*, p.nick FROM odd o LEFT JOIN players p ON p.id=o.player ORDER BY o.id DESC LIMIT 20')
      .all())
      console.log(new Date(x.at).toISOString(), x.nick, x.os, x.why);
  },
  backup() {
    if (!a) throw Error('Укажи папку для копий');
    mkdirSync(a, { recursive: true });
    const file = join(a, `firepool-${new Date().toISOString().slice(0, 23).replace(/[:.]/g, '-')}.db`);
    raw.prepare('VACUUM INTO ?').run(file);
    for (const f of readdirSync(a)
      .filter(f => /^firepool-.*\.db$/.test(f))
      .sort()
      .slice(0, -14))
      rmSync(join(a, f));
    console.log(file);
  },
};
try {
  if (!Object.hasOwn(DO, cmd || '')) throw Error('Команды: ' + Object.keys(DO).join(', '));
  DO[cmd]();
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
