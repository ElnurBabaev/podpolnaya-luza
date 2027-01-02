'use strict';
/* ---------- звук: все звуки лежат одной дорожкой в sounds/print.mp3 ---------- */
let ac = null,
  bus = null,
  mute = store.get('luza.mute') == '1',
  vol = Math.max(0, Math.min(1, +(store.get('luza.vol') ?? 0.8) || 0)),
  voices = 0,
  slo = false;
const semi = n => Math.pow(2, n / 12);
// карта дорожки: звук → [начало, длина, громкость]; начало считается от щелчка-метки, потому что браузеры по-разному сдвигают mp3
const SOUNDS = {
  'hit': [
    [0.1205, 0.249, 0.387],
    [0.4196, 0.2446, 0.352],
    [0.7142, 0.2296, 0.391],
    [0.9938, 0.2355, 0.389],
    [1.2793, 0.2563, 0.635],
    [1.5856, 0.2598, 0.625],
    [1.8954, 0.2211, 0.663],
    [2.1665, 0.223, 0.665],
    [2.4395, 0.2447, 0.945],
    [2.7342, 0.2575, 0.976],
    [3.0417, 0.224, 0.937],
    [3.3157, 0.2853, 0.966],
    [3.651, 0.2881, 1.296],
    [3.9891, 0.224, 1.233],
    [4.2631, 0.2446, 1.287],
    [4.5577, 0.2772, 1.287],
  ],
  'rail': [
    [4.8849, 0.2642, 0.484],
    [5.1991, 0.2682, 0.499],
    [5.5173, 0.2478, 0.66],
    [5.8151, 0.247, 0.878],
    [6.1121, 0.2765, 0.848],
    [6.4385, 0.2638, 0.856],
  ],
  'pocket': [
    [6.7524, 0.4982, 1.284],
    [7.3005, 0.5004, 1.284],
    [7.8509, 0.4905, 1.284],
  ],
  'cue': [[8.3915, 0.2542, 0.825]],
  'boom': [[8.6956, 0.9264, 1.29]],
  'trick': [
    [9.672, 1.0106, 0.998],
    [10.7326, 1.0079, 1.059],
    [11.7905, 1.1275, 1.208],
    [12.968, 1.1266, 1.349],
    [14.1446, 1.2037, 1.519],
  ],
  'total': [
    [15.3983, 1.0951, 1.136],
    [16.5434, 1.2082, 1.264],
    [17.8016, 1.3938, 1.634],
    [19.2454, 1.5933, 1.939],
  ],
  'chips': [
    [20.8888, 0.4521, 0.711],
    [21.3908, 0.4363, 0.667],
    [21.8772, 0.4621, 0.761],
  ],
  'card': [
    [22.3893, 0.3552, 1.53],
    [22.7944, 0.3582, 1.35],
  ],
  'bad': [
    [23.2026, 0.6592, 1.07],
    [23.9118, 0.6716, 1.012],
  ],
  'pop': [
    [24.6334, 0.2212, 1.535],
    [24.9046, 0.2291, 1.451],
  ],
  'whoosh': [[25.1836, 0.4826, 0.968]],
  'wind': [[25.7162, 1.0666, 0.997]],
  'fire': [[26.8329, 2.4, 1.012]],
  'press': [
    [29.2829, 0.2208, 1.079],
    [29.5537, 0.2494, 1.521],
  ],
  'strike': [[29.8531, 0.887, 0.971]],
};
// bank — раскодированная дорожка: сама запись и где в ней щелчок-метка
let raw = null,
  bank = null;
const loadSounds = () =>
  raw ||
  (raw = fetch(`sounds/print.mp3?v=${window.VER || 0}`)
    .then(r => {
      if (!r.ok) throw 0;
      return r.arrayBuffer();
    })
    .catch(() => (raw = null)));
async function ready() {
  if (bank || !ac) return;
  const a = await loadSounds();
  if (!a || bank) return;
  const b = await new Promise((ok, no) => {
    const q = ac.decodeAudioData(a.slice(0), ok, no);
    if (q && q.catch) q.catch(no);
  }).catch(() => null);
  if (!b) return;
  const d = b.getChannelData(0);
  let i = 0;
  while (i < b.sampleRate * 0.2 && Math.abs(d[i]) < 0.35) i++;
  bank = { b, t0: i / b.sampleRate };
}
function setBus() {
  const c = ac.createDynamicsCompressor();
  c.threshold.value = -12;
  c.ratio.value = 4;
  c.attack.value = 0.003;
  c.release.value = 0.12;
  bus = { out: ac.createGain() };
  bus.out.gain.value = vol * GAIN;
  bus.out.connect(c);
  const m = (bus.m = ac.createDynamicsCompressor()),
    t = ac.createGain();
  m.threshold.value = -5;
  m.knee.value = 4;
  m.ratio.value = 20;
  m.attack.value = 0.002;
  m.release.value = 0.09;
  t.gain.value = 0.78;
  c.connect(m);
  m.connect(t);
  t.connect(ac.destination);
}
const GAIN = 1,
  setVol = () => {
    if (bus) bus.out.gain.value = vol * GAIN;
  };
function wake() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      setBus();
      ready();
    }
    if (ac.state != 'running' && !document.hidden) ac.resume();
    musLoad();
  } catch (e) {}
}
function play(name, { g = 1, r = 1, d = 0, x = W / 2, i = -1, loop = false } = {}) {
  if (!loop && window.onSfx) window.onSfx(name, g);
  const K = bank;
  if (mute || !ac || !K || (!loop && voices > 30)) return null;
  if (mu5) {
    const a = { boom: 0.5, total: 0.45, bad: 0.35, chips: 0.7 }[name];
    if (a && g > 0.4) musDuck(a, d);
  }
  try {
    const L = SOUNDS[name],
      q = i < 0 ? pick(L) : L[Math.min(i, L.length - 1)],
      s = ac.createBufferSource(),
      v = ac.createGain();
    s.buffer = K.b;
    s.playbackRate.value = r * (slo ? 0.85 : 1);
    v.gain.value = g * (loop ? 1 : q[2]);
    s.connect(v);
    let o = v;
    if (ac.createStereoPanner) {
      o = ac.createStereoPanner();
      o.pan.value = Math.max(-0.6, Math.min(0.6, ((x - W / 2) / W) * 1.1));
      v.connect(o);
    }
    o.connect(bus.out);
    const t = K.t0 + q[0];
    if (loop) {
      s.loop = true;
      s.loopStart = t;
      s.loopEnd = t + q[1];
      s.start(ac.currentTime + d, t);
    } else {
      s.start(ac.currentTime + d, t, q[1]);
      voices++;
      s.onended = () => (voices = Math.max(0, voices - 1));
    }
    return { s, v };
  } catch (e) {
    return null;
  }
}
let lastH = 0,
  lastR = 0;
// четыре силы удара по четыре варианта, громкость между ними плавная; длинная реакция понемногу поднимает тон
const loud = v => 0.1 + 0.9 * Math.pow(v, 0.9);
function sHit(v, x, d = 0, i = events) {
  const t = ac ? ac.currentTime + d : 0;
  if (!d && t - lastH < 0.017) return;
  lastH = t;
  const q = Math.min(1, v / 800),
    l = Math.max(0, Math.min(3, Math.round(q * 4) - 1));
  play('hit', {
    g: (0.62 * loud(q)) / loud((l + 1) / 4),
    r: (1 + Math.min(i, 30) * 0.005) * rnd(0.97, 1.03),
    x,
    d,
    i: l * 4 + ((Math.random() * 4) | 0),
  });
}
function sRail(v, x, sp, d = 0) {
  const t = ac ? ac.currentTime + d : 0;
  if (!d && t - lastR < 0.022) return;
  lastR = t;
  const q = Math.min(1, v / 850),
    l = q > 0.6 ? 1 : 0;
  play('rail', {
    g: (0.55 * (0.2 + 0.8 * q)) / (l ? 0.92 : 0.52),
    r: rnd(0.96, 1.04),
    x,
    d,
    i: l * 3 + ((Math.random() * 3) | 0),
  });
  if (sp) play('pop', { g: 0.3, r: 0.8 + q * 0.4, x, d });
}
const sTrick = (i, d = 0) => play('trick', { g: 0.55, i, d });
const sTotal = (v, d = 0) => play('total', { g: 0.6, i: v < 1e3 ? 0 : v < 2e4 ? 1 : v < 5e5 ? 2 : 3, d });
/* ---------- музыка: пять слоёв одной пьесы играют вместе, слышно те, что нужны сейчас ---------- */
const MUS = { bpm: 92, len: 83.478254, t: [0.22054, 84.1188, 168.01705, 251.91531, 335.81356] };
let musV = Math.max(0, Math.min(1, +(store.get('luza.mus') ?? 0.65) || 0)),
  mu5 = null,
  muT = 0,
  muLoad = 0,
  muHold = 0,
  muBrass = 0,
  muKey = '';
// 26 кГц вместо 48 — вдвое меньше памяти телефона
async function musLoad() {
  if (muLoad || !ac || !musV) return;
  muLoad = 1;
  try {
    const a = await (await fetch('sounds/jazz.mp3?v=' + (window.VER || 0))).arrayBuffer(),
      O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    let q = ac;
    try {
      q = new O(1, 1, 26000);
    } catch (e) {}
    const b = await new Promise((ok, no) => {
        const z = q.decodeAudioData(a, ok, no);
        if (z && z.catch) z.catch(no);
      }),
      d = b.getChannelData(0);
    let i = 0;
    while (i < b.sampleRate * 0.2 && Math.abs(d[i]) < 0.35) i++;
    const t0 = i / b.sampleRate;
    const vol = ac.createGain(),
      duck = ac.createGain(),
      lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 16000;
    lp.Q.value = 0.3;
    vol.gain.value = musV;
    duck.connect(lp);
    lp.connect(vol);
    vol.connect(bus.m);
    muT = ac.currentTime + 0.12;
    mu5 = {
      vol,
      duck,
      lp,
      g: MUS.t.map((t, k) => {
        const s = ac.createBufferSource(),
          g = ac.createGain();
        s.buffer = b;
        s.loop = true;
        s.loopStart = t0 + t;
        s.loopEnd = t0 + t + MUS.len;
        g.gain.value = 0;
        s.connect(g);
        let o = g;
        if (ac.createStereoPanner) {
          o = ac.createStereoPanner();
          o.pan.value = [0, 0.16, -0.24, 0.12, 0.04][k];
          g.connect(o);
        }
        o.connect(duck);
        s.start(muT, t0 + t);
        return g;
      }),
    };
    muKey = '';
  } catch (e) {
    console.warn('музыка', e);
    setTimeout(() => {
      muLoad = 0;
    }, 15000);
  }
}
const beat = () => ((ac.currentTime - muT) * MUS.bpm) / 60,
  musOn = () => !!mu5 && musV > 0 && ac.state == 'running';
// контрабас, щётки, рояль с гитарой, тромбон с трубой, биг-бэнд. Пока целишься, мелодия слышна издалека. В окнах музыка играет как за стеной
function musStep() {
  if (!mu5) return;
  const home = S.phase == 'menu',
    win = !$('ov').hidden,
    roll = S.phase == 'roll' && !win,
    l = roll ? fireLv(mult) : 0,
    big = roll && chips * mult + S.pot + S.score >= foe().t && chips > 0,
    t = ac.currentTime;
  // мелодия вышла вперёд — доиграет хотя бы до конца такта, чтобы не обрывать фразу
  if (l > 1 || big) {
    const b = beat(),
      e = muT + (Math.ceil((b + 2) / 4) * 4 * 60) / MUS.bpm;
    muHold = Math.max(muHold, e);
    if (big) muBrass = Math.max(muBrass, e);
  }
  const sing = t < muHold && !win,
    brass = t < muBrass && !win;
  const w = home
      ? [0.95, 0.9, 0.9, 0.9, 0]
      : win
        ? [0.9, 0.6, 0.8, 0.35, 0]
        : roll
          ? [1, 1, l ? 0.95 : 0.6, sing ? 1 : 0, brass ? 1 : 0]
          : [1, sing ? 0.85 : 0.45, sing ? 0.85 : 0.6, sing ? 0.85 : 0.3, brass ? 0.8 : 0],
    key = w.join() + win + home;
  if (key == muKey) return;
  muKey = key;
  mu5.g.forEach((g, i) => {
    const up = w[i] > g.gain.value;
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(w[i], t, up ? (roll ? 0.05 : 0.35) : i > 2 ? 0.22 : 0.4);
  });
  mu5.lp.frequency.setTargetAtTime(win && !home ? 850 : 16000, t, 0.18);
}
function musDuck(a, d = 0) {
  if (!mu5) return;
  const t = ac.currentTime + d,
    g = mu5.duck.gain;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(a, t, 0.012);
  g.setTargetAtTime(1, t + 0.16, 0.22);
}
// свернули игру — тишина
window.hush = b => {
  if (ac) b ? ac.suspend() : ac.resume();
};
document.addEventListener('visibilitychange', () => hush(document.hidden));
for (const e of ['pointerup', 'click', 'keydown']) addEventListener(e, () => wake(), { capture: true, passive: true });
// треск огня под множителем
let fireS = null;
function sFire(l) {
  if (l > 1 && !mute && ac && !fireS) fireS = play('fire', { g: 0, loop: true });
  if (fireS) {
    fireS.v.gain.setTargetAtTime(mute ? 0 : l > 1 ? (0.05 + 0.045 * Math.min(4, l)) * 0.6 : 0, ac.currentTime, 0.15);
    if (l <= 1 && fireS.v.gain.value < 0.004) {
      try {
        fireS.s.stop();
      } catch (e) {}
      fireS = null;
    }
  }
}
