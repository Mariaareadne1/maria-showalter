import { HL, clamp, lerp, ss, hex, rnd } from './core.js';
const FS = `uniform sampler2D uText,uRoom;uniform float uLv[8],uSw[8];uniform float uAmb;out vec4 o;
vec3 room(vec3 d){vec2 u=vec2(atan(d.x,-d.y)/(2.*PI)+.5,.5+asin(clamp(d.z,-1.,1.))/PI);return pow(textureLod(uRoom,u,2.).rgb,vec3(2.2));}
float wy(float x){float s=(x+2.)*2.;float f=fract(s);return .52-.055*sin(f*PI)+.05*sin(x*1.1+.4)-.10*smoothstep(1.4,2.2,abs(x));}
vec2 anchor(int i){float x=-1.75+.5*float(i);return vec2(x,wy(x)-.0);}
vec3 temp(float k){return mix(vec3(.9,.10,.012),mix(vec3(1.,.42,.10),vec3(1.,.66,.32),smoothstep(.45,1.,k)),smoothstep(.05,.45,k));}
void main(){vec2 p=world(gl_FragCoord.xy);vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p);vec3 al=uWallN*(.95+.10*fbm(p*2.8));
 float ks=rimShadow(P,SUN,.35,.8);vec3 lt=vec3(.62,.74,1.)*uAmb*(ao*.45+.8*ks*max(dot(n,SUN),0.));vec3 hot=vec3(0);
 for(int i=0;i<8;i++){vec2 a=anchor(i);vec3 L=vec3(a+vec2(sin(uSw[i])*.5,-.52),-.02);vec3 l=L-P;float d2=dot(l,l);float lv=uLv[i];hot+=temp(lv)*lv*max(dot(n,l/sqrt(d2))*.8+.2,0.)/(d2+.07);}
 // the slot keeps some light in, so the wall beyond the rim is lit from just above it
 lt+=hot*.36*mix(1.,ao,.6);vec3 c=al*lt;
 vec2 q=(p-vec2(-2.4,-1.86))/vec2(4.8,.62);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float a=texture(uText,q).a;c=mix(c,vec3(.95,.92,.86)*(lt*.8+.18),a);}
 // cable
 float w0=wy(p.x);float cd=(p.y-w0);float cr=.021;float inx=smoothstep(2.17,2.15,abs(p.x));float shd=smoothstep(.10,.0,length(vec2(0.,p.y-w0+.10)));c*=1.-.40*shd*inx;
 {float a=smoothstep(cr+1./uPx,cr-1./uPx,abs(cd))*inx;float ny=clamp(cd/cr,-1.,1.);float tw=.5+.5*sin(p.x*95.+ny*1.7);vec3 N=normalize(vec3(0.,ny,sqrt(max(1.-ny*ny,0.))+.15));vec3 m=vec3(.035,.05,.04)*(.6+.7*tw);vec3 k=m*(vec3(.62,.74,1.)*uAmb*(.6+1.6*max(dot(N,SUN),0.))+hot*(.10+.22*max(-ny,0.)));c=mix(c,k,a);}
 for(int i=0;i<8;i++){vec2 a=anchor(i);vec2 r=rot(uSw[i])*(p-a)/1.2;if(abs(r.x)>.42||r.y>.2||r.y<-.95)continue;float lv=uLv[i];
  // soft shadow of the glass, only while it is dark
  float sdw=length((r-vec2(.10,-.56))*vec2(1.,.8));c*=1.-.26*smoothstep(.26,.05,sdw)*(1.-lv);
  // glass: a pear shape turned on a lathe
  float y=r.y+.47;float rad=y<0.?sqrt(max(.185*.185-y*y,0.)):mix(.185,.066,smoothstep(0.,.235,y));float in_=step(-.185,y)*step(y,.262);
  float px=1.2/uPx;float ed=y<0.?length(vec2(r.x,y))-.185:abs(r.x)-rad;float ga=smoothstep(px,-px,ed)*step(y,.262);
  if(ga>0.){float u=y<0.?r.x/.185:clamp(r.x/max(rad,.001),-1.,1.);float slope=y<0.?y/.185:-(-.119*6.*(y/.235)*(1.-y/.235)/.235)*.55;vec3 N=normalize(vec3(u,slope*(y<0.?1.:1.),sqrt(max(1.-u*u-(y<0.?slope*slope:0.),0.))+.02));N.xy=N.xy*rot(uSw[i]);
   float F=.05+.95*pow(1.-max(N.z,0.),3.5);vec3 rd=reflect(vec3(0,0,-1),N);vec3 rf=room(rd)*uAmb*1.1;
   c=c*mix(vec3(.93,.95,.94),vec3(.55,.6,.6),F)+rf*F*.9;c+=vec3(.75,.85,1.)*uAmb*(smoothstep(.988,.995,dot(rd,SUN))*2.6+smoothstep(.97,.99,dot(rd,normalize(vec3(.6,-.5,.55))))*.18);
   // filament: a little zigzag on two posts
   vec2 f=r-vec2(0.,-.475);float zz=abs(fract((f.x+.078)/.052)-.5)*2.;float fy=(zz-.5)*.085;float fd=abs(f.y-fy)*.42;float fx=smoothstep(.082,.076,abs(f.x));float core=smoothstep(.0045+px*.5,.0015,fd)*fx;
   float post=smoothstep(.004+px*.6,.002,abs(abs(f.x)-mix(.078,.022,smoothstep(0.,.19,f.y))))*step(0.,f.y)*step(f.y,.24);c=mix(c,vec3(.16,.15,.14)*(uAmb+lv*1.6),post*.8);
   vec3 t=temp(lv);c=mix(c,vec3(.10,.095,.09)*uAmb,core*.8*(1.-lv));c+=t*(core*lv*(5.+16.*lv)+lv*lv*(1.15*exp(-dot(f*vec2(1.,1.25),f*vec2(1.,1.25))*70.)+.20*ga*(.35+.65*smoothstep(-.035,-.0,ed))+.17));}
  // socket
  vec2 s=r-vec2(0.,-.115);float sw=.071-.006*smoothstep(-.02,.12,s.y)+.0035*sin(s.y*210.)*step(s.y,.02);float sa=smoothstep(sw+px*.6,sw-px*.6,abs(s.x))*smoothstep(-.105,-.099,s.y)*smoothstep(.135,.128,s.y);
  if(sa>0.){float u=s.x/sw;vec3 N=normalize(vec3(u,.12*cos(s.y*210.)*step(s.y,.02),sqrt(max(1.-u*u,0.))+.05));vec3 V=vec3(0,0,1);bool br=s.y<.02;vec3 m=br?vec3(.62,.42,.16):vec3(.045,.06,.05);
   vec3 k=m*(vec3(.7,.8,1.)*uAmb*(.35+1.1*max(dot(N,SUN),0.))+temp(lv)*lv*(br?1.1:.35)*(.35+smoothstep(.02,-.10,s.y)));k+=(br?vec3(1.,.8,.45):vec3(1.))*pow(max(dot(N,normalize(SUN+V)),0.),br?26.:50.)*uAmb*(br?.8:.35);c=mix(c,k,sa);}
 }
 o=vec4(max(c,0.),1);}`;
export default {
  id: 'lights', title: 'String lights', kind: 'load', sounds: ['tick1', 'tick2', 'clink1', 'hum', 'switch1', 'switch2'],
  async make(E, A) {
    const P = E.scene(FS), wall = hex('#84503f'), room = await E.image('assets/room.webp', { repeat: true }); const T = E.text((x, pct) => { x.font = '600 .235px Sans'; x.textAlign = 'left'; x.fillText('Loading', .13, .31); x.textAlign = 'right'; x.fillText(pct + '%', 4.67, .31); }, 4.8, .62, 240);
    const S = { t: 0, ph: 'load', p: 0, last: -1 }, lv = new Float32Array(8), vel = new Float32Array(8), sw = new Float32Array(8), sv = new Float32Array(8), on = Array(8).fill(false), hum = A.loop('hum', { g: 0, lp: 420 }); const scale = [0, 2, 4, 7, 9, 12, 14, 16]; let q = -1, C = 0;
    const go = ph => { S.ph = ph; S.t = 0; q = -1; };
    return { S, click() { if (S.ph !== 'load') { go('load'); S.p = 0; } },
      step(dt) {
        S.t += dt; C += dt; let t = S.t;
        if (S.ph === 'load') { const u = clamp((t - .7) / 5.4); S.p = clamp(u + .03 * Math.sin(u * 13) * (1 - u)); if (u >= 1 && t > 6.5) go('done'); } else if (S.ph === 'done') { S.p = 1; if (t > 3.7) go('off'); } else if (t > 1.1) { go('load'); } t = S.t;
        if (S.ph === 'off') S.p = 1 - ss(0, .5, t);
        for (let i = 0; i < 8; i++) {
          const want = S.ph === 'load' && S.p >= (i + .9) / 8 || S.ph === 'done' || (S.ph === 'off' && t < (7 - i) * .06); if (want !== on[i]) { on[i] = want; const pan = (i / 7 - .5) * .7; if (want) { sv[i] += (i % 2 ? 1 : -1) * 1.1; A.play('switch1', { g: .16, rate: 1.3, pan }); A.play('clink1', { g: .34, rate: 1.05 * 2 ** (scale[i] / 12), pan, rev: .5 }); } else A.play('switch2', { g: .20, rate: 1.2, pan }); }
          let to = want ? 1 : 0; if (S.ph === 'done') { const k = t * 7 - i; if (t < 1.35) to = .35 + .65 * ss(.2, 1, .5 + .5 * Math.cos((t * 5.2 - i * .8))); else to = .80 + .20 * Math.sin(C * (2.1 + i * .37) + i * 2.4) + (Math.sin(C * 1.7 + i * 1.9) > .93 ? .25 : 0); const nq = Math.floor(t / .13); if (nq !== q && t < 1.05) { q = nq; A.play('clink1', { g: .20, rate: 1.05 * 2 ** (scale[q % 8] / 12), pan: (q % 8) / 8 - .5, rev: .7 }); } }
          const up = to > lv[i]; vel[i] += ((to - lv[i]) * (up ? 170 : 60) - vel[i] * (up ? 15 : 14)) * dt; lv[i] = Math.max(0, lv[i] + vel[i] * dt); sv[i] += (-sw[i] * 46 - sv[i] * 2.1) * dt; sw[i] += sv[i] * dt + .0; }
        const sum = lv.reduce((a, b) => a + b, 0) / 8; hum.set({ g: .09 * sum }, .08); const r = Math.round(S.p * 100); if (r !== S.last) { S.last = r; S.dirty = 1; }
      },
      draw(t) { if (S.dirty) { T.draw(S.last); S.dirty = 0; } E.begin(); E.use(P, { uT: t, uText: T.t, uRoom: room, uLv: lv.map(v => Math.min(v, 1.35)), uSw: sw.map((v, i) => v + .02 * Math.sin(C * 1.1 + i)), uAmb: .34, uWallN: wall }); E.full(); E.end({ bloom: .75, th: .9, vig: .32, t }); } };
  } };
