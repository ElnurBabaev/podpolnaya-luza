'use strict';
/* ---------- звук: наборы лежат в sounds/*.mp3, по одной дорожке на набор ---------- */
let ac = null,
  bus = null,
  mute = store.get('luza.mute') == '1',
  vol = Math.max(0, Math.min(1, +(store.get('luza.vol') ?? 0.8) || 0)),
  voices = 0,
  slo = false;
const semi = n => Math.pow(2, n / 12);
// карта дорожки: звук → [начало, длина, громкость]; начало считается от щелчка-метки, потому что браузеры по-разному сдвигают mp3
const PACKS = {
  print: {
    n: 'Типография',
    d: 'Шары живые, а вокруг печатный станок, штамп, бумага и контрабас.',
    f: 0.6,
    m: {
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
    },
  },
  live: {
    n: 'Настоящий бильярд',
    d: 'Живые записи стука шаров, только сочнее. Трюки — быстрая дробь, финал — разбой.',
    m: {
      'hit': [
        [0.1205, 0.2208, 0.35],
        [0.3913, 0.2084, 0.387],
        [0.6497, 0.1872, 0.391],
        [0.8869, 0.1952, 0.39],
        [1.1321, 0.2189, 0.625],
        [1.401, 0.1714, 0.672],
        [1.6225, 0.1855, 0.643],
        [1.858, 0.1714, 0.672],
        [2.0793, 0.2254, 0.896],
        [2.3547, 0.186, 0.941],
        [2.5907, 0.2112, 0.975],
        [2.8519, 0.1907, 0.955],
        [3.0926, 0.1954, 1.223],
        [3.338, 0.1753, 1.268],
        [3.5633, 0.2338, 1.211],
        [3.8471, 0.2039, 1.23],
      ],
      'rail': [
        [4.101, 0.2427, 0.626],
        [4.3937, 0.2345, 0.665],
        [4.6782, 0.2418, 0.475],
        [4.97, 0.252, 1.023],
        [5.2719, 0.2416, 0.837],
        [5.5635, 0.2428, 1.101],
      ],
      'pocket': [
        [5.8563, 0.4597, 1.29],
        [6.366, 0.4634, 1.29],
        [6.8794, 0.46, 1.29],
      ],
      'cue': [[7.3893, 0.2309, 0.85]],
      'boom': [[7.6702, 1.3527, 1.872]],
      'trick': [
        [9.0729, 0.333, 2.084],
        [9.4559, 0.3997, 2.076],
        [9.9056, 0.4649, 2.223],
        [10.4205, 0.534, 2.02],
        [11.0045, 0.5763, 2.097],
      ],
      'total': [
        [11.6308, 0.7911, 1.464],
        [12.4719, 0.9015, 1.551],
        [13.4233, 0.9924, 2.211],
        [14.4658, 1.1033, 2.129],
      ],
      'chips': [[15.6191, 0.3632, 1.036]],
      'card': [[16.0322, 0.3091, 0.93]],
      'bad': [[16.3914, 0.7185, 1.929]],
      'pop': [[17.1598, 0.2113, 0.971]],
      'whoosh': [[17.4212, 0.4116, 1.1]],
      'wind': [[17.8827, 1.0051, 1.412]],
      'fire': [[18.9379, 2.4, 0.806]],
    },
  },
  balls: {
    n: 'Шары и дерево',
    d: 'Стук бильярдных шаров с деревянным призвуком. Трюки и финал — деревянная дробь.',
    m: {
      'hit': [
        [0.1205, 0.2065, 0.58],
        [0.377, 0.1994, 0.606],
        [0.6264, 0.201, 0.679],
        [0.8775, 0.21, 0.569],
        [1.1375, 0.2035, 1.395],
        [1.391, 0.2136, 0.962],
        [1.6546, 0.204, 1.167],
        [1.9085, 0.2034, 0.988],
        [2.1619, 0.1964, 1.647],
        [2.4083, 0.2085, 1.329],
        [2.6668, 0.2005, 1.516],
        [2.9173, 0.2268, 1.065],
        [3.1942, 0.2022, 1.892],
        [3.4464, 0.2027, 2.133],
        [3.6991, 0.2093, 1.885],
        [3.9584, 0.2021, 1.704],
      ],
      'rail': [
        [4.2105, 0.2244, 0.692],
        [4.4849, 0.2103, 0.993],
        [4.7452, 0.2138, 0.732],
        [5.009, 0.2114, 1.444],
        [5.2704, 0.2265, 1.206],
        [5.5469, 0.2074, 1.36],
      ],
      'pocket': [
        [5.8043, 0.4666, 1.586],
        [6.3209, 0.4426, 1.406],
        [6.8135, 0.4638, 1.348],
      ],
      'cue': [[7.3273, 0.2169, 1.841]],
      'boom': [[7.5941, 1.3367, 2.175]],
      'trick': [
        [8.9809, 0.3386, 2.317],
        [9.3695, 0.4119, 2.203],
        [9.8314, 0.4421, 1.932],
        [10.3235, 0.5107, 2.049],
        [10.8842, 0.5616, 2.234],
      ],
      'total': [
        [11.4958, 0.8451, 2.227],
        [12.3909, 0.9329, 2.857],
        [13.3739, 1.0372, 2.626],
        [14.4611, 1.1458, 3.308],
      ],
      'chips': [[15.6568, 0.4063, 1.781]],
      'card': [[16.1131, 0.2495, 1.36]],
      'bad': [[16.4127, 0.4988, 1.931]],
      'pop': [[16.9615, 0.2015, 1.872]],
      'whoosh': [[17.2129, 0.4085, 1.057]],
      'wind': [[17.6714, 1.0331, 1.268]],
      'fire': [[18.7545, 2.4, 0.91]],
    },
  },
  toon: {
    n: 'Мультяшный',
    d: '«Пок», «бульк», пружинистые борта и немного дерева.',
    m: {
      'hit': [
        [0.1205, 0.2076, 0.503],
        [0.3782, 0.2006, 0.658],
        [0.6288, 0.2075, 0.628],
        [0.8862, 0.1785, 0.727],
        [1.1148, 0.1861, 1.08],
        [1.3509, 0.1651, 1.299],
        [1.566, 0.1939, 1.005],
        [1.8099, 0.1865, 1.324],
        [2.0464, 0.2076, 1.684],
        [2.304, 0.1683, 1.706],
        [2.5223, 0.1662, 1.73],
        [2.7385, 0.182, 1.387],
        [2.9705, 0.1808, 1.963],
        [3.2013, 0.1866, 2.166],
        [3.4379, 0.1819, 2.006],
        [3.6698, 0.1986, 2.023],
      ],
      'rail': [
        [3.9185, 0.26, 0.827],
        [4.2285, 0.26, 0.929],
        [4.5385, 0.26, 0.87],
        [4.8485, 0.26, 1.651],
        [5.1585, 0.26, 1.536],
        [5.4685, 0.26, 1.573],
      ],
      'pocket': [
        [5.7785, 0.4538, 0.965],
        [6.2822, 0.4464, 1.09],
        [6.7786, 0.4433, 1.065],
      ],
      'cue': [[7.272, 0.215, 1.966]],
      'boom': [[7.5369, 1.3825, 1.814]],
      'trick': [
        [8.9694, 0.355, 1.747],
        [9.3744, 0.4151, 2.299],
        [9.8395, 0.4942, 1.887],
        [10.3837, 0.5624, 1.823],
        [10.9961, 0.6392, 1.582],
      ],
      'total': [
        [11.6853, 0.8009, 2.776],
        [12.5362, 0.9512, 1.877],
        [13.5374, 1.0347, 1.873],
        [14.6222, 1.1669, 3.01],
      ],
      'chips': [[15.8391, 0.3498, 1.201]],
      'card': [[16.2389, 0.2673, 1.18]],
      'bad': [[16.5562, 0.4556, 1.499]],
      'pop': [[17.0617, 0.2247, 0.88]],
      'whoosh': [[17.3365, 0.4001, 1.094]],
      'wind': [[17.7866, 1.0016, 1.451]],
      'fire': [[18.8382, 2.4, 0.708]],
    },
  },
};
let pack = PACKS[store.get('luza.pack')] ? store.get('luza.pack') : 'print';
const raw = {},
  bank = {};
const load = k =>
  raw[k] ||
  (raw[k] = fetch(`sounds/${k}.mp3?v=${window.VER || 0}`)
    .then(r => {
      if (!r.ok) throw 0;
      return r.arrayBuffer();
    })
    .catch(() => {
      raw[k] = null;
      return null;
    }));
async function ready(k) {
  if (bank[k] || !ac) return bank[k];
  const a = await load(k);
  if (!a || bank[k]) return bank[k];
  const b = await new Promise((ok, no) => {
    const q = ac.decodeAudioData(a.slice(0), ok, no);
    if (q && q.catch) q.catch(no);
  }).catch(() => null);
  if (!b) return null;
  const d = b.getChannelData(0);
  let i = 0;
  while (i < b.sampleRate * 0.2 && Math.abs(d[i]) < 0.35) i++;
  return (bank[k] = { b, t0: i / b.sampleRate });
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
      ready(pack);
    }
    if (ac.state != 'running' && !document.hidden) ac.resume();
    musLoad();
  } catch (e) {}
}
function play(name, { g = 1, r = 1, d = 0, x = W / 2, i = -1, loop = false } = {}) {
  if (!loop && window.onSfx) window.onSfx(name, g);
  const K = bank[pack];
  if (mute || !ac || !K || (!loop && voices > 30)) return null;
  if (mu5) {
    const a = { boom: 0.5, total: 0.45, bad: 0.35, chips: 0.7 }[name];
    if (a && g > 0.4) musDuck(a, d);
  }
  try {
    const L = PACKS[pack].m[name],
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
async function demo() {
  const k = pack;
  await ready(k);
  if (pack != k || !bank[k]) return;
  play('cue', { g: 0.7 });
  sHit(800, 150, 0.25, 0);
  sHit(420, 210, 0.34, 1);
  sHit(560, 120, 0.42, 2);
  sRail(700, 40, 0, 0.56);
  sHit(300, 240, 0.66, 3);
  sHit(640, 200, 0.8, 4);
  sRail(420, 320, 0, 0.92);
  play('pocket', { g: 0.8, x: 330, d: 1.15 });
  sTrick(1, 1.75);
  if (PACKS[k].m.press) {
    play('strike', { g: 0.45, d: 2.5 });
    for (let i = 0, t = 2.75; i < 14; i++, t += 1 / (4.4 + i * 0.45)) play('press', { g: 0.36, i: i % 2, d: t });
    play('boom', { g: 0.8, d: 3.55 });
    sTotal(3e4, 5.05);
    play('chips', { g: 0.75, d: 6.6 });
    return;
  }
  sTotal(3e4, 2.5);
}
// треск огня под множителем
let fireS = null;
function sFire(l) {
  if (l > 1 && !mute && ac && !fireS) fireS = play('fire', { g: 0, loop: true });
  if (fireS) {
    fireS.v.gain.setTargetAtTime(
      mute ? 0 : l > 1 ? (0.05 + 0.045 * Math.min(4, l)) * (PACKS[pack].f || 1) : 0,
      ac.currentTime,
      0.15,
    );
    if (l <= 1 && fireS.v.gain.value < 0.004) {
      try {
        fireS.s.stop();
      } catch (e) {}
      fireS = null;
    }
  }
}
