import { HL, clamp, lerp, ss, hex, rnd } from './core.js';
const PANELFS = `uniform sampler2D uRoom;uniform vec2 uJ;uniform float uGlow,uSp;out vec4 o;
float caus(vec2 u,float t){vec2 p=mod(u*4.4,2.*PI)-250.,i=p;float c=1.;for(int n=0;n<5;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}c/=5.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
float surf(vec2 p){float w=0.;w+=ns(p*2.2+vec2(uT*.45,uT*.2))*.6;w+=ns(p*4.7-vec2(uT*.35,uT*.5))*.3;float r=length((p-uJ)*vec2(1.,1.2));w+=sin(r*9.-uT*5.)*.10*exp(-r*1.6)*(.25+uSp);return w;}
void main(){vec2 p=world(gl_FragCoord.xy);float d=sdPill(p);float inW=smoothstep(-W*.50-1.5/uPx,-W*.50-4./uPx,d);
 vec2 e=vec2(.012,0);vec2 g=vec2(surf(p+e.xy)-surf(p-e.xy),surf(p+e.yx)-surf(p-e.yx))/.024;
 vec2 q=p-g*.045*inW*smoothstep(-W*.5,-W-.12,d);vec3 P=vec3(q,hgt(q)),n=nrm(q,1.);float ao=slotAO(q);
 float sh=rimShadow(P,SUN,1.0,.8);vec3 al=mix(uWallD,uWallN,uN)*(.96+.08*fbm(p*2.5));
 float ca=caus(q*1.15+.3,uT*.55+4.);vec2 jo=q-uJ-vec2(.36,-.42)*.62;float js=smoothstep(.95,.25,length(jo*vec2(.9,1.2)))*.46;
 vec3 day=dayLight(p,P,n,sh*(1.-js*inW),ao);vec3 cy=vec3(.10,.75,1.),vi=vec3(.55,.22,1.);
 vec3 Lj=vec3(uJ,.05);vec3 gl=(cy*.8+vi*.45)*uGlow;
 vec3 night=vec3(.13,.24,.52)*.16*ao+gl*lamp(P,n,Lj,.22)*mix(1.,ao,.5)*.62;
 vec3 c=al*mix(day,night,uN);
 // water: sunlight net on the floor, colour with depth, a shiny moving skin
 float dep=clamp((-P.z-.10)/.42,0.,1.);vec3 wc=al*vec3(.50,.93,.97);
 vec3 dw=wc*(day*mix(vec3(1.),vec3(.30,.74,.84),dep)+vec3(.95,1.,.9)*ca*.72*sh*dep*(1.-js));
 vec3 nw=uWallN*vec3(.35,.8,1.)*(vec3(.10,.22,.50)*.13*ao+gl*lamp(P,n,Lj,.16)*(.75+ca*1.6)*.9);
 vec3 N=normalize(vec3(-g*.16,1.));vec3 rd=reflect(vec3(0,0,-1),N);vec2 ru=vec2(atan(rd.x,-rd.y)/(2.*PI)+.5,.5+asin(clamp(rd.z,-1.,1.))/PI);
 vec3 w=mix(dw,nw,uN);float sp=pow(max(dot(N,normalize(SUN+vec3(0,0,1))),0.),260.);
 float gs=dot(N,normalize(vec3(-.085,.10,1.)));float gl2=smoothstep(.9978,.9999,gs)*smoothstep(.30,.8,ns(p*3.+uT*.3));
 w+=vec3(1.,.98,.92)*gl2*.05*(1.-uN)+mix(vec3(.045,.06,.07),vec3(.0012,.003,.008),uN)*clamp(.5+g.y*.9-g.x*.5,0.,1.);
 float men=exp(-pow((d+W*.56)*30.,2.));w+=men*mix(vec3(.5),vec3(.05,.12,.2)+gl*.10,uN)*.5; // the meniscus where water meets the wall
 c=mix(c,w,inW);o=vec4(max(c,0.),1);}`;
const NOISE = `float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
const BVS = `#version 300 es
precision highp float;uniform vec2 uRes,uC,uJ;uniform float uPx,uA,uC1,uT,uIn;out vec3 n;out vec2 uv;out vec2 wp;const int U=34,V=128;
vec3 bell(float u,float v){float c=uC1;float a=u*1.86;float w=.68*(1.-.26*c*smoothstep(.15,1.,u)),h=.60*(1.+.22*c);float r=w*pow(sin(min(a,1.5708)),.80);if(a>1.5708)r*=1.-(a-1.5708)*(.42+1.1*c);
 float x=h*cos(a)-.10;float lap=smoothstep(.80,1.,u);float sc=abs(cos(v*8.+.3*sin(v*3.)));x-=lap*.070*sc*(.8+.2*sin(v*5.));r*=1.-lap*.05*(1.-sc);r*=1.+.014*sin(v*3.+uT*1.1)*u+.010*sin(v*7.-uT*1.7)*u*u;x+=.012*sin(v*2.+uT*.9)*u;
 r*=mix(1.,.86,uIn);x=mix(x,x*.84-.03,uIn);return vec3(x,r*cos(v),r*sin(v));}
void main(){int q=gl_VertexID/6,k=gl_VertexID%6;ivec2 g=ivec2(q%U,q/U)+ivec2(k==1||k==2||k==4?1:0,k==2||k==4||k==5?1:0);float u=float(g.x)/float(U),v=float(g.y)/float(V)*6.28318;
 vec3 p=bell(u,v),a=bell(u+.01,v)-bell(max(u-.01,0.001),v),b=bell(max(u,.02),v+.02)-bell(max(u,.02),v-.02);vec3 N=normalize(cross(b,a));
 float t=.42;mat3 T=mat3(cos(t),0,sin(t),0,1,0,-sin(t),0,cos(t));p=T*p;N=T*N;float ca=cos(uA),sa=sin(uA);mat3 Z=mat3(ca,sa,0,-sa,ca,0,0,0,1);p=Z*p;N=Z*N;n=N;uv=vec2(u,v);wp=uJ+p.xy;gl_Position=vec4((wp-uC)*uPx/uRes*2.,0,1);}`;
const BFS = `#version 300 es
precision highp float;in vec3 n;in vec2 uv,wp;uniform float uN,uGlow,uIn,uT,uC1;out vec4 o;const float HL=${HL.toFixed(3)};${NOISE}
void main(){vec3 N=normalize(n);float nz=abs(N.z),f=1.-nz,u=uv.x,v=uv.y;
 vec2 pc=vec2(cos(v),sin(v))*u;                                     // looking down on the bell: noise here has no seam and no pinched pole
 float th=1.-exp(-mix(.34,.16,uIn)/max(nz,.10));                                 // more jelly to look through near the outline
 float mott=.55*ns(pc*9.)+.30*ns(pc*23.)+.15*ns(pc*51.);
 float wv=v+.05*(ns(pc*6.)-.5);float fine=pow(.5+.5*cos(wv*64.),3.)*(.35+.65*ns(vec2(u*7.,floor(wv*64./6.2832+.5))))*smoothstep(.42,.80,u);  // muscle lines, broken and uneven
 float canal=pow(.5+.5*cos(wv*16.),26.)*smoothstep(.30,.62,u)*(.45+.55*ns(pc*14.));
 float mar=smoothstep(.80,.965,u)*(.6+.4*ns(vec2(v*26.,u*9.)));float edge=smoothstep(.955,1.,u)*(.5+.5*ns(vec2(v*40.,3.)));
 // the four horseshoes sit inside, soft edged and a little ragged
 float gq=(fract(v/1.5708)-.5)*2.;vec2 gp=vec2((u-.36)*4.6,gq*1.15);gp+=.16*(vec2(ns(pc*17.),ns(pc*17.+7.))-.5);float gr=length(gp-vec2(-.05,0.));
 float go=exp(-pow((gr-.52)*5.2,2.))*(1.-.75*smoothstep(.15,.55,gp.x)*(1.-smoothstep(.2,.5,abs(gp.y))))*(.65+.6*ns(pc*38.));go*=uIn;
 float k=mix(.62,1.,step(0.,N.z));vec3 L=normalize(vec3(-.52,.62,.72));float wrap=.5+.5*dot(N,L);
 vec3 Nw=normalize(N+.10*vec3(ns(pc*7.+uT*.2)-.5,ns(pc*7.+4.-uT*.2)-.5,0.));float hs=max(dot(Nw,normalize(L+vec3(0,0,1))),0.);float hl=(pow(hs,140.)*.9+pow(hs,18.)*.10)*step(0.,N.z)*(1.-uIn);
 float body=th*(.50+.55*mott)+.16*fine+.13*canal+.34*mar+.22*edge;
 // day: clear jelly, milky where it is thick, tinted by the water behind it
 vec3 dc=mix(vec3(.62,.83,.90),vec3(1.,.985,.97),clamp(.25+.75*wrap,0.,1.))*(.62+.50*wrap);dc=mix(dc,vec3(.80,.50,.62),clamp(go*.85,0.,.8));dc=mix(dc,vec3(.93,.80,.84),.45*mar);
 float da=clamp(body*.74+go*.42,0.,.88)*k;vec3 day=dc*da+vec3(1.,.99,.97)*hl*.85;
 // night: lit from within, brightest where it is thick, almost nothing in the middle
 float puls=.80+.20*sin(uT*1.5-u*4.);vec3 lo=vec3(.045,.20,.62),hi=vec3(.42,.74,1.);
 vec3 em=(mix(lo,hi,clamp(body*body*1.25,0.,1.))*(.10+1.25*body*body)+vec3(.20,.16,.55)*.16*mott+vec3(.92,.38,.62)*go*.62+vec3(.75,.92,1.)*(mar*mar*.42+edge*.34))*uGlow*k*puls+vec3(.7,.88,1.)*hl*.16;
 float na=clamp(.10+.42*body,0.,.7)*k;vec4 c=mix(vec4(day,da),vec4(em,na),uN);
 vec2 p=wp;p.x-=clamp(p.x,-HL,HL);c*=smoothstep(.0,-.05,length(p)-.90);o=c*mix(1.,.62,uIn);}`;
// tentacles and arms: soft ribbons laid along the simulated strands. data = across, along, kind, dice
const RVS = `#version 300 es
layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform vec2 uRes,uC,uOff;uniform float uPx;out vec4 d;out vec2 wp;out float al;
void main(){d=vec4(a.zw,b.xy);al=b.z;wp=a.xy+uOff;gl_Position=vec4((wp-uC)*uPx/uRes*2.,0,1);}`;
const RFS = `#version 300 es
precision highp float;in vec4 d;in vec2 wp;in float al;uniform float uN,uGlow,uT,uShade;out vec4 o;const float HL=${HL.toFixed(3)};${NOISE}
void main(){float x=d.x,s=d.y,e=d.w;vec2 p=wp;p.x-=clamp(p.x,-HL,HL);float m=smoothstep(.0,-.10,length(p)-.92)*al;vec3 day,em;float a,na;
 if(d.z<.5){float ax=abs(x),co=smoothstep(1.,.25,ax);float bead=.62+.55*ns(vec2(s*34.+e*9.,e*7.));  // a thin clear thread with little clusters along it
  float t=1.-smoothstep(.25,1.,s);a=co*(.30+.40*bead)*(.25+.75*t);day=mix(vec3(.80,.66,.72),vec3(1.,.98,.97),.35+.65*smoothstep(-.8,.6,x))*a;
  float run=pow(max(0.,sin(uT*1.6-s*5.+e*6.283)),10.);em=mix(vec3(.10,.34,.86),vec3(.55,.80,1.),bead*.6)*co*(.20+.55*bead+1.1*run)*(.18+.82*t)*uGlow;na=a*.45;
 }else{ // an arm: a gathered curtain with frilly edges
  float side=sign(x),ax=abs(x);float fr=s*13.+e*17.;float w=.50+.30*ns(vec2(fr,side*4.+e*3.))+.20*ns(vec2(fr*3.1,side*9.+e));w*=mix(1.,.55,smoothstep(.55,1.,s));
  float in_=smoothstep(w,w-.16,ax);float q=ax/max(w,.05);float ph=s*46.+side*q*q*3.2+4.5*ns(vec2(s*9.+e*5.,side+e*11.))+e*6.;float fold=.5+.5*sin(ph);fold=mix(fold,fold*fold,.6);
  float lace=mix(1.,.40+.60*ns(vec2(s*70.+e*31.,x*9.)),smoothstep(.35,1.,q));float dens=(.10+.30*exp(-pow(ax*5.,2.))+.85*fold*smoothstep(.10,.95,q)+.60*smoothstep(.82,1.,q))*lace*in_;
  float t=1.-smoothstep(.55,1.,s);dens*=.30+.70*t;a=clamp(dens*.62,0.,.8);day=mix(vec3(.74,.47,.55),vec3(1.,.97,.955),clamp(fold*.75+.25,0.,1.))*a;
  em=mix(vec3(.16,.26,.78),vec3(.92,.80,1.),clamp(dens*.95,0.,1.))*dens*1.05*(.75+.25*sin(uT*1.3-s*4.+e*5.))*uGlow;na=a*.55;}
 vec4 c=mix(vec4(day,a),vec4(em,na),uN);if(uShade>0.)c=vec4(0.,0.,0.,a*uShade);o=c*m;}`;
export default {
  id: 'jelly', title: 'Jellyfish', kind: 'switch', sounds: ['bubbles', 'water', 'bubble1', 'bubble2', 'splash', 'pad', 'drop'],
  async make(E, A, Slide) {
    const gl = E.gl, Pp = E.scene(PANELFS), Pb = E.prog(BVS, BFS), room = await E.image('assets/room.webp', { repeat: true });
    const S = new Slide(20, 6.6), wall = { uWallD: hex('#f0ece6'), uWallN: hex('#4d6a90') }; let X = -HL, px = X, Y = 0, ang = Math.PI, av = 0, N = 0, glow = 0, ph = 0, C = 0, was = false, wasOn = false, quiet = 0, T = 0; let mot = [], bub = []; const amb = [];
    for (let i = 0; i < 46; i++) amb.push({ x: rnd(-2.1, 2.1), y: rnd(-.8, .8), s: rnd(6.28), r: rnd(.006, .013) });
    // 40 fine tentacles from the rim and 4 frilly arms from the middle, all simulated as threads in water
    const NT = 40, ch = []; for (let i = 0; i < NT + 4; i++) { const arm = i >= NT, v = arm ? (i - NT) / 4 * 6.283 + .5 : (i + rnd(-.3, .3)) / NT * 6.283; const n = arm ? 19 + (i % 2) * 4 : Math.round(10 + 13 * rnd() ** 1.3), seg = arm ? .078 : .094; ch.push({ v, arm, n, seg, s: rnd(6.28), w: arm ? .165 + rnd(.04) : rnd(.0060, .0105), p: Array.from({ length: n }, (_, k) => ({ x: X + k * seg, y: 0, ox: X + k * seg, oy: 0 })) }); }
    const Pr = E.prog(RVS, RFS), RV = new Float32Array(60000 * 7), rva = gl.createVertexArray(), rvb = gl.createBuffer(); let rn = 0;
    gl.bindVertexArray(rva); gl.bindBuffer(gl.ARRAY_BUFFER, rvb); gl.bufferData(gl.ARRAY_BUFFER, RV.byteLength, gl.DYNAMIC_DRAW); [[0, 4, 0], [1, 3, 16]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, o); }); gl.bindVertexArray(E.vao);
    const vert = (x, y, u, s, k, e, a) => { const i = rn++ * 7; RV[i] = x; RV[i + 1] = y; RV[i + 2] = u; RV[i + 3] = s; RV[i + 4] = k; RV[i + 5] = e; RV[i + 6] = a; };
    const ribbon = (c, layer) => { // a smooth curve through the threads, given a width
      const P = c.p, sub = c.arm ? 6 : 4, tot = (c.n - 1) * sub, front = Math.sin(c.v) > 0; const min = .62 / E.px; let first = true;
      for (let j = 0; j <= tot; j++) { const k = Math.min(c.n - 2, Math.floor(j / sub)), t = j / sub - k, a = P[Math.max(0, k - 1)], b = P[k], d = P[k + 1], e = P[Math.min(c.n - 1, k + 2)], f = j / tot;
        const cr = q => .5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t * t * t), dr = q => .5 * ((d[q] - a[q]) + 2 * (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t + 3 * (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t * t);
        let x = cr('x'), y = cr('y'), tx = dr('x'), ty = dr('y'); const l = Math.hypot(tx, ty) || 1; const nx = -ty / l, ny = tx / l; let w, al = 1;
        if (c.arm) { const e2 = layer * 2.1 + c.s; w = c.w * (.55 + .45 * ss(0, .16, f)) * (1 - .80 * f ** 1.4) * (1 + .22 * Math.sin(f * 15 + e2 * 3 - T * 1.1)); const off = c.w * .55 * Math.sin(f * 9 + e2 * 2 + T * .8) * (1 - .5 * f); x += nx * off; y += ny * off; al = layer ? .72 : 1; }
        else { w = c.w * (1 - .62 * f) * (front ? 1.1 : .85); al = front ? 1 : .60; if (w < min) { al *= w / min; w = min; } al *= ss(0, .05, f); w *= 1.5; }
        const kind = c.arm ? 1 : 0, die = c.arm ? (c.s + layer * 1.7) % 1 + layer : c.s / 6.283; if (first) { if (rn) { const q = (rn - 1) * 7; vert(RV[q], RV[q + 1], 0, 0, 0, 0, 0); vert(x + nx * w, y + ny * w, -1, f, kind, die, al); } first = false; } vert(x + nx * w, y + ny * w, -1, f, kind, die, al); vert(x - nx * w, y - ny * w, 1, f, kind, die, al); } };
    const ribbons = (list, U, extra = {}) => { rn = 0; for (const c of list) for (let q = 0; q < (c.arm ? 3 : 1); q++) ribbon(c, q); E.blend('over'); E.use(Pr, { ...U, uOff: [0, 0], uShade: 0, ...extra }); gl.bindVertexArray(rva); gl.bindBuffer(gl.ARRAY_BUFFER, rvb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, RV, 0, rn * 7); gl.drawArrays(gl.TRIANGLE_STRIP, 0, rn); gl.bindVertexArray(E.vao); };
    const arms = ch.filter(c => c.arm), back = ch.filter(c => !c.arm && Math.sin(c.v) <= 0), front = ch.filter(c => !c.arm && Math.sin(c.v) > 0);
    const wat = A.loop('water', { g: 0, lp: 900 }), bb = A.loop('bubbles', { g: 0, lp: 1400 }), pad = A.loop('pad', { g: 0, lp: 1800 });
    const root = c => { const w = c.arm ? .13 : .61 * (1 - .30 * C), x = c.arm ? .10 : -.265 - .04 * C, y = w * Math.cos(c.v), z = w * Math.sin(c.v), t = .42; const X0 = x * Math.cos(t) - z * Math.sin(t) * 1; const ca = Math.cos(ang), sa = Math.sin(ang); return [X + X0 * ca - y * sa, Y + X0 * sa + y * ca]; };
    const me = { S, get lum() { return 1 - N; },
      step(dt) {
        T += dt; if (S.on !== wasOn) { wasOn = S.on; ph = 0; } X = S.step(dt) * .97; const vx = (X - px) / dt; px = X; const sp = Math.abs(vx); Y = .05 * Math.sin(T * .9) + .16 * Math.sin(S.x * Math.PI) * (S.v > 0 ? 1 : -1) * clamp(sp);
        N += (ss(.30, .85, S.x) - N) * (1 - Math.exp(-dt * 4.5)); glow += (ss(.35, .95, S.x) - glow) * (1 - Math.exp(-dt * 3.2));
        ph += dt * (.42 + clamp(sp / 2.2) * .95); const u = ph % 1; const c = u < .26 ? ss(0, .26, u) : 1 - ss(.26, .95, u); if (u < .03 && quiet <= 0) { quiet = .4; if (sp > .5) A.play('bubble1', { g: .20 + .15 * clamp(sp / 3), rate: .75 + rnd(.2), lp: 1200, pan: X * .3 }); } quiet -= dt; C += (c - C) * (1 - Math.exp(-dt * 26));
        const want = (S.drag !== null ? vx > .15 ? 0 : vx < -.15 ? Math.PI : (ang > 1.57 ? Math.PI : 0) : S.on ? 0 : Math.PI) + .10 * Math.sin(T * .7); av += ((want - ang) * 17 - av * 6.4) * dt; ang += av * dt;
        const hx = Math.cos(ang), hy = Math.sin(ang);
        for (const c of ch) { const [rx, ry] = root(c), P = c.p, flow0 = (c.arm ? 1.8 : 1.7) + 1.0 * (1 - C), sway = c.arm ? .60 : .85; const dmp = Math.exp(-dt * 9);
          for (let k = 1; k < c.n; k++) { const q = P[k], vx = (q.x - q.ox) * dmp, vy = (q.y - q.oy) * dmp; q.ox = q.x; q.oy = q.y; const f = k / c.n, flow = flow0 * (1 + 1.1 * f), wv = sway * (.35 + .65 * ss(0, .35, f)) * (Math.sin(T * 1.5 - k * .62 + c.s) + .55 * Math.sin(T * .7 - k * .30 + c.s * 2.3) + .7 * Math.sin(c.s * 5.1)), fan = Math.cos(c.v) * .55 * (1 - f) * (c.arm ? .4 : 1); q.x += vx + (-hx * flow - hy * (wv + fan)) * dt * dt * 4.3; q.y += vy + (-hy * flow + hx * (wv + fan)) * dt * dt * 4.3; }
          P[0].x = rx; P[0].y = ry;
          for (let k = 1; k < c.n; k++) { const a = P[k - 1], b = P[k]; let bx = -hx, by = -hy; if (k > 1) { const z = P[k - 2]; bx = a.x - z.x; by = a.y - z.y; const l = Math.hypot(bx, by) || 1; bx /= l; by /= l; } const st = (c.arm ? .16 * (1 - ss(2, 11, k)) + .03 : k < 3 ? .05 : .022) * dt * 120; b.x += (a.x + bx * c.seg - b.x) * st; b.y += (a.y + by * c.seg - b.y) * st; } // a little stiffness, so threads curve and never kink
          for (let it = 0; it < 3; it++) for (let k = 1; k < c.n; k++) { const a = P[k - 1], b = P[k], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1e-5, m = (l - c.seg) / l; if (k === 1) { b.x -= dx * m; b.y -= dy * m; } else { a.x += dx * m * .35; a.y += dy * m * .35; b.x -= dx * m * .65; b.y -= dy * m * .65; } }
          for (const q of P) { const cx = clamp(q.x, -HL, HL), dx = q.x - cx, l = Math.hypot(dx, q.y); if (l > .70) { const to = .70 + .16 * (1 - Math.exp(-(l - .70) / .16)), g = to / l; q.x += (cx + dx * g - q.x) * .5; q.y += (q.y * g - q.y) * .5; } } } // the wall pushes back softly
        if (N > .25 && rnd() < dt * (8 + sp * 95)) mot.push({ x: X - hx * .3 + rnd(-.4, .4), y: Y + rnd(-.65, .65), vx: vx * .10 + rnd(-.1, .1), vy: rnd(-.1, .1), l: rnd(1, 2.4), L: 2.4, r: rnd(.007, .018), c: rnd() }); for (const q of mot) { q.l -= dt; q.vx *= 1 - dt * 1.4; q.x += q.vx * dt; q.y += q.vy * dt; } mot = mot.filter(q => q.l > 0);
        if (sp > .8 && rnd() < dt * 16) bub.push({ x: X - hx * .4 + rnd(-.2, .2), y: Y + rnd(-.4, .4), r: rnd(.012, .035), l: 1.4, s: rnd(9) }); for (const q of bub) { q.l -= dt; q.y += dt * .35; q.x += Math.sin(T * 7 + q.s) * dt * .1; } bub = bub.filter(q => q.l > 0 && Math.hypot(q.x - clamp(q.x, -HL, HL), q.y) < .84);
        wat.set({ g: .16 + clamp(sp / 3) * .55, lp: 500 + sp * 520, pan: X * .3 }, .08); bb.set({ g: .10 + clamp(sp / 2.5) * .6, rate: .85 + sp * .06, pan: X * .3 }, .08); pad.set({ g: .55 * glow, lp: 500 + 1800 * glow }, .2);
        if ((N > .5) !== was) { was = N > .5; A.play('bubble2', { g: .35, rate: was ? .7 : 1, rev: .4 }); if (was) A.play('drop', { g: .22, rate: .7, rev: .6 }); }
      },
      draw(t) {
        const U = { uT: T, uX: X, uN: N, uJ: [X, Y], uA: ang, uC1: C, uGlow: glow * (.9 + .1 * Math.sin(T * 1.7)), uSp: clamp(Math.abs(S.v) * .8), uRoom: room, ...wall }; E.begin(); E.use(Pp, U); E.full();
        const day = 1 - N, g = glow, inside = (x, y) => ss(.98, .86, Math.hypot(x - clamp(x, -HL, HL), y));
        const bellPass = i => { E.blend('over'); E.use(Pb, { ...U, uIn: i }); gl.bindVertexArray(E.vao); gl.drawArrays(gl.TRIANGLES, 0, 34 * 128 * 6); };
        if (N < .98) ribbons(ch, U, { uOff: [.17, -.21], uShade: .26 * (1 - N), uN: 0 }); // their shadows on the floor
        ribbons(back, U); bellPass(1); ribbons(arms, U); bellPass(0); ribbons(front, U);
        for (const q of mot) { const a = Math.sin(Math.min(1, q.l / q.L) * Math.PI) * (.5 + .5 * Math.sin(T * 5 + q.c * 40)); E.spark(q.x, q.y, 0, 0, q.r * 2.2, 2, q.c < .7 ? [.30, .62, 1] : [.62, .45, 1], 2.0 * a * N * inside(q.x, q.y)); }
        for (const q of amb) { const x = q.x + .08 * Math.sin(T * .3 + q.s), y = q.y + .08 * Math.cos(T * .24 + q.s * 2); E.spark(x, y, 0, 0, q.r, 1.5, [.3, .8, 1], (.7 * N * (.5 + .5 * Math.sin(T * 1.3 + q.s * 3)) + .12 * day) * inside(x, y)); }
        for (const q of bub) { const a = Math.min(1, q.l * 3) * (day * .55 + .10); for (let i = 0; i < 9; i++) { const b = i / 9 * 6.283, d = .7 * q.r; E.spark(q.x + Math.cos(b) * q.r, q.y + Math.sin(b) * q.r, -Math.sin(b) * d * .4, Math.cos(b) * d * .4, q.r * .16, -1, [1, 1, 1], a * (.35 + .65 * Math.max(0, Math.cos(b - 2.2)))); } }
        E.flush(); E.end({ bloom: .35 + .55 * N, th: .85, vig: .12 + .3 * N, t });
      } };
    const quietly = A.log; A.log = []; for (let i = 0; i < 700; i++) me.step(1 / 120); A.log = quietly; mot = []; bub = []; return me; // let the tentacles settle before anyone sees them
  } };
