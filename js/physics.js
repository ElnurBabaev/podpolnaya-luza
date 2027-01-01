'use strict';
/* ---------- физика ---------- */
// мелкие цифры (стуки, отскоки, взрывы) почти не растут, соседние складываются в одну, и на столе их не больше девяти.
// крупно пишется только важное: шар в лузе, трюк, итог удара
function pop(x, y, t, c, s) {
  const big = s >= 20,
    kind = big ? 'big' : t[0] == '×' ? 'mul' : 'add',
    same = fx.filter(p => p.kind == kind),
    v = kind == 'add' ? +t.slice(1) : 0;
  if (!big) {
    const q = same.find(
      p => p.c == c && p.n < 15 && p.l > 0.3 && Math.hypot(p.x - x, p.y - y) < (kind == 'mul' ? 110 : 62),
    );
    if (q) {
      q.n++;
      q.v += v;
      q.t = v ? '+' + fmt(q.v) : t;
      q.l = Math.max(q.l, 0.75);
      q.s = Math.min(20, q.s + 0.35);
      return;
    }
  }
  if (big) {
    const q = same.find(p => p.c == c && Math.hypot(p.x - x, p.y - y) < 44);
    if (q) (same.splice(same.indexOf(q), 1), fx.splice(fx.indexOf(q), 1));
  }
  if (same.length >= (big ? 6 : kind == 'mul' ? 3 : 6)) fx.splice(fx.indexOf(same[0]), 1);
  fx.push({ x, y, t, c, kind, v, n: 1, s: big ? Math.min(44, s + Math.min(6, events * 0.05)) : s, l: 1 });
}
// волны от взрывов тоже не копятся
function wave(x, y, l) {
  const q = fx.filter(p => p.ring);
  if (q.length > 4) fx.splice(fx.indexOf(q[0]), 1);
  fx.push({ ring: 1, x, y, l });
}
function burst(x, y, c, n) {
  const k = P.on.boom,
    g = c ? null : k == 'hearts' ? HEART : k == 'coins' ? COIN : null;
  for (let i = 0; i < n && sparks.length < 220; i++) {
    const a = rnd(0, 7),
      v = rnd(40, 260);
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: c || pick(BOOM[k]), g });
  }
}
function spend() {
  events++;
  energy = Math.max(0, energy - 1);
}
function add(n, x, y) {
  if (energy <= 0) return;
  chips += n;
  spend();
  pop(x, y, '+' + n, PAP, 14);
}
function blast(b, n, rad, big) {
  chips += n;
  pop(b.x, b.y, '+' + n, PAP, big ? 26 : 19);
  burst(b.x, b.y, OCH, big ? 30 : 14);
  wave(b.x, b.y, big ? 1 : 0.8);
  shake = Math.min(14, shake + (big ? 9 : 4));
  if (big) stop = Math.max(stop, 0.07);
  play('boom', { g: big ? 0.95 : 0.45, x: b.x, r: big ? rnd(0.92, 1.08) : rnd(1.4, 1.8) });
  for (const q of balls)
    if (q != b) {
      const dx = q.x - b.x,
        dy = q.y - b.y,
        d = Math.hypot(dx, dy) || 1;
      if (d < rad) {
        const f = (big ? 780 : 430) * (1 - d / (rad * 1.28)) * (q.k == 'cue' ? (sits(q) ? 0.12 : 0.55) : 1);
        q.vx += (dx / d) * f;
        q.vy += (dy / d) * f;
        q.glow = 1;
        if (has('carpet') && q.k != 'cue' && q.k != 'bomb' && !q.lit) {
          q.lit = true;
          q.fuse = grnd(0.18, 0.45);
        }
      }
    }
}
function kick(b, o, v) {
  // спецэффект задетого шара
  b.glow = 1;
  if (energy <= 0) return;
  if (b.k == 'bomb' && !b.used && b.cd <= 0 && v > 90) {
    const boom = 50 + 150 * has('sap'),
      far = 1 + 0.25 * has('sap');
    b.booms = (b.booms || 0) + 1;
    b.used = b.booms > has('twice');
    b.cd = 0.3;
    inc('bombs');
    blast(b, boom, 125 * far, 1);
  }
  if (b.k == 'magnet' && b.cd <= 0) {
    b.mag = 0.8;
    b.cd = 1.6;
    play('wind', { g: 0.4, x: b.x, r: 1.3 });
  }
  if (b.k == 'doll' && b.lv > 1 && b.cd <= 0 && v > 150 && balls.length < 45) b.split = true;
}
const COOL = { t: 1.2, drag: 4, m: 12, p: 1 },
  sits = b => b.k == 'cue' && (rollT > COOL.t || (shotPots >= COOL.p && rollT > 0.35));
function step(dt) {
  rollT += dt;
  if (!sat) {
    const c = cue();
    if (c && sits(c)) {
      sat = true;
      if (Math.hypot(c.vx, c.vy) > 60) burst(c.x, c.y, PAP, 8);
    }
  }
  if (energy <= 0 && winds < has('wind') && rollT < 16) {
    winds++;
    energy = 20;
    mult = Math.ceil(mult * 1.5);
    play('wind', { g: 0.5 });
    pop(W / 2, H * 0.3, _t('Второе дыхание ×1,5'), PAP, 22);
  }
  if (has('engine') && rollT - lastPot < 4 && energy < 12) energy = 10;
  const dead = energy <= 0 || rollT > 18 + 8 * has('engine'),
    fr = (dead ? 1500 : 230) * Math.pow(0.68, S.mods.oil),
    drag = Math.pow(dead ? 0.05 : 0.68, dt * Math.pow(0.7, S.mods.oil)),
    f = foe();
  for (const b of balls) {
    let v = Math.hypot(b.vx, b.vy);
    if (f.b == 'tilt' && v > 25 && !dead && !sits(b)) {
      b.vx += Math.cos(S.tilt) * 170 * (1 + 0.7 * f.lv) * dt;
      b.vy += Math.sin(S.tilt) * 170 * (1 + 0.7 * f.lv) * dt;
      v = Math.hypot(b.vx, b.vy);
    }
    if (v > 0) {
      const n = Math.min(1500, Math.max(0, v - fr * dt) * drag) * (sits(b) ? Math.exp(-COOL.drag * dt) : 1);
      b.vx *= n / v;
      b.vy *= n / v;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.a += (v * dt) / b.r;
    b.cd -= dt;
    b.glow = Math.max(0, b.glow - dt * 0.55);
    if (has('mag') && b.k != 'cue' && v > 15)
      for (const p of POCK) {
        const dx = p[0] - b.x,
          dy = p[1] - b.y,
          d = Math.hypot(dx, dy);
        if (d < p[2] + 26) {
          b.vx += (dx / d) * (500 + 300 * has('mag')) * dt;
          b.vy += (dy / d) * (500 + 300 * has('mag')) * dt;
        }
      }
    if (b.fuse > 0) {
      b.fuse -= dt;
      if (Math.random() < 0.12) burst(b.x, b.y, OCH, 1);
      if (b.fuse <= 0 && energy > 0) {
        energy += 2;
        blast(b, 60, 95, 0);
      }
    }
    if (S.hole >= 0 && b.k != 'cue' && v > 10) {
      const p = POCK[S.hole],
        dx = p[0] - b.x,
        dy = p[1] - b.y,
        d = Math.hypot(dx, dy);
      if (d < 165) {
        const f = 1500 * (1.05 - d / 165) * dt;
        b.vx += (dx / d) * f;
        b.vy += (dy / d) * f;
      }
    }
    if (b.mag > 0) {
      b.mag -= dt;
      for (const q of balls)
        if (q != b && !sits(q)) {
          const dx = b.x - q.x,
            dy = b.y - q.y,
            d = Math.hypot(dx, dy);
          if (d < 190 && d > b.r + q.r + 2) {
            q.vx += (dx / d) * 1500 * dt;
            q.vy += (dy / d) * 1500 * dt;
          }
        }
    }
  }
  // борта и лузы
  near = false;
  for (const b of [...balls]) {
    let mouth = false,
      inn = -1;
    for (let i = 0; i < 6; i++) {
      const p = POCK[i],
        d = Math.hypot(b.x - p[0], b.y - p[1]);
      if (d < p[2] + 3) mouth = true;
      if (d < p[2] - 3) inn = i;
      if (d < p[2] + 26 && d > p[2] && Math.hypot(b.vx, b.vy) > 12) near = true;
    }
    if (b.x < -6 || b.x > W + 6 || b.y < -6 || b.y > H + 6)
      if (inn < 0) {
        let m = 1e9;
        POCK.forEach((p, i) => {
          const d = Math.hypot(b.x - p[0], b.y - p[1]);
          if (d < m) {
            m = d;
            inn = i;
          }
        });
      }
    if (inn >= 0) {
      pocket(b, inn);
      continue;
    }
    if (mouth) continue;
    const wall = (ax, pos, side) => {
      const vk = ax == 'x' ? 'vx' : 'vy',
        v = Math.abs(b[vk]);
      b[ax] = pos;
      const sp = SPR.indexOf(side) < S.mods.spring;
      b[vk] =
        (side == 'l' || side == 't' ? 1 : -1) *
        Math.min(
          1450,
          v * (sp && !dead ? 1.25 : has('madrail') && !dead ? 0.98 : 0.86) + (sp && !dead && v > 30 ? 90 : 0),
        );
      if (v > 28) sRail(v, b.x, sp && !dead);
      if (v > 28) {
        b.wl = (b.wl || 0) + 1;
        if (b.k == 'cue' && !first) preW++;
      }
      if (v > 28 && energy > 0) {
        rails++;
        const up = base5 ? Math.max(1, Math.round(base5 * CH.rail)) : 1;
        if (has('madrail')) {
          mult += 2 * up;
          energy += 0.5;
          pop(b.x, b.y + 14, '×' + fmt(mult), OCH, 18);
        } else if (has('pong') && rails % [3, 3, 2, 2][Math.min(3, has('pong'))] == 0) {
          mult += up * (has('pong') > 2 ? 2 : 1);
          pop(b.x, b.y + 14, '×' + fmt(mult), OCH, 18);
        }
        b.glow = Math.max(b.glow, 0.6);
        if (sp) {
          events++;
          mult += up;
          energy -= 0.5;
          pop(b.x, b.y, '×' + fmt(mult), OCH, 16);
          burst(b.x, b.y, OCH, 4);
        } else {
          const n = 15 + 30 * has('rail');
          chips += n;
          spend();
          pop(b.x, b.y, '+' + n, PAP, 11);
        }
      }
    };
    if (b.x < b.r && b.vx < 0) wall('x', b.r, 'l');
    else if (b.x > W - b.r && b.vx > 0) wall('x', W - b.r, 'r');
    if (b.y < b.r && b.vy < 0) wall('y', b.r, 't');
    else if (b.y > H - b.r && b.vy > 0) wall('y', H - b.r, 'b');
  }
  // столкновения
  for (let i = 0; i < balls.length; i++)
    for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i],
        b = balls[j],
        dx = b.x - a.x,
        dy = b.y - a.y,
        s = a.r + b.r,
        d2 = dx * dx + dy * dy;
      if (d2 >= s * s) continue;
      const d = Math.sqrt(d2) || 0.01,
        nx = dx / d,
        ny = dy / d,
        g = a.k == 'ghost' ? a : b.k == 'ghost' ? b : null;
      if (g) {
        const o = g == a ? b : a;
        if (g.cd <= 0 && o.k != 'ghost' && Math.hypot(o.vx, o.vy) > 60) {
          g.cd = 0.35;
          g.vx = o.vx * 0.85 + grnd(-60, 60);
          g.vy = o.vy * 0.85 + grnd(-60, 60);
          g.glow = o.glow = 1;
          play('whoosh', { g: 0.3, x: g.x, r: rnd(0.9, 1.3) });
          add(30 + 20 * has('spirit'), g.x, g.y);
        }
        continue;
      }
      const ma = a.r * a.r * (sits(a) ? COOL.m : 1),
        mb = b.r * b.r * (sits(b) ? COOL.m : 1),
        o = (s - d) / (ma + mb);
      a.x -= nx * o * mb;
      a.y -= ny * o * mb;
      b.x += nx * o * ma;
      b.y += ny * o * ma;
      const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rv <= 0) continue;
      const J = (1.95 * rv) / (ma + mb);
      a.vx -= J * mb * nx;
      a.vy -= J * mb * ny;
      b.vx += J * ma * nx;
      b.vy += J * ma * ny;
      if (rv > 8)
        for (const [p, q] of [
          [a, b],
          [b, a],
        ]) {
          p.hits = (p.hits || 0) + 1;
          p.by = q.k == 'cue' ? 'cue' : q;
          if (p.k == 'cue') {
            touched.add(q);
            first = first || q;
          }
        }
      if (rv > 28) {
        sHit(rv, (a.x + b.x) / 2);
        add(5, (a.x + b.x) / 2, (a.y + b.y) / 2);
        kick(a, b, rv);
        kick(b, a, rv);
      }
    }
  for (const b of balls.filter(q => q.split)) {
    b.split = false;
    const r = b.lv == 3 ? 8.6 : 6.6,
      v = Math.hypot(b.vx, b.vy),
      t = Math.atan2(b.vy, b.vx);
    balls.splice(balls.indexOf(b), 1);
    for (const s of [-1, 1])
      balls.push(
        mk('doll', b.x + Math.cos(t + s * 1.57) * r, b.y + Math.sin(t + s * 1.57) * r, {
          r,
          lv: b.lv - 1,
          ord: b.ord,
          c: b.c,
          cd: 0.16,
          glow: 1,
          shots: b.shots,
          vx: Math.cos(t + s * 0.5) * (v + 140),
          vy: Math.sin(t + s * 0.5) * (v + 140),
        }),
      );
    burst(b.x, b.y, PAP, 10);
    play('pop', { g: 0.45, x: b.x });
  }
}
function pocket(b, i) {
  const p = POCK[i],
    isCue = b.k == 'cue',
    gun = CAN.indexOf(i) < S.mods.cannon && b.shots < 2 && energy > 0;
  if (!isCue) {
    inc('pots');
    shotPots++;
    lastPot = rollT;
    if (has('engine'))
      for (const q of balls) {
        const v = Math.hypot(q.vx, q.vy);
        if (q != b && q.k != 'cue' && v > 12) {
          const n = Math.min(1100, v * 1.35 + 150);
          q.vx *= n / v;
          q.vy *= n / v;
        }
      }
    if (shotPots > 2) stop = Math.max(stop, 0.05);
    if (eats(i) && bites.includes(i)) {
    } else if (eats(i)) {
      bites.push(i);
      mult = Math.max(1, Math.round(mult / 2));
      if (base5) base5 = Math.max(1, Math.round(base5 / 2));
      pop(Math.min(W - 40, Math.max(40, p[0])), p[1] + (i < 2 ? 40 : 0), _t('Ням! ÷2'), INK, 26);
      play('bad', { g: 0.6, x: p[0] });
    } else {
      const n = 100 + 200 * has('deep'),
        k = 2 + 2 * has('allin') + 0.5 * has('engine') + (i < 4 ? has('corner') : 1.5 * has('side'));
      chips += n;
      if (!hot5 && sharp(b, i)) {
        hot5 = true;
        keyN = shotPots + CH.hot + (S.kit == 'aim' ? 3 : 0);
        if (base5) base5 = 0;
        pop(W / 2, H * 0.2, _t('Точно!'), OCH, 30);
      }
      const late = shotPots > keyN;
      if (late && !base5) base5 = mult;
      const up = late ? Math.max(1, Math.round(base5 * CH.pot * k * (has('echo') && shotPots % 2 == 0 ? 2 : 1))) : 0;
      mult = late ? mult + up : Math.ceil(mult * k);
      if (!late && has('echo') && shotPots % 2 == 0) {
        mult = Math.ceil(mult * k);
        pop(W / 2, H * 0.62, _t('Эхо!'), OCH, 30);
      }
      energy = Math.min(400, energy + 14 + 12 * has('batt'));
      eTop = Math.max(eTop, energy);
      if (!late) judge(b, i);
      pop(
        Math.min(W - 40, Math.max(40, p[0])),
        Math.min(H - 20, Math.max(30, p[1])),
        late ? '+' + n : `+${n} ×${dec(fmt(k * 10) / 10)}`,
        OCH,
        22,
      );
      burst(Math.min(W, Math.max(0, p[0])), Math.min(H, Math.max(0, p[1])), 0, 18);
      shake = Math.min(14, shake + 4);
      play('pocket', { g: 0.75, x: p[0], r: semi(Math.min(8, shotPots - 1) * 0.4) });
    }
  }
  if (gun) {
    b.shots++;
    const t = Math.atan2(H / 2 - p[1] + grnd(-120, 120), W / 2 - p[0]);
    b.x = p[0] + Math.cos(t) * (p[2] + 12);
    b.y = p[1] + Math.sin(t) * (p[2] + 12);
    b.vx = Math.cos(t) * 1050;
    b.vy = Math.sin(t) * 1050;
    b.glow = 1;
    spend();
    shake = Math.min(14, shake + 5);
    burst(b.x, b.y, PAP, 12);
    play('boom', { g: 0.5, r: 1.7, x: p[0] });
    return;
  }
  balls.splice(balls.indexOf(b), 1);
  if (isCue) {
    scratch = true;
    play('pocket', { g: 0.6, r: 0.8, x: p[0] });
    play('bad', { g: 0.5, d: 0.12 });
  }
}
const moving = () => balls.some(b => b.vx || b.vy || b.mag > 0 || (b.fuse > 0 && energy > 0));
