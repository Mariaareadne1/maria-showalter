// Small WebGL2 stage shared by every toggle: HDR scene, bloom, springs, pointer, sprites.
export const HL = 1.25;            // half the straight part of the slot (slot radius is 1 unit)
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const hex = h => [0, 2, 4].map(i => { const v = parseInt(h.slice(1).substr(i, 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
let seed = 7; export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed & 0xffffff) / 0x1000000; return b === undefined ? r * a : a + r * (b - a); };

export const COMMON = `#version 300 es
precision highp float; precision highp sampler2D;
const float HL=${HL.toFixed(3)}, PI=3.14159265;
uniform vec2 uRes; uniform float uPx,uT,uX,uN; uniform vec2 uC;   // px per unit, time, knob 0..1, night 0..1, view centre
uniform vec3 uWallD,uWallN;
float h11(float n){return fract(sin(n*91.345)*47453.5453);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float sat(float x){return clamp(x,0.,1.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 world(vec2 f){return (f-.5*uRes)/uPx+uC;}`;

// The wall with a slot carved into it. Everything here is lit the same way in each toggle.
export const PANEL = `
const float D=.52, W=.17;
float sdPill(vec2 p){p.x-=clamp(p.x,-HL,HL);return length(p)-1.;}
float prof(float d){float t=clamp(-d/W,0.,1.);t=t*t*t*(t*(t*6.-15.)+10.);return -D*t;}
float hgt(vec2 p){return prof(sdPill(p));}
vec3 nrm(vec2 p,float bump){vec2 e=vec2(.006,0);float d=sdPill(p);
  float dh=(prof(d+.004)-prof(d-.004))/.008; vec2 q=p;q.x-=clamp(q.x,-HL,HL);vec2 g=normalize(q+1e-5);
  float b=bump*.0017; vec2 bp=vec2(ns((p+e.xy)*46.)-ns((p-e.xy)*46.),ns((p+e.yx)*46.)-ns((p-e.yx)*46.))*b/.012;
  vec2 bq=vec2(ns((p+e.xy)*9.)-ns((p-e.xy)*9.),ns((p+e.yx)*9.)-ns((p-e.yx)*9.))*b*1.6/.012;
  return normalize(vec3(-g*dh-bp-bq,1.));}
// soft shadow of the slot rim, along the direction to the light
float rimShadow(vec3 P,vec3 L,float soft,float maxS){float o=-1.;vec2 dir=L.xy/max(length(L.xy),1e-4);float k=L.z/max(length(L.xy),1e-4);
  if(P.z>-.004&&sdPill(P.xy)>0.)return 1.;
  float j=.5; for(int i=0;i<20;i++){float s=maxS*(float(i)+j)/20.;float z=P.z+k*s;if(z>.02)break;o=max(o,(hgt(P.xy+dir*s)-z)/(s*soft+.03));}
  return 1.-smoothstep(-.9,.9,o);}
float slotAO(vec2 p){float d=sdPill(p);float z=-hgt(p)/D;return mix(1.,mix(.5,.93,smoothstep(0.,.75,-d-W*.5)),z)*mix(1.,.92,exp(-max(d,0.)*9.)*step(0.,d));}
float ggx(vec3 n,vec3 l,vec3 v,float r){vec3 h=normalize(l+v);float a=r*r,nh=max(dot(n,h),0.),d=nh*nh*(a*a-1.)+1.;return a*a/(PI*d*d)*.25;}
// analytic ball helpers
float ballShadow(vec3 P,vec3 c,float r,vec3 L,float soft){vec3 o=c-P;float t=dot(o,L);if(t<0.)return 1.;float d=length(o-L*t);return smoothstep(-1.,1.,(d-r)/(soft*(.12+t*.35)));}
float ballAO(vec3 P,vec3 n,vec3 c,float r){vec3 o=c-P;float d=length(o);return 1.-sat(dot(n,o/d))*r*r/(d*d)*.85;}
vec3 lamp(vec3 P,vec3 n,vec3 Lp,float size){vec3 l=Lp-P;float d2=dot(l,l);l/=sqrt(d2);return vec3(max(dot(n,l)*.85+.15,0.)/(d2+size));}
const vec3 SUN=normalize(vec3(-.52,.62,.72));
vec3 dayLight(vec2 p,vec3 P,vec3 n,float sh,float ao){ // warm key from top left, cool fill
  float fall=mix(1.12,.80,smoothstep(-4.5,5.5,dot(p,normalize(vec2(1.,-.8)))));
  return vec3(1.,.955,.89)*1.02*max(dot(n,SUN),0.)*sh*fall/.72*.80+vec3(.80,.90,1.)*.30*ao*(.75+.25*n.z)+vec3(1.,.9,.8)*.10*ao*max(-n.y*.7+.3,0.);}
`;
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

export class Stage {
  constructor(canvas) {
    this.c = canvas; const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('This needs WebGL 2');
    this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); gl.getExtension('OES_texture_float_linear');
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.pDown = this.prog(VS, `#version 300 es
precision highp float;uniform sampler2D s;uniform vec2 r;uniform float th;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/r,e=.5/r;
vec3 c=texture(s,u+e*vec2(1,1)).rgb+texture(s,u+e*vec2(-1,1)).rgb+texture(s,u+e*vec2(1,-1)).rgb+texture(s,u-e).rgb;c*=.25;c=min(c,vec3(40.));
if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}o=vec4(c,1);}`);
    this.pUp = this.prog(VS, `#version 300 es
precision highp float;uniform sampler2D s;uniform vec2 r;uniform float k;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/r,e=1./r;vec3 c=texture(s,u).rgb*4.;
c+=(texture(s,u+vec2(e.x,0)*2.).rgb+texture(s,u-vec2(e.x,0)*2.).rgb+texture(s,u+vec2(0,e.y)*2.).rgb+texture(s,u-vec2(0,e.y)*2.).rgb)*2.;
c+=texture(s,u+e*2.).rgb+texture(s,u-e*2.).rgb+texture(s,u+vec2(e.x,-e.y)*2.).rgb+texture(s,u+vec2(-e.x,e.y)*2.).rgb;o=vec4(c/16.*k,1);}`);
    this.pOut = this.prog(VS, `#version 300 es
precision highp float;uniform sampler2D s,b;uniform vec2 r;uniform float k,t,vig,ex;out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tm(vec3 x){ // keeps mid tones honest, rolls off only the highlights and lets them go white
 vec3 y=x;float m=max(x.r,max(x.g,x.b));float a=.72;float n=m<a?m:a+(1.-a)*(1.-exp(-(m-a)/(1.-a)));y*=n/max(m,1e-4);return mix(y,vec3(n),smoothstep(1.2,7.,m)*.85);}
void main(){vec2 u=gl_FragCoord.xy/r;vec3 c=texture(s,u).rgb+texture(b,u).rgb*k;vec2 q=u-.5;q.x*=min(r.x/r.y,1.4);c*=1.-vig*smoothstep(.25,1.05,length(q));
c=tm(c*ex);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy+fract(t)*61.)+h(gl_FragCoord.xy*1.3+7.)-1.)*.011;o=vec4(c,1);}`);
    this.pSpr = this.prog(`#version 300 es
layout(location=0)in vec4 a;layout(location=1)in vec4 c;layout(location=2)in vec2 w;uniform vec2 uRes,uC;uniform float uPx;out vec2 u;out vec4 v;flat out float asp;flat out float so;
void main(){vec2 k=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;float l=length(a.zw);vec2 d=l>1e-6?a.zw/l:vec2(1,0),n=vec2(-d.y,d.x);
float wd=max(w.x,.55/uPx);float dim=w.x/wd;vec2 p=a.xy+d*k.x*(l+wd)+n*k.y*wd;u=vec2(k.x*(l+wd),k.y*wd)/wd;asp=l/wd;v=c*vec4(vec3(1),dim);so=w.y;gl_Position=vec4((p-uC)*uPx/uRes*2.,0,1);}`,
`#version 300 es
precision highp float;in vec2 u;in vec4 v;flat in float asp;flat in float so;out vec4 o;void main(){vec2 q=u;q.x-=clamp(q.x,-asp,asp);float d=length(q);float a=so>0.?pow(max(1.-d,0.),so):smoothstep(1.,.7,d);
if(so<0.)a=smoothstep(1.,.2,d);else if(asp>.5)a*=mix(1.,smoothstep(-asp,asp*.8,u.x),.9);o=vec4(v.rgb*v.a*a,0);}`);
    this.sbuf = gl.createBuffer(); this.sdat = new Float32Array(10 * 6000); this.sn = 0;
    this.svao = gl.createVertexArray(); gl.bindVertexArray(this.svao); gl.bindBuffer(gl.ARRAY_BUFFER, this.sbuf); gl.bufferData(gl.ARRAY_BUFFER, this.sdat.byteLength, gl.DYNAMIC_DRAW);
    [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(this.vao);
    this.size = [0, 0];
  }
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { const e = gl.getShaderInfoLog(o); const n = +(/0:(\d+)/.exec(e) || [])[1]; throw new Error(e + '\n' + s.split('\n').slice(n - 3, n + 1).join('\n')); } gl.attachShader(p, o); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace('[0]', ''); u[nm] = { l: gl.getUniformLocation(p, a.name), t: a.type, n: a.size }; }
    return { p, u };
  }
  // slot: [half length, radius, wall width, depth] carves a different slot
  scene(fs, slot) { let a = COMMON, b = PANEL; if (slot) { const [h, r, w, d] = slot.map(v => v.toFixed(3)); a = a.replace(/HL=[\d.]+/, 'HL=' + h); b = b.replace('D=.52, W=.17', `D=${d}, W=${w}`).replace('length(p)-1.;', `length(p)-${r};`); } return this.prog(VS, a + b + fs); }
  use(P, vals = {}) {
    const gl = this.gl; gl.useProgram(P.p); let unit = 0;
    const all = { uRes: this.size, uPx: this.px, uC: this.ctr, ...vals };
    for (const k in all) { const u = P.u[k], v = all[k]; if (!u || v === undefined || v === null) continue;
      if (u.t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.t || v); gl.uniform1i(u.l, unit++); }
      else if (u.t === gl.FLOAT) u.n > 1 ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v);
      else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, v); else if (u.t === gl.FLOAT_VEC3) gl.uniform3fv(u.l, v); else if (u.t === gl.FLOAT_VEC4) gl.uniform4fv(u.l, v);
      else if (u.t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u.l, false, v); else gl.uniform1i(u.l, v); }
  }
  full() { this.gl.bindVertexArray(this.vao); this.gl.drawArrays(this.gl.TRIANGLES, 0, 3); }
  blend(m) { const gl = this.gl; if (!m) return gl.disable(gl.BLEND); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, m === 'add' ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); }
  target(w, h) {
    const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (this.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h };
  }
  bind(T) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, T ? T.f : null); gl.viewport(0, 0, T ? T.w : this.size[0], T ? T.h : this.size[1]); }
  texture(src, { repeat = false, mip = true, prev } = {}) {
    const gl = this.gl, t = prev || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); return t;
  }
  async image(url, o) { const i = new Image(); i.src = url; await i.decode(); return this.texture(i, o); }
  // text as a texture covering a world rectangle [x,y,w,h]
  text(draw, w, h, res = 220) { const c = document.createElement('canvas'); c.width = w * res; c.height = h * res; const x = c.getContext('2d'); const T = { c, w, h, t: null };
    T.draw = (...a) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.scale(res, res); x.fillStyle = '#fff'; x.textBaseline = 'middle'; draw(x, ...a); T.t = this.texture(c, { prev: T.t || undefined }); }; return T; }
  resize(w, h, dpr = 1, narrow) {
    let k = dpr; const mp = w * h * k * k; if (mp > 3.4e6) k *= Math.sqrt(3.4e6 / mp); const W0 = Math.round(w * k), H0 = Math.round(h * k);
    if (W0 === this.size[0] && H0 === this.size[1]) return; this.size = [W0, H0]; this.c.width = W0; this.c.height = H0; const gl = this.gl;
    for (const t of [this.main, ...(this.mips || [])]) if (t) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }
    this.main = this.target(W0, H0); this.mips = []; let a = W0, b = H0; for (let i = 0; i < 7; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.mips.push(this.target(a, b)); }
    this.px = Math.min(W0 / (narrow || 7.0), H0 / 5.0, Math.max(W0 / 5.2, 0)); if (w < 700) this.px = Math.min(W0 / 5.1, H0 / 5); this.ctr = [0, 0]; this.k = W0 / w;
  }
  // a full size copy of the scene so glass can look through it
  back() { if (!this.bg || this.bg.w !== this.size[0] || this.bg.h !== this.size[1]) { if (this.bg) { this.gl.deleteTexture(this.bg.t); this.gl.deleteFramebuffer(this.bg.f); } this.bg = this.target(...this.size); } return this.bg; }
  paste() { const gl = this.gl, [w, h] = this.size; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.bg.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.main.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); this.bind(this.main); }
  toWorld(x, y) { return [(x * this.k - this.size[0] / 2) / this.px + this.ctr[0], -(y * this.k - this.size[1] / 2) / this.px + this.ctr[1]]; }
  // additive glowing dots and streaks: x,y, half vector dx,dy, radius, softness, colour, alpha
  spark(x, y, dx, dy, r, soft, c, a) { if (this.sn >= 6000) return; const i = this.sn++ * 10, d = this.sdat; d[i] = x; d[i + 1] = y; d[i + 2] = dx; d[i + 3] = dy; d[i + 4] = c[0]; d[i + 5] = c[1]; d[i + 6] = c[2]; d[i + 7] = a; d[i + 8] = r; d[i + 9] = soft; }
  flush() { const gl = this.gl; if (!this.sn) return; this.blend('add'); this.use(this.pSpr); gl.bindVertexArray(this.svao); gl.bindBuffer(gl.ARRAY_BUFFER, this.sbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sdat, 0, this.sn * 10); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.sn); this.sn = 0; gl.bindVertexArray(this.vao); this.blend(); }
  begin() { this.keep = seed; seed = 1 + (this.frameNo = (this.frameNo || 0) + 1) * 7919 % 2147483646; this.bind(this.main); this.blend(); } // drawing has its own dice, so the motion is the same however often it is drawn
  end({ bloom = .5, th = .9, vig = .22, ex = 1, t = 0 } = {}) {
    this.blend(); let src = this.main; this.mips.forEach((m, i) => { this.bind(m); this.use(this.pDown, { s: src, r: [m.w, m.h], th: i ? 0 : th }); this.full(); src = m; });
    this.blend('add'); for (let i = this.mips.length - 1; i > 0; i--) { const m = this.mips[i - 1]; this.bind(m); this.use(this.pUp, { s: this.mips[i], r: [m.w, m.h], k: .92 }); this.full(); } this.blend();
    this.bind(null); this.use(this.pOut, { s: this.main, b: this.mips[0], r: this.size, k: bloom * .22, t, vig, ex }); this.full(); seed = this.keep;
  }
}
