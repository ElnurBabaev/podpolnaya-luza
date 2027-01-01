// База: один файл SQLite, библиотека встроена в Node
import { DatabaseSync } from 'node:sqlite';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS players(
  id INTEGER PRIMARY KEY,
  nick TEXT NOT NULL,
  key TEXT NOT NULL UNIQUE,          -- имя без различий в буквах: двух похожих не будет
  tg TEXT UNIQUE,                    -- зашифрованный след номера в Telegram или пусто
  born INTEGER NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0, -- 1 скрыл себя сам, 2 скрыт хозяином игры
  r INTEGER NOT NULL DEFAULT 0,      -- столов за вечер
  s REAL NOT NULL DEFAULT 0,         -- лучший удар
  m REAL NOT NULL DEFAULT 0,         -- лучший множитель
  at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS top ON players(hidden, r DESC, s DESC, at);
CREATE TABLE IF NOT EXISTS keys(hash TEXT PRIMARY KEY, player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE, born INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS keys_player ON keys(player);
CREATE TABLE IF NOT EXISTS runs(
  ticket TEXT PRIMARY KEY,           -- один билет — один вечер
  player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  r INTEGER NOT NULL, s REAL NOT NULL, m REAL NOT NULL,
  kit TEXT NOT NULL, vic INTEGER NOT NULL, cards TEXT NOT NULL,
  log TEXT NOT NULL, at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS runs_player ON runs(player);
-- рекорды, которые не сошлись: по ним видно и обман, и ошибку самой игры
CREATE TABLE IF NOT EXISTS odd(id INTEGER PRIMARY KEY, player INTEGER REFERENCES players(id) ON DELETE CASCADE, why TEXT, os TEXT, log TEXT, at INTEGER NOT NULL);
`;

export function open(file) {
  const d = new DatabaseSync(file);
  d.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000; PRAGMA synchronous=NORMAL;');
  d.exec(SCHEMA);
  const q = Object.fromEntries(
    Object.entries({
      byHash: 'SELECT p.* FROM keys k JOIN players p ON p.id=k.player WHERE k.hash=?',
      byTg: 'SELECT * FROM players WHERE tg=?',
      byId: 'SELECT * FROM players WHERE id=?',
      add: 'INSERT INTO players(nick,key,tg,born) VALUES(?,?,?,?)',
      addKey: 'INSERT INTO keys(hash,player,born) VALUES(?,?,?)',
      rename: 'UPDATE players SET nick=?, key=? WHERE id=?',
      hide: 'UPDATE players SET hidden=? WHERE id=? AND hidden<2',
      drop: 'DELETE FROM players WHERE id=?',
      top: 'SELECT nick,r,s FROM players WHERE hidden=0 AND r>0 ORDER BY r DESC, s DESC, at LIMIT ?',
      place:
        'SELECT COUNT(*) n FROM players WHERE hidden=0 AND (r>$r OR (r=$r AND s>$s) OR (r=$r AND s=$s AND at<$at))',
      run: 'SELECT * FROM runs WHERE ticket=?',
      putRun:
        'INSERT INTO runs(ticket,player,r,s,m,kit,vic,cards,log,at) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(ticket) DO UPDATE SET r=excluded.r,s=excluded.s,m=excluded.m,vic=excluded.vic,cards=excluded.cards,log=excluded.log,at=excluded.at',
      best: 'UPDATE players SET at=CASE WHEN $r>r OR ($r=r AND $s>s) THEN $at ELSE at END, r=MAX(r,$r), s=MAX(s,$s), m=MAX(m,$m) WHERE id=$id',
      odd: 'INSERT INTO odd(player,why,os,log,at) VALUES(?,?,?,?,?)',
      oddN: 'SELECT COUNT(*) n FROM odd WHERE player=?',
      tidyOdd: 'DELETE FROM odd WHERE at<?',
      // журналы старых вечеров не нужны, кроме тех, где поставлен рекорд
      tidyRuns:
        "UPDATE runs SET log='' WHERE at<? AND log<>'' AND NOT EXISTS(SELECT 1 FROM players p WHERE p.id=runs.player AND (p.r=runs.r OR p.s=runs.s))",
    }).map(([k, v]) => [k, d.prepare(v)]),
  );
  return {
    raw: d,
    q,
    tx(f) {
      d.exec('BEGIN IMMEDIATE');
      try {
        const r = f();
        d.exec('COMMIT');
        return r;
      } catch (e) {
        d.exec('ROLLBACK');
        throw e;
      }
    },
  };
}
