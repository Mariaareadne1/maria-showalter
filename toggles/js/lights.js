import { clamp, ss, hex } from './core.js';
// Six clear bulbs seen from straight above, packed side by side in a long slot.
const N = 6, GAP = .86;
const FS = `uniform sampler2D uText,uRoom;uniform float uLv[6];uniform float uAmb,uK;out vec4 o;
const float CAM=8.5,R=.405,CZ=.05;
vec3 room(vec3 d,float l){vec2 u=vec2(atan(d.x,-d.y)/(2.*PI)+.5,.5+asin(clamp(d.z,-1.,1.))/PI);return pow(textureLod(uRoom,u,l).rgb,vec3(2.2));}
vec3 temp(float k){return mix(vec3(.9,.10,.012),mix(vec3(1.,.40,.09),vec3(1.,.63,.29),smoothstep(.45,1.,k)),smoothstep(.05,.45,k));}
float bx(int i){return ${GAP}*(float(i)-2.5);}
vec2 pj(vec3 q){return q.xy*CAM/(CAM-q.z);}
float seg(vec2 p,vec2 a,vec2 b,out float h){vec2 d=b-a;h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h);}
// a tall window with four panes, somewhere up in the room
float window(vec3 rd,vec3 dir,vec2 sz,float s){vec3 t=normalize(cross(vec3(0,1,0),dir)),b=cross(dir,t);float w=dot(rd,dir);if(w<.05)return 0.;vec2 q=vec2(dot(rd,t),dot(rd,b))/w;vec2 a=sz-abs(q);float m=smoothstep(-s,s,min(a.x,a.y));vec2 g=abs(vec2(q.x,q.y));return m*smoothstep(.012,.012+s*1.6,g.x)*smoothstep(.012,.012+s*1.6,g.y);}
void main(){float px=uK/uPx;vec2 p=world(gl_FragCoord.xy)*uK;vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p);float d=sdPill(p);vec3 al=uWallN*(.94+.12*fbm(p*3.));
 float ks=rimShadow(P,SUN,.35,.7);vec3 cool=vec3(.80,.88,1.);
 // shade under every bulb, with the bright spot that clear glass throws into its own shadow
 float gs=1.,cau=0.;for(int i=0;i<6;i++){vec3 c=vec3(bx(i),0.,CZ);vec3 v=c-P;float t=dot(v,SUN);vec3 q=v-SUN*t;float r=length(q)/R;float on=step(0.,t);gs*=1.-on*(.50*smoothstep(1.12,.92,r)*smoothstep(.25,.95,r)+.20*smoothstep(1.,.2,r));cau+=on*smoothstep(.62,.0,length(q-vec3(.10,-.12,0.))/R)*.55;}
 vec3 lt=cool*uAmb*(ao*.42+(ks*gs+cau*ks)*max(dot(n,SUN),0.)*.95);vec3 hot=vec3(0);
 for(int i=0;i<6;i++){float lv=uLv[i];vec3 l=vec3(bx(i),0.,CZ+.05)-P;float d2=dot(l,l);hot+=temp(lv)*lv*max(dot(n,l/sqrt(d2))*.78+.22,0.)/(d2+.10);}
 lt+=hot*.42*mix(1.,ao,.5);vec3 c=al*lt;
 vec2 tq=(p-vec2(-2.70,-1.44))/vec2(5.40,.72);if(tq.x>0.&&tq.x<1.&&tq.y>0.&&tq.y<1.){float a=texture(uText,tq).a;c=mix(c,vec3(.96,.92,.84)*(lt*.55+.34),a);}
 int i=int(clamp(floor(p.x/${GAP}+3.),0.,5.));vec3 C=vec3(bx(i),0.,CZ);float lv=uLv[i];vec3 T=temp(lv);
 vec3 ro=vec3(0,0,CAM),rd0=normalize(vec3(p,-CAM));
 vec3 oc=ro-C;float b=dot(oc,rd0),det=b*b-dot(oc,oc)+R*R;float ed=(length(cross(oc,rd0))-R);
 float ga=smoothstep(px,-px,ed);
 if(ga>0.){vec3 H=ro+rd0*(-b-sqrt(max(det,0.)));vec3 G=normalize(H-C);float nz=max(dot(G,-rd0),0.);
  // the glass is a thin shell: it only bends the view close to its edge
  vec2 q=p-G.xy*pow(1.-nz,2.)*.10;vec3 s=c;
  // socket: a brass cup sunk in the floor, with its rolled lip and a black ceramic ring
  vec2 bc=pj(vec3(C.xy,-.40));vec2 u=q-bc;float r=length(u);vec2 ur=u/max(r,1e-4);
  s*=1.-.55*smoothstep(.34,.20,r);
  {float a=smoothstep(.232+px,.232-px,r);vec3 m=vec3(.035,.038,.036);vec3 Nn=normalize(vec3(ur*smoothstep(.20,.232,r)*1.2,1.));vec3 k=m*(cool*uAmb*(.4+1.*max(dot(Nn,SUN),0.))+T*lv*3.);s=mix(s,k,a);}
  {float t=(r-.178)/.030;float a=smoothstep(1.+px/.03,1.-px/.03,abs(t));vec3 Nn=normalize(vec3(ur*clamp(t,-1.,1.),sqrt(max(1.-t*t,0.))+.08));vec3 rr=reflect(rd0,Nn);vec3 m=vec3(.95,.66,.27);
   vec3 k=m*(room(rr,3.)*uAmb*1.5+cool*uAmb*.10+vec3(1.)*pow(max(dot(rr,SUN),0.),22.)*uAmb*1.6+T*lv*(.7+1.5*max(-t,0.)));s=mix(s,k,a);}
  {float a=smoothstep(.150+px,.150-px,r);vec3 k=vec3(.10,.085,.065)*(cool*uAmb*.35*(.3+.7*smoothstep(.15,.0,r))+T*lv*2.2);k*=.75+.25*sin(r*230.);s=mix(s,k,a);}
  // frosted glass stem in the middle, with its pinched top
  {vec2 v=q-pj(vec3(C.xy,-.16));float rr=length(v);float a=smoothstep(.066+px,.066-px,rr);vec3 Nn=normalize(vec3(v/.066,sqrt(max(1.-rr*rr/.0044,0.))+.1));vec3 k=vec3(.30,.33,.33)*uAmb*(.3+.8*max(dot(Nn,SUN),0.))+cool*uAmb*.5*pow(1.-max(Nn.z,0.),2.)+vec3(1.)*uAmb*pow(max(dot(reflect(rd0,Nn),SUN),0.),40.)+T*lv*(.55+.8*pow(1.-max(Nn.z,0.),1.5));s=mix(s,k,a*.72);}
  // filament: a cage of thin wire that zigzags up and down around the stem
  float core=0.,wire=0.,hal=0.;float tw=.22+float(i)*.9;vec2 top=pj(vec3(C.xy,.13));
  for(int k=0;k<12;k++){float a0=tw+float(k)*PI/6.,a1=a0+PI/6.;bool up=(k&1)==0;vec3 A=vec3(cos(a0),sin(a0),0.)*(up?.118:.232)+vec3(C.xy,up?.15:-.12),B=vec3(cos(a1),sin(a1),0.)*(up?.232:.118)+vec3(C.xy,up?-.12:.15);
   float h;float ds=seg(q,pj(A),pj(B),h);float w=.0058;float coil=.72+.28*sin(h*150.);core=max(core,smoothstep(w+px*.8,w-px*.5,ds)*coil);hal+=exp(-ds*ds*900.);
   if(up){float h2;float dw=seg(q,top,pj(A),h2);wire=max(wire,smoothstep(.0032+px*.8,.0032-px*.4,dw));}}
  {float dc=length(q-top);wire=max(wire,smoothstep(.017+px,.017-px,dc));}
  s=mix(s,vec3(.42,.40,.37)*uAmb*.9+T*lv*1.3,wire*.85);
  s=mix(s,vec3(.23,.19,.16)*uAmb,core*.9*(1.-min(lv,1.)));
  s+=T*(core*lv*(3.+13.*lv)+hal*lv*lv*.30);
  // light hanging in the gas and in the glass itself
  float rr=length(p-pj(C))/R;s+=mix(T,vec3(1.,.42,.09),.35)*lv*lv*vec3(1.,.90,.74)*(.60*exp(-rr*rr*4.2)+.07+.22*smoothstep(.70,1.,rr));
  // the shell: edges go dense and green, and everything around the bulb slides over the dome
  float F=.045+.955*pow(1.-nz,4.);s*=mix(vec3(.97,.985,.98),vec3(.40,.50,.47),pow(1.-nz,2.2));
  vec3 rd=reflect(rd0,G);vec3 rf=room(rd,1.5)*uAmb*1.25;
  vec3 W1=normalize(vec3(-.50,.62,.62)),W2=normalize(vec3(.72,-.42,.42));
  float w1=window(rd,W1,vec2(.30,.42),.03),w2=window(rd,W2,vec2(.16,.34),.05);
  s=s*(1.-F)+rf*F;s+=vec3(.93,.97,1.)*uAmb*(w1*(.75+.35*smoothstep(-.4,.5,rd.y))+w2*.20);
  // the inside of the far wall mirrors the same window upside down, small and dim
  {vec2 v=(p-pj(C))/R;vec2 g=rot(.68)*(v-vec2(.40,-.46));g.x+=g.y*g.y*1.1;s+=vec3(.85,.93,1.)*uAmb*.20*smoothstep(.10,.05,abs(g.x))*smoothstep(.24,.14,abs(g.y));}
  // neighbours: each lit filament shows up in the glass next to it
  for(int j=0;j<6;j++){float l2=uLv[j];vec3 v=vec3(bx(j),0.,CZ)-H;if(j==i){continue;}float t=dot(v,rd);float dd=length(v-rd*max(t,0.));s+=temp(l2)*l2*step(0.,t)*(F*.8+.10)*(5.*exp(-dd*dd*46.)+1.1*smoothstep(R,R*.7,dd));}
  // own light caught on the inner wall
  s+=T*lv*.55*exp(-pow((rr-.90)*22.,2.))*(.5+.5*ns(vec2(atan(G.y,G.x)*3.,float(i))));
  c=mix(c,s,ga);}
 o=vec4(max(c,0.),1);}`;
export default {
  id: 'lights', title: 'String lights', kind: 'load', sounds: ['tick1', 'tick2', 'clink1', 'hum', 'switch1', 'switch2'],
  async make(E, A) {
    const P = E.scene(FS, [GAP * 2.5, .55, .09, .44]), wall = hex('#3f6257'), room = await E.image('assets/room.webp', { repeat: true }); const T = E.text((x, pct) => { x.font = '600 .22px Sans'; x.textAlign = 'left'; x.fillText('Loading', .28, .36); x.textAlign = 'right'; x.fillText(pct + '%', 5.14, .36); }, 5.40, .72, 250);
    const S = { t: 0, ph: 'load', p: 0, last: -1 }, lv = new Float32Array(N), vel = new Float32Array(N), on = Array(N).fill(false), hum = A.loop('hum', { g: 0, lp: 420 }); const scale = [0, 2, 4, 7, 9, 12, 14, 16]; let q = -1, C = 0;
    const go = ph => { S.ph = ph; S.t = 0; q = -1; };
    return { S, click() { if (S.ph !== 'load') { go('load'); S.p = 0; } },
      step(dt) {
        S.t += dt; C += dt; let t = S.t;
        if (S.ph === 'load') { const u = clamp((t - .7) / 7.6); S.p = clamp(u + .03 * Math.sin(u * 13) * (1 - u)); if (u >= 1 && t > 8.7) go('done'); } else if (S.ph === 'done') { S.p = 1; if (t > 3.9) go('off'); } else if (t > 1.1) { go('load'); } t = S.t;
        if (S.ph === 'off') S.p = 1 - ss(0, .5, t);
        for (let i = 0; i < N; i++) {
          const k = S.p * N - i, want = S.ph === 'load' && k >= .30 || S.ph === 'done' || (S.ph === 'off' && t < (N - 1 - i) * .06); if (want !== on[i]) { on[i] = want; const pan = (i / (N - 1) - .5) * .8; if (want) { A.play('switch1', { g: .16, rate: 1.3, pan }); A.play('clink1', { g: .34, rate: 1.05 * 2 ** (scale[i] / 12), pan, rev: .5 }); } else A.play('switch2', { g: .20, rate: 1.2, pan }); }
          let to = want ? 1 : 0; if (S.ph === 'load' && want) to = .22 + .78 * ss(.30, 1.05, k); if (S.ph === 'done') { if (t < 1.35) to = .35 + .65 * ss(.2, 1, .5 + .5 * Math.cos((t * 5.2 - i * .8))); else to = .80 + .20 * Math.sin(C * (2.1 + i * .37) + i * 2.4) + (Math.sin(C * 1.7 + i * 1.9) > .93 ? .25 : 0); const nq = Math.floor(t / .13); if (nq !== q && t < 1.05) { q = nq; A.play('clink1', { g: .20, rate: 1.05 * 2 ** (scale[q % 8] / 12), pan: (q % 8) / 8 - .5, rev: .7 }); } }
          const up = to > lv[i]; vel[i] += ((to - lv[i]) * (up ? 110 : 45) - vel[i] * (up ? 17 : 13)) * dt; lv[i] = Math.max(0, lv[i] + vel[i] * dt); }
        const sum = lv.reduce((a, b) => a + b, 0) / N; hum.set({ g: .09 * sum }, .08); const r = Math.round(S.p * 100); if (r !== S.last) { S.last = r; S.dirty = 1; }
      },
      draw(t) { if (S.dirty) { T.draw(S.last); S.dirty = 0; } E.begin(); E.use(P, { uT: t, uK: Math.max(.86, 5.80 / (E.size[0] / E.px)), uText: T.t, uRoom: room, uLv: lv.map(v => Math.min(v, 1.35)), uAmb: .62, uWallN: wall }); E.full(); E.end({ bloom: .75, th: .9, vig: .32, t }); } };
  } };
