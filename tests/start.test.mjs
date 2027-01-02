// Первый запуск, защита сохранений и сбои
import assert from 'node:assert/strict';
import test from 'node:test';
import { boot, settle } from './harness.mjs';

test('первая партия: урок ведёт от удара к банку и заканчивается', async () => {
  const g = await boot({ seed: 5 });
  g.run("begin('wood');$('go').onclick()");
  assert.equal(g.run('[S.tut,S.lay,order.b==balls[1],order.p].join()'), '1,first,true,0');
  assert.match(g.els.coach.innerHTML, /оттяни назад/);
  g.run('aim={on:true,x:0,y:0,cx:0,cy:0};ang=plays().find(x=>x.b==order.b&&!x.p).a;coach()');
  assert.match(g.els.coach.innerHTML, /Отпускай/);
  g.run('aim=null;shoot(ang,.7)');
  settle(g);
  assert.ok(g.run('S.pot') > 1400, 'точный первый удар сразу выигрывает стол');
  assert.match(g.els.coach.innerHTML, /банк/);
  g.run('won()');
  assert.equal(g.run('S.tut'), 0);
  // урок можно повторить из правил
  g.run("begin('wood',true)");
  assert.equal(g.run('[S.tut,S.lay].join()'), '1,first');
  // второй вечер уже без урока и без учебной расстановки
  g.run("begin('wood')");
  assert.equal(g.run('S.tut'), 0);
  for (let i = 0; i < 60; i++) assert.notEqual(g.run('table();S.lay'), 'first');
});

test('первая партия: промах не роняет урок, а перезагрузка его помнит', async () => {
  let g = await boot({ seed: 6 });
  g.run("begin('wood');$('go').onclick();shoot(1.57,.3)");
  settle(g);
  g.run('S.pot=0;S.tut=1;hud()');
  assert.match(g.els.coach.innerHTML, /ещё раз/);
  g = await boot({ seed: 7, storage: g.storage });
  g.run('later()');
  assert.equal(g.run('S.tut'), 1);
});

test('испорченный профиль восстанавливается из копии', async () => {
  let g = await boot();
  g.run("P.coins=77;P.own.push('ball:gold');save()");
  g = await boot({ storage: g.storage }); // удачный запуск делает копию
  g.storage.set('luza.profile', '{"coins":77,"own":["ba');
  g = await boot({ storage: g.storage });
  assert.equal(g.run('P.coins'), 77);
  assert.ok(g.run("P.own.includes('ball:gold')"));
});

test('вкладка, которую сменила другая, ничего не пишет', async () => {
  const g = await boot();
  g.run('P.coins=5;save();notMine=()=>true;P.coins=900;save()');
  assert.equal(JSON.parse(g.storage.get('luza.profile')).coins, 5);
});

test('удар, на котором игра сломалась, второй раз не повторяется', async () => {
  let g = await boot({ seed: 8 });
  g.run("begin('wood');$('go').onclick();shoot(-1,.8);step=()=>{throw Error('бах')};acc=1");
  g.run('console={...console,error(){}};for(let i=0;i<10;i++)frame(i*50)');
  assert.match(g.els.card.innerHTML, /Кий сломался/);
  g = await boot({ seed: 9, storage: g.storage });
  g.run('later()');
  assert.equal(g.run('S.phase'), 'aim');
  assert.equal(g.storage.get('luza.safe'), '0');
});

test('кадры игры идут без сбоев от прицела до конца удара', async () => {
  const g = await boot({ seed: 11 });
  g.run("begin('wood');$('go').onclick();$('ov').hidden=true;S.heat=60;shoot(plays()[0].a,.8)");
  g.run("broke=e=>{throw e};{let t=0;while(S.phase=='roll'&&t<60000)tick((t+=16));tick(t+16)}");
  assert.equal(g.run('S.phase'), 'aim');
});
