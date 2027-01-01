// Перевод: все фразы на месте, экраны на английском без русских остатков
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { boot, FILES, settle } from './harness.mjs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const CYR = /[А-Яа-яЁё]/;

// достаёт ключи из _t('…') и _t`…${x}…`, в том числе вложенных
function keys(src) {
  const out = [];
  for (const m of src.matchAll(/\b_t\(\s*'((?:[^'\\]|\\.)*)'/g)) out.push(m[1]);
  for (const m of src.matchAll(/\b_t`/g)) {
    let i = m.index + 3,
      k = '',
      n = 0;
    while (src[i] != '`') {
      if (src[i] == '$' && src[i + 1] == '{') {
        k += `{${n++}}`;
        i += 2;
        for (let d = 1; d; i++) {
          if (src[i] == '{') d++;
          else if (src[i] == '}') d--;
        }
      } else k += src[i++];
    }
    out.push(k);
  }
  return out.map(k => k.trim());
}
const EN = () => {
  const ctx = { navigator: { language: 'en' }, document: {} };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('lang.js') + read('js/en.js'), ctx);
  return ctx.EN;
};

test('у каждой фразы есть перевод, и лишних нет', () => {
  const en = EN(),
    src = [...FILES.map(f => `js/${f}.js`), 'tg.js'].map(read).join('\n'),
    used = keys(src);
  assert.ok(used.length > 600);
  assert.deepEqual([...new Set(used.filter(k => !(k in en)))], []);
  for (const [k, v] of Object.entries(en)) {
    assert.ok(!CYR.test(v), v);
    const ph = s => (s.match(/\{\d\}|<\/?b>|<br>/g) || []).sort().join();
    assert.equal(ph(k), ph(v), k);
  }
  const page = read('index.html') + src;
  assert.deepEqual(
    Object.keys(en).filter(k => !used.includes(k) && !page.includes(k)),
    [],
  );
});

test('английские экраны: ни одной русской буквы', async () => {
  const g = await boot({ seed: 3, lang: 'en-US' });
  assert.equal(g.run('LANG'), 'en');
  const seen = [];
  const look = name => {
    for (const [id, e] of Object.entries(g.els))
      for (const t of [e.innerHTML, e.textContent]) {
        const s = String(t).replace('lang="ru">Русский<', '');
        if (/[А-Яа-яЁё«»]/.test(s))
          seen.push(
            `${name} #${id}: …${s.slice(Math.max(0, s.search(/[А-Яа-яЁё«»]/) - 30), s.search(/[А-Яа-яЁё«»]/) + 60)}`,
          );
      }
  };
  g.els.card.querySelector = q => (q.startsWith('[data-h') ? { focus() {} } : null);
  const at = (name, code) => (g.run(code), look(name));
  at('меню', 'menu()');
  at('задания', 'tasks(menu)');
  at('стена', "P.st['f:king']=2;P.st.fuses=6;P.st.king=3;P.st.king2=1;wall(menu)");
  for (const w of g.run('Object.keys(WARE)')) at('магазин', `ware('${w}',menu)`);
  at('кии', 'P.st.shots=1;kits(menu)');
  at('урок', "begin('wood',true);$('go').onclick();coach()");
  at('настройки', '$("sens").value=2;settings(go);settings(menu);sounds(menu)');
  g.run(
    "RATE={me:()=>({n:'Jim',k:'ABCDEFGHJKMNPQRS'}),ask:()=>false,hint:()=>'',later(){},push(){},ticket:()=>null,load:()=>new Promise(()=>{})}",
  );
  at('рейтинг', 'ranks(menu)');
  at('моё имя', 'account(menu)');
  at('что хранится', 'stored(menu,menu)');
  at('имя', "S.phase='menu';sign(menu);S.phase='card';sign(menu)");
  at('код', 'byCode(menu,menu)');
  for (const c of ['len', 'chars', 'bad', 'taken', 'code', 'many', 'net'])
    at('ошибка ' + c, `$('er').textContent=nameErr({code:'${c}'})`);
  at('отчёт', 'if(window.Report)trouble(menu)');
  for (const t of g.run('Object.keys(HELP)')) at('справка ' + t, `hTab='${t}';help(menu)`);
  for (const k of g.run('Object.keys(KITS)'))
    for (let r = 0; r < 16; r++) {
      at(`кий ${k}, стол ${r}`, `begin('${k}');S.tut=0;S.round=${r};if(S.round%5)path();intro();$('go').onclick()`);
      g.run('shoot(rnd(-3,3),.9)');
      settle(g);
      look('после удара');
      at('лавка', "S.cards={rail:2,tip:3,box:1};S.mods.cannon=2;S.phase='shop';roll();shop()");
      at('карты', 'deal(false);S.msg="";cards()');
      at('конец', 'over()');
      at('победа', `S.round=${r};S.cards={};won()`);
    }
  for (const k of g.run('Object.keys(CARDS)'))
    for (const t of ['div', 'button']) at(k, `$('card').innerHTML=perk('${k}','${t}')`);
  for (const k of g.run('Object.keys(FUSE)')) at('слияние', `S.cards={};S.fused={};gain('${k}');fusion('${k}')`);
  assert.deepEqual([...new Set(seen)], []);
  assert.equal(g.run('[fmt(1234567),fmt(2.5e9),fmt(1500),fmt(3e15)].join()'), '1.2M,2.5B,1,500,3Qa');
});

test('язык: выбор игрока, потом Telegram, потом браузер', () => {
  const lang = (own, tg, ...langs) => {
    const ctx = {
      localStorage: { getItem: () => own },
      navigator: { languages: langs },
      Telegram: { WebApp: { initDataUnsafe: tg ? { user: { language_code: tg } } : {} } },
    };
    ctx.window = ctx;
    ctx.document = {};
    vm.createContext(ctx);
    return vm.runInContext(read('lang.js') + ';LANG', ctx);
  };
  assert.equal(lang('en', 'ru', 'ru-RU'), 'en');
  assert.equal(lang(null, 'ru', 'en-US'), 'ru');
  assert.equal(lang(null, '', 'az', 'ru', 'en'), 'ru');
  assert.equal(lang(null, 'de', 'de-DE', 'en'), 'en');
  assert.equal(lang(null, '', 'fr'), 'en');
});
