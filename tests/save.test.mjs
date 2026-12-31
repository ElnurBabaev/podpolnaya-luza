import assert from 'node:assert/strict';
import test from 'node:test';
import { boot, settle } from './harness.mjs';

const T =
  'JSON.stringify([S.shots,S.pot,S.score,S.heat,S.used,S.safe,S.swept,S.seen,S.rush,S.phase,S.tilt,S.eat,S.kb,S.hole,packTable()])';
const sit = (g, setup = '') => g.run(`P.st.shots=1;begin('wood');${setup};S.phase='aim';hud()`);
const resume = g => g.run('later()');

test('прерванный удар доигрывается точно так же', async () => {
  const setups = [
    '',
    "S.deck=['bomb','bomb','doll','doll','magnet','ghost','ghost','plain','plain'];S.mods.cannon=3;S.mods.spring=2;S.cards.carpet=1;table()",
    'S.round=4;S.ord=[1,2,3,4,5];S.shots=5;S.pot=700;S.cards={safe:1,coll:1,client:1};table()',
    'S.round=14;S.kg=1;S.cards.hole=1;S.pot=9000;table()',
    'S.shots=1;S.pot=500',
  ];
  for (const [i, setup] of setups.entries())
    for (let n = 0; n < 6; n++) {
      const g = await boot({ seed: 100 + i * 10 + n });
      sit(g, setup);
      const shot = `shoot(${(n * 1.1).toFixed(2)},1)`;
      g.run(shot + ';for(let q=0;q<150;q++)step(DT)'); // шары ещё катятся
      const again = await boot({ seed: 7777 + n, storage: new Map(g.storage) });
      settle(g);
      resume(again);
      assert.equal(again.run('S.phase'), 'roll');
      settle(again);
      assert.equal(again.run(T), g.run(T), `расстановка ${i}, удар ${n}`);
    }
});

test('перезагрузка не дарит удары и не переставляет шары', async () => {
  let g = await boot({ seed: 5 });
  sit(g, 'S.shots=2;S.pot=500;S.safe=true;S.swept=true;S.seen=["Пара"]');
  const was = g.run(T);
  for (let i = 0; i < 3; i++) {
    g = await boot({ seed: 50 + i, storage: g.storage });
    resume(g);
    assert.equal(g.run(T), was);
  }
});

test('перезагрузка перед началом стола оставляет ту же расстановку', async () => {
  let g = await boot({ seed: 6 });
  g.run("P.st.shots=1;begin('wood')");
  const was = g.run('JSON.stringify(packTable())');
  g = await boot({ seed: 60, storage: g.storage });
  resume(g);
  assert.equal(g.run('S.phase'), 'intro');
  assert.equal(g.run('JSON.stringify(packTable())'), was);
});

test('сохранения прошлой версии открываются', async () => {
  let g = await boot({ seed: 8 });
  sit(g, "S.cards={rail:2,'нет такой':1};S.pot=300;S.shots=3");
  const old = JSON.parse(g.storage.get('luza.run'));
  delete old.tb;
  delete old.gs;
  g.storage.set('luza.run', JSON.stringify(old));
  g = await boot({ seed: 80, storage: g.storage });
  resume(g);
  assert.deepEqual(JSON.parse(g.run('JSON.stringify([S.phase,S.shots,S.pot,S.cards])')), ['aim', 3, 300, { rail: 2 }]);
});

test('забег влезает в облако Telegram (4096 знаков)', async () => {
  const g = await boot({ seed: 9 });
  g.run(`P.st.shots=1;begin('wood');S.phase='aim';for(const k in CARDS)if(!FUSE[k])S.cards[k]=CARDS[k][3];
    S.deck=Array.from({length:40},(_,i)=>i%2?'magnet':'doll');table();while(balls.length<46)balls.push(mk('doll',rnd(20,340),rnd(20,560),{lv:1,r:6.6}));hud()`);
  const n = g.storage.get('luza.run').length;
  assert.ok(n < 4096, `вышло ${n}`);
});
