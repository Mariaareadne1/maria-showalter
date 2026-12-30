import { HL, clamp, lerp, ss, hex, rnd } from './core.js';
const FS = `uniform sampler2D uText;uniform float uTip,uI,uRod,uRodX,uWord,uAmb;out vec4 o;
void main(){vec2 p=world(gl_FragCoord.xy);vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p);
 vec3 Lp=vec3(uTip,.0,.34);vec3 L=Lp-P;float sh=rimShadow(P,L,.5,length(L.xy));
 vec3 hot=vec3(1.,.66,.34);vec3 al=uWallN*(.93+.14*fbm(p*3.));
 float ks=rimShadow(P,SUN,.35,.8);vec3 lt=vec3(.55,.68,1.)*uAmb*(ao*.45+.75*ks*max(dot(n,SUN),0.));
 lt+=hot*uI*lamp(P,n,Lp,.16)*sh*2.7;
 lt+=hot*uWord*(lamp(P,n,vec3(-1.5,.1,.8),1.)+lamp(P,n,vec3(0,.1,.8),1.)+lamp(P,n,vec3(1.5,.1,.8),1.))*1.15*ao;
 vec3 c=al*lt; c+=hot*uI*ggx(n,normalize(L),vec3(0,0,1),.38)*sh*.32/(dot(L,L)+.2);
 // printed label, lit by the sparks like the wall is
 vec2 q=(p-vec2(-2.4,-1.86))/vec2(4.8,.62); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float a=texture(uText,q).a;c=mix(c,vec3(.95,.92,.86)*(lt*.75+.22),a);}
 // the sparkler: a wire with a rough grey coating, eaten away behind the tip
 float x0=-HL-.62+uRodX,x1=HL+.72+uRodX; float body=smoothstep(uTip-.015,uTip+.03,p.x+(.05*(ns(p*40.)-.5)));
 float handle=smoothstep(HL+.3,HL+.33,p.x-uRodX); float r=mix(.026,mix(.072+.010*ns(vec2(p.x*24.,p.y*30.)),.027,handle),body); float y=p.y+.01*sin(p.x*2.);
 float xx=p.x-clamp(p.x,x0+r,x1-r);float d=length(vec2(xx,y));
 float shd=smoothstep(r+.10,r*.4,length(vec2(xx,y+.05)));c*=1.-shd*.55*uRod*step(-.9,-abs(y)-.0);
 float a=smoothstep(r+1./uPx,r-1./uPx,d)*uRod; if(a>0.){vec3 N=normalize(vec3(xx/r,y/r,sqrt(max(1.-d*d/(r*r),0.))+.05)); vec2 g=vec2(ns(p*70.)-.5,ns(p*70.+9.)-.5)*body*(1.-handle);N=normalize(N+vec3(g*1.3,0.));
  vec3 Q=vec3(p,-.15);vec3 l=Lp-Q;float at=1./(dot(l,l)+.05);vec3 m=mix(vec3(.05,.045,.042),mix(vec3(.30,.30,.32),vec3(.42,.42,.44),handle),body);
  vec3 k=m*(vec3(.55,.68,1.)*uAmb*(.6+.6*max(dot(N,SUN),0.))+hot*uI*at*(max(dot(N,normalize(l)),0.)*.7+.12));k+=vec3(.7,.8,1.)*uAmb*handle*pow(max(dot(N,normalize(SUN+vec3(0,0,1))),0.),40.)*.9;
  float heat=(1.-body)*exp(-max(uTip-p.x,0.)*2.4)*step(p.x,uTip+.1)*uI;k+=vec3(3.2,.55,.07)*heat*heat*2.;c=mix(c,k,a);}
 o=vec4(max(c,0.),1);}`;
export default {
  id: 'sparkler', title: 'Sparkler', hint: 'Tap to light it again', kind: 'load', sounds: ['fizz', 'crackle', 'boom', 'distant', 'ignite', 'tick1'], ui: 'dark',
  async make(E, A) {
    const P = E.scene(FS), wall = hex('#434c66'); const T = E.text((x, pct) => { x.font = '600 .235px Sans'; x.textAlign = 'left'; x.fillText('Loading 2027', .13, .31); x.textAlign = 'right'; x.fillText(pct + '%', 4.67, .31); }, 4.8, .62, 240);
    // 2027 as single pen strokes, so the sparks write it the way a long exposure would
    const pts = [], pen = (f, n) => { for (let i = 0; i < n; i++) pts.push(f(i / (n - 1))); };
    const two = ox => { pen(u => { const a = 2.75 - u * 3.55; return [ox + .02 + .50 * Math.cos(a), .42 + .50 * Math.sin(a)]; }, 150); pen(u => [ox + lerp(.365, -.52, u), lerp(.065, -.92, u) - .10 * Math.sin(u * 3.14)], 105); pen(u => [ox + lerp(-.52, .56, u), -.92], 95); };
    two(-2.05); pen(u => { const a = 1.57 + u * 6.283; return [-.70 + .54 * Math.cos(a), .92 * Math.sin(a)]; }, 290); two(.66); pen(u => [lerp(1.52, 2.56, u), .92], 95); pen(u => [lerp(2.56, 1.86, u) + .06 * Math.sin(u * 3.14), lerp(.92, -.92, u)], 165);
    const S = { t: 0, ph: 'in', p: 0, tip: -9, I: 0, word: 0, rodX: 6, rod: 1, last: -1 }; let sp = [], letters = [];
    const fizz = A.loop('fizz', { g: 0, hp: 900 }), crk = A.loop('crackle', { g: 0, rate: 1.5 }); let fl = 0;
    const go = ph => { S.ph = ph; S.t = 0; };
    const emit = (x, y, vx, vy, life, h, w = .0065) => sp.length < 3200 && sp.push({ x, y, vx, vy, l: life, L: life, h, w, k: 0 });
    const fan = (n, sMin, sMax, h) => { for (let i = 0; i < n; i++) { const a = rnd(Math.PI * 2), s = sMin + (sMax - sMin) * rnd() ** 1.6; emit(S.tip, 0, Math.cos(a) * s, Math.sin(a) * s, rnd(.16, .5), h ?? rnd(.75, 1)); } };
    const burst = () => { go('burst'); fan(700, 2, 15, 1); A.play('boom', { g: .8 }); A.play('ignite', { g: .8, rate: .8 }); A.play('distant', { g: .9, delay: .55, rev: .4 });
      letters = []; for (let i = 0; i < 1900; i++) { const m = i % pts.length, q = pts[m], j = i < pts.length ? .008 : .035; const a0 = rnd(6.283), s0 = 9 * Math.sqrt(rnd()); letters.push({ x: S.tip, y: 0, vx: Math.cos(a0) * s0 - 2, vy: Math.sin(a0) * s0, tx: q[0] + rnd(-j, j), ty: q[1] + rnd(-j, j), d: .10 + m / pts.length * .85 + rnd(.07), l: 1, s: rnd(100) }); } };
    let acc = 0;
    return { S, click() { if (S.ph !== 'in') { sp = []; letters = []; S.rodX = 6; go('in'); } },
      step(dt) {
        S.t += dt; const t = S.t; fl += dt; const flick = .82 + .22 * Math.sin(fl * 61) * Math.sin(fl * 37.3) + rnd(-.14, .14);
        if (S.ph === 'in') { S.p = 0; S.word = 0; S.rod = 1; S.I = 0; S.rodX = 6 * Math.pow(1 - ss(0, .75, t), 2); S.tip = -HL - .62 + S.rodX; if (t > .62 && !S.tk) { S.tk = 1; A.play('tick1', { g: .16, rate: .7 }); } if (t > 1.0) { S.tk = 0; go('burn'); fan(160, 2, 9); A.play('ignite', { g: .75 }); } }
        if (S.ph === 'burn') { const D = 6.4, u = clamp(t / D); S.p = clamp(u + .035 * Math.sin(u * 12.5) * (1 - u) + .02 * Math.sin(u * 31) * u * (1 - u)); S.tip = lerp(-HL - .62, HL + .30, S.p); S.I = ss(0, .12, t) * flick * (1 + 1.6 * Math.exp(-t * 7)); acc += dt * 560; const n = acc | 0; acc -= n; fan(n, 1.2, 7.2); if (u >= 1) burst(); }
        if (S.ph === 'burst') { const t = S.t; S.p = 1; S.I = Math.exp(-t * 3.2) * 7; S.rod = 1; S.word = ss(.25, 1.1, t) * (1 - ss(3.0, 3.9, t)) * (.9 + .12 * flick);
          for (const q of letters) { if (t < q.d) { q.vx *= .9; q.vy *= .9; q.x += q.vx * dt; q.y += q.vy * dt; q.a = ss(0, .05, t) * .5; } else if (t < 3.0 + q.d * .45) { const k = 1 - Math.exp(-dt * 11); q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k; q.a = 1; if (rnd() < dt * .8) { const a = rnd(6.28), s = rnd(.5, 2.4); emit(q.x, q.y, Math.cos(a) * s, Math.sin(a) * s + .4, rnd(.15, .4), .85, .005); } q.vx = rnd(-.5, .5); q.vy = rnd(-.3, .8); } else { q.vy -= 3.4 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a = Math.max(0, q.a - dt * 1.25); } }
          if (t > 4.4) { letters = []; S.rodX = 6; go('in'); } }
        const nx = []; for (const q of sp) { q.l -= dt; const dr = Math.exp(-dt * 4.4); q.vx *= dr; q.vy = q.vy * dr - 4.2 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.l > 0) nx.push(q); else if (!q.c && q.L > .22 && rnd() < .5 && q.w > .0055) { const m = 3 + rnd(3) | 0; for (let i = 0; i < m; i++) { const a = rnd(6.28), s = rnd(1.2, 2.6); nx.push({ x: q.x, y: q.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: .13, L: .13, h: .95, w: .0045, c: 1 }); } } } sp = nx;
        const sub = Math.round(S.p * 100); if (sub !== S.last) { S.last = sub; S.dirty = 1; }
        const b = S.ph === 'burn'; fizz.set({ g: b ? .42 * clamp(S.I) + .06 : S.word * .2, pan: b ? S.tip * .22 : 0, rate: b ? 1.05 + .25 * S.p : 1.35 }); crk.set({ g: b ? .5 : S.word * .5 });
      },
      draw(t) {
        if (S.dirty) { T.draw(S.last); S.dirty = 0; } E.begin(); E.use(P, { uT: t, uText: T.t, uTip: S.ph === 'burst' ? HL + .3 : S.tip, uI: Math.max(S.I, 0), uRod: S.rod, uRodX: S.rodX, uWord: S.word, uAmb: .36, uWallN: wall }); E.full();
        if (S.ph === 'burn') { const x = S.tip, I = S.I; E.spark(x, 0, 0, 0, 1.5, 3, [1, .55, .22], .30 * I); E.spark(x, 0, 0, 0, .34, 2, [1, .82, .55], 2.4 * I); E.spark(x, 0, 0, 0, .10, 1.2, [1, .97, .9], 14 * I);
          for (let i = 0; i < 26; i++) { const a = rnd(6.283), l = rnd(.12, .5) * rnd(.6, 1.35), d = [Math.cos(a), Math.sin(a)]; E.spark(x + d[0] * l * .9, d[1] * l * .9, d[0] * l * .8, d[1] * l * .8, .0065, 1, [1, .78, .46], 3.2); } }
        if (S.ph === 'burst' && S.t < .5) { const k = Math.exp(-S.t * 9); E.spark(HL + .3, 0, 0, 0, 3.4, 3, [1, .7, .4], 2 * k); E.spark(HL + .3, 0, 0, 0, .6, 2, [1, .95, .85], 16 * k); }
        for (const q of sp) { const u = q.l / q.L, h = q.h * (.45 + .55 * u); E.spark(q.x, q.y, q.vx * .011, q.vy * .011, q.w, 1, [1, .30 + .55 * h * h, .06 + .55 * h ** 4], 5.2 * Math.min(1, u * 2.2)); }
        for (const q of letters) { const tw = .55 + .45 * Math.sin(t * 23 + q.s * 9); E.spark(q.x, q.y, q.vx * .006, q.vy * .006, .017, 1.1, [1, .74, .40], 5 * q.a * tw); if (q.s < 9 && S.t > q.d + .2) { const a = rnd(6.28), l = rnd(.05, .16); E.spark(q.x + Math.cos(a) * l, q.y + Math.sin(a) * l, Math.cos(a) * l, Math.sin(a) * l, .005, 1, [1, .78, .46], 3 * q.a); } if (q.s > 88) E.spark(q.x, q.y, 0, 0, .34, 2.6, [1, .55, .22], .16 * q.a); }
        E.flush(); E.end({ bloom: .85, th: .8, vig: .35, t });
      } };
  } };
