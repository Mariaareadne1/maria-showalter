import { HL, clamp, ss, hex, rnd } from './core.js';
import { Orange } from './fruit.js';
export default {
  id: 'peel', title: 'Orange peel', kind: 'switch', aria: 'Orange peel, light mode', sounds: ['peel', 'roll', 'thud', 'wood1', 'switch1', 'hum'],
  async make(E, A, Slide) {
    const F = new Orange(E), room = await E.image('assets/room.webp', { repeat: true }), S = new Slide(30, 9.2), wall = { uWallD: hex('#cfe0d2'), uWallN: hex('#4d6a68') };
    let X = -HL, px = X, pv = 0, N = 1, glow = 0, gv = 0, wob = 0, wv = 0, was = false; const roll = A.loop('roll', { g: 0, lp: 620, rate: .7 }), rip = A.loop('peel', { g: 0, lp: 5200 }), hum = A.loop('hum', { g: 0, lp: 420 });
    return { S, get lum() { return 1 - N; },
      step(dt) { X = S.step(dt); const v = (X - px) / dt, sp = Math.abs(v); px = X; wv += (-wob * 160 - wv * 7 + (v - pv) * 14) * dt; wob += wv * dt; pv = v;
        N += (1 - ss(.38, .92, S.x) - N) * (1 - Math.exp(-dt * 7)); const g = ss(.03, .75, S.x) * (1 + .9 * Math.sin(PI_(S.x))); gv += ((g - glow) * 90 - gv * 13) * dt; glow += gv * dt;
        rip.set({ g: clamp(sp / 3.2) * .75 * ss(.01, .06, S.x), rate: (v > 0 ? .92 : 1.12) + clamp(sp / 6) * .25, pan: X * .3 }, .03); roll.set({ g: clamp(sp / 5) * .38, pan: X * .3 }); hum.set({ g: .07 * Math.max(glow, 0) * N }, .1);
        if (S.hit > .3) { A.play('thud', { g: clamp(S.hit * .22, .25, .6), rate: .95, pan: X * .4 }); A.play('wood1', { g: clamp(S.hit * .10, .1, .3), rate: .7 + rnd(.05), lp: 1500, pan: X * .4 }); }
        if ((N < .5) !== was) { was = N < .5; A.play('switch1', { g: .24, rate: was ? 1.05 : .85, lp: 3800 }); } },
      draw(t) { E.begin(); F.bend(S.x, X, wob); F.draw({ uT: t, uX: X, uN: N, uGlow: Math.max(glow, 0), uRoom: room, ...wall }); E.end({ bloom: .28 + .55 * N, th: 1, vig: .12 + .28 * N, t }); } };
  } };
const PI_ = x => Math.PI * clamp(x);
