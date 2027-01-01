// Сервер переигрывает вечер по журналу и обязан получить ровно то же, что игрок
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { replay } from '../server/sim.mjs';
import { ROOT } from './harness.mjs';
import { evening } from './play.mjs';

test('сервер повторяет вечер один в один, с перезагрузками посреди удара тоже', async () => {
  let far = 0;
  for (const [i, kit] of ['wood', 'bomb', 'aim', 'dare', 'trade', 'wood', 'bomb', 'trade'].entries()) {
    const e = await evening({ seed: 31 + i, kit, few: i % 2 ? 4 : 0, tut: i == 0 });
    assert.ok(e.a && e.a.length > 5, 'журнал на месте');
    const x = replay(ROOT, e);
    assert.deepEqual([x.err, x.r, x.s, x.m], [undefined, e.r, e.s, e.m], `${kit} ${i}`);
    far = Math.max(far, e.r);
  }
  assert.ok(far >= 4, `боты дошли до стола ${far}`);
});

test('подделку журнала сервер не принимает', async () => {
  const e = await evening({ seed: 77 });
  assert.equal(replay(ROOT, { ...e, h: ['', 'gold', 0, 0, ''] }).err, 'head');
  assert.equal(replay(ROOT, { ...e, h: ['', '__proto__', 0, 0, ''] }).err, 'head');
  assert.equal(replay(ROOT, { ...e, a: ['c0', ...e.a] }).err, 'move');
  assert.equal(replay(ROOT, { ...e, a: ['x'] }).err, 'move');
  assert.equal(replay(ROOT, { ...e, a: ['s0,zz'] }).err, 'move');
  const other = replay(ROOT, { ...e, seed: e.seed + 1 });
  assert.ok(other.err || other.s != e.s, 'с другим номером случайности выходит другой вечер');
});

test('всё, что решает исход удара, считается одинаково в любом браузере', () => {
  for (const f of ['physics', 'orders', 'state', 'layouts', 'foes', 'cards', 'turn', 'screens', 'core', 'log']) {
    const src = readFileSync(`${ROOT}js/${f}.js`, 'utf8')
      .replace(/\/\/.*$/gm, '')
      .split('\n')
      .filter(
        l =>
          !/burst|sparks|rnd =|pick =|let gs =|payA|x\.lineTo|fH \*|fT|Math\.abs\(\(x \/ W\)|Math\.sin\(y \* 0\.036|Math\.random\(\) < dt/.test(
            l,
          ),
      )
      .join('\n');
    assert.deepEqual(src.match(/Math\.(sin|cos|tan|atan2?|hypot|pow|exp|log|cbrt|random)\b/g) || [], [], f);
  }
});
