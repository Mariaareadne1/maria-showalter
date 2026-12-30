import { HL, COMMON, PANEL, clamp, lerp, ss } from './core.js';
// A whole orange that can be peeled in one long strip. The strip is a real ribbon: wound round the fruit it closes
// into a perfect skin, and past the point where it lets go it springs into a loose curl along the slot.
export const R = .9, RF = .835, TURNS = 3.5, FZ = R - .52; const PI = Math.PI, TH = .06, LEAVE = PI + .3;
const S0 = -.5 / TURNS, S1 = 1 + .5 / TURNS, M = 460, K = 9, LOOP = 2 * K + 4;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const sph = (c, f) => [Math.sin(c) * Math.sin(f), Math.cos(c), Math.sin(c) * Math.cos(f)];
const SUNV = nm([-.52, .62, .72]), SA = nm(cross([0, 0, 1], SUNV)), SB = cross(SUNV, SA);
const v3 = a => `vec3(${a.map(x => x.toFixed(6)).join(',')})`;
const MAPS = `uniform sampler2D uSh,uTop;const vec3 SA=${v3(SA)},SB=${v3(SB)};
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shade(vec3 P,float bias){vec2 q=vec2(dot(P,SA),dot(P,SB))/3.4*.5+.5;float z=dot(P,SUN)+bias,a=ign(gl_FragCoord.xy)*6.283,b=0.,n=0.;
 for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.),t=a+float(i)*2.39996;float h=(.5-textureLod(uSh,q+vec2(cos(t),sin(t))*r*.030,0.).r)*8.;if(h>z&&h>-3.9){b+=h-z;n+=1.;}}
 if(n<.5)return 1.;float w=clamp(.004+.022*b/n,.004,.030),s=0.;for(int i=0;i<28;i++){float r=sqrt((float(i)+.5)/28.),t=a+float(i)*2.39996;float h=(.5-textureLod(uSh,q+vec2(cos(t),sin(t))*r*w,0.).r)*8.;s+=h<-3.9?1.:1.-smoothstep(0.,.03,h-z);}return s/28.;}
float over(vec3 P,vec3 n){float a=ign(gl_FragCoord.xy+17.)*6.283,s=0.;for(int i=0;i<20;i++){float r=.05+.62*sqrt((float(i)+.5)/20.),t=a+float(i)*2.39996;vec2 d=vec2(cos(t),sin(t))*r;
 float h=(.5-textureLod(uTop,(P.xy+d)/vec2(6.8,3.4)+.5,0.).r)*8.-P.z;vec3 v=vec3(d,h);float l=length(v);s+=h<-3.?0.:max(dot(n,v/l)-.12,0.)*smoothstep(1.2,.1,l)*1.5;}return clamp(1.-s/20.*1.9,0.,1.);}
uniform float uGlow;uniform vec3 uLO;const vec3 HOT=vec3(1.,.47,.10);`;
export const PANELFS = MAPS + `uniform sampler2D uText;uniform float uInk;out vec4 o;void main(){vec2 p=world(gl_FragCoord.xy);vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p)*over(P,n);
 float rs=rimShadow(P,SUN,.35,.8),sh=shade(P,.03);vec3 al=mix(uWallD,uWallN,uN)*(.96+.08*fbm(p*2.5));
 vec3 day=dayLight(p,P,n,rs*sh,ao)+HOT*uGlow*lamp(P,n,uLO+vec3(0,0,.5),.5)*.16*ao;
 vec3 night=vec3(.26,.33,.60)*(.14*ao+.25*rs*sh*max(dot(n,SUN),0.))+HOT*uGlow*(lamp(P,n,uLO+vec3(0.,.0,.55),.25)*1.5*mix(1.,ao,.75));
 vec3 lt=mix(day,night,uN),c=al*lt;
 vec2 q=(p-vec2(-2.4,-1.86))/vec2(4.8,.62);if(uInk>0.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)c=mix(c,vec3(1.,.95,.86)*(lt*.75+.22),texture(uText,q).a*uInk);o=vec4(c,1);}`;
const VSM = `#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec4 m;uniform mat3 uM;uniform vec3 uAt,uO;uniform int uView;uniform vec2 uRes,uC;uniform float uPx;out vec3 vP,vN,vB;out vec4 vM;out vec3 vT;layout(location=3)in vec3 tg;
const vec3 SA=${v3(SA)},SB=${v3(SB)},SU=${v3(SUNV)};
void main(){vec3 P=uM*(a+uAt)+uO;vP=P;vN=uM*n;vT=uM*tg;vB=m.w>1.5?a:m.xyz;vM=m;
 if(uView==1)gl_Position=vec4(vec2(dot(P,SA),dot(P,SB))/3.4,-dot(P,SU)/4.,1);else if(uView==2)gl_Position=vec4(P.xy/vec2(3.4,1.7),-P.z/4.,1);else gl_Position=vec4((P.xy-uC)*uPx/uRes*2.,-P.z/4.,1);}`;
const FSM = COMMON + PANEL + MAPS + `
in vec3 vP,vN,vB;in vec4 vM;in vec3 vT;uniform sampler2D uRoom;out vec4 o;
vec3 room(vec3 d,float l){vec2 u=vec2(atan(d.x,-d.y)/(2.*PI)+.5,.5+asin(clamp(d.z,-1.,1.))/PI);return pow(textureLod(uRoom,u,l).rgb,vec3(2.2));}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){vec3 c=vec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-f,f,c);r+=h33(i+c).x*w.x*w.y*w.z;}return r;}
vec4 cell(vec3 p){vec3 i=floor(p),f=fract(p),b=vec3(1);float d=9.,e=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),h=h33(i+g),r=f-g-.15-.7*h;float q=dot(r,r);if(q<d){d=q;e=h.x;b=r;}}return vec4(b,e);}
// the dimples in the skin: depth, and which way each side of a dimple faces
vec4 pore(vec3 p){vec4 a=cell(p*21.);float d=length(a.xyz),k=clamp((.44-d)/.36,0.,1.),m=.35+.65*a.w;float px=21./uPx;m*=smoothstep(.55,.15,px);return vec4(a.xyz/max(d,.02)*6.*k*(1.-k)*m,-k*k*(3.-2.*k)*m);}
void main(){vec3 N=normalize(vN);N.z=abs(N.z);vec3 V=vec3(0,0,1);float sh=shade(vP+N*.02,.03),ao=over(vP,N),kind=vM.w;vec3 al,em=vec3(0);float gls,rough,trans;
 if(kind<.5){ // skin
  vec4 po=pore(vB);float h=po.w,f=n3(vB*2.6),f2=n3(vB*7.);vec3 bn=normalize(vB);vec3 bt=normalize(vec3(bn.z,0.,-bn.x)+1e-4),bb=cross(bn,bt);vec3 t1=normalize(vT-N*dot(vT,N)),t2=cross(N,t1);N=normalize(N-(t1*dot(po.xyz,bt)+t2*dot(po.xyz,bb))*.30);al=mix(vec3(.98,.225,.006),vec3(1.,.335,.012),f)*(.92+.16*f2)*(1.+.26*h);
  float pole=length(vB.xz);float cal=vB.y>0.?smoothstep(.105,.085,pole+.014*n3(vB*40.)):0.;al=mix(al,vec3(.24,.27,.06)*(.7+.6*n3(vB*50.)),cal);al*=1.-.28*smoothstep(.22,.09,pole)*(1.-cal);
  gls=1.;rough=.34;trans=.12;}
 else if(kind<1.5){ // the white inside of the peel, and its cut edge
  float f=n3(vB*vec3(9.,26.,9.)),g=n3(vB*34.);N=normalize(N+.22*(vec3(g,n3(vB*34.+31.),0.)-vec3(.5,.5,0.)));al=mix(vec3(.93,.80,.55),vec3(.98,.91,.74),f*.7+g*.3);gls=.10;rough=.6;trans=.55;
  if(kind>1.2){float t=length(vB);al=mix(al,vec3(.96,.36,.02),smoothstep(${(R - TH * .42).toFixed(4)},${(R - TH * .22).toFixed(4)},t));}}
 else { // a segment: thin skin over juice, white threads on the back, long pulp cells on the sides
  float back=vM.x,u=vM.y;vec3 b=vB/${RF.toFixed(3)};float c=b.y;float th1=n3(vec3(u*3.2+n3(b*4.)*2.2,c*3.4+n3(b*7.)*.8,atan(b.x,b.z)*1.6)),th2=n3(b*vec3(13.,8.,13.)+n3(b*6.)*2.5);
  float thr=smoothstep(.045,.0,abs(th1-.52))*.75+smoothstep(.62,.80,th2)*.30;float rib=smoothstep(.70,1.,abs(u))*back;float net=clamp(thr*back*.60+rib*.42+smoothstep(.93,1.,abs(c))*.55,0.,.92);
  vec2 pc=vec2(atan(b.y,length(b.xz)+.25)*13.,length(b)*5.);float pu=ns(pc+vec2(0.,vM.z*9.))*.6+ns(pc*vec2(2.1,1.6)+7.)*.4;pu=mix(pu,(.6*n3(b*vec3(9.,5.,9.))+.4*n3(b*vec3(22.,12.,22.))),back);
  vec3 j=mix(vec3(.96,.235,.006),vec3(1.,.47,.035),pu);al=mix(j,vec3(.98,.86,.62),net);N=normalize(N+.10*(vec3(n3(vB*14.),n3(vB*14.+31.),0.)-vec3(.5,.5,0.)));gls=.75;rough=.27;trans=.9*(1.-net*.45);
  float fr=max(N.z,0.);em=mix(mix(vec3(1.,.16,.005),vec3(1.,.42,.045),pu),vec3(1.,.62,.24),net*.75)*mix(1.05,.42+.80*fr,back)*(1.-.30*net)*uGlow;}
 float nl=dot(N,SUN),wrap=max((nl+trans*.45)/(1.+trans*.45),0.);float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 rd=reflect(-V,N);
 vec3 sky=vec3(.82,.91,1.)*.34*(.55+.45*N.z)*ao+vec3(1.,.93,.84)*.13*ao*max(-N.y*.6-N.x*.2+.3,0.);
 float shf=mix(sh,1.,trans*.18);vec3 day=al*(vec3(1.,.955,.89)*1.12*wrap*shf+sky)+al*al*trans*vec3(.42,.20,.05)*(.35+.65*shf);
 vec3 rf=room(rd,rough*9.);float sp=ggx(N,SUN,V,rough);day+=vec3(1.,.96,.9)*min(sp,6.)*max(nl,0.)*sh*.50*gls+rf*fr*gls*.9*ao;
 vec3 l=uLO+vec3(0,0,.1)-vP;float d2=dot(l,l);float self=kind>1.5?0.:1.;vec3 lit=HOT*uGlow*self*(max(dot(N,normalize(l))*.8+.2,0.)*1.25/(d2+.35))*(kind<.5?.8:1.);
 vec3 night=al*(vec3(.62,.54,.62)*(.19*ao+.62*max(nl,0.)*sh)+lit)+vec3(.55,.68,1.)*(min(sp,5.)*max(nl,0.)*sh*.10*gls+dot(rf,vec3(.33))*fr*gls*.10)+em;
 day+=em*mix(.42,.17,step(1.5,kind)*vM.x)+al*lit*.10;o=vec4(mix(day,night,uN),1);}`;

export class Orange {
  constructor(E) { this.E = E; const gl = E.gl; this.Pp = E.scene(PANELFS); this.Pm = E.prog(VSM, FSM); this.Pd = E.prog(VSM, '#version 300 es\nprecision highp float;out vec4 o;void main(){o=vec4(1);}'); this.Pc = E.prog(`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`, `#version 300 es
precision highp float;uniform sampler2D s;out vec4 o;void main(){o=texelFetch(s,ivec2(gl_FragCoord.xy),0);}`);
    this.sh = this.depth(1400, 1400); this.top = this.depth(1000, 500);
    // the strip: where each point sits in the frame of its own spot on the fruit
    const st = this.st = []; let L = 0; for (let i = 0; i < M; i++) { const s = lerp(S0, S1, i / (M - 1)), c = clamp(PI * s, .0005, PI - .0005), f = -2 * PI * TURNS * s, N = sph(c, f), T = [-Math.cos(f), 0, Math.sin(f)], B = cross(N, T); const ring = Math.sin(c); if (i) L += R * Math.hypot(ring * 2 * PI * TURNS, PI) * (S1 - S0) / (M - 1); const v = [];
      const at = (k, r, n, side) => { const w = k / (K - 1) - .5, cc = clamp(PI * (s + w * .996 / TURNS), 0, PI), q = sph(cc, f), p = q.map(x => x * r), d = sub(p, N.map(x => x * R)); const nn = n === 0 ? q : n === 1 ? q.map(x => -x) : [Math.cos(cc) * Math.sin(f), -Math.sin(cc), Math.cos(cc) * Math.cos(f)].map(x => x * n / 2); v.push({ l: [dot(d, T), dot(d, B), dot(d, N)], n: [dot(nn, T), dot(nn, B), dot(nn, N)], b: p, side }); };
      for (let k = 0; k < K; k++) at(k, R, 0, 0); at(K - 1, R, 2, 1.25); at(K - 1, R - TH, 2, 1.25); for (let k = K - 1; k >= 0; k--) at(k, R - TH, 1, 1); at(0, R - TH, -2, 1.25); at(0, R, -2, 1.25);
      st.push({ s, c, f, L, ring, rho: .27 + .43 * ring ** .8, v }); }
    this.dat = new Float32Array(M * LOOP * 13); st.forEach((q, i) => q.v.forEach((v, j) => { const o = (i * LOOP + j) * 13 + 6; this.dat.set([...v.b, v.side], o); }));
    const ix = []; for (let i = 0; i < M - 1; i++) for (let j = 0; j < LOOP; j++) { const a = i * LOOP + j, b = i * LOOP + (j + 1) % LOOP; ix.push(a, b, a + LOOP, b, b + LOOP, a + LOOP); } this.strip = this.mesh(this.dat, ix, true);
    // one segment: a rounded wedge swept from pole to pole, used ten times
    const h = PI / 10, sec = []; const A = 26, B = 18; for (let i = 0; i <= A; i++) { const a = lerp(-h, h, i / A); sec.push([Math.sin(a), Math.cos(a)]); } for (let i = 1; i < B; i++) { const k = 1 - i / B; sec.push([Math.sin(h) * k, Math.cos(h) * k]); } sec.push([0, 0]); for (let i = 1; i < B; i++) { const k = i / B; sec.push([-Math.sin(h) * k, Math.cos(h) * k]); }
    let P = sec; const back = sec.map((p, i) => i <= A ? 1 : 0); let bk = back; for (let n = 0; n < 5; n++) { P = P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; }); bk = bk.map((x, i) => (bk[(i + bk.length - 1) % bk.length] + 2 * x + bk[(i + 1) % bk.length]) / 4); }
    const J = 48, n = P.length, vd = [], pt = (i, j) => { const c = PI * clamp(j / J, .004, .996), r = Math.sin(c); const p = P[(i + n) % n]; return [p[0] * r * RF * .985, Math.cos(c) * RF * (1 - .025 * Math.exp(-r * 22)), p[1] * r * RF]; };
    for (let j = 0; j <= J; j++) for (let i = 0; i < n; i++) { const p = pt(i, j), a = sub(pt(i + 1, j), pt(i - 1, j)), b = sub(pt(i, Math.min(j + 1, J)), pt(i, Math.max(j - 1, 0))); let N = nm(cross(b, a)); const u = clamp(Math.atan2(p[0], p[2] + 1e-6) / h, -1, 1); vd.push(...p, ...N, bk[i], u, 0, 2, 1, 0, 0); }
    const sx = []; for (let j = 0; j < J; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; sx.push(a, a + n, b, b, a + n, b + n); } this.seg = this.mesh(new Float32Array(vd), sx);
  }
  mesh(d, ix, dyn) { const gl = this.E.gl, vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, d, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 4, 24], [3, 3, 40]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 52, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(this.E.vao); return { vao, vb, n: ix.length }; }
  depth(w, h) { const gl = this.E.gl, t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return { t, f, w, h }; }
  // a smoothed (multisampled) layer for the fruit, laid over the wall afterwards
  layer() { const gl = this.E.gl, [w, h] = this.E.size; if (this.ms && this.ms.w === w && this.ms.h === h) return; if (this.ms) { gl.deleteFramebuffer(this.ms.f); this.ms.r.forEach(r => gl.deleteRenderbuffer(r)); gl.deleteTexture(this.lay.t); gl.deleteFramebuffer(this.lay.f); }
    const f = gl.createFramebuffer(), r = [0, 1].map(() => gl.createRenderbuffer()), cf = this.E.hdr ? gl.RGBA16F : gl.RGBA8, n = Math.min(4, Math.max(0, ...(gl.getInternalformatParameter(gl.RENDERBUFFER, cf, gl.SAMPLES) || [0]))); gl.bindFramebuffer(gl.FRAMEBUFFER, f); [[cf, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(([k, a], i) => { gl.bindRenderbuffer(gl.RENDERBUFFER, r[i]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, k, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r[i]); }); this.ms = { f, r, w, h }; this.lay = this.E.target(w, h); }
  // f: how far it is peeled, 0..1; x: where the fruit is; wob: a little spring in the curl
  bend(f, x, wob = 0) {
    const s = lerp(S0 - .002, S1 + .002, f), st = this.st, d = this.dat; this.spin = LEAVE + 2 * PI * TURNS * s; const O = [x, 0, FZ];
    let i0 = 0; while (i0 < M && st[i0].s < s) i0++; const front = st[Math.min(i0, M - 1)], Lf = (i0 > 0 && i0 < M ? lerp(st[i0 - 1].L, st[i0].L, (s - st[i0 - 1].s) / (st[i0].s - st[i0 - 1].s)) : front.L * (i0 ? 1 : 0));
    const c = clamp(PI * s, .0005, PI - .0005), Nf = sph(c, LEAVE), PF = Nf.map((v, k) => v * R + O[k]), Tf = [-Math.cos(LEAVE), 0, Math.sin(LEAVE)];
    const tail = -HL - R + .16, Dt = Math.max(PF[0] - tail, .05), c1 = Math.min(.62, Dt * .5), k = Lf > .01 ? Math.max(Dt - c1 * (1 - Math.exp(-Lf / .5)), 0) / Lf : 1; const put = (i, P, T, B, N, sq = 1) => { const q = st[i]; for (let j = 0; j < LOOP; j++) { const v = q.v[j], o = (i * LOOP + j) * 13; for (let e = 0; e < 3; e++) { d[o + e] = P[e] + T[e] * v.l[0] + B[e] * v.l[1] * sq + N[e] * v.l[2]; d[o + 3 + e] = T[e] * v.n[0] + B[e] * v.n[1] + N[e] * v.n[2]; d[o + 10 + e] = -T[e]; } } };
    for (let i = i0; i < M; i++) { const q = st[i], a = q.f + this.spin, N = sph(q.c, a), T = [-Math.cos(a), 0, Math.sin(a)]; put(i, N.map((v, e) => v * R + O[e]), T, cross(N, T), N); }
    // loose part, worked out from where it leaves the fruit back to the tip
    let psi = 0, u0 = 0; const pos = [], nor = [], wid = []; for (let i = i0 - 1; i >= 0; i--) { const q = st[i], u = Lf - q.L, du = u - u0; u0 = u; const dx = c1 / .5 * Math.exp(-u / .5) + k; psi += Math.sqrt(Math.max(1 - Math.min(dx, 1) ** 2, 0)) * du / q.rho * ss(.0, .7, u); const w = ss(0, 1.1, u), a = psi + wob * u * .12, r = q.rho, X = PF[0] - c1 * (1 - Math.exp(-u / .5)) - k * u, C = [X, r * Math.sin(a), -.44 + r - r * Math.cos(a)], Q = PF.map((v, e) => v - Tf[e] * u * .8); if (Q[2] < -.44) Q[2] = -.44;
      wid.push(w); pos.push([0, 1, 2].map(e => lerp(Q[e], C[e], w))); nor.push([0, 1, 2].map(e => lerp(Nf[e], [0, Math.sin(a), -Math.cos(a)][e], w))); }
    for (let n = 0; n < pos.length; n++) { const i = i0 - 1 - n, A = n ? pos[n - 1] : PF, B = pos[Math.min(n + 1, pos.length - 1)]; let T = nm(sub(A, B)); if (!n) T = nm(T.map((v, e) => v + Tf[e] * 2)); let N = nor[n]; const g = dot(N, T); N = nm(N.map((v, e) => v - g * T[e])); put(i, pos[n], T, cross(N, T), N, 1 - .24 * wid[n]); }
    this.O = O; const gl = this.E.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.strip.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); }
  // tip: 0 standing, 1 seen from its end; open: how far the segments have fallen apart
  go(P, view, U, tip, open) { const E = this.E, gl = E.gl, I = [1, 0, 0, 0, 1, 0, 0, 0, 1]; const draw = m => { gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); };
    E.use(P, { ...U, uView: view, uM: I, uAt: [0, 0, 0], uO: this.O }); const uO = P.u.uO.l; gl.uniform3f(uO, 0, 0, 0); if (!U.noPeel) { draw(this.strip); } gl.uniform3fv(uO, this.O);
    const ct = Math.cos(tip * PI / 2), si = Math.sin(tip * PI / 2); for (let i = 0; i < 10; i++) { const a = this.spin + i * PI / 5 + .31, c = Math.cos(a), s = Math.sin(a), lean = open * .40, cl = Math.cos(lean), sl = Math.sin(lean);
      // lean each one back about its foot, turn it round the core, then tip the whole fruit toward us
      const L = [[1, 0, 0], [0, cl, -sl], [0, sl, cl]], Y = [[c, 0, s], [0, 1, 0], [-s, 0, c]], X = [[1, 0, 0], [0, ct, -si], [0, si, ct]], mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), W = mul(X, mul(Y, L)); gl.uniformMatrix3fv(P.u.uM.l, false, [W[0][0], W[1][0], W[2][0], W[0][1], W[1][1], W[2][1], W[0][2], W[1][2], W[2][2]]); gl.uniform3f(P.u.uAt.l, 0, open * .06, open * .15); draw(this.seg); }
    gl.bindVertexArray(E.vao); }
  draw(U, tip = 0, open = 0) { const E = this.E, gl = E.gl; this.layer(); U = { ...U, uLO: this.O, uO: this.O }; gl.enable(gl.DEPTH_TEST);
    for (const [T, v] of [[this.sh, 1], [this.top, 2]]) { E.bind(T); gl.clear(gl.DEPTH_BUFFER_BIT); this.go(this.Pd, v, U, tip, open); } gl.disable(gl.DEPTH_TEST); U.uSh = this.sh.t; U.uTop = this.top.t;
    E.bind(E.main); E.use(this.Pp, U); E.full(); gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms.f); gl.viewport(0, 0, ...E.size); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.go(this.Pm, 0, U, tip, open); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.lay.f); gl.blitFramebuffer(0, 0, ...E.size, 0, 0, ...E.size, gl.COLOR_BUFFER_BIT, gl.NEAREST); E.bind(E.main); E.blend('over'); E.use(this.Pc, { s: this.lay.t }); E.full(); E.blend(); }
}
