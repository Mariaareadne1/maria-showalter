import { HL, clamp, lerp, ss, hex, rnd } from './core.js';
import { Orange } from './fruit.js';
export default {
  id: 'peelbar', title: 'Loading orange', kind: 'load', sounds: ['peel', 'roll', 'thud', 'wood1', 'wing1', 'wing2', 'clink1', 'hum'],
  async make(E, A) {
    const F = new Orange(E), room = await E.image('assets/room.webp', { repeat: true }), wall = { uWallD: hex('#c9715d'), uWallN: hex('#74485a') };
    const T = E.text((x, pct) => { x.font = '600 .235px Sans'; x.textAlign = 'left'; x.fillText('Loading', .13, .31); x.textAlign = 'right'; x.fillText(pct + '%', 4.67, .31); }, 4.8, .62, 240);
    const S = { t: 0, ph: 'load', p: 0, last: -1 }, tip = { x: 0, v: 0 }, open = { x: 0, v: 0 }; let q = 0, pp = 0, pv = 0, wob = 0, wv = 0, glow = 0, N = 1, rung = -1;
    const roll = A.loop('roll', { g: 0, lp: 620, rate: .7 }), rip = A.loop('peel', { g: 0, lp: 5200 }), hum = A.loop('hum', { g: 0, lp: 420 }), go = ph => { S.ph = ph; S.t = 0; rung = -1; };
    const spring = (s, to, k, c, dt) => { s.v += ((to - s.x) * k - s.v * c) * dt; s.x += s.v * dt; };
    return { S, get lum() { return 1 - N; }, click() { if (S.ph === 'done') go('back'); },
      step(dt) { S.t += dt; const t = S.t;
        // it peels the way a hand would: a pull, a short rest, another pull
        if (S.ph === 'load') { const u = clamp((t - .7) / 6.2); S.p = clamp(u - .028 * Math.sin(u * PI2 * 4)); if (u >= 1 && t > 7.1) go('done'); }
        else if (S.ph === 'done') { S.p = 1; if (t > 3.9) go('back'); }
        else { const u = ss(.55, 2.0, t); S.p = 1 - u; if (t > 2.5) go('load'); }
        q += (S.p - q) * (1 - Math.exp(-dt * 16)); const v = (q - pp) * 2 * HL / dt, sp = Math.abs(v); pp = q; wv += (-wob * 160 - wv * 7 + (v - pv) * 14) * dt; wob += wv * dt; pv = v;
        const up = S.ph === 'done' && t > .15 && t < 3.6; spring(tip, up ? 1 : 0, 60, 13, dt); spring(open, S.ph === 'done' && t > .55 && t < 3.25 ? 1 : 0, 70, 10.5, dt);
        if (S.ph === 'done') { const n = Math.floor((t - .55) / .075); if (n !== rung && n >= 0 && n < 6) { rung = n; A.play('clink1', { g: .20, rate: .8 * 2 ** ([0, 4, 7, 11, 14, 19][n] / 12), pan: .3, rev: .7 }); if (n === 0) A.play('wing1', { g: .35, rate: .8, pan: .3 }); } if (n === 36 && rung !== 36) { rung = 36; A.play('wing2', { g: .3, rate: .85, pan: .3 }); A.play('wood1', { g: .15, rate: .8, lp: 1500, pan: .3, delay: .16 }); } }
        const g = q * (.75 + .25 * q) + Math.max(open.x, 0) * .75; glow += (g - glow) * (1 - Math.exp(-dt * 9)); N += (lerp(.94, .30, q) - .22 * clamp(open.x) - N) * (1 - Math.exp(-dt * 6));
        const X = q * 2 * HL - HL; rip.set({ g: clamp(sp / 1.4) * .62 * ss(.004, .03, q), rate: (v > 0 ? .85 : 1.12) + clamp(sp / 4) * .3, pan: X * .3 }, .03); roll.set({ g: clamp(sp / 4) * .38, pan: X * .3 }); hum.set({ g: .06 * glow }, .1);
        if (S.ph === 'back' && q < .004 && !S.hit) { S.hit = 1; A.play('thud', { g: .5, rate: .95, pan: -.4 }); A.play('wood1', { g: .2, rate: .7 + rnd(.05), lp: 1500, pan: -.4 }); } if (S.ph === 'load') S.hit = 0;
        const r = Math.round(S.p * 100); if (r !== S.last) { S.last = r; S.dirty = 1; } },
      draw(t) { if (S.dirty) { T.draw(S.last); S.dirty = 0; } E.begin(); F.bend(q + .10 * Math.sin(Math.PI * q), q * 2 * HL - HL, wob); F.draw({ uT: t, uX: 0, uN: N, uGlow: Math.max(glow, 0), uRoom: room, uText: T.t, uInk: 1, ...wall }, tip.x, open.x); E.end({ bloom: .28 + .5 * N, th: 1, vig: .14 + .2 * N, t }); } };
  } };
const PI2 = Math.PI * 2;
