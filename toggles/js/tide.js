import { clamp, lerp, ss, hex } from './core.js';
// A real wave, filmed from straight above. Holding moves through the footage; the sand and the writing under it are drawn here.
// wave.webp: the frames. wave-map.webp: for each frame, where the water is (red) and how it moves until the next one (green, blue).
const AT = [0,2,4,6,8,9,11,13,15,16,18,20,22,23,25,27,29,30,32,34,36,38,39,41,43,45,46,48,50,52,53,55,57,59,60,62,64,66,68,69,71,73,75,76,78,80,82,83,85,87,89,90,92,94,96].map(i => i / 23.976), COLS = 6, FW = 720, FH = 322, MW = 240, MH = 108;
// left edge of the water in percent of the frame, bottom to top, for the frames before it covers everything
const EDGE = [[81,78,78,77,73,77,74,68,66,59],[80,77,76,77,73,75,71,66,62,58],[75,73,76,75,73,69,66,63,60,56],[72,70,75,72,67,65,63,59,55,52],[69,69,74,67,63,62,60,57,54,50],[61,66,64,59,58,57,56,52,50,49],[63,61,59,54,55,54,52,48,46,45],[59,58,59,53,54,50,48,45,44,43],[57,46,49,49,47,44,40,38,40,39],[41,46,45,42,39,36,33,33,35,34],[42,46,41,39,35,32,30,30,32,30],[37,34,30,26,26,24,24,24,25,23],[26,20,16,18,17,16,17,15,16,14],[19,16,12,14,11,13,9,10,10,7],[2,3,4,2,3,3,2,1,0,0]];
const FS = `uniform sampler2D uText,uSand,uA,uB,uMa,uMb;uniform float uS,uShift,uBack,uWet,uWetX[10],uErase,uWrite,uVel;out vec4 o;const float SZ=.17;
float txt(vec2 p,float l){vec2 q=(p-vec2(-2.25,-.6))/vec2(4.5,1.2);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return textureLod(uText,q,l).a*smoothstep(uWrite+.02,uWrite-.02,q.x+(q.y-.5)*.04);}
float sandH(vec2 p){float k=1.-uErase;vec2 w=p+(vec2(ns(p*17.),ns(p*17.+9.))-.5)*.016;float a=smoothstep(.02,.95,txt(w,2.)),b=txt(w,4.3);return (-a*.070+b*(.018+.040*ns(p*13.))*(1.-a)*(1.-a))*k+(ns(p*2.1)-.5)*.035+(ns(p*5.3)-.5)*.010;}
vec2 wuv(vec2 p){return vec2((p.x-uShift+2.35)/4.7,(p.y+1.051)/2.102);}
vec4 wave(vec2 p){vec2 u=wuv(p);vec2 c=clamp(u,.002,.998);vec4 m=texture(uMa,c);vec2 f=(m.gb*255.-128.)/127.*128.;f=f*vec2(1.,-1.)/vec2(720.,322.);vec2 a=clamp(u-f*uS,.002,.998),b=clamp(u+f*(1.-uS),.002,.998);
 vec3 A=texture(uA,a).rgb,B=texture(uB,b).rgb;float k=mix(texture(uMa,a).r,texture(uMb,b).r,uS);return vec4(mix(A,B,uS),smoothstep(.25,.75,k));}
float cover(vec2 p,vec4 w,out float foam){foam=smoothstep(.53,.88,w.b);if(uBack<=0.)return w.a*max(smoothstep(.02,.40,foam),smoothstep(.4,.9,texture(uMa,clamp(wuv(p-vec2(.20,0.)),.002,.998)).r));
 float r=p.x-(-3.7+uBack*6.7+.30*sin(p.y*1.8+1.)+.55*(ns(vec2(p.y*1.7,3.))-.5)+.25*(ns(p*5.)-.5));float th=1.-smoothstep(0.,1.5,r);return w.a*smoothstep(th-.06,th+.30,foam*.92+.06)*step(0.,r+.3);}
float wetAt(vec2 p){float y=clamp((p.y+1.051)/2.102,0.,1.)*9.;int i=int(min(floor(y),8.));float x=mix(uWetX[i],uWetX[i+1],smoothstep(0.,1.,y-float(i)));return smoothstep(-.05,.07,p.x-x+(ns(p*8.)-.5)*.08)*uWet;}
void main(){vec2 p=world(gl_FragCoord.xy);float d=sdPill(p);vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p);float rs=rimShadow(P,SUN,.35,.8);
 vec3 c=uWallD*(.96+.08*fbm(p*2.5))*dayLight(p,P,n,rs,ao);
 float in_=smoothstep(-W*.42+.7/uPx,-W*.42-1.5/uPx,d);
 if(in_>0.){float wet=wetAt(p),dry=1.-wet;float e=.010;
  vec2 g=vec2(sandH(p+vec2(e,0))-sandH(p-vec2(e,0)),sandH(p+vec2(0,e))-sandH(p-vec2(0,e)))/(2.*e);
  float gr=texture(uSand,p*.55).r,g1=texture(uSand,p*.55+vec2(.0022,0)).r,g2=texture(uSand,p*.55+vec2(0,.0022)).r;float sp=h21(floor(p*150.));
  vec3 N=normalize(vec3(-g*.95-vec2(g1-gr,g2-gr)*mix(.6,1.7,dry),1.));
  float h0=sandH(p),sh=0.;for(int i=1;i<9;i++){float s=float(i)*.018;sh=max(sh,(sandH(p+SUN.xy*s)-h0-SUN.z*s*.55)/.026);}sh=1.-smoothstep(0.,1.,sh)*.62;
  float edge=rimShadow(vec3(p,-SZ),SUN,.35,.6);float sao=mix(.62,1.,smoothstep(0.,.34,-d-W*.4));
  // dry sand is pale; damp sand goes the brown of the footage. Dark and bright grains are scattered over both.
  vec3 al=mix(vec3(.60,.43,.285),vec3(.345,.232,.148),wet)*(.72+.62*gr);al*=1.+.30*(sp-.5)*dry;al=mix(al,al*vec3(.45,.42,.40),step(.988,sp)*.6*dry);al=mix(al,vec3(.80,.72,.60),step(sp,.008)*.4*dry);
  al*=1.-.42*txt(p,2.2)*(1.-uErase);al*=.95+.10*fbm(p*1.6);
  vec3 lt=vec3(1.,.955,.89)*1.16*max(dot(N,SUN),0.)*sh*edge+vec3(.86,.92,1.)*.36*sao;vec3 s=al*lt;
  // wet sand mirrors the sky for a moment
  vec3 Nw=normalize(vec3(-g*.6-vec2(g1-gr,g2-gr)*.16,1.));float gls=pow(max(dot(Nw,normalize(SUN+vec3(0,0,1.))),0.),30.);s+=wet*edge*(vec3(1.,.97,.92)*gls*.10)+wet*sao*vec3(.85,.93,1.)*.030;
  vec4 w=wave(p);float foam;float cv=cover(p,w,foam);
  // the foam stands a little above the sand, so it throws a thin shadow
  float f2;vec2 q=p+SUN.xy*.075;float cs=cover(q,wave(q),f2);s*=1.-.42*cs*(1.-cv);
  // a film of water runs ahead of the lace on its way back
  vec3 wc=pow(w.rgb,vec3(2.2));wc=mix(vec3(dot(wc,vec3(.3,.6,.1))),wc,1.08);
  vec2 px=vec2(1.6/uPx);vec3 bl=(wave(p+px).rgb+wave(p-px).rgb+wave(p+px*vec2(1,-1)).rgb+wave(p+px*vec2(-1,1)).rgb)*.25;wc*=1.+clamp(dot(w.rgb-bl,vec3(1.)),-.2,.2)*1.1;
  wc*=(vec3(1.,.97,.93)*.80*edge+vec3(.86,.93,1.)*.27*sao)*1.04;
  // the writing shows through where the water is clear, until it is gone
  wc*=1.-.42*txt(p,3.)*(1.-uErase)*(1.-foam);
  s=mix(s,wc,cv);
  float men=exp(-pow((d+W*.50)*26.,2.));s*=1.-men*.25;c=mix(c,s,in_);}
 o=vec4(max(c,0.),1);}`;
// letters as strokes, the way a finger would write them: [path, width]
const PEN = { H: ['M0-16.2L.4 0M9.2-16.6L8.8 .2M.2-8L8.9-8.4', 9], o: ['M4.6-9.6C1-10-.3-7-.2-4.6C0-1.4 2 .2 4.4 .1C7.4 0 9-2.4 8.8-5.2C8.6-8.2 6.6-10 3.4-9.3', 9], l: ['M0-16.8L.3 0', .3], d: ['M8.1-6.4C7.6-9 5.6-9.9 4-9.6C1.2-9.2-.2-7-.1-4.5C0-1.6 1.8 .2 4.2 .1C6.6 0 8-2 8.2-4.6M8.1-17L8.5 .1', 8.4],
  t: ['M3-14.6L3.1-3C3.1-.6 4.6 .2 6.6-.5M-.2-9.7L6.4-10.2', 6.4], e: ['M.2-5.1L8.2-5.7C8.2-8.4 6.4-9.8 4.4-9.7C1.4-9.6-.2-7.2-.1-4.6C0-1.6 2 .2 4.6 .1C6.2 0 7.4-.6 8.3-1.8', 8.2], D: ['M.5-16.2L.3 .1M-.4-16.2C7-16.8 11-13 10.9-8.2C10.8-3 6.8 .3-.4 0', 11] };
function pen(x, s) {
  const G = 4.5, SP = 8.5; let w = -G; for (const c of s) w += c === ' ' ? SP - G : PEN[c][1] + G; const k = Math.min(.0275, 3.80 / w); let u = 2.25 - w * k / 2;
  x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = 2.7; let i = 0;
  for (const c of s) { i++; if (c === ' ') { u += (SP - G) * k; continue; } const j = Math.sin(i * 12.9) , q = Math.cos(i * 7.3); x.save(); x.translate(u, .82 + q * .012); x.rotate(j * .035); x.scale(k, k * (1 + q * .03)); x.stroke(new Path2D(PEN[c][0])); x.restore(); u += (PEN[c][1] + G) * k; }
}
export default {
  id: 'tide', title: 'Tide', kind: 'hold', sounds: ['sea', 'foam', 'splash', 'drop', 'paper2', 'thud', 'bubble2'],
  async make(E, A) {
    const P = E.scene(FS), sand = await E.image('assets/sand.webp', { repeat: true });
    const load = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }; const [film, map] = await Promise.all(['assets/wave.webp', 'assets/wave-map.webp'].map(load));
    // only the two frames in use live on the graphics card
    const slot = () => { const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, x: c.getContext('2d', { alpha: false }), t: null }; }; return { k: -1, f: mk(FW, FH), m: mk(MW, MH) }; }; let sa = slot(), sb = slot();
    const fill = (s, k) => { if (s.k === k) return; s.k = k; const cx = k % COLS, cy = Math.floor(k / COLS); s.f.x.drawImage(film, cx * FW, cy * FH, FW, FH, 0, 0, FW, FH); s.m.x.drawImage(map, cx * MW, cy * MH, MW, MH, 0, 0, MW, MH); s.f.t = E.texture(s.f.c, { mip: false, prev: s.f.t || undefined }); s.m.t = E.texture(s.m.c, { mip: false, prev: s.m.t || undefined }); };
    const T = E.text((x, s) => { x.filter = 'blur(2px)'; pen(x, s); x.filter = 'none'; }, 4.5, 1.2, 260);
    const FULL = 1.36, END = AT[AT.length - 1];
    const S = { p: 0, v: 0, f: 0, b: 0, ph: 'idle', t: 0, hold: false, wet: 0, erase: 0, write: 1.1, text: 'Hold to delete' }; T.draw(S.text); let C = 0; const wx = new Float32Array(10).fill(9);
    const sea = A.loop('sea', { g: 0, lp: 1200 }), foam = A.loop('foam', { g: 0 }); const go = p => { S.ph = p; S.t = 0; }; const scratch = () => A.play('paper2', { g: .5, rate: .72, lp: 2600 });
    const shift = () => 2.15 * (1 - ss(0, .42, S.p)) ** 1.2 + S.b * 1.5; const at = f => { let k = 0; while (k < AT.length - 2 && AT[k + 1] <= f) k++; return [k, clamp((f - AT[k]) / (AT[k + 1] - AT[k]))]; };
    const done = (text, next) => { go(next); S.text = text; T.draw(text); S.erase = 0; S.write = -.05; S.b = 0; S.p = 0; S.v = 0; S.f = 0; scratch(); };
    return { S, lum: 1, hold(on) { S.hold = on; if (on && S.ph === 'idle') A.play('thud', { g: .10, rate: 1.6 }); },
      step(dt) {
        C += dt; S.t += dt; const t = S.t, p0 = S.p, b0 = S.b;
        const flood = (to, k, c) => { S.v += ((to - S.p) * k - S.v * c) * dt; S.p = clamp(S.p + S.v * dt, 0, 1); if (S.p === 0 && S.v < 0) S.v = 0; };
        const churn = r => { S.f = Math.min(END, S.f + dt * r); }, ebb = T => { S.b = clamp(t / T) ** 1.45; churn(.62); };
        if (S.ph === 'idle') { S.hold ? flood(1.15, 2.5, 2.5) : flood(0, 5.2, 4.6); S.f = S.p * FULL; if (S.p >= 1) { go('over'); A.play('splash', { g: .30, rate: .7, lp: 5000 }); } }
        else if (S.ph === 'over') { churn(.95); S.erase = ss(0, .5, t); if (t > .85) go('back'); }
        else if (S.ph === 'back') { ebb(2.5); if (t > 2.75) { done('Deleted', 'wrote'); A.play('paper2', { g: .4, rate: .62, lp: 2200, delay: .42 }); } }
        else if (S.ph === 'wrote') { S.write = .12 + .82 * ss(0, .95, t); if (t > 2.3) go('again'); }
        else if (S.ph === 'again') { if (S.p < 1) { flood(1.25, 4.6, 3.0); S.f = S.p * FULL; } else { S.erase = ss(0, .35, S.f - FULL); churn(.95); if (S.f > FULL + .5) go('clear'); } }
        else if (S.ph === 'clear') { ebb(2.2); if (t > 2.4) { done('Hold to delete', 'rewrite'); A.play('paper2', { g: .4, rate: .8, lp: 2400, delay: .38 }); A.play('paper2', { g: .4, rate: .66, lp: 2400, delay: .74 }); } }
        else if (S.ph === 'rewrite') { S.write = -.05 + 1.15 * ss(0, 1.15, t); if (t > 1.2) go('idle'); }
        // damp sand: as far as the water has been, drying slowly
        const [k, s] = at(S.f), e0 = EDGE[Math.min(k, EDGE.length - 1)], e1 = EDGE[Math.min(k + 1, EDGE.length - 1)], sx = shift(), on = S.p > .01 && S.b === 0; if (on) { S.wet = 1; for (let i = 0; i < 10; i++) { const x = lerp(e0[i], e1[i], s) / 100; wx[i] = Math.min(wx[i], (x < .02 ? -3 : -2.35 + x * 4.7 + sx) ); } } else if (S.ph !== 'back' && S.ph !== 'clear') { S.wet = Math.max(0, S.wet - dt * .22); if (!S.wet) wx.fill(9); }
        const vel = ((S.p - p0) - (S.b - b0) * .8) / dt, sp = Math.abs(vel), cover = S.b > 0 ? 1 - S.b : S.p, fx = 2.3 - cover * 4.6; S.vel = vel;
        sea.set({ g: clamp(sp * .95 + cover * .18, 0, .95), lp: 700 + 3600 * clamp(sp * 1.1) + 900 * cover, rate: vel > 0 ? 1.05 : .9, pan: clamp(fx * .22, -.5, .5) }, .09); foam.set({ g: clamp((vel < -.03 ? sp * 1.1 : sp * .45) + (cover > .1 ? .05 : 0), 0, .6), pan: clamp(fx * .22, -.5, .5) }, .12);
      },
      draw(t) {
        const [k, s] = at(S.f); if (sb.k === k || sa.k === k + 1) [sa, sb] = [sb, sa]; fill(sa, k); fill(sb, k + 1);
        E.begin(); E.use(P, { uT: C, uText: T.t, uSand: sand, uA: sa.f.t, uB: sb.f.t, uMa: sa.m.t, uMb: sb.m.t, uS: s, uShift: S.p > .001 || S.b ? shift() : 9, uBack: S.b, uWet: ss(0, 1, S.wet), uWetX: wx, uErase: S.erase, uWrite: S.write, uWallD: hex('#dfeaec') }); E.full(); E.end({ bloom: .22, th: 1.1, vig: .12, t });
      } };
  } };
