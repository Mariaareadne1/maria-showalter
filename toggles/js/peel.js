import { HL, clamp, ss, hex, rnd } from './core.js';
import { PAINTED, roll as turn } from './painted.js';
export default {
  id: 'peel', title: 'Orange peel', kind: 'switch', aria: 'Orange peel, light mode', sounds: ['peel', 'roll', 'thud', 'wood1', 'switch1', 'hum'],
  async make(E, A, Slide) {
    const P = E.scene(PAINTED), blank = E.text(() => {}, .1, .1), S = new Slide(16, 7.4), wall = { uWallD: hex('#d5e4e6'), uWallN: hex('#4a6286') };
    blank.draw(); let X = -HL, px = X, N = 1, glow = 0, gv = 0, was = false; const roll = A.loop('roll', { g: 0, lp: 620, rate: .7 }), rip = A.loop('peel', { g: 0, lp: 5200 }), hum = A.loop('hum', { g: 0, lp: 420 });
    return { S, get lum() { return 1 - N; },
      step(dt) { X = S.step(dt); const v = (X - px) / dt, sp = Math.abs(v); px = X;
        N += (1 - ss(.40, .92, S.x) - N) * (1 - Math.exp(-dt * 7)); const g = ss(.05, .8, S.x); gv += ((g - glow) * 90 - gv * 13) * dt; glow += gv * dt;
        rip.set({ g: clamp(sp / 3.2) * .75 * ss(.01, .06, S.x), rate: (v > 0 ? .92 : 1.12) + clamp(sp / 6) * .25, pan: X * .3 }, .03); roll.set({ g: clamp(sp / 5) * .38, pan: X * .3 }); hum.set({ g: .07 * Math.max(glow, 0) * N }, .1);
        if (S.hit > .3) { A.play('thud', { g: clamp(S.hit * .22, .25, .6), rate: .95, pan: X * .4 }); A.play('wood1', { g: clamp(S.hit * .10, .1, .3), rate: .7 + rnd(.05), lp: 1500, pan: X * .4 }); }
        if ((N < .5) !== was) { was = N < .5; A.play('switch1', { g: .24, rate: was ? 1.05 : .85, lp: 3800 }); } },
      draw(t) { const a = turn(S.x); E.begin(); E.use(P, { uT: t, uX: X, uN: N, uA: a, uPe: a, uTip: 0, uOpen: 0, uB: Math.floor(t * 7), uGlow: Math.max(glow, 0), uInk: 0, uText: blank.t, ...wall }); E.full(); E.end({ bloom: .16 + .5 * N, th: 1, vig: .08 + .26 * N, t }); } };
  } };
