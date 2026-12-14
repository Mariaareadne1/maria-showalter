import{a as e,i as t,n,r,t as i}from"./spring-CxnwE8sW.js";import{$ as a,A as o,B as s,Cn as c,F as l,H as u,I as d,J as f,Kt as p,O as m,P as h,Q as g,Qt as _,R as v,T as y,U as b,Ut as x,W as S,Z as C,_ as w,a as T,b as E,bn as D,dn as O,en as k,et as A,hn as ee,i as j,in as te,j as M,k as ne,l as re,lt as ie,nt as ae,rn as oe,rt as N,s as P,sn as se,tn as F,tt as I,vn as L,w as R,x as z,xn as B,yn as V}from"./three.core-ClKUrfCK.js";import{n as ce,t as le}from"./main-Cn1V8O91.js";import{DEFAULT_LINES as ue,DEFAULT_MOSS_RAMP as de,DEFAULT_VEIL as fe,a as pe,i as me,n as he,r as ge,t as H}from"./scenes-ByUKhw-N.js";import{i as _e,o as ve,s as ye}from"./sylvaBuild-oTJ-U2qe.js";var be=`
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,xe=`
#define MAXS 16
const float PI = 3.14159265;
const float HALF_PI = 1.57079633;

uniform sampler2D uScene;
uniform vec2 uRes;            // device px
uniform float uDpr;           // device px per design unit (CSS px)
uniform float uExposure;
uniform float uTime;
uniform sampler2D uAir;       // sunlight scattered in the air (half resolution, linear)
uniform float uAirOn;
uniform float uForm;          // 0..1 formation of the glass during the entrance
uniform vec2 uLight;          // key light in the glass plane (y up), leans with the pointer
uniform float uAttention;     // 0..1 hover engagement
uniform float uVeil;
uniform vec3 uVeilCol;        // the page's paper (display sRGB)
uniform vec3 uVeilGrid;       // graph paper on the veil too: cell (css px), heavier every n cells, on (0/1)
uniform vec3 uVeilMinor, uVeilMajor; // its rules (display sRGB)
uniform float uSat;           // saturation of the finished world (1 = as lit)
uniform float uFlash;         // 0..1 a flash of light through the glass on the music's kick          // 0..1 paper veil over the world under the page's text (rises with scroll)

uniform int uCount;
uniform vec4 uGeom[MAXS];     // cx, cy, hw, hh (design units, y down)
uniform vec4 uGeom2[MAXS];    // radius, slab depth (its edge face), bevel, thickness
uniform vec4 uMat[MAXS];      // refraction, frost, aberration, specular
uniform vec4 uTint[MAXS];
uniform vec4 uGlow[MAXS];
uniform vec4 uMat2[MAXS];     // shadow, exposure, milk, halo
varying vec2 vUv;

/* ---------------------------------------------------------------- the world */
vec3 tonemap(vec3 x) {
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
vec3 screenBlend(vec3 a, vec3 b) { return 1.0 - (1.0 - a) * (1.0 - b); }

float sdRR(vec2 p, vec2 h, float r) {
  vec2 q = abs(p) - (h - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 uSize() { return uRes / uDpr; }

// shape i at its formed size
vec4 geomOf(int i) {
  vec4 g = uGeom[i];
  return vec4(g.xy, g.zw * (0.965 + 0.035 * uForm));
}

/* the panel's own contact shadow on the world (Glass Studies shadowOf) */
float shadowOf(int i, vec2 d) {
  vec4 g = geomOf(i);
  float soft = max(6.0, min(g.z, g.w) * 0.35);
  float r = min(uGeom2[i].x, min(g.z, g.w));
  vec2 lp = vec2(d.x - g.x, -(d.y - g.y - soft * 0.45));
  float sd = sdRR(lp, g.zw * vec2(0.97, 0.95), r);
  float broad = 1.0 - smoothstep(-soft * 1.2, soft * 2.0, sd);
  vec2 lp2 = vec2(d.x - g.x, -(d.y - g.y - 1.5));
  float sd2 = sdRR(lp2, g.zw, r);
  float tight = exp(-max(sd2, 0.0) / 2.2) * step(0.0, sd2 + 2.0);
  return clamp((broad * 0.55 + tight * 0.35) * uMat2[i].x, 0.0, 1.0);
}

/* the backdrop at a design point (y down): the world and its light in the air, in display space */
vec3 samplePrev(vec2 d) {
  vec2 px = vec2(d.x, uSize().y - d.y) * uDpr;
  vec2 uv = clamp(px / uRes, vec2(0.0), vec2(1.0));
  vec3 c = texture2D(uScene, uv).rgb;
  if (uAirOn > 0.5) c += texture2D(uAir, uv).rgb;
  // below the hero the world recedes behind a veil of paper so the page's type reads;
  // the glass still refracts it, so it stays alive through every panel
  vec3 w = toSrgb(tonemap(c));
  w = mix(vec3(dot(w, vec3(0.2126, 0.7152, 0.0722))), w, uSat);
  vec3 veil = uVeilCol;
  if (uVeilGrid.z > 0.5) {
    // the same ruling as the page and the far wall, so the world recedes into graph paper, not blank paper
    vec2 m = mod(floor(d), uVeilGrid.x), M = mod(floor(d), uVeilGrid.x * uVeilGrid.y);
    if (m.x < 1.0 || m.y < 1.0) veil = uVeilMinor;
    if (M.x < 1.0 || M.y < 1.0) veil = uVeilMajor;
  }
  return mix(w, veil, uVeil);
}

vec3 sampleFrost(vec2 d, float radius) {
  if (radius < 0.15) return samplePrev(d);
  vec3 acc = samplePrev(d) * 0.2;
  float w = 0.2;
  for (int k = 0; k < 10; k++) {
    float fk = float(k);
    float a = fk * 2.39996;
    float rr = radius * sqrt((fk + 0.5) / 10.0);
    acc += samplePrev(d + vec2(cos(a), sin(a)) * rr);
    w += 1.0;
  }
  return acc / w;
}

/* ---------------------------------------------------------------- glass (Glass Studies) */
float perimU(vec2 p, vec2 h, float r) {
  float ax = h.x - r, ay = h.y - r;
  float total = 4.0 * (ax + ay) + 2.0 * PI * r;
  vec2 q = p;
  if (abs(q.x) <= ax && abs(q.y) <= ay) {
    if (ax - abs(q.x) < ay - abs(q.y)) q.x = sign(q.x + 1e-6) * (ax + 1e-4);
    else q.y = sign(q.y + 1e-6) * (ay + 1e-4);
  }
  float qc = 2.0 * ay + r * HALF_PI;
  float s;
  if (q.x > ax && abs(q.y) <= ay) s = q.y + ay;
  else if (abs(q.x) <= ax && q.y > ay) s = qc + (ax - q.x);
  else if (q.x < -ax && abs(q.y) <= ay) s = qc + 2.0 * ax + r * HALF_PI + (ay - q.y);
  else if (abs(q.x) <= ax && q.y < -ay) s = 4.0 * ay + 3.0 * r * HALF_PI + 2.0 * ax + (q.x + ax);
  else {
    vec2 c = vec2(q.x > 0.0 ? ax : -ax, q.y > 0.0 ? ay : -ay);
    float a = atan(q.y - c.y, q.x - c.x);
    if (a < 0.0) a += 2.0 * PI;
    float quad = q.x > 0.0 ? (q.y > 0.0 ? 0.0 : 3.0) : (q.y > 0.0 ? 1.0 : 2.0);
    float lo = quad * HALF_PI;
    a = clamp(a, lo, lo + HALF_PI);
    float st = quad < 0.5 ? 2.0 * ay
             : quad < 1.5 ? 2.0 * ay + r * HALF_PI + 2.0 * ax
             : quad < 2.5 ? 4.0 * ay + r * PI + 2.0 * ax
             : 4.0 * ay + 3.0 * r * HALF_PI + 4.0 * ax;
    s = st + r * (a - lo);
  }
  return fract(s / max(total, 1e-4));
}

vec2 outwardRR(vec2 p, vec2 h, float r) {
  vec2 q = abs(p) - (h - r);
  vec2 n;
  if (q.x > 0.0 && q.y > 0.0) n = normalize(q);
  else n = q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  return n * sign(p + 1e-6);
}

vec3 shade(int i, vec2 d, vec3 base) {
  vec4 g = geomOf(i);
  vec2 h = g.zw;
  float r = min(uGeom2[i].x, min(h.x, h.y));
  vec2 lp = vec2(d.x - g.x, -(d.y - g.y));   // local, y up
  float sd = sdRR(lp, h, r);
  vec4 Mm = uMat[i], tint = uTint[i], gl = uGlow[i], Mm2 = uMat2[i];
  float haloAmt = Mm2.w * gl.a * uForm;
  if (sd > (haloAmt > 0.001 ? 70.0 : 16.0)) return base;
  vec2 outward = outwardRR(lp, h, r);

  float px = 1.0 / uDpr;
  float inside = 1.0 - smoothstep(-0.7 * px, 0.7 * px, sd);
  if (inside <= 0.0) {
    // luminous halo of lit glass: soft colour spill outside it (Glass Studies)
    float k = haloAmt * (exp(-sd / 7.0) * 0.55 + exp(-sd / 26.0) * 0.45);
    vec3 col = mix(base, base * gl.rgb * 1.04 + gl.rgb * 0.12, clamp(k, 0.0, 1.0));
    // The slab's edge face. Seen from a little above, a slab of glass shows its own
    // thickness as a narrow band under its lower outline, fading out up the sides. The
    // band carries light along the glass, so it reads clear and faintly celadon, with a
    // bright lower lip and a fine seam where it meets the top face.
    float dep = uGeom2[i].y * uForm;
    if (dep > 0.05) {
      float sw = sdRR(lp + vec2(0.0, dep * 0.5), h + vec2(0.0, dep * 0.5), r);
      float wall = 1.0 - smoothstep(-0.7 * px, 0.7 * px, sw);
      if (wall > 0.0) {
        float v = clamp(sd / dep, 0.0, 1.0);                   // 0 at the top face, 1 at the lower lip
        vec3 thru = samplePrev(d + vec2(outward.x * dep, -dep * 2.0));
        vec3 edge = mix(thru, thru * vec3(0.80, 0.90, 0.84), 0.55) * (1.0 + 0.10 * (1.0 - v));
        vec2 Lw = normalize(uLight);
        float litW = max(dot(outward, Lw), 0.0);
        edge = screenBlend(edge, vec3(1.0, 0.99, 0.95) * (0.10 + 0.25 * litW));
        edge += vec3(exp(-pow((sw + 0.5 * px) / (0.9 * px), 2.0)) * 0.30);   // lower lip
        edge *= 1.0 - exp(-pow(sd / (0.9 * px), 2.0)) * 0.10;                // seam under the face
        col = mix(col, edge, wall * smoothstep(0.0, 0.6, uForm));
      }
    }
    return col;
  }

  float bevel = max(uGeom2[i].z, 1.0);
  float thick = uGeom2[i].w * uForm;
  float depth = max(-sd, 0.0);
  float t = clamp(depth / bevel, 0.0, 1.0);
  float om = 1.0 - t;
  float om4 = om * om * om * om;
  float hgt = pow(max(1.0 - om4, 0.0), 0.25);                    // convex squircle profile
  float slope = min(om * om * om * pow(max(1.0 - om4, 1e-4), -0.75), 6.0);
  float s = slope * thick / bevel;

  vec3 n3 = normalize(vec3(outward * s, 1.0));
  vec3 rr = refract(vec3(0.0, 0.0, -1.0), n3, 1.0 / 1.52);
  float travel = thick * (0.35 + 0.65 * hgt);
  vec2 disp = rr.xy / max(-rr.z, 0.25) * travel * Mm.x;
  disp.y = -disp.y; // back to design space (y down)

  // light studio: clearer in the centre, optically active near the perimeter
  float ab = Mm.z;
  float frost = Mm.y * (0.18 + 0.82 * om) * 7.0 * uForm;
  vec3 refr;
  refr.r = sampleFrost(d + disp * (1.0 - 0.35 * ab), frost).r;
  refr.g = sampleFrost(d + disp, frost).g;
  refr.b = sampleFrost(d + disp * (1.0 + 0.55 * ab), frost).b;

  // reflected surroundings in the thick rim
  vec2 od = vec2(outward.x, -outward.y);
  vec3 refl = samplePrev(d + od * (bevel * (0.4 + 1.6 * om)));
  float fres = pow(1.0 - n3.z, 1.6);
  refr = mix(refr, screenBlend(refr, refl * 0.55), clamp(fres * 1.2, 0.0, 0.75));

  // body: absorbs and scatters toward its colour, a calm centre framed by a bright thin rim
  float absorb = tint.a * (0.42 + 0.30 * om);
  refr = mix(refr, refr * (tint.rgb * 1.1), absorb * 0.8);
  refr = mix(refr, tint.rgb, absorb * 0.6);
  refr *= Mm2.y;
  refr = screenBlend(refr, gl.rgb * gl.a * (0.30 + 0.70 * hgt));

  // lighting
  vec3 L = normalize(vec3(uLight * vec2(0.8, 0.75), 0.62));
  vec2 Ld = normalize(L.xy);
  float facing = dot(outward, Ld);
  float att = 1.0 + 0.35 * uAttention;
  float specK = Mm.w * att;
  vec3 refv = reflect(vec3(0.0, 0.0, -1.0), n3);
  float spec = pow(max(dot(refv, L), 0.0), 60.0) * specK;
  float rimLit = fres * (0.50 * max(facing, 0.0) + 0.20 * max(-facing, 0.0));
  float rimShade = fres * (0.08 + 0.12 * max(-facing, 0.0)) * 0.4;

  // milky rim: the thick wall scatters light, brighter toward the key light
  float milk = Mm2.z;
  float band = 1.0 - smoothstep(0.0, 0.46, t);
  float lit = 0.28 + 0.72 * pow(facing * 0.5 + 0.5, 1.4);
  refr = screenBlend(refr, vec3(1.0, 0.995, 1.0) * milk * band * band * lit * 0.6);
  float ring = exp(-pow((t - 0.64) / 0.12, 2.0));
  refr *= 1.0 - ring * 0.015 * milk;

  // narrow light streak along the upper edge, attached to the geometry
  float topness = smoothstep(0.05, 0.85, outward.y * 0.85 + facing * 0.35);
  float streak = exp(-pow((t - 0.17) / 0.05, 2.0)) * topness * 1.25;
  vec2 cornerDir = Ld;
  float glint = exp(-pow((t - 0.12) / 0.05, 2.0)) * pow(max(dot(outward, cornerDir), 0.0), 28.0) * 0.55;
  float sweep = exp(-pow((dot(lp / h, vec2(0.62, 0.78)) - 0.42 - uLight.x * 0.2) / 0.09, 2.0)) * hgt * 0.014;
  float lowGlint = exp(-pow((t - 0.22) / 0.12, 2.0)) * smoothstep(0.2, 0.9, -outward.y) * 0.35;
  float sheen = 0.05 * smoothstep(-0.1, 1.0, lp.y / h.y) * hgt * Mm.w;
  // light focused through the slab pools on the rim opposite the light
  vec3 caustic = (gl.rgb * gl.a * 2.2 + 0.08) * fres * max(-facing, 0.0) * 0.5;
  // restrained spectral fringe on the rim wall (cyan / lilac / peach)
  float uu = perimU(lp, h, r);
  vec3 film = 0.5 + 0.5 * cos(6.2831 * (uu * 2.0 + facing * 0.3 + vec3(0.55, 0.78, 0.0)));
  float fringe = exp(-pow((t - 0.08) / 0.07, 2.0)) * (0.5 + 0.5 * abs(outward.x)) * Mm.z;
  vec3 rimCol = mix(vec3(1.0), film, 0.35);
  refr = refr * (1.0 - rimShade) + vec3(spec * 0.9 + sheen) + vec3(streak * 0.62 + lowGlint + glint + sweep) * specK
       + rimCol * rimLit * 0.5 + caustic + (film - 0.45) * fringe * 0.28;
  // the music's kick: light runs round the wall and through the rim
  refr += vec3(1.0, 0.97, 0.88) * uFlash * (streak * 0.9 + band * band * lit * 0.45 + fres * 0.3);
  // crisp manufactured hairline
  float line = exp(-pow(sd * uDpr / 1.1, 2.0));
  refr += vec3(line * (0.22 + 0.36 * max(facing, 0.0)));

  return mix(base, refr, inside * smoothstep(0.0, 0.6, uForm));
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 d = vec2(fc.x, uRes.y - fc.y) / uDpr;  // design units, y down
  vec3 col = samplePrev(d);
  // the glass's soft contact shadows on the world (once per pixel; the refraction does not carry them)
  float sh = 0.0;
  for (int i = 0; i < MAXS; i++) {
    if (i >= uCount) break;
    sh = max(sh, shadowOf(i, d));
  }
  col *= 1.0 - sh * uForm * vec3(0.26, 0.26, 0.19);
  for (int i = 0; i < MAXS; i++) {
    if (i >= uCount) break;
    col = shade(i, d, col);
  }
  // paper grain + dither
  float g = hash(fc + fract(uTime * 7.0) * 113.0) - 0.5;
  col += g * (1.6 / 255.0) + (hash(fc * 0.5) - 0.5) * (2.2 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}
`;function Se(e){return e.trim().endsWith(`%`)?1e5:parseFloat(e)||0}var U=()=>Array.from({length:16},()=>new B),Ce=80,we=class{items;uniforms={uCount:{value:0},uGeom:{value:U()},uGeom2:{value:U()},uMat:{value:U()},uTint:{value:U()},uGlow:{value:U()},uMat2:{value:U()}};tracked=[];rects=[];constructor(e){this.items=e}measure(e){this.tracked=[];for(let e of this.items()){let t=getComputedStyle(e.el);t.display!==`none`&&t.visibility!==`hidden`&&this.tracked.push({...e,radius:Se(t.borderTopLeftRadius)})}this.update(e)}update(e){let t=e.getBoundingClientRect(),n=this.uniforms,r=window.innerHeight,i=window.innerWidth,a=[];this.tracked.forEach((e,t)=>{let n=e.el.getBoundingClientRect();if(n.width<1||n.height<1||n.bottom<-80||n.top>r+Ce||n.right<-80||n.left>i+Ce)return;let o=Math.max(0,Math.min(n.right,i)-Math.max(n.left,0))*Math.max(0,Math.min(n.bottom,r)-Math.max(n.top,0));a.push({t:e,r:n,i:t,area:o})});let o=a.length>16?[...a].sort((e,t)=>t.area-e.area).slice(0,16).sort((e,t)=>e.i-t.i):a;this.rects=[];let s=0;for(let{t:{material:e,radius:r},r:i}of o){let a=i.width/2,o=i.height/2,c=Math.min(r,a,o);n.uGeom.value[s].set(i.left-t.left+a,i.top-t.top+o,a,o),n.uGeom2.value[s].set(c,e.depth,Math.min(e.bevel,Math.min(a,o)),e.thickness),n.uMat.value[s].set(e.refraction,e.frost,e.aberration,e.specular),n.uTint.value[s].set(...e.tint),n.uGlow.value[s].set(...e.glow),n.uMat2.value[s].set(e.shadow,e.exposure,e.milk,e.halo),this.rects.push(i),s++}n.uCount.value=s}over(e,t){return this.rects.some(n=>e>=n.left&&e<=n.right&&t>=n.top&&t<=n.bottom)}},W=10,Te=900,Ee=.28,De=1.6,Oe=.55,ke=`
attribute float aSlot;
attribute vec4 aRnd;   // perimeter position, length, lean, tone
uniform vec2 uRes;               // CSS px
uniform vec4 uRect[${W}];    // cx, cy, hw, hh (CSS px, y down)
uniform vec2 uRad[${W}];     // corner radius, grow 0..1
uniform vec2 uSun;               // light direction in the screen plane (y up)
uniform float uTime;
varying float vT; varying float vTone; varying float vLit; varying float vX;

// a point on the lower half of a rounded box and its outward normal (y down):
// s in [0, 1] runs up the left side's lower part, round the lower-left corner,
// along the bottom, round the lower-right corner and up the right side's lower part
void outline(vec4 R, float r, float s, out vec2 p, out vec2 n) {
  float hw = R.z, hh = R.w;
  r = min(r, min(hw, hh));
  float side = max(hh - r, 0.0) * 0.45, arc = 1.5708 * r, bottom = 2.0 * (hw - r);
  float total = 2.0 * (side + arc) + bottom;
  float d = s * total;
  if (d < side) { p = vec2(-hw, hh - r - side + d); n = vec2(-1.0, 0.0); }
  else if ((d -= side) < arc) { float a = d / max(r, 1e-3); p = vec2(-hw + r - r * cos(a), hh - r + r * sin(a)); n = vec2(-cos(a), sin(a)); }
  else if ((d -= arc) < bottom) { p = vec2(-hw + r + d, hh); n = vec2(0.0, 1.0); }
  else if ((d -= bottom) < arc) { float a = d / max(r, 1e-3); p = vec2(hw - r + r * sin(a), hh - r + r * cos(a)); n = vec2(sin(a), cos(a)); }
  else { d -= arc; p = vec2(hw, hh - r - d); n = vec2(1.0, 0.0); }
  p += R.xy;
}

void main() {
  int k = int(aSlot + 0.5);
  vec4 R = vec4(0.0); vec2 G = vec2(0.0);
  for (int i = 0; i < ${W}; i++) if (i == k) { R = uRect[i]; G = uRad[i]; }
  float grow = G.y;
  // a shoot appears once the moss on its panel has grown past its own threshold,
  // so moss spreads from the corners inward rather than fading in everywhere at once
  float s = aRnd.x;
  float corner = 1.0 - min(abs(s - 0.18), abs(s - 0.82)) / 0.32;
  float need = mix(0.85, 0.0, clamp(corner, 0.0, 1.0)) * 0.9 + aRnd.w * 0.1;
  float g = clamp((grow - need) / 0.25, 0.0, 1.0);
  if (g <= 0.0 || R.z <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }

  vec2 p, n;
  outline(R, G.x, s, p, n);
  // rooted a little inside the glass's edge, so it seems to grow from behind the rim
  p -= n * 3.0;
  float t = uv.y; vT = t;
  float len = aRnd.y * g * (0.7 + 0.6 * clamp(corner, 0.0, 1.0));
  // a fuzzy carpet, not a fringe: shoots lean every which way along the edge,
  // only a little outward, and lift a touch toward the light
  vec2 tng = vec2(-n.y, n.x);
  vec2 dir = normalize(n * 0.75 + tng * aRnd.z + vec2(0.0, -0.25));
  vec2 perp = vec2(-dir.y, dir.x);
  float sway = sin(uTime * 1.3 + s * 40.0) * 0.6 * t * t;
  float w = mix(3.0, 1.8, aRnd.w) * (1.0 - t * 0.7);
  vec2 q = p + dir * (t * len) + perp * (position.x * w + sway) + vec2(0.0, t * t * len * 0.25 * n.y);
  vec2 sunScr = normalize(vec2(uSun.x, -uSun.y));
  vLit = 0.5 + 0.5 * dot(dir, sunScr);
  vTone = aRnd.w;
  vX = position.x;
  gl_Position = vec4(q.x / uRes.x * 2.0 - 1.0, 1.0 - q.y / uRes.y * 2.0, 0.0, 1.0);
}
`,Ae=`
varying float vT; varying float vTone; varying float vLit; varying float vX;
void main() {
  // display-space moss: deep at the root, yellow-green in the light at the tip
  vec3 deep = vec3(0.27, 0.34, 0.11), mid = vec3(0.43, 0.52, 0.17), tip = vec3(0.66, 0.73, 0.29);
  vec3 col = mix(deep, mid, smoothstep(0.0, 0.55, vT));
  col = mix(col, tip, smoothstep(0.45, 1.0, vT) * (0.5 + 0.5 * vTone));
  col *= 0.82 + 0.3 * vLit;
  float a = (1.0 - smoothstep(0.55, 1.0, abs(vX) * 2.0)) * (0.95 - 0.2 * vT);
  gl_FragColor = vec4(col, a);
}
`,je=class{items;scene=new k;mat;grows=new Map;constructor(e){this.items=e;let t=new M,n=[],r=[],i=[];for(let e=0;e<=3;e++){let t=e/3,i=.5*(1-t*t);n.push(-i,t,0,i,t,0),r.push(0,t,1,t)}for(let e=0;e<3;e++){let t=e*2;i.push(t,t+1,t+2,t+1,t+3,t+2)}t.setAttribute(`position`,new R(n,3)),t.setAttribute(`uv`,new R(r,2)),t.setIndex(i);let a=W*Te,s=new Float32Array(a),c=new Float32Array(a*4),l=3107613,u=()=>(l=l*1664525+1013904223>>>0)/4294967296;for(let e=0;e<a;e++){s[e]=Math.floor(e/Te);let t=Math.floor(u()*40)/40;c.set([Math.min(1,Math.max(0,t+(u()-.5)*.07)),2.5+u()*4.5+(u()<.04?6:0),(u()-.5)*2.4,u()],e*4)}t.setAttribute(`aSlot`,new o(s,1)),t.setAttribute(`aRnd`,new o(c,4)),t.instanceCount=a,this.mat=new F({vertexShader:ke,fragmentShader:Ae,transparent:!0,depthTest:!1,depthWrite:!1,uniforms:{uRes:{value:new V(1,1)},uRect:{value:Array.from({length:W},()=>new B)},uRad:{value:Array.from({length:W},()=>new V)},uSun:{value:new V(.45,.89)},uTime:{value:0}}});let d=new b(t,this.mat);d.frustumCulled=!1,this.scene.add(d)}update(e,t,n,r,i){let a=n.getBoundingClientRect(),o=this.mat.uniforms;o.uRes.value.set(a.width,a.height),o.uTime.value=t,o.uSun.value.set(i[0],i[1]);let s=innerHeight,c=0,l=!1;for(let t of this.items()){let n=t.getBoundingClientRect(),i=this.grows.get(t)??{grow:0,visited:!1},u=!!r&&r.x>=n.left&&r.x<=n.right&&r.y>=n.top&&r.y<=n.bottom;u&&(i.visited=!0);let d=u?1:i.visited?Ee:0,f=d>i.grow?De:Oe,p=i.grow+Math.sign(d-i.grow)*Math.min(Math.abs(d-i.grow),f*e);if(Math.abs(p-i.grow)>1e-5&&(l=!0),i.grow=p,this.grows.set(t,i),c>=W||i.grow<.001||n.bottom<-60||n.top>s+60)continue;let m=Se(getComputedStyle(t).borderTopLeftRadius);o.uRect.value[c].set(n.left-a.left+n.width/2,n.top-a.top+n.height/2,n.width/2,n.height/2),o.uRad.value[c].set(m,i.grow),c++}for(let e=c;e<W;e++)o.uRect.value[e].set(0,0,0,0),o.uRad.value[e].set(0,0);return l||c>0}dispose(){this.scene.children[0].geometry.dispose(),this.mat.dispose()}},Me=.945**60,Ne=class{camera;pivot=new m;inner=new m;scene;smooth={x:0,y:0};fit=1;scroll=0;target=new D;base=new D;constructor(e){this.scene=e;let t=e.camera;this.camera=new g(t.fov,1,.05,80),this.target.set(...t.target),this.base.set(...t.position),this.pivot.position.copy(this.target),this.inner.position.copy(this.target).multiplyScalar(-1),this.pivot.add(this.inner)}update(e,t,r,i,a,o){let s=this.scene.camera,c=o?0:r.x,l=o?0:r.y;this.smooth.x=n(this.smooth.x,c,Me,e),this.smooth.y=n(this.smooth.y,l,Me,e);let u=this.smooth.x,d=this.smooth.y,f=this.fit=a<1?1+(1-a)*s.portrait.pullBack:a<1.4?1+(1.4-a)*.25:1,p=this.base.clone().sub(this.target).multiplyScalar(f);p.setLength(p.length()+i);let m=this.camera;m.aspect=a,m.position.copy(this.target).add(p),m.position.y-=this.scroll;let h=-u*.137*(s.orbit[0]/.05),g=d*.084*(s.orbit[1]/.03);m.position.x+=h,m.position.y+=g,m.lookAt(this.target.x+h*.42,this.target.y+g*.42-this.scroll,this.target.z),m.position.y+=o?0:Math.sin(t*.22)*.006,m.updateProjectionMatrix();let _=a>1.05?s.shiftX*Math.min(1,(a-1.05)/.5):0,v=a<1?s.portrait.lift*Math.min(1,(1-a)/.45):0;m.projectionMatrix.elements[8]=-_,m.projectionMatrix.elements[9]=-v,m.projectionMatrixInverse.copy(m.projectionMatrix).invert(),m.updateMatrixWorld()}pixelWorld(e){let t=this.camera.position.distanceTo(this.target);return 2*Math.tan(this.camera.fov*Math.PI/360)*t/Math.max(1,e)}},Pe=5.4,Fe=[1.6,2.9,1.7],Ie=e=>e<0?0:e>1?1:e,Le=(e,t,n)=>{let r=Ie((n-e)/(t-e));return r*r*(3-2*r)},G=(e,t,n)=>Ie((e-t)/(n-t)),Re=e=>1-(1-e)**3,ze=e=>(1-Math.cos(Math.PI*e))/2;function Be(e,t,n=!1){if(n)return{scanOn:!1,scanR:0,wire:0,ambient:0,insect:!1,glass:ze(G(e,0,.6)),dolly:0,done:e>=.6};let r=t+Fe[1]+Fe[2]+.6,i=Ie(e/Pe),a=(1-(1-i)**1.35)*r,o=Math.min(1,i/.06)*(1-Le(.7,1,i));return{scanOn:i<1,scanR:a,wire:o,ambient:ze(G(e,3.2,6)),insect:e>=4.4,glass:Re(G(e,4,5.2)),dolly:.22*(1-Re(G(e,0,6.2))),done:e>=Math.max(Pe,6.2)}}var Ve=`void main() { gl_FragColor = vec4(1.0); }`;function K(e,t=Ve){return new F({vertexShader:e.vertexShader,fragmentShader:t,uniforms:e.uniforms,defines:{...e.defines??{},SHADOW_PASS:1},side:2})}var q=`
uniform sampler2DShadow uShadowMap;
uniform mat4 uShadowMatrix;
uniform float uShadowOn, uShadowSoft, uShadowBias;
uniform vec2 uShadowTexel;
vec3 shadowCoord(vec3 w) { return (uShadowMatrix * vec4(w, 1.0)).xyz; }
bool shadowInside(vec3 c) { return c.x > 0.001 && c.x < 0.999 && c.y > 0.001 && c.y < 0.999 && c.z < 0.999; }
// one hardware-filtered tap (2×2 PCF)
float sunVis(vec3 w) {
  if (uShadowOn < 0.5) return 1.0;
  vec3 c = shadowCoord(w);
  if (!shadowInside(c)) return 1.0;
  return texture(uShadowMap, vec3(c.xy, c.z - uShadowBias));
}
// a soft penumbra: six hardware-filtered taps on a per-pixel rotated Poisson disc
const vec2 PD[6] = vec2[6](
  vec2(-0.326, -0.406), vec2(-0.840, -0.074), vec2(-0.203, 0.621),
  vec2(0.962, -0.195), vec2(0.519, 0.767), vec2(0.185, -0.893));
float sunVisSoft(vec3 w, float rot) {
  if (uShadowOn < 0.5) return 1.0;
  vec3 c = shadowCoord(w);
  if (!shadowInside(c)) return 1.0;
  float s = sin(rot), co = cos(rot);
  mat2 R = mat2(co, s, -s, co);
  float acc = 0.0;
  for (int i = 0; i < 6; i++) {
    vec2 o = R * PD[i] * uShadowSoft * uShadowTexel;
    acc += texture(uShadowMap, vec3(c.xy + o, c.z - uShadowBias));
  }
  return acc / 6.0;
}
// interleaved gradient noise, for rotating the disc per pixel
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`,He=class{camera=new C(-1,1,1,-1,.1,100);target;matrix=new u;size;box;offsetY=0;hidden=[];swapped=[];constructor(e,t){this.size=e,this.box=t;let n=new E(e,e,L);n.compareFunction=515,n.minFilter=n.magFilter=l,this.target=new c(e,e,{depthBuffer:!0,depthTexture:n,type:O}),this.target.texture.generateMipmaps=!1}get texture(){return this.target.depthTexture}fit(e){let t=new D(...this.box.center),n=this.box.half;t.y+=this.offsetY;let r=this.camera,i=Math.abs(e.y)>.98?new D(0,0,1):new D(0,1,0);r.up.copy(i),r.position.copy(t).addScaledVector(e,60),r.lookAt(t),r.updateMatrixWorld(!0);let a=r.matrixWorldInverse,o=new D(1/0,1/0,1/0),s=new D(-1/0,-1/0,-1/0);for(let e of[-1,1])for(let r of[-1,1])for(let i of[-1,1]){let c=new D(t.x+e*n[0],t.y+r*n[1],t.z+i*n[2]).applyMatrix4(a);o.min(c),s.max(c)}r.left=o.x,r.right=s.x,r.bottom=o.y,r.top=s.y,r.near=Math.max(.01,-s.z-2),r.far=-o.z+2,r.updateProjectionMatrix();let c=new u().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);this.matrix.copy(c).multiply(r.projectionMatrix).multiply(r.matrixWorldInverse)}follow(e,t){let n=Math.max(1e-4,this.texelWorld()*4),r=Math.round(e/n)*n;return r!==this.offsetY&&(this.offsetY=r,this.fit(t),!0)}get offset(){return this.offsetY}texelWorld(){return(this.camera.right-this.camera.left)/this.size}depthRange(){return this.camera.far-this.camera.near}clear(e){let t=e.getRenderTarget();e.setRenderTarget(this.target),e.clear(!0,!0,!1),e.setRenderTarget(t)}render(e,t,n){this.hidden.length=0,this.swapped.length=0,t.traverse(e=>{let t=e;if(!(t.isMesh||e.isPoints||e.isLineSegments))return;let r=n?.has(`skip-${e.userData.caster}`)?void 0:e.userData.depthMat;r&&(e.visible||e.userData.shadowOnly)?(this.swapped.push([t,t.material,e.visible]),t.material=r,e.visible=!0):e.visible&&=(this.hidden.push(e),!1)});let r=e.getRenderTarget();e.setRenderTarget(this.target),e.clear(!0,!0,!1),e.render(t,this.camera),e.setRenderTarget(r);for(let[e,t,n]of this.swapped)e.material=t,e.visible=n;for(let e of this.hidden)e.visible=!0}dispose(){this.target.depthTexture?.dispose(),this.target.dispose()}};function Ue(e,t){return{uShadowMap:{value:e?e.texture:t?.texture??null},uShadowMatrix:{value:e?e.matrix:new u},uShadowOn:{value:+!!e},uShadowBias:{value:.0012},uShadowTexel:{value:new V(1/(e?.size??1),1/(e?.size??1))}}}var We=`
vec2 hash22(vec2 p){
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}
// gradient noise: value noise puts its extrema on the lattice, which on a tube shows as rows of blobs
float gnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(dot(hash22(i + vec2(0,0)), f - vec2(0,0)), dot(hash22(i + vec2(1,0)), f - vec2(1,0)), u.x),
             mix(dot(hash22(i + vec2(0,1)), f - vec2(0,1)), dot(hash22(i + vec2(1,1)), f - vec2(1,1)), u.x), u.y);
}
const mat2 ROT = mat2(0.80, 0.60, -0.60, 0.80);
float gfbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * gnoise(p); p = ROT * p * 2.03; a *= 0.5; } return s; }
float ridged(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * (1.0 - abs(gnoise(p) * 2.0)); p = ROT * p * 2.11; a *= 0.5; } return s; }
`,J=`
uniform float uTime;
uniform float uWind;
// one breeze for the whole world: a slow carrier, a faster gust riding it
vec3 windOffset(vec3 p){
  float ph = p.x * 0.42 + p.y * 0.30 + p.z * 0.70;
  float a = 0.030 * uWind;
  return vec3((sin(uTime * 0.58 + ph) + 0.45 * sin(uTime * 1.37 + ph * 2.3)) * a,
              sin(uTime * 0.79 + ph * 1.7) * a * 0.42,
              sin(uTime * 0.51 + ph * 0.9) * a * 0.55);
}
// gust strength travelling across the world along the breeze (0..1)
float gustAt(vec3 p){
  float g = sin(uTime * 0.23 - p.x * 0.31 + p.z * 0.12) * 0.5 + 0.5;
  return uWind * (0.35 + 0.65 * g * g);
}
`,Y=`
uniform vec3 uScanO;
uniform float uScanR, uScanOn;
uniform vec3 uLag; // how far behind the wire front: substrate, moss, growth band
float scanWob(vec3 w){ return sin(w.y * 2.1 + w.x * 1.33) * 0.19 + sin(w.z * 4.0 + w.y * 2.5) * 0.09; }
bool unscanned(vec3 w, float lag){
  if (uScanOn < 0.5) return false;
  return distance(w, uScanO) > uScanR - lag + scanWob(w);
}
// 0 → 1 as the growth band passes this point
float grown(vec3 w, float lag, float band){
  if (uScanOn < 0.5) return 1.0;
  return clamp((uScanR - lag + scanWob(w) - distance(w, uScanO)) / band, 0.0, 1.0);
}
`,Ge=`
uniform vec2 uRes;
uniform vec3 uSkyTop, uSkyBottom, uGlowCol;
uniform vec3 uGlow; // glow centre (aspect-corrected screen, origin at centre) and its spread
uniform float uDapple;
uniform float uVig; // strength of the darkening toward the frame's corners (1 = as drawn)
// graph paper ruled on the far wall, in screen space so it meets the page's own ruling (cell in device px; 0 = none)
uniform float uGridCell, uGridEvery, uGridPx;
// how far the ruling has been drawn on load, 0 to 1: lines grow out from the top-left, the heavier ones first
uniform float uGridDraw;
uniform vec3 uGridMinor, uGridMajor; // the backdrop under a minor / major rule (linear, solved from the page's colours)
// a rule is the first uGridPx device pixels of each cell, as CSS paints a 1px gradient stop
float gridRule(vec2 px, float cell) {
  vec2 m = mod(floor(px), cell);
  return (m.x < uGridPx || m.y < uGridPx) ? 1.0 : 0.0;
}
// the same rule, drawn only as far as 'reach': a column's line grows down, a row's grows right, each
// starting a little later the further it is from the top-left corner
float gridRuleDrawn(vec2 px, float cell, float reach) {
  vec2 m = mod(floor(px), cell);
  float v = (m.x < uGridPx && px.y < reach - 0.5 * px.x) ? 1.0 : 0.0;
  float h = (m.y < uGridPx && px.x < reach - 0.5 * px.y) ? 1.0 : 0.0;
  return max(v, h);
}
float bhash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float bnoise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(bhash(i), bhash(i + vec2(1, 0)), u.x), mix(bhash(i + vec2(0, 1)), bhash(i + vec2(1, 1)), u.x), u.y); }
float bfbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * bnoise(p); p = p * 2.07 + 13.1; a *= 0.5; } return v; }
// the far air: warm ivory, a luminous pool where the sun sits behind the scene (linear)
vec3 paper(vec2 frag, float t) {
  vec2 uv = frag / uRes;
  vec2 p = vec2((uv.x - 0.5) * uRes.x / uRes.y, uv.y - 0.5);
  vec3 col = mix(uSkyBottom, uSkyTop, smoothstep(-0.55, 0.6, p.y));
  float pool = exp(-dot(p - uGlow.xy, p - uGlow.xy) * uGlow.z);
  col += uGlowCol * pool;
  float vig = smoothstep(0.55, 1.35, length(p * vec2(0.85, 1.1)));
  col *= 1.0 - 0.1 * vig * uVig;
  col.b *= 1.0 - 0.04 * vig * uVig;
  vec2 q = p * 2.1 + vec2(1.7, 0.4);
  float tt = t * 0.045;
  vec2 w = vec2(bfbm(q * 0.9 + vec2(tt, -tt * 0.6)), bfbm(q * 0.9 + vec2(5.2 - tt * 0.7, 1.3 + tt))) - 0.5;
  float d = smoothstep(0.38, 0.66, bfbm(q * 1.55 + w * 1.6 + vec2(tt * 0.8, 0.0)));
  col *= 1.0 - uDapple * 0.032 + uDapple * 0.045 * d;
  if (uGridCell > 0.0) {
    // measured from the top-left, as the page's CSS ruling is
    vec2 g = vec2(frag.x, uRes.y - frag.y);
    float span = uRes.x + uRes.y;
    float major = uGridDraw * span;
    float minor = (uGridDraw * 1.35 - 0.35) * span;
    col = mix(col, uGridMinor, gridRuleDrawn(g, uGridCell, minor));
    col = mix(col, uGridMajor, gridRuleDrawn(g, uGridCell * uGridEvery, major));
  }
  return col;
}
`,Ke=`void main() { gl_Position = vec4(position.xy, 0.9999, 1.0); }`,qe=`
uniform float uTime;
uniform int uView;
${Ge}
void main() {
  vec3 c = paper(gl_FragCoord.xy, uTime);
  if (uView >= 1 && uView <= 3) c = vec3(0.78);
  gl_FragColor = vec4(c, 1.0);
}
`,Je=`
${J}
${Y}
attribute vec4 aShade;   // cover, ao, baked sun, junction
attribute vec2 aUv;
attribute float aSwell;
attribute vec3 aRawN;
attribute vec3 aTan;
varying vec3 vN; varying vec3 vW; varying vec4 vShade; varying vec2 vUv; varying float vGrow; varying vec3 vT;
void main(){
  vec3 base = position - aRawN * aSwell;
  float g = grown(base, uLag.y, uLag.z);
  vGrow = g;
  // the cushion swells in with the moss; before it arrives the substrate is bare
  vec3 p = base + aRawN * aSwell * g;
  p += windOffset(p) * (0.35 + 0.65 * aShade.x) * 0.5;
  vN = normalize(mix(aRawN, normal, g));
  vShade = aShade; vUv = aUv; vT = aTan;
  vW = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`,Ye=`
${We}
${H}
${q}
${Y}

uniform vec3 uWoodLight, uWoodDark, uWoodCrack;
float khash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
// the knot of this cell, if it has one: returns (distance in knot radii, signed across-offset)
vec2 knotField(vec2 uv) {
  vec2 cs = vec2(0.9, 2.6); // cell size: around × along (world units)
  vec2 id = floor(uv / cs);
  if (khash(id) > 0.26) return vec2(9.0, 0.0); // most cells have no knot
  vec2 k = (id + vec2(0.3 + 0.4 * khash(id + 3.1), 0.3 + 0.4 * khash(id + 7.7))) * cs;
  float r = 0.05 + 0.07 * khash(id + 1.9);
  vec2 d = (uv - k) / vec2(r, r * 2.4);
  return vec2(length(d), d.x);
}
float woodHeight(vec2 uv, float junction, out float crack, out float knotRing) {
  vec2 kf = knotField(uv);
  float infl = exp(-kf.x * kf.x * 0.18);
  // grain flows around the knot: the across coordinate is pushed aside near it, and swirls at junctions
  float around = uv.x + sign(kf.y) * infl * 0.09 + gnoise(vec2(uv.x * 1.1, uv.y * 0.22)) * (0.04 + 0.2 * junction);
  float along = uv.y * 0.55;
  float g = gnoise(vec2(around * 26.0, along * 1.1)) * 0.26 + gnoise(vec2(around * 61.0, along * 2.2)) * 0.1;
  // weathered fissures: long, sparse, sharp
  float f = 1.0 - abs(gnoise(vec2(around * 7.5 + 3.0, along * 0.42)) * 2.0);
  crack = smoothstep(0.965, 0.998, f);
  knotRing = smoothstep(1.0, 0.35, kf.x) * (0.5 + 0.5 * sin(kf.x * 18.0)) * 0.5;
  return g * (1.0 - infl * 0.5) - crack * 0.35 - smoothstep(0.7, 0.0, kf.x) * 0.25;
}
vec3 woodAlbedo(vec2 uv, float junction, out float h) {
  float crack, ring;
  h = woodHeight(uv, junction, crack, ring);
  float tone = (gnoise(vec2(uv.x * 0.7 + 4.0, uv.y * 0.18)) + 0.5 * gnoise(vec2(uv.x * 1.9, uv.y * 0.5) + 2.0)) * 0.5 + 0.5;
  float streak = gnoise(vec2(uv.x * 9.0, uv.y * 0.5)) * 0.5 + 0.5;
  // soft, broad tonal drift: the grain lines themselves come from the relief, not the colour
  vec3 c = mix(uWoodDark, uWoodLight, smoothstep(0.05, 0.95, tone * 0.7 + streak * 0.3) * 0.7 + 0.3);
  // warm and cool weathering
  c *= mix(vec3(1.02, 1.0, 0.95), vec3(0.95, 0.98, 1.03), smoothstep(0.3, 0.8, gnoise(vec2(uv.x * 0.3, uv.y * 0.07) + 11.0) * 0.5 + 0.5));
  c = mix(c, uWoodDark, ring * 0.07);
  c = mix(c, uWoodCrack, crack * 0.32);
  return c;
}

uniform float uWood;
varying vec3 vN; varying vec3 vW; varying vec4 vShade; varying vec2 vUv; varying float vGrow; varying vec3 vT;
// stone grain: the bark domain squashed less — limestone is nearly isotropic
vec2 stoneDomain(vec2 uv){ return vec2(uv.x * 3.2, uv.y * 0.9); }
float stoneHeight(vec2 uv){
  vec2 q = stoneDomain(uv);
  vec2 w = vec2(gfbm(q * 0.5), gfbm(q * 0.5 + 9.1));
  vec2 p = q + w * 0.5;
  float ridge = ridged(p);
  float pit = smoothstep(0.62, 0.9, ridged(p * 3.7 + 4.0));
  float fine = gfbm(p * 6.5) * 0.5 + 0.5;
  return (ridge - 0.5) * 0.7 - pit * 0.35 + fine * 0.18;
}
vec3 relief(vec3 N, vec3 p, float k){
  vec3 g = vec3(gnoise(p.yz * 3.1 + 1.7), gnoise(p.zx * 3.1 - 4.2), gnoise(p.xy * 3.1 + 8.3))
         + 0.45 * vec3(gnoise(p.yz * 9.0), gnoise(p.zx * 9.0 + 2.0), gnoise(p.xy * 9.0 - 3.0));
  return normalize(N + (g - N * dot(g, N)) * k);
}
void main(){
  if (unscanned(vW, uLag.x)) discard;
  float cap = vShade.x * vGrow;
  float ao = vShade.y;
  float m = smoothstep(0.05, 0.42, cap);
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vW);
  vec3 col;
  float h;
  if (uWood > 0.5) {
    col = woodAlbedo(vUv, vShade.w, h);
    // across-grain bump: grooves run along the branch
    vec3 T = normalize(vT - N * dot(vT, N));
    vec3 B = normalize(cross(N, T));
    float e = 0.004, hc, hr;
    float h2 = woodHeight(vUv + vec2(e, 0.0), vShade.w, hc, hr);
    // fade the fine relief out where it would alias
    float fw = clamp(fwidth(vUv.x * 34.0), 0.0, 4.0);
    float k = mix(0.9, 0.12, m) / (1.0 + fw * fw);
    N = normalize(N - B * clamp((h2 - h) / e * 0.004 * k * 3.0, -0.35, 0.35));
  } else {
    h = stoneHeight(vUv);
    N = relief(N, vW, mix(0.28, 0.08, m));
    vec2 q = stoneDomain(vUv);
    float grain = gfbm(q * 1.25) * 0.5 + 0.5;
    float mottle = gfbm(q * 0.28 + 21.0) * 0.5 + 0.5;
    vec3 bone = mix(vec3(0.50, 0.465, 0.40), vec3(0.66, 0.625, 0.55), grain);
    vec3 grey = mix(vec3(0.44, 0.43, 0.40), vec3(0.58, 0.56, 0.52), grain);
    col = mix(bone, grey, mottle * 0.45);
    col *= 0.86 + 0.18 * smoothstep(-0.4, 0.5, h);
  }
  // the moss bed under the shoots: the deep layer of the pile
  float mo = gnoise(vec2(vW.x * 2.6, vW.z * 2.6 + vW.y * 1.9)) * 0.5 + 0.5;
  vec3 bed = mix(vec3(0.030, 0.045, 0.012), vec3(0.085, 0.125, 0.030), mo);
  float lich = smoothstep(0.58, 0.86, gnoise(vUv * vec2(2.0, 0.6) + 31.0) * 0.5 + 0.5) * (1.0 - m) * smoothstep(0.0, 0.7, N.y);
  col = mix(col, bed, m);
  // green staining creeps out from the moss line; a pale lichen crust on exposed upper surfaces
  float stain = smoothstep(0.0, 0.18, cap) * (1.0 - smoothstep(0.18, 0.55, cap));
  col = mix(col, vec3(0.26, 0.29, 0.15), stain * 0.5);
  col = mix(col, vec3(0.56, 0.58, 0.47), lich * 0.4);
  // contact shadow along the moss line: the cushion overhangs what it sits on
  col *= 1.0 - 0.32 * smoothstep(0.0, 0.16, cap) * (1.0 - smoothstep(0.16, 0.6, cap));
  float sun = uShadowOn > 0.5 ? sunVisSoft(vW + normalize(vN) * 0.08, ign(gl_FragCoord.xy) * 6.283) : vShade.z;
  vec3 lit = litSurface(N, col, ao, sun);
  // matte: wood barely reflects; honed stone a little more
  float sheen = uWood > 0.5 ? 0.012 : 0.035;
  lit += KEY_COL * pow(max(dot(reflect(-KEY_DIR, N), V), 0.0), 14.0) * sheen * (1.0 - m) * sun * directMask();
  lit += col * AMB_COL * pow(1.0 - max(dot(N, V), 0.0), 4.0) * 0.35 * indirectMask();
  gl_FragColor = vec4(aerial(lit, vW), 1.0);
}
`,Xe=`
${J}
${Y}
${q}
attribute vec3 offset;
attribute vec3 nrm;
attribute vec4 rnd;     // yaw, length, lean, tone
attribute vec4 aAux;    // clump, ao, baked sun, cover
attribute vec2 aFuv;
attribute vec2 aShape;  // width factor, flexibility (0 velvet … 1 long stray)
uniform sampler2D uField;
uniform float uPx, uMossShadow;
// moss that blooms where a hand lingers over the glass in front of it (world point, strength)
uniform vec4 uBloom[8];
uniform float uBloomR, uBloomOn;
// a beat from the moss deck: one broad, quick swell (world point, strength)
uniform vec4 uBeat;
varying float vT; varying float vShade; varying float vDark; varying float vTone;
varying vec3 vN; varying vec3 vW; varying vec2 vLight; varying float vGrow; varying float vCover; varying float vFlex;
varying float vBloom;
varying float vStir;
void main(){
  // shoots on the far side of the form are hidden by the wood: collapse them before any work
  vec3 toCam = cameraPosition - offset;
  if (dot(nrm, toCam) < -0.25 * length(toCam)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float g = grown(offset, uLag.y, uLag.z);
  vGrow = g;
  if (g <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float t = uv.y; vT = t;
  float flex = aShape.y; vFlex = flex;
  // a little overshoot as the shoot unfurls
  float len = rnd.y * g * (1.0 + 0.12 * sin(g * 3.14159));
  // blooming: the shoots near a lingering hand grow lusher and longer, with fresh tips
  float bloom = 0.0;
  if (uBloomOn > 0.5) {
    for (int i = 0; i < 8; i++) {
      vec3 dd = offset - uBloom[i].xyz;
      bloom += uBloom[i].w * exp(-dot(dd, dd) / (uBloomR * uBloomR));
    }
    vec3 db = offset - uBeat.xyz;
    bloom += uBeat.w * 0.7 * exp(-dot(db, db) / 2.2);
    bloom = min(bloom, 1.0);
    len *= 1.0 + 1.9 * bloom * (0.6 + 0.4 * rnd.w);
  }
  vBloom = bloom;
  // the hand's spring field: stirred shoots stand up, fluffed, before they lie over
  vec4 f = texture2D(uField, aFuv);
  vec3 push = f.xyz - nrm * dot(f.xyz, nrm);
  float infl = clamp(length(push), 0.0, 1.0);
  float press = clamp(f.w, 0.0, 0.8);
  len *= 1.0 + 0.42 * infl * (1.0 - press);
  vStir = infl;

  // a local basis around the surface normal, rolled by the blade's yaw (Sylva)
  vec3 ref = abs(nrm.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 T0 = normalize(cross(nrm, ref));
  vec3 B0 = cross(nrm, T0);
  float ca = cos(rnd.x), sa = sin(rnd.x);
  vec3 widthDir = T0 * ca + B0 * sa;
  vec3 leanDir  = T0 * -sa + B0 * ca;

  // long fibres are softer: they bend further and answer the gust more slowly
  float bend = mix(t * t, t * t * (1.4 - 0.4 * t), flex);
  float gs = gustAt(offset);
  float fq = mix(1.0, 0.62, flex);
  float gust = (sin(uTime * 1.75 * fq + offset.x * 1.6 + rnd.x) * 0.12 + sin(uTime * 0.85 * fq + offset.x * 0.55) * 0.07) * gs * mix(0.8, 2.1, flex);
  // width is not tied to length: velvet shoots are broad stars, strays fine hairs
  float w = max(min(len * 0.62, 0.0125) * aShape.x, uPx * 1.1);
  vec3 world = offset + windOffset(offset)
             + nrm * (t * len)
             + widthDir * (position.x * w * (1.0 - 0.35 * flex * t))
             + leanDir * (rnd.z * 0.42 * len) * bend
             + (T0 * gust + B0 * gust * 0.6) * bend * len * 1.6;
  // a long stray droops a little under its own weight
  world.y -= flex * t * t * len * 0.28;

  // the brush parts and presses the fur (Sylva's push/press), but the amount and
  // direction come from a spring field that remembers the hand and recovers
  world += push * bend * len * 2.7;
  world -= nrm * max(infl * 0.45, press) * bend * len * 1.0;
  // the pressed centre of a stroke goes dark; the shoots thrown aside catch the light (vStir)
  vDark = max(infl * 0.2, press);

  vShade = (0.66 + 0.34 * rnd.w) * (0.82 + 0.18 * sin(rnd.x * 2.0));
  vShade *= 0.46 + 0.54 * clamp(nrm.y * 0.5 + 0.62, 0.0, 1.0);
  vTone = smoothstep(0.16, 0.86, aAux.x);
  vN = normalize(mix(nrm, normalize(leanDir * rnd.z + nrm), 0.35));
  float sun = aAux.z;
#ifndef SHADOW_PASS
  if (uShadowOn > 0.5 && uMossShadow > 0.5) sun = sunVis(world + nrm * 0.12);
#endif
  vLight = vec2(aAux.y, sun);
  vCover = aAux.w;
  vW = world;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`,Ze=`
${H}
uniform int uDebug;
uniform vec3 uMossTint; // per-world freshness of the crowns (1 = Study II)
uniform vec3 uMossDeep, uMossMid, uMossTip, uMossTipHi; // the blade ramp (look.mossRamp)
varying float vT; varying float vShade; varying float vDark; varying float vTone;
varying vec3 vN; varying vec3 vW; varying vec2 vLight; varying float vGrow; varying float vCover; varying float vFlex;
varying float vBloom;
varying float vStir;
void main(){
  // MSAA evaluates varyings at the pixel centre, which can lie outside a thin blade
  float t = clamp(vT, 0.0, 1.0);
  // Sylva's ramp (deep → mid → tip, plus a crown highlight added after lighting),
  // re-solved toward fresh daylight moss: olive in the pile, sage and yellow-green crowns
  vec3 deep = uMossDeep, mid = uMossMid, tip = uMossTip, tipHi = uMossTipHi;
  vec3 col = mix(deep, mid, smoothstep(0.0, 0.62, t));
  col = mix(col, tip, smoothstep(0.38, 1.0, t) * (0.35 + 0.65 * vTone));
  col *= mix(vec3(1.0), uMossTint, smoothstep(0.25, 1.0, t));
  // long strays are a little paler and yellower: older, thinner, more light through them
  col = mix(col, col * vec3(1.18, 1.12, 0.85), vFlex * t * 0.6);
  // at the moss line the shoots are few and young: lighter bases over pale wood, never black pepper
  float edge = 1.0 - smoothstep(0.35, 0.7, vCover);
  col = mix(col, vec3(0.13, 0.15, 0.06), edge * (1.0 - t) * 0.75);
  // slow drifts of colour so the pile never reads as flat velvet
  col *= 0.7 + 0.6 * vTone;
  col *= vShade;
  col *= 1.0 - vDark * 0.45;
  vec3 N = normalize(vN);
  float ao = vLight.x, sun = vLight.y;
  // self-shadowing inside the pile: the deeper down a blade you look, the less sky reaches it
  float pile = mix(0.42, 1.08, smoothstep(0.0, 0.88, t)) * (0.72 + 0.4 * vTone);
  vec3 lit = litSurface(N, col, ao * pile, sun * mix(0.45, 1.0, t));
  float dm = directMask();
  // the sunlit crown, added after the pile shading (Sylva)
  lit += tipHi * uMossTint * smoothstep(0.68, 1.0, t) * vTone * (0.3 + 0.7 * max(dot(N, KEY_DIR), 0.0)) * 0.6 * sun * dm;
  // sun burning through the shoot
  vec3 V = normalize(cameraPosition - vW);
  lit += col * KEY_COL * pow(max(dot(V, -KEY_DIR), 0.0), 2.2) * 0.55 * t * sun * uMossBack * (1.0 + vFlex) * dm;
  // soft back-lit fibres on the silhouette
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  lit += tip * KEY_COL * rim * 0.18 * t * sun * uMossBack * dm;
  // just-grown shoots are paler for a moment
  lit = mix(lit, lit * vec3(1.25, 1.2, 0.95), (1.0 - vGrow) * 0.5);
  // fresh growth: a brighter, yellower green toward the tips of blooming shoots
  lit = mix(lit, lit * vec3(1.18, 1.32, 0.84) + tipHi * 0.5 * t, vBloom * (0.35 + 0.65 * t) * 0.85);
  // brushed moss shows its nap: shoots turned over by the hand flash paler and brighter as they recover
  lit = mix(lit, lit * vec3(1.3, 1.42, 0.95) + tipHi * 0.55 * t, vStir * (0.25 + 0.75 * t) * 0.55);
  gl_FragColor = vec4(aerial(lit, vW), 1.0);
  if (uDebug == 1) gl_FragColor = vec4(vec3(sun), 1.0);
  if (uDebug == 2) gl_FragColor = vec4(vec3(ao), 1.0);
  if (uDebug == 3) gl_FragColor = vec4(vec3(vDark), 1.0);
}
`,Qe=`
${J}
${Y}
attribute vec3 iPos;
attribute vec4 iQuat;
attribute vec2 iRnd;    // size, tint
attribute vec2 iShape;  // pinna width, extra droop
varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vTint; varying float vGrow;
vec3 qrot(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main(){
  vUv = uv; vTint = iRnd.y;
  float g = smoothstep(0.0, 1.0, grown(iPos, uLag.y + 0.9, 1.0));
  vGrow = g;
  vec3 q = position;
  // each frond has its own build: broader or narrower pinnae, a heavier or lighter arch
  q.x *= iShape.x;
  q.z += iShape.y * q.y * q.y * 0.6;
  q.y -= iShape.y * q.y * q.y * 0.25;
  // fronds unroll as the moss reaches them
  vec3 local = qrot(iQuat, q * iRnd.x * (0.2 + 0.8 * g));
  vN = normalize(qrot(iQuat, normal));
  // the frond flexes along its stipe: the sway climbs with height, pinnae flutter on top of it
  float gs = gustAt(iPos);
  float sway = sin(uTime * 1.15 + iRnd.y * 6.28) * 0.055 * gs;
  float flutter = sin(uTime * 4.3 + q.y * 9.0 + iRnd.y * 11.0) * 0.012 * gs * abs(q.x);
  local += vec3(sway, flutter, sway * 0.45) * clamp(q.y, 0.0, 1.2) * iRnd.x;
  vec3 p = iPos + windOffset(iPos) + local;
  vW = p;
  gl_Position = g <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`,$e=`
${H}
${q}
varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vTint; varying float vGrow;
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vW);
  vec3 base = mix(vec3(0.060, 0.100, 0.022), vec3(0.150, 0.230, 0.050), vTint);
  base *= 0.80 + 0.30 * smoothstep(0.0, 0.8, vUv.x);
  float sun = sunVis(vW + N * 0.01);
  vec3 lit = litSurface(N, base, 0.9, sun);
  // fronds are thin — light comes through them, but only light that reaches them
  lit += base * vec3(1.0, 1.05, 0.7) * KEY_COL * pow(max(dot(V, -KEY_DIR), 0.0), 2.0) * 1.05 * sun * directMask();
  gl_FragColor = vec4(aerial(lit, vW), 1.0);
}
`,et=`
${J}
${Y}
attribute vec3 iPos;
attribute vec4 iQuat;
attribute vec2 iRnd;   // head size, phase
attribute vec3 iStem;  // stem length, kind (0 spray, 1 open bloom), tint
varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying float vGrow; varying float vStem; varying vec2 vKind;
vec3 qrot(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main(){
  vUv = uv;
  vKind = iStem.yz;
  float g = smoothstep(0.0, 1.0, grown(iPos, uLag.y + 1.4, 0.8));
  vGrow = g;
  // a head on a slender stem rooted in the moss; position.z < 0 marks stem vertices
  float isStem = step(position.z, -0.5);
  vStem = isStem;
  float gs = gustAt(iPos);
  float nod = sin(uTime * 1.5 + iRnd.y * 6.28) * 0.08 * gs + sin(uTime * 3.7 + iRnd.y * 3.0) * 0.015 * gs;
  float stemLen = iStem.x * g;
  vec3 q;
  if (isStem > 0.5) {
    // stem from the moss (s = 0) up to the head (s = 1), as a thin crossed ribbon
    float s = uv.y;
    q = vec3(position.x * 0.0035, position.y * 0.0035, -stemLen * (1.0 - s));
  } else {
    q = vec3(position.xy * iRnd.x * g, 0.0);
    q.z += (q.x * q.x + q.y * q.y) * mix(1.6, 2.6, iStem.y); // the head cups slightly
  }
  vec3 local = qrot(iQuat, q);
  // the stem bends: the head travels most, the root not at all
  float lever = isStem > 0.5 ? uv.y * uv.y : 1.0;
  vec3 p = iPos + windOffset(iPos) * 1.6 + local + vec3(nod, 0.0, nod * 0.5) * (iRnd.x + stemLen) * lever;
  vN = qrot(iQuat, vec3(0.0, 0.0, 1.0));
  vW = p;
  gl_Position = g <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`,tt=`
${H}
${q}
uniform sampler2D uMap;
uniform sampler2D uMap2;
uniform vec3 uBlush;
varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying float vGrow; varying float vStem; varying vec2 vKind;
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  float sun = sunVis(vW + N * 0.01);
  vec3 V = normalize(cameraPosition - vW);
  if (vStem > 0.5) {
    vec3 stem = vec3(0.10, 0.16, 0.05);
    gl_FragColor = vec4(aerial(litSurface(normalize(V + vec3(0.0, 0.3, 0.0)), stem, 0.8, sun), vW), 1.0);
    return;
  }
  vec4 t = vKind.x > 0.5 ? texture2D(uMap2, vUv) : texture2D(uMap, vUv);
  if (t.a < 0.3) discard;
  vec3 albedo = t.rgb * t.rgb * 0.8;
  // a few blooms carry a blush
  albedo *= mix(vec3(1.0), uBlush, smoothstep(0.6, 0.9, vKind.y));
  vec3 lit = litSurface(N, albedo, 0.95, sun);
  // petals are thin: they glow when the sun is behind them
  lit += albedo * KEY_COL * pow(max(dot(V, -KEY_DIR), 0.0), 2.0) * 0.6 * sun * directMask();
  gl_FragColor = vec4(aerial(lit, vW), 1.0);
}
`,nt=`
varying vec3 vW;
void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }
`,rt=`
uniform vec3 uScanO;
uniform float uScanR, uWire, uTime;
uniform vec3 uWireCage, uWireFront; // the survey line's colour behind the front and on it (look.wire)
varying vec3 vW;
void main(){
  float d = distance(vW, uScanO);
  // a fine ring exactly on the wavefront over a faint cage that lingers behind it (Sylva)
  float z = (d - uScanR) / 0.55;
  float rim = exp(-z * z);
  float trail = d < uScanR ? 1.0 : 0.0;
  float a = (rim * 1.0 + trail * 0.62) * uWire;
  if (a < 0.004) discard;
  // survey ticks running out along the beam
  a *= 0.72 + 0.28 * sin(d * 8.5 - uTime * 7.0);
  // the cage is a deep, bright turquoise survey line, and the front itself burns brighter
  // (linear values: the composite's tone curve lifts them)
  vec3 col = mix(uWireCage, uWireFront, rim);
  gl_FragColor = vec4(col, clamp(a, 0.0, 0.95));
}
`,X=Math.PI*2;function it(){let e=[],t=[],n=[],r=(e,t)=>t.set(0,e*(1.06-.44*e*e),.36*e*e),i=new D,a=new D;for(let o=1;o<=13;o++){let s=o/13.6;r(s,i);let c=.36*Math.sin(Math.PI*s**.62)**.75*(1-.18*s);for(let i=-1;i<=1;i+=2){let o=e.length/3;for(let n=0;n<=3;n++){let o=n/3,l=.088*c*Math.sin(Math.PI*Math.min(o*1.25,1))**.7*(1-.35*o);r(s+o*c*.34,a);let u=i*o*c,d=a.y-.22*c*o*o,f=a.z+.06*c*o;e.push(u,d-l,f,u,d+l,f),t.push(o,0,o,1)}for(let e=0;e<3;e++){let t=o+e*2;n.push(t,t+1,t+2,t+1,t+3,t+2)}}}let o=e.length/3;for(let n=0;n<=8;n++){let a=n/8;r(a,i),e.push(-.011*(1-.6*a),i.y,i.z,.011*(1-.6*a),i.y,i.z),t.push(.5,0,.5,1)}for(let e=0;e<8;e++){let t=o+e*2;n.push(t,t+1,t+2,t+1,t+3,t+2)}let s=new M;s.setAttribute(`position`,new R(e,3)),s.setAttribute(`uv`,new R(t,2)),s.setIndex(n);let c=new T;return c.setAttribute(`position`,s.getAttribute(`position`)),c.setIndex(n),c.computeVertexNormals(),s.setAttribute(`normal`,c.getAttribute(`normal`)),s}function at(){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`);if(!t)throw Error(`2D canvas unavailable for the flower texture`);t.scale(2,2),[[32,22,7.4],[22,33,6],[42,33,6.2],[27,44,5],[39,45,5.4],[32,33,4.4],[46,22,4.2],[18,22,4]].forEach(([e,n,r],i)=>{t.save(),t.translate(e,n),t.rotate(i*1.31);for(let e=0;e<5;e++)t.save(),t.rotate(e/5*X),t.fillStyle=i%3==1?`rgba(250,244,206,${.78+r/7.4*.22})`:`rgba(255,252,240,${.78+r/7.4*.22})`,t.beginPath(),t.ellipse(0,-r*.55,r*.34,r*.55,0,0,X),t.fill(),t.restore();t.fillStyle=`#e8d98a`,t.beginPath(),t.arc(0,0,r*.24,0,X),t.fill(),t.restore()});let n=new P(e);return n.colorSpace=_,n.minFilter=d,n.generateMipmaps=!0,n}function ot(){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`);if(!t)throw Error(`2D canvas unavailable for the bloom texture`);t.translate(64,64);for(let e=0;e<6;e++){t.save(),t.rotate(e/6*X+e%2*.08);let n=52+e%3*4,r=t.createLinearGradient(0,0,0,-n);r.addColorStop(0,`rgba(246,244,232,1)`),r.addColorStop(.6,`rgba(255,254,248,1)`),r.addColorStop(1,`rgba(250,248,240,0.92)`),t.fillStyle=r,t.beginPath(),t.moveTo(0,-4),t.bezierCurveTo(-24,-n*.35,-20,-n*.95,0,-n),t.bezierCurveTo(20,-n*.95,24,-n*.35,0,-4),t.fill(),t.strokeStyle=`rgba(214,214,196,0.5)`,t.lineWidth=.8;for(let e of[-.18,0,.18])t.beginPath(),t.moveTo(0,-8),t.quadraticCurveTo(e*40,-n*.5,e*30,-n*.85),t.stroke();t.restore()}t.fillStyle=`#d9b84a`,t.beginPath(),t.arc(0,0,11,0,X),t.fill();for(let e=0;e<26;e++){let n=e*2.4,r=6+e%5*2.2;t.fillStyle=e%3?`#efd27a`:`#b8902c`,t.beginPath(),t.arc(Math.cos(n)*r,Math.sin(n)*r,1.6,0,X),t.fill()}let n=new P(e);return n.colorSpace=_,n.minFilter=d,n.generateMipmaps=!0,n}function st(){let e=[-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],t=[0,0,1,0,1,1,0,1],n=[0,1,2,0,2,3];for(let[r,i]of[[1,0],[0,1]]){let a=e.length/3;for(let n=0;n<5;n++){let a=n/4;e.push(-r,-i,-1,r,i,-1),t.push(0,a,1,a)}for(let e=0;e<4;e++){let t=a+e*2;n.push(t,t+1,t+2,t+1,t+3,t+2)}}let r=new M;return r.setAttribute(`position`,new R(e,3)),r.setAttribute(`uv`,new R(t,2)),r.setIndex(n),r}var ct=class{group=new m;disposables=[];constructor(e,t){if(e.ferns.pos.length){let n=it();n.setAttribute(`iPos`,new o(e.ferns.pos,3)),n.setAttribute(`iQuat`,new o(e.ferns.quat,4)),n.setAttribute(`iRnd`,new o(e.ferns.rnd,2)),n.setAttribute(`iShape`,new o(e.ferns.shape,2)),n.instanceCount=e.ferns.pos.length/3;let r=new F({vertexShader:Qe,fragmentShader:$e,uniforms:t,side:2}),i=new b(n,r);i.frustumCulled=!1;let a=K(r);i.userData.depthMat=a,i.userData.caster=`fern`,this.group.add(i),this.disposables.push(n,r,a)}if(e.flowers.pos.length){let n=st();n.setAttribute(`iPos`,new o(e.flowers.pos,3)),n.setAttribute(`iQuat`,new o(e.flowers.quat,4)),n.setAttribute(`iRnd`,new o(e.flowers.rnd,2)),n.setAttribute(`iStem`,new o(e.flowers.stem,3)),n.instanceCount=e.flowers.pos.length/3;let r=at(),i=ot(),a=new F({vertexShader:et,fragmentShader:tt,uniforms:{...t,uMap:{value:r},uMap2:{value:i}},side:2}),s=new b(n,a);s.frustumCulled=!1,this.group.add(s),this.disposables.push(n,a,r,i)}}dispose(){for(let e of this.disposables)e.dispose()}},lt=.6,ut=2.4,dt=.26,ft=1.82;function pt(e,t){let n=e*Math.PI*2,r=Math.sin(n);return t.set(r*r*r,(13*Math.cos(n)-5*Math.cos(2*n)-2*Math.cos(3*n)-Math.cos(4*n))/16)}var Z=(e,t,n)=>Math.min(n,Math.max(t,e)),mt=e=>e<.5?2*e*e:1-(-2*e+2)**2/2;function ht(e,t,n){t.updateMatrixWorld();let r=e.clone().project(t);r.x=Z(r.x,Math.min(.55,n+.4),.55),r.y=Z(r.y,-.4,.1),r.z=Z(r.z,-1,.999);let i=r.unproject(t),a=new D().setFromMatrixColumn(t.matrixWorld,0).normalize(),o=new D().setFromMatrixColumn(t.matrixWorld,1).normalize(),c=2*i.distanceTo(t.getWorldPosition(new D))*Math.tan(s.degToRad(t.fov)/2);return{from:e.clone(),centre:i,right:a,up:o,size:c*dt/ft}}var gt=new V;function _t(e,t,n){return pt(t,gt),n.copy(e.centre).addScaledVector(e.right,gt.x*e.size).addScaledVector(e.up,gt.y*e.size)}function vt(e,t,n=new D){if(t<.6)return _t(e,0,n),n.lerpVectors(e.from,n,mt(Z(t/lt,0,1))),{pos:n,drawing:!1,done:!1};let r=Z((t-lt)/ut,0,1);return _t(e,r-Math.sin(r*Math.PI*4)*.0225,n),{pos:n,drawing:r<1,done:r>=1}}var yt=Math.PI*2,bt=new D(0,1,0);function xt(e){let t=[],n=[],r=[];for(let r=0;r<30;r++){let i=r/29,a,o,s;e?(s=.78,a=-.06-.26*i,o=(.54+.48*i)*Math.max(0,1-i**2.2)**.55,o*=1+.035*Math.cos(i*22)):(s=.95,a=.1+.32*i-.14*i*i,o=(.56+.46*i)*Math.max(0,1-i**2.6)**.55),o*=.26+.74*ve(0,.32,i),o=Math.max(o,.014);for(let e=0;e<10;e++){let r=e/9,c=.03*Math.sin(Math.PI*r)*(1-.35*i);t.push(.018+i*s,c,a-o*r),n.push(i,r)}}for(let e=0;e<29;e++)for(let t=0;t<9;t++){let n=e*10+t,i=n+10;r.push(n,i,n+1,i,i+1,n+1)}let i=new T;return i.setAttribute(`position`,new R(t,3)),i.setAttribute(`uv`,new R(n,2)),i.setIndex(r),i.computeVertexNormals(),i}function St(){let e=new Uint8Array(262144),t=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453123,r=Math.sin(e*269.5+t*183.3)*43758.5453123;return[(n-Math.floor(n))*2-1,(r-Math.floor(r))*2-1]},n=(e,n)=>{let r=Math.floor(e),i=Math.floor(n),a=e-r,o=n-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=t(r,i),u=t(r+1,i),d=t(r,i+1),f=t(r+1,i+1),p=l[0]*a+l[1]*o,m=u[0]*(a-1)+u[1]*o,h=d[0]*a+d[1]*(o-1),g=f[0]*(a-1)+f[1]*(o-1),_=p+(m-p)*s;return _+(h+(g-h)*s-_)*c},r=(e,t,r)=>{let i=0,a=.5;for(let o=0;o<r;o++){i+=a*n(e,t);let r=.8*e+.6*t,o=-.6*e+.8*t;e=r*2.03,t=o*2.03,a*=.5}return i},i=e=>Math.max(0,Math.min(255,Math.round((e*.5+.5)*255)));for(let t=0;t<256;t++){let a=t/255;for(let o=0;o<256;o++){let s=o/255,c=(t*256+o)*4;e[c]=i(r(a*70,s*16,4)),e[c+1]=i(n(a*165,s*52)),e[c+2]=i(r(s*4.5,a*3,3)),e[c+3]=i(r(s*6.5+4,a*4.5,3))}}let a=new w(e,256,256,ie);return a.magFilter=l,a.minFilter=l,a.needsUpdate=!0,a}var Ct=`${he}\n${q}`;function wt(e,t,n,r,i){return new F({uniforms:{...i,uBend:t,uHind:{value:+!!e},uTex:{value:n},uAlpha:r},side:2,transparent:!0,vertexShader:`
      uniform float uBend;
      varying vec2 vUv; varying vec3 vN; varying vec3 vW;
      void main(){
        vUv = uv;
        // the tip lags the stroke — a rigid flapping plate reads as paper
        vec3 p = position;
        float s = uv.x;
        p.y += uBend * s * s;
        p.z += uBend * s * s * (uv.y - 0.45) * 0.35;
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,fragmentShader:`
      ${Ct}
      uniform float uHind, uAlpha;
      uniform float uWingWhite; // 0 = a brimstone, 1 = a cabbage white (look.butterfly)
      uniform sampler2D uTex;
      varying vec2 vUv; varying vec3 vN; varying vec3 vW;
      void main(){
        float s = vUv.x, u = vUv.y;
        vec3 N = normalize(vN);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vW);
        float facing = abs(dot(N, V));
        // a brimstone: pale lemon face, warmer at the base, ivory toward the edge
        vec3 face = vec3(0.62, 0.58, 0.24);
        vec3 edge = vec3(0.40, 0.42, 0.20);
        vec3 wing = mix(edge, face, pow(facing, 0.65));
        wing *= 0.78 + 0.34 * smoothstep(0.02, 0.46, s) * (1.0 - 0.2 * smoothstep(0.45, 1.0, u));
        vec4 tx = texture2D(uTex, vUv);
        float rows = tx.r, grain = tx.g, mottle = tx.b, shim = tx.a;
        wing *= 0.86 + 0.28 * mottle;
        wing = mix(wing, wing * vec3(1.06, 1.04, 0.86), shim);
        vec3 ivory = vec3(0.72, 0.70, 0.58);
        // a soft ivory margin instead of Sylva's sooty border
        float border = max(smoothstep(0.66, 0.86, s), smoothstep(0.82, 0.97, u));
        vec3 c = mix(wing, ivory, border * 0.7);
        // veins: fine sage lines running out from the base
        float vp = pow(u, 0.72) * 5.2 + s * 0.55 + (mottle - 0.5) * 0.22;
        float vk = abs(fract(vp) - 0.5) * 2.0;
        float aa = fwidth(vp) * 2.0 + 0.045;
        float vw = 0.045 * (1.0 - 0.42 * s);
        float vein = 1.0 - smoothstep(vw, vw + aa, vk);
        c = mix(c, vec3(0.30, 0.34, 0.20), vein * 0.32 * (1.0 - border * 0.6));
        // the small orange-brown discal spot of a brimstone, one per wing
        float dz = (s - 0.52) / 0.05, du = (u - 0.42) / 0.06;
        float spot = exp(-(dz * dz + du * du));
        c = mix(c, vec3(0.46, 0.26, 0.08), spot * 0.55);
        // a cabbage white: chalk wings, faint grey veins, a soft grey spot and tip
        vec3 cw = vec3(0.80, 0.80, 0.78) * (0.9 + 0.12 * mottle);
        cw = mix(cw, vec3(0.6, 0.6, 0.58), vein * 0.25);
        cw = mix(cw, vec3(0.22, 0.22, 0.21), spot * 0.6);
        cw = mix(cw, vec3(0.34, 0.34, 0.33), smoothstep(0.84, 0.98, s) * smoothstep(0.55, 0.9, u) * 0.6);
        c = mix(c, cw, uWingWhite);
        c *= 0.92 + 0.14 * rows;
        c *= 0.95 + 0.1 * grain;
        // in the shade of a branch the wings darken; in a shaft they flare
        float sv = sunVis(vW);
        float wrap = dot(N, KEY_DIR) * 0.5 + 0.5;
        vec3 lit = c * (KEY_COL * (0.12 + 0.9 * wrap) * 0.55 * sv + AMB_COL * (0.5 + 0.5 * N.y) * 0.9);
        // light burning through the membrane from behind: the shaded underside lights up
        float back = pow(max(dot(V, -KEY_DIR), 0.0), 2.4) * max(-dot(N, KEY_DIR) * 0.7 + 0.3, 0.0);
        lit += c * mix(vec3(1.3, 1.25, 0.7), vec3(1.15), uWingWhite) * KEY_COL * back * 0.45 * sv;
        float sheen = pow(max(dot(reflect(-KEY_DIR, N), V), 0.0), 26.0);
        lit += KEY_COL * vec3(0.42, 0.44, 0.34) * sheen * 0.2 * sv;
        gl_FragColor = vec4(lit, uAlpha);
      }`})}function Tt(e,t){return new F({uniforms:{...t,uAlpha:e},transparent:!0,vertexShader:`
      varying vec3 vN; varying vec3 vW; varying vec3 vP;
      void main(){ vN = normalize(mat3(modelMatrix) * normal); vP = position; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,fragmentShader:`
      ${Ct}
      uniform float uAlpha, uWingWhite;
      varying vec3 vN; varying vec3 vW; varying vec3 vP;
      void main(){
        vec3 N = normalize(vN);
        // the thorax is furred, the abdomen banded; a pale green-cream body
        float band = 0.5 + 0.5 * sin(vP.z * 150.0);
        float furry = smoothstep(-0.02, 0.10, vP.z);
        vec3 base = mix(vec3(0.16, 0.17, 0.10), vec3(0.36, 0.36, 0.22), band * (1.0 - furry * 0.5));
        base = mix(base, mix(vec3(0.2, 0.2, 0.2), vec3(0.42, 0.42, 0.41), band * (1.0 - furry * 0.5)), uWingWhite);
        float d = max(dot(N, KEY_DIR), 0.0);
        vec3 col = base * (KEY_COL * (0.24 + 0.9 * d) * 0.6 * sunVis(vW) + AMB_COL * (0.5 + 0.5 * N.y));
        gl_FragColor = vec4(col, uAlpha);
      }`})}var Et=class{group=new m;alpha={value:0};wR1;wL1;wR2;wL2;bend={fore:{value:0},hind:{value:0}};world;rng=ye(20903);st={pos:new D,vel:new D(.5,0,0),acc:new D,tgt:new D,mode:`enter`,timer:0,settle:0,bank:0,flap:0,perch:0,thread:0,threadStep:0};spook=0;poke=0;calm=!1;heart=null;heartPos=new D;cycle=0;landQ=new N;tmp=new D;prevVel=new D;away=new D;vRight=new D;vUp=new D;vFwd=new D;basis=new u;flightQ=new N;qTmp=new N;ndc=new D;active=!1;disposables=[];constructor(e,t={}){this.world=e;let n=St(),r=xt(!1),i=xt(!0),a=wt(!1,this.bend.fore,n,this.alpha,t),o=wt(!0,this.bend.hind,n,this.alpha,t);this.wR1=new b(r,a),this.wL1=new b(r,a),this.wR2=new b(i,o),this.wL2=new b(i,o);let s=K(a),c=K(o);for(let e of[this.wR1,this.wL1])e.userData.depthMat=s;for(let e of[this.wR2,this.wL2])e.userData.depthMat=c;this.disposables.push(s,c),this.wL1.scale.x=-1,this.wL2.scale.x=-1,this.wR1.position.set(.012,.012,0),this.wL1.position.copy(this.wR1.position),this.wR2.position.set(.01,0,0),this.wL2.position.copy(this.wR2.position),this.group.add(this.wR1,this.wL1,this.wR2,this.wL2);let l=Tt(this.alpha,t),u=[],d=[];for(let e=0;e<=30;e++){let t=e/30,n=.014+.026*Math.sin(Math.PI*t**.8);n+=.02*Math.exp(-(((t-.7)/.14)**2)),n+=.013*Math.exp(-(((t-.97)/.05)**2));let r=-.55+t*.72;for(let e=0;e<=9;e++){let t=e/9*yt;u.push(Math.cos(t)*n,Math.sin(t)*n*.9,r)}}for(let e=0;e<30;e++)for(let t=0;t<9;t++){let n=e*10+t,r=n+9+1;d.push(n,r,n+1,r,r+1,n+1)}let f=new T;f.setAttribute(`position`,new R(u,3)),f.setIndex(d),f.computeVertexNormals(),this.group.add(new b(f,l));let p=new S({color:3815970,transparent:!0});for(let e of[1,-1]){let t=new ae(new D(.01*e,.02,.15),new D(.062*e,.075,.3),new D(.105*e,.11,.43)),n=new se(t,12,.0042,5,!1);this.group.add(new b(n,p));let r=new b(new te(.013,8,6),p);r.position.copy(t.getPointAt(1)),r.scale.z=1.9,this.group.add(r),this.disposables.push(n)}this.disposables.push(r,i,a,o,l,f,n,p),this.group.scale.setScalar(.27),this.group.renderOrder=5,this.group.traverse(e=>{e.frustumCulled=!1}),this.group.visible=!1}rand(e,t){return e+(t-e)*this.rng()}perchPoint(e,t){let n=this.world.perches;return t.set(n[e*6],n[e*6+1],n[e*6+2])}pickTarget(){let{min:e,max:t}=this.world.bounds;this.st.tgt.set(this.rand(e[0]+.8,t[0]-.2),this.rand(e[1]+.6,t[1]-.3),this.rand(e[2]*.4,t[2]*.7+.4))}enter(){if(this.active)return;this.active=!0,this.group.visible=!0;let{max:e}=this.world.bounds;this.st.pos.set(e[0]+2.2,e[1]*.6,1.2),this.st.vel.set(-.8,0,0),this.st.mode=`enter`,this.st.timer=3.5,this.pickTarget()}update(e,t,n,r){if(!this.active)return;let i=this.st;this.alpha.value=Math.min(1,this.alpha.value+e*.8);let a=0;n&&!this.calm&&(a=_e(1-n.distanceTo(i.pos)/.75),a*=a),this.spook+=(a-this.spook)*(1-(a>this.spook?1e-7:.22)**e),this.poke=Math.max(0,this.poke-e*.8),this.spook=i.mode===`heart`?0:Math.max(this.spook,this.poke),i.timer-=e;let o=this.world.perches.length/6;switch(i.mode){case`enter`:i.timer<=0&&(i.mode=`cruise`,i.timer=this.rand(4,7),this.pickTarget());break;case`cruise`:i.pos.distanceTo(i.tgt)<.4&&this.pickTarget(),i.timer<=0&&(this.cycle++,this.world.openings.length&&this.cycle%2==1?(i.mode=`thread`,i.thread=Math.floor(this.rng()*this.world.openings.length),i.threadStep=0,i.timer=9):o?(i.mode=`approach`,i.perch=(i.perch+1+Math.floor(this.rng()*(o-1)))%o,i.timer=12):i.timer=5);break;case`thread`:{let e=this.world.openings[i.thread],t=this.tmp.set(e.axis[0],e.axis[1],e.axis[2]).normalize(),n=i.thread%2==0?1:-1,r=[1.4,0,-1.4][i.threadStep]*n;i.tgt.set(e.centre[0]+t.x*r,e.centre[1]+t.y*r,e.centre[2]+t.z*r),i.pos.distanceTo(i.tgt)<.22&&i.threadStep++,(i.threadStep>2||i.timer<=0)&&(i.mode=`cruise`,i.timer=this.rand(5,9),this.pickTarget());break}case`approach`:{let e=this.perchPoint(i.perch,this.tmp);(i.pos.distanceTo(e)<.12||i.timer<=0)&&(i.mode=`landed`,i.timer=this.rand(6,10),this.computeLandQ(r));break}case`landed`:(i.timer<=0||this.spook>.3)&&(i.mode=`takeoff`,i.timer=2,i.tgt.copy(i.pos).add(new D(this.rand(-.6,.6),.9,.6)));break;case`takeoff`:i.timer<=0&&(i.mode=`cruise`,i.timer=this.rand(5,8.5),this.pickTarget())}let s=i.mode===`landed`;i.settle+=(+!!s-i.settle)*Math.min(1,e*(s?3.4:4.5)),i.settle=Math.min(i.settle,1-this.spook);let c=8.6+Math.sin(t*.7)*.9,l=c+(.34-c)*i.settle;l*=1+this.spook*1.15,i.flap+=e*l*yt;let u=Math.sin(i.flap),d=(u<0?-1:1)*Math.abs(u)**.72,f=20+48*d,p=(f+(15+7*d+this.spook*30-f)*i.settle)*Math.PI/180,m=Math.cos(i.flap)*l;this.wR1.rotation.z=p,this.wL1.rotation.z=-p,this.wR2.rotation.z=p*.95-.03,this.wL2.rotation.z=-(p*.95-.03),this.bend.fore.value=-m*.01,this.bend.hind.value=-m*.013,i.mode===`heart`?this.heartStep(e):this.steer(e,t,n,r),this.vFwd.copy(i.vel),this.vFwd.lengthSq()<1e-6&&this.vFwd.set(0,0,1),this.vFwd.normalize(),this.vRight.crossVectors(this.vFwd,bt),this.vRight.lengthSq()<1e-6&&this.vRight.set(1,0,0),this.vRight.normalize(),this.vUp.crossVectors(this.vRight,this.vFwd).normalize();let h=this.vRight.dot(i.acc);i.bank+=(Math.max(-1.15,Math.min(1.15,-h*.4))-i.bank)*Math.min(1,e*5),this.basis.makeBasis(this.vRight,this.vUp,this.vFwd),this.flightQ.setFromRotationMatrix(this.basis),this.qTmp.setFromAxisAngle(new D(0,0,1),i.bank+Math.sin(t*.83)*.3+Math.sin(i.flap)*.05+Math.sin(t*21)*this.spook*.16),this.flightQ.multiply(this.qTmp),this.qTmp.setFromAxisAngle(new D(1,0,0),Math.sin(i.flap)*.1-.06),this.flightQ.multiply(this.qTmp),this.group.quaternion.copy(this.flightQ).slerp(this.landQ,i.settle),this.group.position.copy(i.pos),this.group.position.y+=Math.sin(i.flap-.9)*.022*(1-i.settle)}heartStep(e){let t=this.st,n=this.heart,r=this.group.parent;if(!n||!r){this.drawing=!1,t.mode=`cruise`,t.timer=this.rand(4,7),this.pickTarget();return}n.t+=e;let i=vt(n.plan,n.t,this.heartPos);this.drawing=i.drawing;let a=r.worldToLocal(i.pos);this.prevVel.copy(t.vel),t.vel.copy(a).sub(t.pos).divideScalar(Math.max(e,1e-4)),t.acc.copy(t.vel).sub(this.prevVel).divideScalar(Math.max(e,1e-4)),t.pos.copy(a),i.done&&(this.heart=null,t.mode=`cruise`,t.timer=this.rand(4,7),this.pickTarget())}steer(e,t,n,r){let i=this.st,a=i.mode===`approach`?this.perchPoint(i.perch,new D):i.tgt,o=this.tmp.copy(a).sub(i.pos),s=o.length(),c=Math.min(i.mode===`thread`?1.1:1.4,.22+s*1.1),l=o.normalize().multiplyScalar(c),u=i.mode===`approach`||i.mode===`thread`?Math.min(1,s*.6):1;if(l.x+=(Math.sin(t*3.1)+.6*Math.sin(t*7.7+1.1))*.2*u,l.y+=(Math.sin(t*1.9+1.7)+.55*Math.sin(t*4.6))*.4*u,l.z+=Math.sin(t*2.7+3.4)*.24*u,i.mode===`takeoff`&&(l.y+=.7,l.z+=.35),this.spook>.002&&n&&(this.away.copy(i.pos).sub(n),this.away.lengthSq()>1e-6&&l.addScaledVector(this.away.normalize(),this.spook*2.3)),i.mode!==`landed`&&!(i.mode===`approach`&&s<.35)){let e=this.world.spheres;for(let t=0;t<e.length;t+=4){let n=i.pos.x-e[t],r=i.pos.y-e[t+1],a=i.pos.z-e[t+2],o=Math.sqrt(n*n+r*r+a*a),s=e[t+3]+.32;if(o<s&&o>1e-4){let e=(s-o)/s*4;l.x+=n/o*e,l.y+=r/o*e,l.z+=a/o*e}}}if(this.ndc.copy(i.pos).project(r),this.ndc.x<this.world.keepOutX+.12&&(l.x+=(this.world.keepOutX+.12-this.ndc.x)*6),this.ndc.y>.78&&(l.y-=(this.ndc.y-.78)*9),this.ndc.y<-.85&&(l.y+=1.5),this.ndc.x>.95&&(l.x-=1.5),this.prevVel.copy(i.vel),i.vel.lerp(l,1-.03**e),i.acc.copy(i.vel).sub(this.prevVel).divideScalar(Math.max(e,1e-4)),i.pos.addScaledVector(i.vel,e),i.settle>.001&&i.mode===`landed`){let t=this.perchPoint(i.perch,new D);i.pos.lerp(t,Math.min(1,e*6*i.settle)),i.vel.multiplyScalar(1-Math.min(1,e*6*i.settle))}}computeLandQ(e){let t=this.perchPoint(this.st.perch,new D),n=e.position.clone().sub(t).normalize(),r=new D(0,1,0).addScaledVector(n,-n.y).normalize(),i=new D().crossVectors(n,r).normalize();this.landQ.setFromRotationMatrix(new u().makeBasis(i,n,r)),this.landQ.multiply(new N().setFromAxisAngle(new D(1,0,0),-.1)),this.landQ.multiply(new N().setFromAxisAngle(new D(0,1,0),.14))}nudge(){this.active&&this.st.mode!==`heart`&&(this.poke=1,this.st.vel.y+=.9,this.st.vel.x+=this.rand(-.5,.5),this.st.vel.z+=this.rand(.1,.4))}flyHeart(e){let t=this.group.parent;if(!this.active||!t||this.st.mode===`heart`)return!1;let n=t.localToWorld(this.st.pos.clone());return this.heart={plan:ht(n,e,this.world.keepOutX),t:0},this.st.mode=`heart`,this.poke=0,!0}get heartPen(){return this.drawing?this.group.getWorldPosition(this.tmpPen):null}tmpPen=new D;drawing=!1;setCalm(e){this.calm=e}get present(){return this.active}get position(){return this.st.pos}get mode(){return this.st.mode}dispose(){for(let e of this.disposables)e.dispose()}},Dt=`
uniform float uTime; uniform float uWind;
vec3 windOffset(vec3 p){
  float ph = p.x * 0.42 + p.y * 0.30 + p.z * 0.70;
  float a = 0.030 * uWind;
  return vec3((sin(uTime * 0.58 + ph) + 0.45 * sin(uTime * 1.37 + ph * 2.3)) * a, sin(uTime * 0.79 + ph * 1.7) * a * 0.42, sin(uTime * 0.51 + ph * 0.9) * a * 0.55);
}`,Ot=`
varying float vA; varying vec3 vCol; varying float vCore;
void main(){
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(q, q);
  if (r2 > 1.0) discard;
  float core = exp(-r2 * 7.0), halo = exp(-r2 * 2.2) * 0.45;
  // premultiplied: the halo only tints what is behind it, the core adds light where it glows
  gl_FragColor = vec4(vCol * (core * (0.6 + vCore) + halo * 0.7) * vA, (core + halo) * vA * 0.55);
}`,kt=`
${Dt}
${q}
attribute vec4 seed;   // phase, speed, sway, size
uniform float uScale, uSize, uAmbient, uParticles, uClimb;
uniform vec3 uSunDir;
varying float vA; varying vec3 vCol; varying float vCore;
#define KEY uSunDir
void main(){
  float ph = seed.x, sp = seed.y, am = seed.z;
  vec3 p = position;
  p.x += sin(uTime * sp * 0.35 + ph) * 0.18 * am;
  // one long rise, wrapped — the band fade hides the wrap
  float climb = mod(uTime * 0.058 * sp + ph * 0.32, uClimb) - uClimb * 0.5;
  p.y += climb;
  p.z += cos(uTime * sp * 0.28 + ph) * 0.13 * am;
  p += windOffset(p) * 3.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * seed.w * (uScale / max(-mv.z, 0.5));
  float edge = 1.0 - abs(climb) / (uClimb * 0.5);
  float twinkle = 0.55 + 0.45 * sin(uTime * (0.7 + sp * 1.6) + ph * 3.1);
  float shaft;
  if (uShadowOn > 0.5) {
    // a grain is seen only where sunlight reaches it, brightest looking toward the sun
    vec3 V = normalize(cameraPosition - p);
    shaft = sunVis(p) * (0.35 + 0.65 * pow(max(dot(-V, KEY), 0.0), 3.0));
  } else {
    // Study II: a shaft of sun across the frame from the upper left
    vec3 shaftN = normalize(cross(KEY, vec3(0.0, 0.0, 1.0)));
    shaft = exp(-pow(dot(p - vec3(-0.5, 0.6, 0.0), shaftN) / 1.6, 2.0));
  }
  float caught = mix(uShadowOn > 0.5 ? 0.04 : 0.18, 1.0, shaft) * twinkle * uParticles;
  vA = clamp(edge * 3.0, 0.0, 1.0) * caught * uAmbient;
  // pale ivory, muted yellow-green and soft gold
  float hue = fract(ph * 0.159);
  vCol = hue < 0.5 ? vec3(1.0, 0.97, 0.86) : (hue < 0.8 ? vec3(0.86, 0.92, 0.6) : vec3(1.0, 0.84, 0.5));
  vCore = shaft * twinkle * step(0.7, fract(ph * 3.7));
  gl_Position = projectionMatrix * mv;
}`,At=`
${Dt}
attribute vec3 aVel; attribute float aBirth; attribute vec2 aRnd;
uniform float uScale, uSize, uLife;
varying float vA; varying vec3 vCol; varying float vCore;
void main(){
  float age = uTime - aBirth;
  if (age < 0.0 || age > uLife * (0.75 + 0.5 * aRnd.y)) { vA = 0.0; gl_PointSize = 0.0; gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float life = uLife * (0.75 + 0.5 * aRnd.y);
  float u = age / life;
  // drag on the launch velocity (closed form), a slow lift, a little wander, and the moss's wind
  float k = 2.4;
  vec3 p = position + aVel * (1.0 - exp(-k * age)) / k
         + vec3(sin(aRnd.y * 6.28 + age * 2.6) * 0.11 * u, 0.2 * age, cos(aRnd.y * 4.1 + age * 1.9) * 0.06 * u);
  p += windOffset(p) * (1.0 + 4.0 * u);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * aRnd.x * (uScale / max(-mv.z, 0.5)) * (0.45 + 0.55 * (1.0 - u));
  vA = smoothstep(0.0, 0.09, u) * (1.0 - smoothstep(0.4, 1.0, u)) * 0.95;
  vCol = mix(vec3(1.0, 0.86, 0.5), vec3(0.92, 0.95, 0.62), aRnd.y * 0.6);
  vCore = 0.9 * (1.0 - u);
  gl_Position = projectionMatrix * mv;
}`,jt=class{ambient;spray;material;sprayMaterial;N;pos;vel;birth;rnd;head=0;dirty=!1;rng=ye(31249);last=new D(9999,0,0);idle=0;step=new D;constructor(e,t){let n=Math.random,r=t.ambient,i=new Float32Array(r*3),a=new Float32Array(r*4),o=t.box?.min??[-8.5,-3.95,-3.5],s=t.box?.max??[8.5,3.95,4];for(let e=0;e<r;e++)i[e*3]=o[0]+(s[0]-o[0])*n(),i[e*3+1]=(o[1]+s[1])/2+(n()-.5)*(s[1]-o[1]),i[e*3+2]=o[2]+(s[2]-o[2])*n(),a[e*4]=n()*6.283,a[e*4+1]=.25+n()*.9,a[e*4+2]=.4+n()*1.4,a[e*4+3]=.7+1.05*n()**2.2;let c=new T;c.setAttribute(`position`,new j(i,3)),c.setAttribute(`seed`,new j(a,4));let l={transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendSrc:201,blendDst:205};this.material=new F({vertexShader:kt,fragmentShader:Ot,...l,uniforms:{...e,uScale:{value:400},uSize:{value:.022},uAmbient:{value:0},uClimb:{value:s[1]-o[1]}}}),this.ambient=new I(c,this.material),this.ambient.frustumCulled=!1,this.ambient.renderOrder=6,this.N=t.reduced?1:t.spray,this.pos=new Float32Array(this.N*3),this.vel=new Float32Array(this.N*3),this.birth=new Float32Array(this.N).fill(-999),this.rnd=new Float32Array(this.N*2);let u=new T;u.setAttribute(`position`,new j(this.pos,3).setUsage(z)),u.setAttribute(`aVel`,new j(this.vel,3).setUsage(z)),u.setAttribute(`aBirth`,new j(this.birth,1).setUsage(z)),u.setAttribute(`aRnd`,new j(this.rnd,2).setUsage(z)),this.sprayMaterial=new F({vertexShader:At,fragmentShader:Ot,...l,depthTest:!1,uniforms:{uTime:e.uTime,uWind:e.uWind,uScale:{value:400},uSize:{value:.03},uLife:{value:1.9}}}),this.spray=new I(u,this.sprayMaterial),this.spray.frustumCulled=!1,this.spray.renderOrder=7,this.spray.visible=!t.reduced}setScale(e,t){let n=e/(2*Math.tan(t*Math.PI/360));this.material.uniforms.uScale.value=n,this.sprayMaterial.uniforms.uScale.value=n}spawn(e,t,n,r,i){let a=this.rng,o=r,s=this.head;this.head=(this.head+1)%this.N;let c=s*3,l=()=>(a()-.5)*2;this.pos[c]=e.x+l()*.06*o+t.x*.04,this.pos[c+1]=e.y+l()*.06*o+t.y*.04,this.pos[c+2]=e.z+l()*.06*o+t.z*.04;let u=.05+.3*a()**1.4;this.vel[c]=t.x*u+n.x*.1+l()*.18*o,this.vel[c+1]=t.y*u+n.y*.1+(.02+.3*a())*o,this.vel[c+2]=t.z*u+n.z*.1+l()*.13*o,this.birth[s]=i,this.rnd[s*2]=.45+.75*a()**1.6,this.rnd[s*2+1]=a(),this.dirty=!0}emit(e,t,n,r,i,a){if(this.N<=1)return;if(!n||!a){this.last.set(9999,0,0);return}if(this.last.x>9e3){this.last.copy(n);return}let o=n.distanceTo(this.last);if(o>.45){this.last.copy(n),this.spawn(n,r,i,1,t);return}let s=Math.min(8,Math.floor(o/.04));for(let e=1;e<=s;e++)this.rng()<.3||(this.step.lerpVectors(this.last,n,e/s),this.spawn(this.step,r,i,1,t));s>0?(this.last.copy(n),this.idle=0):(this.idle+=e,this.idle>.38&&(this.spawn(n,r,i,.8,t),this.idle=0))}burst(e,t,n){if(!(this.N<=1))for(let r=0;r<12;r++)this.spawn(e,t,new D,1.8,n)}flush(){if(!this.dirty)return;let e=this.spray.geometry;for(let t of[`position`,`aVel`,`aBirth`,`aRnd`])e.getAttribute(t).needsUpdate=!0;this.dirty=!1}alive(e){let t=0,n=this.sprayMaterial.uniforms.uLife.value;for(let r=0;r<this.N;r++){let i=e-this.birth[r];i>=0&&i<=n*1.25&&t++}return t}dispose(){this.ambient.geometry.dispose(),this.spray.geometry.dispose(),this.material.dispose(),this.sprayMaterial.dispose()}},Mt=420,Nt=1.6,Pt=`
attribute float aBirth; attribute float aSize;
uniform float uTime, uScale, uSize, uFade;
varying float vA; varying vec3 vCol; varying float vCore;
void main(){
  float age = uTime - aBirth;
  if (age < 0.0 || uFade <= 0.0) { vA = 0.0; gl_PointSize = 0.0; gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  // a breath of drift, so it reads as pollen in air and not as dots on glass
  vec3 p = position + vec3(sin(aBirth * 13.0 + age * 1.3), sin(aBirth * 7.0 + age * 1.1) + 0.6 * age, 0.0) * 0.012;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * aSize * (uScale / max(-mv.z, 0.5));
  vA = smoothstep(0.0, 0.12, age) * uFade;
  vCol = vec3(1.0, 0.9, 0.58);
  vCore = 0.9;
  gl_Position = projectionMatrix * mv;
}`,Ft=class{points;pos=new Float32Array(Mt*3);birth=new Float32Array(Mt).fill(-999);size=new Float32Array(Mt);material;head=0;dirty=!1;since=1/0;constructor(e){let t=new T;t.setAttribute(`position`,new j(this.pos,3).setUsage(z)),t.setAttribute(`aBirth`,new j(this.birth,1).setUsage(z)),t.setAttribute(`aSize`,new j(this.size,1).setUsage(z)),this.material=new F({vertexShader:Pt,fragmentShader:Ot,transparent:!0,depthWrite:!1,depthTest:!1,blending:5,blendSrc:201,blendDst:205,uniforms:{uTime:e,uScale:{value:400},uSize:{value:.046},uFade:{value:0}}}),this.points=new I(t,this.material),this.points.frustumCulled=!1,this.points.renderOrder=7}setScale(e,t){this.material.uniforms.uScale.value=e/(2*Math.tan(t*Math.PI/360))}lay(e,t){let n=this.head;this.head=(this.head+1)%Mt,this.pos[n*3]=e.x,this.pos[n*3+1]=e.y,this.pos[n*3+2]=e.z,this.birth[n]=t,this.size[n]=.75+.5*Math.abs(Math.sin(t*91.7+n)),this.since=0,this.dirty=!0}update(e){this.since+=e;let t=this.since<1.6?1:Math.max(0,1-(this.since-Nt)/.8);if(this.material.uniforms.uFade.value=t,t<=0&&this.birth[0]!==-999&&(this.birth.fill(-999),this.head=0,this.dirty=!0),!this.dirty)return;let n=this.points.geometry;for(let e of[`position`,`aBirth`,`aSize`])n.getAttribute(e).needsUpdate=!0;this.dirty=!1}dispose(){this.points.geometry.dispose(),this.material.dispose()}},It=[1.5,1.25,1],Lt=class{startDpr;samples=[];step=0;cooldown=0;budget;constructor(e,t=19){this.startDpr=e,this.budget=t,this.step=Math.max(0,It.findIndex(t=>t<=e+1e-6))}get dpr(){return Math.min(this.startDpr,It[this.step])}sample(e,t){if(!t||e>250)return null;if(this.cooldown>0)return this.cooldown--,null;if(this.samples.push(e),this.samples.length<90)return null;let n=this.samples.slice().sort((e,t)=>e-t),r=n[n.length>>1];return this.samples=[],r>this.budget&&this.step<It.length-1?(this.step++,this.cooldown=60,this.dpr):null}},Rt=`varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,zt=`
${q}
uniform sampler2D uDepth;
uniform mat4 uInvProj, uCamWorld;
uniform vec3 uCamPos, uSunDir, uSunCol, uBoxMin, uBoxMax;
uniform float uShafts, uShaftG, uAtmos, uTime;
varying vec2 vUv;
float hg(float c, float g) { float g2 = g * g; return (1.0 - g2) / pow(1.0 + g2 - 2.0 * g * c, 1.5); }
void main() {
  if (uShafts * uAtmos < 1e-4) { gl_FragColor = vec4(0.0); return; }
  float d = texture2D(uDepth, vUv).r;
  vec4 vp = uInvProj * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  vp /= vp.w;
  vec3 wp = (uCamWorld * vec4(vp.xyz, 1.0)).xyz;
  vec3 ro = uCamPos;
  vec3 rd = wp - ro;
  float tMax = length(rd);
  rd /= tMax;
  // only the air inside the shadow map's box can be lit or shaded truthfully
  vec3 inv = 1.0 / rd;
  vec3 t0 = (uBoxMin - ro) * inv, t1 = (uBoxMax - ro) * inv;
  vec3 tn3 = min(t0, t1), tf3 = max(t0, t1);
  float tn = max(max(tn3.x, tn3.y), max(tn3.z, 0.0));
  float tf = min(min(tf3.x, tf3.y), min(tf3.z, tMax));
  if (tf <= tn) { gl_FragColor = vec4(0.0); return; }
  const int N = 28;
  float dt = (tf - tn) / float(N);
  float j = ign(gl_FragCoord.xy);
  float acc = 0.0;
  for (int i = 0; i < N; i++) {
    float t = tn + (float(i) + j) * dt;
    vec3 p = ro + rd * t;
    vec3 c = shadowCoord(p);
    float vis = shadowInside(c) ? texture(uShadowMap, vec3(c.xy, c.z - uShadowBias)) : 1.0;
    // the air is not uniform: slow banks of denser haze drift through it (cheap
    // crossed sines — this runs ~20M times a frame), thinning upward
    float dens = 0.75 + 0.25 * sin(p.x * 0.61 + uTime * 0.05) * sin(p.z * 0.47 - uTime * 0.04 + p.y * 0.3)
               + 0.12 * sin(p.x * 1.7 - p.y * 1.3 + uTime * 0.07);
    dens *= 1.0 - 0.35 * smoothstep(-2.0, 5.0, p.y);
    vec3 e = min(p - uBoxMin, uBoxMax - p);
    dens *= smoothstep(0.0, 1.6, min(min(e.x, e.y), e.z));
    // there is little air between the lens and a branch right in front of it
    dens *= smoothstep(8.0, 16.0, t);
    acc += vis * max(dens, 0.0);
  }
  acc *= dt;
  float phase = hg(dot(rd, uSunDir), uShaftG);
  vec3 col = uSunCol * acc * phase * uShafts * uAtmos * 0.0105;
  gl_FragColor = vec4(col, 1.0);
}
`,Bt=`
uniform sampler2D uSrc;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec3 acc = vec3(0.0);
  float w = 0.0;
  for (int i = -2; i <= 2; i++) for (int k = -2; k <= 2; k++) {
    float wt = 1.0 / (1.0 + float(i * i + k * k));
    acc += texture2D(uSrc, vUv + vec2(float(i), float(k)) * uTexel * 1.2).rgb * wt;
    w += wt;
  }
  gl_FragColor = vec4(acc / w, 1.0);
}
`,Vt=class{march;blur;marchMat;blurMat;scene=new k;base;quad;cam=new C(-1,1,1,-1,0,1);constructor(e,t){let n={type:ne,depthBuffer:!1,minFilter:l,magFilter:l};this.march=new c(2,2,n),this.blur=new c(2,2,n);let r=t.center,i=t.half;this.base={min:r[1]-i[1],max:r[1]+i[1]},this.marchMat=new F({vertexShader:Rt,fragmentShader:zt,depthTest:!1,depthWrite:!1,uniforms:{...e,uDepth:{value:null},uInvProj:{value:new u},uCamWorld:{value:new u},uCamPos:{value:new D},uBoxMin:{value:new D(r[0]-i[0],r[1]-i[1],r[2]-i[2])},uBoxMax:{value:new D(r[0]+i[0],r[1]+i[1],r[2]+i[2])}}}),this.blurMat=new F({vertexShader:Rt,fragmentShader:Bt,depthTest:!1,depthWrite:!1,uniforms:{uSrc:{value:this.march.texture},uTexel:{value:new V(1,1)}}}),this.quad=new b(new A(2,2),this.marchMat),this.quad.frustumCulled=!1,this.scene.add(this.quad)}get texture(){return this.blur.texture}follow(e){let t=this.marchMat.uniforms;t.uBoxMin.value.y=this.base.min+e,t.uBoxMax.value.y=this.base.max+e}setSize(e,t){let n=Math.max(1,Math.round(e/2)),r=Math.max(1,Math.round(t/2));this.march.setSize(n,r),this.blur.setSize(n,r),this.blurMat.uniforms.uTexel.value.set(1/n,1/r)}render(e,t,n){let r=this.marchMat.uniforms;r.uDepth.value=n,r.uInvProj.value.copy(t.projectionMatrixInverse),r.uCamWorld.value.copy(t.matrixWorld),r.uCamPos.value.setFromMatrixPosition(t.matrixWorld);let i=e.getRenderTarget();this.quad.material=this.marchMat,e.setRenderTarget(this.march),e.render(this.scene,this.cam),this.quad.material=this.blurMat,e.setRenderTarget(this.blur),e.render(this.scene,this.cam),e.setRenderTarget(i)}dispose(){this.march.dispose(),this.blur.dispose(),this.marchMat.dispose(),this.blurMat.dispose(),this.quad.geometry.dispose()}},Ht=`
// a hanging chain from its anchor: s units down a vine of length len
vec3 vinePos(vec3 anchor, float s, float len, float seed) {
  float u = clamp(s / max(len, 1e-3), 0.0, 1.0);
  float w = 1.0 / sqrt(max(len, 0.2));
  float ph = seed * 6.283;
  float gs = gustAt(anchor);
  // the swing travels down: phase lags with distance from the anchor
  float lag = s * 1.15;
  vec3 swing = vec3(sin(uTime * 1.05 * w + ph - lag) + 0.35 * sin(uTime * 2.3 * w + ph * 2.1 - lag * 1.6),
                    0.0,
                    0.6 * sin(uTime * 0.83 * w + ph * 1.7 - lag * 0.8));
  vec3 p = anchor + vec3(0.0, -s, 0.0);
  p += swing * (0.05 + 0.07 * gs) * len * u * u;
  // the breeze leans the whole vine downwind, more toward the free end
  p += vec3(0.32, 0.0, 0.12) * gs * 0.07 * len * u * u;
  // never plumb-straight: a slow natural curve, and the chain lifts slightly as it swings
  p.x += sin(seed * 13.0 + u * 2.2) * 0.07 * u * len;
  p.z += cos(seed * 7.0 + u * 1.7) * 0.05 * u * len;
  p.y += dot(swing.xz, swing.xz) * 0.006 * len * u;
  return p;
}
`,Ut=`
${J}
${Y}
${Ht}
attribute vec3 iPos;
attribute vec4 iQuat;
attribute vec4 iSize;   // length, width ratio, fold, curl
attribute vec4 iVine;   // s, vine length, vine seed, mode
attribute vec2 iMisc;   // tone, flutter phase
uniform float uLeafGrowLag;
varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying float vTone; varying float vGrow;
vec3 qrot(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main(){
  vUv = uv; vTone = iMisc.x;
  // leaf frame: y along the midrib (0 at the stalk), x across, z the face normal
  float y = position.y, x = position.x * iSize.y;
  float halfW = position.x;
  vec3 q = vec3(x, y, 0.0) * iSize.x;
  // fold along the midrib, and the blade curls back toward its tip
  q.z += abs(halfW) * iSize.z * iSize.x * 0.35;
  q.z -= y * y * iSize.w * iSize.x * 0.5;
  vec3 anchor = iPos;
  vec3 base = anchor;
  float onVine = step(0.5, iVine.w);
  if (onVine > 0.5) base = vinePos(anchor, iVine.x, iVine.y, iVine.z);
  float g = grown(onVine > 0.5 ? anchor : base, uLag.y + uLeafGrowLag + iVine.x * 0.6, 1.2);
  vGrow = g;
  // flutter about the stalk: light leaves quickly, scaled by the passing gust
  float gs = gustAt(base);
  float fl = sin(uTime * (3.1 + 1.7 * iMisc.x) + iMisc.y) * 0.22 * gs + sin(uTime * 7.3 + iMisc.y * 3.0) * 0.05 * gs;
  float c = cos(fl * y), s = sin(fl * y);
  q = vec3(q.x * c - q.z * s, q.y, q.x * s + q.z * c);
  q *= g;
  vec3 local = qrot(iQuat, q);
  vec3 p = base + local + windOffset(base) * (onVine > 0.5 ? 0.6 : 1.4);
  vN = normalize(qrot(iQuat, vec3(-s, 0.0, c) + vec3(sign(halfW) * iSize.z * 0.35, 0.0, 0.0)));
  vW = p;
  gl_Position = g <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`,Wt=`
${We}
${H}
${q}
uniform vec3 uLeafA, uLeafB, uLeafTrans;
varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying float vTone; varying float vGrow;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  // the side we see
  if (dot(N, V) < 0.0) N = -N;
  float y = vUv.y, x = vUv.x * 2.0 - 1.0;
  // midrib and paired lateral veins
  float mid = 1.0 - smoothstep(0.0, 0.06, abs(x));
  float lat = 1.0 - smoothstep(0.0, 0.12, abs(fract(y * 7.0 - abs(x) * 1.6) - 0.5));
  float vein = max(mid, lat * 0.55) * smoothstep(0.02, 0.15, y);
  vec3 albedo = mix(uLeafA, uLeafB, vTone);
  albedo *= 0.88 + 0.24 * gnoise(vUv * vec2(6.0, 9.0) + vTone * 20.0);
  // the tip is younger and a little paler
  albedo = mix(albedo, albedo * vec3(1.15, 1.12, 0.8), smoothstep(0.6, 1.0, y) * 0.4);
  float sun = sunVis(vW + N * 0.006);
  vec3 lit = litSurface(N, albedo * (1.0 - vein * 0.12), 0.85, sun);
  // translucency: light entering the far face, scattered toward the viewer
  float back = max(-dot(N, KEY_DIR), 0.0);
  float fwd = pow(max(dot(V, -KEY_DIR), 0.0), 2.0);
  float thin = 1.0 - vein * 0.55;
  lit += uLeafTrans * KEY_COL * back * (0.25 + 0.75 * fwd) * thin * sun * directMask();
  // a waxy glint where the sun mirrors off the face
  lit += KEY_COL * pow(max(dot(reflect(-KEY_DIR, N), V), 0.0), 40.0) * 0.06 * sun * directMask();
  // freshly grown leaves are pale for a moment
  lit = mix(lit, lit * vec3(1.2, 1.2, 1.0), (1.0 - vGrow) * 0.5);
  gl_FragColor = vec4(aerial(lit, vW), 1.0);
}
`,Gt=`
${J}
${Y}
${Ht}
attribute vec3 iPos;
attribute vec4 iMisc;  // length, seed, width, kind
varying vec3 vW; varying float vU; varying float vKind; varying vec3 vSide; varying float vGrow; varying float vSeed;
void main(){
  float u = uv.y;
  vU = u; vKind = iMisc.w; vSeed = iMisc.y;
  float g = grown(iPos, uLag.y + 0.8, 1.6);
  vGrow = g;
  // strands and vines lengthen downward as they grow in
  float len = iMisc.x * g;
  float s = u * len;
  vec3 p = vinePos(iPos, s, iMisc.x, iMisc.y);
  vec3 p2 = vinePos(iPos, s + 0.02, iMisc.x, iMisc.y);
  // hanging moss is crimped: small kinks along the strand
  if (iMisc.w < 0.5) {
    float k = iMisc.y * 40.0;
    p += vec3(sin(s * 23.0 + k), 0.0, cos(s * 19.0 + k * 1.3)) * 0.012 * u;
  }
  vec3 tang = normalize(p2 - p + vec3(0.0, -1e-4, 0.0));
  vec3 V = normalize(cameraPosition - p);
  vec3 side = normalize(cross(tang, V));
  vSide = side;
  float w = iMisc.z * (1.0 - 0.55 * u) * g;
  p += side * position.x * w;
  vW = p;
  gl_Position = g <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`,Kt=`
${H}
${q}
uniform vec3 uStrandCol, uStemCol;
varying vec3 vW; varying float vU; varying float vKind; varying vec3 vSide; varying float vGrow; varying float vSeed;
void main(){
  vec3 V = normalize(cameraPosition - vW);
  // a thin cylinder: its normal turns from the side toward the viewer
  vec3 N = normalize(V + vSide * 0.0);
  vec3 albedo = vKind > 0.5 ? uStemCol : uStrandCol * (0.8 + 0.4 * fract(vSeed * 7.13));
  // older, paler toward the free end
  albedo = mix(albedo, albedo * vec3(1.2, 1.18, 1.0), vU * 0.35);
  float sun = sunVis(vW);
  vec3 lit = litSurface(normalize(N + vec3(0.0, 0.4, 0.0)), albedo, 0.8, sun);
  // thin fibres light up when the sun is behind them
  lit += albedo * vec3(1.2, 1.25, 0.8) * KEY_COL * pow(max(dot(V, -KEY_DIR), 0.0), 2.4) * 0.9 * sun * directMask();
  gl_FragColor = vec4(aerial(lit, vW), 1.0);
}
`,qt={leafA:[.07,.13,.025],leafB:[.17,.25,.05],trans:[.42,.52,.08],strand:[.2,.26,.1],stem:[.09,.1,.05]};function Jt(){let e=[],t=[],n=[];for(let n=0;n<=8;n++){let r=n/8,i=.5*Math.sin(Math.PI*r**.72)**.85;e.push(-i,r,0,0,r,0,i,r,0),t.push(0,r,.5,r,1,r)}for(let e=0;e<8;e++){let t=e*3;n.push(t,t+3,t+1,t+1,t+3,t+4,t+1,t+4,t+2,t+2,t+4,t+5)}let r=new M;return r.setAttribute(`position`,new R(e,3)),r.setAttribute(`uv`,new R(t,2)),r.setIndex(n),r}function Yt(e){let t=[],n=[],r=[];for(let r=0;r<=e;r++){let i=r/e;t.push(-1,0,0,1,0,0),n.push(0,i,1,i)}for(let t=0;t<e;t++){let e=t*2;r.push(e,e+1,e+2,e+1,e+3,e+2)}let i=new M;return i.setAttribute(`position`,new R(t,3)),i.setAttribute(`uv`,new R(n,2)),i.setIndex(r),i}var Xt=class{group=new m;disposables=[];counts={leaves:0,canopy:0,strands:0};tint={leafA:{value:new D},leafB:{value:new D},trans:{value:new D},strand:{value:new D},stem:{value:new D}};setLook(e=qt){this.tint.leafA.value.set(...e.leafA),this.tint.leafB.value.set(...e.leafB),this.tint.trans.value.set(...e.trans),this.tint.strand.value.set(...e.strand),this.tint.stem.value.set(...e.stem)}constructor(e,t,n=qt){this.setLook(n);let r={...t,uLeafA:this.tint.leafA,uLeafB:this.tint.leafB,uLeafTrans:this.tint.trans,uLeafGrowLag:{value:.9}},i=new F({vertexShader:Ut,fragmentShader:Wt,uniforms:r,side:2}),a=K(i);this.disposables.push(i,a);let s=this.leafMesh(e.leaves,i);s&&(s.userData.depthMat=a,s.userData.caster=`leaf`,this.group.add(s),this.counts.leaves=e.leaves.count);let c=this.leafMesh(e.canopy,i);if(c&&(c.userData.depthMat=a,c.userData.caster=`canopy`,c.userData.shadowOnly=!0,c.visible=!1,this.group.add(c),this.counts.canopy=e.canopy.count),e.strands.count){let n=Yt(16);n.setAttribute(`iPos`,new o(e.strands.pos,3)),n.setAttribute(`iMisc`,new o(e.strands.misc,4)),n.instanceCount=e.strands.count;let r=new F({vertexShader:Gt,fragmentShader:Kt,side:2,uniforms:{...t,uStrandCol:this.tint.strand,uStemCol:this.tint.stem}}),i=K(r),a=new b(n,r);a.frustumCulled=!1,a.userData.depthMat=i,a.userData.caster=`strand`,this.group.add(a),this.disposables.push(n,r,i),this.counts.strands=e.strands.count}}leafMesh(e,t){if(!e.count)return null;let n=Jt();n.setAttribute(`iPos`,new o(e.pos,3)),n.setAttribute(`iQuat`,new o(e.quat,4)),n.setAttribute(`iSize`,new o(e.size,4)),n.setAttribute(`iVine`,new o(e.vine,4)),n.setAttribute(`iMisc`,new o(e.misc,2)),n.instanceCount=e.count;let r=new b(n,t);return r.frustumCulled=!1,this.disposables.push(n),r}dispose(){for(let e of this.disposables)e.dispose()}},Zt=.42,Qt=.045,$t=.06,en=1.1,tn=.55,nn=18,rn=3,an=.11,on=.03,sn=7,cn=2,ln=58,un=6;function Q(e,t){let n=Math.floor(e),r=e-n,i=e=>{let n=Math.sin((e+t*7.13)*127.1+t*311.7)*43758.5453;return(n-Math.floor(n))*2-1},a=r*r*(3-2*r);return i(n)*(1-a)+i(n+1)*a}function dn(e,t,n,r,i,a){let o=Math.max(0,Math.min(e.S-1,Math.floor(r))),s=(i%e.R+e.R)%e.R,c=Math.min(e.R-1,Math.floor(s)),l=Math.max(0,Math.min(1,r-o)),u=s-c,d=e.R+1,f=o*d+c,p=f+1,m=f+d,h=m+1;for(let e=0;e<n;e++)a[e]=(t[f*n+e]*(1-u)+t[p*n+e]*u)*(1-l)+(t[m*n+e]*(1-u)+t[h*n+e]*u)*l}function fn(e){let t=e.R+1,n=new Float32Array((e.S+1)*t),r=0;for(let t=0;t<n.length;t++)r+=e.swell[t];r/=n.length;for(let i=0;i<=e.S;i+=1)for(let a=0;a<=e.R;a+=1){let o=0,s=0;for(let n=-18;n<=nn;n+=3){let r=Math.max(0,Math.min(e.S,i+n));for(let n=-3;n<=rn;n+=1)o+=e.swell[r*t+((a+n)%e.R+e.R)%e.R],s+=1}n[i*t+a]=o/s-r}return n}function pn(e){let t=e.R+1,n=new Float32Array(e.S+1),r=Math.floor(e.R/2);for(let i=1;i<=e.S;i+=1){let a=(i-1)*t*3,o=i*t*3,s=0;for(let t of[0,r])s+=Math.hypot(e.pos[o+t*3]-e.pos[a+t*3],e.pos[o+t*3+1]-e.pos[a+t*3+1],e.pos[o+t*3+2]-e.pos[a+t*3+2]);n[i]=n[i-1]+s/2}return n}function mn(e,t=sn,n=cn){let r=e;for(let e=0;e<n;e+=1){let e=r;r=e.map((n,r)=>{let i=Math.min(t,r,e.length-1-r),a=[0,0,0];for(let t=r-i;t<=r+i;t+=1)for(let n=0;n<3;n+=1)a[n]+=e[t][n];return a.map(e=>e/(2*i+1))})}return r}function hn(e,t,n){let r=e.R+1,i=new Float64Array(e.R);for(let t=0;t<e.R;t+=1)for(let n=0;n<=e.S;n+=4)i[t]+=Math.max(0,e.shade[(n*r+t)*4]-Zt);let a=i.reduce((e,t)=>e+t,0);return a<=0?[]:Array.from({length:t},(r,o)=>{let s=(o+.5+Q(o*.73,n)*.42)/t*a,c=0;for(let t=0;t<e.R;t+=1){if(c+i[t]>=s)return(t+(s-c)/(i[t]||1))/e.R;c+=i[t]}return 1})}function gn(e,t=ln,n=un){let r=Math.cos(t*Math.PI/180),i=[];for(let t=n;t<e.length-n;t+=1){let a=e[t],o=e[t-n],s=e[t+n],c=[a[0]-o[0],a[1]-o[1],a[2]-o[2]],l=[s[0]-a[0],s[1]-a[1],s[2]-a[2]],u=Math.hypot(...c)*Math.hypot(...l)||1;(c[0]*l[0]+c[1]*l[1]+c[2]*l[2])/u<r&&(!i.length||t-i[i.length-1]>n)&&i.push(t)}return i}function _n(e,t){if(e.length<4)return[];let n=mn(e.map(e=>e.p)),r=[0,...gn(n),e.length],i=[];for(let a=0;a<r.length-1;a+=1){let o=vn(e.slice(r[a],r[a+1]),n.slice(r[a],r[a+1]),t);o&&i.push(o)}return i}function vn(e,t,n){let r=e.length;if(r<4)return null;let i=new Float32Array(r);for(let e=1;e<r;e+=1){let n=t[e-1],r=t[e];i[e]=i[e-1]+Math.hypot(r[0]-n[0],r[1]-n[1],r[2]-n[2])}let a=i[r-1];if(a<n)return null;let o={points:new Float32Array(r*3),normals:new Float32Array(r*3),field:new Float32Array(r*2),along:new Float32Array(r),weight:new Float32Array(r),length:a};return e.forEach((e,n)=>{o.points.set(t[n],n*3),o.normals.set(e.n,n*3),o.field.set([e.u,e.v],n*2),o.along[n]=i[n]/a;let r=Math.min(i[n],a-i[n])/tn,s=Math.min(1,r),c=Math.min(1,(e.cover-Zt)/.25);o.weight[n]=s*s*(3-2*s)*Math.max(0,c)}),o}function yn(e,t){let n=t.step??Qt,r=t.lift??$t,i=t.minLength??en,a=fn(e),o=pn(e),s=o[e.S],c=[],l=[0,0,0],u=[0,0,0],d=[0,0,0,0],f=[0],p=hn(e,t.strands,t.seed);for(let m=0;m<p.length;m+=1){let h=t.seed+m*13.7,g=p[m],_=Q(m*1.9,h)*4,v=[],y=g,b=0,x=()=>{c.push(..._n(v,i)),v=[]};for(let t=0;t<=s;t+=n){for(;b<e.S-1&&o[b+1]<t;)b+=1;let i=o[b+1]-o[b]||1,s=b+Math.min(1,(t-o[b])/i);dn(e,a,1,s,y*e.R,f);let c=g+Q(t*.32,h)*on+Q(t*.91,h+3)*on*.4-f[0]*an;y+=(c-y)*Math.min(1,n*5),dn(e,e.shade,4,s,y*e.R,d);let p=Q(t*.17+_,h+9)>.66;if(d[0]<Zt||p){x();continue}dn(e,e.pos,3,s,y*e.R,l),dn(e,e.nrm,3,s,y*e.R,u);let m=Math.hypot(u[0],u[1],u[2])||1,S=u[0]/m,C=u[1]/m,w=u[2]/m;v.push({p:[l[0]+S*r,l[1]+C*r,l[2]+w*r],n:[S,C,w],u:(y%1+1)%1,v:s/e.S,cover:d[0]})}x()}return c}var bn=[{name:`near-0`,strands:13,seed:11},{name:`near-1`,strands:11,seed:23},{name:`near-2`,strands:7,seed:37},{name:`far-0`,strands:15,seed:41}],xn=6,Sn=.7,Cn=1.05,wn=.35,Tn=`
attribute vec3 aPrev, aNext, aNrm;
attribute vec4 aLine; // side, strength, along, delay
attribute vec2 aFuv;
attribute float aWidth;
uniform sampler2D uField;
uniform vec2 uRes;
uniform float uDpr, uReveal, uBias;
varying float vDist, vHalf, vAlpha;

vec3 brushed(vec3 p) {
  vec4 f = texture2D(uField, aFuv);
  vec3 push = f.xyz - aNrm * dot(f.xyz, aNrm);
  return p + push * 0.09 - aNrm * clamp(f.w, 0.0, 0.8) * 0.05;
}
vec4 toClip(vec3 p) {
  // drawn just proud of the pile, so stray hairs do not chew the line
  vec3 toCam = normalize(cameraPosition - p);
  return projectionMatrix * viewMatrix * vec4(p + toCam * uBias, 1.0);
}
void main() {
  vec3 p = brushed(position);
  vec4 c = toClip(p), a = toClip(brushed(aPrev)), b = toClip(brushed(aNext));
  vec2 sc = c.xy / c.w * uRes, sa = a.xy / a.w * uRes, sb = b.xy / b.w * uRes;
  vec2 dir = sb - sa;
  float l = length(dir);
  dir = l > 1e-4 ? dir / l : vec2(1.0, 0.0);
  vHalf = aWidth * uDpr * 0.5;
  // one extra pixel of feather each side
  float reach = vHalf + 1.0;
  vDist = aLine.x * reach;
  c.xy += vec2(-dir.y, dir.x) * aLine.x * reach * 2.0 / uRes * c.w;
  gl_Position = c;
  // turned away from the lens, the line thins out before the limb hides it
  float facing = dot(aNrm, normalize(cameraPosition - p));
  float front = aLine.z - (uReveal * (1.0 + ${wn.toFixed(2)}) - aLine.w * ${wn.toFixed(2)});
  vAlpha = aLine.y * smoothstep(0.02, 0.3, facing) * (1.0 - smoothstep(-0.05, 0.0, front));
}`,En=`
uniform vec3 uInk;
uniform float uOpacity;
varying float vDist, vHalf, vAlpha;
void main() {
  float cover = clamp(vHalf + 0.5 - abs(vDist), 0.0, 1.0) * min(1.0, vHalf * 2.0);
  float a = cover * vAlpha * uOpacity;
  if (a < 0.003) discard;
  gl_FragColor = vec4(uInk, a);
}`;function Dn(e,t){let n=e.reduce((e,t)=>e+t.along.length,0),r=new Float32Array(n*6),i=new Float32Array(n*6),a=new Float32Array(n*6),o=new Float32Array(n*6),s=new Float32Array(n*4),c=new Float32Array(n*8),l=new Float32Array(n*2),u=[],d=0;e.forEach((e,n)=>{let f=e.along.length,p=n%xn===0,m=p?.72:.46+.14*Q(n*1.37,t),h=.5+.5*Q(n*2.11,t+5);for(let t=0;t<f;t+=1){let n=Math.max(0,t-1),g=Math.min(f-1,t+1);for(let u=0;u<2;u+=1){let f=d+t*2+u;for(let s=0;s<3;s+=1)r[f*3+s]=e.points[t*3+s],i[f*3+s]=e.points[n*3+s],a[f*3+s]=e.points[g*3+s],o[f*3+s]=e.normals[t*3+s];s[f*2]=e.field[t*2],s[f*2+1]=e.field[t*2+1],c.set([u?1:-1,e.weight[t]*m,e.along[t],h],f*4),l[f]=p?Cn:Sn}if(t<f-1){let e=d+t*2;u.push(e,e+1,e+2,e+1,e+3,e+2)}}d+=f*2});let f=new T;return f.setAttribute(`position`,new j(r,3)),f.setAttribute(`aPrev`,new j(i,3)),f.setAttribute(`aNext`,new j(a,3)),f.setAttribute(`aNrm`,new j(o,3)),f.setAttribute(`aFuv`,new j(s,2)),f.setAttribute(`aLine`,new j(c,4)),f.setAttribute(`aWidth`,new j(l,1)),f.setIndex(u),f}var On=class{group=new m;uniforms={uRes:{value:new V(1,1)},uDpr:{value:1},uReveal:{value:0},uOpacity:{value:1},uBias:{value:.07},uInk:{value:new D(1.02,1,.93)}};samples;runs=[];setInk(e){this.uniforms.uInk.value.set(e[0],e[1],e[2])}constructor(e,t=[1.02,1,.93]){this.uniforms.uInk.value.set(t[0],t[1],t[2]);let n=0;for(let t of bn){let r=e.find(e=>e.name===t.name);if(!r)continue;let i=yn(r.grid,{strands:t.strands,seed:t.seed});if(!i.length)continue;n+=i.reduce((e,t)=>e+t.along.length,0),this.runs.push({limb:t.name,runs:i});let a=new b(Dn(i,t.seed),new F({vertexShader:Tn,fragmentShader:En,transparent:!0,depthWrite:!1,side:2,uniforms:{...this.uniforms,uField:{value:r.field}}}));a.geometry.computeBoundingSphere(),a.renderOrder=9,a.name=`contour:${t.name}`,this.group.add(a)}this.samples=n}setSize(e,t,n){this.uniforms.uRes.value.set(e,t),this.uniforms.uDpr.value=n}update(e,t){this.uniforms.uReveal.value=e,this.uniforms.uOpacity.value=t,this.group.visible=t>.002&&e>0}dispose(){this.group.traverse(e=>{let t=e;t.geometry?.dispose(),t.material?.dispose()})}},kn=.55,An=5,jn=-6,Mn=70,Nn=48,Pn=.05,Fn=-.13,In=new V(.46,-.42),Ln=new V(.2,-.3),Rn=`
varying vec2 vP;
void main() {
  vP = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,zn=`
precision highp float;
uniform vec2 uFocus, uReach;
uniform float uPitch, uDpr, uOpacity;
uniform vec3 uInk;
varying vec2 vP;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
/** coverage of a line of this width (buffer px) at this distance from it (buffer px) */
float line(float d, float w) { return clamp(w + 0.5 - d, 0.0, 1.0) * min(1.0, w * 2.0); }

void main() {
  vec2 g = vP / uPitch;
  vec2 px = max(fwidth(g), vec2(1e-5));
  // an uneven, drifting boundary: the plane has no outline
  vec2 q = (vP - uFocus) / uReach;
  float drift = noise(vP * 0.16 + 3.0) * 0.5 + noise(vP * 0.47) * 0.22;
  float field = 1.0 - smoothstep(0.5, 1.3, length(q) + drift - 0.32);
  if (field <= 0.002) discard;

  vec2 near = abs(fract(g - 0.5) - 0.5) / px;
  vec2 major = abs(fract(g / ${An}.0 - 0.5) - 0.5) * ${An}.0 / px;
  float fine = 0.5 * uDpr, heavy = 0.72 * uDpr;

  // each cell edge dissolves at its own moment near the boundary
  float keepV = smoothstep(0.0, 0.3, field - hash(vec2(floor(g.x + 0.5), floor(g.y))) * 0.42);
  float keepH = smoothstep(0.0, 0.3, field - hash(vec2(floor(g.x), floor(g.y + 0.5)) + 17.0) * 0.42);
  float a = max(line(near.x, fine) * keepV, line(near.y, fine) * keepH) * 0.13;
  a = max(a, max(line(major.x, heavy) * keepV, line(major.y, heavy) * keepH) * 0.24);

  // sparse registration crosses on major intersections
  vec2 cell = floor(g / ${An}.0 + 0.5);
  if (hash(cell + 5.0) > 0.76) {
    vec2 off = abs(g - cell * ${An}.0) / px;
    float arm = 7.0 * uDpr;
    float cross = max(line(off.x, heavy) * step(off.y, arm), line(off.y, heavy) * step(off.x, arm));
    a = max(a, cross * 0.6 * smoothstep(0.2, 0.55, field));
  }

  a *= smoothstep(0.0, 0.34, field) * uOpacity;
  if (a < 0.002) discard;
  gl_FragColor = vec4(uInk, a);
}`,Bn=class{mesh;material;ray=new x;plane=new a;hit=new D;constructor(){this.material=new F({vertexShader:Rn,fragmentShader:zn,transparent:!0,depthWrite:!1,uniforms:{uFocus:{value:new V},uReach:{value:new V(8,6)},uPitch:{value:kn},uDpr:{value:1},uOpacity:{value:0},uInk:{value:new D(.2,.22,.17)}}}),this.mesh=new b(new A(Mn,Nn),this.material),this.mesh.position.set(0,-2,jn),this.mesh.rotation.set(Pn,Fn,0),this.mesh.renderOrder=-4,this.mesh.frustumCulled=!1,this.mesh.name=`drafting-grid`}fit(e,t){this.material.uniforms.uDpr.value=t,this.mesh.updateMatrixWorld();let n=e.aspect>=1;this.ray.setFromCamera(n?In:Ln,e);let r=new D(0,0,1).transformDirection(this.mesh.matrixWorld);if(this.plane.setFromNormalAndCoplanarPoint(r,this.mesh.position),!this.ray.ray.intersectPlane(this.plane,this.hit))return;let i=this.mesh.worldToLocal(this.hit.clone());this.material.uniforms.uFocus.value.set(i.x,i.y);let a=Math.tan(e.fov*Math.PI/360)*e.position.distanceTo(this.hit),o=a*e.aspect;this.material.uniforms.uReach.value.set(Math.max(o*.95,a*.8),a*1.15)}setOpacity(e){this.material.uniforms.uOpacity.value=e,this.mesh.visible=e>.002}dispose(){this.mesh.geometry.dispose(),this.material.dispose()}},Vn=[4.2,6.6],Hn=[5,8.4],Un=[.35,.95],Wn=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Gn=class{reduced;look;contours;grid=new Bn;scrollScreens=0;setLook(e){this.look=e,this.contours.setInk(e.ink)}constructor(e,t,n){this.reduced=t,this.look=n,this.contours=new On(e,n.ink)}setSize(e,t,n,r){this.contours.setSize(e,t,n),this.grid.fit(r,n)}setScroll(e){this.scrollScreens=e}update(e){let t=1-Wn(Un[0],Un[1],this.scrollScreens),n=this.reduced?1:Wn(Vn[0],Vn[1],e),r=this.reduced?1:Math.max(0,Math.min(1,(e-Hn[0])/(Hn[1]-Hn[0])));this.grid.setOpacity(this.look.grid?n*t:0),this.contours.update(r,t*this.look.opacity)}dispose(){this.contours.dispose(),this.grid.dispose()}},$=new Set((new URLSearchParams(location.search).get(`perf`)??``).split(`,`)),Kn={frequency:.8,damping:.85},qn=.034,Jn=.26,Yn={radius:.5,part:1,comb:.46,press:.66,maxBend:1.3,frequency:.42,damping:.62,contactFrequency:7,feather:1},Xn=8,Zn=.9,Qn=.09,$n=`varying vec3 vW; void main() { vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,er=`
uniform float uReveal;
#define NS 48
uniform vec4 uSpheres[NS];
uniform int uCount;
uniform mat4 uInner;
uniform vec4 uBox; // xz bounds of where the form can shade the floor
uniform vec3 uSunDir;
#define KEY uSunDir
varying vec3 vW;
void main() {
  if (vW.x < uBox.x || vW.x > uBox.y || vW.z < uBox.z || vW.z > uBox.w) { gl_FragColor = vec4(1.0); return; }
  float occ = 0.0, vis = 1.0;
  for (int i = 0; i < NS; i++) {
    if (i >= uCount) break;
    vec4 s = uSpheres[i];
    vec3 c = (uInner * vec4(s.xyz, 1.0)).xyz - vW;
    float d = length(c);
    occ += max(c.y / d, 0.0) * (s.w * s.w) / (d * d);
    float t = dot(c, KEY);
    if (t > 0.0) { float dr = sqrt(max(dot(c, c) - t * t, 0.0)); float w = 0.05 + 0.16 * t; vis *= 1.0 - (1.0 - smoothstep(s.w - w, s.w + w, dr)) * 0.5; }
  }
  float shade = mix(1.0, clamp(1.0 - occ * 0.5, 0.0, 1.0), 0.75) * mix(1.0, vis, 0.42);
  // daylight shadow is cool and a little green
  vec3 tint = mix(vec3(0.86, 0.9, 0.84), vec3(1.0), shade);
  vec3 k = mix(shade, 1.0, 0.08) * mix(tint, vec3(1.0), 0.4);
  float fade = exp(-length(vW.xz - vec2(1.0, -0.5)) * 0.14) * uReveal;
  gl_FragColor = vec4(mix(vec3(1.0), k, fade), 1.0);
}`,tr=class{renderer;scene3=new k;rig;limbs=[];pollen;insect;flora;foliage;shadow;shafts;placeholderShadow=null;light;opts;shared;rt;composite=new k;compositeCam=new C(-1,1,1,-1,0,1);cmat;wire;floorMat=null;raycaster=new x;reach;worldBottom;time=0;introTime=0;last=0;running=!1;raf=0;intro;pointer={x:0,y:0};pointerNdc=new V(9,9);pointerInside=!1;lightX=i(-.55);lightY=i(.83);contact={x:0,y:0,z:0,vx:0,vy:0,vz:0,strength:0};contactLimb=-1;hasHit=!1;heartPollen;penLast=null;penStep=new D;butterflyW=new D;butterflyR=new D;hitW=new D;hitNW=new D;hitL=new D;lastL=new D;velL=new D;velW=new D;pressBoost=0;pressed=!1;glass;rim;rimOn=!1;attention=i(0);client={x:-1e4,y:-1e4};frameListeners=[];dirty=!0;fitBlueprint=!0;quality;blueprint=null;frameWatchers=new Set;maxDpr;frames=0;lastFrameMs=0;stats={brush:0,render:0};constructor(n){this.opts=n;let{scene:r,world:i}=n;this.renderer=new e({canvas:n.canvas,antialias:!1,alpha:!1,powerPreference:`high-performance`,preserveDrawingBuffer:n.manual}),this.renderer.outputColorSpace=v,this.renderer.toneMapping=0;let a=this.renderer.extensions;if(!a.has(`EXT_color_buffer_float`)&&!a.has(`EXT_color_buffer_half_float`))throw Error(`Half-float render targets are not supported`);let s=a.has(`OES_texture_float_linear`);this.rig=new Ne(r),this.scene3.add(this.rig.pivot);let c=this.rig.inner,d=r.look;this.light={...d.light};let m=n.maxDpr<1.2;this.shadow=d.shadow?new He(m?Math.min(1024,d.shadow.size):d.shadow.size,d.shadow.box):null,this.shadow||(this.placeholderShadow=new He(4,{center:[0,0,0],half:[1,1,1]}),this.placeholderShadow.clear(this.renderer));let g=d.backdrop,_=d.mossRamp??de;this.shared={...pe(this.light),...Ue(this.shadow,this.placeholderShadow??void 0),uShafts:{value:this.light.shafts},uShaftG:{value:this.light.shaftAniso},uAtmos:{value:+!!n.reducedMotion},uMossShadow:{value:+!$.has(`nomossshadow`)},uBloom:{value:Array.from({length:Xn},()=>new B(0,-1e4,0,0))},uBloomR:{value:.55},uBloomOn:{value:0},uBeat:{value:new B(0,-1e4,0,0)},uWood:{value:+!!d.wood},uMossTint:{value:new D(...d.mossTint??[1,1,1])},uMossDeep:{value:new D(..._.deep)},uMossMid:{value:new D(..._.mid)},uMossTip:{value:new D(..._.tip)},uMossTipHi:{value:new D(..._.tipHi)},uVig:{value:g.vignette??1},uGridCell:{value:0},uGridDraw:{value:1},uGridEvery:{value:g.grid?.every??5},uGridPx:{value:1},uGridMinor:{value:new D(...g.grid?.minor??[1,1,1])},uGridMajor:{value:new D(...g.grid?.major??[1,1,1])},uBlush:{value:new D(...d.flowerBlush??[1,.86,.92])},uWoodLight:{value:new D(...d.wood?.light??[.6,.56,.47])},uWoodDark:{value:new D(...d.wood?.dark??[.4,.36,.29])},uWoodCrack:{value:new D(...d.wood?.crack??[.22,.19,.15])},uSkyTop:{value:new D(...g.top)},uSkyBottom:{value:new D(...g.bottom)},uGlow:{value:new D(...g.glow)},uGlowCol:{value:new D(...g.glowCol)},uDapple:{value:g.dapple},uTime:{value:0},uWind:{value:+!n.reducedMotion},uHazeFit:{value:1},uRes:{value:new V(1,1)},uScanO:{value:new D(...r.scanOrigin)},uScanR:{value:0},uScanOn:{value:+!n.reducedMotion},uLag:{value:new D(...Fe)},uWire:{value:0},uWireCage:{value:new D(...d.wire?.cage??[0,.44,.46])},uWireFront:{value:new D(...d.wire?.front??[.12,1,.92])},uWingWhite:{value:+(d.butterfly===`white`)},uReveal:{value:+!!n.reducedMotion},uDebug:{value:Number(new URLSearchParams(location.search).get(`debug`))||0}};let x=new b(new A(2,2),new F({vertexShader:Ke,fragmentShader:qe,uniforms:this.shared,depthWrite:!1,depthTest:!1}));if(x.frustumCulled=!1,x.renderOrder=-10,this.scene3.add(x),r.floorY!==null){let e=i.spheres,t=Array.from({length:e.length/4},(e,t)=>t).sort((t,n)=>e[t*4+1]-e[n*4+1]).slice(0,48),n=t.map(t=>new B(e[t*4],e[t*4+1],e[t*4+2],e[t*4+3]));for(;n.length<48;)n.push(new B(0,-100,0,0));let{min:a,max:o}=i.bounds;this.floorMat=new F({vertexShader:$n,fragmentShader:er,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,uniforms:{...this.shared,uSpheres:{value:n},uCount:{value:Math.min(48,t.length)},uInner:{value:new u},uBox:{value:new B(a[0]-3,o[0]+5,a[2]-4,o[2]+3)}}});let s=new b(new A(40,40),this.floorMat);s.rotation.x=-Math.PI/2,s.position.y=r.floorY,s.renderOrder=-5,this.scene3.add(s)}let C=[];for(let e of i.limbs){let r=new T;r.setAttribute(`position`,new j(e.pos,3)),r.setAttribute(`normal`,new j(e.nrm,3)),r.setAttribute(`aRawN`,new j(e.rawNrm,3)),r.setAttribute(`aSwell`,new j(e.swell,1)),r.setAttribute(`aShade`,new j(e.shade,4)),r.setAttribute(`aUv`,new j(e.uv,2)),r.setAttribute(`aTan`,new j(e.tan,3)),r.setIndex(new j(e.index,1));let i=new F({vertexShader:Je,fragmentShader:Ye,uniforms:this.shared,side:2}),a=new b(r,i);r.computeBoundingSphere(),this.shadow&&(a.userData.depthMat=K(i),a.userData.caster=`shell`),a.renderOrder=2,c.add(a);let u=new t(e.fieldW,e.fieldH,e.fieldPos,e.fieldNrm,void 0,7+this.limbs.length);u.setTuning(Yn),n.reducedMotion&&u.setTuning({damping:1,frequency:1.6});let d=new w(u.disp,e.fieldW,e.fieldH,ie,y);d.wrapS=e.fieldNearest?re:p,d.wrapT=e.closed?p:re,d.magFilter=d.minFilter=s&&!e.fieldNearest?l:f,d.needsUpdate=!0;let m=new M,h=[],g=[],_=[];for(let e=0;e<=3;e++){let t=e/3,n=.5*(1-t*t);h.push(-n,t,0,n,t,0),g.push(0,t,1,t)}h[h.length-6]=0,h[h.length-3]=0;for(let e=0;e<3;e++){let t=e*2;_.push(t,t+1,t+2,t+1,t+3,t+2)}m.setAttribute(`position`,new R(h,3)),m.setAttribute(`uv`,new R(g,2)),m.setIndex(_),m.setAttribute(`offset`,new o(e.bOffset,3)),m.setAttribute(`nrm`,new o(e.bNrm,3)),m.setAttribute(`rnd`,new o(e.bRnd,4)),m.setAttribute(`aAux`,new o(e.bAux,4)),m.setAttribute(`aFuv`,new o(e.bFuv,2)),m.setAttribute(`aShape`,new o(e.bShape,2)),m.instanceCount=e.blades,r.boundingSphere&&(m.boundingSphere=new oe(r.boundingSphere.center.clone(),r.boundingSphere.radius+.4));let v=new b(m,new F({vertexShader:Xe,fragmentShader:Ze,side:2,uniforms:{...this.shared,uField:{value:d},uPx:{value:.004}}}));v.renderOrder=1,c.add(v);let x=new T;x.setAttribute(`position`,new j(e.proxyPos,3)),x.setAttribute(`normal`,new j(e.proxyNrm,3)),x.setIndex(new j(e.proxyIndex,1)),x.computeBoundingSphere(),x.computeBoundingBox();let E=new b(x,new S({side:2}));E.visible=!1,E.userData.limb=this.limbs.length,c.add(E),this.limbs.push({built:e,field:u,tex:d,proxy:E}),C.push(e.wire),v.material.userData.isMoss=!0}this.flora=new ct(i,this.shared),c.add(this.flora.group),this.foliage=new Xt(i.foliage,this.shared,d.foliage),c.add(this.foliage.group);let{min:E,max:O}=i.bounds,k=r.flight??{min:[Math.max(E[0],-.6),Math.max(E[1],-1.9),Math.max(E[2],-2.2)],max:[Math.min(O[0],4),Math.min(O[1],1.9),Math.min(O[2],2.4)]};this.insect=n.reducedMotion?null:new Et({perches:i.perches,openings:r.openings,spheres:i.spheres,bounds:k,keepOutX:r.keepOutX},this.shared),this.insect&&c.add(this.insect.group),this.heartPollen=this.insect?new Ft(this.shared.uTime):null,this.pollen=new jt(this.shared,{ambient:r.dust?.count??3200,spray:520,reduced:n.reducedMotion,box:r.dust}),this.scene3.add(this.pollen.ambient,this.pollen.spray),this.heartPollen&&this.scene3.add(this.heartPollen.points);let ee=C.reduce((e,t)=>e+t.length,0),te=new Float32Array(ee),ne=0;for(let e of C)te.set(e,ne),ne+=e.length;let ae=new T;ae.setAttribute(`position`,new j(te,3)),this.wire=new h(ae,new F({vertexShader:nt,fragmentShader:rt,uniforms:this.shared,transparent:!0,depthWrite:!1,depthTest:!1})),this.wire.frustumCulled=!1,this.wire.renderOrder=8,this.wire.visible=!n.reducedMotion,c.add(this.wire);let N=new D(...r.scanOrigin),P=0;for(let e of[E[0],O[0]])for(let t of[Math.max(E[1],-6),O[1]])for(let n of[E[2],O[2]])P=Math.max(P,N.distanceTo(new D(e,t,n)));this.worldBottom=E[1],this.reach=P,n.blueprint&&(this.blueprint=new Gn(this.limbs.map(e=>({name:e.built.name,grid:e.built,field:e.tex})),n.reducedMotion,d.lines??ue),c.add(this.blueprint.contours.group),this.scene3.add(this.blueprint.grid.mesh)),this.rt=this.makeTarget(2,2),this.shafts=this.shadow&&d.shadow&&this.light.shafts>0?new Vt(this.shared,d.shadow.box):null,this.shadow&&this.shadow.fit(this.shared.uSunDir.value);let se=n.panel;this.rim=n.rimMoss&&!n.reducedMotion?new je(n.rimMoss):null,this.glass=new we(n.glass??(()=>se?[{el:se,material:ce(le)}]:[])),this.cmat=new F({vertexShader:be,fragmentShader:xe,depthTest:!1,depthWrite:!1,uniforms:{uScene:{value:this.rt.texture},uRes:{value:new V(1,1)},uDpr:{value:1},uForm:{value:0},uFlash:{value:0},uVeil:{value:n.veil?.[0]??0},uVeilCol:{value:new D(...d.veil??fe)},uVeilGrid:{value:new D(d.backdrop.grid?.cell??24,d.backdrop.grid?.every??5,+!!d.backdrop.grid)},uVeilMinor:{value:new D(...d.backdrop.grid?.minorSrgb??[1,1,1])},uVeilMajor:{value:new D(...d.backdrop.grid?.majorSrgb??[1,1,1])},uSat:{value:d.grade?.saturation??1},uLight:{value:new V(-.55,.83)},uAttention:{value:0},uExposure:{value:this.light.exposure},uTime:{value:0},uAir:{value:this.shafts?this.shafts.texture:null},uAirOn:{value:+!!this.shafts},...this.glass.uniforms}});let I=new b(new A(2,2),this.cmat);I.frustumCulled=!1,this.composite.add(I),this.maxDpr=n.maxDpr,this.quality=new Lt(n.maxDpr),n.skipIntro&&(this.introTime=30),this.intro=Be(this.introTime,this.reach,n.reducedMotion),this.resize(),this.bindPointer();let L=new URLSearchParams(location.search).get(`view`);L&&ge.includes(L)&&this.setView(L)}makeTarget(e,t){let n=new E(e,t,ee);return new c(e,t,{type:ne,samples:4,depthBuffer:!0,depthTexture:n,minFilter:l,magFilter:l})}resize(){let e=this.opts.canvas,t=Math.max(1,e.clientWidth||window.innerWidth),n=Math.max(1,e.clientHeight||window.innerHeight),r=Math.min(window.devicePixelRatio||1,this.maxDpr,t*n/1e6>2.2?1.5:2);this.renderer.setPixelRatio(r),this.renderer.setSize(t,n,!1);let i=Math.round(t*r),a=Math.round(n*r);this.dirty=!0,this.rig.camera.aspect=t/n,(i!==this.rt.width||a!==this.rt.height)&&(this.rt.depthTexture?.dispose(),this.rt.dispose(),this.rt=this.makeTarget(i,a),this.cmat.uniforms.uScene.value=this.rt.texture),this.shafts?.setSize(i,a),this.shared.uRes.value.set(i,a),this.cmat.uniforms.uRes.value.set(i,a),this.cmat.uniforms.uDpr.value=r;let o=this.opts.scene.look.backdrop.grid;this.shared.uGridCell.value=o?o.cell*r:0,this.shared.uGridPx.value=Math.max(1,Math.round(r)),this.pollen.setScale(a,this.rig.camera.fov),this.heartPollen?.setScale(a,this.rig.camera.fov),this.fitBlueprint=!0,this.measurePanel()}stepBloom(e,t){let n=this.shared.uBloom.value,r=t&&!this.opts.reducedMotion&&this.glass.over(this.client.x,this.client.y),i=0;if(r){let t=-1,r=1/0,i=0;n.forEach((e,a)=>{let o=Math.hypot(e.x-this.hitW.x,e.y-this.hitW.y,e.z-this.hitW.z);o<r&&(r=o,t=a),e.w<n[i].w&&(i=a)}),t>=0&&r<.3?n[t].w=Math.min(1,n[t].w+Zn*e):n[i].set(this.hitW.x,this.hitW.y,this.hitW.z,Zn*e)}for(let t of n)t.w=Math.max(0,t.w-Qn*e*(r?.3:1)),t.w>.001&&i++;let a=this.shared.uBeat.value;a.w*=Math.exp(-e*5),a.w<.004?a.w=0:i++,this.shared.uBloomOn.value=+(i>0),i>0&&(this.dirty=!0)}flash(e){this.opts.reducedMotion||(this.cmat.uniforms.uFlash.value=Math.min(1,Math.max(this.cmat.uniforms.uFlash.value,e)),this.dirty=!0)}pulseAt(e,t,n,r=!1){if(this.opts.reducedMotion)return!1;let i=this.opts.canvas.getBoundingClientRect(),a=new V((e-i.left)/i.width*2-1,-((t-i.top)/i.height)*2+1);this.raycaster.setFromCamera(a,this.rig.camera);let o=this.raycaster.intersectObjects(this.limbs.map(e=>e.proxy),!1)[0];if(!o?.face)return!1;let s=this.shared.uBeat.value;if(s.set(o.point.x,o.point.y,o.point.z,Math.min(1,s.w+n)),r){let e=o.face.normal.clone().transformDirection(o.object.matrixWorld);e.dot(this.rig.camera.position.clone().sub(o.point))<0&&e.negate(),this.pollen.burst(o.point,e,this.time)}return this.dirty=!0,!0}setScroll(e,t){let n=this.rig.camera,r=n.position.distanceTo(new D(n.position.x,n.position.y,0)),i=2*Math.tan(n.fov*Math.PI/360)*Math.max(1,r)/Math.max(1,innerHeight),a=innerHeight/2*i,o=Math.max(0,-this.worldBottom-a*.55),s=t>1?Math.min(.9,Math.max(.35,o/(t*i))):.8,c=Math.max(0,e)*i*s;if(Math.abs(c-this.rig.scroll)<1e-5)return;this.rig.scroll=c;let l=this.shared.uSunDir.value;this.shadow?.follow(-c,l)&&this.shafts?.follow(this.shadow.offset),this.blueprint?.setScroll(e/Math.max(1,innerHeight));let u=Math.min(1,Math.max(0,(e/Math.max(1,innerHeight)-.3)/.6)),[d,f]=this.opts.veil??[0,.32];this.cmat.uniforms.uVeil.value=d+(f-d)*u*u*(3-2*u),this.dirty=!0}measurePanel(){this.dirty=!0,this.glass.measure(this.opts.canvas)}bindPointer(){window.addEventListener(`pointermove`,e=>this.setPointer(e.clientX,e.clientY,e.pointerType),{passive:!0}),window.addEventListener(`pointerdown`,e=>{this.setPointer(e.clientX,e.clientY,e.pointerType),this.pressBoost=1,this.pressed=!0},{passive:!0}),window.addEventListener(`pointerup`,e=>{this.pressed=!1,e.pointerType!==`mouse`&&this.clearPointer()},{passive:!0}),window.addEventListener(`pointerout`,e=>{e.relatedTarget||this.clearPointer()},{passive:!0}),document.addEventListener(`pointerleave`,()=>this.clearPointer()),window.addEventListener(`blur`,()=>this.clearPointer())}setPointer(e,t,n=`mouse`){this.dirty=!0;let r=this.opts.canvas.getBoundingClientRect();this.pointerNdc.set((e-r.left)/r.width*2-1,-((t-r.top)/r.height)*2+1),n!==`touch`&&(this.pointer={x:e/window.innerWidth*2-1,y:t/window.innerHeight*2-1}),this.pointerInside=!0,this.client={x:e,y:t}}clearPointer(){this.pointerInside=!1,this.pointer={x:0,y:0},this.pointerNdc.set(9,9),this.pressed=!1,this.client={x:-1e4,y:-1e4}}start(){if(this.running||(this.running=!0,this.last=performance.now(),this.opts.manual))return;let e=t=>{if(!this.running)return;this.raf=requestAnimationFrame(e);let n=t-this.last,r=Math.min(n/1e3,1/20);this.last=t,this.frame(r);let i=this.quality.sample(n,this.intro.done);i!==null&&(this.maxDpr=i,this.resize())};this.raf=requestAnimationFrame(e)}stop(){this.running=!1,cancelAnimationFrame(this.raf)}advance(e,t=60){let n=Math.max(1,Math.round(e*t));for(let e=0;e<n;e++)this.frame(1/t,e===n-1)}onceAfterFrame(e){this.frameListeners.push(e)}watchFrames(e){return this.frameWatchers.add(e),()=>this.frameWatchers.delete(e)}getIntro(){return this.intro}scanOnScreen(){let e=this.rig.camera,t=this.shared.uScanO.value,n=this.opts.canvas.getBoundingClientRect(),r=t=>(t.project(e),[(t.x*.5+.5)*n.width,(.5-t.y*.5)*n.height]),[i,a]=r(t.clone()),o=new D().setFromMatrixColumn(e.matrixWorld,0),[s]=r(t.clone().add(o));return{x:i,y:a,k:Math.abs(s-i)}}frame(e,t=!0){let n=performance.now(),i=this.opts.reducedMotion;this.time+=i?0:e,this.introTime+=e;let a=this.intro=Be(this.introTime,this.reach,i);this.opts.onIntro?.(a);let o=this.shared;o.uTime.value=this.time,o.uScanOn.value=+!!a.scanOn,o.uScanR.value=a.scanR,o.uWire.value=a.wire,o.uGridDraw.value=nr(this.introTime,i),o.uReveal.value=i?Math.min(1,this.introTime/.6):Math.min(1,this.introTime/2),this.wire.visible=a.wire>.002,this.cmat.uniforms.uForm.value=a.glass,this.cmat.uniforms.uTime.value=this.time,this.pollen.material.uniforms.uAmbient.value=a.ambient,i||(o.uAtmos.value=a.ambient);let s=this.rig.camera.aspect;if(this.rig.update(e,this.time,this.pointer,a.dolly,s,i||!!this.opts.still),this.glass.update(this.opts.canvas),this.blueprint){if(this.fitBlueprint){let e=this.shared.uRes.value;this.blueprint.setSize(e.x,e.y,this.cmat.uniforms.uDpr.value,this.rig.camera),this.fitBlueprint=!1}this.blueprint.update(this.introTime)}this.shared.uHazeFit.value=this.rig.fit;let c=i?0:this.pointer.x,l=i?0:this.pointer.y,u=this.light.sunDir,d=Math.hypot(u[0],u[1])||1;this.lightX=r({...this.lightX,target:u[0]/d+c*.35},Kn,e),this.lightY=r({...this.lightY,target:u[1]/d+l*.2},Kn,e),this.cmat.uniforms.uLight.value.set(this.lightX.value,this.lightY.value),this.attention=r({...this.attention,target:+!!this.glass.over(this.client.x,this.client.y)},Kn,e),this.cmat.uniforms.uAttention.value=this.attention.value;let f=this.rig.pixelWorld(o.uRes.value.y);this.rig.inner.traverse(e=>{let t=e.material;t?.userData?.isMoss&&(t.uniforms.uPx.value=f)}),this.floorMat&&this.floorMat.uniforms.uInner.value.copy(this.rig.inner.matrixWorld);let p=performance.now();if(this.updateBrush(e,a),this.stats.brush=performance.now()-p,this.insect){a.insect&&this.insect.enter(),this.insect.update(e,this.time,this.hasHit?this.hitL:null,this.rig.camera);let t=this.insect.heartPen;if(t&&this.heartPollen){let e=this.penLast??t,n=Math.min(16,Math.max(1,Math.ceil(e.distanceTo(t)/qn)));for(let r=1;r<=n;r++)this.heartPollen.lay(this.penStep.lerpVectors(e,t,r/n),this.time);this.penLast=(this.penLast??new D).copy(t)}else this.penLast=null;this.heartPollen?.update(e)}this.pollen.flush();let m=i&&a.done&&this.limbs.every(e=>!e.field.isAwake())&&this.contact.strength<.002&&!this.dirty&&this.frames>0;if(t&&!m){this.dirty=!1;let e=performance.now();this.shadow&&!$.has(`noshadowpass`)&&!($.has(`shadowonce`)&&this.frames>2)&&this.shadow.render(this.renderer,this.scene3,$),this.renderer.setRenderTarget(this.rt),this.renderer.render(this.scene3,this.rig.camera),this.shafts&&this.rt.depthTexture&&!$.has(`noair`)&&this.shafts.render(this.renderer,this.rig.camera,this.rt.depthTexture),this.renderer.setRenderTarget(null),this.renderer.render(this.composite,this.compositeCam),this.rimOn&&this.rim&&(this.renderer.autoClear=!1,this.renderer.render(this.rim.scene,this.compositeCam),this.renderer.autoClear=!0),this.stats.render=performance.now()-e,this.frames++;let t=this.frameListeners;this.frameListeners=[];for(let e of t)e();for(let e of this.frameWatchers)e()}this.lastFrameMs=performance.now()-n}updateBrush(e,t){let r=t.done||t.scanR>this.reach*.6?1:0,i=!1,a=-1;if(this.pointerInside&&r>0){this.raycaster.setFromCamera(this.pointerNdc,this.rig.camera);let e=this.raycaster.intersectObjects(this.limbs.map(e=>e.proxy),!1);e.length&&e[0].face&&(this.hitW.copy(e[0].point),this.hitNW.copy(e[0].face.normal).transformDirection(e[0].object.matrixWorld),this.hitNW.dot(this.rig.camera.position.clone().sub(this.hitW))<0&&this.hitNW.negate(),a=e[0].object.userData.limb,i=!0)}if(i){this.hitL.copy(this.hitW),this.rig.inner.worldToLocal(this.hitL),this.hasHit&&a===this.contactLimb||(this.lastL.copy(this.hitL),this.velL.set(0,0,0));let t=this.hitL.clone().sub(this.lastL).divideScalar(Math.max(e,.001));t.length()>14&&t.setLength(0),this.velL.set(n(this.velL.x,t.x,8e-4,e),n(this.velL.y,t.y,8e-4,e),n(this.velL.z,t.z,8e-4,e)),this.contact={...this.contact,x:this.hitL.x,y:this.hitL.y,z:this.hitL.z,vx:this.velL.x,vy:this.velL.y,vz:this.velL.z,nx:this.hitNW.x,ny:this.hitNW.y,nz:this.hitNW.z},this.contactLimb=a}this.pressBoost=n(this.pressBoost,this.pressed?.6:0,.02,e);let o=i?1+this.pressBoost*.6:0;this.contact={...this.contact,strength:n(this.contact.strength,o,i?1e-9:5e-4,e)},this.limbs.forEach((t,n)=>{let r=n===this.contactLimb&&this.contact.strength>.002?this.contact:null;t.field.step(e,r)&&(t.tex.needsUpdate=!0)}),this.velW.copy(this.velL).applyQuaternion(this.rig.pivot.quaternion),this.pollen.emit(e,this.time,i&&!this.opts.reducedMotion?this.hitW:null,this.hitNW,this.velW,r>0),i&&this.pressBoost>.98&&(this.pollen.burst(this.hitW,this.hitNW,this.time),this.pressBoost=.97),this.hasHit=i,this.stepBloom(e,i);let s=this.cmat.uniforms.uFlash;s.value>0&&(s.value*=Math.exp(-e*7),s.value<.004?s.value=0:this.dirty=!0),this.rim&&(this.rimOn=this.rim.update(e,this.time,this.opts.canvas,this.pointerInside?this.client:null,[this.lightX.value,this.lightY.value]),this.rimOn&&(this.dirty=!0)),i&&this.lastL.copy(this.hitL)}setLighting(e){this.light={...e},me(this.shared,this.light),this.shared.uShafts.value=this.light.shafts,this.shared.uShaftG.value=this.light.shaftAniso,this.cmat.uniforms.uExposure.value=this.light.exposure,this.shadow&&this.shadow.fit(this.shared.uSunDir.value),this.dirty=!0}setLook(e){let t=this.shared,n=e=>t[e].value;this.setLighting(e.light);let r=e.mossRamp??de;n(`uMossTint`).set(...e.mossTint??[1,1,1]),n(`uMossDeep`).set(...r.deep),n(`uMossMid`).set(...r.mid),n(`uMossTip`).set(...r.tip),n(`uMossTipHi`).set(...r.tipHi),t.uWood.value=+!!e.wood,n(`uWoodLight`).set(...e.wood?.light??[.6,.56,.47]),n(`uWoodDark`).set(...e.wood?.dark??[.4,.36,.29]),n(`uWoodCrack`).set(...e.wood?.crack??[.22,.19,.15]),n(`uBlush`).set(...e.flowerBlush??[1,.86,.92]),n(`uWireCage`).set(...e.wire?.cage??[0,.44,.46]),n(`uWireFront`).set(...e.wire?.front??[.12,1,.92]),t.uWingWhite.value=+(e.butterfly===`white`);let i=e.backdrop;n(`uSkyTop`).set(...i.top),n(`uSkyBottom`).set(...i.bottom),n(`uGlow`).set(...i.glow),n(`uGlowCol`).set(...i.glowCol),t.uDapple.value=i.dapple,t.uVig.value=i.vignette??1,n(`uGridMinor`).set(...i.grid?.minor??[1,1,1]),n(`uGridMajor`).set(...i.grid?.major??[1,1,1]);let a=this.cmat.uniforms;a.uVeilCol.value.set(...e.veil??fe),a.uVeilMinor.value.set(...i.grid?.minorSrgb??[1,1,1]),a.uVeilMajor.value.set(...i.grid?.majorSrgb??[1,1,1]),a.uSat.value=e.grade?.saturation??1,this.foliage.setLook(e.foliage),this.blueprint?.setLook(e.lines??ue),this.dirty=!0}setView(e){this.shared.uView.value=Math.max(0,ge.indexOf(e)),this.cmat.uniforms.uAirOn.value=this.shafts&&(e===`final`||e===`atmosphere`)?1:0,this.dirty=!0}fieldEnergy(){return this.limbs.reduce((e,t)=>e+t.field.totalEnergy(),0)}aliveMotes(){return this.pollen.alive(this.time)}get moss(){return{fiberCount:this.limbs.reduce((e,t)=>e+t.built.blades,0),grid:this.limbs[0].built}}butterflyOnScreen(){let e=this.insect;if(!e||!e.present)return null;let t=this.rig.camera,n=e.group.getWorldPosition(this.butterflyW),r=this.butterflyR.setFromMatrixColumn(t.matrixWorld,0).normalize().multiplyScalar(Jn).add(n);if(n.project(t),r.project(t),n.z>1||n.z<-1)return null;let i=this.opts.canvas.getBoundingClientRect();return{x:i.left+(n.x+1)/2*i.width,y:i.top+(1-n.y)/2*i.height,r:Math.abs((r.x-n.x)/2*i.width)}}nudgeButterfly(){this.insect?.nudge()}heartButterfly(){return this.insect?.flyHeart(this.rig.camera)??!1}calmButterfly(e){this.insect?.setCalm(e)}get butterflyBusy(){return this.insect?.mode===`heart`}project(e,t,n){let r=new D(e,t,n);this.rig.inner.localToWorld(r),r.project(this.rig.camera);let i=this.opts.canvas.getBoundingClientRect();return[i.left+(r.x+1)/2*i.width,i.top+(1-r.y)/2*i.height]}surfacePoint(e,t,n){let r=this.limbs[e].built;if(r.fieldNearest){let e=this.opts.canvas.getBoundingClientRect(),i=e.left+t*e.width,a=e.top+n*e.height,o=this.rig.camera.position,s=[i,a],c=1/0;for(let e=0;e<r.pos.length/3;e+=5){if(r.shade[e*4]<.75)continue;let t=r.pos[e*3],n=r.pos[e*3+1],l=r.pos[e*3+2];if(r.nrm[e*3]*(o.x-t)+r.nrm[e*3+1]*(o.y-n)+r.nrm[e*3+2]*(o.z-l)<=0)continue;let[u,d]=this.project(t,n,l),f=(u-i)**2+(d-a)**2;f<c&&(c=f,s=[u,d])}return s}let i=(Math.round(n*r.S)*(r.R+1)+Math.round(t*r.R))*3;return this.project(r.pos[i],r.pos[i+1],r.pos[i+2])}dispose(){this.stop(),this.rim?.dispose(),this.blueprint?.dispose(),this.frameWatchers.clear(),this.pollen.dispose(),this.heartPollen?.dispose(),this.flora.dispose(),this.foliage.dispose(),this.insect?.dispose(),this.shadow?.dispose(),this.placeholderShadow?.dispose(),this.shafts?.dispose();for(let e of this.limbs)e.tex.dispose();this.scene3.traverse(e=>{let t=e;t.geometry?.dispose(),t.material?.dispose?.()}),this.rt.depthTexture?.dispose(),this.rt.dispose(),this.renderer.dispose()}};function nr(e,t){return t?1:1-(1-Math.min(1,Math.max(0,(e-rr)/ir)))**3}var rr=.15,ir=1.6;export{tr as WorldApp,nr as gridDrawAt};