// Сервер игры: отдаёт файлы и ведёт рейтинг. Посторонних библиотек нет
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { open } from './db.mjs';
import { judge } from './judge.mjs';
import { nick } from './nick.mjs';

const DAY = 864e5;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
};
const DIRS = ['js', 'img', 'fonts', 'sounds', 'icons'],
  TOP = ['tg.js', 'lang.js', 'report.js', 'telegram-web-app.js', 'manifest.webmanifest'];
const bad = (code, status = 400) => Object.assign(Error(code), { code, status, mine: true });

// Код игрока: 16 знаков без похожих друг на друга букв. Сервер хранит только отпечаток
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'.slice(0, 31);
const newKey = () => {
  let s = '';
  while (s.length < 16) for (const b of randomBytes(24)) if (b < 248 && s.length < 16) s += ABC[b % 31];
  return s;
};
const cleanKey = k =>
  String(k ?? '')
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '');
const hashKey = k => createHash('sha256').update(k).digest('hex');

export function makeApp({ root, data, botToken = '', now = Date.now, limits = {}, log = console.error }) {
  mkdirSync(data, { recursive: true });
  const base = open(join(data, 'firepool.db')),
    { q } = base;
  const secretFile = join(data, 'secret');
  if (!existsSync(secretFile)) writeFileSync(secretFile, randomBytes(32).toString('hex'), { mode: 0o600 });
  const secret = Buffer.from(readFileSync(secretFile, 'utf8').trim(), 'hex');
  const mac = (...a) => createHmac('sha256', secret).update(a.join('|')).digest();

  // ---------- файлы игры. Каждая выпущенная версия остаётся в запасе: вечер, начатый до обновления, надо проверять по старым правилам
  const html = readFileSync(join(root, 'index.html'), 'utf8').replace('window.API=""', 'window.API="/api"');
  const ver = /window\.VER="(\w+)"/.exec(html)[1];
  const old = join(data, 'versions');
  const keepVersion = () => {
    const to = join(old, ver);
    if (existsSync(to)) return;
    const tmp = join(old, `.${ver}.${process.pid}`);
    mkdirSync(tmp, { recursive: true });
    for (const f of ['tg.js', 'lang.js', 'js']) cpSync(join(root, f), join(tmp, f), { recursive: true });
    renameSync(tmp, to);
    const all = readdirSync(old)
      .filter(v => /^\w+$/.test(v))
      .sort((a, b) => statSync(join(old, b)).mtimeMs - statSync(join(old, a)).mtimeMs);
    for (const v of all.slice(12)) if (v != ver) rmSync(join(old, v), { recursive: true });
  };
  keepVersion();

  const files = new Map();
  for (const d of ['', ...DIRS])
    for (const f of d ? readdirSync(join(root, d)) : TOP) {
      const p = join(root, d, f);
      if (existsSync(p) && statSync(p).isFile() && TYPES[extname(f)])
        files.set('/' + (d ? d + '/' : '') + f, readFileSync(p));
    }
  const page = Buffer.from(html);
  const sendFile = (req, res, path) => {
    const p = normalize(path),
      isPage = p == '/' || p == '/index.html',
      body = isPage ? page : files.get(p);
    if (!body) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('404');
    }
    res.writeHead(200, {
      'content-type': isPage ? TYPES['.html'] : TYPES[extname(p)],
      'content-length': body.length,
      // у файлов с номером версии адрес меняется вместе с содержимым
      'cache-control': /[?&]v=/.test(req.url)
        ? 'public, max-age=31536000, immutable'
        : isPage
          ? 'no-cache'
          : 'public, max-age=3600',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
    });
    res.end(req.method == 'HEAD' ? undefined : body);
  };

  // ---------- защита от засыпания запросами. Числа с запасом: за одним адресом мобильной сети сидят сотни людей. Адреса живут только в памяти и не записываются
  const RATE = {
    ticket: [400, 36e5],
    join: [60, 36e5],
    login: [60, 36e5],
    name: [30, 36e5],
    run: [400, 36e5],
    any: [3000, 6e5],
    ...limits,
  };
  let hits = new Map();
  const limit = (kind, ip) => {
    const [max, span] = RATE[kind],
      k = kind + ' ' + ip,
      t = now();
    let h = hits.get(k);
    if (!h || h.end < t) hits.set(k, (h = { n: 0, end: t + span }));
    if (++h.n > max) throw bad('many', 429);
  };

  // ---------- билеты: номер случайности на один вечер. Подписаны, поэтому в базе не лежат, пока их не сыграют
  const sign = head => mac('ticket', head).subarray(0, 12).toString('base64url');
  const seedOf = head => mac('seed', head).readInt32LE(0);
  const ticket = () => {
    const b = Buffer.alloc(13);
    randomBytes(9).copy(b);
    b.writeUInt32BE(Math.floor(now() / 1000), 9);
    const head = b.toString('base64url');
    return { t: `${head}.${sign(head)}`, s: seedOf(head) };
  };
  const readTicket = t => {
    const [head, sig] = String(t).split('.');
    if (!head || !sig || head.length > 24) throw bad('ticket');
    const a = Buffer.from(sig),
      b = Buffer.from(sign(head));
    if (a.length != b.length || !timingSafeEqual(a, b)) throw bad('ticket');
    if (now() - Buffer.from(head, 'base64url').readUInt32BE(9) * 1000 > 60 * DAY) throw bad('old');
    return seedOf(head);
  };

  // ---------- Telegram: подпись проверяется ключом бота, вместо номера хранится его отпечаток
  const tgOf = d => {
    if (!botToken || !d) return null;
    const p = new URLSearchParams(String(d)),
      hash = p.get('hash') || '';
    p.delete('hash');
    const text = [...p]
        .map(([k, v]) => `${k}=${v}`)
        .sort()
        .join('\n'),
      want = createHmac('sha256', createHmac('sha256', 'WebAppData').update(botToken).digest())
        .update(text)
        .digest('hex');
    if (hash.length != want.length || !timingSafeEqual(Buffer.from(hash), Buffer.from(want))) return null;
    if (now() - +p.get('auth_date') * 1000 > 2 * DAY) return null;
    try {
      const id = JSON.parse(p.get('user')).id;
      return Number.isSafeInteger(id) ? mac('tg', id).toString('hex') : null;
    } catch (e) {
      return null;
    }
  };

  const check = judge();
  const addKey = id => {
    const k = newKey();
    q.addKey.run(hashKey(k), id, now());
    return k;
  };
  const card = (p, k) => ({ n: p.nick, r: p.r, s: p.s, ...(k ? { k } : {}) });
  const clash = f => {
    try {
      return f();
    } catch (e) {
      if (/UNIQUE constraint failed: players\.key/.test(e.message)) throw bad('taken', 409);
      throw e;
    }
  };
  const named = raw => {
    const n = nick(raw);
    if (n.err) throw bad(n.err);
    return n;
  };
  const sane = b => {
    const h = b.h;
    if (!Array.isArray(h) || h.length != 5) throw bad('shape');
    const [v, kit, tut, bits, lay] = h;
    if (
      !/^\w{0,16}$/.test(v) ||
      !/^[a-z]{1,8}$/.test(kit) ||
      ![0, 1].includes(tut) ||
      !Number.isInteger(bits) ||
      bits < 0 ||
      bits > 63 ||
      !/^[a-z]{0,8}$/.test(lay)
    )
      throw bad('shape');
    if (typeof b.a != 'string' || b.a.length > 40000 || !/^[a-z0-9, -]+$/.test(b.a)) throw bad('shape');
    const a = b.a.split(' ');
    if (a.length > 4000) throw bad('shape');
    if (!Number.isInteger(b.r) || b.r < 1 || b.r > 1000 || !Number.isFinite(b.s) || b.s < 0) throw bad('shape');
    return { h, a };
  };
  const me = p => ({
    n: p.nick,
    r: p.r,
    s: p.s,
    h: p.hidden ? 1 : 0,
    p: q.place.get({ r: p.r, s: p.s, at: p.at }).n + 1,
  });

  // u — игрок, приславший запрос, или null
  const API = {
    ticket: ({ ip }) => (limit('ticket', ip), ticket()),
    top: ({ u }) => ({
      top: q.top.all(50).map((x, i) => ({ p: i + 1, n: x.nick, r: x.r, s: x.s })),
      me: u ? me(u) : null,
    }),
    join({ b, ip }) {
      limit('join', ip);
      const { n, key } = named(b.n),
        tg = tgOf(b.d);
      return base.tx(() => {
        // этот Telegram уже играл: возвращаем прежнее имя, а не заводим второе
        const was = tg && q.byTg.get(tg);
        if (was) return card(was, addKey(was.id));
        const id = Number(clash(() => q.add.run(n, key, tg, now())).lastInsertRowid);
        return card(q.byId.get(id), addKey(id));
      });
    },
    tg({ b, ip }) {
      limit('login', ip);
      const tg = tgOf(b.d),
        p = tg && q.byTg.get(tg);
      return p ? card(p, addKey(p.id)) : {};
    },
    login({ b, ip }) {
      limit('login', ip);
      const k = cleanKey(b.c),
        p = k.length == 16 && q.byHash.get(hashKey(k));
      if (!p) throw bad('code', 404);
      return card(p, k);
    },
    name({ b, u, ip }) {
      if (!u) throw bad('auth', 401);
      limit('name', ip);
      const { n, key } = named(b.n);
      clash(() => q.rename.run(n, key, u.id));
      return { n };
    },
    hide({ b, u }) {
      if (!u) throw bad('auth', 401);
      q.hide.run(b.h ? 1 : 0, u.id);
      return { h: q.byId.get(u.id).hidden ? 1 : 0 };
    },
    drop({ u }) {
      if (!u) throw bad('auth', 401);
      q.drop.run(u.id);
      return {};
    },
    async run({ b, u, ip, os }) {
      if (!u) throw bad('auth', 401);
      limit('run', ip);
      const seed = readTicket(b.t),
        { h, a } = sane(b),
        was = q.run.get(b.t);
      if (was && was.player != u.id) throw bad('used', 409);
      if (was && was.r >= b.r && was.s >= b.s) return card(q.byId.get(u.id));
      // сначала правила той версии, с которой вечер начался, потом нынешние
      const dirs = [
        ...new Set([existsSync(join(old, h[0] || '-', 'tg.js')) ? join(old, h[0]) : '', join(old, ver)]),
      ].filter(Boolean);
      let x;
      for (const dir of dirs) {
        const job = check.check(dir, { seed, h, a });
        if (!job) throw bad('busy', 503);
        x = await job;
        if (x.err == 'slow') break;
        if (!x.err && x.r === b.r && x.s === b.s) break;
      }
      if (x.err || x.r !== b.r || x.s !== b.s) {
        if (q.oddN.get(u.id).n < 20)
          q.odd.run(
            u.id,
            JSON.stringify({ ver, want: [b.r, b.s], got: x }),
            os,
            JSON.stringify({ seed, h, a: b.a }),
            now(),
          );
        throw bad('bad', 422);
      }
      return base.tx(() => {
        // пока вечер проверялся, игрок мог удалить имя
        if (!q.byId.get(u.id)) throw bad('auth', 401);
        const r2 = q.run.get(b.t);
        if (r2 && r2.player != u.id) throw bad('used', 409);
        q.putRun.run(b.t, u.id, x.r, x.s, x.m, x.kit, x.vic, x.cards, JSON.stringify({ h, a: b.a }), now());
        q.best.run({ r: x.r, s: x.s, m: x.m, at: now(), id: u.id });
        return card(q.byId.get(u.id));
      });
    },
  };

  const body = req =>
    new Promise((ok, no) => {
      let n = 0;
      const all = [];
      req.on('data', c => {
        if ((n += c.length) > 65536) {
          no(bad('big', 413));
          req.destroy();
        } else all.push(c);
      });
      req.on('end', () => {
        try {
          const v = JSON.parse(Buffer.concat(all).toString() || '{}');
          if (!v || typeof v != 'object' || Array.isArray(v)) throw 0;
          ok(v);
        } catch (e) {
          no(bad('json'));
        }
      });
      req.on('error', no);
    });
  const osOf = ua =>
    (/iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : 'компьютер') +
    (/Firefox/.test(ua) ? ' Firefox' : /Chrome|CriOS/.test(ua) ? ' Chrome' : ' Safari');

  const server = createServer(async (req, res) => {
    const json = (status, v) => {
      if (res.destroyed) return;
      res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
      });
      res.end(JSON.stringify(v));
    };
    try {
      let path;
      try {
        path = decodeURIComponent(req.url.split('?')[0]);
      } catch (e) {
        throw bad('url');
      }
      if (!path.startsWith('/api/')) {
        if (req.method != 'GET' && req.method != 'HEAD') throw bad('method', 405);
        return sendFile(req, res, path);
      }
      const name = path.slice(5);
      if (!Object.hasOwn(API, name)) throw bad('path', 404);
      // только POST с JSON: чужая страница такой запрос от имени игрока послать не сможет
      if (req.method != 'POST') throw bad('method', 405);
      if (!/^application\/json/.test(req.headers['content-type'] || '')) throw bad('type', 415);
      // адрес игрока дописывает последним Caddy, стоящий перед сервером; чужим словам до него не верим
      const ip = (req.headers['x-forwarded-for'] || '').split(',').pop().trim() || req.socket.remoteAddress || '';
      limit('any', ip);
      const b = await body(req),
        k = /^Bearer (\S{1,64})$/.exec(req.headers.authorization || ''),
        u = k ? q.byHash.get(hashKey(cleanKey(k[1]))) : null;
      if (k && !u) throw bad('auth', 401);
      json(200, await API[name]({ b, u, ip, os: osOf(req.headers['user-agent'] || '') }));
    } catch (e) {
      if (!e.mine) log(new Date(now()).toISOString(), req.url.split('?')[0], e);
      json(e.mine ? e.status : 500, { err: e.mine ? e.code : 'server' });
    }
  });
  server.headersTimeout = 15000;
  server.requestTimeout = 30000;

  const tidy = () => {
    for (const [k, h] of hits) if (h.end < now()) hits.delete(k);
    q.tidyOdd.run(now() - 90 * DAY);
    q.tidyRuns.run(now() - 30 * DAY);
  };
  const timer = setInterval(tidy, 36e5);
  timer.unref();
  return {
    server,
    base,
    tidy,
    ver,
    close: () =>
      new Promise(done => {
        clearInterval(timer);
        check.stop();
        server.close(() => (base.raw.close(), done()));
        server.closeAllConnections();
      }),
  };
}
