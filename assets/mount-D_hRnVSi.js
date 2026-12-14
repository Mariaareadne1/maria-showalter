var e=1/80,t=9,n={x:64,y:48,z:48},r=(e,t,n)=>Math.min(n,Math.max(t,e)),i=e=>Math.round(e*1e4)/1e4;function a(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function o(e){let t=0;for(let n=1;n<e.length;n++)t+=Math.hypot(e[n].x-e[n-1].x,e[n].y-e[n-1].y);return t}function s(e){let t=1/0,n=-1/0,r=1/0,i=-1/0;for(let a of e)t=Math.min(t,a.x),n=Math.max(n,a.x),r=Math.min(r,a.y),i=Math.max(i,a.y);return{minX:t,maxX:n,minY:r,maxY:i}}function c(e,t){let n=e.filter(e=>Number.isFinite(e.x)&&Number.isFinite(e.y));if(n.length===0)return[];if(n.length===1||t<2)return[n[0]];let r=o(n);if(r===0)return[n[0]];let i=[n[0]],a=r/(t-1),s=0,c=a;for(let e=1;e<n.length&&i.length<t-1;e++){let r=n[e-1],o=n[e],l=Math.hypot(o.x-r.x,o.y-r.y);for(;l>0&&s+l>=c&&i.length<t-1;){let e=(c-s)/l;i.push({x:r.x+(o.x-r.x)*e,y:r.y+(o.y-r.y)*e}),c+=a}s+=l}return i.push(n[n.length-1]),i}function l(e,t=2){let n=e.slice(),r=n.length;if(r<3)return n;for(let e=0;e<t;e++){let e=[n[0]];for(let t=1;t<r-1;t++){let r=n[t-1],i=n[t],a=n[t+1];e.push({x:(r.x+2*i.x+a.x)/4,y:(r.y+2*i.y+a.y)/4})}e.push(n[r-1]),n=e}return n}function u(e){if(e.length<8)return!1;let t=s(e),n=Math.max(t.maxX-t.minX,t.maxY-t.minY),r=Math.hypot(e[0].x-e[e.length-1].x,e[0].y-e[e.length-1].y);return n>0&&r<n*.3&&o(e)>n*2.2}function d(e,t,n){let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i],s=n[a];o.y>t!=s.y>t&&e<(s.x-o.x)*(t-o.y)/(s.y-o.y)+o.x&&(r=!r)}return r}function f(e,t,n){let i=1/0,a=0,s=0,c=o(n)+Math.hypot(n[0].x-n[n.length-1].x,n[0].y-n[n.length-1].y);for(let o=0;o<n.length;o++){let l=n[o],u=n[(o+1)%n.length],d=u.x-l.x,f=u.y-l.y,p=d*d+f*f,m=p>0?r(((e-l.x)*d+(t-l.y)*f)/p,0,1):0,h=Math.hypot(e-(l.x+d*m),t-(l.y+f*m));h<i&&(i=h,a=(s+Math.sqrt(p)*m)/(c||1)),s+=Math.sqrt(p)}return{d:i,s:a}}function p(e){let n=e.filter(e=>Number.isFinite(e.x)&&Number.isFinite(e.y));if(n.length<2)return null;let i=o(n);if(i<.25)return null;let a=r(Math.round(i/.06),16,160),d=u(n),f=l(c(n,a),3),p=s(f),m={x:(p.minX+p.maxX)/2,y:(p.minY+p.maxY)/2},h=Math.min(1,t/Math.max(p.maxX-p.minX,p.maxY-p.minY,1e-6));return{points:f.map(e=>({x:(e.x-m.x)*h,y:(e.y-m.y)*h})),center:m,closed:d}}function m(e,t){let n=[];for(let r=0;r<=12;r++){let i=r/12;n.push({x:e.x+(i-.5)*t,y:e.y+Math.sin(i*Math.PI)*t*.12})}return n}function h(e,t,n,i){let a=s(e),l=Math.max(a.maxX-a.minX,a.maxY-a.minY,.05),u=o(e),p=[];if(t&&e.length>=8){let t=r(l/8,.1,1.4),o=0,s=[];for(let r=a.minY+t*.5;r<a.maxY;r+=t)for(let i=a.minX+t*.5;i<a.maxX;i+=t){let a=i+n(-.4,.4)*t,c=r+n(-.4,.4)*t;if(!d(a,c,e))continue;let{d:l,s:u}=f(a,c,e);l<t*.35||(s.push({x:a,y:c,d:l,s:u}),o=Math.max(o,l))}for(let e of s){if(i()<.25)continue;let a=r(e.d*n(.85,1.3),t*.6,l*.42);p.push({x:e.x,y:e.y,z:n(-.55,.55)*Math.min(e.d,o),r:a,t:.55*(1-e.d/(o||1))+.45*e.s})}let c=r(l*.075,.1,.8),m=Math.max(1,Math.round(c*.9/(u/e.length||1)));for(let t=0;t<e.length;t+=m){let r=e[t];p.push({x:r.x,y:r.y,z:n(-.4,.4)*c,r:c*n(.65,1.45),t:t/e.length})}return p}let m=r(.1*u+.22,.24,1.25),h=c(e,Math.max(2,Math.ceil(u/(m*.5)))+1);for(let e=0;e<h.length;e++){let t=h.length>1?e/(h.length-1):.5,a=m*(.55+.45*Math.sin(Math.PI*r(t,0,1))**.6)*n(.82,1.15);p.push({x:h[e].x+n(-.1,.1)*a,y:h[e].y+n(-.08,.12)*a,z:n(-.3,.3)*m,r:a,t}),i()<.7&&p.push({x:h[e].x,y:h[e].y-a*.15,z:(i()<.5?-1:1)*m*n(.35,.6),r:a*n(.7,.9),t:t+.05})}return p}function g(e,t,n){let o=a(n),s=(e,t)=>e+(t-e)*o(),c=h(e,t,s,o),l=[...c],u=c.reduce((e,t)=>e+t.r,0)/(c.length||1),d=c.slice().sort((e,t)=>t.y+t.r-(e.y+e.r)),f=Math.min(d.length,Math.max(1,Math.round(c.length*.35)));for(let e=0;e<f;e++){let e=d[Math.floor(o()*Math.min(d.length,f*2))];o()<.45||l.push({x:e.x+s(-.3,.3)*e.r,y:e.y+e.r*s(.45,.75),z:e.z+s(-.25,.25)*e.r,r:e.r*s(.55,.8),t:e.t+.12})}for(let e of l.slice()){if(e.r<u*.35)continue;let t=e.r>u*.8?3:2;for(let n=0;n<t;n++){let t=s(0,Math.PI*2),n=s(.15,1),r=Math.sqrt(1-n*n),i=e.r*s(.7,.85);l.push({x:e.x+Math.cos(t)*r*i,y:e.y+n*i,z:e.z+Math.sin(t)*r*i*.8,r:e.r*s(.35,.55),t:Math.min(1.2,e.t+.15)})}}let p=1/0,m=0,g=0,_=0;for(let e of l)p=Math.min(p,e.y-e.r),m=Math.max(m,Math.abs(e.x)+e.r),g=Math.max(g,Math.abs(e.y)+e.r),_=Math.max(_,Math.abs(e.z)+e.r);let v=p+2*g*(t?.2:.1),y=.06;return{lobes:l.map(e=>({x:i(e.x),y:i(e.y),z:i(e.z),r:i(e.r),t:i(r(e.t,0,1.2))})),half:[i(m+y),i(g+y),i(_+y)],closed:t,baseY:i(v)}}function _(e,t=n){let{x:i,y:a,z:o}=t,s=new Float32Array(i*a*o).fill(1),c=new Float32Array(i*a*o),l=new Float32Array(i*a*o).fill(1),[u,d,f]=e.half,p=2*u/i,m=2*d/a,h=2*f/o;for(let t of e.lobes){let e=Math.max(0,Math.floor((t.x-t.r+u)/p)),n=Math.min(i-1,Math.ceil((t.x+t.r+u)/p)),r=Math.max(0,Math.floor((t.y-t.r+d)/m)),g=Math.min(a-1,Math.ceil((t.y+t.r+d)/m)),_=Math.max(0,Math.floor((t.z-t.r+f)/h)),v=Math.min(o-1,Math.ceil((t.z+t.r+f)/h)),y=1/(t.r*t.r);for(let o=_;o<=v;o++){let _=-f+(o+.5)*h-t.z;for(let f=r;f<=g;f++){let r=-d+(f+.5)*m-t.y,h=(o*a+f)*i;for(let i=e;i<=n;i++){let e=-u+(i+.5)*p-t.x,n=(e*e+r*r+_*_)*y;if(n>=1)continue;let a=(1-n)*(1-n),o=h+i;s[o]*=1-a,a>c[o]&&(c[o]=a,l[o]=t.t)}}}}let g=new Uint8Array(i*a*o*2),_=Math.max(m*2,d*.18);for(let t=0;t<o;t++)for(let n=0;n<a;n++){let o=r((-d+(n+.5)*m-e.baseY)/_,0,1),c=o*o*(3-2*o);for(let e=0;e<i;e++){let o=(t*a+n)*i+e;g[o*2]=Math.round(r((1-s[o])*c,0,1)*255),g[o*2+1]=Math.round(r(l[o]/1.2,0,1)*255)}}return g}var v=64,y=32,b={keyDir:x([-.5,.72,.48]),keyColor:[18.81,16.54,13.71],ambientTop:[.123,.241,.452],ambientBottom:[.539,.481,.412],exposure:1.15};function x(e){let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]}function S(e,t,n){let r=e.createShader(t);if(!r)throw Error(`Could not create a shader`);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw Error(`Cloud shader failed: ${e.getShaderInfoLog(r)??``}`);return r}function C(e,t){let n=e.createProgram();if(!n)throw Error(`Could not create a program`);if(e.attachShader(n,S(e,e.VERTEX_SHADER,`#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`)),e.attachShader(n,S(e,e.FRAGMENT_SHADER,t)),e.bindAttribLocation(n,0,`aPos`),e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw Error(`Cloud program failed: ${e.getProgramInfoLog(n)??``}`);return n}var w=class{canvas;slots;gl;prog;noiseShape;noiseDetail;atlas;loc=new Map;constructor(e){this.canvas=e;let t=e.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!t)throw Error(`WebGL2 is not available`);this.gl=t;let r=t.getParameter(t.MAX_3D_TEXTURE_SIZE);if(this.slots=Math.min(10,Math.floor(r/n.z)),this.slots<3)throw Error(`3D textures are too small for the clouds`);let i=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,i),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),this.noiseShape=this.makeNoise(v,0),this.noiseDetail=this.makeNoise(y,1),this.atlas=this.makeTexture3D(t.RG8,t.RG,n.x,n.y,n.z*this.slots,t.CLAMP_TO_EDGE),this.prog=C(t,`#version 300 es
precision highp float;
precision highp sampler3D;
in vec2 vUv;
out vec4 outColor;

#define MAX_CLOUDS 10
const float PI = 3.14159265359;

uniform vec2 uSizeKm;          // the canvas in km (x right, y up)
uniform vec2 uResolution;
uniform sampler3D uNoiseShape;
uniform sampler3D uNoiseDetail;
uniform sampler3D uAtlas;
uniform float uSlotCount;
uniform vec3 uSlotTexel;
uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform vec3 uAmbientTop;
uniform vec3 uAmbientBottom;
uniform float uExposure;

uniform int uCloudCount;
uniform vec4 uCloudPos[MAX_CLOUDS];    // centre (km), z = 0, w = slot
uniform vec4 uCloudHalf[MAX_CLOUDS];   // half extents in shape space (km)
uniform vec4 uCloudParam[MAX_CLOUDS];  // x = growth 0..1, y = seed, z = density, w = fade 0..1

const float SIGMA = 52.0;
const float SHAPE_FREQ = 0.3;   // the Sky Study's 0.42 and 2.3, scaled: these clouds are seen close
const float DETAIL_FREQ = 1.35;
const float AMBIENT_STRENGTH = 0.72;
const float FINE_STEP = 0.022;

float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

float hgPhase(float mu, float g) {
  float g2 = g * g;
  return (1.0 - g2) / (4.0 * PI * pow(max(1.0 + g2 - 2.0 * g * mu, 1e-4), 1.5));
}

vec2 boxInterval(vec3 ro, vec3 rd, vec3 h) {
  vec3 inv = 1.0 / rd;
  vec3 t0 = (-h - ro) * inv;
  vec3 t1 = (h - ro) * inv;
  vec3 tmin = min(t0, t1);
  vec3 tmax = max(t0, t1);
  return vec2(max(max(tmin.x, tmin.y), max(tmin.z, 0.0)), min(min(tmax.x, tmax.y), tmax.z));
}

vec2 sampleEnvelope(int i, vec3 p) {
  vec3 h = uCloudHalf[i].xyz;
  vec3 uvw = clamp(p / h * 0.5 + 0.5, uSlotTexel * 0.5, 1.0 - uSlotTexel * 0.5);
  uvw.z = (uCloudPos[i].w + uvw.z) / uSlotCount;
  return texture(uAtlas, uvw).rg;
}

float cloudDensity(int i, vec3 p, float lod) {
  vec2 env = sampleEnvelope(i, p);
  float cov = env.r;
  if (cov < 0.02) return 0.0;
  vec4 prm = uCloudParam[i];
  float reveal = smoothstep(0.0, 1.0, clamp(prm.x * 1.4 - env.g * 0.4, 0.0, 1.0));
  float seedOff = prm.y * 0.137;
  vec3 q = p + vec3(seedOff * 7.1, seedOff * 3.3, seedOff * 5.7);
  vec4 sn = texture(uNoiseShape, q * SHAPE_FREQ);
  float hy = p.y / uCloudHalf[i].y * 0.5 + 0.5;
  float billow = sn.g * 0.5 + sn.b * 0.3 + sn.a * 0.2;
  float d = cov * mix(0.55, 1.0, reveal) + 0.2 - (1.0 - sn.r) * 0.3 - (1.0 - billow) * 0.32;
  d -= (1.0 - reveal) * 0.35;
  if (d < -0.3) return 0.0;
  if (lod < 0.5) {
    vec3 dn = texture(uNoiseDetail, q * DETAIL_FREQ).rgb;
    float cauli = dn.r * 0.6 + dn.g * 0.28 + dn.b * 0.12;
    float base = smoothstep(0.35, 0.0, hy);
    d -= ((1.0 - cauli) * mix(0.3, 0.42, base)) * mix(0.35, 1.0, reveal);
  } else {
    d -= 0.13;
  }
  float dens = smoothstep(0.0, mix(0.5, 0.05, reveal), d) * mix(0.3, 1.0, reveal);
  return dens * prm.z * prm.w;
}

float lightOpticalDepth(int i, vec3 p, vec3 l, float jitter) {
  float od = 0.0;
  float seg = 0.024;
  float t = 0.0;
  for (int k = 0; k < 6; k++) {
    od += cloudDensity(i, p + l * (t + seg * jitter), k < 2 ? 0.0 : 1.0) * seg;
    t += seg;
    seg *= 1.9;
  }
  return od * SIGMA;
}

// AgX tone mapping (minimal fit, Benjamin Wrensch), as in the Sky Study's present pass
vec3 agxContrast(vec3 x) {
  vec3 x2 = x * x;
  vec3 x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
vec3 agx(vec3 c) {
  const mat3 inset = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051,
                          0.0784335999999992, 0.878468636469772, 0.0784336,
                          0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  const mat3 outset = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438,
                           -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
                           -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  const float minEv = -12.47393;
  const float maxEv = 4.026069;
  c = inset * c;
  c = clamp(log2(max(c, 1e-10)), minEv, maxEv);
  c = (c - minEv) / (maxEv - minEv);
  c = agxContrast(c);
  c = outset * c;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = l + 1.08 * (c - l);
  return max(c, 0.0); // display-encoded already (the fit's output), so no further gamma
}

void main() {
  // looking straight into the page: every ray runs along −z from in front of the clouds
  vec2 xy = (vUv - 0.5) * uSizeKm;
  vec3 ro = vec3(xy, 40.0);
  vec3 rd = vec3(0.0, 0.0, -1.0);

  vec2 iv[MAX_CLOUDS];
  int act[MAX_CLOUDS];
  int nAct = 0;
  float tStart = 1e9;
  float tEnd = -1.0;
  for (int i = 0; i < MAX_CLOUDS; i++) {
    if (i >= uCloudCount) break;
    vec2 t = boxInterval(ro - uCloudPos[i].xyz, rd, uCloudHalf[i].xyz);
    iv[i] = t;
    if (t.x < t.y) {
      tStart = min(tStart, t.x);
      tEnd = max(tEnd, t.y);
      int k = nAct;
      while (k > 0 && iv[act[k - 1]].x > t.x) { act[k] = act[k - 1]; k--; }
      act[k] = i;
      nAct++;
    }
  }
  if (nAct == 0) { outColor = vec4(0.0); return; }

  float noiseOffset = ign(gl_FragCoord.xy);
  float mu = dot(rd, uKeyDir);
  vec3 L = vec3(0.0);
  float T = 1.0;
  float t = tStart + FINE_STEP * noiseOffset;
  for (int s = 0; s < 260; s++) {
    if (t > tEnd || T < 0.012) break;
    float sigmaSum = 0.0;
    vec3 scatter = vec3(0.0);
    bool nearAny = false;
    for (int k = 0; k < MAX_CLOUDS; k++) {
      if (k >= nAct) break;
      int i = act[k];
      vec2 ti = iv[i];
      if (t < ti.x) break;
      if (t > ti.y) continue;
      vec3 p = ro + rd * t - uCloudPos[i].xyz;
      if (sampleEnvelope(i, p).r < 0.01) continue;
      nearAny = true;
      float dens = cloudDensity(i, p, 0.0);
      if (dens <= 0.0) continue;
      float sigma = dens * SIGMA;
      float od = lightOpticalDepth(i, p, uKeyDir, fract(noiseOffset + float(s) * 0.618034));
      // multiple-scattering octaves (Wrenninge 2015)
      vec3 sun = vec3(0.0);
      float a = 1.0, b = 1.0, c = 1.0;
      for (int o = 0; o < 4; o++) {
        float ph = mix(hgPhase(mu, 0.72 * c), hgPhase(mu, -0.2 * c), 0.28);
        sun += b * exp(-od * a) * ph;
        a *= 0.33; b *= 0.6; c *= 0.5;
      }
      float powder = 1.0 - exp(-sigma * 0.09);
      powder = mix(1.0, powder * 1.6 + 0.12, 0.55 * (0.5 - 0.5 * mu));
      float hy = p.y / uCloudHalf[i].y * 0.5 + 0.5;
      float above = sampleEnvelope(i, p + vec3(0.0, 0.18, 0.0)).r;
      float ao = exp(-above * 2.4) * 0.62 + 0.38 * hy * hy;
      vec3 amb = mix(uAmbientBottom, uAmbientTop, smoothstep(0.0, 0.85, hy)) * ao * AMBIENT_STRENGTH;
      scatter += sigma * (uKeyColor * sun * powder + amb);
      sigmaSum += sigma;
    }
    float dt = FINE_STEP;
    if (sigmaSum > 0.0) {
      float stepT = exp(-sigmaSum * dt);
      L += T * (scatter - scatter * stepT) / sigmaSum;
      T *= stepT;
    } else {
      dt *= nearAny ? 1.6 : 3.0;
    }
    t += dt;
  }
  float alpha = 1.0 - T;
  if (alpha < 0.002) { outColor = vec4(0.0); return; }
  vec3 col = agx(L / alpha * uExposure);
  outColor = vec4(col * alpha, alpha);
}`)}makeTexture3D(e,t,n,r,i,a){let o=this.gl,s=o.createTexture();if(!s)throw Error(`Could not allocate a 3D texture`);o.bindTexture(o.TEXTURE_3D,s),o.texImage3D(o.TEXTURE_3D,0,e,n,r,i,0,t,o.UNSIGNED_BYTE,null),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MAG_FILTER,o.LINEAR);for(let e of[o.TEXTURE_WRAP_S,o.TEXTURE_WRAP_T,o.TEXTURE_WRAP_R])o.texParameteri(o.TEXTURE_3D,e,a);return s}makeNoise(e,t){let n=this.gl,r=this.makeTexture3D(n.RGBA8,n.RGBA,e,e,e,n.REPEAT),i=C(n,`#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 outColor;
uniform float uSlice;
uniform int uMode;

uvec3 pcg3d(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 hash3(ivec3 c, int seed) {
  uvec3 h = pcg3d(uvec3(c + ivec3(seed * 157, seed * 311, seed * 73) + 4096));
  return vec3(h) * (1.0 / 4294967295.0);
}
ivec3 wrap(ivec3 c, int period) { return ((c % period) + period) % period; }
float worley(vec3 p, int period, int seed) {
  vec3 x = p * float(period);
  ivec3 cell = ivec3(floor(x));
  vec3 f = fract(x);
  float d = 1e9;
  for (int k = -1; k <= 1; k++)
  for (int j = -1; j <= 1; j++)
  for (int i = -1; i <= 1; i++) {
    ivec3 o = ivec3(i, j, k);
    vec3 r = vec3(o) + hash3(wrap(cell + o, period), seed) - f;
    d = min(d, dot(r, r));
  }
  return 1.0 - clamp(sqrt(d), 0.0, 1.0);
}
vec3 grad(ivec3 c, int period, int seed) { return normalize(hash3(wrap(c, period), seed + 17) * 2.0 - 1.0); }
float perlin(vec3 p, int period, int seed) {
  vec3 x = p * float(period);
  ivec3 c = ivec3(floor(x));
  vec3 f = fract(x);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n000 = dot(grad(c + ivec3(0,0,0), period, seed), f - vec3(0,0,0));
  float n100 = dot(grad(c + ivec3(1,0,0), period, seed), f - vec3(1,0,0));
  float n010 = dot(grad(c + ivec3(0,1,0), period, seed), f - vec3(0,1,0));
  float n110 = dot(grad(c + ivec3(1,1,0), period, seed), f - vec3(1,1,0));
  float n001 = dot(grad(c + ivec3(0,0,1), period, seed), f - vec3(0,0,1));
  float n101 = dot(grad(c + ivec3(1,0,1), period, seed), f - vec3(1,0,1));
  float n011 = dot(grad(c + ivec3(0,1,1), period, seed), f - vec3(0,1,1));
  float n111 = dot(grad(c + ivec3(1,1,1), period, seed), f - vec3(1,1,1));
  return mix(mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
             mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y), u.z);
}
float worleyFbm(vec3 p, int period, int seed) {
  return worley(p, period, seed) * 0.625 + worley(p, period * 2, seed + 1) * 0.25 + worley(p, period * 4, seed + 2) * 0.125;
}
float remap(float v, float a, float b, float c, float d) { return c + (v - a) / (b - a) * (d - c); }
void main() {
  vec3 p = vec3(vUv, uSlice);
  if (uMode == 0) {
    float pf = perlin(p, 4, 1) * 0.5 + perlin(p, 8, 2) * 0.25 + perlin(p, 16, 3) * 0.125;
    pf = clamp(pf * 0.9 + 0.5, 0.0, 1.0);
    float w = worleyFbm(p, 4, 5);
    float pw = clamp(remap(pf, w - 1.0, 1.0, 0.0, 1.0), 0.0, 1.0);
    outColor = vec4(pw, worleyFbm(p, 4, 9), worleyFbm(p, 8, 13), worleyFbm(p, 16, 21));
  } else {
    outColor = vec4(worleyFbm(p, 4, 31), worleyFbm(p, 8, 37), worleyFbm(p, 16, 41), 1.0);
  }
}`),a=n.createFramebuffer();n.useProgram(i),n.uniform1i(n.getUniformLocation(i,`uMode`),t),n.bindFramebuffer(n.FRAMEBUFFER,a),n.viewport(0,0,e,e);for(let t=0;t<e;t++)n.framebufferTextureLayer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,r,0,t),n.uniform1f(n.getUniformLocation(i,`uSlice`),(t+.5)/e),n.drawArrays(n.TRIANGLES,0,3);return n.bindFramebuffer(n.FRAMEBUFFER,null),n.deleteFramebuffer(a),n.deleteProgram(i),r}upload(e,t){let r=this.gl;r.bindTexture(r.TEXTURE_3D,this.atlas),r.pixelStorei(r.UNPACK_ALIGNMENT,1),r.texSubImage3D(r.TEXTURE_3D,0,0,0,e*n.z,n.x,n.y,n.z,r.RG,r.UNSIGNED_BYTE,t)}u(e){return this.loc.has(e)||this.loc.set(e,this.gl.getUniformLocation(this.prog,e)),this.loc.get(e)??null}draw(e,t){let r=this.gl;r.bindFramebuffer(r.FRAMEBUFFER,null),r.viewport(0,0,this.canvas.width,this.canvas.height),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT);let i=e.slice(0,this.slots);if(i.length===0)return;r.useProgram(this.prog),r.uniform2f(this.u(`uSizeKm`),t[0],t[1]),r.uniform2f(this.u(`uResolution`),this.canvas.width,this.canvas.height),r.uniform1f(this.u(`uSlotCount`),this.slots),r.uniform3f(this.u(`uSlotTexel`),1/n.x,1/n.y,1/n.z),r.uniform3fv(this.u(`uKeyDir`),b.keyDir),r.uniform3fv(this.u(`uKeyColor`),b.keyColor),r.uniform3fv(this.u(`uAmbientTop`),b.ambientTop),r.uniform3fv(this.u(`uAmbientBottom`),b.ambientBottom),r.uniform1f(this.u(`uExposure`),b.exposure);let a=new Float32Array(40),o=new Float32Array(40),s=new Float32Array(40);i.forEach((e,t)=>{a.set([e.x,e.y,0,e.slot],t*4),o.set([e.half[0],e.half[1],e.half[2],0],t*4),s.set([e.growth,e.seed%997,1,e.fade],t*4)}),r.uniform1i(this.u(`uCloudCount`),i.length),r.uniform4fv(this.u(`uCloudPos[0]`),a),r.uniform4fv(this.u(`uCloudHalf[0]`),o),r.uniform4fv(this.u(`uCloudParam[0]`),s);let c=(e,t,n)=>{r.activeTexture(r.TEXTURE0+e),r.bindTexture(r.TEXTURE_3D,t),r.uniform1i(this.u(n),e)};c(0,this.noiseShape,`uNoiseShape`),c(1,this.noiseDetail,`uNoiseDetail`),c(2,this.atlas,`uAtlas`),r.drawArrays(r.TRIANGLES,0,3)}dispose(){let e=this.gl;e.deleteTexture(this.noiseShape),e.deleteTexture(this.noiseDetail),e.deleteTexture(this.atlas),e.deleteProgram(this.prog)}},T=2400,E=2400,D=7e3,O=e=>1-(1-e)*(1-e),k=e=>e-Math.floor(e);function A(t,n){return{x:(t.x-n.width/2)*e,y:(n.height/2-t.y)*e}}function j(t,n){return{x:t.x/e+n.width/2,y:n.height/2-t.y/e}}var M=1.2;function N(t){return{x:t[0]/e*M,y:t[1]/e*M+3}}function P(e,t,n,r=0){let i=N(t);return{x:i.x*2+r>=n.width?(n.width-r)/2:Math.min(n.width-i.x-r,Math.max(i.x,e.x)),y:i.y*2>=n.height?n.height/2:Math.min(n.height-i.y,Math.max(i.y,e.y))}}function F(e){return I(e)*4800/1e3}function I(e){return 9*(.75+.5*k(e*.6180339887))}var L=class{slots;windy;clouds=[];nextId=1;constructor(e,t=!0){this.slots=e,this.windy=t}get list(){return this.clouds}get count(){return this.clouds.filter(e=>e.fadingAt===null).length}position(e,t){if(!this.windy)return{x:e.cx,y:e.cy};let n=Math.max(0,t-e.bornAt),r=k(e.seed*.137)*Math.PI*2;return{x:e.cx+I(e.seed)*n/1e3,y:e.cy+Math.sin(n/D*Math.PI*2+r)*3}}add(e,t,n,r,i){if(e.length===0)return null;let a=e.map(e=>A(e,t)),o=p(a)??p(m(a[0],1.6));if(!o)return null;let s=this.clouds.filter(e=>e.fadingAt===null);s.length>=this.slots-1&&this.fade(s[0].id,r);let c=this.freeSlot();if(c<0){let e=this.clouds.filter(e=>e.fadingAt!==null).sort((e,t)=>(e.fadingAt??0)-(t.fadingAt??0))[0];if(!e)return null;this.clouds=this.clouds.filter(t=>t.id!==e.id),c=e.slot}let l=g(o.points,o.closed,n),u=P(j(o.center,t),l.half,t,this.windy&&!i?F(n):0),d={id:this.nextId++,slot:c,cx:u.x,cy:u.y,half:l.half,seed:n,envelope:_(l),bornAt:i?r-T:r,fadingAt:null,fadeMs:900};return this.clouds=[...this.clouds,d],d}freeSlot(){let e=new Set(this.clouds.map(e=>e.slot));for(let t=0;t<this.slots;t++)if(!e.has(t))return t;return-1}fade(e,t,n=900){this.clouds=this.clouds.map(r=>r.id===e&&r.fadingAt===null?{...r,fadingAt:t,fadeMs:n}:r)}settle(e,t){return this.windy&&t.width>0&&(this.clouds=this.clouds.map(n=>n.fadingAt!==null||e-n.bornAt<2400?n:this.position(n,e).x+N(n.half).x+I(n.seed)*2400/1e3>=t.width?{...n,fadingAt:e,fadeMs:E}:n)),this.clouds=this.clouds.filter(t=>t.fadingAt===null||e-t.fadingAt<t.fadeMs),this.clouds.some(t=>e-t.bornAt<2400||t.fadingAt!==null)?`busy`:this.windy&&this.clouds.length>0?`drift`:`still`}rescale(e,t){if(e.width<=0||e.height<=0)return;let n=t.width/e.width,r=t.height/e.height;this.clouds=this.clouds.map(e=>({...e,cx:e.cx*n,cy:e.cy*r}))}frame(e,t){return this.clouds.map(n=>{let r=A(this.position(n,t),e),i=O(Math.min(1,Math.max(0,(t-n.bornAt)/T))),a=n.fadingAt===null?1:1-Math.min(1,(t-n.fadingAt)/n.fadeMs);return{slot:n.slot,x:r.x,y:r.y,half:n.half,growth:i,seed:n.seed,fade:a}})}},R=280,z=10,B=33,V=100,H=Math.min(1,Math.max(.5,devicePixelRatio*.45)),U=6e5;function W(e){return e instanceof Element&&!!e.closest(`a, button, input, select, textarea, video, [data-sky-ignore]`)}function G(t){let n=document.querySelector(`[data-sky]`);if(!n)return null;let r=document.createElement(`div`);r.className=`sky-field`,r.setAttribute(`aria-hidden`,`true`);let i=document.createElement(`canvas`),o=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);o.classList.add(`sky-trace`);let s=document.createElementNS(`http://www.w3.org/2000/svg`,`path`);o.append(s),r.append(i,o);let c;try{c=new w(i)}catch(e){return console.warn(`Clouds by the bio are off:`,e),null}n.prepend(r),n.classList.add(`has-sky`),n.dataset.skyState=`ready`;let l=new L(c.slots,!t),u=a(1554098974),d=()=>Math.floor(u()*1e6),f={width:0,height:0},p=!1,m=!1,h=0,g=0,_=0,v=-1/0,y=()=>{let e={width:r.clientWidth,height:r.clientHeight};if(e.width===f.width&&e.height===f.height)return;l.rescale(f,e),f=e;let t=Math.min(H,Math.sqrt(U/Math.max(1,e.width*e.height)));i.width=Math.max(1,Math.round(e.width*t)),i.height=Math.max(1,Math.round(e.height*t)),o.setAttribute(`viewBox`,`0 0 ${e.width} ${e.height}`),x()},b=()=>{h=0;let t=performance.now();_&&(g+=Math.min(V,t-_)),_=t;let r=l.settle(g,f);(r!==`drift`||g-v>=B)&&(c.draw(l.frame(f,g),[f.width*e,f.height*e]),v=g),n.dataset.skyCount=String(l.count),l.list.length>0&&n.classList.add(`sky-found`),r!==`still`&&m?x():_=0};function x(){h||=requestAnimationFrame(b)}let S=e=>{let n=l.add(e,f,d(),g,t);n&&c.upload(n.slot,n.envelope),x()},C=()=>{p||(p=!0,y(),r.classList.add(`is-in`))};new IntersectionObserver(e=>{m=e.some(e=>e.isIntersecting),m&&(C(),x())}).observe(r),new ResizeObserver(y).observe(r);let T=document.documentElement,E=null,D=(e,t)=>{let n=r.getBoundingClientRect();return{x:e-n.left,y:t-n.top}},O=(e,t)=>{let n=r.getBoundingClientRect();return e>=n.left&&e<=n.right&&t>=n.top&&t<=n.bottom},k=()=>{E&&s.setAttribute(`d`,E.map((e,t)=>`${t?`L`:`M`}${e.x.toFixed(1)} ${e.y.toFixed(1)}`).join(``))},A=e=>{C(),E=[e],o.classList.remove(`is-gone`),T.classList.add(`sky-drawing`),k()},j=e=>{if(!E)return;let t=E[E.length-1];Math.hypot(e.x-t.x,e.y-t.y)<2||(E=[...E,e],k())},M=e=>{E&&e&&S(E),E=null,o.classList.add(`is-gone`),T.classList.remove(`sky-drawing`)};document.addEventListener(`pointerdown`,e=>{e.pointerType!==`touch`&&e.button===0&&!W(e.target)&&O(e.clientX,e.clientY)&&(e.preventDefault(),A(D(e.clientX,e.clientY)))}),window.addEventListener(`pointermove`,e=>{e.pointerType!==`touch`&&(E?j(D(e.clientX,e.clientY)):T.classList.toggle(`sky-aim`,O(e.clientX,e.clientY)&&!W(e.target)))},{passive:!0}),window.addEventListener(`pointerup`,e=>{e.pointerType!==`touch`&&E&&M(!0)}),window.addEventListener(`pointercancel`,e=>{e.pointerType!==`touch`&&M(!1)});let N=0,P=null,F=0,I=!1,G=()=>{window.clearTimeout(N),N=0,P=null};n.addEventListener(`touchstart`,e=>{if(G(),e.touches.length!==1||W(e.target))return;let t=e.touches[0];P=D(t.clientX,t.clientY),F=performance.now(),N=window.setTimeout(()=>{P&&(I=!0,A(P))},R)},{passive:!0}),n.addEventListener(`touchmove`,e=>{let t=e.touches[0];if(!t)return;let n=D(t.clientX,t.clientY);I?(e.preventDefault(),j(n)):P&&Math.hypot(n.x-P.x,n.y-P.y)>z&&G()},{passive:!1}),n.addEventListener(`touchend`,()=>{I?M(!0):P&&performance.now()-F<R&&S([P]),I=!1,G()}),n.addEventListener(`touchcancel`,()=>{I&&M(!1),I=!1,G()}),n.addEventListener(`contextmenu`,e=>{(I||E)&&e.preventDefault()});let K=()=>{C();let e=(.08+u()*.84)*f.width,t=(.1+u()*.8)*f.height,n=80+u()*140;S([{x:e-n/2,y:t},{x:e,y:t-n*.12},{x:e+n/2,y:t}])};return n.querySelector(`[data-sky-add]`)?.addEventListener(`click`,K),{addCloud:K,get count(){return l.count},positions:()=>l.list.map(e=>l.position(e,g))}}export{G as mountBioClouds};