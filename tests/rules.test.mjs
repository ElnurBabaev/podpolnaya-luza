import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { stamped, version } from '../tools/stamp.mjs';
import { boot, settle } from './harness.mjs';

test('первый босс и товары выпадают поровну', async () => {
  const g = await boot();
  const spread = code =>
    Object.values(JSON.parse(g.run(`{const c={};for(let i=0;i<6000;i++){${code}}JSON.stringify(c)}`)));
  for (const [code, want] of [
    ['const k=newOrd()[0];c[k]=(c[k]||0)+1', 2000],
    ['S=fresh();roll();for(const k of S.offers)c[k]=(c[k]||0)+1', 2400],
  ])
    for (const n of spread(code)) assert.ok(Math.abs(n - want) < want * 0.12, `${n} вместо ${want}`);
});

test('числа в описаниях карт совпадают с правилами', async () => {
  const g = await boot();
  // трюк → карта, которая его усиливает
  for (const [t, k] of Object.entries({
    'Заказ': 'tip',
    'Чисто': 'clean',
    'Дуплет': 'dup',
    'От борта': 'ric',
    'Передача': 'team',
  }))
    for (let n = 1; n <= g.run(`CARDS.${k}[3]`); n++) {
      const x = g.run(`S=fresh();S.cards.${k}=${n};TK['${t}']()`);
      assert.match(g.run(`LVT.${k}(${n})`), new RegExp(`×${x} вместо`));
      if (n == 1) assert.match(g.run(`CARDS.${k}[1]`), new RegExp(`×${x} вместо`));
    }
  assert.match(g.run('HELP.pts[1]()'), /\+20% к множителю/);
});

test('уроки идут по комнатам и пропадают после победы', async () => {
  const g = await boot();
  const at = (round, foes) => g.run(`S.round=${round};P.st.foes=${foes};lesson()`);
  assert.match(at(0, 0), /Заказ/);
  assert.doesNotMatch(at(0, 0), /Энергия/);
  assert.match(at(1, 1), /Энергия/);
  assert.match(at(2, 2), /Трюки/);
  assert.equal(at(0, 1), '');
  assert.equal(at(4, 4), '');
});

test('в третьем круге объявлен тот босс, который придёт', async () => {
  const g = await boot();
  g.run('S=fresh();P.st.fuses=6');
  assert.equal(g.run('bossName(2)'), 'Дон Крысон');
  assert.notEqual(g.run('bossName(1)'), 'Дон Крысон');
});

test('случайные вечера: без зависаний, NaN и шаров за бортом', async () => {
  const g = await boot({ seed: 321 });
  for (let i = 0; i < 40; i++) {
    g.run(`S=fresh(pick(Object.keys(KITS)));S.round=Math.random()*24|0;S.hard=S.round%5<4&&Math.random()<.4?1:0;S.hb=1+(Math.random()*5|0);
      if(S.round==KR&&Math.random()<.5)S.kg=1;for(let j=0;j<12;j++){const p=Object.keys(CARDS).filter(k=>!FUSE[k]&&!S.fused[k]&&has(k)<CARDS[k][3]);take1(pick(p))}
      for(const m in MOD)S.mods[m]=Math.random()*(MOD[m][3]+1)|0;for(let j=0;j<6;j++)S.deck.push(pick(Object.keys(BALL)));S.shots=maxS();table();S.phase='aim'`);
    for (let q = 0; q < 6 && g.run('S.phase') == 'aim'; q++) {
      g.run('shoot(rnd(0,6.283),rnd(.2,1))');
      settle(g);
      assert.ok(g.run('[S.pot,S.score,mult,chips].every(Number.isFinite)'));
      assert.equal(g.run("balls.filter(b=>b.k=='cue').length"), 1);
      assert.ok(g.run('balls.every(b=>b.x>-1&&b.x<W+1&&b.y>-1&&b.y<H+1)'));
    }
  }
});

test('номер версии в index.html свежий (node tools/stamp.mjs)', () => assert.equal(stamped(), version()));
test('старого game.js рядом нет', () => assert.equal(existsSync(new URL('../game.js', import.meta.url)), false));
