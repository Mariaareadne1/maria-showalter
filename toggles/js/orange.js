import { HL, clamp, lerp, ss, hex, rnd } from './core.js';
const G = `const float R=.93;uniform float uA,uGlow;uniform sampler2D uTex;
vec4 slice(vec2 q,float l){q=rot(uA)*q;return textureLod(uTex,q*.5+.5,l);}`;
const PANELFS = G + `out vec4 o;
void main(){vec2 p=world(gl_FragCoord.xy);vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p);
 float ZT=.10; // the slice lies in the slot, its face just above the wall
 vec2 hs=p+SUN.xy/SUN.z*(ZT-.12-P.z)-vec2(uX,0.);float hd=length(hs);float pen=.03+.16*(ZT-P.z);float in_=1.-smoothstep(R-pen,R+pen,hd);
 vec3 thru=pow(slice(hs/R*.98,4.).rgb,vec3(2.2))*vec3(1.,.62,.30)*.62*smoothstep(R+.05,R-.12,hd); // sun through the fruit
 float rs=rimShadow(P,SUN,.35,.8);float ca=1.-.55*smoothstep(R+.32,R-.05,length(p-vec2(uX,0.)));ao*=ca;
 vec3 al=mix(uWallD,uWallN,uN)*(.96+.08*fbm(p*2.5));
 vec3 sun=vec3(1.,.955,.89)*.95*max(dot(n,SUN),0.)*rs;
 vec3 day=dayLight(p,P,n,rs*(1.-in_),ao)+sun*thru*in_*1.35;
 // backlit: light leaks out through each segment and fans across the wall
 vec2 r=p-vec2(uX,0.);float d=length(r);vec3 sg=pow(slice(normalize(r+1e-5)*.60,4.2).rgb,vec3(2.2));float ray=dot(sg,vec3(.4,.5,.1));
 ray=mix(1.,smoothstep(.10,.52,ray)*1.7+.25,.55);
 vec3 gl=vec3(1.,.42,.055)*uGlow;float z=step(sdPill(p),-.02);
 vec3 lt=gl*(lamp(P,n,vec3(uX,0.,.30),.10)*2.5*ray+vec3(z*exp(-max(d-R,0.)*3.2)*1.2));
 vec3 night=vec3(.22,.28,.60)*.11*ao+lt*mix(1.,ao,.4);
 o=vec4(al*mix(day,night,uN),1);}`;
const FRUIT = G + `uniform sampler2D uRoom;out vec4 o;
void main(){vec2 p=world(gl_FragCoord.xy)-vec2(uX,0.);float px=1./(uPx*R);
 vec2 side=(p+vec2(-.014,.062))/R;vec2 q=p/R;float r=length(q),rs=length(side);
 float aT=1.-smoothstep(1.-px*1.5,1.+px*.5,r),aS=1.-smoothstep(1.-px*1.5,1.+px*.5,rs);if(max(aT,aS)<=0.)discard;
 // peel, seen on the lower edge
 vec2 pn=normalize(side+1e-5);float por=ns(rot(uA)*pn*38.+rs*20.);vec3 pc=vec3(.86,.30,.012)*(.75+.35*por);
 float pl=max(dot(vec3(pn*.93,.35),SUN),0.);vec3 peel=pc*mix(vec3(.42)+vec3(1.,.95,.88)*pl*.8,vec3(.04,.045,.09)+vec3(1.,.42,.06)*uGlow*.45,uN)*(.72+.28*smoothstep(1.,.96,rs));
 float l0=0.;vec3 t=pow(slice(q,l0).rgb,vec3(2.2));
 // pulp relief from the photo, so the light can move over it
 float e=.0055;mat2 M=rot(-uA);vec2 g=vec2(dot(slice(q+vec2(e,0),1.).rgb-slice(q-vec2(e,0),1.).rgb,vec3(.4)),dot(slice(q+vec2(0,e),1.).rgb-slice(q-vec2(0,e),1.).rgb,vec3(.4)));
 float flesh=smoothstep(.88,.80,r)*smoothstep(.10,.16,r);vec3 N=normalize(vec3(-g*2.1*flesh+q*smoothstep(.93,1.,r)*.9,1.));
 vec3 V=vec3(0,0,1),h=normalize(SUN+V);float sp=pow(max(dot(N,h),0.),90.)*flesh;
 float sat_=max(t.r-t.b,0.);vec3 al=mix(t,t*vec3(1.05,.86,.45),.35*flesh);
 vec3 day=al*(vec3(1.,.96,.9)*(.70*max(dot(N,SUN),0.)/.72)+vec3(.85,.92,1.)*.34)+al*al*vec3(.32,.18,.02);
 vec3 rd=reflect(-V,N);vec2 ru=vec2(atan(rd.x,-rd.y)/(2.*PI)+.5,.5+asin(clamp(rd.z,-1.,1.))/PI);vec3 rm=pow(textureLod(uRoom,ru,3.).rgb,vec3(2.2));
 day+=vec3(1.,.97,.92)*sp*1.5+rm*.05*flesh;
 // stained glass: membranes and pith hold the light back, the pulp lets it through
 float Lm=dot(t,vec3(.35,.55,.1));vec3 pul=mix(vec3(1.,.13,.006),vec3(1.,.40,.035),smoothstep(.10,.62,Lm));
 float f1=dot(slice(q,1.2).rgb,vec3(.3,.6,.0)),f2=dot(slice(q,5.).rgb,vec3(.3,.6,.0));float fib=clamp(pow(f1/max(f2,.05),4.5),.22,1.9)*.85;
 float rind=smoothstep(.845,.90,r),core=smoothstep(.15,.07,r);float mem=smoothstep(.10,.42,pow(slice(q,2.5).b,2.2));vec3 em=pul*fib*(2.15-1.1*r*r)*mix(1.,.34,mem);em=mix(em,vec3(1.,.36,.045)*.70*(1.25-.5*smoothstep(.9,1.,r))*(.7+.4*Lm),rind);em=mix(em,vec3(1.,.42,.10)*.8,core*.8);
 vec3 night=em*uGlow*.62*vec3(1.05,.8,.6)+al*vec3(.10,.09,.12)*.25+vec3(.6,.7,1.)*sp*.10;
 vec3 c=mix(day,night,uN);c=mix(peel,c,aT);float a=max(aT,aS);o=vec4(c*a,a);}`;
export default {
  id: 'orange', title: 'Orange', kind: 'switch', sounds: ['slide', 'wood1', 'wood2', 'thud', 'roll', 'switch1', 'hum'],
  async make(E, A, Slide) {
    const Pp = E.scene(PANELFS), Pf = E.scene(FRUIT), tex = await E.image('assets/orange.webp'), room = await E.image('assets/room.webp', { repeat: true });
    const S = new Slide(78, 13.5), wall = { uWallD: hex('#d3e3ea'), uWallN: hex('#5a6484') }; let ang = 0, X = -HL, px = X, N = 0, glow = 0, gv = 0, was = false, quiet = 0, drops = []; const roll = A.loop('roll', { g: 0, lp: 700, rate: .7 }), slide = A.loop('slide', { g: 0, lp: 3000 }), hum = A.loop('hum', { g: 0, lp: 500 });
    return { S, get lum() { return 1 - N; },
      step(dt) { X = S.step(dt); N += (ss(.28, .85, S.x) - N) * (1 - Math.exp(-dt * 8)); ang += (X - px) / .93; const sp = Math.abs(X - px) / dt; px = X; quiet -= dt;
        const g = ss(.45, .95, S.x); gv += ((g - glow) * 90 - gv * 11) * dt; glow += gv * dt; roll.set({ g: clamp(sp / 5) * .5, pan: X * .3 }); slide.set({ g: clamp(sp / 4.5) * .5, rate: .85 + clamp(sp / 6) * .3, pan: X * .3 }, .03); hum.set({ g: .10 * glow }, .1);
        if (S.hit > .3) { A.play(X > 0 ? 'wood1' : 'wood2', { g: clamp(S.hit * .2, .3, .7), rate: .78 + rnd(.05), lp: 1700, pan: X * .4 }); A.play('thud', { g: clamp(S.hit * .22, .25, .7), rate: 1.05, pan: X * .4 }); const d = X > 0 ? 1 : -1; if (S.hit > 1.6) for (let i = 0; i < 9; i++) { const a = rnd(-1.1, 1.1), v = rnd(1.2, 3.8); drops.push({ x: X + d * .9 * Math.cos(a), y: .9 * Math.sin(a), vx: d * Math.cos(a) * v, vy: Math.sin(a) * v + .7, l: rnd(.25, .55), r: rnd(.008, .02) }); } }
        if ((N > .5) !== was) { was = N > .5; A.play('switch1', { g: .24, rate: was ? .85 : 1.0, lp: 3800 }); }
        for (const q of drops) { q.l -= dt; q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } drops = drops.filter(q => q.l > 0); },
      draw(t) { const U = { uT: t, uX: X, uN: N, uA: ang, uGlow: Math.max(glow, 0), uTex: tex, uRoom: room, ...wall }; E.begin(); E.use(Pp, U); E.full(); E.blend('over'); E.use(Pf, U); E.full(); for (const q of drops) E.spark(q.x, q.y, q.vx * .006, q.vy * .006, q.r, .6, N > .5 ? [1, .45, .08] : [1, .75, .35], (N > .5 ? 1.6 : .5) * Math.min(1, q.l * 8)); E.flush(); E.end({ bloom: .3 + .5 * N, th: 1, vig: .12 + .3 * N, t }); } };
  } };
