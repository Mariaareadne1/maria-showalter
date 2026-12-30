import { HL, clamp, lerp, ss, hex, rnd } from './core.js';
// Clear glass with a cat's eye twist. The light on the wall is traced through the glass, ray by ray.
const BALL = `
const float R=.88,BZ=.36;uniform mat3 uRot;uniform vec3 uL;
vec4 swirl(vec3 w){vec3 q=uRot*w/R;float r=length(q.yz);float tw=atan(q.z,q.y)+q.x*2.3+.25*sin(q.x*3.);
 vec4 c=vec4(0);float env=smoothstep(.60,.42,length(q*vec3(.72,1.25,1.25)));
 for(int i=0;i<4;i++){float a=tw+float(i)*PI*.5;a=mod(a+PI,2.*PI)-PI;float th=.030+.035*r;float d=exp(-pow(a*r/th,4.))*env;
  vec3 k=i==0?vec3(.02,.42,.62):i==1?vec3(1.,.42,.05):i==2?vec3(.05,.16,.72):vec3(.95,.90,.80);c+=vec4(k*d,d);}
 return c;}`;
const PANELFS = BALL + `uniform sampler2D uCau;out vec4 o;
void main(){vec2 p=world(gl_FragCoord.xy);vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p);vec3 c0=vec3(uX,0,BZ);
 float rs=rimShadow(P,uL,.35,1.1),bs=ballShadow(P,c0,R,uL,.16);ao*=mix(1.,ballAO(P,n,c0,R),.6);
 vec3 al=mix(uWallD,uWallN,uN)*(.96+.08*fbm(p*2.5));
 vec2 cu=clamp(p/vec2(9.,6.)+.5,.004,.996);float fl=step(sdPill(p),-W*.55);vec3 cau=mix(texture(uCau,vec2(cu.x*.5+.5,cu.y)).rgb,texture(uCau,vec2(cu.x*.5,cu.y)).rgb,smoothstep(-W*.15,-W*.95,sdPill(p))); float edge=smoothstep(.0,.05,abs(sdPill(p)+W*.5)); 
 vec3 day=dayLight(p,P,n,rs*mix(.16,1.,bs),ao)+vec3(1.,.95,.88)*cau*rs*.95;
 float pool=exp(-dot(p-vec2(.2,.1),p-vec2(.2,.1))*.075);
 vec3 night=vec3(.20,.34,.62)*.13*ao+vec3(1.,.94,.86)*(  .46*pool*max(dot(n,uL)+.12,0.)*rs*mix(.04,1.,bs)+cau*rs*4.2);
 o=vec4(al*mix(day,night,uN),1);}`;
const BALLFS = BALL + `uniform sampler2D uBg,uRoom;out vec4 o;
vec3 room(vec3 d){vec2 u=vec2(atan(d.x,-d.y)/(2.*PI)+.5,.5+asin(clamp(d.z,-1.,1.))/PI);vec3 c=pow(textureLod(uRoom,u,1.).rgb,vec3(2.2));return mix(vec3(dot(c,vec3(.33))),c,.5)*(1.+5.*smoothstep(.62,1.,dot(c,vec3(.33))));}
vec3 look(vec3 s,vec3 d,float io,vec3 N2){vec3 r=refract(d,-N2,io);if(dot(r,r)<.1)r=reflect(d,-N2);if(r.z>-.03)return room(r)*mix(.8,.03,uN);
 float t=(-D-s.z)/r.z;vec2 h=s.xy+r.xy*t;if(sdPill(h)>-.12){t=max((0.-s.z)/r.z,0.);h=s.xy+r.xy*t;}return textureLod(uBg,((h-uC)*uPx)/uRes+.5,0.).rgb;}
void main(){vec2 p=world(gl_FragCoord.xy);vec2 q=(p-vec2(uX,0.))/R;float r2=dot(q,q),px=1./(uPx*R);if(r2>1.+4.*px)discard;
 vec3 N=vec3(q,sqrt(max(1.-r2,0.)));vec3 V=vec3(0,0,-1);vec3 d=refract(V,N,1./1.5);float len=-2.*dot(d,N);
 vec4 acc=vec4(0);float jit=h21(gl_FragCoord.xy);const int S=34;float dt=len/float(S);
 for(int i=0;i<S;i++){vec3 w=(N+d*(float(i)+jit)*dt)*R;vec4 s=swirl(w);if(s.a>.004){float a=1.-exp(-s.a*dt*26.);vec3 col=s.rgb/s.a;
   float foc=pow(max(dot(w/R,-uL)*.6+.4,0.),2.);float lit=mix(.55+1.25*foc,.42+2.6*foc,uN);acc+=vec4(col*lit,1.)*a*(1.-acc.a);}}
 vec3 e=N+d*len;vec3 s=vec3(uX,0,BZ)+e*R; vec3 bg;bg.r=look(s,d,1.485,e).r;bg.g=look(s,d,1.5,e).g;bg.b=look(s,d,1.52,e).b;
 vec3 c=bg*mix(vec3(1),vec3(.90,.97,.96),len*.5)*(1.-acc.a)+acc.rgb;
 // a few seeds, the tiny bubbles real glass has
 for(int i=0;i<5;i++){vec3 b=(vec3(h11(float(i)+.3),h11(float(i)+4.1),h11(float(i)+8.7))-.5)*1.1;b=b*uRot;float t=dot(b-N,d);float g=length(N+d*t-b);float rb=.016+.012*h11(float(i)+2.);c+=smoothstep(rb,rb*.6,g)*smoothstep(rb*.2,rb,g)*.35*mix(1.,.3,uN);}
 float nv=max(N.z,0.);float F=.04+.96*pow(1.-nv,5.);vec3 rd=reflect(V,N);vec3 rf=rd.z>-.1?room(rd):mix(uWallD,uWallN,uN)*mix(.8,.04,uN);
 c=mix(c,rf*mix(1.,.05,uN),min(F*mix(1.,.8,uN),.85));
 float sp=smoothstep(.9925,.9975,dot(rd,uL));vec3 bk=reflect(d,-e);c+=vec3(1.,.97,.92)*(sp*9.+pow(max(dot(rd,uL),0.),60.)*.28)*mix(1.,.8,uN);
 c+=vec3(1.,.97,.92)*smoothstep(.965,.995,dot(e,-uL))*mix(.9,1.5,uN)*(1.-acc.a*.6); // the bright focus on the far side
 c*=mix(.72,1.,smoothstep(0.,.42,nv));float a=1.-smoothstep(1.-1.5*px,1.+.5*px,sqrt(r2));o=vec4(c*a,a);}`;
const CVS = `#version 300 es
precision highp float;uniform vec3 uL;uniform float uX,uIor,uPl;uniform mat3 uRot;out vec2 old;out vec3 tint;out float nl;out vec2 pos;const float R=.88,BZ=.36,HL=${HL.toFixed(3)};const int G=96;
float sd(vec2 p){p.x-=clamp(p.x,-HL,HL);return length(p)-1.;}
vec4 swirl(vec3 w){vec3 q=uRot*w/R;float r=length(q.yz);float tw=atan(q.z,q.y)+q.x*2.3+.25*sin(q.x*3.);vec4 c=vec4(0);float env=smoothstep(.60,.42,length(q*vec3(.72,1.25,1.25)));
 for(int i=0;i<4;i++){float a=tw+float(i)*1.5708;a=mod(a+3.14159,6.28318)-3.14159;float th=.05+.05*r;float d=exp(-pow(a*r/th,4.))*env;vec3 k=i==0?vec3(.02,.55,.75):i==1?vec3(1.,.42,.05):i==2?vec3(.05,.2,.95):vec3(.95,.88,.72);c+=vec4(k*d,d);}return c;}
void main(){int q=gl_VertexID/6,v=gl_VertexID%6;ivec2 g=ivec2(q%G,q/G)+ivec2(v==1||v==2||v==4?1:0,v==2||v==4||v==5?1:0);vec2 s=vec2(g)/float(G)*2.-1.;
 vec2 u=s*sqrt(max(1.-.5*s.yx*s.yx,0.))*.995;vec3 A=normalize(cross(uL,vec3(0,1,.2))),B=cross(uL,A);vec3 n=A*u.x+B*u.y+uL*sqrt(max(1.-dot(u,u),0.));
 float F=1.-pow(1.-dot(n,uL),4.);vec3 d=refract(-uL,n,1./uIor);float len=-2.*dot(d,n);vec3 e=n+d*len;vec3 r=refract(d,-e,uIor);if(dot(r,r)<.1)r=d;
 vec4 ac=vec4(0);for(int i=0;i<9;i++){vec4 k=swirl((n+d*len*(float(i)+.5)/9.)*R);ac+=k;}ac*=len/9.;tint=mix(vec3(1),ac.rgb/max(ac.a,1e-3),1.-exp(-ac.a*13.))*exp(-ac.a*.75)*F;
 vec3 S=vec3(uX,0,BZ)+e*R;float t=max((uPl-S.z)/min(r.z,-.04),0.);vec2 h=S.xy+r.xy*t;
 old=u*R;nl=uL.z;pos=h/vec2(4.5,3.);gl_Position=vec4(pos.x*.5+(uPl<-.1?-.5:.5),pos.y,0,1);}`;
const CFS = `#version 300 es
precision highp float;in vec2 old;in vec3 tint;in float nl;in vec2 pos;uniform vec3 uMask;uniform float uK;out vec4 o;
void main(){if(max(abs(pos.x),abs(pos.y))>1.)discard;vec2 a=dFdx(old),b=dFdy(old);float k=abs(a.x*b.y-a.y*b.x)*uK;o=vec4(uMask*tint*min(k,9.),0);}`;
export default {
  id: 'marble', title: 'Marble', kind: 'switch', sounds: ['roll', 'clink1', 'clink2', 'clink3', 'wood1', 'switch2'],
  async make(E, A, Slide) {
    const gl = E.gl, Pp = E.scene(PANELFS), Pb = E.scene(BALLFS), Pc = E.prog(CVS, CFS), room = await E.image('assets/room.webp', { repeat: true }); const CT = E.target(1800, 600);
    const S = new Slide(62, 11.5), wall = { uWallD: hex('#e9ecee'), uWallN: hex('#4a6072') }; let ang = .5, X = -HL, px = X, N = 0, was = false; const roll = A.loop('roll', { g: 0, hp: 260, lp: 5200, rate: 1.8 });
    const nm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
    return { S, get lum() { return 1 - N; },
      step(dt) { X = S.step(dt); N += (ss(.25, .9, S.x) - N) * (1 - Math.exp(-dt * 9)); ang += (X - px) / .88; const sp = Math.abs(X - px) / dt; px = X;
        roll.set({ g: clamp(sp / 4.5) * .62, rate: 1.35 + clamp(sp / 7) * 1.1, pan: X * .3 }); if (S.hit > .25) { A.play(rnd() < .5 ? 'clink1' : 'clink2', { g: clamp(S.hit * .16, .05, .55), rate: 1.25 + rnd(.15), pan: X * .4, rev: .25 }); A.play('wood1', { g: clamp(S.hit * .08, 0, .22), rate: 1.4, pan: X * .4 }); }
        if ((N > .5) !== was) { was = N > .5; A.play('switch2', { g: .22, rate: was ? .9 : 1.1 }); } },
      draw(t) {
        const c = Math.cos(ang), s = Math.sin(ang), T1 = .55, ct = Math.cos(T1), st = Math.sin(T1); const roty = [[c, 0, -s], [0, 1, 0], [s, 0, c]], rz = [[ct, st, 0], [-st, ct, 0], [0, 0, 1]]; const m = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) m.push(rz[i].reduce((a, v, k) => a + v * roty[k][j], 0));
        const L = nm([lerp(-.52, .74, ss(0, 1, N)), lerp(.62, .26, N), lerp(.72, .56, N) + .55 * Math.sin(N * Math.PI)]), U = { uT: t, uX: X, uN: N, uRot: m, uL: L, uRoom: room, uCau: CT.t, ...wall };
        E.begin(); E.bind(CT); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); E.blend('add'); [[1.485, [1, 0, 0]], [1.505, [0, 1, 0]], [1.53, [0, 0, 1]]].forEach(([i, k]) => { for (const pl of [-.52, 0]) { E.use(Pc, { ...U, uPl: pl, uIor: i, uMask: k, uK: L[2] * (900 / 9) * (600 / 6) }); gl.drawArrays(gl.TRIANGLES, 0, 96 * 96 * 6); } }); E.blend();
        const B = E.back(); E.bind(B); E.use(Pp, U); E.full(); E.paste(); E.blend('over'); E.use(Pb, { ...U, uBg: B.t }); E.full(); E.blend(); E.end({ bloom: .4 + .35 * N, th: 1.0, vig: .12 + .3 * N, t });
      } };
  } };
