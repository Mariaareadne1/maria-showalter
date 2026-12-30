import { HL, clamp, lerp, ss, hex, rnd } from './core.js';
// A cecropia moth, cut from a photograph. The wings are hinged at the body and the lamp shines through them.
const MASK = `uniform sampler2D uWing;uniform vec4 uM;uniform vec3 uF;uniform float uLamp;const vec3 LC=vec3(HL,0.,.16);const float LR=.80;
// uM: x,y,angle,scale of the moth. uF: left wing fold, right wing fold, height
float wingA(vec2 p,float lod){p=rot(uM.z)*(p-uM.xy)/uM.w;float f=p.x<0.?uF.x:uF.y;float x=abs(p.x)/max(cos(f),.12);vec2 uv=vec2(1.-x/1.0,.5+(p.y-.004)/1.3406);if(uv.x<0.||uv.y<0.||uv.y>1.)return 0.;float a=textureLod(uWing,uv,lod).a;float m=.006*exp2(lod*.75);a*=smoothstep(0.,m,uv.x)*smoothstep(0.,m,uv.y)*smoothstep(0.,m,1.-uv.y);return max(a,smoothstep(.12,.04,length(p*vec2(1.,.32)+vec2(0,.04))));}`;
const PANELFS = MASK + `out vec4 o;
void main(){vec2 p=world(gl_FragCoord.xy);vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p);
 float rs=rimShadow(P,SUN,.35,.8)*ballShadow(P,LC,LR,SUN,.4);
 float h=uF.z-P.z;vec2 sp=p+SUN.xy/SUN.z*h;float ms=wingA(sp,clamp(1.5+h*3.2,1.5,5.2));
 vec3 al=mix(uWallD,uWallN,uN)*(.96+.08*fbm(p*2.5));ao*=ballAO(P,n,LC,LR)*(1.-.35*wingA(p,5.)*(1.-uN));
 vec3 warm=vec3(1.,.66,.30);
 float cover=wingA(LC.xy,5.);float lk=mix(1.,.62,uN);
 // from the lamp the wings block whatever sits beyond them
 vec3 toL=LC-P;float zt=(uF.z-P.z);float s=clamp(zt/max(LC.z+.45-P.z,.05),0.,1.);float ls=(uF.z<LC.z+.42)?wingA(mix(p,LC.xy,s*.55),3.5)*.75:0.;
 vec3 lt=warm*uLamp*(lamp(P,n,LC+vec3(0,0,.30),.25)*1.15*lk*(1.-ls)+vec3(exp(-max(length(p-LC.xy)-LR,0.)*4.)*.35*lk));
 vec3 day=dayLight(p,P,n,rs*(1.-ms*.88),ao)*.80+lt*.30*ao;
 vec3 night=vec3(.16,.20,.46)*.17*ao*(1.-ms*.35)+lt*mix(1.,ao,.5)*.62;
 vec3 c=al*mix(day,night,uN);
 // the lamp: a frosted glass globe sitting in the slot
 vec2 q=(p-LC.xy)/LR;float r=length(q),px=1./(uPx*LR);float a=1.-smoothstep(1.-1.5*px,1.+.5*px,r);if(a>0.){vec3 N=vec3(q,sqrt(max(1.-r*r,0.)));
  float limb=mix(.50,1.,pow(N.z,.7));vec3 g=mix(vec3(1.,.55,.20),vec3(1.,.86,.62),smoothstep(0.,.95,N.z))*limb*uLamp*1.55;
  g+=vec3(.55,.53,.50)*(.25+.75*max(dot(N,SUN),0.))*(1.-uN)*.5+vec3(.05,.06,.10)*uN;g+=vec3(1.)*pow(max(dot(N,normalize(SUN+vec3(0,0,1))),0.),60.)*.35*(1.-uN);
  float w=wingA(p,4.5);g*=1.-w*.25;c=mix(c,g,a);}
 o=vec4(c,1);}`;
const WVS = `#version 300 es
precision highp float;uniform vec2 uRes,uC;uniform float uPx,uSide;uniform vec4 uM;uniform vec3 uF;out vec2 uv,wp;out vec3 nn;out float hh;const int G=14;
void main(){int q=gl_VertexID/6,k=gl_VertexID%6;ivec2 g=ivec2(q%G,q/G)+ivec2(k==1||k==2||k==4?1:0,k==2||k==4||k==5?1:0);vec2 s=vec2(g)/float(G);float x=s.x,y=(s.y-.5)*1.3406+.004;
 float f=(uSide<0.?uF.x:uF.y);float a=f*(1.-.35*x*x)+.10*x*x*sign(f)*0.;vec3 p=vec3(uSide*x*cos(a),y,x*sin(a));vec3 n=vec3(-uSide*sin(a),0.,cos(a));
 float c=cos(uM.z),t=sin(uM.z);mat2 R=mat2(c,t,-t,c);p.xy=R*p.xy;n.xy=R*n.xy;hh=p.z*uM.w+uF.z;p.xy*=uM.w*(1.+.10*p.z);uv=vec2(1.-s.x,s.y);nn=n;wp=uM.xy+p.xy;gl_Position=vec4((wp-uC)*uPx/uRes*2.,0,1);}`;
const LIT = `const vec3 LC=vec3(1.25,0.,.16);const vec3 SUN=normalize(vec3(-.52,.62,.72));
vec3 lit(vec3 t,vec2 w,vec3 n,float h,float dens,vec3 thin){float d=length(w-LC.xy);vec3 L=vec3(LC.xy-w,LC.z+.2-h);float dl=dot(L,L);L/=sqrt(dl);
 vec3 key=vec3(1.,.96,.90)*max(dot(n,SUN),0.)*1.12+vec3(.80,.90,1.)*.36;vec3 c=t*mix(key*.92,vec3(.15,.19,.42)*.22,uN);
 float over=smoothstep(1.02,.45,d);vec3 warm=vec3(1.,.66,.30);
 c+=t*warm*uLamp*max(dot(n,L),0.)/(dl+.6)*.55*(1.-over);
 float gl=over*.95+.30*exp(-max(d-.75,0.)*2.4);c+=thin*vec3(1.,.70,.36)*uLamp*gl*dens*mix(.65,1.,uN);return c;}`;
const WFS = `#version 300 es
precision highp float;uniform sampler2D uWing;uniform float uN,uLamp;in vec2 uv,wp;in vec3 nn;in float hh;out vec4 o;
${LIT}
void main(){vec4 s=texture(uWing,uv);vec3 t=pow(s.rgb,vec3(2.2));float a=s.a;if(a<.004)discard;
 // pale scales and the clear windows let the light through, dark veins hold it back
 float l=dot(t,vec3(.35,.45,.2));vec3 thin=pow(t,vec3(.72))*vec3(1.15,.92,.70)*(.22+2.6*l+.8*smoothstep(.25,.7,l));
 vec3 c=lit(t,wp,normalize(nn),hh,1.25,thin);c*=mix(.55,1.,smoothstep(1.,.90,uv.x));o=vec4(c*a,a);}`;
const BFSs = `#version 300 es
precision highp float;uniform sampler2D uBody;uniform float uN,uLamp,uT,uAnt,uPx;uniform vec4 uM;in vec2 q,wp;out vec4 o;
${LIT}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 uv=vec2((q.x+.1686)/.3373,(q.y+.4722)/.7589);vec4 c=vec4(0);float ang=uM.z;mat2 R=mat2(cos(ang),sin(ang),-sin(ang),cos(ang));
 // antennae and head
 vec2 a=vec2(abs(q.x),q.y-.125);float px=1./(uPx*uM.w);for(int i=0;i<1;i++){float t=clamp(a.y/.30,0.,1.);float cx=.018+.150*pow(t,.8)+.035*sin(t*3.+uAnt)*t;float dx=a.x-cx;float w=mix(.0075,.003,t);float in_=step(0.,a.y)*step(a.y,.30);
  float stem=smoothstep(w+px,w,abs(dx))*in_;float len=.040*sin(min(t*1.15,1.)*3.14)+.004;float comb=smoothstep(.50,.15,abs(fract((a.y-abs(dx)*.55)*92.)-.5)*1.)*smoothstep(len,len*.7,abs(dx))*in_;float m=max(stem,comb*.80);vec3 k=lit(vec3(.13,.055,.022),wp,vec3(0,0,1),.9,.5,vec3(.10,.03,.01));c=vec4(k*m,m);}
 float hd=length((q-vec2(0.,.122))/vec2(.058,.046));float hm=smoothstep(1.05,.85,hd+.12*h(floor(q*260.)));vec3 hc=lit(vec3(.20,.055,.022),wp,normalize(vec3(R*((q-vec2(0,.122))*9.),1.)),.9,.2,vec3(.05,.01,0.));float ey=smoothstep(1.1,.8,length((vec2(abs(q.x),q.y)-vec2(.044,.130))/.017));hc=mix(hc,vec3(.008)+vec3(.25)*smoothstep(.007,.002,length(vec2(q.x,q.y)-vec2(sign(q.x)*.040,.137))),ey);c=mix(c,vec4(hc,1.),max(hm,ey));
 if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec4 s=texture(uBody,uv);vec3 t=pow(s.rgb,vec3(2.2));vec3 n=normalize(vec3(R*vec2(q.x*7.5,0.),1.));vec3 k=lit(t,wp,n,.9,.35,t*vec3(.35,.12,.05));k*=mix(.62,1.,smoothstep(.115,.03,abs(q.x)));c=mix(c,vec4(k,1.),s.a);}
 o=c;}`;
const BVS = `#version 300 es
precision highp float;uniform vec2 uRes,uC;uniform float uPx;uniform vec4 uM;out vec2 q,wp;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);q=mix(vec2(-.30,-.50),vec2(.30,.46),k);float c=cos(uM.z),t=sin(uM.z);wp=uM.xy+mat2(c,t,-t,c)*q*uM.w;gl_Position=vec4((wp-uC)*uPx/uRes*2.,0,1);}`;
export default {
  id: 'moth', title: 'Moth', kind: 'switch', sounds: ['wing1', 'wing2', 'hum', 'tick2', 'switch1', 'clink1'],
  async make(E, A, Slide) {
    const gl = E.gl, Pp = E.scene(PANELFS), Pw = E.prog(WVS, WFS), Pb = E.prog(BVS, BFSs), wing = await E.image('assets/moth-wing.webp'), body = await E.image('assets/moth-body.webp');
    const S = new Slide(26, 8.4), wall = { uWallD: hex('#eadfce'), uWallN: hex('#7b6a63') }; let X = -HL, px = X, N = 0, T = 0, fly = 0, ph = 0, fold = .3, ang = .2, z = 0, scale = 1.12, flick = 0, land = 0, was = false, side = 0, air = false, y = 0; let dust = []; const hum = A.loop('hum', { g: 0, lp: 900 });
    return { S, get lum() { return 1 - N; },
      step(dt) {
        T += dt; const x = S.step(dt); X = x; const v = (X - px) / dt; px = X; const u = S.x, mid = Math.sin(clamp(u) * Math.PI); const want = clamp(Math.abs(v) * .9 + (S.drag !== null ? .55 : 0) + mid * 1.2); fly += (want - fly) * (1 - Math.exp(-dt * (want > fly ? 16 : 5)));
        const pp = ph; ph += dt * (3 + 7.2 * clamp(fly * 1.6)); if (fly > .12 && Math.floor(ph) !== Math.floor(pp)) { side ^= 1; A.play(side ? 'wing1' : 'wing2', { g: .10 + .26 * fly, rate: 1.25 + rnd(.3), lp: 2600, pan: X * .35 }); }
        const flap = Math.sin(ph * 6.283), rest = lerp(.42, .10, ss(.5, 1, u)) + .06 * Math.sin(T * 1.3); fold = lerp(rest, .32 + .92 * flap, ss(.04, .45, fly)); z += ((.15 + 1.0 * fly * (.4 + .6 * mid) + .72 * ss(.55, .95, u)) - z) * (1 - Math.exp(-dt * 9)); y = .55 * mid * ss(.05, .5, fly) + .05 * fly * flap;
        ang += ((lerp(.22, 0, ss(.6, 1, u)) - clamp(v * .30, -.75, .75) * mid ** .5) - ang) * (1 - Math.exp(-dt * 8)); scale = lerp(1.10, 1.60, ss(.45, 1, u)) * (1 + .16 * fly * mid);
        N += (ss(.52, .97, u) - N) * (1 - Math.exp(-dt * 6)); if (rnd() < dt * 1.2 && fly > .3 && u > .5) flick = 1; flick *= Math.exp(-dt * 14); hum.set({ g: .16 + .05 * N, lp: 900 - 550 * N, pan: .35 }, .1);
        const isAir = fly > .3; if (air && !isAir) { A.play(u > .5 ? 'tick2' : 'wing2', { g: u > .5 ? .10 : .16, rate: u > .5 ? .6 : .8, pan: X * .35 }); } air = isAir;
        if (fly > .2 && rnd() < dt * 60 * fly) dust.push({ x: X + rnd(-.9, .9), y: y + rnd(-.6, .5), vx: v * .15 + rnd(-.2, .2), vy: rnd(-.25, .1), l: rnd(.6, 1.6), r: rnd(.004, .010) }); for (const q of dust) { q.l -= dt; q.vx *= 1 - dt * 2; q.vy -= dt * .12; q.x += q.vx * dt + Math.sin(T * 5 + q.r * 900) * dt * .08; q.y += q.vy * dt; } dust = dust.filter(q => q.l > 0);
      },
      draw(t) {
        const U = { uT: T, uX: X, uN: N, uM: [X, y + .06, ang, scale], uF: [fold + .02, fold - .02, z], uLamp: (1 - .22 * flick) * (.985 + .015 * Math.sin(T * 47)), uWing: wing, uBody: body, uAnt: T * 2.1 + fly * Math.sin(T * 40), ...wall };
        E.begin(); E.use(Pp, U); E.full(); E.blend('over'); for (const s of [-1, 1]) { E.use(Pw, { ...U, uSide: s }); gl.drawArrays(gl.TRIANGLES, 0, 14 * 14 * 6); } E.use(Pb, U); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        for (const q of dust) { const d = Math.hypot(q.x - HL, q.y); E.spark(q.x, q.y, 0, 0, q.r, 1.5, [1, .7, .35], Math.min(1, q.l * 2) * (1.6 / (d * d + .7)) * (.35 + N)); } E.flush(); E.end({ bloom: .55 + .15 * N, th: .95, vig: .12 + .25 * N, t });
      } };
  } };
