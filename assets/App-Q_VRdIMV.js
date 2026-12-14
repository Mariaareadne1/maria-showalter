import{A as e,Cn as t,F as n,J as r,Kt as i,O as a,Q as o,R as s,T as c,U as l,Ut as u,W as d,Z as f,_ as p,a as m,an as h,bn as g,en as _,et as v,i as y,j as b,k as x,l as S,lt as C,tn as w,tt as T,w as E,x as D,xn as O,yn as k}from"./three.core-ClKUrfCK.js";import{a as A,i as j,n as M,r as N,t as P}from"./spring-CxnwE8sW.js";import{n as F,r as I,t as L}from"./noise-BUPlqtTC.js";import{i as R,n as z,r as ee,t as B}from"./light-BIARhut4.js";var V=`
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,te=`
uniform sampler2D uScene;
uniform vec2 uRes;           // device px
uniform float uDpr;
uniform vec4 uPanel;         // centre x, y (device px, y up), half w, half h
uniform float uRadius;       // device px
uniform float uGlass;        // 0..1 formation of the glass during the load-in
uniform vec2 uLight;         // pointer-tilted light direction in the panel plane
uniform float uExposure;
uniform float uTime;
uniform vec2 uGlassMat;      // milk, frost scale
uniform sampler2D uAir;      // sunlight scattered in the air (half resolution, linear)
uniform float uAirOn;
varying vec2 vUv;

vec3 tonemap(vec3 x) {
  // gentle filmic shoulder: near-identity through the mids, soft roll into white
  // identity through the paper's values, then an exponential shoulder into white
  x *= uExposure;
  vec3 k = vec3(0.86);
  vec3 over = max(x - k, 0.0);
  return min(x, k) + (1.0 - k) * (1.0 - exp(-over / (1.0 - k)));
}
vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float sdRR(vec2 p, vec2 h, float r);
vec3 scene(vec2 px) {
  vec2 uv = clamp(px / uRes, vec2(0.0), vec2(1.0));
  vec3 c = texture2D(uScene, uv).rgb;
  if (uAirOn > 0.5) {
    // shafts are part of the scene behind the glass, but kept quiet under the type
    float under = mix(0.45, 1.0, smoothstep(-40.0 * uDpr, 0.0, sdRR(px - uPanel.xy, uPanel.zw, uRadius)));
    c += texture2D(uAir, uv).rgb * under;
  }
  return tonemap(c);
}
vec3 frost(vec2 px, float r) {
  vec3 acc = scene(px) * 0.16;
  float w = 0.16;
  for (int k = 0; k < 14; k++) {
    float fk = float(k);
    float a = fk * 2.39996 + 0.7;
    vec2 o = vec2(cos(a), sin(a)) * r * sqrt((fk + 0.5) / 14.0);
    acc += scene(px + o);
    w += 1.0;
  }
  return acc / w;
}
float gauss(float z) { return exp(-z * z); }
vec3 screenB(vec3 a, vec3 b) { return 1.0 - (1.0 - a) * (1.0 - b); }

float sdRR(vec2 p, vec2 h, float r) {
  vec2 q = abs(p) - (h - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec2 outwardRR(vec2 p, vec2 h, float r) {
  vec2 q = abs(p) - (h - r);
  vec2 n = (q.x > 0.0 && q.y > 0.0) ? normalize(q) : (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
  return n * sign(p + 1e-6);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec3 base = scene(px);
  vec3 col = base;

  if (uGlass > 0.001) {
    float form = uGlass;
    // the slab settles from slightly smaller as it forms
    vec2 h = uPanel.zw * (0.965 + 0.035 * form);
    vec2 lp = px - uPanel.xy;
    float r = min(uRadius, min(h.x, h.y));
    float sd = sdRR(lp, h, r);
    float aa = 0.75;
    float inside = 1.0 - smoothstep(-aa, aa, sd);
    vec2 outward = outwardRR(lp, h, r);

    // soft shadow onto the paper, offset away from the light
    if (sd > -2.0) {
      vec2 so = lp + vec2(-uLight.x, -uLight.y) * 10.0 * uDpr + vec2(0.0, 14.0 * uDpr);
      float ssd = sdRR(so, h, r);
      float sh = exp(-max(ssd, 0.0) / (26.0 * uDpr)) * 0.07 + exp(-max(sd, 0.0) / (2.5 * uDpr)) * 0.04;
      col *= 1.0 - sh * form * (1.0 - inside);
      // light focused through the slab lands as a soft bright line just inside its shadow
      float caus = gauss((ssd + 7.0 * uDpr) / (5.0 * uDpr)) * smoothstep(0.0, 12.0 * uDpr, sd);
      col += vec3(1.0, 0.97, 0.88) * caus * 0.035 * form;
    }

    if (inside > 0.0) {
      float bevel = 15.0 * uDpr;
      float thick = 16.0 * uDpr * form;
      float depth = max(-sd, 0.0);
      float t = clamp(depth / bevel, 0.0, 1.0);
      float om = 1.0 - t;
      float om4 = om * om * om * om;
      float hgt = pow(max(1.0 - om4, 0.0), 0.25);
      float slope = min(om * om * om * pow(max(1.0 - om4, 1e-4), -0.75), 6.0);
      vec3 n3 = normalize(vec3(outward * slope * thick / bevel, 1.0));
      vec3 rr = refract(vec3(0.0, 0.0, -1.0), n3, 1.0 / 1.5);
      vec2 disp = rr.xy / max(-rr.z, 0.25) * thick * (0.35 + 0.65 * hgt);
      float frostR = (3.0 + 6.0 * om) * uDpr * form * uGlassMat.y;
      vec3 refr;
      refr.r = frost(px + disp * 0.86, frostR).r;
      refr.g = frost(px + disp, frostR).g;
      refr.b = frost(px + disp * 1.16, frostR).b;

      // reflected surroundings in the thick wall
      vec3 refl = scene(px - outward * bevel * (0.4 + 1.6 * om));
      float fres = pow(max(1.0 - n3.z, 0.0), 1.6);
      refr = mix(refr, screenB(refr, refl * 0.5), clamp(fres * 1.1, 0.0, 0.7));

      // body: clear, a breath brighter than the paper (it gathers light)
      refr = mix(refr, vec3(0.99, 0.985, 0.97), uGlassMat.x);
      // the thick edge of real glass is faintly celadon: light travels further through it
      vec3 celadon = vec3(0.80, 0.90, 0.84);
      refr *= mix(vec3(1.0), celadon, om * om * 0.38);

      vec2 L = normalize(uLight);
      float facing = dot(outward, L);
      // milky rim, brighter on the lit side
      float band = 1.0 - smoothstep(0.0, 0.5, t);
      float lit = 0.3 + 0.7 * pow(max(facing * 0.5 + 0.5, 0.0), 1.4);
      refr = screenB(refr, vec3(1.0, 0.995, 0.985) * band * band * lit * 0.12);
      // narrow studio-light streak along the lit upper wall
      float topness = smoothstep(0.05, 0.85, outward.y * 0.8 + facing * 0.4);
      float streak = gauss((t - 0.2) / 0.07) * topness;
      // lit-corner glint and a lower secondary reflection
      float glint = gauss((t - 0.11) / 0.05) * pow(max(dot(outward, L), 0.0), 24.0);
      float lowG = gauss((t - 0.24) / 0.12) * smoothstep(0.2, 0.9, -outward.y) * 0.22;
      // light focused through the slab pools on the far rim
      vec3 caustic = vec3(1.0, 0.97, 0.86) * fres * max(-facing, 0.0) * 0.16;
      // a faint internal sweep that drifts with the light
      float sweep = gauss((dot(lp / h, vec2(0.6, 0.8)) - 0.35 - uLight.x * 0.25) / 0.16) * hgt * 0.035;
      refr += vec3(streak * 0.42 + glint * 0.6 + lowG * 0.6 + sweep) + caustic;
      // shaded side of the wall darkens slightly so the slab has volume
      refr *= 1.0 - fres * max(-facing, 0.0) * 0.05;
      // the crisp manufactured hairline
      float line = gauss((sd + 0.6 * uDpr) / (0.8 * uDpr));
      refr += vec3(line * (0.10 + 0.5 * max(facing, 0.0)));
      // the shaded lower wall reads as a fine darker line, giving the slab its thickness
      refr *= 1.0 - gauss((t - 0.05) / 0.06) * max(-facing, 0.0) * 0.07;

      col = mix(col, refr, inside * smoothstep(0.0, 0.6, form));
    }
  }

  // paper grain + dither (display space)
  vec3 outc = toSrgb(col);
  float g = hash(px + fract(uTime * 7.0) * 113.0) - 0.5;
  outc += g * (1.6 / 255.0) + (hash(px * 0.5) - 0.5) * (2.2 / 255.0);
  gl_FragColor = vec4(outc, 1.0);
}
`,ne=`
attribute vec3 aVel;
attribute vec4 aRnd;     // size, seed, life, kind (0 brushed, 1 ambient)
attribute float aBirth;
uniform float uTime;
uniform float uScale;    // device px per world unit at distance 1
uniform float uAmbient;  // 0..1 ambient fade-in
uniform vec3 uBoxMin;
uniform vec3 uBoxSize;
varying float vA;
float gauss(float z) { return exp(-z * z); }
varying float vTw;
varying float vWarm;
void main() {
  float kind = aRnd.w;
  vec3 p;
  float a;
  if (kind < 0.5) {
    float age = uTime - aBirth;
    float life = aRnd.z;
    if (age < 0.0 || age > life) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vA = 0.0; return; }
    float u = age / life;
    // launch, caught by air drag (closed form of v' = -k v), then lifted and wandering
    float k = 3.2;
    vec3 travel = aVel * (1.0 - exp(-k * age)) / k;
    float s = aRnd.y * 6.2831;
    vec3 wander = vec3(sin(s + age * 1.7), 0.0, cos(s * 1.3 + age * 1.3)) * 0.05 * u;
    p = position + travel + vec3(0.0, 0.07 * age + 0.02 * age * age, 0.0) + wander;
    a = smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.35, 1.0, u));
    // a single soft twinkle as it turns in the light
    vTw = 1.0 + 0.6 * gauss((u - 0.3 - aRnd.y * 0.2) / 0.07);
    vWarm = aRnd.y;
  } else {
    // ambient dust: slow drift through a box, wrapping
    float t = uTime * (0.012 + 0.01 * aRnd.y);
    vec3 drift = vec3(t * 0.6, t * 0.35, -t * 0.2) + vec3(sin(uTime * 0.11 + aRnd.y * 20.0), sin(uTime * 0.07 + aRnd.y * 31.0), 0.0) * 0.05;
    p = uBoxMin + mod(position - uBoxMin + drift * uBoxSize, uBoxSize);
    // only visible where it crosses the light: a band through the scene from the upper left
    float beam = 1.0 - smoothstep(0.0, 0.55, abs(dot(p.xy, normalize(vec2(0.55, 0.83))) - 0.25 + sin(uTime * 0.05) * 0.2));
    float edge = smoothstep(0.0, 0.08, (p.x - uBoxMin.x) / uBoxSize.x) * (1.0 - smoothstep(0.92, 1.0, (p.x - uBoxMin.x) / uBoxSize.x));
    a = uAmbient * (0.25 + 0.75 * beam) * edge * (0.5 + 0.5 * sin(uTime * 0.6 + aRnd.y * 40.0));
    vTw = 1.0;
    vWarm = 0.3 + 0.4 * aRnd.y;
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = aRnd.x * uScale / max(-mv.z, 0.5);
  vA = a;
  gl_Position = projectionMatrix * mv;
}
`,re=`
varying float vA;
varying float vTw;
varying float vWarm;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(q, q);
  if (r2 > 1.0) discard;
  float core = exp(-r2 * 7.0);
  float halo = exp(-r2 * 2.2) * 0.45;
  // pollen gold, a few a little greener; never white
  vec3 gold = mix(vec3(1.0, 0.80, 0.40), vec3(0.86, 0.90, 0.46), vWarm * 0.5);
  float a = (core + halo) * vA;
  // premultiplied: the halo tints what is behind, the core adds a little light
  gl_FragColor = vec4(gold * (core * 1.5 * vTw + halo * 0.9) * vA, a * 0.5);
}
`,ie=class{points;dust;material;pos;vel;rnd;birth;head=0;dirtyFrom=1/0;dirtyTo=-1;rng;capacity;constructor(e,t=3){this.rng=L(t),this.capacity=e.capacity;let n=e.capacity;this.pos=new Float32Array(n*3),this.vel=new Float32Array(n*3),this.rnd=new Float32Array(n*4),this.birth=new Float32Array(n).fill(-1e4),this.material=new w({vertexShader:ne,fragmentShader:re,uniforms:{uTime:{value:0},uScale:{value:300},uAmbient:{value:0},uBoxMin:{value:new g(...e.box.min)},uBoxSize:{value:new g(...e.box.size)}},transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendSrc:201,blendDst:205});let r=new m;r.setAttribute(`position`,new y(this.pos,3).setUsage(D)),r.setAttribute(`aVel`,new y(this.vel,3).setUsage(D)),r.setAttribute(`aRnd`,new y(this.rnd,4).setUsage(D)),r.setAttribute(`aBirth`,new y(this.birth,1).setUsage(D)),this.points=new T(r,this.material),this.points.frustumCulled=!1,this.points.renderOrder=10;let i=e.ambient,a=new Float32Array(i*3),o=new Float32Array(i*4);for(let t=0;t<i;t++){for(let n=0;n<3;n++)a[t*3+n]=e.box.min[n]+this.rng()*e.box.size[n];o[t*4]=.01+.014*this.rng()**2,o[t*4+1]=this.rng(),o[t*4+2]=1,o[t*4+3]=1}let s=new m;s.setAttribute(`position`,new y(a,3)),s.setAttribute(`aVel`,new y(new Float32Array(i*3),3)),s.setAttribute(`aRnd`,new y(o,4)),s.setAttribute(`aBirth`,new y(new Float32Array(i),1)),this.dust=new T(s,this.material),this.dust.frustumCulled=!1,this.dust.renderOrder=9}spawn(e,t,n,r,i){let a=this.rng,o=this.head;this.head=(this.head+1)%this.capacity;let s=o*3,c=.035;this.pos[s]=e.x+(a()-.5)*c+t.x*.03,this.pos[s+1]=e.y+(a()-.5)*c+t.y*.03,this.pos[s+2]=e.z+(a()-.5)*c+t.z*.03;let l=.08+.42*a()**1.5*(.5+r),u=.2;this.vel[s]=t.x*l+n.x*.12+(a()-.5)*u,this.vel[s+1]=t.y*l+n.y*.12+(a()-.5)*u+.05,this.vel[s+2]=t.z*l+n.z*.12+(a()-.5)*u,this.rnd[o*4]=.014+.02*a()**2,this.rnd[o*4+1]=a(),this.rnd[o*4+2]=1.7+1.4*a(),this.rnd[o*4+3]=0,this.birth[o]=i,this.dirtyFrom=Math.min(this.dirtyFrom,o),this.dirtyTo=Math.max(this.dirtyTo,o)}flush(){if(this.dirtyTo<0)return;let e=this.points.geometry,t=this.dirtyFrom,n=this.dirtyTo-this.dirtyFrom+1;for(let[r,i]of[[`position`,3],[`aVel`,3],[`aRnd`,4],[`aBirth`,1]]){let a=e.getAttribute(r);a.clearUpdateRanges(),a.addUpdateRange(t*i,n*i),a.needsUpdate=!0}this.dirtyFrom=1/0,this.dirtyTo=-1}alive(e){let t=0;for(let n=0;n<this.capacity;n++){let r=e-this.birth[n];r>=0&&r<=this.rnd[n*4+2]&&t++}return t}dispose(){this.points.geometry.dispose(),this.dust.geometry.dispose(),this.material.dispose()}},H=e=>`vec3(${e.map(e=>e.toFixed(4)).join(`, `)})`,U=`
const vec3 SUN_DIR = ${H(R)};
const vec3 SUN_COL = ${H(ee)};
const vec3 SKY_COL = ${H(z)};
const vec3 BOUNCE_COL = ${H(B)};

uniform float uTime;
uniform float uReveal;   // 0..1 the form resolves out of the haze
uniform vec2 uRes;       // drawing-buffer px

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float fbm2(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.07 + 13.1; a *= 0.5; }
  return v;
}

// Leaf-dappled sunlight: an imagined canopy above and to the left of the
// frame. Projected along the sun so the same light falls on the form and
// the backdrop. Soft, slow, low contrast.
float dapple(vec2 q) {
  float t = uTime * 0.045;
  vec2 w = vec2(fbm2(q * 0.9 + vec2(t, -t * 0.6)), fbm2(q * 0.9 + vec2(5.2 - t * 0.7, 1.3 + t))) - 0.5;
  float n = fbm2(q * 1.55 + w * 1.6 + vec2(t * 0.8, 0.0));
  return smoothstep(0.38, 0.66, n);
}
float dappleWorld(vec3 p) {
  vec3 a = normalize(cross(SUN_DIR, vec3(0.0, 0.0, 1.0)));
  vec3 b = cross(SUN_DIR, a);
  return dapple(vec2(dot(p, a), dot(p, b)) * 0.85);
}

// The backdrop: a seamless warm-ivory sweep in soft daylight, defined in
// screen space so it never shows perspective. Linear light.
// backdropBase is the same paper without the drifting leaf light (cheap: used for haze).
vec3 backdropBase(vec2 frag) {
  vec2 uv = frag / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec3 col = mix(vec3(0.808, 0.786, 0.722), vec3(0.866, 0.846, 0.792), smoothstep(-0.55, 0.55, p.y));
  float pool = exp(-dot(p - vec2(0.32, 0.08), p - vec2(0.32, 0.08)) * 1.6);
  col += vec3(0.060, 0.058, 0.048) * pool;
  float vig = smoothstep(0.55, 1.35, length(p * vec2(0.85, 1.1)));
  col *= 1.0 - 0.10 * vig;
  col.b *= 1.0 - 0.04 * vig;
  return col;
}
vec3 backdrop(vec2 frag) {
  vec2 uv = frag / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec3 top = vec3(0.866, 0.846, 0.792);
  vec3 low = vec3(0.808, 0.786, 0.722);
  vec3 col = mix(low, top, smoothstep(-0.55, 0.55, p.y));
  // a pool of daylight behind the subject (to the right of centre)
  float pool = exp(-dot(p - vec2(0.32, 0.08), p - vec2(0.32, 0.08)) * 1.6);
  col += vec3(0.060, 0.058, 0.048) * pool;
  // warm, never grey, falloff toward the corners
  float vig = smoothstep(0.55, 1.35, length(p * vec2(0.85, 1.1)));
  col *= 1.0 - 0.10 * vig;
  col.b *= 1.0 - 0.04 * vig;
  // leaves overhead: very soft light and shade drifting across the paper
  float d = dapple(p * 2.1 + vec2(1.7, 0.4));
  col *= 0.965 + 0.05 * d;
  return col;
}

// Wrapped diffuse daylight on a surface with normal N and albedo a.
vec3 daylight(vec3 N, vec3 albedo, float sun, float ao, float wrap) {
  float ndl = (dot(N, SUN_DIR) + wrap) / (1.0 + wrap);
  vec3 key = SUN_COL * max(ndl, 0.0) * sun;
  vec3 sky = SKY_COL * (0.55 + 0.45 * N.y) * ao;
  vec3 bounce = BOUNCE_COL * clamp(-N.y * 0.6 + 0.4, 0.0, 1.0) * ao;
  return albedo * (key + sky + bounce);
}

// Resolve out of the haze: before the reveal completes, the form is the
// backdrop's colour with its own shading slowly emerging.
uniform vec3 uHaze; // start, end, amount (aerial perspective toward the paper)
// (both branch on values that are uniform or vary slowly, so after the
// reveal the expensive backdrop is never evaluated under the moss)
vec3 haze(vec3 lit, vec2 frag, float k) {
  if (k >= 0.999) return lit;
  return mix(backdrop(frag), lit, k);
}
vec3 aerial(vec3 lit, vec3 world, vec2 frag) {
  if (uHaze.z <= 0.0) return lit;
  float a = smoothstep(uHaze.x, uHaze.y, distance(world, cameraPosition)) * uHaze.z;
  if (a < 0.002) return lit;
  return mix(lit, backdropBase(frag) * 0.985, a);
}
`,ae=`
${U}
attribute vec3 aRoot;
attribute vec3 aNormal;
attribute vec2 aFuv;
attribute vec4 aRnd;
attribute vec4 aAux;
attribute float aSun;

uniform sampler2D uField;
uniform float uGrow;
uniform float uLen;
uniform float uWidth;
uniform float uWind;
uniform float uPx;      // world size of one device pixel at the subject (keeps shoots >= 1px wide)

varying float vT;
varying vec3 vN;
varying vec3 vTan;
varying vec3 vW;
varying vec4 vAux;
varying float vTone;
varying float vSun;
varying float vPress;
varying float vGrow;
varying float vBend;
varying vec2 vLight; // leaf dapple, colour drift (both broad: evaluated per vertex)

void main() {
  float t = uv.y;
  vT = t;
  vec3 n = aNormal;
  // shoots on the far side of the form are hidden by the stone: collapse them before any work
  vec3 toCam = cameraPosition - aRoot;
  if (dot(n, toCam) < -0.25 * length(toCam)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 ref = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 T0 = normalize(cross(n, ref));
  vec3 B0 = cross(n, T0);
  float ca = cos(aRnd.x), sa = sin(aRnd.x);
  vec3 widthDir = T0 * ca + B0 * sa;
  vec3 leanDir = -T0 * sa + B0 * ca;

  // growth during the load-in: shoots rise in a wave from the seed
  float g = smoothstep(aAux.y * 0.78, aAux.y * 0.78 + 0.3, uGrow);
  vGrow = g;
  // shoots rise from nothing; a little overshoot as they unfurl
  float len = uLen * aRnd.y * g * (1.0 + 0.12 * sin(g * 3.14159));

  // brush field: tangential bend (fiber lengths) and flatten
  vec4 f = texture2D(uField, aFuv);
  vec3 bend = f.xyz;
  float press = clamp(f.w, -0.2, 0.8);
  vPress = press;

  // ambient life: a slow travelling breath plus a tiny per-shoot shiver
  vec3 wp = aRoot;
  float br = sin(uTime * 0.9 + dot(wp, vec3(2.1, 1.3, 1.7))) * 0.6 + sin(uTime * 0.53 + dot(wp, vec3(-1.1, 2.4, 0.6)) + aRnd.x) * 0.4;
  vec3 breeze = (T0 * br + B0 * sin(uTime * 0.71 + wp.x * 1.9 + aRnd.w * 6.0) * 0.6) * 0.07 * uWind;
  breeze += leanDir * sin(uTime * 2.3 + aRnd.x * 9.0) * 0.012 * uWind;

  vec3 lean = leanDir * aRnd.z * 0.32;
  vec3 tb = bend + breeze + lean;
  tb -= n * dot(tb, n);
  float tl = length(tb);
  if (tl > 0.95) tb *= 0.95 / tl;
  tl = min(tl, 0.95);
  // preserve the shoot's length: bending lowers its height instead of stretching it
  float up = sqrt(max(1.0 - tl * tl, 0.02)) * (1.0 - press * 0.8);
  vBend = tl;

  float curve = t * t;
  vec3 spine = aRoot + n * (t * up * len) + tb * (curve * len);
  // a moss leaf, not a grass blade: narrow at the stem, fullest a third of the way up, pointed
  float leaf = smoothstep(0.0, 0.3, t + 0.12) * (1.0 - pow(t, 2.2) * 0.94);
  float w = max(uWidth * (0.7 + 0.6 * aRnd.w), uPx * 1.1) * leaf;
  vec3 world = spine + widthDir * position.x * w;

  vec3 tangent = normalize(n * up + tb * (2.0 * t) + 1e-4);
  vTan = tangent;
  // shading normal: mostly the cushion's, leaning with the shoot
  vN = normalize(mix(n, tangent, 0.38));
  vW = world;
  vLight = vec2(dappleWorld(aRoot), fbm2(aRoot.xy * 1.3 + aRoot.z * 0.9 + 4.0));
  vAux = aAux;
  vSun = aSun;
  vTone = aRnd.w;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`,oe=`
${U}
varying float vT;
varying vec3 vN;
varying vec3 vTan;
varying vec3 vW;
varying vec4 vAux;
varying float vTone;
varying float vSun;
varying float vPress;
varying float vGrow;
varying float vBend;
varying vec2 vLight;
uniform int uDebug;

void main() {
  // MSAA evaluates varyings at the pixel centre, which can lie outside a thin
  // shoot: clamp before any pow() or the pile fills with NaN sparkle
  float t = clamp(vT, 0.0, 1.0);
  float clump = vAux.x, ao = vAux.z, cov = vAux.w;
  // palette: fresh cushion moss in daylight (linear)
  vec3 deep = vec3(0.018, 0.028, 0.010);
  vec3 mid  = vec3(0.060, 0.090, 0.024);
  vec3 tip  = vec3(0.150, 0.198, 0.046);
  vec3 sage = vec3(0.112, 0.150, 0.080);
  vec3 gold = vec3(0.215, 0.205, 0.058);
  float tone = smoothstep(0.25, 0.8, clump);
  // broad drifts of colour across the cushion: some patches fresher, some golden, some deeper
  float drift = vLight.y;
  vec3 tipCol = mix(mix(sage, tip, smoothstep(0.15, 0.55, clump)), gold, smoothstep(0.62, 0.9, clump) * 0.65);
  tipCol *= 0.86 + 0.28 * vTone;
  tipCol = mix(tipCol, gold * 1.05, smoothstep(0.55, 0.75, drift) * 0.45);
  tipCol = mix(tipCol, sage * 0.9, (1.0 - smoothstep(0.25, 0.45, drift)) * 0.4);
  vec3 col = mix(deep, mid, smoothstep(0.0, 0.5, t));
  col = mix(col, tipCol, smoothstep(0.32, 1.0, t));
  // thin cover at the moss line is younger, yellower and shorter
  col = mix(col, gold * 0.8, (1.0 - smoothstep(0.1, 0.5, cov)) * 0.35 * t);
  // at the moss line the shoots are few and their bases sit on pale stone, not in a dark bed
  col = mix(col, vec3(0.10, 0.11, 0.06), (1.0 - smoothstep(0.12, 0.45, cov)) * (1.0 - t) * 0.6);
  // just-grown shoots are paler for a moment
  col = mix(col, tip * 1.35, (1.0 - vGrow) * 0.4);

  // the pile occludes itself: deep in the cushion little sky reaches
  float pile = mix(0.34, 1.0, pow(t, 0.7));
  float sun = vSun * mix(0.35, 1.0, smoothstep(0.1, 0.9, t));
  sun *= 0.8 + 0.2 * vLight.x;
  vec3 N = normalize(vN);
  vec3 lit = daylight(N, col, sun, ao * pile, 0.7);

  // velvet sheen along the shoot (Kajiya-Kay); pressed or combed moss turns it
  vec3 V = normalize(cameraPosition - vW);
  vec3 H = normalize(SUN_DIR + V);
  float th = dot(normalize(vTan), H);
  float sheen = pow(sqrt(max(1.0 - th * th, 0.0)), 28.0);
  lit += SUN_COL * vec3(0.55, 0.62, 0.30) * sheen * 0.05 * sun * t * (1.0 + vBend * 3.0);
  // sunlight through the thin leaf tips
  float back = pow(max(dot(V, -SUN_DIR), 0.0), 2.5);
  lit += tipCol * SUN_COL * back * 0.45 * t * t * vSun;
  // crowns in sun catch a lifted, yellow-green rim
  lit += vec3(0.16, 0.18, 0.045) * smoothstep(0.7, 1.0, t) * sun * (0.4 + 0.6 * tone) * max(dot(N, SUN_DIR), 0.0) * 0.5;
  // individual crowns catch the light: a sparse bright speckle on the pile
  float crown = step(0.72, vTone) * smoothstep(0.75, 1.0, t);
  lit += vec3(0.20, 0.22, 0.07) * crown * (0.25 + 0.75 * sun) * 0.5;
  // parting the pile reveals its darker interior
  // where the pile parts, its deep, shaded bed shows between the leaning shoots
  float parted = clamp(vPress, 0.0, 1.0) * 0.6 + smoothstep(0.35, 0.95, vBend) * 0.4;
  lit *= 1.0 - parted * (0.42 - 0.22 * t);

  gl_FragColor = vec4(haze(aerial(lit, vW, gl_FragCoord.xy), gl_FragCoord.xy, uReveal), 1.0);
  if (uDebug == 1) gl_FragColor = vec4(vec3(vSun), 1.0);
  if (uDebug == 2) gl_FragColor = vec4(vec3(ao), 1.0);
  if (uDebug == 3) gl_FragColor = vec4(vec3(clamp(vPress * 2.0, 0.0, 1.0)), 1.0);
}
`,se=`
attribute vec4 aShade; // cover, ao, sun, growth delay
attribute float aSwell;
attribute vec3 aRawN;
uniform float uGrow;
varying vec3 vN;
varying vec3 vW;
varying vec4 vShade;
void main() {
  // the cushion swells in with the moss: bare stone during the reveal is smooth
  float grown = smoothstep(aShade.w * 0.78 - 0.04, aShade.w * 0.78 + 0.3, uGrow);
  vec3 p = position - aRawN * aSwell * (1.0 - grown);
  vN = normalize(mix(aRawN, normal, grown));
  vW = p;
  vShade = aShade;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`,ce=`
${U}
varying vec3 vN;
varying vec3 vW;
uniform float uGrow;
uniform vec3 uStoneTint;
varying vec4 vShade;
void main() {
  float ao = vShade.y, sun = vShade.z;
  // the bed spreads with the same front as the shoots (slightly ahead of them)
  float grown = smoothstep(vShade.w * 0.78 - 0.04, vShade.w * 0.78 + 0.22, uGrow);
  float cover = vShade.x * grown;
  vec3 N = normalize(vN);
  // pale warm limestone with fine speckle and soft tool-worn variation
  // travertine-like: warm, slightly porous, with banding and fine pitting
  float speck = vnoise(vW.xy * 160.0 + vW.z * 71.0) * 0.6 + vnoise(vW.zy * 43.0 + 3.0) * 0.4;
  float pits = smoothstep(0.78, 0.92, vnoise(vW.xz * 210.0 + vW.y * 90.0));
  float broad = fbm2(vW.xz * 2.2 + vW.y * 1.4);
  float bands = 0.5 + 0.5 * sin((vW.y * 9.0 + fbm2(vW.xz * 1.6) * 3.0));
  vec3 stone = mix(vec3(0.43, 0.39, 0.32), vec3(0.55, 0.51, 0.43), broad);
  stone *= 0.92 + 0.08 * bands;
  stone *= 0.88 + 0.2 * speck;
  stone *= 1.0 - pits * 0.22;
  stone *= uStoneTint;
  // lichen: pale grey-green rosettes on weathered stone
  float lichen = smoothstep(0.6, 0.75, fbm2(vW.xz * 9.0 + vW.y * 4.0));
  stone = mix(stone, vec3(0.42, 0.46, 0.36), lichen * (1.0 - uStoneTint.r) * 0.9);
  // green algae staining creeps out from the moss line
  float stain = smoothstep(0.0, 0.35, cover) * (1.0 - smoothstep(0.35, 0.75, cover));
  stone = mix(stone, vec3(0.26, 0.29, 0.15), stain * 0.55);
  vec3 bed = vec3(0.022, 0.036, 0.011);
  vec3 albedo = mix(stone, bed, smoothstep(0.25, 0.6, cover));
  float dap = dappleWorld(vW);
  float s = sun * (0.8 + 0.2 * dap);
  vec3 lit = daylight(N, albedo, s, ao, 0.3);
  // a whisper of polish on the bare stone
  vec3 V = normalize(cameraPosition - vW);
  vec3 H = normalize(SUN_DIR + V);
  lit += SUN_COL * pow(max(dot(N, H), 0.0), 24.0) * 0.025 * (1.0 - smoothstep(0.2, 0.5, cover)) * s;
  gl_FragColor = vec4(haze(aerial(lit, vW, gl_FragCoord.xy), gl_FragCoord.xy, uReveal), 1.0);
}
`,le=`
void main() { gl_Position = vec4(position.xy, 0.9999, 1.0); }
`,ue=`
${U}
void main() { gl_FragColor = vec4(backdrop(gl_FragCoord.xy), 1.0); }
`,de=`
varying vec3 vW;
void main() {
  vW = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
}
`,fe=`
${U}
#define NS 64
uniform vec4 uSpheres[NS];
uniform int uCount;
varying vec3 vW;
void main() {
  vec3 p = vW;
  float occ = 0.0;
  float vis = 1.0;
  for (int i = 0; i < NS; i++) {
    if (i >= uCount) break;
    vec4 s = uSpheres[i];
    vec3 c = s.xyz - p;
    float d = length(c);
    // contact occlusion (sphere AO onto an upward-facing plane)
    occ += max(c.y / d, 0.0) * (s.w * s.w) / (d * d);
    // sun shadow with a penumbra that opens with distance
    float t = dot(c, SUN_DIR);
    if (t > 0.0) {
      float dr = sqrt(max(dot(c, c) - t * t, 0.0));
      float w = 0.05 + 0.16 * t;
      vis *= 1.0 - (1.0 - smoothstep(s.w - w, s.w + w, dr)) * 0.62;
    }
  }
  float ao = clamp(1.0 - occ * 0.55, 0.0, 1.0);
  ao = mix(1.0, ao, 0.9);
  float shade = mix(1.0, ao, 0.7) * mix(1.0, vis, 0.38);
  // the shadow is cool and slightly green, as daylight shadow under moss is
  vec3 bg = backdrop(gl_FragCoord.xy);
  vec3 tint = mix(vec3(0.88, 0.92, 0.86), vec3(1.0), shade);
  vec3 col = bg * mix(shade, 1.0, 0.08) * mix(tint, vec3(1.0), 0.4);
  // fade the floor out with distance so it never has a horizon
  float fade = exp(-length(p.xz - vec2(0.0, 0.0)) * 0.12);
  col = mix(bg, col, fade * uReveal);
  gl_FragColor = vec4(col, 1.0);
}
`,W=(e,t,n)=>t*(e.nv+1)+n;function pe(e){let[t,n]=e.meshRes,r=(t+1)*(n+1),i=new Float32Array(r*3),a=[0,0,0];for(let r=0;r<=t;r++)for(let o=0;o<=n;o++)e.position(r/t,o/n,a),i.set(a,W({nv:n},r,o)*3);let o=G(i,t,n,e.wrapU,e.wrapV),s=new Float32Array(r),c=new Float32Array(r),l=new Float32Array(r*3),u=[0,0,0];for(let r=0;r<=t;r++)for(let d=0;d<=n;d++){let f=W({nv:n},r,d);a[0]=i[f*3],a[1]=i[f*3+1],a[2]=i[f*3+2],u[0]=o[f*3],u[1]=o[f*3+1],u[2]=o[f*3+2];let p=e.coverage(a,u,r/t,d/n);s[f]=p;let m=e.cushion(a,p);c[f]=m,l[f*3]=a[0]+u[0]*m,l[f*3+1]=a[1]+u[1]*m,l[f*3+2]=a[2]+u[2]*m}let d=G(l,t,n,e.wrapU,e.wrapV),f=new Float32Array(r),p=new Float32Array(r);for(let t=0;t<r;t++)a[0]=l[t*3],a[1]=l[t*3+1],a[2]=l[t*3+2],u[0]=d[t*3],u[1]=d[t*3+1],u[2]=d[t*3+2],f[t]=e.occlusion(a,u),p[t]=e.sunShadow([a[0]+u[0]*.02,a[1]+u[1]*.02,a[2]+u[2]*.02]);return{nu:t,nv:n,wrapU:e.wrapU,wrapV:e.wrapV,pos:l,nrm:d,cover:s,ao:f,sun:p,swell:c,rawNrm:o}}function G(e,t,n,r,i){let a=new Float32Array(e.length),o=(e,a)=>(e=r?(e%t+t)%t:Math.max(0,Math.min(t,e)),a=i?(a%n+n)%n:Math.max(0,Math.min(n,a)),(e*(n+1)+a)*3);for(let r=0;r<=t;r++)for(let t=0;t<=n;t++){let i=o(r+1,t),s=o(r-1,t),c=o(r,t+1),l=o(r,t-1),u=e[i]-e[s],d=e[i+1]-e[s+1],f=e[i+2]-e[s+2],p=e[c]-e[l],m=e[c+1]-e[l+1],h=e[c+2]-e[l+2],g=m*f-h*d,_=h*u-p*f,v=p*d-m*u,y=Math.hypot(g,_,v)||1;g/=y,_/=y,v/=y;let b=(r*(n+1)+t)*3;a[b]=g,a[b+1]=_,a[b+2]=v}return a}function K(e,t,n,r,i,a){let o=Math.min(Math.max(r,0),1)*e.nu,s=Math.min(Math.max(i,0),1)*e.nv,c=Math.min(Math.floor(o),e.nu-1),l=Math.min(Math.floor(s),e.nv-1),u=o-c,d=s-l,f=W(e,c,l),p=W(e,c+1,l),m=W(e,c,l+1),h=W(e,c+1,l+1);for(let e=0;e<n;e++)a[e]=t[f*n+e]*(1-u)*(1-d)+t[p*n+e]*u*(1-d)+t[m*n+e]*(1-u)*d+t[h*n+e]*u*d}function q(e,t){let n=new Uint32Array(e*t*6),r=0;for(let i=0;i<e;i++)for(let e=0;e<t;e++){let a=i*(t+1)+e,o=(i+1)*(t+1)+e,s=a+1,c=o+1;n[r++]=a,n[r++]=s,n[r++]=o,n[r++]=s,n[r++]=c,n[r++]=o}return n}function me(e,t){let n=new Float64Array(e.nu*e.nv),r=0;for(let i=0;i<e.nu;i++)for(let a=0;a<e.nv;a++){let o=W(e,i,a)*3,s=W(e,i+1,a)*3,c=W(e,i,a+1)*3,l=e.pos[s]-e.pos[o],u=e.pos[s+1]-e.pos[o+1],d=e.pos[s+2]-e.pos[o+2],f=e.pos[c]-e.pos[o],p=e.pos[c+1]-e.pos[o+1],m=e.pos[c+2]-e.pos[o+2],h=Math.hypot(u*m-d*p,d*f-l*m,l*p-u*f),g=.25*(e.cover[W(e,i,a)]+e.cover[W(e,i+1,a)]+e.cover[W(e,i,a+1)]+e.cover[W(e,i+1,a+1)]),_=t?t([e.pos[o],e.pos[o+1],e.pos[o+2]]):1;r+=h*ge(g)*_,n[i*e.nv+a]=r}return{cdf:n,total:r}}function he(e,t){let n=0,r=e.length-1;for(;n<r;){let i=n+r>>1;e[i]<t?n=i+1:r=i}return n}function ge(e){let t=Math.min(1,Math.max(0,(e-.1)/.25));return t*t*(3-2*t)}var _e=Math.PI*2;function J(e,t,n,r){let i=e.growSeed;return Math.max(0,Math.hypot(t-i[0],n-i[1],r-i[2])+(F(t*1.7,n*1.7,r*1.7,3)-.5)*.9)}function Y(e,t){let n=1e-6;for(let r=0;r<t.pos.length;r+=9)n=Math.max(n,J(e,t.pos[r],t.pos[r+1],t.pos[r+2]));return n}function ve(e,t,n,r=11){let i=Y(e,t),a=L(r),{cdf:o,total:s}=me(t,e.density?.bind(e)),c=new Float32Array(n*3),l=new Float32Array(n*3),u=new Float32Array(n*2),d=new Float32Array(n*4),f=new Float32Array(n*4),p=new Float32Array(n),m=0,h=0;for(;m<n&&h++<n*4;){let n=he(o,a()*s),r=Math.floor(n/t.nv),h=n-r*t.nv,g=a(),_=a(),v=r*(t.nv+1)+h,y=v+t.nv+1,b=v+1,x=y+1,S=(1-g)*(1-_),C=g*(1-_),w=(1-g)*_,T=g*_,E=t.cover[v]*S+t.cover[y]*C+t.cover[b]*w+t.cover[x]*T;if(E<.17||a()>I(.15,.23,E))continue;let D=m*3;for(let e=0;e<3;e++)c[D+e]=t.pos[v*3+e]*S+t.pos[y*3+e]*C+t.pos[b*3+e]*w+t.pos[x*3+e]*T;let O=t.nrm[v*3]*S+t.nrm[y*3]*C+t.nrm[b*3]*w+t.nrm[x*3]*T,k=t.nrm[v*3+1]*S+t.nrm[y*3+1]*C+t.nrm[b*3+1]*w+t.nrm[x*3+1]*T,A=t.nrm[v*3+2]*S+t.nrm[y*3+2]*C+t.nrm[b*3+2]*w+t.nrm[x*3+2]*T,j=Math.hypot(O,k,A)||1;l[D]=O/j,l[D+1]=k/j,l[D+2]=A/j,u[m*2]=(r+g)/t.nu,u[m*2+1]=(h+_)/t.nv;let M=c[D],N=c[D+1],P=c[D+2],L=F(M*3.4+17,N*3.4,P*3.4-7,3)*.6+F(M*19-3.3,N*19,P*19+2.1,2)*.4,R=a()<.03?1.3+.4*a():1,z=F(M*26+1.3,N*26,P*26-8,2),ee=(.18+.82*I(.12,.7,E))*(.55+.5*L)*(.62+.62*I(.2,.75,z))*(.8+.3*a())*R,B=m*4;d[B]=a()*_e,d[B+1]=ee,d[B+2]=(a()-.5)*2,d[B+3]=a();let V=t.ao[v]*S+t.ao[y]*C+t.ao[b]*w+t.ao[x]*T;f[B]=L,f[B+2]=V,f[B+3]=E,p[m]=t.sun[v]*S+t.sun[y]*C+t.sun[b]*w+t.sun[x]*T,f[B+1]=Math.min(1,J(e,M,N,P)/i),m++}return{count:m,root:c.subarray(0,m*3),normal:l.subarray(0,m*3),fuv:u.subarray(0,m*2),rnd:d.subarray(0,m*4),aux:f.subarray(0,m*4),sun:p.subarray(0,m)}}function ye(){let e=[],t=[],n=[];for(let n=0;n<=3;n++){let r=n/3;e.push(-.5,r,0,.5,r,0),t.push(0,r,1,r)}for(let e=0;e<3;e++){let t=e*2;n.push(t,t+1,t+2,t+1,t+3,t+2)}let r=new b;return r.setAttribute(`position`,new E(e,3)),r.setAttribute(`uv`,new E(t,2)),r.setIndex(n),r}var be=class{def;group=new a;grid;field;fieldTexture;proxy;fibers;fiberMaterial;fiberCount;growUniform;proxyVerts;proxyNormals;constructor(t,a,o){this.def=t;let s={...a,uHaze:{value:new g(...t.haze)}};this.grid=pe(t);let u=this.grid,f=new l(new v(2,2),new w({vertexShader:le,fragmentShader:ue,uniforms:{...s},depthWrite:!1,depthTest:!1}));f.frustumCulled=!1,f.renderOrder=-10,this.group.add(f);let h=new m;h.setAttribute(`position`,new y(u.pos,3)),h.setAttribute(`normal`,new y(u.nrm,3));let _=new Float32Array(u.cover.length*4),b=Y(t,u);for(let e=0;e<u.cover.length;e++)_[e*4]=u.cover[e],_[e*4+1]=u.ao[e],_[e*4+2]=u.sun[e],_[e*4+3]=Math.min(1,J(t,u.pos[e*3],u.pos[e*3+1],u.pos[e*3+2])/b);h.setAttribute(`aShade`,new y(_,4)),h.setAttribute(`aSwell`,new y(u.swell,1)),h.setAttribute(`aRawN`,new y(u.rawNrm,3)),h.setIndex(new y(q(u.nu,u.nv),1)),this.growUniform={value:0};let x=new l(h,new w({vertexShader:se,fragmentShader:ce,uniforms:{...s,uGrow:this.growUniform,uStoneTint:{value:new g(...t.stoneTint)}}}));if(x.frustumCulled=!1,this.group.add(x),t.floorY!==null){let e=t.floorOccluders.slice(0,64).map(([e,t,n,r])=>new O(e,t,n,r));for(;e.length<64;)e.push(new O(0,-100,0,0));let n=new l(new v(40,40),new w({vertexShader:de,fragmentShader:fe,uniforms:{...s,uSpheres:{value:e},uCount:{value:t.floorOccluders.length}},depthWrite:!1}));n.rotation.x=-Math.PI/2,n.position.y=t.floorY,n.renderOrder=-5,this.group.add(n)}let[T,E]=t.fieldRes,D=new Float32Array(T*E*3),k=new Float32Array(T*E*3),A=[0,0,0];for(let e=0;e<E;e++)for(let t=0;t<T;t++){let n=(t+.5)/T,r=(e+.5)/E,i=(e*T+t)*3;K(u,u.pos,3,n,r,A),D.set(A,i),K(u,u.nrm,3,n,r,A);let a=Math.hypot(A[0],A[1],A[2])||1;k[i]=A[0]/a,k[i+1]=A[1]/a,k[i+2]=A[2]/a}this.field=new j(T,E,D,k),this.fieldTexture=new p(this.field.disp,T,E,C,c),this.fieldTexture.wrapS=t.wrapU?i:S,this.fieldTexture.wrapT=t.wrapV?i:S;let M=o.floatLinear?n:r;this.fieldTexture.magFilter=M,this.fieldTexture.minFilter=M,this.fieldTexture.needsUpdate=!0;let N=ve(t,u,Math.round(t.fibers*o.fiberScale));this.fiberCount=N.count;let P=ye();P.setAttribute(`aRoot`,new e(N.root,3)),P.setAttribute(`aNormal`,new e(N.normal,3)),P.setAttribute(`aFuv`,new e(N.fuv,2)),P.setAttribute(`aRnd`,new e(N.rnd,4)),P.setAttribute(`aAux`,new e(N.aux,4)),P.setAttribute(`aSun`,new e(N.sun,1)),P.instanceCount=N.count,this.fiberMaterial=new w({vertexShader:ae,fragmentShader:oe,side:2,uniforms:{...s,uField:{value:this.fieldTexture},uGrow:this.growUniform,uLen:{value:t.pile.length},uWidth:{value:t.pile.width},uWind:{value:1},uPx:{value:.002},uDebug:{value:Number(new URLSearchParams(location.search).get(`debug`))||0}}}),this.fibers=new l(P,this.fiberMaterial),this.fibers.frustumCulled=!1,this.group.add(this.fibers);let F=Math.max(2,Math.ceil(Math.sqrt(u.nu*u.nv/4500))),I=Math.floor(u.nu/F),L=Math.floor(u.nv/F);this.proxyVerts=new Float32Array((I+1)*(L+1)*3),this.proxyNormals=new Float32Array((I+1)*(L+1)*3);for(let e=0;e<=I;e++)for(let n=0;n<=L;n++){let r=(Math.min(e*F,u.nu)*(u.nv+1)+Math.min(n*F,u.nv))*3,i=(e*(L+1)+n)*3,a=t.pile.length*.6;for(let e=0;e<3;e++)this.proxyVerts[i+e]=u.pos[r+e]+u.nrm[r+e]*a,this.proxyNormals[i+e]=u.nrm[r+e]}let R=new m;R.setAttribute(`position`,new y(this.proxyVerts,3)),R.setAttribute(`normal`,new y(this.proxyNormals,3)),R.setIndex(new y(q(I,L),1)),R.computeBoundingSphere(),R.computeBoundingBox(),this.proxy=new l(R,new d({side:0})),this.proxy.visible=!1,this.group.add(this.proxy)}nearestToRay(e,t,n,r){let i=this.proxyVerts,a=e.origin,o=e.direction,s=t,c=-1;for(let e=0;e<i.length;e+=3){let t=i[e]-a.x,n=i[e+1]-a.y,r=i[e+2]-a.z,l=t*o.x+n*o.y+r*o.z;if(l<=0)continue;let u=t-o.x*l,d=n-o.y*l,f=r-o.z*l,p=Math.sqrt(u*u+d*d+f*f),m=this.proxyNormals[e]*o.x+this.proxyNormals[e+1]*o.y+this.proxyNormals[e+2]*o.z;p<s&&m<.35&&(s=p,c=e)}return c<0?1/0:(n.set(i[c],i[c+1],i[c+2]),r.set(this.proxyNormals[c],this.proxyNormals[c+1],this.proxyNormals[c+2]),s)}},xe=e=>e<0?0:e>1?1:e,X=(e,t,n)=>xe((e-t)/(n-t)),Z=e=>1-(1-e)**3,Q=e=>(1-Math.cos(Math.PI*e))/2,Se=e=>1-(1-e)**5,Ce=4.6;function $(e,t=!1){if(t){let t=Q(X(e,0,.6));return{exposure:1,reveal:t,grow:1,ambient:0,glass:t,interact:1,dolly:0,lift:0,panelIn:e>.1,done:e>=.6}}let n=Se(X(e,0,4.2));return{exposure:1+.32*(1-Z(X(e,0,1.6))),reveal:Q(X(e,.2,1.9)),grow:Q(X(e,.75,3.9)),ambient:Q(X(e,2.6,4.6)),glass:Z(X(e,2.9,4)),interact:Q(X(e,2,3.2)),dolly:.55*(1-n),lift:.12*(1-n),panelIn:e>=3.15,done:e>=Ce}}var we={frequency:.55,damping:.92},Te={frequency:.8,damping:.85},Ee=class{renderer;scene=new _;camera;moss;motes;opts;shared;rt;composite;compositeScene=new _;compositeCam=new f(-1,1,1,-1,0,1);cmat;raycaster=new u;time=0;introTime=0;last=0;running=!1;raf=0;intro;pointer=new k(0,0);pointerNdc=new k(9,9);pointerInside=!1;orbitX=P(0);orbitY=P(0);lightX=P(-.55);lightY=P(.83);contact={x:0,y:0,z:0,vx:0,vy:0,vz:0,strength:0};contactTarget=0;hasHit=!1;hit=new g;hitN=new g;lastHit=new g;vel=new g;moteDistance=0;moteIdle=0;pressBoost=0;panelRect=new O;frameListeners=[];frames=0;lastFrameMs=0;stats={brush:0,render:0};dirty=!0;constructor(e){this.opts=e,this.renderer=new A({canvas:e.canvas,antialias:!1,alpha:!1,powerPreference:`high-performance`,preserveDrawingBuffer:e.manual}),this.renderer.outputColorSpace=s,this.renderer.toneMapping=0,this.renderer.autoClear=!0,this.shared={uTime:{value:0},uReveal:{value:0},uRes:{value:new k(1,1)}};let t=e.def.camera;this.camera=new o(t.fov,1,.05,80);let n=this.renderer.extensions;if(!n.has(`EXT_color_buffer_float`)&&!n.has(`EXT_color_buffer_half_float`))throw Error(`Half-float render targets are not supported`);this.moss=new be(e.def,this.shared,{fiberScale:e.fiberScale,floatLinear:n.has(`OES_texture_float_linear`)}),this.scene.add(this.moss.group),e.reducedMotion&&this.moss.field.setTuning({damping:1,frequency:1.6}),this.motes=e.reducedMotion?null:new ie({capacity:900,ambient:90,box:{min:[-3.2,-1.6,-1.6],size:[6.4,3.6,3.2]}}),this.motes&&this.scene.add(this.motes.points,this.motes.dust),this.rt=this.makeTarget(2,2),this.cmat=new w({vertexShader:V,fragmentShader:te,uniforms:{uScene:{value:this.rt.texture},uRes:{value:new k(1,1)},uDpr:{value:1},uPanel:{value:this.panelRect},uRadius:{value:28},uGlass:{value:0},uLight:{value:new k(-.55,.83)},uExposure:{value:1},uTime:{value:0},uGlassMat:{value:new k(e.def.glass.milk,e.def.glass.frost)}},depthTest:!1,depthWrite:!1}),this.composite=new l(new v(2,2),this.cmat),this.composite.frustumCulled=!1,this.compositeScene.add(this.composite),this.intro=$(0,e.reducedMotion),this.resize(),this.bindPointer()}makeTarget(e,r){return new t(e,r,{type:x,samples:4,depthBuffer:!0,minFilter:n,magFilter:n})}resize(){let e=this.opts.canvas,t=Math.max(1,e.clientWidth||window.innerWidth),n=Math.max(1,e.clientHeight||window.innerHeight),r=t*n/1e6,i=Math.min(window.devicePixelRatio||1,this.opts.maxDpr,r>2.2?1.5:2);this.renderer.setPixelRatio(i),this.renderer.setSize(t,n,!1);let a=Math.round(t*i),o=Math.round(n*i);this.dirty=!0,a===this.rt.width&&o===this.rt.height?this.measurePanel():(this.rt.dispose(),this.rt=this.makeTarget(a,o),this.cmat.uniforms.uScene.value=this.rt.texture,this.shared.uRes.value.set(a,o),this.cmat.uniforms.uRes.value.set(a,o),this.cmat.uniforms.uDpr.value=i,this.camera.aspect=t/n,this.measurePanel(),this.motes&&(this.motes.material.uniforms.uScale.value=o/(2*Math.tan(this.camera.fov*Math.PI/360))))}measurePanel(){this.dirty=!0;let e=this.opts.panel,t=this.renderer.getPixelRatio();if(!e){this.panelRect.set(-1e4,-1e4,0,0);return}let n=e.getBoundingClientRect(),r=this.opts.canvas.getBoundingClientRect(),i=this.shared.uRes.value.y,a=(n.left-r.left+n.width/2)*t,o=i-(n.top-r.top+n.height/2)*t;this.panelRect.set(a,o,n.width/2*t,n.height/2*t);let s=parseFloat(getComputedStyle(e).borderTopLeftRadius)||28;this.cmat.uniforms.uRadius.value=s*t}bindPointer(){let e=this.opts.canvas;window.addEventListener(`pointermove`,e=>this.setPointer(e.clientX,e.clientY,e.pointerType),{passive:!0}),window.addEventListener(`pointerdown`,e=>{this.setPointer(e.clientX,e.clientY,e.pointerType),this.pressBoost=1},{passive:!0}),window.addEventListener(`pointerup`,e=>{e.pointerType!==`mouse`&&this.clearPointer()},{passive:!0}),window.addEventListener(`pointerout`,e=>{e.relatedTarget||this.clearPointer()},{passive:!0}),document.addEventListener(`pointerleave`,()=>this.clearPointer()),window.addEventListener(`blur`,()=>this.clearPointer()),e.addEventListener(`pointercancel`,()=>this.clearPointer())}setPointer(e,t,n=`mouse`){this.dirty=!0;let r=this.opts.canvas.getBoundingClientRect();this.pointerNdc.set((e-r.left)/r.width*2-1,-((t-r.top)/r.height)*2+1),n!==`touch`&&this.pointer.set(this.pointerNdc.x,this.pointerNdc.y),this.pointerInside=!0}clearPointer(){this.pointerInside=!1,this.pointer.set(0,0),this.pointerNdc.set(9,9)}start(){if(this.running||(this.running=!0,this.last=performance.now(),this.opts.manual))return;let e=t=>{if(!this.running)return;this.raf=requestAnimationFrame(e);let n=Math.min((t-this.last)/1e3,1/20);this.last=t,this.frame(n)};this.raf=requestAnimationFrame(e)}stop(){this.running=!1,cancelAnimationFrame(this.raf)}advance(e,t=60){let n=Math.max(1,Math.round(e*t));for(let e=0;e<n;e++)this.frame(1/t,e===n-1)}onceAfterFrame(e){this.frameListeners.push(e)}getIntro(){return this.intro}skipIntro(){this.introTime=10}frame(e,t=!0){let n=performance.now(),r=this.opts.reducedMotion;this.time+=r?0:e,this.introTime+=e,this.intro=$(this.introTime,r);let i=this.intro;this.opts.onIntro?.(i),this.shared.uTime.value=this.time,this.shared.uReveal.value=i.reveal,this.moss.growUniform.value=i.grow,this.moss.fiberMaterial.uniforms.uWind.value=+!r,this.cmat.uniforms.uGlass.value=i.glass,this.cmat.uniforms.uExposure.value=i.exposure,this.cmat.uniforms.uTime.value=this.time,this.updateCamera(e);let a=performance.now();this.updateBrush(e),this.stats.brush=performance.now()-a,this.motes&&(this.motes.material.uniforms.uTime.value=this.time,this.motes.material.uniforms.uAmbient.value=i.ambient,this.motes.flush());let o=r&&i.done&&!this.moss.field.isAwake()&&this.contact.strength<.002&&!this.dirty&&this.frames>0;if(t&&!o){this.dirty=!1;let e=performance.now();this.renderer.setRenderTarget(this.rt),this.renderer.render(this.scene,this.camera),this.renderer.setRenderTarget(null),this.renderer.render(this.compositeScene,this.compositeCam),this.stats.render=performance.now()-e,this.frames++;let t=this.frameListeners;this.frameListeners=[];for(let e of t)e()}this.lastFrameMs=performance.now()-n}updateCamera(e){let t=this.opts.def.camera,n=this.intro,r=this.opts.reducedMotion||this.opts.still,i=r?0:this.pointer.x,a=r?0:this.pointer.y;this.orbitX=N({...this.orbitX,target:i},we,e),this.orbitY=N({...this.orbitY,target:a},we,e),this.lightX=N({...this.lightX,target:-.55+i*.35},Te,e),this.lightY=N({...this.lightY,target:.83-a*.2},Te,e),this.cmat.uniforms.uLight.value.set(this.lightX.value,this.lightY.value);let o=new g(...t.target),s=new g(...t.position).sub(o),c=this.camera.aspect,l=c<1?1+(1-c)*t.portrait.pullBack:c<1.35?1+(1.35-c)*.28*Math.min(1,t.portrait.pullBack):1,u=s.length()*l+n.dolly,d=new h().setFromVector3(s),f=r?0:Math.sin(this.time*.13)*.012;d.theta+=-this.orbitX.value*t.orbit[0]+f,d.phi+=this.orbitY.value*t.orbit[1],d.radius=u,this.camera.position.setFromSpherical(d).add(o),this.camera.position.y+=n.lift,this.camera.lookAt(o),this.camera.updateProjectionMatrix();let p=c>1.05?t.shiftX*Math.min(1,(c-1.05)/.5):0,m=c<1?t.portrait.lift*Math.min(1,(1-c)/.45):0;this.camera.projectionMatrix.elements[8]=-p,this.camera.projectionMatrix.elements[9]=-m,this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert(),this.camera.updateMatrixWorld();let _=this.shared.uRes.value.y,v=2*Math.tan(this.camera.fov*Math.PI/360)*u/Math.max(_,1);this.moss.fiberMaterial.uniforms.uPx.value=v}updateBrush(e){let t=this.intro,n=!1;if(this.pointerInside&&t.interact>0){this.raycaster.setFromCamera(this.pointerNdc,this.camera);let e=this.raycaster.intersectObject(this.moss.proxy,!1);if(e.length&&e[0].face)this.hit.copy(e[0].point),this.hitN.copy(e[0].face.normal),n=!0,this.contactTarget=1;else{let e=this.moss.nearestToRay(this.raycaster.ray,.16,this.hit,this.hitN);e<.16&&(n=!0,this.contactTarget=1-e/.16)}}if(n||(this.contactTarget=0),n&&!this.hasHit&&(this.lastHit.copy(this.hit),this.vel.set(0,0,0)),n){let t=this.hit.clone().sub(this.lastHit).divideScalar(Math.max(e,.001));t.length()>14&&t.setLength(0),this.vel.set(M(this.vel.x,t.x,8e-4,e),M(this.vel.y,t.y,8e-4,e),M(this.vel.z,t.z,8e-4,e)),this.contact={x:this.hit.x,y:this.hit.y,z:this.hit.z,vx:this.vel.x,vy:this.vel.y,vz:this.vel.z,strength:this.contact.strength}}this.pressBoost=M(this.pressBoost,0,.02,e);let r=M(this.contact.strength,this.contactTarget*t.interact*(1+this.pressBoost*.6),n?1e-9:5e-4,e);if(this.contact={...this.contact,strength:r},this.moss.field.step(e,r>.002?this.contact:null)&&(this.moss.fieldTexture.needsUpdate=!0),n&&this.motes&&t.interact>.5){let t=this.hit.distanceTo(this.lastHit);this.moteDistance+=t;let n=this.vel.length(),i=Math.min(1,n/3),a=.032,o=0;for(;this.moteDistance>a&&o<5;){if(this.moteDistance-=a,Math.random()<.3)continue;let e=this.scatter(this.lastHit.clone().lerp(this.hit,Math.random()),this.hitN);this.motes.spawn(e,this.hitN,this.vel,i,this.time),o++}if(this.moteDistance>a&&(this.moteDistance=0),this.moteIdle+=e,o===0&&this.moteIdle>.42&&r>.5&&(this.motes.spawn(this.scatter(this.hit,this.hitN),this.hitN,this.vel,.1,this.time),this.moteIdle=0),o>0&&(this.moteIdle=0),this.pressBoost>.98){for(let e=0;e<9;e++)this.motes.spawn(this.scatter(this.hit,this.hitN),this.hitN,new g,.8,this.time);this.pressBoost=.97}}this.hasHit=n,n&&this.lastHit.copy(this.hit)}scatter(e,t){let n=Math.abs(t.y)<.9?new g(0,1,0):new g(1,0,0),r=new g().crossVectors(t,n).normalize(),i=new g().crossVectors(t,r),a=Math.random()*Math.PI*2,o=this.moss.field.getTuning().radius*.75*Math.random()**.8;return e.clone().addScaledVector(r,Math.cos(a)*o).addScaledVector(i,Math.sin(a)*o)}fieldEnergy(){return this.moss.field.totalEnergy()}aliveMotes(){return this.motes?this.motes.alive(this.time):0}project(e,t,n){let r=new g(e,t,n).project(this.camera),i=this.opts.canvas.getBoundingClientRect();return[i.left+(r.x+1)/2*i.width,i.top+(1-r.y)/2*i.height]}};export{Ee as App};