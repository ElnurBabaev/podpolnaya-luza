// Сервер: имена, билеты, проверка рекордов, выдача файлов
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { makeApp } from '../server/app.mjs';
import { nick } from '../server/nick.mjs';
import { ROOT } from './harness.mjs';
import { evening } from './play.mjs';

const TOKEN = '123:test';
async function up(more = {}) {
  const data = more.data || mkdtempSync(join(tmpdir(), 'fire-')),
    app = makeApp({ root: ROOT, data, botToken: TOKEN, ...more });
  await new Promise(ok => app.server.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${app.server.address().port}`;
  const call = async (path, body = {}, key, head = {}) => {
    const a = await fetch(`${url}/api/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(key ? { authorization: 'Bearer ' + key } : {}), ...head },
      body: typeof body == 'string' ? body : JSON.stringify(body),
    });
    return { status: a.status, ...(await a.json()) };
  };
  return { ...app, data, url, call };
}
const signed = (id, when = Date.now()) => {
  const p = {
    auth_date: String(Math.floor(when / 1000)),
    query_id: 'q',
    user: JSON.stringify({ id, first_name: 'Ира' }),
  };
  const text = Object.keys(p)
    .sort()
    .map(k => `${k}=${p[k]}`)
    .join('\n');
  const hash = createHmac('sha256', createHmac('sha256', 'WebAppData').update(TOKEN).digest())
    .update(text)
    .digest('hex');
  return new URLSearchParams({ ...p, hash }).toString();
};
// настоящий вечер бота на случайности из билета
const played = async (t, seed = 31) => {
  for (; ; seed++) {
    const e = await evening({ seed, gs: t.s });
    if (e.r > 0) return { t: t.t, h: e.h, a: e.a.join(' '), r: e.r, s: e.s };
  }
};

test('имя: что можно, что нельзя, похожие считаются одним', () => {
  for (const n of ['Роза', 'Иван 2', 'D.J._Max-7', 'José', '李雷', 'Аманда', 'Хачик', 'Yoshitaka', 'Команда А'])
    assert.ok(nick(n).key, n);
  for (const [n, e] of [
    ['я', 'len'],
    ['а'.repeat(17), 'len'],
    ['<b>x</b>', 'chars'],
    ['a\u202Eb', 'chars'],
    ['...', 'chars'],
    ['Х у й', 'bad'],
    ['FuCk_you', 'bad'],
    ['sh1t', 'bad'],
    ['Админ', 'taken'],
    ['Дон  Крысон', 'taken'],
    [null, 'len'],
    [{}, 'chars'],
  ])
    assert.equal(nick(n).err, e, String(n));
  assert.equal(nick('Poза').key, nick('роза').key);
  assert.equal(nick('Ёж 1').key, nick('еж_l').key);
});

test('путь рекорда: билет, вечер, проверка, место в рейтинге', async () => {
  const g = await up();
  try {
    const t = await g.call('ticket');
    const a = await g.call('join', { n: '  Тётя   Мотя ' });
    assert.equal(a.n, 'Тётя Мотя');
    assert.match(a.k, /^[2-9A-Z]{16}$/);
    assert.equal((await g.call('join', { n: 'тетя мотя' })).err, 'taken');
    const run = await played(t);
    // чужая цифра, чужой билет, чужие удары
    assert.equal((await g.call('run', { ...run, r: run.r + 1 }, a.k)).err, 'bad');
    assert.equal((await g.call('run', { ...run, s: run.s * 10 }, a.k)).err, 'bad');
    assert.equal((await g.call('run', { ...run, t: run.t.slice(0, -2) + 'zz' }, a.k)).err, 'ticket');
    assert.equal((await g.call('run', { ...run, t: (await g.call('ticket')).t }, a.k)).err, 'bad');
    assert.equal((await g.call('run', { ...run, a: 'x'.repeat(50000) }, a.k)).err, 'shape');
    assert.equal((await g.call('run', run)).err, 'auth');
    assert.deepEqual((await g.call('top')).top, []);
    // настоящий
    const ok = await g.call('run', run, a.k);
    assert.deepEqual([ok.status, ok.r, ok.s], [200, run.r, run.s]);
    assert.equal((await g.call('run', run, a.k)).status, 200, 'повторная отправка ничего не портит');
    const b = await g.call('join', { n: 'Второй' });
    assert.equal((await g.call('run', run, b.k)).err, 'used', 'чужой вечер себе не записать');
    const top = await g.call('top', {}, b.k);
    assert.deepEqual(top.top, [{ p: 1, n: 'Тётя Мотя', r: run.r, s: run.s }]);
    assert.deepEqual([top.me.p, top.me.r], [2, 0]);
    // другое устройство по коду
    const c = await g.call('login', { c: a.k.toLowerCase().replace(/(.{4})/g, '$1-') });
    assert.deepEqual([c.n, c.r, c.k], ['Тётя Мотя', run.r, a.k]);
    assert.equal((await g.call('login', { c: 'AAAA-BBBB-CCCC-DDDD' })).err, 'code');
    // имя, невидимость, удаление
    assert.equal((await g.call('name', { n: 'Второй' }, a.k)).err, 'taken');
    assert.equal((await g.call('name', { n: 'Мотя' }, a.k)).n, 'Мотя');
    assert.equal((await g.call('hide', { h: 1 }, a.k)).h, 1);
    assert.deepEqual((await g.call('top')).top, []);
    await g.call('hide', { h: 0 }, a.k);
    const env = { ...process.env, DATA_DIR: g.data },
      admin = (...x) =>
        execFileSync(process.execPath, ['--no-warnings', join(ROOT, 'server/admin.mjs'), ...x], { env }).toString();
    admin('hide', 'мотя');
    assert.equal((await g.call('hide', { h: 0 }, a.k)).h, 1, 'скрытый хозяином сам себя не вернёт');
    assert.match(admin('stats'), /игроков 2/);
    const dir = join(g.data, 'copies');
    for (let i = 0; i < 2; i++) admin('backup', dir);
    assert.equal(readdirSync(dir).length, 2);
    await g.call('drop', {}, a.k);
    assert.equal((await g.call('top', {}, a.k)).err, 'auth');
    assert.equal(g.base.raw.prepare('SELECT COUNT(*) n FROM runs').get().n, 0, 'вечера удалены вместе с именем');
  } finally {
    await g.close();
    rmSync(g.data, { recursive: true });
  }
});

test('Telegram: своя подпись узнаётся, чужая и старая нет, номер в базе не лежит', async () => {
  const g = await up();
  try {
    assert.equal((await g.call('tg', { d: signed(5551234) })).k, undefined);
    const a = await g.call('join', { n: 'Ира', d: signed(5551234) });
    const b = await g.call('tg', { d: signed(5551234) });
    assert.equal(b.n, 'Ира');
    assert.notEqual(a.k, b.k);
    assert.equal((await g.call('join', { n: 'Ирина', d: signed(5551234) })).n, 'Ира');
    assert.equal((await g.call('tg', { d: signed(777) })).k, undefined);
    assert.equal((await g.call('tg', { d: signed(5551234).replace('5551234', '5551235') })).k, undefined);
    assert.equal((await g.call('tg', { d: signed(5551234, Date.now() - 3 * 864e5) })).k, undefined);
    assert.ok(!JSON.stringify(g.base.raw.prepare('SELECT * FROM players').all()).includes('5551234'));
  } finally {
    await g.close();
    rmSync(g.data, { recursive: true });
  }
});

test('наружу отдаются только файлы игры, а плохие запросы сервер не роняют', async () => {
  const g = await up({ limits: { join: [3, 36e5] } });
  try {
    const get = async p => (await fetch(g.url + p)).status;
    const html = await (await fetch(g.url + '/')).text();
    assert.match(html, /window\.API="\/api"/);
    for (const p of [
      '/js/core.js',
      '/tg.js',
      '/lang.js',
      '/img/l-owl.webp',
      '/sounds/print.mp3',
      '/manifest.webmanifest',
    ])
      assert.equal(await get(p), 200, p);
    for (const p of [
      '/server/app.mjs',
      '/data/firepool.db',
      '/data/secret',
      '/.git/config',
      '/js/%2e%2e/server/app.mjs',
      '/js/..%2f..%2fdata/secret',
      '/tests/harness.mjs',
      '/%E0%A4%A',
    ])
      assert.ok((await get(p)) >= 400, p);
    assert.equal((await g.call('top', '{')).err, 'json');
    assert.equal((await g.call('top', '[]')).err, 'json');
    assert.equal((await g.call('nope')).err, 'path');
    assert.equal((await g.call('__proto__')).err, 'path');
    assert.equal((await fetch(g.url + '/api/top')).status, 405);
    assert.equal((await g.call('top', {}, null, { 'content-type': 'text/plain' })).err, 'type');
    for (let i = 0; i < 3; i++)
      await g.call('join', { n: 'Игрок ' + i }, null, { 'x-forwarded-for': '1.1.1.1, 9.9.9.9' });
    assert.equal((await g.call('join', { n: 'Игрок 9' }, null, { 'x-forwarded-for': '2.2.2.2, 9.9.9.9' })).err, 'many');
    assert.equal((await g.call('top')).status, 200);
  } finally {
    await g.close();
    rmSync(g.data, { recursive: true });
  }
});
