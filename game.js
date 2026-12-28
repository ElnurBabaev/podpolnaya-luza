"use strict";
const $=i=>document.getElementById(i),W=360,H=540,RL=38,R=11,cv=$('cv'),cx=cv.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const fmt=n=>{n=Math.round(n);const f=(v,s)=>v.toLocaleString('ru',{maximumFractionDigits:v<100?1:0})+' '+s;if(n>=1e36)return n.toExponential(1).replace('.',',').replace('e+','·10^');for(const[v,s]of[[1e33,'децлн'],[1e30,'нонлн'],[1e27,'октлн'],[1e24,'септлн'],[1e21,'секстлн'],[1e18,'квнтлн']])if(n>=v)return f(n/v,s);return n>=1e15?f(n/1e15,'квдрлн'):n>=1e12?f(n/1e12,'трлн'):n>=1e9?f(n/1e9,'млрд'):n>=1e6?f(n/1e6,'млн'):n.toLocaleString('ru')};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}if(window.onStore)window.onStore(k)}};

/* ---------- соперники ---------- */
const eye=(x,y,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6e0"/><circle cx="${x+1}" cy="${y+1}" r="${r*.5}" fill="#1b0b0b"/>`;
const coat=(c,t)=>`<path d="M8 104Q12 76 50 76T92 104Z" fill="${c}"/><path d="M40 78L50 92 60 78Z" fill="#f4e4c8"/><path d="M50 84l-9-5v10zM50 84l9-5v10z" fill="${t}"/>`;
const art={};
art.rat=coat('#17121c','#ffd263')+`<circle cx="20" cy="40" r="15" fill="#6f6672"/><circle cx="80" cy="40" r="15" fill="#6f6672"/><circle cx="20" cy="41" r="9" fill="#d98c8c"/><circle cx="80" cy="41" r="9" fill="#d98c8c"/><path d="M20 46Q22 24 50 24T80 46Q78 66 50 88 22 66 20 46Z" fill="#857b89"/><path d="M34 62Q50 54 66 62 62 78 50 86 38 78 34 62Z" fill="#c9bfc6"/><path d="M27 41l19 7M73 41l-19 7" stroke="#2e2733" stroke-width="5" stroke-linecap="round"/><circle cx="37" cy="52" r="6" fill="#ffd263"/><circle cx="63" cy="52" r="6" fill="#ffd263"/><circle cx="38" cy="53" r="3" fill="#a8202a"/><circle cx="62" cy="53" r="3" fill="#a8202a"/><path d="M68 40l5 20" stroke="#e8c9c9" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="50" cy="69" rx="6" ry="5" fill="#d8737a"/><path d="M34 70L12 66M34 75L13 79M66 70L88 66M66 75L87 79" stroke="#e9e0e4" stroke-width="2"/><path d="M45 79h5v9h-3zM50 79h5l-2 9h-3z" fill="#fff6e0"/><path d="M50 79h5l-2 9h-3z" fill="#ffd263"/><path d="M27 27L23 5 37 15 50 2 63 15 77 5 73 27Q50 19 27 27Z" fill="#f0b52c"/><path d="M28 23Q50 15 72 23l-1 6Q50 21 29 29Z" fill="#a8202a"/><circle cx="50" cy="14" r="3.5" fill="#d8432f"/>`;
// иллюстрации: стол, шары, портреты. src(k) — путь к файлу с номером версии
const src=n=>`img/${n}.webp${window.VER?'?v='+window.VER:''}`,HOST=['owl','shuler','dog','fox','raven','shark'],IM={};
const pics=()=>Promise.race([Promise.all(['table','felt','balls','bomb'].map(n=>new Promise(ok=>{const i=new Image;i.onload=()=>{IM[n]=i;ok()};i.onerror=ok;i.src=src(n)}))),new Promise(ok=>setTimeout(ok,6000))]);
const FACE={},svg=(k,x)=>`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 100 100"${gfx=='pix'||x?' shape-rendering="crispEdges"':''}>${art[k]}</svg>`;
const face=k=>HOST.includes(k)?`<img class="ava" src="${src('a-'+k+(gfx=='pix'?'-x':''))}" alt="">`:gfx=='pix'&&FACE[k]?`<img src="${FACE[k]}" alt="">`:svg(k);
// портрет в раме с именем на ленте
const port=k=>HOST.includes(k)?`<img class="port" src="${src('p-'+k+(gfx=='pix'?'-x':''))}" alt="">`:`<span class="port own">${face(k)}</span>`;
const faces=()=>Promise.all([...Object.keys(art),...Object.keys(CARDS).map(k=>'c:'+k)].map(k=>new Promise(ok=>{const cd=k[1]==':',z=cd?24:40;const i=new Image;i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=z;c.getContext('2d').drawImage(i,0,0,z,z);FACE[k]=c.toDataURL()}catch(e){}ok()};i.onerror=ok;i.src='data:image/svg+xml,'+encodeURIComponent(cd?`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 48 48" shape-rendering="crispEdges">${CARDS[k.slice(2)][5]}</svg>`:svg(k,1))})));
const TGT=[1700,3500,5500,10000,25000,60000],TGT2=[1e6,6e6,3e7,1.5e8,4e8,6e8],KT=3e5;
const FOES=[
{n:'Тётя Роза',a:'owl',s:'Новенький? Садись, милый. Проиграешь — помоешь стаканы.',t:TGT[0],b:'short',r:['','Подсматривает: прицел не показывает отскоки.','Сбивает с толку: прицел совсем короткий.']},
{n:'Крысиный Шулер',a:'shuler',s:'Шары не краденые. Почти все.',t:TGT[1],b:'steal',r:['После каждого удара крадёт со стола 1 шар.','После каждого удара крадёт 2 шара.','После каждого удара крадёт 3 шара.']},
{n:'Бульдог Барни',a:'dog',s:'Стол ровный. Это я облокотился.',t:TGT[2],b:'tilt',r:['Барни облокотился на стол: шары сносит по стрелке.','Барни навалился: шары сильно сносит по стрелке.','Барни улёгся на стол: сносит всё, что катится.']},
{n:'Хитрый Лис',a:'fox',s:'Рискни. Ну рискни же. Я никому не скажу.',t:TGT[3],b:'bet',r:['Ставка: банк отдаст только после 2 ударов.','Ставка: банк отдаст только после 3 ударов.','Ставка: банк отдаст только после 4 ударов.']},
{n:'Барон Ворон',a:'raven',s:'Свет — для слабаков. Я вижу и в дыму.',t:TGT[4],b:'dark',r:['Света нет: шары видно, только пока их бьют.','Совсем темно: видно только у самого битка.','Хоть глаз выколи: видно только заказ.']},
{n:'Акула Сэм',a:'shark',s:'Одна луза моя. Что упало, то съел.',t:TGT[5],b:'eat',r:['Зубастая луза режет множитель вдвое.','Две зубастые лузы режут множитель вдвое.','Три зубастые лузы режут множитель вдвое.']}];
const KING={n:'Дон Крысон',a:'rat',s:'Шестерых обыграл? Они мне кии натирают.',t:KT,ir:'Каждый удар правило новое: то стол кренится, то гаснет свет, то луза отращивает зубы.'};
// хозяин подполья садится седьмым, если на стене славы висят все шесть суперкарт; счёт кругов дальше сдвигается на один стол
const kingNow=()=>!!S.kg&&S.round==6,turn=()=>S.round-(S.kg&&S.round>6?1:0);
const foe=()=>{if(kingNow())return{...KING,lv:0,b:S.kb,r:FOES.find(f=>f.b==S.kb).r[0]};const q=turn(),f=FOES[q%6],c=q/6|0,lv=Math.min(2,c);return{...f,c,lv,b:f.r[lv]?f.b:'',r:f.r[lv],t:c?TGT2[q%6]*Math.pow(100,c-1):f.t}};
// зубастые лузы: в первом круге одна, потом две и три
const eats=i=>{const f=foe();return f.b=='eat'&&(S.eat==i||f.lv>0&&i==1-S.eat||f.lv>1&&i==2+S.eat)};
// промах сжигает часть банка: на первом столе ничего, дальше четверть, треть, половину
const missQ=()=>S.round<1?null:kingNow()?[1/3,'треть']:[[.25,'четверть'],[1/3,'треть'],[.5,'половину']][foe().lv];
// у Лисы банк заперт, пока не сделано нужное число ударов; после последнего удара он отдаётся всегда
const held=()=>{const f=foe();return f.b=='bet'&&S.shots>0?Math.max(0,2+f.lv-(S.bs||0)):0};
const newRule=()=>{S.kb=pick(['tilt','dark','eat'].filter(b=>b!=S.kb))};

/* ---------- шары и товары ---------- */
const BALL={plain:['Обычный шар','Ещё один шар, который можно забить.',2],bomb:['Бомба','От удара взрывается и расшвыривает соседей.',4],doll:['Матрёшка','От сильного удара распадается на две, а те ещё на две.',5],magnet:['Магнит','Задели — стягивает всех к себе.',4],ghost:['Призрак','Сквозь него пролетают, а он летит следом. +30.',3]};
const MOD={spring:['Борт-батут','Один борт бьёт сильнее и даёт +1 к множителю за отскок.',4,4],cannon:['Луза-пушка','Одна луза стреляет шаром обратно. Даже битком!',5,6],oil:['Масло','Шары катятся заметно дольше.',4,3],energy:['Вторая смена','+10 энергии на старте каждого удара.',4,6],cue:['Тяжёлый кий','+1 к начальному множителю каждого удара.',5,3]};
let lastLay=store.get('luza.lay')||'';
const fresh=()=>({round:0,money:0,deck:['plain','plain','plain','plain','plain','bomb','doll'],mods:{spring:0,cannon:0,oil:0,energy:0,cue:0},score:0,shots:6,pot:0,heat:0,phase:'menu',tilt:0,eat:0,offers:[],cards:{},fused:{},used:0,hole:-1,pick:null,msg:'',lay:lastLay,fst:true,seen:[],rush:false,safe:false,swept:false,kg:0,kb:'tilt',bs:0,v:3,upg:0});
let S=fresh(),balls=[],fx=[],sparks=[],chips=0,mult=1,energy=0,events=0,rollT=0,shake=0,shotPots=0,aim=null,ang=-Math.PI/2,pow=.7,keys=false,scratch=false,near=false,best=+store.get('luza.best')||0;
const maxS=()=>5-has('allin');let eTop=24;
const POCK=[[-3,-3,25],[W+3,-3,25],[-3,H+3,25],[W+3,H+3,25],[-9,H/2,23],[W+9,H/2,23]];
const CAN=[4,5,0,1,2,3],SPR=['l','r','t','b'];
const COL=['#e9b52f','#2f62b8','#d8432f','#6b3c94','#e3752a','#3a9a68','#8c2635'];
const mk=(k,x,y,o={})=>({k,x,y,vx:0,vy:0,r:R,c:pick(COL),lv:3,cd:0,mag:0,glow:0,shots:0,used:false,a:0,...o});
function separate(){for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,o=a.r+b.r+.4-d;if(o>0){const m=a.k=='cue'?0:b.k=='cue'?1:.5;a.x-=dx/d*o*m;a.y-=dy/d*o*m;b.x+=dx/d*o*(1-m);b.y+=dy/d*o*(1-m)}}
 for(const b of balls){b.x=Math.max(b.r,Math.min(W-b.r,b.x));b.y=Math.max(b.r,Math.min(H-b.r,b.y))}}
const cue=()=>balls.find(b=>b.k=='cue');
function putCue(){let x=W/2,y=H-130;for(let i=0;i<60&&balls.some(b=>Math.hypot(b.x-x,b.y-y)<b.r+R+3);i++){x=rnd(60,W-60);y=rnd(H-200,H-50)}balls.push(mk('cue',x,y))}
function table(){balls=[];fx=[];sparks=[];POCK.forEach((p,i)=>p[2]=(i<4?25:23)+(has('wide')?1+2*has('wide'):0));S.seen=[];S.rush=S.used=0;S.safe=S.swept=false;S.tilt=pick([0,1,2,3])*Math.PI/2;S.eat=pick([0,1]);newRule();putCue();rack();chips=0;mult=1;energy=eTop=startE();newOrder();paint()}

/* ---------- копилка, витрина, задания ---------- */
const TRAIL={none:null,smoke:['#d9cfc4','#a99c92'],fire:['#fff0a0','#ffb03c','#ff6a3c','#c22c33'],rainbow:['#ff5a5a','#ffb03c','#ffe95c','#6fdc7a','#5ab4ff','#c07bff']};
const BOOM={sparks:['#ffd263','#fff0a0'],confetti:['#ff5a5a','#5ab4ff','#ffe95c','#6fdc7a','#ff8fc0'],coins:['#ffd263','#f0b52c'],hearts:['#ff6a8a','#ff9ab0','#e2452f']};
const WARE={ball:['Биток',{classic:['Классика',0],melon:['Арбуз',60],eye:['Глазище',140],donut:['Пончик',260],gold:['Золотой',600],king:['Корона',1/0]}],
cue:['Кий',{wood:['Дерево',0],candy:['Леденец',60],bone:['Костяной',160],laser:['Лазер',350]}],
felt:['Сукно',{green:['Зелёное',0],wine:['Винное',80],blue:['Морское',80],chess:['Шахматы',280],space:['Космос',500]}],
trail:['След',{none:['Без следа',0],smoke:['Дымок',50],fire:['Пламя',180],rainbow:['Радуга',400]}],
boom:['Салют',{sparks:['Искры',0],confetti:['Конфетти',70],coins:['Монетки',180],hearts:['Сердечки',320]}]};
const GOALS=[['Обыграй Тётю Розу','foes',1,2],['Забей 3 шара одним ударом','pots1',3,3],['Набери 10 000 одним ударом','shot',1e4,3],['Забери банк после трёх ударов подряд','heat',3,4],['Обыграй Бульдога Барни','foes',3,4],['Разгони множитель до ×100','mult',100,5],['Взорви 30 бомб','bombs',30,7],['Забей 100 шаров','pots',100,8],['Выиграй стол не больше чем за 2 удара','one',1,8],['Набери 100 000 одним ударом','shot',1e5,8],['Обыграй всех шестерых','foes',6,20],['Набери 1 000 000 одним ударом','shot',1e6,20],['Выполни 10 заказов','t:Заказ',10,8],['Сделай 5 дуплетов','t:Дуплет',5,5],['Сделай 3 передачи','t:Передача',3,7],['Собери 5 карт за вечер','cards',5,5],['Очисти стол полностью','swept',1,5],['Собери суперкарту','fuses',1,7],['Собери все шесть суперкарт','fuses',6,20],['Обыграй хозяина подполья','king',1,30]];
let P={coins:0,own:[],on:{ball:'classic',cue:'wood',felt:'green',trail:'none',boom:'sparks'},st:{},done:[],v2:1,era:3};
try{const o=JSON.parse(store.get('luza.profile'));if(o?o.era!==3:best||store.get('luza.run')){store.set('luza.old',JSON.stringify({p:o,best}));best=0;store.set('luza.best',0);store.set('luza.run','-');store.set('luza.profile',JSON.stringify(P))}else if(o){P={...P,...o,on:{...P.on,...o.on}};for(const t in WARE)if(!WARE[t][1][P.on[t]])P.on[t]=Object.keys(WARE[t][1])[0]}}catch(e){}
const upd=()=>{if(P.v2)return;P.v2=1;P.old=best;best=0;store.set('luza.best',0);save()};
const save=()=>store.set('luza.profile',JSON.stringify(P)),stat=(k,v)=>{P.st[k]=Math.max(P.st[k]||0,v)},inc=k=>{P.st[k]=(P.st[k]||0)+1};
const cn=n=>`${fmt(n)} ${pl(n,'монета','монеты','монет')}`;
let toastQ=[],toastOn=false;
function toast(t){if(t)toastQ.push(t);if(toastOn||!toastQ.length)return;toastOn=true;const e=$('toast');e.textContent=toastQ.shift();e.hidden=false;play('trick',{g:.5,i:1});setTimeout(()=>{e.hidden=true;toastOn=false;toast()},2300)}
function goals(){GOALS.forEach((g,i)=>{if(!P.done.includes(i)&&(P.st[g[1]]||0)>=g[2]){P.done.push(i);P.coins+=g[3];toast(`Задание готово, +${cn(g[3])}. ${g[0]}`)}});save()}
const purse=()=>`<span class="purse">${can('coin')}<b>${fmt(P.coins)}</b></span>`;


function ware(t,back){show(`<div class="row"><h2>Магазин</h2>${purse()}</div><div class="tabs">${Object.keys(WARE).map(k=>`<button class="${k==t?'':'alt'}" data-t="${k}" aria-pressed="${k==t}">${WARE[k][0]}</button>`).join('')}</div><div class="shop">${Object.entries(WARE[t][1]).map(([k,[n,c]])=>{const id=t+':'+k,own=!c||P.own.includes(id),on=P.on[t]==k;return`<button data-w="${k}" class="${on?'on':''}" ${!own&&P.coins<c?'disabled':''}>${can(id)}<strong>${n}</strong><b>${on?'Выбрано':own?'Надеть':c<1/0?cn(c):'Приз за хозяина подполья'}</b></button>`}).join('')}</div><p class="sm">Вещи меняют только вид. Монеты дают за выигранные столы и задания.</p><button id="bk">Назад</button>`);
 for(const b of $('card').querySelectorAll('[data-t]'))b.onclick=()=>ware(b.dataset.t,back);
 for(const b of $('card').querySelectorAll('[data-w]'))b.onclick=()=>{wake();const k=b.dataset.w,id=t+':'+k,c=WARE[t][1][k][1];if(c&&!P.own.includes(id)){if(P.coins<c)return;P.coins-=c;P.own.push(id);play('chips',{g:.6})}P.on[t]=k;save();paint();ware(t,back)};
 $('bk').onclick=back}
function tasks(back){show(`<div class="row"><h2>Задания</h2>${purse()}</div><ul class="goals">${GOALS.map((g,i)=>({g,d:P.done.includes(i)})).sort((a,b)=>a.d-b.d).map(({g,d})=>{const v=Math.min(g[2],P.st[g[1]]||0);return`<li class="${d?'done':''}"><span>${g[0]}</span><b>${d?'Готово':'+'+g[3]}</b><div class="bar"><i style="width:${v/g[2]*100}%"></i></div></li>`}).join('')}</ul><button id="bk">Назад</button>`);$('bk').onclick=back}

function wall(back){const n=P.st.fuses||0,k=P.st.king||0,up=n>=6;
 show(`<h2 class="ctr">Стена славы</h2><div class="boss${up?'':' off'}"><span class="bf">${face('rat')}</span><div><strong>${up?KING.n:'Кто это?'}</strong><p>${k?`Хозяин подполья. Обыгран ${k} ${pl(k,'раз','раза','раз')}.`:up?'Хозяин всего подполья. Обыграй шестерых за вечер, и он сядет играть сам.':'Он выходит только к тем, кто собрал все шесть суперкарт.'}</p></div></div><div class="wall">${Object.keys(FUSE).map(q=>{const c=P.st['f:'+q]||0;return`<div class="fr${c?'':' off'}"><span class="art" style="background:${c?CARDS[q][4]:'#1d0c0b'}">${c?cimg(q):'?'}</span><strong>${CARDS[q][0].replace('бомбардировка','бомбар&shy;дировка')}</strong><small>${c?`Собрана ${c} ${pl(c,'раз','раза','раз')}`:FUSE[q].map(x=>CARDS[x][0]).join(' + ')}</small></div>`}).join('')}</div><p class="sm">Собери суперкарту хоть раз, и её портрет останется здесь навсегда.</p><button id="bk">Назад</button>`);$('bk').onclick=back}
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let rankN=0;
function ranks(back,set){const id=++rankN,head='<h2 class="ctr">Рейтинг</h2>',foot='<button id="bk">Назад</button>',end=()=>{$('bk').onclick=()=>{rankN++;back()}};
 if(!window.RATE){show(`${head}<p class="ctr">Общий рейтинг скоро откроется.</p><p class="ctr">${best?`Твой результат уже записан: <b>${best}</b> ${pl(best,'стол','стола','столов')} за вечер.`:'Пройди хотя бы один стол, и твой результат попадёт в него первым.'}</p>${foot}`);return end()}
 show(head+'<p class="ctr" role="status">Смотрим в журнал…</p>'+foot);end();
 RATE.load(set).then(d=>{if(id!=rankN)return;const row=(x,me)=>`<li class="${me?'me':''}"><i>${x.p}</i><span>${esc(x.n)}</span><b>${x.r} ${pl(x.r,'стол','стола','столов')}</b><small>лучший удар ${fmt(x.s)}</small></li>`,m=d.me;
  show(`${head}<p class="sm ctr">Чем больше столов за вечер, тем выше. При равенстве решает лучший удар.</p>${d.top.length?`<ol class="ranks">${d.top.map(x=>row(x,m&&!m.h&&x.p==m.p)).join('')}${m&&!m.h&&m.p>d.top.length?'<li class="gap">…</li>'+row(m,1):''}</ol>`:'<p class="ctr">Пока пусто. Выиграй стол и стань первым.</p>'}${m?`${m.h?'<p class="ctr">Сейчас тебя в рейтинге не видно.</p>':''}<button class="alt" id="hd">${m.h?'Показать меня в рейтинге':'Скрыть меня из рейтинга'}</button>`:''}${foot}`);end();if($('hd'))$('hd').onclick=()=>ranks(back,m.h?0:1);
 }).catch(e=>{if(id!=rankN)return;show(`${head}<p class="ctr">${e&&e.message=='tg'?'Рейтинг работает только в Telegram. Открой игру через бота @fire_pool_bot.':'Журнал не открылся. Проверь интернет и попробуй ещё раз.'}</p>${e&&e.message=='tg'?'':'<button class="alt" id="ag">Ещё раз</button>'}${foot}`);end();if($('ag'))$('ag').onclick=()=>ranks(back,set)})}

/* ---------- заказ и трюки ---------- */
let winds=0,rails=0,lastPot=-9,order=null,order2=null,brk=true,isBrk=false,first=null,preW=0,touched=null,tricks=[],kinged=false;
const startE=()=>24+10*S.mods.energy;
const clear=(x0,y0,x1,y1,pad,skip)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1;return!balls.some(b=>{if(skip.includes(b)||b.k=='ghost')return false;const t=((b.x-x0)*dx+(b.y-y0)*dy)/L;if(t<0||t>L)return false;return Math.abs((b.x-x0)*dy-(b.y-y0)*dx)/L<b.r+pad-.5})};
// Все прямые удары, которые можно сыграть: какой шар, в какую лузу, под каким углом бить
function plays(){const c=cue(),out=[];if(!c)return out;
 for(const b of balls){if(b.k=='cue'||b.k=='ghost')continue;for(let i=0;i<6;i++){if(eats(i))continue;const p=POCK[i],px=Math.max(4,Math.min(W-4,p[0])),py=Math.max(4,Math.min(H-4,p[1])),dx=px-b.x,dy=py-b.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;if(i>3&&Math.abs(ux)<.5)continue;
  const gx=b.x-ux*(b.r+R),gy=b.y-uy*(b.r+R);if(gx<R||gx>W-R||gy<R||gy>H-R)continue;const ex=gx-c.x,ey=gy-c.y,e=Math.hypot(ex,ey)||1,cos=(ex*ux+ey*uy)/e;if(cos<.5)continue;
  if(!clear(b.x,b.y,px,py,b.r,[b,c])||!clear(c.x,c.y,gx,gy,R,[b,c]))continue;out.push({b,p:i,a:Math.atan2(ey,ex),e:(d+e*.6)/cos})}}
 return out.sort((a,b)=>a.e-b.e)}
const orders=()=>[order,order2];
function newOrder(){order=order2=null;S.hole=-1;for(const b of balls)b.ord=0;const all=brk?[]:plays();
 if(all.length){const o=pick(all.slice(0,5));o.b.ord=1;order={b:o.b,p:o.p,id:1};if(has('client')){const q=all.filter(x=>x.b!=o.b).slice(0,5);if(q.length){const z=pick(q);z.b.ord=2;order2={b:z.b,p:z.p,id:2}}}}
 if(has('hole'))S.hole=order?order.p:pick([0,1,2,3].filter(i=>!eats(i)))}
const TK={'Заказ':()=>5+3*has('tip'),'Чисто':()=>2+2*has('clean'),'Дуплет':()=>3+3*has('dup'),'От борта':()=>3+4*has('ric'),'Передача':()=>3+6*has('team'),'Пара':()=>2,'Хет-трик':()=>3,'Чистка':()=>5,'Король':()=>10};
function trick(n){const k=TK[n]();mult=Math.ceil(mult*k);chips+=50*has('show');if(!S.seen.includes(n))S.seen.push(n);if(n=='Заказ'&&(S.rush|0)<(has('client')?3:has('rush'))){S.rush=(S.rush|0)+1;pop(W/2,H*.3,'Старт +3','#bfe8ff',26)}tricks.push(n);inc('t:'+n);fx.push({x:W/2,y:H*.36+34*((tricks.length-1)%5),t:n+' ×'+k,c:n=='Заказ'?'#ffd263':'#8df0c0',s:n=='Заказ'?34:28,l:1.6,hold:1});sTrick(tricks.length-1)}
function judge(b,i){ // шар b упал в лузу i
 if(isBrk)return;
 for(const o of[order,order2])if(o&&b.ord===o.id&&o.p==i){for(const q of balls)if(q.ord===o.id)q.ord=0;if(o==order)order=null;else order2=null;trick('Заказ')}
 if(has('king')&&!kinged&&(b.wl||b==first&&preW)){kinged=true;trick('Король')}
 if(b.shots==0&&b.hits==1){
  if(b.by=='cue'&&b==first){if(preW)trick('От борта');if(b.wl)trick('Дуплет');if(!preW&&!b.wl&&touched.size==1)trick('Чисто')}
  else if(b.by&&b.by==first)trick('Передача')}
 if(shotPots==2)trick('Пара');if(shotPots==3)trick('Хет-трик');if(shotPots==5)trick('Чистка')}

/* ---------- карты усиления ---------- */
const cb=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x-r*.35}" cy="${y-r*.4}" r="${r*.24}" fill="#fff"/>`,
 cp=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e2ab4a"/><circle cx="${x}" cy="${y}" r="${r*.72}" fill="#120607"/>`,
 ca=(d,c='#fff6e0',w=4)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
 cf=(d,c)=>`<path d="${d}" fill="${c}"/>`,cr=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`,
 cBomb=(x,y,r)=>`${cb(x,y,r,'#1d1719')}<circle cx="${x}" cy="${y+1}" r="${r*.4}" fill="#e2452f"/>${ca(`M${x+r*.6} ${y-r*.7}q4-7 8-4`,'#e8cfa0',3)}<circle cx="${x+r*.6+9}" cy="${y-r*.7-4}" r="3" fill="#ffb03c"/>`;
// ключ: [название, что делает, редкость (0 обычная, 1 редкая, 2 легендарная), сколько раз можно взять, цвет, рисунок]
const CARDS={
rail:['Жёсткие борта','Отскок от борта даёт +20 очков вместо +5.',0,3,'#2c6a4c',cr(4,4,9,40,'#8a4a29')+ca('M42 10L17 24L42 38')+cb(38,38,7,'#e9b52f')],
pong:['Пинг-понг','Каждый 4-й отскок за удар даёт +1 к множителю.',1,3,'#2c6a4c',cr(3,4,8,40,'#8a4a29')+cr(37,4,8,40,'#8a4a29')+ca('M14 8L34 18L14 28L34 38','#7de0b0')],
dup:['Мастер дуплета','Трюк «Дуплет» сильнее на 3: ×6 вместо ×3.',0,3,'#2c6a4c',cr(4,3,40,8,'#8a4a29')+ca('M8 36L22 14L34 32')+cp(38,38,8)+cb(8,38,6,'#d8432f')],
ric:['Рикошет','Трюк «От борта» сильнее на 5: ×8 вместо ×3.',0,3,'#2c6a4c',cr(4,37,40,8,'#8a4a29')+ca('M8 12L22 34L38 12')+cb(8,11,7,'#fbf1dc')+cb(39,11,6,'#2f62b8')],
deep:['Глубокие лузы','Каждый шар в лузе даёт ещё +60 очков.',0,3,'#7a4a18',cp(24,24,20)+ca('M24 14V32M17 26L24 33L31 26','#ffd263')],
wide:['Широкие лузы','Все лузы становятся шире.',1,3,'#7a4a18',cp(24,24,13)+ca('M8 17L2 24L8 31M40 17L46 24L40 31')],
corner:['Угловой игрок','Шар в угловой лузе даёт ×2 вместо ×1,5.',0,1,'#7a4a18',cf('M3 3H45V14H14V45H3Z','#8a4a29')+cp(14,14,11)+cb(34,34,8,'#6b3c94')],
side:['Серединка','Шар в средней лузе даёт ×2,5 вместо ×1,5.',0,1,'#7a4a18',cr(3,3,10,42,'#8a4a29')+cp(12,24,11)+cb(36,24,8,'#3a9a68')+ca('M27 24H26')],
crowd:['Полный стол','На стол добавляются 5 обычных шаров.',1,2,'#6d2c4a',cb(24,11,8,'#e9b52f')+cb(14,26,8,'#2f62b8')+cb(34,26,8,'#d8432f')+cb(10,40,6,'#3a9a68')+cb(38,40,6,'#6b3c94')],
sap:['Сапёр','Взрыв бомбы даёт +200 очков вместо +50 и бьёт дальше.',0,3,'#6d2c4a',cf('M24 2L29 14L41 8L37 20L47 25L36 30L40 42L28 37L23 47L18 36L6 40L11 28L1 23L13 18L8 6L20 13Z','#ff9a3c')+cBomb(23,26,11)],
twice:['Двойной заряд','Каждая бомба взрывается дважды за удар.',1,3,'#6d2c4a',cBomb(15,30,12)+cBomb(33,20,10)],
box:['Посылка','На стол добавляются бомба и магнит.',1,2,'#6d2c4a',cr(6,18,36,26,'#b06a35')+cr(4,12,40,9,'#cf8446')+cr(20,12,8,32,'#e2452f')+ca('M24 11Q12-2 12 8Q14 12 24 11Q34 12 36 8Q36-2 24 11','#e2452f')],
spirit:['Дух бара','+2 призрака на стол, пролёт даёт +50 очков вместо +30.',0,2,'#6d2c4a',cf('M8 44V22Q8 4 24 4T40 22V44L34 38L29 44L24 38L19 44L14 38Z','#d9f0ee')+'<circle cx="18" cy="21" r="3.5" fill="#1b2a30"/><circle cx="30" cy="21" r="3.5" fill="#1b2a30"/><ellipse cx="24" cy="30" rx="3" ry="4" fill="#1b2a30"/>'],
tip:['Щедрый хозяин','Заказ сильнее на 3: ×8 вместо ×5.',0,3,'#1f5a6b',cr(8,34,32,8,'#a86a14')+cr(8,26,32,7,'#ffd263')+cr(8,18,32,7,'#f0b52c')+cr(8,10,32,7,'#ffd263')+ca('M24 4V6','#ffd263')],
rush:['Срочный заказ','Первый выполненный заказ даёт +3 к начальному множителю до конца стола.',1,3,'#1f5a6b','<circle cx="24" cy="26" r="18" fill="#e2ab4a"/><circle cx="24" cy="26" r="14" fill="#fff6e0"/>'+cr(20,2,8,6,'#e2ab4a')+ca('M24 17V26L31 30','#d8432f')],
clean:['Чистюля','Трюк «Чисто» сильнее на 2: ×4 вместо ×2.',0,2,'#1f5a6b',cb(20,28,15,'#2f62b8')+cf('M37 2L40 11L48 14L40 17L37 26L34 17L26 14L34 11Z','#ffe39a')],
team:['Командная игра','Трюк «Передача» сильнее на 6: ×9 вместо ×3.',0,2,'#1f5a6b',cb(8,38,7,'#fbf1dc')+cb(23,24,8,'#e3752a')+cb(39,10,8,'#3a9a68')+ca('M30 34H42V26','#ffd263')],
show:['Шоумен','Каждый трюк и заказ дают ещё +50 очков.',0,2,'#1f5a6b',cr(4,34,40,6,'#1d1719')+cr(12,8,24,28,'#1d1719')+cr(12,26,24,6,'#d8432f')+cf('M40 2L42 8L48 10L42 12L40 18L38 12L32 10L38 8Z','#ffe39a')],
coll:['Коллекционер','Каждый новый вид трюка за столом прибавляет +1 к начальному множителю.',1,1,'#1f5a6b','<g stroke="#2a1108" stroke-width="2"><rect x="5" y="12" width="20" height="28" rx="3" fill="#d8432f" transform="rotate(-14 15 26)"/><rect x="14" y="8" width="20" height="28" rx="3" fill="#ffd263"/><rect x="24" y="12" width="20" height="28" rx="3" fill="#7de0b0" transform="rotate(14 34 26)"/></g>'],
batt:['Батарейка','Забитый шар даёт +26 энергии вместо +14.',0,3,'#8a3a22',cr(4,13,36,24,'#fff6e0')+cr(40,20,5,10,'#fff6e0')+cr(8,17,8,16,'#3a9a68')+cr(18,17,8,16,'#3a9a68')+cr(28,17,8,16,'#7de0b0')],
wind:['Второе дыхание','Один раз за удар: энергия кончилась — получаешь ещё 20.',0,3,'#8a3a22',ca('M4 16H28Q36 16 36 10T28 4M4 26H38Q46 26 46 33T38 40M4 36H22Q28 36 28 41T22 46','#bfe8ff')],
start:['Громкий старт','Первый удар за столом: энергии вдвое больше и +3 к множителю.',0,2,'#8a3a22',cf('M28 1L8 27H21L15 47L40 18H26Z','#ffd263')],
aim:['Длинный прицел','Линия прицела показывает лишний отскок и дальше ведёт шар.',0,1,'#8a3a22','<circle cx="24" cy="24" r="16" fill="none" stroke="#fff6e0" stroke-width="4"/>'+ca('M24 2V14M24 34V46M2 24H14M34 24H46','#ffd263')+'<circle cx="24" cy="24" r="3" fill="#e2452f"/>'],
mag:['Магнитные лузы','Лузы притягивают катящиеся рядом шары, но не биток.',1,3,'#8a3a22',ca('M10 40V22A14 14 0 0 1 38 22V40','#e2452f',10)+cr(5,36,10,8,'#fff6e0')+cr(33,36,10,8,'#fff6e0')],
dare:['Азарт','Каждый рискованный удар подряд прибавляет ещё +1 к множителю.',1,2,'#5a2f86',cf('M24 2Q42 20 38 33Q35 46 24 46T10 33Q8 24 17 16Q18 24 23 24Q28 16 24 2Z','#ff6a3c')+cf('M25 24Q34 34 29 41Q24 46 19 41Q15 35 25 24Z','#ffd263')],
safe:['Страховка','Первый биток в лузе за столом не сжигает банк.',1,1,'#5a2f86',cf('M24 3L42 9V24Q42 38 24 46Q6 38 6 24V9Z','#4b8fc4')+cb(24,23,10,'#fbf1dc')],
last:['Последний шанс','Последний удар за столом приносит втрое больше.',1,1,'#5a2f86',cr(9,3,30,5,'#e2ab4a')+cr(9,40,30,5,'#e2ab4a')+cf('M12 8H36L26 24L36 40H12L22 24Z','#fff6e0')+cf('M16 14H32L24 23ZM15 40L24 30L33 40Z','#ff9a3c')],
allin:['Всё или ничего','Забитый шар умножает на 1 больше: ×2,5 вместо ×1,5. Но ударов на 1 меньше.',2,1,'#5a2f86','<circle cx="16" cy="32" r="13" fill="#d8432f"/><circle cx="16" cy="32" r="6" fill="#fff6e0"/><circle cx="32" cy="18" r="13" fill="#1d1719"/><circle cx="32" cy="18" r="6" fill="#ffd263"/>'],
echo:['Эхо','Каждый второй шар за удар умножает счёт дважды.',2,1,'#5a2f86',cb(12,24,8,'#ffd263')+ca('M24 14A14 14 0 0 1 24 34M32 8A22 22 0 0 1 32 40M40 3A30 30 0 0 1 40 45','#d9b8ff')],
jack:['Джекпот','Забил 3 шара за один удар — счёт удара ×4.',2,1,'#5a2f86',cf('M4 12L14 24L24 6L34 24L44 12L40 40H8Z','#ffd263')+cr(8,36,32,6,'#a86a14')+'<circle cx="24" cy="29" r="4" fill="#e2452f"/><circle cx="14" cy="30" r="3" fill="#4b8fc4"/><circle cx="34" cy="30" r="3" fill="#4b8fc4"/>']};
// суперкарты: получаются, когда собраны обе карты из FUSE
Object.assign(CARDS,{
madrail:['Бешеный борт','Каждый отскок даёт +1 к множителю, шары почти не теряют скорость о борта.',3,1,'linear-gradient(135deg,#1d7a4c,#c9a227)',cr(2,2,8,44,'#7de0b0')+cr(38,2,8,44,'#7de0b0')+ca('M12 8L36 15L12 23L36 31L12 39','#fff0a0')+cb(17,40,7,'#d8432f')],
carpet:['Ковровая бомбардировка','Взрыв поджигает соседние шары, и они тоже взрываются. +2 бомбы на стол.',3,1,'linear-gradient(135deg,#8c1f1f,#ff8a2c)',cf('M24 1L28 11L38 5L36 16L47 17L38 24L46 33L35 33L36 45L26 38L18 47L15 36L3 39L9 28L1 20L12 18L9 6L20 12Z','#ffd263')+cBomb(15,28,8)+cBomb(31,22,8)+cBomb(26,37,6)],
hole:['Чёрная дыра','Одна луза затягивает всё, что катится рядом. Она там, куда указывает заказ.',3,1,'linear-gradient(135deg,#2a1260,#1b6f8f)','<circle cx="24" cy="24" r="10" fill="#07030a"/>'+ca('M24 6A18 18 0 0 1 42 24M42 24A18 18 0 0 1 30 41M24 42A18 18 0 0 1 6 24M6 24A18 18 0 0 1 16 8','#b98cff',5)+ca('M24 13A11 11 0 0 1 35 24M24 35A11 11 0 0 1 13 24','#7de0d8',3)],
engine:['Вечный двигатель','Каждый шар в лузе разгоняет остальные и держит энергию ещё 4 секунды.',3,1,'linear-gradient(135deg,#7a2a12,#e2ab4a)',ca('M24 24C14 8 3 14 3 24S14 40 24 24S45 14 45 24S34 40 24 24','#fff0a0',6)+cf('M26 13L18 26H24L21 37L31 22H25Z','#ff6a3c')],
client:['Постоянный клиент','Сразу два заказа. Каждый выполненный даёт +3 к начальному множителю до конца стола, но не больше трёх раз.',3,1,'linear-gradient(135deg,#14606e,#d9a531)',cr(6,5,17,30,'#fff6e0')+cr(25,13,17,30,'#fff6e0')+cb(14,14,5,'#d8432f')+cb(34,22,5,'#4b8fc4')+ca('M10 25L13 29L19 23M29 33L32 37L38 31','#3a9a68',3)],
king:['Король рикошета','Забил шар от борта — ×10. Один раз за удар.',3,1,'linear-gradient(135deg,#4a2280,#d9a531)',cf('M5 14L15 24L24 7L33 24L43 14L40 34H8Z','#ffd263')+cr(4,38,40,7,'#8a4a29')+ca('M12 31L24 37L36 27','#fff6e0',3)+cb(37,25,5,'#d8432f')]});
const FUSE={madrail:['rail','pong'],carpet:['sap','twice'],hole:['wide','mag'],engine:['batt','wind'],client:['tip','rush'],king:['dup','ric']};
// что даёт каждый уровень парной карты
const LV=3,LVT={rail:n=>`Отскок от борта даёт +${5+15*n} очков вместо +5.`,pong:n=>`Каждый ${[4,3,2][n-1]}-й отскок за удар даёт +1 к множителю.`,dup:n=>`Трюк «Дуплет» даёт ×${3+3*n} вместо ×3.`,ric:n=>`Трюк «От борта» даёт ×${3+4*n} вместо ×3.`,sap:n=>`Взрыв бомбы даёт +${50+150*n} очков вместо +50 и бьёт дальше.`,twice:n=>`Каждая бомба взрывается ${['дважды','трижды','четыре раза'][n-1]} за удар.`,wide:n=>['Все лузы становятся шире.','Все лузы становятся ещё шире.','Лузы широченные.'][n-1],mag:n=>`Лузы ${['','сильнее ','очень сильно '][n-1]}притягивают катящиеся рядом шары, но не биток.`,batt:n=>`Забитый шар даёт +${14+12*n} энергии вместо +14.`,wind:n=>`${['Один раз','Дважды','Трижды'][n-1]} за удар: энергия кончилась — получаешь ещё 20.`,tip:n=>`Заказ даёт ×${5+3*n} вместо ×5.`,rush:n=>`${['Первый заказ даёт','Первые 2 заказа дают','Первые 3 заказа дают по'][n-1]} +3 к начальному множителю до конца стола.`};
const PAIR={};for(const k in FUSE){const[a,b]=FUSE[k];PAIR[a]=[b,k];PAIR[b]=[a,k]}
const RAR=['Обычная','Редкая','Легендарная','Суперкарта'];
const has=k=>S.cards[k]||S.fused[k]||0,cardN=()=>Object.keys({...S.cards,...S.fused}).reduce((a,k)=>a+(FUSE[k]?0:has(k)),0);
const cimg=k=>gfx=='pix'&&FACE['c:'+k]?`<img src="${FACE['c:'+k]}" alt="">`:`<svg viewBox="0 0 48 48" aria-hidden="true">${CARDS[k][5]}</svg>`;
const pips=(n,m)=>`<i class="pips">${Array.from({length:m},(_,i)=>`<u class="${i<n?'on':''}"></u>`).join('')}</i>`;
const perk=(k,tag='div',extra='')=>{const c=CARDS[k],n=has(k),up=tag=='button',l=Math.min(c[3],up?n+1:Math.max(1,n)),lab=FUSE[k]?RAR[3]:PAIR[k]?`${pips(up?l:n,LV)}${up&&!n?'Новая карта':`Уровень ${up?`${n} → ${l}`:n||'—'}`}`:`${RAR[c[2]]}${n?` · есть ${n} из ${c[3]}`:c[3]>1?` · до ${c[3]} шт.`:''}`;return`<${tag} class="perk r${c[2]}" ${extra}><span class="art" style="background:${c[4]}">${cimg(k)}</span><span class="tx"><strong>${c[0]}</strong><small>${lab}</small><span>${LVT[k]?LVT[k](l):c[1]}</span>${pairHint(k,up?1:0)}</span></${tag}>`};
const SUP=3,supers=()=>Object.keys(FUSE).filter(k=>S.cards[k]).length,full=()=>supers()>=SUP;
function pairHint(k,add=0){const q=x=>'«'+CARDS[x][0]+'»';if(FUSE[k])return`<em>${q(FUSE[k][0])} + ${q(FUSE[k][1])}, обе 3-го уровня</em>`;if(!PAIR[k]||has(PAIR[k][1]))return'';const[o,z]=PAIR[k];if(full())return has(o)?`<em>Не сольётся: суперкарт уже ${SUP}</em>`:'';
 if(has(o)>=LV&&has(k)+add>=LV)return`<em class="hot">Сольётся с ${q(o)} в ${q(z)}!</em>`;return has(o)?`<em class="hot">Пара к ${q(o)} (${has(o)} ур.). Нужны обе 3-го</em>`:`<em>Прокачай до 3 вместе с ${q(o)} — получишь ${q(z)}</em>`}
function deal(){S.upg=0;const w=[60,30,10];// начатые пары выпадают чаще: иначе прокачать обе половины за вечер почти невозможно
 const out=[],want=full()?[]:Object.keys(PAIR).filter(k=>!S.fused[k]&&has(k)<LV&&(has(k)||has(PAIR[k][0])));
 if(want.length&&Math.random()<.8)out.push(pick(want));
 const pool=Object.keys(CARDS).filter(k=>!FUSE[k]&&!S.fused[k]&&!out.includes(k)&&has(k)<CARDS[k][3]);
 while(out.length<3&&pool.length){let x=Math.random()*pool.reduce((s,k)=>s+w[CARDS[k][2]]/[13,12,3][CARDS[k][2]],0),i=0;for(;i<pool.length-1;i++){x-=w[CARDS[pool[i]][2]]/[13,12,3][CARDS[pool[i]][2]];if(x<0)break}out.push(pool.splice(i,1)[0])}
 S.pick=out}
function gain(k){if(FUSE[k])for(const c of FUSE[k]){S.fused[c]=S.cards[c];delete S.cards[c]}S.cards[k]=has(k)+1;if(FUSE[k]){inc('f:'+k);stat('fuses',Object.keys(FUSE).filter(q=>P.st['f:'+q]).length)}const add=(...a)=>S.deck.push(...a);if(k=='crowd')add('plain','plain','plain','plain','plain');if(k=='carpet')add('bomb','bomb');if(k=='box')add('bomb','magnet');if(k=='spirit')add('ghost','ghost');stat('cards',cardN())}
function cards(){keepRun();show(`<div class="row"><h2>Выбери карту</h2><b>${cardN()+1}-я</b></div>${S.msg?`<p>${S.msg}</p>`:''}<div class="perks deal">${S.pick.map(k=>perk(k,'button',`data-c="${k}"`)).join('')}</div><p class="sm">Карта действует до конца вечера.</p><button class="alt" id="nc">Взять 4 жетона вместо карты</button>`);
 const next=()=>{S.phase='shop';S.pick=null;goals();roll();shop()};
 for(const b of $('card').querySelectorAll('[data-c]'))b.onclick=()=>{wake();const z=take1(b.dataset.c);play('card',{g:.7});z?fusion(z,next):next()};
 $('nc').onclick=()=>{S.money+=4;next()}}
function fusion(k,next){S.phase='shop';S.pick=null;if(next)roll();const[a,b]=FUSE[k],art=(q,c)=>`<span class="art ${c}" style="background:${CARDS[q][4]}">${cimg(q)}</span>`;
 show(`<h2 class="ctr">Слияние!</h2><p class="ctr sm">${full()?`Это последняя суперкарта за вечер: ${SUP} из ${SUP}`:`Суперкарта ${supers()} из ${SUP} за вечер`}</p><div class="fuse">${art(a,'fa')}${art(b,'fb')}<i class="fl"></i>${art(k,'fz')}</div><div class="ctr fd"><strong>${CARDS[k][0]}</strong><p>${CARDS[k][1]}</p>${P.st['f:'+k]==1?`<p class="new">${P.st.fuses>=6?'Стена славы собрана! Хозяин подполья ждёт тебя после шестого стола.':`Новый портрет на стене славы: ${P.st.fuses} из 6`}</p>`:''}</div><button id="fk">Беру!</button>`);
 play('trick',{g:.6,i:4});play('boom',{g:.7,d:calm?0:.62});play('total',{g:.6,i:2,d:calm?.1:.8});$('fk').onclick=()=>{goals();shop()}}
// взял карту: если это вторая половина пары, пара сразу сливается
function take1(k){gain(k);const p=PAIR[k],z=FUSE[k]?k:!full()&&p&&!has(p[1])&&has(k)>=LV&&has(p[0])>=LV?p[1]:null;if(z&&z!=k)gain(z);return z}
// прокачка за жетоны: один уровень за визит к чёрному ходу
const upCost=k=>3+2*has(k),upList=()=>Object.keys(S.cards).filter(k=>!FUSE[k]&&has(k)<CARDS[k][3]);
function upgrade(k){if(S.upg||!upList().includes(k)||S.money<upCost(k))return false;S.money-=upCost(k);S.upg=1;return take1(k)||true}
const mine=()=>{const k=Object.keys(S.cards);return k.length?`<div><p class="sm">Твои карты</p><div class="minis">${k.map(q=>`<span class="art" style="background:${CARDS[q][4]}" title="${CARDS[q][0]}">${cimg(q)}${has(q)>1?`<b>${has(q)}</b>`:''}</span>`).join('')}</div></div>`:''};

/* ---------- расстановки ---------- */
const spiral=(x,y,n,g=24)=>{const o=[[x,y]];for(let q=1;o.length<n;q++)for(let i=0;i<6*q&&o.length<n;i++){const t=i/(6*q)*6.283;o.push([x+Math.cos(t)*g*q,y+Math.sin(t)*g*q])}return o.slice(0,n)};
const arc=(x,y,r,n,t0=0)=>Array.from({length:n},(_,i)=>[x+Math.cos(t0+i/n*6.283)*r,y+Math.sin(t0+i/n*6.283)*r]);
const LAYS={
pock:['Шары у луз',n=>{const o=[],P0=[[32,32,1,1],[W-32,32,-1,1],[28,H/2,1,-.5],[W-28,H/2,-1,-.5],[32,H-32,1,-1],[W-32,H-32,-1,-1]].sort(()=>Math.random()-.5);for(let q=0;o.length<n;q++)for(const[x,y,a,b]of P0){if(o.length>=n)break;const e=q*30;o.push([x+a*(e+rnd(0,14)),y+b*(e+rnd(0,14))])}return o}],
chain:['Цепочка',n=>{const o=[],f=pick([-1,1]),h=rnd(30,70);for(let i=0;i<n;i++){const row=i/11|0,t=(i%11)/(Math.min(n,11)-1||1);o.push([W/2+f*(t-.5)*290,150+row*46+Math.sin(t*6.283)*h])}return o}],
bomb:['Вокруг бомбы',n=>{const o=[[W/2,190]],t=rnd(0,1);o.push(...arc(W/2,190,62,Math.min(6,n-1),t));if(n>7)o.push(...arc(W/2,190,108,Math.min(9,n-7),t));while(o.length<n)o.push([rnd(40,W-40),rnd(330,360)]);return o}],
piles:['Две кучки',n=>{const f=pick([0,1]),k=n>>1;return[...spiral(f?95:265,120,n-k,38),...spiral(f?265:95,255,k,38)]}],
stairs:['Лесенка',n=>{const f=pick([-1,1]);return Array.from({length:n},(_,i)=>{const r=i/8|0,q=i%8;return[W/2+f*(-125+q*36+r*14),(n>16?50:80)+q*34-r*40+(r?0:rnd(-4,4))]})}],
wall:['Стена с дырой',n=>{const g=[1,2,3,4,5,6,7,8].sort(()=>Math.random()-.5)[0],o=[];for(let r=0;o.length<n;r++)for(let i=0;i<10&&o.length<n;i++)if(i!=g&&i!=(g+1)%10)o.push([36+i*32,235-r*44]);return o}],
ring:['Подкова',n=>{const k=Math.min(n,13),f=rnd(-.12,.12),o=Array.from({length:k},(_,i)=>{const t=2.36+f+i/(k-1||1)*4.71;return[W/2+Math.cos(t)*112,195+Math.sin(t)*112]});if(n>k)o.push(...spiral(W/2,195,n-k));return o}],
romb:['Ромб',n=>{const m=Math.ceil(Math.sqrt(n)),g=m<4?56:m<5?42:34,o=[];for(let i=0;i<m;i++)for(let j=0;j<m;j++)o.push([W/2+(i-j)*g*.76,195+(i+j-m+1)*g*.76]);o.sort((a,b)=>Math.hypot(a[0]-W/2,a[1]-195)-Math.hypot(b[0]-W/2,b[1]-195));if(n==7)return o.filter((_,i)=>i!=1&&i!=4);return o.slice(m*m-n)}],
cross:['Крест',n=>{const o=[[W/2,195]],t=pick([0,.785]);for(let q=1;o.length<n&&q<4;q++)for(let i=0;i<4&&o.length<n;i++)o.push([W/2+Math.cos(t+i*1.571)*44*q,195+Math.sin(t+i*1.571)*44*q]);for(let i=0;o.length<n;i++)o.push([W/2+Math.cos(t+.785+i*1.571)*(62+(i>>2)*36),195+Math.sin(t+.785+i*1.571)*(62+(i>>2)*36)]);return o}],
snail:['Улитка',n=>{const o=[];let t=rnd(0,6.28),q=n<10?34:24;for(let i=0;i<n;i++){o.push([W/2+Math.cos(t)*q,190+Math.sin(t)*q]);t+=(n<10?46:33)/q;q+=(n<10?46:33)/q*(n<10?13:7)}return o}],
rain:['Россыпь',n=>{const o=[];for(let i=0;o.length<n&&i<4000;i++){const x=rnd(36,W-36),y=rnd(36,H-190),m=i<2000?52:30;if(o.every(q=>Math.hypot(q[0]-x,q[1]-y)>m))o.push([x,y])}return o}],
pyr:['Пирамида',n=>{const o=[];for(let r=0;o.length<n;r++)for(let q=0;q<=r&&o.length<n;q++)o.push([W/2+(q-r/2)*(R*2+1.5),Math.max(30,175-r*(R*1.75+1.5))]);return o}]};
function rack(){order=order2=null;const c=cue();
 const names=Object.keys(LAYS).filter(k=>k!=S.lay&&!(S.fst&&k=='pyr')&&(k!='bomb'||S.deck.includes('bomb')));
 for(let t=0;t<12;t++){S.lay=pick(names);const d=[...S.deck].sort(()=>Math.random()-.5);if(S.lay=='bomb'){d.splice(d.indexOf('bomb'),1);d.unshift('bomb')}
  balls=c?[c]:[];const fix=S.lay=='pock'||S.lay=='pyr',mir=pick([1,-1]),sx=fix?0:rnd(-18,18),sy=fix?0:rnd(-26,20),j=S.lay=='pyr'?0:2.5,q0=rnd(0,7)|0;LAYS[S.lay][1](d.length).forEach(([x,y],i)=>balls.push(mk(d[i],W/2+(x-W/2)*mir+sx+rnd(-j,j),y+sy+rnd(-j,j),{c:COL[(i+q0)%7]})));for(let k=0;k<40;k++)separate();
  brk=S.lay=='pyr';if(brk||!c||plays().length>0)break}
 S.fst=false;lastLay=S.lay;store.set('luza.lay',lastLay)}

/* ---------- звук: наборы лежат в sounds/*.mp3, по одной дорожке на набор ---------- */
let ac=null,bus=null,mute=store.get('luza.mute')=='1',vol=Math.max(0,Math.min(1,+(store.get('luza.vol')??.8)||0)),voices=0,slo=false;
const semi=n=>Math.pow(2,n/12);
// карта дорожки: звук → [начало, длина, громкость]; начало считается от щелчка-метки, потому что браузеры по-разному сдвигают mp3
const PACKS={
live:{n:'Настоящий бильярд',d:'Живые записи стука шаров, только сочнее. Трюки — быстрая дробь, финал — разбой.',m:{"hit":[[0.1205,0.2208,0.35],[0.3913,0.2084,0.387],[0.6497,0.1872,0.391],[0.8869,0.1952,0.39],[1.1321,0.2189,0.625],[1.401,0.1714,0.672],[1.6225,0.1855,0.643],[1.858,0.1714,0.672],[2.0793,0.2254,0.896],[2.3547,0.186,0.941],[2.5907,0.2112,0.975],[2.8519,0.1907,0.955],[3.0926,0.1954,1.223],[3.338,0.1753,1.268],[3.5633,0.2338,1.211],[3.8471,0.2039,1.23]],"rail":[[4.101,0.2427,0.626],[4.3937,0.2345,0.665],[4.6782,0.2418,0.475],[4.97,0.252,1.023],[5.2719,0.2416,0.837],[5.5635,0.2428,1.101]],"pocket":[[5.8563,0.4597,1.29],[6.366,0.4634,1.29],[6.8794,0.46,1.29]],"cue":[[7.3893,0.2309,0.85]],"boom":[[7.6702,1.3527,1.872]],"trick":[[9.0729,0.333,2.084],[9.4559,0.3997,2.076],[9.9056,0.4649,2.223],[10.4205,0.534,2.02],[11.0045,0.5763,2.097]],"total":[[11.6308,0.7911,1.464],[12.4719,0.9015,1.551],[13.4233,0.9924,2.211],[14.4658,1.1033,2.129]],"chips":[[15.6191,0.3632,1.036]],"card":[[16.0322,0.3091,0.93]],"bad":[[16.3914,0.7185,1.929]],"pop":[[17.1598,0.2113,0.971]],"whoosh":[[17.4212,0.4116,1.1]],"wind":[[17.8827,1.0051,1.412]],"fire":[[18.9379,2.4,0.806]]}},
balls:{n:'Шары и дерево',d:'Стук бильярдных шаров с деревянным призвуком. Трюки и финал — деревянная дробь.',m:{"hit":[[0.1205,0.2065,0.58],[0.377,0.1994,0.606],[0.6264,0.201,0.679],[0.8775,0.21,0.569],[1.1375,0.2035,1.395],[1.391,0.2136,0.962],[1.6546,0.204,1.167],[1.9085,0.2034,0.988],[2.1619,0.1964,1.647],[2.4083,0.2085,1.329],[2.6668,0.2005,1.516],[2.9173,0.2268,1.065],[3.1942,0.2022,1.892],[3.4464,0.2027,2.133],[3.6991,0.2093,1.885],[3.9584,0.2021,1.704]],"rail":[[4.2105,0.2244,0.692],[4.4849,0.2103,0.993],[4.7452,0.2138,0.732],[5.009,0.2114,1.444],[5.2704,0.2265,1.206],[5.5469,0.2074,1.36]],"pocket":[[5.8043,0.4666,1.586],[6.3209,0.4426,1.406],[6.8135,0.4638,1.348]],"cue":[[7.3273,0.2169,1.841]],"boom":[[7.5941,1.3367,2.175]],"trick":[[8.9809,0.3386,2.317],[9.3695,0.4119,2.203],[9.8314,0.4421,1.932],[10.3235,0.5107,2.049],[10.8842,0.5616,2.234]],"total":[[11.4958,0.8451,2.227],[12.3909,0.9329,2.857],[13.3739,1.0372,2.626],[14.4611,1.1458,3.308]],"chips":[[15.6568,0.4063,1.781]],"card":[[16.1131,0.2495,1.36]],"bad":[[16.4127,0.4988,1.931]],"pop":[[16.9615,0.2015,1.872]],"whoosh":[[17.2129,0.4085,1.057]],"wind":[[17.6714,1.0331,1.268]],"fire":[[18.7545,2.4,0.91]]}},
toon:{n:'Мультяшный',d:'«Пок», «бульк», пружинистые борта и немного дерева.',m:{"hit":[[0.1205,0.2076,0.503],[0.3782,0.2006,0.658],[0.6288,0.2075,0.628],[0.8862,0.1785,0.727],[1.1148,0.1861,1.08],[1.3509,0.1651,1.299],[1.566,0.1939,1.005],[1.8099,0.1865,1.324],[2.0464,0.2076,1.684],[2.304,0.1683,1.706],[2.5223,0.1662,1.73],[2.7385,0.182,1.387],[2.9705,0.1808,1.963],[3.2013,0.1866,2.166],[3.4379,0.1819,2.006],[3.6698,0.1986,2.023]],"rail":[[3.9185,0.26,0.827],[4.2285,0.26,0.929],[4.5385,0.26,0.87],[4.8485,0.26,1.651],[5.1585,0.26,1.536],[5.4685,0.26,1.573]],"pocket":[[5.7785,0.4538,0.965],[6.2822,0.4464,1.09],[6.7786,0.4433,1.065]],"cue":[[7.272,0.215,1.966]],"boom":[[7.5369,1.3825,1.814]],"trick":[[8.9694,0.355,1.747],[9.3744,0.4151,2.299],[9.8395,0.4942,1.887],[10.3837,0.5624,1.823],[10.9961,0.6392,1.582]],"total":[[11.6853,0.8009,2.776],[12.5362,0.9512,1.877],[13.5374,1.0347,1.873],[14.6222,1.1669,3.01]],"chips":[[15.8391,0.3498,1.201]],"card":[[16.2389,0.2673,1.18]],"bad":[[16.5562,0.4556,1.499]],"pop":[[17.0617,0.2247,0.88]],"whoosh":[[17.3365,0.4001,1.094]],"wind":[[17.7866,1.0016,1.451]],"fire":[[18.8382,2.4,0.708]]}}};
let pack=PACKS[store.get('luza.pack')]?store.get('luza.pack'):'live';
const raw={},bank={};
const load=k=>raw[k]||(raw[k]=fetch(`sounds/${k}.mp3?v=${window.VER||0}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{raw[k]=null;return null}));
async function ready(k){if(bank[k]||!ac)return bank[k];const a=await load(k);if(!a||bank[k])return bank[k];const b=await new Promise((ok,no)=>{const q=ac.decodeAudioData(a.slice(0),ok,no);if(q&&q.catch)q.catch(no)}).catch(()=>null);if(!b)return null;
 const d=b.getChannelData(0);let i=0;while(i<b.sampleRate*.2&&Math.abs(d[i])<.35)i++;return bank[k]={b,t0:i/b.sampleRate}}
function setBus(){const c=ac.createDynamicsCompressor();c.threshold.value=-12;c.ratio.value=4;c.attack.value=.003;c.release.value=.12;bus={out:ac.createGain()};bus.out.gain.value=vol*GAIN;bus.out.connect(c);c.connect(ac.destination)}
const GAIN=1,setVol=()=>{if(bus)bus.out.gain.value=vol*GAIN};
function wake(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();setBus();ready(pack)}if(ac.state!='running')ac.resume()}catch(e){}}
function play(name,{g=1,r=1,d=0,x=W/2,i=-1,loop=false}={}){if(!loop&&window.onSfx)window.onSfx(name,g);const K=bank[pack];if(mute||!ac||!K||!loop&&voices>30)return null;try{const L=PACKS[pack].m[name],q=i<0?pick(L):L[Math.min(i,L.length-1)],s=ac.createBufferSource(),v=ac.createGain();
 s.buffer=K.b;s.playbackRate.value=r*(slo?.85:1);v.gain.value=g*(loop?1:q[2]);s.connect(v);let o=v;if(ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=Math.max(-.6,Math.min(.6,(x-W/2)/W*1.1));v.connect(o)}o.connect(bus.out);
 const t=K.t0+q[0];if(loop){s.loop=true;s.loopStart=t;s.loopEnd=t+q[1];s.start(ac.currentTime+d,t)}else{s.start(ac.currentTime+d,t,q[1]);voices++;s.onended=()=>voices=Math.max(0,voices-1)}return{s,v}}catch(e){return null}}
let lastH=0,lastR=0;
// четыре силы удара по четыре варианта, громкость между ними плавная; длинная реакция понемногу поднимает тон
const loud=v=>.1+.9*Math.pow(v,.9);
function sHit(v,x,d=0,i=events){const t=ac?ac.currentTime+d:0;if(!d&&t-lastH<.017)return;lastH=t;const q=Math.min(1,v/800),l=Math.max(0,Math.min(3,Math.round(q*4)-1));play('hit',{g:.62*loud(q)/loud((l+1)/4),r:(1+Math.min(i,30)*.005)*rnd(.97,1.03),x,d,i:l*4+(Math.random()*4|0)})}
function sRail(v,x,sp,d=0){const t=ac?ac.currentTime+d:0;if(!d&&t-lastR<.022)return;lastR=t;const q=Math.min(1,v/850),l=q>.6?1:0;play('rail',{g:.55*(.2+.8*q)/(l?.92:.52),r:rnd(.96,1.04),x,d,i:l*3+(Math.random()*3|0)});if(sp)play('pop',{g:.3,r:.8+q*.4,x,d})}
const sTrick=(i,d=0)=>play('trick',{g:.55,i,d});
const sTotal=(v,d=0)=>play('total',{g:.6,i:v<1e3?0:v<2e4?1:v<5e5?2:3,d});
async function demo(){const k=pack;await ready(k);if(pack!=k||!bank[k])return;play('cue',{g:.7});sHit(800,150,.25,0);sHit(420,210,.34,1);sHit(560,120,.42,2);sRail(700,40,0,.56);sHit(300,240,.66,3);sHit(640,200,.8,4);sRail(420,320,0,.92);play('pocket',{g:.8,x:330,d:1.15});sTrick(1,1.75);sTotal(3e4,2.5)}
// треск огня под множителем
let fireS=null;function sFire(l){if(l>1&&!mute&&ac&&!fireS)fireS=play('fire',{g:0,loop:true});if(fireS){fireS.v.gain.setTargetAtTime(mute?0:l>1?.05+.045*Math.min(4,l):0,ac.currentTime,.15);if(l<=1&&fireS.v.gain.value<.004){try{fireS.s.stop()}catch(e){}fireS=null}}}

/* ---------- физика ---------- */
// мелкие цифры (стуки, отскоки, взрывы) почти не растут, соседние складываются в одну, и на столе их не больше девяти.
// крупно пишется только важное: шар в лузе, трюк, итог удара
function pop(x,y,t,c,s){const big=s>=20,kind=big?'big':t[0]=='×'?'mul':'add',same=fx.filter(p=>p.kind==kind),v=kind=='add'?+t.slice(1):0;
 if(!big){const q=same.find(p=>p.c==c&&p.n<15&&p.l>.3&&Math.hypot(p.x-x,p.y-y)<(kind=='mul'?110:62));if(q){q.n++;q.v+=v;q.t=v?'+'+fmt(q.v):t;q.l=Math.max(q.l,.75);q.s=Math.min(20,q.s+.35);return}}
 if(big){const q=same.find(p=>p.c==c&&Math.hypot(p.x-x,p.y-y)<44);if(q)same.splice(same.indexOf(q),1),fx.splice(fx.indexOf(q),1)}
 if(same.length>=(big?6:kind=='mul'?3:6))fx.splice(fx.indexOf(same[0]),1);
 fx.push({x,y,t,c,kind,v,n:1,s:big?Math.min(44,s+Math.min(6,events*.05)):s,l:1})}
// волны от взрывов тоже не копятся
function wave(x,y,l){const q=fx.filter(p=>p.ring);if(q.length>4)fx.splice(fx.indexOf(q[0]),1);fx.push({ring:1,x,y,l})}
function burst(x,y,c,n){const k=P.on.boom,g=c?null:k=='hearts'?HEART:k=='coins'?COIN:null;for(let i=0;i<n&&sparks.length<220;i++){const a=rnd(0,7),v=rnd(40,260);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:c||pick(BOOM[k]),g})}}
function spend(){events++;energy=Math.max(0,energy-1)}
function add(n,x,y){if(energy<=0)return;chips+=n;spend();pop(x,y,'+'+n,'#fff0c9',14)}
function blast(b,n,rad,big){chips+=n;pop(b.x,b.y,'+'+n,'#ffb26b',big?26:19);burst(b.x,b.y,'#ff9a3c',big?30:14);wave(b.x,b.y,big?1:.8);shake=Math.min(14,shake+(big?9:4));if(big)stop=Math.max(stop,.07);play('boom',{g:big?.95:.45,x:b.x,r:big?rnd(.92,1.08):rnd(1.4,1.8)});
 for(const q of balls)if(q!=b){const dx=q.x-b.x,dy=q.y-b.y,d=Math.hypot(dx,dy)||1;if(d<rad){const f=(big?780:430)*(1-d/(rad*1.28))*(q.k=='cue'?(sits(q)?.12:.55):1);q.vx+=dx/d*f;q.vy+=dy/d*f;q.glow=1;if(has('carpet')&&q.k!='cue'&&q.k!='bomb'&&!q.lit){q.lit=true;q.fuse=rnd(.18,.45)}}}}
function kick(b,o,v){ // спецэффект задетого шара
 b.glow=1;
 if(energy<=0)return;
 if(b.k=='bomb'&&!b.used&&b.cd<=0&&v>90){const boom=50+150*has('sap'),far=1+.25*has('sap');b.booms=(b.booms||0)+1;b.used=b.booms>has('twice');b.cd=.3;inc('bombs');blast(b,boom,125*far,1)}
 if(b.k=='magnet'&&b.cd<=0){b.mag=.8;b.cd=1.6;play('wind',{g:.4,x:b.x,r:1.3})}
 if(b.k=='doll'&&b.lv>1&&b.cd<=0&&v>150&&balls.length<45)b.split=true;
}
const COOL={t:1.2,drag:4,m:12,p:1},sits=b=>b.k=='cue'&&(rollT>COOL.t||shotPots>=COOL.p&&rollT>.35);
function step(dt){
 rollT+=dt;if(!sat){const c=cue();if(c&&sits(c)){sat=true;if(Math.hypot(c.vx,c.vy)>60)burst(c.x,c.y,'#bfe8ff',8)}}if(energy<=0&&winds<has('wind')&&rollT<16){winds++;energy=20;play('wind',{g:.5});pop(W/2,H*.3,'Второе дыхание','#bfe8ff',22)}
 if(has('engine')&&rollT-lastPot<4&&energy<12)energy=10;
 const dead=energy<=0||rollT>18+8*has('engine'),fr=(dead?1500:230)*Math.pow(.68,S.mods.oil),drag=Math.pow(dead?.05:.68,dt*Math.pow(.7,S.mods.oil)),f=foe();
 for(const b of balls){
  let v=Math.hypot(b.vx,b.vy);
  if(f.b=='tilt'&&v>25&&!dead&&!sits(b)){b.vx+=Math.cos(S.tilt)*170*(1+.7*f.lv)*dt;b.vy+=Math.sin(S.tilt)*170*(1+.7*f.lv)*dt;v=Math.hypot(b.vx,b.vy)}
  if(v>0){const n=Math.min(1500,Math.max(0,v-fr*dt)*drag)*(sits(b)?Math.exp(-COOL.drag*dt):1);b.vx*=n/v;b.vy*=n/v}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=v*dt/b.r;b.cd-=dt;b.glow=Math.max(0,b.glow-dt*.55);
  if(has('mag')&&b.k!='cue'&&v>15)for(const p of POCK){const dx=p[0]-b.x,dy=p[1]-b.y,d=Math.hypot(dx,dy);if(d<p[2]+26){b.vx+=dx/d*(500+300*has('mag'))*dt;b.vy+=dy/d*(500+300*has('mag'))*dt}}
  if(b.fuse>0){b.fuse-=dt;if(Math.random()<.12)burst(b.x,b.y,'#ffd263',1);if(b.fuse<=0&&energy>0){energy+=2;blast(b,60,95,0)}}
  if(S.hole>=0&&b.k!='cue'&&v>10){const p=POCK[S.hole],dx=p[0]-b.x,dy=p[1]-b.y,d=Math.hypot(dx,dy);if(d<165){const f=1500*(1.05-d/165)*dt;b.vx+=dx/d*f;b.vy+=dy/d*f}}
  if(b.mag>0){b.mag-=dt;for(const q of balls)if(q!=b&&!sits(q)){const dx=b.x-q.x,dy=b.y-q.y,d=Math.hypot(dx,dy);if(d<190&&d>b.r+q.r+2){q.vx+=dx/d*1500*dt;q.vy+=dy/d*1500*dt}}}
 }
 // борта и лузы
 near=false;
 for(const b of [...balls]){
  let mouth=false,inn=-1;
  for(let i=0;i<6;i++){const p=POCK[i],d=Math.hypot(b.x-p[0],b.y-p[1]);if(d<p[2]+3)mouth=true;if(d<p[2]-3)inn=i;if(d<p[2]+26&&d>p[2]&&Math.hypot(b.vx,b.vy)>12)near=true}
  if(b.x<-6||b.x>W+6||b.y<-6||b.y>H+6)if(inn<0){let m=1e9;POCK.forEach((p,i)=>{const d=Math.hypot(b.x-p[0],b.y-p[1]);if(d<m){m=d;inn=i}})}
  if(inn>=0){pocket(b,inn);continue}
  if(mouth)continue;
  const wall=(ax,pos,side)=>{const vk=ax=='x'?'vx':'vy',v=Math.abs(b[vk]);b[ax]=pos;const sp=SPR.indexOf(side)<S.mods.spring;
   b[vk]=(side=='l'||side=='t'?1:-1)*Math.min(1450,v*(sp&&!dead?1.25:has('madrail')&&!dead?.98:.86)+(sp&&!dead&&v>30?90:0));
   if(v>28)sRail(v,b.x,sp&&!dead);
   if(v>28){b.wl=(b.wl||0)+1;if(b.k=='cue'&&!first)preW++}
   if(v>28&&energy>0){rails++;const up=base5?Math.max(1,Math.round(base5*CH.rail)):1;if(has('madrail')){mult+=up;energy+=.5;pop(b.x,b.y+14,'×'+fmt(mult),'#7de0b0',18)}else if(has('pong')&&rails%[4,4,3,2][Math.min(3,has('pong'))]==0){mult+=up;pop(b.x,b.y+14,'×'+fmt(mult),'#7de0b0',18)}b.glow=Math.max(b.glow,.6);if(sp){events++;mult+=up;energy-=.5;pop(b.x,b.y,'×'+fmt(mult),'#7de0b0',16);burst(b.x,b.y,'#7de0b0',4)}else{const n=5+15*has('rail');chips+=n;spend();pop(b.x,b.y,'+'+n,'#ffcfb0',11)}}};
  if(b.x<b.r&&b.vx<0)wall('x',b.r,'l');else if(b.x>W-b.r&&b.vx>0)wall('x',W-b.r,'r');
  if(b.y<b.r&&b.vy<0)wall('y',b.r,'t');else if(b.y>H-b.r&&b.vy>0)wall('y',H-b.r,'b');
 }
 // столкновения
 for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
  const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y,s=a.r+b.r,d2=dx*dx+dy*dy;if(d2>=s*s)continue;
  const d=Math.sqrt(d2)||.01,nx=dx/d,ny=dy/d,g=a.k=='ghost'?a:b.k=='ghost'?b:null;
  if(g){const o=g==a?b:a;if(g.cd<=0&&o.k!='ghost'&&Math.hypot(o.vx,o.vy)>60){g.cd=.35;g.vx=o.vx*.85+rnd(-60,60);g.vy=o.vy*.85+rnd(-60,60);g.glow=o.glow=1;play('whoosh',{g:.3,x:g.x,r:rnd(.9,1.3)});add(30+20*has('spirit'),g.x,g.y)}continue}
  const ma=a.r*a.r*(sits(a)?COOL.m:1),mb=b.r*b.r*(sits(b)?COOL.m:1),o=(s-d)/(ma+mb);a.x-=nx*o*mb;a.y-=ny*o*mb;b.x+=nx*o*ma;b.y+=ny*o*ma;
  const rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rv<=0)continue;
  const J=1.95*rv/(ma+mb);a.vx-=J*mb*nx;a.vy-=J*mb*ny;b.vx+=J*ma*nx;b.vy+=J*ma*ny;
  if(rv>8)for(const[p,q]of[[a,b],[b,a]]){p.hits=(p.hits||0)+1;p.by=q.k=='cue'?'cue':q;if(p.k=='cue'){touched.add(q);first=first||q}}
  if(rv>28){sHit(rv,(a.x+b.x)/2);add(5,(a.x+b.x)/2,(a.y+b.y)/2);kick(a,b,rv);kick(b,a,rv)}
 }
 for(const b of balls.filter(q=>q.split)){b.split=false;const r=b.lv==3?8.6:6.6,v=Math.hypot(b.vx,b.vy),t=Math.atan2(b.vy,b.vx);balls.splice(balls.indexOf(b),1);
  for(const s of[-1,1])balls.push(mk('doll',b.x+Math.cos(t+s*1.57)*r,b.y+Math.sin(t+s*1.57)*r,{r,lv:b.lv-1,ord:b.ord,c:b.c,cd:.16,glow:1,shots:b.shots,vx:Math.cos(t+s*.5)*(v+140),vy:Math.sin(t+s*.5)*(v+140)}));
  burst(b.x,b.y,'#ff7a6b',10);play('pop',{g:.45,x:b.x})}
}
function pocket(b,i){
 const p=POCK[i],isCue=b.k=='cue',gun=CAN.indexOf(i)<S.mods.cannon&&b.shots<2&&energy>0;
 if(!isCue){inc('pots');shotPots++;lastPot=rollT;if(has('engine'))for(const q of balls){const v=Math.hypot(q.vx,q.vy);if(q!=b&&q.k!='cue'&&v>12){const n=Math.min(1100,v*1.35+150);q.vx*=n/v;q.vy*=n/v}}if(shotPots>2)stop=Math.max(stop,.05);
  if(eats(i)&&bites.includes(i)){}else if(eats(i)){bites.push(i);mult=Math.max(1,Math.round(mult/2));if(base5)base5=Math.max(1,Math.round(base5/2));pop(Math.min(W-40,Math.max(40,p[0])),p[1]+(i<2?40:0),'Ням! ÷2','#ff5a4a',26);play('bad',{g:.6,x:p[0]})}
  else{const n=100+60*has('deep'),k=1.5+has('allin')+(i<4?.5*has('corner'):has('side'));chips+=n;if(!hot5&&sharp(b,i)){hot5=true;keyN=shotPots+CH.hot;if(base5)base5=0;pop(W/2,H*.2,'Точно!','#8df0c0',30)}const late=shotPots>keyN;if(late&&!base5)base5=mult;const up=late?Math.max(1,Math.round(base5*CH.pot*k*(has('echo')&&shotPots%2==0?2:1))):0;mult=late?mult+up:Math.ceil(mult*k);if(!late&&has('echo')&&shotPots%2==0){mult=Math.ceil(mult*k);pop(W/2,H*.62,'Эхо!','#d9b8ff',30)}energy=Math.min(400,energy+14+12*has('batt'));eTop=Math.max(eTop,energy);if(!late)judge(b,i);pop(Math.min(W-40,Math.max(40,p[0])),Math.min(H-20,Math.max(30,p[1])),late?'+'+n:`+${n} ×${fmt(k*10)/10}`.replace('.',','),'#ffd263',22);burst(Math.min(W,Math.max(0,p[0])),Math.min(H,Math.max(0,p[1])),0,18);shake=Math.min(14,shake+4);play('pocket',{g:.75,x:p[0],r:semi(Math.min(8,shotPots-1)*.4)})}
 }
 if(gun){b.shots++;const t=Math.atan2(H/2-p[1]+rnd(-120,120),W/2-p[0]);b.x=p[0]+Math.cos(t)*(p[2]+12);b.y=p[1]+Math.sin(t)*(p[2]+12);b.vx=Math.cos(t)*1050;b.vy=Math.sin(t)*1050;b.glow=1;spend();shake=Math.min(14,shake+5);burst(b.x,b.y,'#fff',12);play('boom',{g:.5,r:1.7,x:p[0]});return}
 balls.splice(balls.indexOf(b),1);if(isCue){scratch=true;play('pocket',{g:.6,r:.8,x:p[0]});play('bad',{g:.5,d:.12})}
}
const moving=()=>balls.some(b=>b.vx||b.vy||b.mag>0||b.fuse>0&&energy>0);

/* ---------- ход игры ---------- */
const startM=()=>1+S.heat*(1+has('dare'))+has('coll')*S.seen.length+(S.used?0:3*has('start'))+S.mods.cue+3*(S.rush|0);
// точный удар: шар, в который попал биток (или который толкнул этот шар), сразу ушёл в лузу, ни обо что больше не стукнувшись
const CH={cold:2,hot:5,pot:.1,rail:.01},sharp=(b,i)=>b.shots==0&&!!first&&(b.hits==1&&(b.by=='cue'&&b==first||b.by==first)||b==first&&orders().some(o=>o&&b.ord===o.id&&o.p==i));let hot5=false,keyN=2,base5=0,bites=[],sat=false,payT=0,payA=0,payB=0,stop=0;
function shoot(a,p){if(S.phase!='aim')return;const c=cue();if(!c)return;S.phase='roll';S.shots--;inc('shots');chips=0;sat=false;base5=0;hot5=false;keyN=CH.cold;bites=[];const fs=!S.used;mult=startM();S.used++;payT=0;energy=eTop=Math.round(startE()*(brk?2:1)*(fs?1+has('start'):1));winds=rails=0;isBrk=brk;brk=false;first=null;preW=0;touched=new Set;tricks=[];events=0;rollT=0;lastPot=-9;kinged=false;shotPots=0;scratch=false;near=false;for(const b of balls){b.used=false;b.lit=false;b.fuse=0;b.booms=0;b.shots=0;b.cd=0;b.hits=0;b.wl=0;b.by=null}c.vx=Math.cos(a)*1350*p;c.vy=Math.sin(a)*1350*p;c.glow=1;play('cue',{g:.35+.5*p,x:c.x});hud()}
let note='';
function endShot(){
 let got=chips*mult,plus='';if(has('last')&&S.shots<=0){got*=3;plus+=' Последний шанс: ×3.'}if(has('jack')&&shotPots>=3){got*=4;plus+=' Джекпот: ×4!'}for(const b of balls)b.vx=b.vy=0;
 if(scratch){payA=payB=0;payT=1}
 if(scratch&&has('safe')&&!S.safe){S.safe=true;note='Страховка спасла банк. Счёт за этот удар пропал.';S.heat=0;putCue()}
 else if(scratch){note=S.pot+got>0?`Биток в лузе: ${fmt(S.pot+got)} сгорело.`:'Биток в лузе.';S.pot=0;S.heat=0;S.bs=0;putCue();shake=10}
 else{const q=!shotPots&&S.pot>0&&missQ(),cut=q?Math.floor(S.pot*q[0]):0;S.pot-=cut;S.bs=(S.bs||0)+1;payA=S.pot;S.pot+=got;payB=S.pot;payT=got?1.15:.5;S.heat=shotPots?S.heat+1:0;stat('shot',got);if(S.v==3)stat('s2',got);stat('mult',mult);stat('pots1',shotPots);const fz=!hot5&&shotPots>2&&!isBrk?'Цепочка без точного удара. ':'';note=fz+(tricks.length?tricks.join(', ')+'!':shotPots?'':cut?`Промах! ${q[1][0].toUpperCase()+q[1].slice(1)} банка сгорела: ${fmt(cut)}.`.replace('Половину','Половина'):'Ни одного шара в лузе — множитель риска сброшен.');if(cut){pop(W/2,H*.62,'−'+fmt(cut),'#ff6a5a',30);play('bad',{g:.45})}note+=plus;if(got)sTotal(got);if(got)pop(W/2,H*.72,'+'+fmt(got),'#ffe39a',44)}
 if(foe().b=='steal'&&S.shots>0){let n=0;for(;n<=foe().lv;n++){const t=balls.filter(b=>b.k!='cue');if(t.length<3)break;const b=pick(t);balls.splice(balls.indexOf(b),1);burst(b.x,b.y,'#d9cfc4',12);pop(b.x,b.y,'Стащил!','#ffd9a0',20)}if(n)play('whoosh',{g:.5})}
 if(balls.filter(b=>b.k!='cue').length<2){const swept=balls.length<2;balls=balls.filter(b=>b.k=='cue');if(swept&&!S.swept){S.swept=true;S.money+=2;stat('swept',1);note+=' Стол очищен: +2 жетона!'}rack();pop(W/2,H*.82,LAYS[S.lay][0],'#fff0c9',24)}
 for(let k=0;k<20;k++)separate();
 S.tilt=pick([0,1,2,3])*Math.PI/2;S.phase='aim';if(kingNow()){newRule();S.eat=pick([0,1])}newOrder();if(foe().b=='tilt'||kingNow())paint();
 if(S.shots<=0){if(S.pot)take();else lose()}
 goals();hud();
}
function take(){if(S.phase!='aim'||!S.pot||held())return;S.bs=0;stat('heat',S.heat);goals();S.score+=S.pot;S.pot=0;S.heat=0;note='Забрал. Множитель снова с ×1.';play('chips',{g:.75});
 if(S.score>=foe().t){S.phase='won';hud();setTimeout(won,700)}else if(S.shots<=0)lose();else hud()}
$('take').onclick=()=>{wake();take()};
function lose(){S.phase='over';hud();setTimeout(over,700)}
let runWas='';function keepRun(){const on=['aim','roll','card','shop','won','intro'].includes(S.phase),v=on?JSON.stringify(S):S.phase=='over'?'-':'';if(v&&v!=runWas){runWas=v;store.set('luza.run',v)}}
const takeT=v=>`<small>Забрать</small> ${fmt(v)}`;
function hud(){keepRun();const f=foe();$('who').textContent=f.n;$('goal').textContent=`${fmt(S.score)} / ${fmt(f.t)}`;$('gb').style.width=Math.min(100,S.score/f.t*100)+'%';$('rule').textContent=f.r||`Стол ${S.round+1}. ${LAYS[S.lay]?LAYS[S.lay][0]:'Обычные правила'}.`;$('pic').innerHTML=face(f.a);
 const m=maxS();$('shots').innerHTML=Array.from({length:m},(_,i)=>`<i class="${i<S.shots?'':'off'}"></i>`).join('');$('shots').setAttribute('aria-label','Осталось ударов: '+S.shots);
 const t=$('take');const hl=S.phase=='aim'&&S.pot>0?held():0;t.disabled=!(S.phase=='aim'&&S.pot>0)||hl>0;t.innerHTML=hl?`Ещё ${hl} ${pl(hl,'удар','удара','ударов')}`:S.pot?takeT(S.pot):'Забрать';
 $('pot').textContent=S.phase=='roll'?(S.pot?`На кону ${fmt(S.pot)}`:'Погнали!'):S.pot?(hl?`${note?note+' ':''}Ставка: банк пока у Лиса.`:S.score+S.pot>=f.t?'Этого хватит для победы. Забирай!':`${note?note+' ':''}${S.heat?`Рискнёшь — старт ×${startM()}${missQ()?', промах сожжёт '+missQ()[1]:''}.`:''}`):(P.st.shots||0)<4?'Тяни палец в любом месте экрана, не обязательно от шара.':note||(brk?'Разбой: энергии вдвое больше, трюки не считаются.':order?'Забей подсвеченный шар в подсвеченную лузу.':'Прямого удара нет. Попробуй от борта!');$('hud').classList.toggle('go',S.phase=='roll');$('ms').hidden=!(S.phase=='aim'&&payT<=0&&mult>1);live();fireSize()}
/* ---------- огонь на множителе ---------- */
// пороги множителя: искры, огонёк, пламя, синее, фиолетовое
const FIRE=[[10,24,['#7d1a12','#c93a22','#f07a2c','#ffb84a']],[40,36,['#8c1d10','#e0441f','#ff8f2a','#ffd163']],[200,48,['#a32a0c','#f2541b','#ffa928','#ffe98a']],[2000,58,['#14309c','#1a62e0','#2fa8ff','#a5ecff']],[5e4,68,['#4a16a0','#7a2be0','#c04dff','#f3b8ff']]];
const fcv=$('fire'),fc=fcv.getContext('2d');let fT=0,fH=[0,0],fC=[FIRE[0][2],FIRE[0][2]],embers=[],boxes=[],shown='',punch=0;
const fireLv=m=>{let l=0;for(const f of FIRE)if(m>=f[0])l++;return l};
function fireSize(){const h=$('calc'),d=Math.min(2,window.devicePixelRatio||1);fcv.width=(h.clientWidth+24)*d|0;fcv.height=150*d|0;boxes=[$('mb'),$('cb')].map(b=>({x:b.offsetLeft+12,w:b.offsetWidth}));fit($('mu'),shown||'×1',0);fit($('ch'),fmt(chips),1)}
// огонь считается по точкам: шум ползёт вверх, жар падает с высотой, цвет берётся по жару. fR — текущие цвета, плавно перетекают
const FN=new Float32Array(65536);{let q=9;for(let i=0;i<65536;i++){q=q*16807%2147483647;FN[i]=q/2147483647}}
const noise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const i=a&255,j=(b&255)<<8,k=(a+1)&255,l=((b+1)&255)<<8;return(FN[i+j]*(1-u)+FN[k+j]*u)*(1-v)+(FN[i+l]*(1-u)+FN[k+l]*u)*v};
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const fB=[0,1].map(()=>document.createElement('canvas')),fR=[0,1].map(()=>FIRE[0][2].map(rgb));
// крупные пиксели и ровные цвета. Жар падает от краёв таблички, поэтому огонь обтекает её с боков; завитки даёт двойное искажение шума
function flame(b,H,q,t,pix){const base=97,low=26,z=pix?5:2,side=12,x0=b.x-side,w=b.w+2*side,C=fR[q],o=fB[q],bw=Math.ceil(w/z),up=Math.ceil((base-2)/z),bh=up+Math.ceil(low/z);if(o.width!=bw||o.height!=bh){o.width=bw;o.height=bh}
 const k=o.getContext('2d'),I=k.createImageData(bw,bh),D=I.data,pow=Math.min(1,H/40);
 for(let i=0;i<bw;i++){const x=(i+.5)*z,dx=Math.max(0,side+3-x,x-(w-side-3))/side,mid=1-Math.pow(Math.abs(x/w*2-1),4)*.45,tall=H*1.12*mid*(.5+.85*noise(x*.019+t*.55,t*.85));
  for(let j=0;j<bh;j++){const y=(up-j-.5)*z,v=Math.max(0,y)/Math.max(6,tall);if(v>1.7||1-v*.92-dx*dx*(1.15+.4*(1-pow))+.875<.26)continue;
   const a=noise(x*.03+3,y*.03-t*1.9)-.5,c=noise(x*.045+a*2.4+20,y*.04-t*2.7)-.5,sx=x+(a*34+Math.sin(y*.075-t*5.2+a*5)*7)*Math.min(1.2,v+.15),n=noise(sx*.05,y*.034-t*3.1+c*1.5)*.7+noise(sx*.105+50,y*.07-t*4.6)*.3;
   const f=1-v*.92-dx*dx*(1.15+.4*(1-pow))-sm(base-34,base-4,y)*.9+(n-.5)*(1+.75*Math.min(1,v+.2))+Math.min(0,y)/low*.55;if(f<(pix?.3:.26))continue;
   const p=(j*bw+i)*4,K=C[f>1.02?3:f>.66?2:1];if(pix){D[p]=K[0];D[p+1]=K[1];D[p+2]=K[2];D[p+3]=255}else{const g=sm(.6,.72,f),h=sm(.96,1.08,f);for(let e=0;e<3;e++){const m=C[1][e]+(C[2][e]-C[1][e])*g;D[p+e]=m+(C[3][e]-m)*h}D[p+3]=255*sm(.26,.34,f)}}}
 k.putImageData(I,0,0);fc.imageSmoothingEnabled=!pix;fc.imageSmoothingQuality='high';fc.drawImage(o,x0,base-up*z,bw*z,bh*z)}
function fireStep(dt){fT+=dt;const roll=S.phase=='roll',m=roll?mult:0,l=fireLv(m),win=roll&&chips*mult+S.pot+S.score>=foe().t,over=win?Math.min(16,Math.log10((chips*mult+S.pot+S.score)/foe().t)*6):0,want=[l||win?Math.max(win?30:0,l?FIRE[l-1][1]:0)+over:0,win?Math.max(30,l?FIRE[l-1][1]*.85:0)+over:0];
 if(l)fC[0]=FIRE[l-1][2];if(win)fC[1]=FIRE[Math.max(1,l-1)][2];for(let i=0;i<2;i++){fH[i]+=(want[i]-fH[i])*Math.min(1,dt*(want[i]>fH[i]?7:2.6));const T=fC[i].map(rgb),u=fH[i]<3?1:Math.min(1,dt*5);fR[i].forEach((c,k)=>{for(let e=0;e<3;e++)c[e]+=(T[k][e]-c[e])*u})}
 sFire($('ov').hidden?l:0);punch=Math.max(0,punch-dt*4.5);
 const mu=$('mu'),j=calm?0:Math.max(0,l-1)*.55;mu.style.transform=calm?'':`translate(${rnd(-j,j).toFixed(1)}px,${rnd(-j,j).toFixed(1)}px) scale(${(1+punch*.32).toFixed(3)}) rotate(${(punch*-4).toFixed(1)}deg)`;
 if(fH[0]<1&&fH[1]<1&&!embers.length){if(fcv.dataset.on){fc.setTransform(1,0,0,1,0,0);fc.clearRect(0,0,fcv.width,fcv.height);fcv.dataset.on=''}return}
 fcv.dataset.on='1';const d=fcv.height/150,pix=gfx=='pix';fc.setTransform(d,0,0,d,0,0);fc.clearRect(0,0,fcv.width/d,150);
 boxes.forEach((b,i)=>{if(fH[i]>1)flame(b,fH[i],i,calm?3:3+fT+i*7,pix);if(!calm&&fH[i]>14&&Math.random()<dt*fH[i]*.3&&embers.length<50)embers.push({x:rnd(b.x,b.x+b.w),y:97-fH[i]*rnd(.2,.8),vx:rnd(-14,14),vy:-rnd(30,90),l:1,c:fC[i][1+(Math.random()*2|0)]})});
 for(const e of embers){e.l-=dt*1.5;e.x+=(e.vx+Math.sin(fT*9+e.y)*12)*dt;e.y+=e.vy*dt;fc.globalAlpha=Math.max(0,Math.min(1,e.l*1.5));fc.fillStyle=e.c;if(pix){const z=e.l>.5?4:2;fc.fillRect(Math.round(e.x/2)*2,Math.round(e.y/2)*2,z,z)}else{fc.beginPath();fc.arc(e.x,e.y,.6+e.l*1.5,0,7);fc.fill()}}embers=embers.filter(e=>e.l>0);fc.globalAlpha=1}
const fit=(e,t,i)=>{e.textContent=t;const w=(boxes[i]?.w||90)-(gfx=='pix'?16:i?62:34)-(i&&S.phase=='roll'&&gfx=='pix'?38:0),k=w/(t.length*(gfx=='pix'?15:16.5));e.style.fontSize=k<1?Math.max(.45,k).toFixed(2)+'em':''};
function live(){const t='×'+fmt(mult);if(t!=shown){if(S.phase=='roll'&&shown)punch=Math.min(1.2,punch+.55);shown=t;fit($('mu'),t,0)}fit($('ch'),fmt(chips),1);{const e=Math.min(100,energy/eTop*100)+'%';$('eb').style.width=e;$('eb').style.setProperty('--e',e)}
 if(S.phase=='roll')$('pot').textContent=`За удар: ${fmt(chips*mult)}`+(S.pot?`. На кону ${fmt(S.pot)}`:'')}

function show(h){$('ov').classList.remove('home');$('card').innerHTML=h;$('ov').hidden=false;$('ov').scrollTop=0;for(const c of $('card').querySelectorAll('canvas[data-k]'))icon(c,c.dataset.k);const b=$('card').querySelector('button:not(:disabled)');if(b)b.focus({preventScroll:true})}
const go=()=>{$('ov').hidden=true;cv.focus({preventScroll:true})};
const can=k=>`<canvas data-k="${k}" width="16" height="16"></canvas>`;
// главный экран. later — как продолжить отложенный забег
let later=null;
const scene=()=>`<div class="gal">${HOST.map(port).join('')}</div>`;
function menu(){S.phase='menu';const h=later,n=S.round+1;show(`<div class="top"><span></span>${purse()}</div>${scene()}<div class="ttl"><h1>Подпольная луза</h1>${best?`<p>Рекорд: <b>${best}</b> ${pl(best,'стол','стола','столов')} за вечер</p>`:''}</div><nav>${h?`<button id="go">Продолжить<small>стол ${n}</small></button><button class="alt" id="nw">Новая игра</button>`:'<button id="go">Играть</button>'}<div class="two"><button class="alt" id="wd">Магазин</button><button class="alt" id="rt">Рейтинг</button><button class="alt" id="sb">Настройки</button><button class="alt" id="hw">Как играть</button></div><div class="two small"><button class="alt" id="gl">Задания ${P.done.length}/${GOALS.length}</button><button class="alt" id="wl">Стена славы ${P.st.fuses||0}/6</button></div></nav>`);
 $('ov').classList.add('home');if(document.activeElement)document.activeElement.blur();const fresh1=()=>{wake();later=null;S=fresh();intro()};
 $('go').onclick=()=>{if(!h)return fresh1();wake();later=null;h()};
 if(h){const b=$('nw');b.onclick=()=>{if(S.round&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Точно? Забег сгорит';b.className='red';return}fresh1()}}
 $('wd').onclick=()=>ware('ball',menu);$('rt').onclick=()=>ranks(menu);$('sb').onclick=()=>settings(menu);$('hw').onclick=()=>help(menu);$('gl').onclick=()=>tasks(menu);$('wl').onclick=()=>wall(menu)}
// выйти из-за стола, не теряя забег
function leave(){const ph=S.phase;later=()=>{S.phase=ph;go();hud()};menu()}
const pl=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
function intro(){payT=0;$('take').classList.remove('bump');if(S.round==6&&!S.kg&&P.st.fuses>=6)S.kg=1;S.phase='intro';S.score=S.pot=S.heat=S.bs=0;S.shots=maxS();note='';table();hud();const f=foe();show(`<div class="meet">${port(f.a)}<div><h2>${f.n}</h2><p>«${f.s}»</p><p>${turn()>5&&!kingNow()?`Круг ${foe().c+1}. `:''}Набери за ${S.shots} ${pl(S.shots,'удар','удара','ударов')}</p><b class="goal">${fmt(f.t)}</b></div></div><p><strong>Расстановка.</strong> ${LAYS[S.lay][0]}.</p>${f.r?`<p><strong>Правило хозяина.</strong> ${f.ir||f.r}</p>`:''}${!P.st.shots&&!S.round?`<ul class="how"><li>${can('plain')}<span><b>Точный удар:</b> шар от битка сразу в лузу. Он зажигает цепочку, и ещё 5 шаров умножают счёт</span></li><li>${can('coin')}<span><b>Заказ:</b> подсвеченный шар в подсвеченную лузу, ×5</span></li><li>${can('cue')}<span><b>Забери</b> очки или рискуй дальше. Биток в лузе сжигает банк</span></li></ul>`:''}${mine()}<button id="go">Играть</button>`);$('go').onclick=()=>{wake();S.phase='aim';mult=startM();go();hud()}}
function won(){const pay=5+S.shots+(foe().b?1:0);const gold=1+Math.min(S.round+1,9)+(kingNow()?15:0),kw=kingNow(),f1=kw&&!P.own.includes('ball:king');if(kw){inc('king');if(f1)P.own.push('ball:king')}S.money+=pay;P.coins+=gold;stat('foes',S.round+1);if(S.used<=2)stat('one',1);S.round++;goals();if(S.round>best&&S.v==3){best=S.round;store.set('luza.best',best)}
 S.phase='card';S.msg=`+${pay} ${pl(pay,'жетон','жетона','жетонов')} на вечер и +${cn(gold)} в копилку${S.round==6?(P.st.fuses>=6?'. Все шестеро обыграны! Но в дверях стоит кто-то седьмой.':'. Все шестеро обыграны! Второй круг злее: правила строже.'):turn()%6==0?'. Новый круг, ещё злее.':''}`;deal();if(window.RATE)RATE.push();kw?crown(f1):cards()}
function crown(f1){keepRun();show(`<h2 class="ctr">Подполье твоё</h2><div class="kingwin">${face('rat')}</div><p class="ctr">«Сорок лет за этим столом. Ладно. Ключи на стойке, свет погасишь сам».</p>${f1?`<div class="prize">${can('ball:king')}<span><strong>Биток «Корона»</strong><br>Такой есть только у победителей. Надеть можно в магазине.</span></div>`:`<p class="ctr">Ты обыграл хозяина подполья уже ${P.st.king} ${pl(P.st.king,'раз','раза','раз')}.</p>`}<button id="kk">Играть дальше</button>`);play('trick',{g:.6,i:4});play('total',{g:.7,i:3,d:.3});$('kk').onclick=()=>cards()}
function roll(){const all=[...Object.keys(BALL).filter(()=>S.deck.length<20),...Object.keys(MOD).filter(k=>S.mods[k]<MOD[k][3])];S.offers=all.sort(()=>Math.random()-.5).slice(0,4)}
const item=k=>BALL[k]||MOD[k];
function buy(i){const k=S.offers[i];if(!k||S.money<item(k)[2])return false;S.money-=item(k)[2];if(BALL[k])S.deck.push(k);else S.mods[k]++;S.offers[i]=null;play('chips',{g:.6});return true}
function shop(msg=''){keepRun();show(`<div class="row"><h2>Чёрный ход</h2><span class="purse">${can('chip')}<b>${S.money}</b></span></div>${msg?`<p>${msg}</p>`:''}<div class="shop">${S.offers.map((k,i)=>k?`<button data-i="${i}" ${S.money<item(k)[2]?'disabled':''}>${can(k)}<strong>${item(k)[0]}</strong><span>${item(k)[1]}</span><b>${item(k)[2]} ${pl(item(k)[2],'жетон','жетона','жетонов')}</b></button>`:'<button disabled>Куплено</button>').join('')}</div>${upList().length?`<div><p class="sm">Прокачка карт${S.upg?'. На сегодня всё, приходи после следующего стола.':', один уровень за визит'}</p><div class="ups">${upList().sort((a,b)=>!!PAIR[b]-!!PAIR[a]||has(b)-has(a)).map(k=>`<button class="alt" data-u="${k}" ${S.upg||S.money<upCost(k)?'disabled':''}><span class="art" style="background:${CARDS[k][4]}">${cimg(k)}</span><span><strong>${CARDS[k][0]}</strong>${pips(has(k),CARDS[k][3])}</span><b>${upCost(k)}</b></button>`).join('')}</div></div>`:''}${mine()}<div><p class="sm">Твои шары</p><div class="deck">${S.deck.map(can).join('')}</div></div><div class="row"><button class="alt" id="re" ${S.money<1?'disabled':''}>Другой товар за 1</button><button id="nx">Дальше</button></div><button class="alt" id="hw">Как играть</button>`);$('hw').onclick=()=>help(()=>shop());
 for(const b of $('card').querySelectorAll('[data-i]'))b.onclick=()=>{if(buy(+b.dataset.i))shop()};
 for(const b of $('card').querySelectorAll('[data-u]'))b.onclick=()=>{const k=b.dataset.u,z=upgrade(k);if(!z)return;play('card',{g:.7});goals();z===true?shop(`${CARDS[k][0]}: теперь ${has(k)}-й уровень. ${LVT[k]?LVT[k](has(k)):''}`):fusion(z)};
 $('re').onclick=()=>{S.money--;roll();shop()};$('nx').onclick=intro}
function over(){if(window.RATE)RATE.push();const f=foe();show(`<div class="meet">${port(f.a)}<div><h2>Стол за хозяином</h2><p>${f.n} забирает кий до завтра.</p></div></div><p>Набрано <b>${fmt(S.score)}</b> из <b>${fmt(f.t)}</b>. Пройдено столов: <b>${S.round}</b>, рекорд: <b>${best}</b>.</p>${mine()}<div class="row"><span>В копилке</span>${purse()}</div><button id="go">Ещё вечер</button><button class="alt" id="mm">Главный экран</button>`);later=null;$('mm').onclick=menu;$('go').onclick=()=>{S=fresh();intro()}}

/* ---------- рисование: общее ---------- */
const FELT={green:['#0f3a2c','#175440','#1f7050','#2f8a60','#44a474'],wine:['#3a0f22','#561a30','#75263c','#90354a','#aa4a5c'],blue:['#122a4c','#1a3c69','#255288','#356aa3','#4b85bd'],chess:['#3f2a1c','#5c3d27','#7d5535','#9a6d45','#b88858'],space:['#0d0a22','#15102f','#1e173f','#2a2053','#392c69']};
const CUE={wood:i=>i<3?'#4b8fc4':i<48?'#e3b67c':i%8<4?'#7c2f1f':'#5c2016',candy:i=>i<3?'#fff':(i>>2)%2?'#e2452f':'#fff6e0',bone:i=>i<3?'#c9b79c':i%14<3?'#d9c7a8':'#fff6e0',laser:i=>(i>>1)%2?'#7ffcff':'#ff5ad0'};
const HEART=['.#.#.','#####','#####','.###.','..#..'],COIN=['.##.','####','####','.##.'];
const glyph=(g,a,x,y,c)=>{g.fillStyle=c;a.forEach((r,j)=>[...r].forEach((q,i)=>{if(q=='#')g.fillRect(x+i,y+j,1,1)}))};
function ray(x,y,dx,dy){let t=1e9,h=null,n=null;for(const b of balls){if(b.k=='cue')continue;const ox=b.x-x,oy=b.y-y,p=ox*dx+oy*dy;if(p<=0)continue;const q=ox*ox+oy*oy-p*p,s=(b.r+R)**2;if(q<s){const u=p-Math.sqrt(s-q);if(u<t&&u>-2){t=Math.max(0,u);h=b}}}
 const w=(u,a,b)=>{if(u>0&&u<t){t=u;h=null;n=[a,b]}};if(dx)w(((dx>0?W-R:R)-x)/dx,-1,1);if(dy)w(((dy>0?H-R:R)-y)/dy,1,-1);return{t,h,n}}
/* пиксельная графика */
const PIX=(()=>{
/* ---------- рисование: 1 точка = 2 единицы стола ---------- */
const AW=(W+RL*2)/2,AH=(H+RL*2)/2,A=v=>Math.round((v+RL)/2),tv=$('tx'),tc=tv.getContext('2d');let sc=1;
const bg=document.createElement('canvas');bg.width=AW;bg.height=AH;
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const INK={h:'#4a2413',s:'#f7d9b0',k:'#1b0b0b',p:'#ef8f7b',y:'#ffd263',m:'#a8202a',r:'#e2452f',w:'#fff6e0',g:'#2f7d3b',d:'#17512a',o:'#b06a35',v:'#ff8fc0',b:'#4b8fc4',c:'#7de0d8'};
const ART={
doll11:['','','...hhhhh','..hhssshh','..hsssssh','..sksssks','..psssssp','...ssmss','....sss','.....y'],
doll9:['','...hhh','..hsssh','..ksssk','..psssp','...sss','....y'],
doll7:['','..hhh','..ksk','..sss','...y'],
magnet11:['','','...rrrrr','..rrrrrrr','..rr...rr','..rr...rr','..rr...rr','..ww...ww','..ww...ww'],
bomb11:['','','....rrr','...rrwrr','...rrwrr','...rrwrr','...rrrrr','...rrwrr','....rrr'],
ghost11:['','','','...k...k','...k...k','','....kkk','....kkk'],
plain11:['','','','....www','...wwwww','...wwkww','...wwwww','....www'],
melon11:['...d...d','..d...d...','.d...d...d','.d...d...d','d...d...d','d...d...d','d...d...d','.d...d...d','.d...d...d','..d...d','...d...d'],
eye11:['','..r......','....bbb','...bbbbb','..bbkkkbb','..bbkwkbb','..bbkkkbb','...bbbbb','....bbb','.r......r'],
donut11:['','...y...b','.....c...','..c.ooo','...okkko.y','.b.okkko','...okkko.w','..y.ooo..','.....b..c','...w..y'],
king11:['','','','...y.y.y','...y.y.y','...yyyyy','...yyyyy','...yryry'],
gold11:['','','.....w','.....w','....www','..wwwwwww','....www','.....w','.....w']};
const BODY={bomb:'#2a2024',doll:'#d8432f',magnet:'#5b7f9f',ghost:'#cfeeea',classic:'#fbf1dc',melon:'#4fae4c',eye:'#fff6ee',donut:'#ff8fc0',gold:'#f0b52c',king:'#5a1a5e'};
const spr={};
function sprite(k,col,d){const id=k+col+d;if(spr[id])return spr[id];const c=document.createElement('canvas');c.width=c.height=d+6;const g=c.getContext('2d'),m=(d-1)/2,r2=(d/2)**2-.2,P1=(x,y,q)=>{g.fillStyle=q;g.fillRect(x+3,y+3,1,1)},inn=(x,y)=>(x-m)**2+(y-m)**2<=r2;
 for(let y=0;y<d;y++)for(let x=0;x<d;x++)if(inn(x,y)){const e=!inn(x-1,y)||!inn(x+1,y)||!inn(x,y-1)||!inn(x,y+1),s=x+y-2*m;P1(x,y,e?mix(col,'#1a060c',s<-2?.25:.6):s>m*.8?mix(col,'#3a1030',.28):s<-m*.8?mix(col,'#ffffff',.3):col)}
 (ART[k+d]||[]).forEach((row,y)=>[...row].forEach((q,x)=>{if(INK[q]&&inn(x,y))P1(x,y,INK[q])}));
 P1(Math.round(d*.27),Math.round(d*.2),'#ffffff');
 if(k=='bomb'&&col==BODY.bomb){P1(9,0,'#e8cfa0');P1(10,-1,'#e8cfa0');P1(11,-2,'#ffb03c');P1(12,-2,'#ff6a3c');P1(11,-3,'#fff0a0')}
 return spr[id]=c}
const look=b=>b.k=='cue'?[P.on.ball,BODY[P.on.ball]]:b.k=='bomb'&&b.used?['bomb','#6b5a54']:[b.k,BODY[b.k]||b.c];
function ball(b,al){const d=b.r>10?11:b.r>7?9:7,[k,c]=look(b),x=A(b.x)-(d-1)/2-3,y=A(b.y)-(d-1)/2-3;
 if(b.k!='ghost'){cx.globalAlpha=al*.4;cx.fillStyle='#000';cx.fillRect(x+5,y+d+3,d-3,1);cx.fillRect(x+d+3,y+6,1,d-4);cx.fillRect(x+d+1,y+d+1,2,2)}
 cx.globalAlpha=b.k=='ghost'?al*.75:al;cx.drawImage(sprite(k,c,d),x,y)}
function line(g,x0,y0,x1,y1,w,col){const n=Math.ceil(Math.hypot(x1-x0,y1-y0))||1;for(let i=0;i<=n;i++){const q=typeof col=='function'?col(i,n):col;if(!q)continue;g.fillStyle=q;g.fillRect(Math.round(x0+(x1-x0)*i/n-w/2),Math.round(y0+(y1-y0)*i/n-w/2),w,w)}}
function ring(g,x,y,r,col,w=1,part=1){const n=Math.ceil(r*6.3*part);g.fillStyle=col;for(let i=0;i<n;i++){const t=-1.571+i/r;g.fillRect(Math.round(x+Math.cos(t)*r),Math.round(y+Math.sin(t)*r),w,w)}}
function disc(g,x,y,r,col){g.fillStyle=col;for(let j=-r;j<=r;j++){const h=Math.round(Math.sqrt(Math.max(0,(r+.4)**2-j*j)));g.fillRect(x-h,y+j,h*2+1,1)}}
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function icon(el,k){el.width=el.height=16;const c=el.getContext('2d'),q=(...l)=>{for(const[x,y,w,h,f]of l){c.fillStyle=f;c.fillRect(x,y,w,h)}};
 if(BALL[k])return void c.drawImage(sprite(k,BODY[k]||COL[0],11),0,0);
 const[t,v]=k.split(':');
 if(t=='ball')c.drawImage(sprite(v,BODY[v],11),0,0);
 if(t=='felt'){const f=FELT[v];q([0,0,16,16,'#6b351f'],[2,2,12,12,f[2]],[4,4,6,5,f[3]],[2,12,12,2,f[1]]);if(v=='chess')for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)q([2+i*3,2+j*3,3,3,f[1]]);if(v=='space')q([4,5,1,1,'#fff'],[10,4,1,1,'#ffd263'],[7,9,1,1,'#fff'],[12,11,1,1,'#ff8fc0'],[4,12,1,1,'#7de0d8'])}
 if(t=='cue'&&v)line(c,14,2,2,14,2,i=>CUE[v](i*4));
 if(t=='trail'){if(v=='none')q([4,7,8,2,'#cda98c']);else for(let i=0;i<5;i++)q([1+i*2,12-i*2,1+(i>>1),1+(i>>1),TRAIL[v][i%TRAIL[v].length]]);if(v!='none')c.drawImage(sprite('classic',BODY.classic,7),6,-1)}
 if(t=='boom'){if(v=='hearts')glyph(c,HEART,2,2,'#ff6a8a'),glyph(c,HEART,9,8,'#ff9ab0'),glyph(c,HEART,2,10,'#e2452f');else if(v=='coins')glyph(c,COIN,2,3,'#ffd263'),glyph(c,COIN,10,2,'#f0b52c'),glyph(c,COIN,6,9,'#ffd263');else for(let i=0;i<14;i++){const a=i*.9,r=2+i*.42;q([8+Math.cos(a)*r|0,8+Math.sin(a)*r|0,1+i%2,1+i%2,BOOM[v][i%BOOM[v].length]])}}
 if(k=='coin')disc(c,7,7,6,'#a86a14'),disc(c,7,7,5,'#ffd263'),q([6,4,2,7,'#a86a14'],[4,3,2,1,'#fff']);
 if(k=='chip')disc(c,7,7,6,'#d8432f'),disc(c,7,7,3,'#fff6e0'),q([6,1,3,2,'#fff6e0'],[6,12,3,2,'#fff6e0'],[1,6,2,3,'#fff6e0'],[12,6,2,3,'#fff6e0']);
 if(k=='spring'){q([0,1,4,14,'#8a4a29'],[3,1,1,14,'#5c2f1b']);for(let i=0;i<6;i++)q([i%2?5:7,2+i*2,3,2,'#7de0b0']);q([10,7,5,2,'#fff6e0'],[13,5,1,6,'#fff6e0'],[14,6,1,4,'#fff6e0'])}
 if(k=='cannon'){disc(c,6,9,6,'#e2ab4a');disc(c,6,9,4,'#120607');c.drawImage(sprite('plain',COL[2],7),5,-2)}
 if(k=='oil')disc(c,7,10,5,'#e2ab4a'),q([5,3,5,4,'#e2ab4a'],[6,1,3,2,'#e2ab4a'],[7,0,1,1,'#e2ab4a'],[4,10,1,3,'#fff3d0'],[5,13,2,1,'#fff3d0']);
 if(k=='energy')q([8,0,4,3,'#ffd263'],[6,3,4,3,'#ffd263'],[4,6,8,3,'#ffd263'],[7,9,3,3,'#ffd263'],[5,12,3,3,'#ffd263']);
 if(k=='cue')line(c,14,2,2,14,2,i=>CUE.wood(i*4))}
function paint(){const box=$('tb'),k=Math.min(box.clientWidth/AW,box.clientHeight/AH),d=Math.min(3,window.devicePixelRatio||1);if(k<=0)return;cv.width=AW;cv.height=AH;tv.hidden=false;
 for(const e of[cv,tv]){e.style.width=AW*k+'px';e.style.height=AH*k+'px'}sc=k*d/2;tv.width=AW*k*d|0;tv.height=AH*k*d|0;
 const c=bg.getContext('2d'),f=foe(),dark=f.b=='dark',pal=FELT[P.on.felt],x0=A(0),y0=A(0),x1=A(W),y1=A(H);c.clearRect(0,0,AW,AH);
 // дерево
 const wood=['#8f4f2d','#7d4226','#6b351f','#592a18'];for(let y=0;y<AH;y++)for(let x=0;x<AW;x++){if(Math.min(x,AW-1-x)+Math.min(y,AH-1-y)<5)continue;const side=x<x0||x>=x1,u=side?x:y,v=side?y:x,n=(u*7+(Math.sin(v*.045+u*1.7)*2|0)+99)%4;c.fillStyle=wood[Math.min(3,(n>>1)+(x+y>300?1:0)+(u%5==0?1:0))];c.fillRect(x,y,1,1)}
 // сукно под лампой
 for(let y=y0-4;y<y1+4;y++)for(let x=x0-4;x<x1+4;x++){const q=Math.hypot((x-AW/2)/118,(y-AH*.42)/165);let l=(dark?1.5:4.5)-q*3.2+(BAY[(y&3)*4+(x&3)]-7.5)/16;if(P.on.felt=='chess'&&((x-x0>>4)+(y-y0>>4))%2)l-=1.1;c.fillStyle=pal[Math.max(0,Math.min(4,Math.round(l)))];c.fillRect(x,y,1,1)}
 if(dark){c.fillStyle='#07030a88';c.fillRect(x0-4,y0-4,x1-x0+8,y1-y0+8)}
 if(P.on.felt=='space')for(let i=0;i<90;i++){c.fillStyle=['#fff','#ffd263','#ff8fc0','#7de0d8'][i%4];c.globalAlpha=.35+(i%5)*.12;c.fillRect(x0+i*i*37%(x1-x0),y0+i*i*53%(y1-y0),1,1)}c.globalAlpha=1;
 c.fillStyle='#ffffff26';c.fillRect(x0,A(H-130),x1-x0,1);c.fillRect(A(W/2)-1,A(H-130)-1,3,3);c.fillRect(A(W/2)-1,A(175)-1,3,3);ring(c,A(292),A(392),9,'#00000022');ring(c,A(70),A(262),8,'#00000022');
 const rail=(s,x,y,w,h)=>{const on=SPR.indexOf(s)<S.mods.spring;c.fillStyle=on?'#54c493':pal[0];c.fillRect(x,y,w,h);c.fillStyle=on?'#d8ffec':pal[1];if(on)for(let i=0;i<Math.max(w,h);i++){const z=[0,1,2,3,2,1][i%6];w>h?c.fillRect(x+i,y+z,1,1):c.fillRect(x+z,y+i,1,1)}else w>h?c.fillRect(x,s=='t'?y+3:y,w,1):c.fillRect(s=='l'?x+3:x,y,1,h)};
 const hh=A(H/2),L=hh-y0-24;for(const y of[y0+12,hh+12]){rail('l',x0-4,y,4,L);rail('r',x1,y,4,L)}rail('t',x0+12,y0-4,x1-x0-24,4);rail('b',x0+12,y1,x1-x0-24,4);
 for(const y of[.14,.27,.38,.62,.73,.86])for(const x of[6,AW-7]){const q=A(H*y);c.fillStyle='#f0cf8a';c.fillRect(x,q-2,1,5);c.fillRect(x-1,q-1,3,3)}
 POCK.forEach((p,i)=>{const gun=CAN.indexOf(i)<S.mods.cannon,eat=eats(i),x=A(p[0]),y=A(p[1]),r=p[2]/2|0;disc(c,x,y,r+1,'#2a1008');disc(c,x,y,r,eat?'#c22c33':gun?'#e2452f':'#c98f38');disc(c,x,y,r-2,'#0d0506');if(gun)ring(c,x,y,r-4,'#ffd263');
  if(eat){c.fillStyle='#fff3d8';for(let q=-6;q<=6;q+=3){c.fillRect(x+q,y-9+Math.abs(q)/2|0,2,4);c.fillRect(x+q,y+5-Math.abs(q)/2|0,2,4)}}});
 if(f.b=='tilt'){const dx=Math.round(Math.cos(S.tilt)),dy=Math.round(Math.sin(S.tilt));c.fillStyle='#ffffff30';for(const o of[-22,0,22])for(let i=-14;i<=14;i++){const z=12-Math.abs(i)+o,X=dx?dx*z:i,Y=dy?dy*z:i;c.fillRect(AW/2+X-(dx?2:0)|0,AH/2+Y-(dy?2:0)|0,dx?5:1,dy?5:1)}}
}
function guide(){const c=cue();if(!c)return;let x=c.x,y=c.y,dx=Math.cos(ang),dy=Math.sin(ang);
 const sh=foe().b=='short'?foe().lv:0,far=has('aim');for(let i=0;i<2+far-(sh>0);i++){const r=ray(x,y,dx,dy);if(sh>1&&r.t>110){r.t=110;r.h=r.n=null}const ex=x+dx*r.t,ey=y+dy*r.t;line(cx,A(x),A(y),A(ex),A(ey),1,j=>j%5<2?'#ffffffcc':0);
  if(r.h){ring(cx,A(ex),A(ey),5,'#fff');const nx=r.h.x-ex,ny=r.h.y-ey,l=Math.hypot(nx,ny)||1;line(cx,A(r.h.x),A(r.h.y),A(r.h.x+nx/l*(64+110*far)),A(r.h.y+ny/l*(64+110*far)),2,'#ffd263');break}
  x=ex;y=ey;if(!r.n)break;dx*=r.n[0];dy*=r.n[1]}
 const d=16+pow*62,bx=c.x-Math.cos(ang)*d,by=c.y-Math.sin(ang)*d,ux=Math.cos(ang)*190,uy=Math.sin(ang)*190;line(cx,A(bx)+2,A(by)+3,A(bx-ux)+2,A(by-uy)+3,3,'#0000000c');line(cx,A(bx),A(by),A(bx-ux),A(by-uy),3,CUE[P.on.cue]);
 ring(cx,A(c.x)-.5,A(c.y)-.5,9,pow>.8?'#ff6a4a':'#ffd263',2,pow)}
function draw(){const q=calm?0:shake/2,ox=Math.round(rnd(-q,q)),oy=Math.round(rnd(-q,q));cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=false;cx.globalAlpha=1;cx.clearRect(0,0,AW,AH);cx.setTransform(1,0,0,1,ox,oy);cx.drawImage(bg,0,0);
 const dark=foe().b=='dark',see=[75,48,0][foe().lv],c=cue();
 for(const b of balls){let a=1;if(dark&&b.k!='cue'&&!b.ord)a=Math.max(b.glow,c&&Math.hypot(b.x-c.x,b.y-c.y)<see?.8:.07);
  if(b.mag>0)for(const z of[0,.33,.66])ring(cx,A(b.x),A(b.y),10+75*((b.mag*1.6+z)%1),'#9fd0ff');
  ball(b,Math.min(1,a))}
 cx.globalAlpha=1;if(S.hole>=0){const p=POCK[S.hole],t=calm?0:performance.now()/900;for(const z of[0,.33,.66])ring(cx,A(p[0]),A(p[1]),10+62*(1-(t+z)%1),(z?'#7de0d8':'#b98cff'))}
 for(const o of[order,order2])if(o&&S.phase=='aim'){const q=o.id==1?'#ffd263':'#7de0d8',p=POCK[o.p],t=performance.now()/160|0,x=A(p[0]),y=A(p[1]);ring(cx,x,y,(p[2]/2|0)-2-(calm?0:t%3),q,2);ring(cx,A(o.b.x),A(o.b.y),(o.b.r/2|0)+3+(calm?0:t%2),q)}
 cx.globalAlpha=1;if(S.phase=='aim'&&(aim?aim.on:keys))guide();
 for(const p of sparks){cx.globalAlpha=Math.min(1,p.l*1.6);const x=A(p.x),y=A(p.y);if(p.g)glyph(cx,p.g,x-2,y-2,p.c);else{cx.fillStyle=p.c;const z=p.l>.5?2:1;cx.fillRect(x,y,z,z)}}
 for(const p of fx)if(p.ring){cx.globalAlpha=Math.min(1,p.l*1.8);ring(cx,A(p.x),A(p.y),1+62*(1-p.l),p.l>.6?'#fff0a0':'#ff9a3c',1+(p.l*3|0))}
 cx.globalAlpha=1;
 tc.setTransform(1,0,0,1,0,0);tc.clearRect(0,0,tv.width,tv.height);tc.setTransform(sc,0,0,sc,(RL+ox*2)*sc,(RL+oy*2)*sc);tc.textAlign='center';tc.textBaseline='middle';tc.lineJoin='miter';tc.miterLimit=2;
 for(const p of fx){if(p.ring)continue;tc.globalAlpha=p.l>.25?1:.5;tc.font=`${Math.round(p.s*(p.l>.85?1:.8))}px "Press Start 2P",monospace`;const hw=tc.measureText(p.t).width/2,x=Math.round(Math.max(hw,Math.min(W-hw,p.x))/2)*2,y=Math.round(p.y/2)*2;tc.fillStyle='#1a090b';for(const[i,j]of[[-2,0],[2,0],[0,-2],[0,2],[2,4]])tc.fillText(p.t,x+i,y+j);tc.fillStyle=p.c;tc.fillText(p.t,x,y)}
 tc.globalAlpha=1}
return{icon,paint,draw}})();
/* гладкая графика */
const SOFT=(()=>{
const tv=$('tx');
/* ---------- рисование ---------- */
let sc=1,bg=document.createElement('canvas');
const shad=document.createElement('canvas');shad.width=shad.height=64;{const g=shad.getContext('2d'),q=g.createRadialGradient(32,32,8,32,32,31);q.addColorStop(0,'#000c');q.addColorStop(.55,'#0007');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,64,64)}
const spr=(c,i,r)=>c.drawImage(IM.balls,i*96,0,96,96,-r*1.2,-r*1.2,r*2.4,r*2.4);
let flat=false;
function ball(c,b,alpha=1){const n=IM.balls?b.k=='plain'?COL.indexOf(b.c):b.k=='doll'?8:b.k=='cue'&&P.on.ball=='classic'?7:b.k=='bomb'&&!b.used?9:-1:-1;
 if(IM.balls&&b.k!='ghost'&&!flat){c.globalAlpha=alpha*.8;c.drawImage(shad,b.x-b.r*.95,b.y-b.r*.8,b.r*2.65,b.r*2.65);c.globalAlpha=1}
 if(n<0)return ball0(c,b,alpha);
 c.save();c.translate(b.x,b.y);c.globalAlpha=alpha;if(n==9){const k=b.r*1.14/40.5;c.drawImage(IM.bomb,-48.3*k,-81.6*k,128*k,128*k)}else spr(c,n,b.r);c.restore()}
function ball0(c,b,alpha=1){const r=b.r;c.save();c.translate(b.x,b.y);c.globalAlpha=alpha;
 if(b.k!='ghost'&&!IM.balls){c.fillStyle='#0006';c.beginPath();c.ellipse(r*.25,r*.45,r*1.02,r*.95,0,0,7);c.fill()}
 c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();
 const fill=q=>{c.fillStyle=q;c.fillRect(-r,-r,2*r,2*r)},dot=(x,y,q,col)=>{c.fillStyle=col;c.beginPath();c.arc(x*r,y*r,q*r,0,7);c.fill()};
 if(b.k=='cue'){const v=P.on.ball;
  if(v=='melon'){fill('#4fae4c');c.strokeStyle='#17602c';c.lineWidth=r*.2;for(const q of[-.7,-.25,.25,.7]){c.beginPath();c.moveTo(q*r*.5,-r);c.quadraticCurveTo(q*r*1.9,0,q*r*.5,r);c.stroke()}}
  else if(v=='eye'){fill('#fff6ee');c.strokeStyle='#e2452f';c.lineWidth=r*.07;c.beginPath();c.moveTo(-r*.9,-r*.4);c.lineTo(-r*.5,-r*.25);c.moveTo(r*.9,r*.5);c.lineTo(r*.5,r*.35);c.moveTo(-r*.7,r*.7);c.lineTo(-r*.4,r*.45);c.stroke();dot(0,0,.55,'#4b8fc4');dot(0,0,.28,'#1b0b0b');dot(-.12,-.14,.1,'#fff')}
  else if(v=='donut'){fill('#d99a55');dot(0,0,.86,'#ff8fc0');dot(0,0,.36,'#d99a55');dot(0,0,.27,'#3a1c12');[['#ffe95c',.5,-.4],['#7de0d8',-.6,-.2],['#fff',-.2,.6],['#5ab4ff',.6,.25],['#ffe95c',-.45,.45],['#fff',.1,-.62]].forEach(([q,x,y])=>dot(x,y,.08,q))}
  else if(v=='gold'){fill('#f0b52c');dot(-.15,-.15,.7,'#ffd263');c.fillStyle='#fff6d0';c.beginPath();for(let i=0;i<8;i++){const t=i*.785,q=r*(i%2?.14:.5);c.lineTo(Math.cos(t)*q,Math.sin(t)*q)}c.fill()}
  else if(v=='king'){fill('#4a1450');dot(-.2,-.2,.72,'#6d2475');c.fillStyle='#ffd263';c.beginPath();[[-.55,.34],[-.62,-.3],[-.28,0],[0,-.48],[.28,0],[.62,-.3],[.55,.34]].forEach(([x,y])=>c.lineTo(x*r,y*r));c.fill();dot(0,.14,.1,'#d8432f');dot(-.33,.16,.07,'#d8432f');dot(.33,.16,.07,'#d8432f')}
  else fill('#fbf1dc')}
 else if(b.k=='bomb'){fill(b.used?'#5a4a44':'#1d1719');dot(0,.05,.42,b.used?'#3a2d2a':'#d8432f');c.fillStyle='#fff';c.fillRect(-r*.07,-r*.2,r*.14,r*.3);dot(0,.25,.08,'#fff')}
 else if(b.k=='doll'){fill('#d8432f');dot(0,-.12,.58,'#f7d9b0');c.fillStyle='#4a2413';c.beginPath();c.arc(0,-r*.32,r*.45,Math.PI,0);c.fill();dot(-.2,-.1,.08,'#1b0b0b');dot(.2,-.1,.08,'#1b0b0b');dot(-.33,.08,.12,'#ef8f7b');dot(.33,.08,.12,'#ef8f7b');dot(0,.72,.2,'#ffd263')}
 else if(b.k=='magnet'){fill('#4f6f8c');c.lineWidth=r*.36;c.strokeStyle='#d8432f';c.beginPath();c.arc(0,-r*.05,r*.45,Math.PI,0);c.lineTo(r*.45,r*.3);c.moveTo(-r*.45,-r*.05);c.lineTo(-r*.45,r*.3);c.stroke();c.fillStyle='#fff';c.fillRect(-r*.63,r*.3,r*.36,r*.25);c.fillRect(r*.27,r*.3,r*.36,r*.25)}
 else if(b.k=='ghost'){c.globalAlpha=alpha*.72;fill('#d9f0ee');dot(-.3,-.1,.17,'#1b2a30');dot(.3,-.1,.17,'#1b2a30');dot(0,.35,.15,'#1b2a30')}
 else{fill(b.c);dot(0,0,.45,'#fbf1dc');dot(0,0,.13,b.c)}
 const g=c.createRadialGradient(-r*.25,-r*.3,r*.35,0,0,r*1.02);g.addColorStop(0,'#fff0');g.addColorStop(.7,'#1a060833');g.addColorStop(.93,'#1a060888');g.addColorStop(1,'#1a0608dd');fill(g);c.strokeStyle='#ffffff30';c.lineWidth=r*.14;c.beginPath();c.arc(0,0,r*.8,.5,1.5);c.stroke();c.restore();
 c.fillStyle='#ffffffd0';c.beginPath();c.ellipse(-r*.36,-r*.5,r*.22,r*.13,-.6,0,7);c.fill();
 if(b.k=='bomb'&&!b.used){c.strokeStyle='#e8cfa0';c.lineWidth=r*.16;c.beginPath();c.moveTo(r*.5,-r*.8);c.quadraticCurveTo(r*.9,-r*1.3,r*1.15,-r*.95);c.stroke();c.fillStyle='#ffb03c';c.beginPath();c.arc(r*1.15,-r*.95,r*.24,0,7);c.fill()}
 c.restore()}
const mini=(c,k,x,y,r,col)=>ball(c,mk(k,x,y,{r,c:col||COL[0]}));
const heart=(c,x,y,z,q)=>{c.fillStyle=q;c.beginPath();c.moveTo(x,y+z);c.bezierCurveTo(x-z*2,y-z*.3,x-z*.8,y-z*1.5,x,y-z*.4);c.bezierCurveTo(x+z*.8,y-z*1.5,x+z*2,y-z*.3,x,y+z);c.fill()},coin=(c,x,y,z)=>{c.fillStyle='#a86a14';c.beginPath();c.arc(x,y,z,0,7);c.fill();c.fillStyle='#ffd263';c.beginPath();c.arc(x,y,z*.82,0,7);c.fill();c.fillStyle='#a86a14';c.fillRect(x-z*.12,y-z*.45,z*.24,z*.9)};
const stick=(c,x0,y0,x1,y1,w,v)=>{c.lineCap='round';const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,seg=(a,b,q)=>{c.lineWidth=w;c.strokeStyle=q;c.beginPath();c.moveTo(x0+ux*a,y0+uy*a);c.lineTo(x0+ux*b,y0+uy*b);c.stroke()};
 if(v=='laser'){c.save();c.shadowColor='#ff5ad0';c.shadowBlur=10;seg(0,L,'#ff5ad0');c.restore();c.lineWidth=w*.4;c.strokeStyle='#d8feff';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();return}
 seg(0,L,v=='wood'?'#e3b67c':'#fff6e0');if(v=='candy'){c.lineCap='butt';for(let a=4;a<L;a+=w*2.4)seg(a,Math.min(L,a+w*1.2),'#e2452f')}else if(v=='bone'){c.lineCap='butt';for(let a=12;a<L;a+=26)seg(a,a+3,'#c9b79c')}else seg(L*.48,L,'#7c2f1f');c.lineCap='round';seg(0,3,'#4b8fc4')};
function icon(el,k){flat=true;try{icon0(el,k)}finally{flat=false}}
function icon0(el,k){el.width=el.height=96;const c=el.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,96,96);
 if(BALL[k])return ball(c,mk(k,46,50,{r:k=='bomb'?32:38,c:COL[0]}));
 const[t,v]=k.split(':');
 if(v){if(t=='ball'){const q=P.on.ball;P.on.ball=v;mini(c,'cue',46,48,38);P.on.ball=q}
  if(t=='felt'){const f=FELT[v];c.fillStyle='#6b351f';c.beginPath();c.roundRect(4,4,88,88,12);c.fill();const g=c.createRadialGradient(44,38,4,48,48,50);g.addColorStop(0,f[4]);g.addColorStop(1,f[1]);c.fillStyle=g;c.fillRect(14,14,68,68);if(v=='chess'){c.fillStyle='#2a180e66';for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)c.fillRect(14+i*17,14+j*17,17,17)}if(v=='space')for(let i=0;i<14;i++){c.fillStyle=['#fff','#ffd263','#ff8fc0'][i%3];c.fillRect(17+i*i*37%60,17+i*i*53%60,3,3)}}
  if(t=='cue')stick(c,82,14,14,82,11,v);
  if(t=='trail'){if(v=='none'){c.fillStyle='#cda98c';c.fillRect(24,44,48,8)}else{for(let i=0;i<12;i++){c.fillStyle=TRAIL[v][i%TRAIL[v].length];c.beginPath();c.arc(12+i*4,84-i*4+Math.sin(i*2)*5,3+i*.6,0,7);c.fill()}const q=P.on.ball;P.on.ball='classic';mini(c,'cue',68,30,20);P.on.ball=q}}
  if(t=='boom'){if(v=='hearts')heart(c,30,30,14,'#ff6a8a'),heart(c,66,56,17,'#e2452f'),heart(c,28,74,10,'#ff9ab0');else if(v=='coins')coin(c,30,30,17),coin(c,68,40,15),coin(c,44,72,18);else for(let i=0;i<22;i++){const a=i*.9,z=10+i*1.5;c.fillStyle=BOOM[v][i%BOOM[v].length];c.save();c.translate(48+Math.cos(a)*z,48+Math.sin(a)*z);c.rotate(a);c.fillRect(-4,-3,8,6);c.restore()}}
  return}
 if(k=='coin')return coin(c,48,48,40);
 if(k=='chip'){c.fillStyle='#d8432f';c.beginPath();c.arc(48,48,40,0,7);c.fill();c.strokeStyle='#fff6e0';c.lineWidth=12;c.setLineDash([14,14.6]);c.beginPath();c.arc(48,48,33,0,7);c.stroke();c.setLineDash([]);c.fillStyle='#fff6e0';c.beginPath();c.arc(48,48,17,0,7);c.fill();return}
 c.lineWidth=8;c.lineCap=c.lineJoin='round';
 if(k=='spring'){c.fillStyle='#8a4a29';c.fillRect(6,8,20,80);c.strokeStyle='#7de0b0';c.beginPath();c.moveTo(34,16);for(let i=0;i<5;i++)c.lineTo(i%2?34:52,28+i*12);c.lineTo(34,86);c.stroke();c.strokeStyle='#f6e6c6';c.beginPath();c.moveTo(62,48);c.lineTo(88,48);c.moveTo(78,37);c.lineTo(89,48);c.lineTo(78,59);c.stroke()}
 if(k=='cannon'){c.fillStyle='#e2ab4a';c.beginPath();c.arc(36,60,32,0,7);c.fill();c.fillStyle='#120607';c.beginPath();c.arc(36,60,24,0,7);c.fill();c.save();c.translate(64,30);c.scale(1.5,1.5);ball(c,mk('plain',0,0,{r:13,c:COL[2]}));c.restore()}
 if(k=='oil'){c.fillStyle='#e2ab4a';c.beginPath();c.moveTo(48,8);c.bezierCurveTo(100,70,72,90,48,90);c.bezierCurveTo(24,90,-4,70,48,8);c.fill();c.strokeStyle='#fff3d0';c.lineWidth=6;c.beginPath();c.arc(48,62,16,1.7,3);c.stroke()}
 if(k=='energy'){c.fillStyle='#d8432f';c.beginPath();c.moveTo(56,6);c.lineTo(18,54);c.lineTo(44,54);c.lineTo(36,92);c.lineTo(78,40);c.lineTo(52,40);c.closePath();c.fill()}
 if(k=='cue'){c.lineWidth=11;c.strokeStyle='#b06a35';c.beginPath();c.moveTo(14,84);c.lineTo(50,46);c.stroke();c.lineWidth=8;c.strokeStyle='#f6e6c6';c.beginPath();c.moveTo(50,46);c.lineTo(82,14);c.stroke();c.strokeStyle='#4b8fc4';c.beginPath();c.moveTo(82,14);c.lineTo(84,12);c.stroke()}}
// центры луз на рисунке
const mix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
const PC=[[-6.2,-4.9,19.5],[W+6.2,-4.9,19.5],[-6.2,H+5.2,19.5],[W+6.2,H+5.2,19.5],[-12.5,H/2,17],[W+12.5,H/2,17]];
function table1(c,f,dark){const box=[-RL,-RL,W+RL*2,H+RL*2],F=P.on.felt,FL=FELT[F];c.drawImage(IM.table,...box);
 const tint=(col,a,extra)=>{const t=document.createElement('canvas');t.width=bg.width;t.height=bg.height;const q=t.getContext('2d');q.setTransform(sc,0,0,sc,RL*sc,RL*sc);q.drawImage(IM.felt,...box);q.globalCompositeOperation='multiply';q.fillStyle=col;q.fillRect(...box);q.globalCompositeOperation='source-atop';if(extra)extra(q);q.globalCompositeOperation='destination-in';q.drawImage(IM.felt,...box);c.globalAlpha=a;c.drawImage(t,...box);c.globalAlpha=1};
 if(F!='green'&&IM.felt)tint(mix(FL[3],FL[4],.7),1,q=>{
  if(F=='chess'){q.fillStyle='#00000030';for(let x=0;x<12;x++)for(let y=0;y<18;y++)if((x+y)%2)q.fillRect(x*30,y*30,30,30)}
  if(F=='space')for(let i=0;i<120;i++){q.globalAlpha=.4+(i%5)*.14;q.fillStyle=['#fff','#ffd263','#ff8fc0','#7de0d8'][i%4];q.beginPath();q.arc(i*i*37%W,i*i*53%H,.7+(i%3)*.4,0,7);q.fill()}q.globalAlpha=1});
 if(dark&&IM.felt)tint('#14201d',.9);
 const ln=F=='green'?'#6fc08e':'#ffffff';c.strokeStyle=ln;c.globalAlpha=dark?.12:F=='green'?.5:.22;c.lineWidth=1.7;c.beginPath();c.moveTo(0,H-130);c.lineTo(W,H-130);c.stroke();c.globalAlpha=dark?.08:F=='green'?.38:.16;c.lineWidth=2;c.beginPath();c.arc(292,392,19,0,7);c.stroke();c.globalAlpha=1;
 // борт-батут: светится сама подушка борта
 const rail=(k,x,y,w,h)=>{if(SPR.indexOf(k)>=S.mods.spring)return;c.save();c.shadowColor='#5fffbf';c.shadowBlur=10*sc;c.fillStyle='#46d69acc';c.fillRect(x,y,w,h);c.restore();c.strokeStyle='#e2fff2';c.lineWidth=2;c.lineJoin='round';c.beginPath();const L=w>h;for(let q=4;q<(L?w:h);q+=8){const z=(q/8|0)%2?2:8.5;L?c.lineTo(x+q,y+z):c.lineTo(x+z,y+q)}c.stroke()};
 rail('l',-11,30,10.5,H/2-56);rail('l',-11,H/2+26,10.5,H/2-56);rail('r',W+.5,30,10.5,H/2-56);rail('r',W+.5,H/2+26,10.5,H/2-56);rail('t',30,-11,W-60,10.5);rail('b',30,H+.5,W-60,10.5);
 const wide=has('wide');POCK.forEach((p,i)=>{const[x,y,r0]=PC[i],r=r0+(wide?1.5+1.5*wide:0),gun=CAN.indexOf(i)<S.mods.cannon,eat=eats(i);
  if(wide){const g=c.createRadialGradient(x,y,r*.5,x,y,r);g.addColorStop(0,'#160b07');g.addColorStop(1,'#2a1710');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle='#d9a253';c.lineWidth=2;c.stroke()}
  if(gun||eat){c.save();c.shadowColor=eat?'#ff3b30':'#ff8a2c';c.shadowBlur=8*sc;c.strokeStyle=eat?'#d8322c':'#ff9a3c';c.lineWidth=3.4;c.beginPath();c.arc(x,y,r-1,0,7);c.stroke();c.restore()}
  if(gun){c.strokeStyle='#ffd263';c.lineWidth=2;c.beginPath();c.arc(x,y,r-7,0,7);c.stroke()}
  if(eat){c.fillStyle='#fff3d8';c.strokeStyle='#5a1a14';c.lineWidth=.8;for(let a=0;a<9;a++){const t=a*.698,q=r-1.5;c.beginPath();c.moveTo(x+Math.cos(t-.26)*q,y+Math.sin(t-.26)*q);c.lineTo(x+Math.cos(t+.26)*q,y+Math.sin(t+.26)*q);c.lineTo(x+Math.cos(t)*(q-9),y+Math.sin(t)*(q-9));c.closePath();c.fill();c.stroke()}}});
 if(f.b=='tilt'){c.save();c.translate(W/2,H/2);c.rotate(S.tilt);c.fillStyle='#ffffff26';for(const x of[-50,0,50]){c.beginPath();c.moveTo(x-20,-46);c.lineTo(x+18,0);c.lineTo(x-20,46);c.lineTo(x-4,0);c.fill()}c.restore()}}
function paint(){const box=$('tb');const w=box.clientWidth,h=box.clientHeight,k=Math.min(w/(W+RL*2),h/(H+RL*2)),d=Math.min(3,window.devicePixelRatio||1);if(k<=0)return;tv.hidden=true;
 cv.style.width=(W+RL*2)*k+'px';cv.style.height=(H+RL*2)*k+'px';sc=k*d;cv.width=bg.width=(W+RL*2)*sc|0;cv.height=bg.height=(H+RL*2)*sc|0;
 const c=bg.getContext('2d');c.setTransform(sc,0,0,sc,RL*sc,RL*sc);const f=foe(),dark=f.b=='dark';
 if(IM.table)return table1(c,f,dark);
 let g=c.createLinearGradient(-RL,0,W+RL,H);g.addColorStop(0,'#8a4a29');g.addColorStop(.5,'#6b351f');g.addColorStop(1,'#45200f');c.fillStyle=g;c.beginPath();c.roundRect(-RL,-RL,W+RL*2,H+RL*2,24);c.fill();
 c.strokeStyle='#0002';c.lineWidth=1.5;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-RL+4+i*3,30);c.bezierCurveTo(-RL+8+i*3,180,-RL+i*3,330,-RL+5+i*3,H-30);c.moveTo(W+4+i*3,30);c.bezierCurveTo(W+i*3,200,W+8+i*3,360,W+4+i*3,H-30);c.stroke()}
 const FL=FELT[P.on.felt];g=c.createRadialGradient(W/2,H*.42,30,W/2,H*.45,H*.68);g.addColorStop(0,FL[dark?1:4]);g.addColorStop(.5,FL[dark?0:2]);g.addColorStop(1,FL[0]);c.fillStyle=g;c.fillRect(-7,-7,W+14,H+14);if(dark){c.fillStyle='#04020888';c.fillRect(-7,-7,W+14,H+14)}
 if(P.on.felt=='chess'){c.fillStyle='#00000026';for(let x=0;x<12;x++)for(let y=0;y<18;y++)if((x+y)%2)c.fillRect(x*30,y*30,30,30)}
 if(P.on.felt=='space')for(let i=0;i<110;i++){c.globalAlpha=.35+(i%5)*.14;c.fillStyle=['#fff','#ffd263','#ff8fc0','#7de0d8'][i%4];c.beginPath();c.arc(i*i*37%W,i*i*53%H,.7+(i%3)*.4,0,7);c.fill()}c.globalAlpha=1;
 c.strokeStyle='#ffffff18';c.lineWidth=1.5;c.beginPath();c.moveTo(0,H-130);c.lineTo(W,H-130);c.stroke();c.fillStyle='#ffffff28';c.beginPath();c.arc(W/2,H-130,3,0,7);c.arc(W/2,175,3,0,7);c.fill();
 // следы стаканов
 c.strokeStyle='#0a2c2030';c.lineWidth=3;c.beginPath();c.arc(292,392,19,.3,5.6);c.stroke();c.beginPath();c.arc(70,262,17,2,7.4);c.stroke();
 const rail=(s,x,y,w2,h2)=>{const on=SPR.indexOf(s)<S.mods.spring;c.fillStyle=on?'#54c493':FL[0];c.fillRect(x,y,w2,h2);if(on){c.strokeStyle='#d8ffec';c.lineWidth=2;c.beginPath();const L=w2>h2;for(let q=4;q<(L?w2:h2);q+=8){const z=(q/8|0)%2?1:6;L?c.lineTo(x+q,y+z):c.lineTo(x+z,y+q)}c.stroke()}};
 rail('l',-7,24,7,H/2-48);rail('l',-7,H/2+24,7,H/2-48);rail('r',W,24,7,H/2-48);rail('r',W,H/2+24,7,H/2-48);rail('t',24,-7,W-48,7);rail('b',24,H,W-48,7);
 c.fillStyle='#f0cf8a';for(const y of[.14,.27,.38,.62,.73,.86])for(const x of[-17,W+17]){c.beginPath();c.moveTo(x,H*y-5);c.lineTo(x+3.4,H*y);c.lineTo(x,H*y+5);c.lineTo(x-3.4,H*y);c.fill()}
 POCK.forEach((p,i)=>{const gun=CAN.indexOf(i)<S.mods.cannon,eat=eats(i);c.fillStyle=eat?'#b3262d':gun?'#d8432f':'#c08a35';c.beginPath();c.arc(p[0],p[1],p[2]+1,0,7);c.fill();c.fillStyle='#0d0506';c.beginPath();c.arc(p[0],p[1],p[2]-4,0,7);c.fill();
  if(gun){c.strokeStyle='#ffd263';c.lineWidth=2.5;c.beginPath();c.arc(p[0],p[1],p[2]-9,0,7);c.stroke()}
  if(eat){c.fillStyle='#fff3d8';for(let a=0;a<9;a++){const t=a*.698,q=p[2]-4;c.beginPath();c.moveTo(p[0]+Math.cos(t-.22)*q,p[1]+Math.sin(t-.22)*q);c.lineTo(p[0]+Math.cos(t+.22)*q,p[1]+Math.sin(t+.22)*q);c.lineTo(p[0]+Math.cos(t)*(q-9),p[1]+Math.sin(t)*(q-9));c.fill()}}});
 if(f.b=='tilt'){c.save();c.translate(W/2,H/2);c.rotate(S.tilt);c.fillStyle='#ffffff20';for(const x of[-50,0,50]){c.beginPath();c.moveTo(x-20,-46);c.lineTo(x+18,0);c.lineTo(x-20,46);c.lineTo(x-4,0);c.fill()}c.restore()}
}
function guide(){const c=cue();if(!c)return;let x=c.x,y=c.y,dx=Math.cos(ang),dy=Math.sin(ang);cx.lineWidth=2.6;cx.lineCap='butt';cx.strokeStyle='#d6f2e2a0';
 const sh=foe().b=='short'?foe().lv:0,far=has('aim');for(let i=0;i<2+far-(sh>0);i++){const r=ray(x,y,dx,dy);if(sh>1&&r.t>110){r.t=110;r.h=r.n=null}const ex=x+dx*r.t,ey=y+dy*r.t;cx.beginPath();cx.moveTo(x,y);cx.lineTo(ex,ey);cx.stroke();
  if(r.h){cx.lineWidth=2.2;for(let a=0;a<3;a++){cx.beginPath();cx.arc(ex,ey,R+1,ang+.35+a*2.094,ang+2.1+a*2.094);cx.stroke()}const nx=(r.h.x-ex),ny=(r.h.y-ey),l=Math.hypot(nx,ny)||1;cx.strokeStyle='#ffe08a';cx.lineWidth=3;cx.beginPath();cx.moveTo(r.h.x,r.h.y);cx.lineTo(r.h.x+nx/l*(60+110*far),r.h.y+ny/l*(60+110*far));cx.stroke();break}
  x=ex;y=ey;if(!r.n)break;dx*=r.n[0];dy*=r.n[1]}
 cx.setLineDash([]);
 const d=16+pow*62,bx=c.x-Math.cos(ang)*d,by=c.y-Math.sin(ang)*d;const ux=Math.cos(ang),uy=Math.sin(ang);cx.lineCap='round';cx.lineWidth=7;cx.strokeStyle='#0005';cx.beginPath();cx.moveTo(bx+4,by+6);cx.lineTo(bx-ux*190+4,by-uy*190+6);cx.stroke();stick(cx,bx,by,bx-ux*190,by-uy*190,6,P.on.cue);
 cx.lineWidth=4;cx.strokeStyle=pow>.8?'#ff6a4a':'#ffd263';cx.beginPath();cx.arc(c.x,c.y,R+7,-1.57,-1.57+6.283*pow);cx.stroke()}
function draw(){cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);const q=calm?0:shake;cx.setTransform(sc,0,0,sc,(RL+rnd(-q,q)*.5)*sc,(RL+rnd(-q,q)*.5)*sc);cx.drawImage(bg,-RL,-RL,bg.width/sc,bg.height/sc);
 const dark=foe().b=='dark',see=[75,48,0][foe().lv],c=cue();
 for(const b of balls){let a=1;if(dark&&b.k!='cue'&&!b.ord)a=Math.max(b.glow,c&&Math.hypot(b.x-c.x,b.y-c.y)<see?.8:.07);
  if(b.mag>0){cx.strokeStyle='#9fd0ff88';cx.lineWidth=2;for(const z of[0,.33,.66]){cx.beginPath();cx.arc(b.x,b.y,20+150*((b.mag*1.6+z)%1),0,7);cx.stroke()}}
  ball(cx,b,a)}
 if(S.hole>=0){const p=POCK[S.hole],t=calm?0:performance.now()/900;cx.lineWidth=3;for(const z of[0,.33,.66]){const k=1-(t+z)%1;cx.globalAlpha=.7*(1-k)+.08;cx.strokeStyle=z?'#7de0d8':'#b98cff';cx.beginPath();cx.arc(p[0],p[1],18+140*k,t*6+z*9,t*6+z*9+4.4);cx.stroke()}cx.globalAlpha=1}
 for(const order of orders())if(order&&S.phase=='aim'){const[px,py,pr]=PC[order.p],b=order.b,t=calm?0:performance.now()/1000,z=calm?0:Math.sin(t*5)*1.2,main=order.id==1,q=main?'#ffe49a':'#b8fff0',e=main?'#c98a1e':'#1f8f86',r=b.r+7+z;
  cx.lineCap='round';for(const[w,col]of[[6.5,e+'55'],[4,e],[2.6,q]]){cx.lineWidth=w;cx.strokeStyle=col;for(let a=0;a<4;a++){const m=a*1.5708;cx.beginPath();cx.arc(b.x,b.y,r,m+.24,m+1.33);cx.stroke();cx.beginPath();cx.moveTo(b.x+Math.cos(m)*(r-3.5),b.y+Math.sin(m)*(r-3.5));cx.lineTo(b.x+Math.cos(m)*(r+6),b.y+Math.sin(m)*(r+6));cx.stroke()}
   cx.beginPath();cx.arc(px,py,pr-1+z*.6,0,7);cx.stroke()}cx.lineCap='butt'}
 if(S.phase=='aim'&&(aim?aim.on:keys))guide();
 for(const p of sparks){cx.globalAlpha=Math.max(0,Math.min(1,p.l));if(p.g==HEART)heart(cx,p.x,p.y,5,p.c);else if(p.g)coin(cx,p.x,p.y,5);else{cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,1+2*p.l,0,7);cx.fill()}}
 cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
 for(const p of fx){cx.globalAlpha=Math.min(1,p.l*1.8);if(p.ring){cx.strokeStyle='#ffc27a';cx.lineWidth=8*p.l;cx.beginPath();cx.arc(p.x,p.y,125*(1-p.l),0,7);cx.stroke();continue}
  cx.font=`700 ${p.s*(1+.35*Math.min(1,Math.max(0,p.l-.8)*5))}px Oswald,"Arial Narrow",sans-serif`;const hw=cx.measureText(p.t).width/2,x=Math.max(hw,Math.min(W-hw,p.x));cx.lineWidth=5;cx.strokeStyle='#1a090bcc';cx.strokeText(p.t,x,p.y);cx.fillStyle=p.c;cx.fillText(p.t,x,p.y)}
 cx.globalAlpha=1}
return{icon,paint,draw}})();
let gfx=store.get('luza.gfx')=='pix'?'pix':'soft';
const GR=()=>gfx=='pix'?PIX:SOFT,icon=(e,k)=>GR().icon(e,k),paint=()=>GR().paint(),draw=()=>GR().draw();
function setGfx(g){gfx=g;store.set('luza.gfx',g);document.documentElement.classList.toggle('soft',g=='soft');paint();hud()}
let last=0,acc=0,tt=0;const DT=1/240;
// после удара: очки × множитель пересчитываются в банк, потом таблички показывают старт следующего удара
function payStep(dt){if(payT<=0)return;if(S.phase!='aim'){payT=0;$('take').classList.remove('bump');return}payT-=dt;const b=$('take'),k=Math.min(1,Math.max(0,(1.15-payT)/.75));if(payB>payA&&S.pot==payB&&!held()){b.innerHTML=takeT(payA+(payB-payA)*(1-Math.pow(1-k,3)));b.classList.toggle('bump',k<1)}
 if(payT<=0){b.classList.remove('bump');chips=0;mult=startM();shown='';hud()}}
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(S.phase=='roll'&&$('ov').hidden){let few=0,top=0;for(const b of balls){const v=Math.hypot(b.vx,b.vy);few+=v>12;top=Math.max(top,v)}few=few<=2;const lazy=top<75&&!near&&!balls.some(b=>b.mag>0||b.fuse>0);if(stop>0&&!calm)stop-=dt;else acc+=dt*((slo=near&&few&&!calm)?.35:lazy?2.4:1);while(acc>DT&&S.phase=='roll'){acc-=DT;step(DT);if(!moving()){acc=0;endShot()}}live();
  const c=cue(),T=TRAIL[P.on.trail];if(T&&c&&Math.hypot(c.vx,c.vy)>50&&sparks.length<200)for(let i=0;i<2;i++)sparks.push({x:c.x+rnd(-7,7),y:c.y+rnd(-7,7),vx:rnd(-12,12),vy:rnd(-12,12),l:1,c:T[tt++%(T.length*3)/3|0]})}
 shake=Math.max(0,shake-dt*32);
 for(const p of fx){p.l-=dt*(p.s>40?.7:1.3);if(!p.ring&&!p.hold)p.y-=dt*32}fx=fx.filter(p=>p.l>0);
 for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*(p.g?1.1:2)}sparks=sparks.filter(p=>p.l>0);
 if(S.phase!='roll')slo=false;payStep(dt);edgePow(dt);fireStep(dt);draw();requestAnimationFrame(frame)}

/* ---------- справка ---------- */
const li=(p,t,d)=>`<li>${p}<span><strong>${t}</strong><br>${d}</span></li>`;
const HELP={
goal:['Цель',()=>`<p>Обыграй хозяина стола: набери нужную сумму, пока не кончились удары.</p><ul class="how">${li(can('cue'),'Удар','Поставь палец в любое место экрана, оттяни от цели и отпусти. Чем дальше тянешь, тем сильнее. Упёрся в край экрана — подержи палец там, и сила дорастёт. Передумал — верни палец в кружок. Чувствительность меняется в настройках, кнопка с ползунками. Там же можно начать новую игру.')}${li(can('coin'),'Забрать','Очки за удар лежат в банке. В счёт они идут, только когда нажмёшь «Забрать».')}${li(can('trail:fire'),'Рискнуть','Не забрал и бьёшь дальше? За каждый удар подряд с забитым шаром следующий начинается с множителем на 1 больше. Ничего не забил — множитель риска сгорает, а со второго стола и четверть банка. В каждом новом круге промах дороже.')}${li(can('ball:classic'),'Осторожно, биток','Белый шар в лузе сжигает весь банк. После последнего удара банк забирается сам.')}${li(can('chip'),'Награда','После победы выбираешь карту усиления. Жетоны тратишь у «Чёрного хода» в этом забеге. Монеты копишь на скины.')}</ul>`],
pts:['Очки',()=>`<p>Счёт за удар = <b>очки × множитель</b>. Чем больше множитель, тем сильнее он горит. Загорелись и очки — этого удара хватит, чтобы выиграть стол.</p><ul class="pts">${[['Первые 2 шара за удар','+100 и ×1,5'],['Точный удар','ещё 5 шаров по ×1,5'],['Остальные шары','+100 и +10% к множителю'],['Заказ хозяина','×5'],['Трюк','от ×2 до ×5'],['Взрыв бомбы','+50'],['Пролёт сквозь призрака','+30'],['Стук шаров или отскок','+5'],['Отскок от борта-батута','+1 к множителю'],['Шар в зубастой лузе','множитель вдвое меньше, раз за удар']].map(([a,b])=>`<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul><p>Стуки, отскоки и взрывы тратят энергию. Кончилась — шары быстро встают. Каждый забитый шар добавляет <b>14</b> энергии, так что реакцию надо кормить точными ударами.</p><p class="sm">Если шары стоят пирамидой, первый удар — разбой: энергии вдвое больше, но заказа и трюков нет.</p>`],
tr:['Трюки',()=>`<p><b>Точный удар</b> — шар, который задел биток, сразу упал в лузу, больше ни обо что не стукнувшись. От борта и передача тоже считаются, и заказ, если биток задел его первым. Точный удар зажигает цепочку: ещё 5 шаров умножают счёт и дают трюки. Без него так делают только первые два.</p><p>Трюки перемножаются. Заказ и «Чисто» вместе дают ×${TK['Заказ']()*TK['Чисто']()}.</p><ul class="pts">${[['Заказ. Подсвеченный шар в подсвеченную лузу'],['Чисто. Биток задел только этот шар, и тот сразу упал в лузу'],['Дуплет. Шар после удара битка отскочил от борта и упал'],['От борта. Биток сначала коснулся борта, потом забил'],['Передача. Первый шар толкнул второй, и второй упал'],['Пара. Два шара за удар'],['Хет-трик. Три шара за удар'],['Чистка. Пять шаров за удар'],['Король. Любой шар от борта, если есть карта «Король рикошета»']].map(([a])=>{const[n,d]=a.split('. '),b=TK[n]();return`<li><span><strong>${n}</strong><br>${d}</span><b>×${b}</b></li>`}).join('')}</ul>`],
cards:['Карты',()=>`<p>После каждого выигранного стола бери одну карту из трёх. Она работает до конца вечера, повторы складываются. У тебя: <b>${cardN()}</b>.</p><p><strong>Слияния.</strong> У парных карт три уровня. Бери такую карту снова или прокачивай её за жетоны у «Чёрного хода». Когда обе карты пары дойдут до третьего уровня, они сольются в суперкарту. Эффекты обеих сохранятся. За вечер можно собрать не больше трёх суперкарт, так что выбирай, какие.</p><div class="perks">${Object.keys(CARDS).sort((a,b)=>!!S.cards[b]-!!S.cards[a]||!!FUSE[b]-!!FUSE[a]||CARDS[a][2]-CARDS[b][2]).map(k=>perk(k,'div',has(k)?'data-own':'')).join('')}</div>`],
combo:['Комбо',()=>`<p>Предметы усиливают друг друга. Вот что работает вместе:</p><ul class="how">${li(can('doll'),'Матрёшка + луза-пушка','Осколков много, и каждый может залететь в лузу несколько раз. Каждый раз ×1,5.')}${li(can('magnet'),'Магнит + бомба','Магнит собирает толпу, бомба её расшвыривает.')}${li(can('spring'),'Борт-батут + масло','Шары долго не тормозят, а каждый отскок от батута даёт +1 к множителю.')}${li(can('cannon'),'Луза-пушка + риск','Пушка выстрелит и битком, так что банк уцелеет. Но не больше двух раз за удар.')}${li(can('energy'),'Много шаров + Вторая смена','Больше шаров долетит до луз, а каждый забитый снова кормит реакцию.')}</ul>`],
balls:['Шары',()=>`<ul class="how">${li(can('ball:classic'),'Биток','Им ты бьёшь. Забил шар или прошла секунда с небольшим — биток тормозит и тяжелеет, чтобы цепная реакция не утащила его в лузу. Но в начале удара он летит свободно, так что целься с умом.')}${Object.entries(BALL).map(([k,v])=>li(can(k),v[0],HB[k]||v[1])).join('')}</ul><p class="sm">Шары каждый раз стоят по-разному: у луз, цепочкой, вокруг бомбы, стеной, ромбом, крестом и ещё шестью способами. В новой игре расстановка всегда другая. Когда остаётся меньше двух, выставляется новая расстановка. Забил все до одного — получаешь 2 жетона, один раз за стол.</p>`],
table:['Стол',()=>`<p>Улучшения из «Чёрного хода» действуют до конца забега.</p><ul class="how">${Object.entries(MOD).map(([k,v])=>li(can(k),`${v[0]} · ${S.mods[k]} из ${v[3]}`,HM[k]||v[1])).join('')}</ul>`],
foes:['Хозяева',()=>`<ul class="how">${FOES.map(f=>li(face(f.a),f.n,f.r.map((x,i)=>x?(i?`<b>Круг ${i+1}.</b> `:'')+x:'Обычные правила.').join('<br>'))).join('')}</ul>${P.st.fuses>=6?`<ul class="how">${li(face('rat'),KING.n,KING.ir)}</ul>`:''}<p class="sm">${P.st.fuses>=6?'Хозяин подполья садится играть после шестого стола. Потом':'Собери все шесть суперкарт, и после шестого стола придёт хозяин подполья. А пока после шестого'} начинается второй круг: хозяева те же, но суммы намного больше, а правила строже.</p>`]};
const HB={plain:'Без сюрпризов: стучит, отскакивает и падает в лузы.',bomb:'От удара взрывается и расшвыривает соседей. +50 очков, один взрыв за удар.',magnet:'Если его задеть, почти секунду тянет к себе шары поблизости.',ghost:'Шары пролетают сквозь него, а он летит следом. +30 очков за пролёт.'};
const HM={cannon:'Луза стреляет шаром обратно, до двух раз за удар. Даже битком!'};
let hTab='goal';
function help(back){show(`<div class="row"><h2>Как играть</h2><button class="alt" id="x" aria-label="Закрыть справку">×</button></div><div class="tabs six">${Object.keys(HELP).map(k=>`<button class="${k==hTab?'':'alt'}" data-h="${k}" aria-pressed="${k==hTab}">${HELP[k][0]}</button>`).join('')}</div>${HELP[hTab][1]()}<button id="bk">${back==go?'Вернуться к столу':'Назад'}</button>`);
 for(const b of $('card').querySelectorAll('[data-h]'))b.onclick=()=>{hTab=b.dataset.h;help(back)};$('bk').onclick=$('x').onclick=back;$('card').querySelector(`[data-h=${hTab}]`).focus({preventScroll:true})}
$('hp').onclick=()=>{if(S.phase=='aim'||S.phase=='roll'){aim=null;showPull();help(go)}};

/* ---------- настройки ---------- */
const SENS=[[.12,'Очень плавно','Для точных ударов. Прицел поворачивается еле-еле.'],[.28,'Плавно','Дрожь пальца почти не сбивает прицел.'],[.5,'Средне','Золотая середина.'],[.8,'Быстро','Прицел поворачивается почти вслед за пальцем.'],[1,'Без сглаживания','Прицел точно повторяет палец, как было раньше.']];
let sens=Math.max(0,Math.min(4,Math.round(+(store.get('luza.sens')??1))||0));
function sounds(back){show(`<div class="row"><h2>Звуки</h2><button class="alt" id="x" aria-label="Закрыть звуки">×</button></div><p>Нажми на набор, чтобы послушать и выбрать.</p><div class="packs">${Object.entries(PACKS).map(([k,p])=>`<button data-p="${k}" class="pack${k==pack?' on':''}" aria-pressed="${k==pack}"><strong>${p.n}</strong><span>${p.d}</span></button>`).join('')}</div><label for="vol">Громкость: <b id="vn"></b></label><input type="range" id="vol" min="0" max="100" step="5" value="${mute?0:Math.round(vol*100)}"><button id="bk">Назад</button>`);
 const i=$('vol'),up=()=>{$('vn').textContent=+i.value?i.value+'%':'без звука'};up();
 i.oninput=()=>{vol=i.value/100;mute=!vol;store.set('luza.vol',vol);store.set('luza.mute',mute?'1':'0');wake();setVol();up()};i.onchange=()=>play('trick',{g:.55});
 for(const b of $('card').querySelectorAll('[data-p]'))b.onclick=()=>{pack=b.dataset.p;store.set('luza.pack',pack);if(mute){mute=false;vol=vol||.8;store.set('luza.vol',vol);store.set('luza.mute','0');i.value=Math.round(vol*100);up()}wake();setVol();for(const q of $('card').querySelectorAll('[data-p]')){q.classList.toggle('on',q==b);q.setAttribute('aria-pressed',q==b)}demo()};
 $('bk').onclick=$('x').onclick=back}
function restart(){wake();aim=null;showPull();S=fresh();intro();S.phase='aim';go();hud();play('card',{g:.7})}
function settings(back){show(`<div class="row"><h2>Настройки</h2><button class="alt" id="x" aria-label="Закрыть настройки">×</button></div><label for="sens">Чувствительность прицела: <b id="sn"></b></label><input type="range" id="sens" min="0" max="4" step="1" value="${sens}"><p class="sm" id="sd" style="min-height:42px"></p><p>Тянуть можно с любого места экрана. Тянешь назад — меняется сила. Ведёшь вбок — поворачивается кий. Быстрое движение вбок поворачивает его сразу далеко.</p><button class="alt" id="snd"></button><button class="alt" id="gx">Графика: ${gfx=='pix'?'пиксельная':'обычная'}</button>${window.buzzBtn?window.buzzBtn():''}${back==go?'<button class="red" id="ng">Новая игра</button><button class="alt" id="mm">Главный экран</button>':''}<button id="bk">${back==go?'Вернуться к столу':'Назад'}</button>`);
 const i=$('sens'),up=()=>{sens=+i.value;$('sn').textContent=SENS[sens][1];$('sd').textContent=SENS[sens][2];i.setAttribute('aria-valuetext',SENS[sens][1])},sn=()=>{$('snd').textContent='Звуки: '+(mute?'выключены':PACKS[pack].n)};
 up();sn();i.oninput=()=>{up();store.set('luza.sens',sens)};$('gx').onclick=()=>{setGfx(gfx=='pix'?'soft':'pix');settings(back)};$('snd').onclick=()=>sounds(()=>settings(back));
 // на первом столе терять нечего — начинаем сразу, дальше просим второе нажатие
 if($('mm'))$('mm').onclick=leave;if(window.buzzWire)window.buzzWire();const ng=$('ng');if(ng)ng.onclick=()=>{if(S.round&&!ng.dataset.sure){ng.dataset.sure=1;ng.textContent='Точно? Карты и жетоны сгорят';return}restart()};$('bk').onclick=$('x').onclick=back}
$('st').onclick=()=>{if(S.phase=='aim'||S.phase=='roll'){aim=null;showPull();settings(go)}};

/* ---------- управление ---------- */
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Сдвиг пальца делим на «вдоль кия» (сила) и «поперёк» (поворот). Пока палец в основном тянет назад, боковая дрожь гасится.
function drag(e){if(!aim)return;const dx=aim.x-e.clientX,dy=aim.y-e.clientY,l=Math.hypot(dx,dy),was=aim.on;aim.on=l>14;aim.cx=e.clientX;aim.cy=e.clientY;aim.edge=e.clientX<10||e.clientX>innerWidth-10||e.clientY<10||e.clientY>innerHeight-10;if(!aim.on)return showPull();
 const T=Math.atan2(dy,dx),now=e.timeStamp,k=SENS[sens][0];aim.base=.12+(l-14)/130;pow=Math.min(1,aim.base+aim.ex);
 if(!was||l<26||k==1)ang=T;
 else{const d=wrap(T-aim.t),side=Math.abs(d)*l,pull=Math.abs(l-aim.l);aim.s=aim.s*.75+side;aim.p=aim.p*.75+pull;
  const turn=aim.s/(aim.s+aim.p+.01),gate=Math.min(1,Math.max(0,(turn-.3)/.4)),v=side/Math.max(4,now-aim.n),fast=Math.min(1,Math.max(0,(v-.45)/.9));
  ang+=d*gate*(k+(1-k)*fast)}
 aim.t=T;aim.l=l;aim.n=now;showPull()}
// палец упёрся в край экрана — сила продолжает расти, пока он там; отвёл от края — вернулась к обычной
function edgePow(dt){if(!aim||!aim.on)return;const was=aim.ex;aim.ex=aim.edge?Math.min(1,aim.ex+dt*.8):Math.max(0,aim.ex-dt*2.5);if(aim.ex!=was){pow=Math.min(1,aim.base+aim.ex);showPull()}}
// кружок там, где палец начал, и линия к пальцу: видно, что шар трогать не нужно
function showPull(){const p=$('pull');if(!aim||S.phase!='aim'){p.hidden=true;return}p.hidden=false;const dx=aim.cx-aim.x,dy=aim.cy-aim.y;p.style.transform=`translate(${aim.x}px,${aim.y}px)`;p.style.setProperty('--c',aim.on?(pow>.8?'#ff6a4a':'#ffd263'):'#fff6e0');const l=p.lastElementChild;l.style.width=Math.max(0,Math.hypot(dx,dy)-22)+'px';l.style.transform=`rotate(${Math.atan2(dy,dx)}rad) translate(22px,-50%)`}

const app=$('app');
app.addEventListener('pointerdown',e=>{if(S.phase!='aim'||aim||e.button||e.target.closest('button'))return;e.preventDefault();wake();keys=false;cv.focus({preventScroll:true});aim={x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,id:e.pointerId,on:false,t:0,l:0,n:0,s:0,p:0,ex:0,base:0,edge:false};try{app.setPointerCapture(e.pointerId)}catch(_){}showPull()});
app.addEventListener('pointermove',e=>{if(aim&&e.pointerId==aim.id)drag(e)});
app.addEventListener('pointerup',e=>{if(!aim||e.pointerId!=aim.id)return;const a=aim;aim=null;showPull();if(a.on)shoot(ang,pow)});
app.addEventListener('pointercancel',e=>{if(aim&&e.pointerId==aim.id){aim=null;showPull()}});
cv.addEventListener('keydown',e=>{if(S.phase!='aim')return;const k=e.key,s=e.shiftKey?.005:.03;if(k=='ArrowLeft')ang-=s;else if(k=='ArrowRight')ang+=s;else if(k=='ArrowUp')pow=Math.min(1,pow+.05);else if(k=='ArrowDown')pow=Math.max(.12,pow-.05);else if(k==' '){e.preventDefault();wake();keys=false;return shoot(ang,pow)}else return;e.preventDefault();keys=true});
addEventListener('resize',()=>requestAnimationFrame(()=>{paint();fireSize()}));document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestAnimationFrame(()=>{paint();fireSize()})});
const ro=new ResizeObserver(()=>{paint();fireSize()});ro.observe($('tb'));
function start(){upd();if(!store.get('luza.profile'))save();document.documentElement.classList.toggle('soft',gfx=='soft');let d=null;try{const v=store.get('luza.run');if(v&&v!='-')d=JSON.parse(v)}catch(e){}
 if(d&&d.deck&&d.v==3&&!['menu','over'].includes(d.phase)){S={...fresh(),...d};const ph=S.phase;S.shots=Math.min(S.shots,maxS());const u=S.used,q=S.rush;table();S.used=u;S.rush=q|0;hud();
  later=()=>{S.phase=ph;if(ph=='card'&&S.pick)cards();else if(ph=='shop')shop();else if(ph=='won')won();else if(ph=='intro')intro();else{S.used=u||(S.shots<maxS()?1:0);chips=0;mult=startM();S.phase='aim';if(S.shots<=0)S.shots=1;hud();go()}}}
 else{table();hud()}menu();requestAnimationFrame(frame);if(document.fonts)document.fonts.load('20px "Press Start 2P"','×+0').catch(()=>{})}
const hot=window.claude&&window.claude.hot;
load(pack);Promise.all([faces(),pics()]).then(()=>{if(hot&&hot.ready)hot.ready(start);else start()});
