// Связка игры с Telegram. Вне Telegram всё это молча отключается, и игра работает как обычный сайт.
"use strict";
const TG=window.Telegram&&window.Telegram.WebApp;
const inTG=!!(TG&&TG.platform&&TG.platform!=='unknown');
const since=v=>inTG&&TG.isVersionAtLeast(v);
const tgTry=f=>{try{return f()}catch(e){console.warn('telegram',e)}};
// что храним в облаке Telegram: монеты и скины, рекорд, настройки, незаконченный забег
const CLOUD=['luza.profile','luza.best','luza.run','luza.gfx','luza.pack','luza.mus','luza.sens','luza.vol','luza.mute','luza.old','luza.ts'];
const cloudKey=k=>k.replace('.','_'),ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const cloudOn=since('6.9')&&!!TG.CloudStorage;
const dirty=new Set;let cloudT=0,cloudReady=false;
function flush(){clearTimeout(cloudT);cloudT=0;if(!cloudOn||!cloudReady||!dirty.size)return;ls.set('luza.ts',Date.now());dirty.add('luza.ts');
 for(const k of dirty){const v=ls.get(k);if(v!=null&&v.length<=4096)tgTry(()=>TG.CloudStorage.setItem(cloudKey(k),v,()=>{}))}dirty.clear()}
// игра зовёт это при каждом сохранении; в облако отправляем пачкой, не чаще раза в полторы секунды
window.onStore=k=>{if(CLOUD.includes(k)){dirty.add(k);if(!cloudT)cloudT=setTimeout(flush,1500)}};
// перед стартом игры берём из облака то, что новее, чем на этом устройстве
const hydrate=()=>new Promise(done=>{if(!cloudOn){cloudReady=true;return done()}let over=false;const end=()=>{if(!over){over=true;done()}};setTimeout(end,1800);
 tgTry(()=>TG.CloudStorage.getItems(CLOUD.map(cloudKey),(err,r)=>{if(over)return;cloudReady=!err;if(!err&&r){const c=+r.luza_ts||0,l=+ls.get('luza.ts')||0;if(c>l)for(const k of CLOUD){const v=r[cloudKey(k)];if(v)ls.set(k,v)}else if(ls.get('luza.profile'))for(const k of CLOUD)dirty.add(k),window.onStore('luza.ts')}end()}))});
// вибрация
let buzz=ls.get('luza.buzz')!='0',lastBuzz=0;const canBuzz=since('6.1')&&!!TG.HapticFeedback&&/android|ios/.test(TG.platform);
const FEEL={cue:'medium',pocket:'medium',boom:'heavy',hit:'light',pop:'light',chips:'light',card:'light'};
window.onSfx=(name,g)=>{if(!canBuzz||!buzz)return;const t=performance.now();if(name=='bad')return tgTry(()=>TG.HapticFeedback.notificationOccurred('error'));if(name=='trick')return tgTry(()=>TG.HapticFeedback.notificationOccurred('success'));
 const f=FEEL[name];if(!f||name=='hit'&&g<.3)return;if(t-lastBuzz<(name=='hit'?70:25))return;lastBuzz=t;tgTry(()=>TG.HapticFeedback.impactOccurred(f))};
window.buzzBtn=()=>canBuzz?`<button class="alt" id="bz">Вибрация: ${buzz?'включена':'выключена'}</button>`:'';
window.buzzWire=()=>{const b=document.getElementById('bz');if(b)b.onclick=()=>{buzz=!buzz;ls.set('luza.buzz',buzz?'1':'0');b.textContent='Вибрация: '+(buzz?'включена':'выключена');window.onSfx('boom',1)}};
if(inTG){tgTry(()=>TG.ready());tgTry(()=>TG.expand());
 // без этого жест «оттянуть кий вниз» сворачивает приложение
 if(since('7.7'))tgTry(()=>TG.disableVerticalSwipes());
 if(since('6.1')){tgTry(()=>TG.setHeaderColor('#f1e3c2'));tgTry(()=>TG.setBackgroundColor('#f1e3c2'))}
 if(since('7.10'))tgTry(()=>TG.setBottomBarColor('#f1e3c2'));
 document.documentElement.classList.add('tg');
 // позвать друзей: Telegram сам покажет выбор чата
 window.tgShare=t=>tgTry(()=>TG.openTelegramLink('https://t.me/share/url?url='+encodeURIComponent('https://t.me/fire_pool_bot')+'&text='+encodeURIComponent(t)));
 // высоте от Telegram не верим: после сворачивания она остаётся от маленького окна. Размер берём у страницы, а здесь только просим развернуть и перерисовываем
 const wake2=()=>{tgTry(()=>{if(!TG.isExpanded)TG.expand()});for(const t of[60,350,900])setTimeout(()=>dispatchEvent(new Event('resize')),t)};
 for(const e of['activated','safeAreaChanged','contentSafeAreaChanged'])tgTry(()=>TG.onEvent(e,wake2));
 tgTry(()=>TG.onEvent('deactivated',()=>window.hush&&hush(true)));tgTry(()=>TG.onEvent('activated',()=>window.hush&&hush(false)));
 tgTry(()=>TG.onEvent('viewportChanged',e=>{if(e&&e.isStateStable)dispatchEvent(new Event('resize'))}));
 addEventListener('visibilitychange',()=>{if(!document.hidden)wake2()});addEventListener('focus',wake2)}
addEventListener('visibilitychange',()=>{if(document.hidden)flush()});addEventListener('pagehide',flush);
// общий рейтинг: Google-таблица через Apps Script. Пока адреса нет, кнопки «Рейтинг» в игре тоже нет
const RATE_URL=window.RATE_TEST||'';
if(RATE_URL)window.RATE=(()=>{let sent='';
 const mine=()=>{let st={};try{const p=JSON.parse(ls.get('luza.profile'));if(p.era!==3)return{r:0,s:0};st=p.st||{}}catch(e){return{r:0,s:0}}return{r:+ls.get('luza.best')||0,s:Math.floor(st.s2||0)}};
 const ask=async h=>{if(!inTG||!TG.initData)throw Error('tg');const m=mine(),c=new AbortController,t=setTimeout(()=>c.abort(),20000);
  try{const a=await fetch(RATE_URL,{method:'POST',body:JSON.stringify({d:TG.initData,...m,...(h==null?{}:{h})}),signal:c.signal}),d=await a.json();if(d.err)throw Error(d.err);sent=m.r+':'+m.s;ls.set('luza.sent',sent);return d}finally{clearTimeout(t)}};
 // в фоне отправляем, только если результат вырос
 return{load:ask,push(){const m=mine();if(inTG&&(m.r||m.s)&&m.r+':'+m.s!=(sent||ls.get('luza.sent')))ask().catch(e=>console.warn('рейтинг',e.message))}}})();
// файлы игры, порядок важен: они делят общую область видимости, как раньше один game.js
const FILES=['core','art','foes','state','profile','orders','cards','layouts','sound','physics','turn','screens','draw','menus','main'];
const fileUrl=f=>`js/${f}.js?v=${window.VER||''}`;
// пока ждём облако, файлы уже качаются
for(const f of FILES){const l=document.createElement('link');l.rel='preload';l.as='script';l.href=fileUrl(f);document.head.append(l)}
let failed=false;
const loadFail=()=>{if(failed)return;failed=true;const c=document.getElementById('card');c.innerHTML='<h2 class="ctr">Не загрузилось</h2><p class="ctr">Проверь интернет и попробуй ещё раз.</p><button id="rl">Обновить</button>';document.getElementById('rl').onclick=()=>location.reload()};
hydrate().then(()=>{if(window.RATE)RATE.push();for(const f of FILES){const s=document.createElement('script');s.async=false;s.onerror=loadFail;s.src=fileUrl(f);document.body.append(s)}});
