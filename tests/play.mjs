// Бот для проверок
import { boot, settle } from './harness.mjs';

// играет целый вечер случайными, но разумными решениями; каждые few шагов «закрывает» игру и открывает снова
export async function evening({ seed, kit = 'wood', few = 0, tut = false, max = 400, gs = seed * 7919 }) {
  const later = [],
    storage = new Map(),
    more = { setTimeout: f => later.push(f) };
  const rate = s => `RATE={ticket:()=>({t:'T${seed}',s:${s}}),push(){},ask:()=>false}`;
  let g = await boot({ seed, storage, ...more });
  const drain = () => {
    for (const f of later.splice(0)) if (['won', 'over'].includes(f.name)) f();
  };
  g.run(rate(gs));
  g.run(`P.st.shots=5;begin('${kit}',${tut})`);
  let rnd = seed;
  const r = n => (rnd = (rnd * 48271) % 2147483647) % n;
  for (let i = 1; i < max; i++) {
    const ph = g.run('S.phase');
    if (ph == 'over') break;
    if (few && i % few == 0) {
      later.length = 0;
      g = await boot({ seed: seed + i, storage, ...more });
      g.run(rate(1));
      g.run('later()');
      if (g.run('S.phase') == 'roll') settle(g);
      continue;
    }
    if (ph == 'intro') g.run("$('go').onclick()");
    else if (ph == 'aim') {
      if (g.run('S.score+S.pot>=foe().t&&!held()')) g.run("$('take').onclick()");
      else {
        g.run(`{const q=plays();shoot(q.length?q[${r(3)}%q.length].a:${r(600) / 100 - 3},${0.55 + r(40) / 100})}`);
        if (few && r(3) == 0) continue; // закрыли посреди удара: он повторится
        settle(g);
      }
    } else if (ph == 'card') g.run(r(6) ? `takeCard(S.pick[${r(3)}%S.pick.length])` : "takeCard('')");
    else if (ph == 'path') g.run(`enter(${r(2)})`);
    else if (ph == 'shop') {
      const q = r(5);
      if (q < 2) g.run(`buy(${r(4)})`);
      else if (q == 2) g.run('reroll()');
      else if (q == 3) g.run(`{const u=upList();if(u.length)upgrade(u[${r(9)}%u.length])}`);
      else g.run('onward()');
    } else if (ph == 'roll') settle(g);
    drain();
  }
  const got = JSON.parse(g.run('JSON.stringify({r:S.round,s:S.bsh,m:S.bm,h:LG&&LG.h,a:LG&&LG.a})'));
  return { ...got, seed: gs };
}
