import { HL, clamp, lerp, ss, hex, rnd } from './core.js';
const FS = `uniform sampler2D uText,uSand,uRoom;uniform float uP,uVel,uWet,uErase,uWrite,uGrab;out vec4 o;const float SZ=.17;
float txt(vec2 p,float l){vec2 q=(p-vec2(-2.25,-.6))/vec2(4.5,1.2);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return textureLod(uText,q,l).a*smoothstep(uWrite+.02,uWrite-.02,q.x+(q.y-.5)*.04);}
float sandH(vec2 p){float k=1.-uErase;float a=txt(p,1.6),b=txt(p,4.2);return (-a*.075+b*.050*(1.-a))*k+(ns(p*2.1)-.5)*.045+(ns(p*5.3)-.5)*.014;}
float front(float y,float pr){float t=uT;return 2.75-pr*5.55+.26*sin(y*1.9+t*.7+1.)+.16*sin(y*4.3-t*.9)+.22*(ns(vec2(y*2.4,t*.55))-.5)+.07*(ns(vec2(y*9.,t*1.1))-.5)+.30*y*y;}
vec2 cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 h=h22(i+g);h=.5+.42*sin(uT*.8+6.283*h);float d=length(g+h-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
// foam is a sheet with holes: the holes open up as it ages (k goes 1 to 0)
float lace(vec2 p,float k){vec2 w=vec2(fbm(p*1.7+uT*.10),fbm(p*1.7+11.-uT*.10))-.5;p+=w*.95+.10*(vec2(ns(p*9.),ns(p*9.+5.))-.5);vec2 a=cell(p*vec2(3.4,2.9)),b=cell(p*vec2(8.6,7.6)+3.),c=cell(p*19.);
 float v=ns(p*2.3+4.);float ta=mix(.03,.50,k*k)*(.35+1.3*v),tb=mix(.02,.42,k)*(.3+1.2*ns(p*4.+9.));
 float A=1.-smoothstep(ta*.55,ta+.05,a.y-a.x),B=1.-smoothstep(tb*.5,tb+.06,b.y-b.x),C=1.-smoothstep(.05,.30,c.y-c.x);return clamp(A*(.62+.38*C)+B*(.34+.4*k)*smoothstep(.25,.6,v+k*.4),0.,1.);}
void main(){vec2 p=world(gl_FragCoord.xy);float d=sdPill(p);vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p);float rs=rimShadow(P,SUN,.35,.8);
 vec3 c=uWallD*(.96+.08*fbm(p*2.5))*dayLight(p,P,n,rs,ao);
 float in_=smoothstep(-W*.42+.7/uPx,-W*.42-1.5/uPx,d);
 if(in_>0.){float x=p.x-front(p.y,uP);float dep=smoothstep(0.,2.2,x)*.8+smoothstep(0.,.25,x)*.2;float wet=smoothstep(-.10,.10,p.x-front(p.y,uWet)+(ns(p*7.)-.5)*.10)*step(.001,uWet);
  float un=smoothstep(-.01,.03,x);
  vec2 rf=vec2(ns(p*3.6+vec2(uT*.7,-uT*.3))-.5,ns(p*3.6+vec2(9.-uT*.5,uT*.6))-.5);vec2 q=p+rf*.075*un*dep;
  float e=.012;vec2 g=vec2(sandH(q+vec2(e,0))-sandH(q-vec2(e,0)),sandH(q+vec2(0,e))-sandH(q-vec2(0,e)))/(2.*e);
  float gr=texture(uSand,q*.42).r,g1=texture(uSand,q*.42+vec2(.0022,0)).r,g2=texture(uSand,q*.42+vec2(0,.0022)).r;float dry=1.-max(wet,un);
  vec3 N=normalize(vec3(-g*1.0-vec2(g1-gr,g2-gr)*mix(.7,2.3,dry),1.));
  float h0=sandH(q),sh=0.;for(int i=1;i<8;i++){float s=float(i)*.022;sh=max(sh,(sandH(q+SUN.xy*s)-h0-SUN.z*s*.62)/.022);}sh=1.-smoothstep(0.,1.,sh)*.72;
  vec3 S=vec3(q,-SZ);float edge=rimShadow(S-vec3(0,0,.0),SUN,.35,.6);float sao=mix(.62,1.,smoothstep(0.,.34,-d-W*.4));
  vec3 al=vec3(.80,.615,.415)*(.50+1.10*(gr-.12));al=mix(al,vec3(dot(al,vec3(.4,.4,.2))),.08);al*=1.-.30*txt(q,2.)*(1.-uErase);
  al*=mix(1.,.50,max(wet*.9,un*.75));
  vec3 lt=vec3(1.,.955,.89)*1.30*max(dot(N,SUN),0.)*sh*edge+vec3(.80,.90,1.)*.36*sao;vec3 s=al*lt;
  // wet sand is a mirror for a moment
  vec3 Nw=normalize(vec3(-g*.55-vec2(g1-gr,g2-gr)*.20,1.));vec3 rd=reflect(vec3(0,0,-1),Nw);float gls=wet*(1.-un);s+=gls*(vec3(.85,.95,1.)*.10*sao+vec3(1.,.97,.9)*pow(max(dot(Nw,normalize(SUN+vec3(0,0,1.))),0.),38.)*.28*edge);
  if(x>-.4){// water
   float ca=pow(abs(1.-abs(ns(q*4.+uT*.5)*2.-1.)),7.)*.7+pow(abs(1.-abs(ns(q*6.5-uT*.6+5.)*2.-1.)),8.)*.5;s+=un*al*vec3(1.,1.,.9)*ca*.95*edge*smoothstep(0.,.6,x)*(1.-dep*.35);
   vec3 tint=mix(vec3(.86,.97,.95),vec3(.10,.58,.62),dep);vec3 w=s*tint+vec3(.03,.26,.29)*dep*.62*(.55+.45*edge);
   vec2 wg=vec2(ns(p*2.6+vec2(uT*1.1,0.)+.05)-ns(p*2.6+vec2(uT*1.1,0.)-.05),ns(p*2.6+vec2(uT*1.1+4.,.05))-ns(p*2.6+vec2(uT*1.1+4.,-.05)));vec3 Wn=normalize(vec3(-wg*1.4-vec2(.9*exp(-max(x,0.)*7.),0.),1.));
   w+=vec3(1.,.98,.93)*pow(max(dot(Wn,normalize(SUN+vec3(0,0,1.))),0.),160.)*.9*edge+vec3(.7,.9,1.)*.06*(1.-Wn.z)*8.;s=mix(s,w,un);
   // foam: thick at the lip, lace behind it that stretches and dissolves
   vec2 fu=vec2(p.x-front(p.y,uP)*.72,p.y);float k_=exp(-max(x,0.)*1.05);float lc=lace(fu,k_);float grain=.72+.28*ns(p*60.);float mv=clamp(abs(uVel)*.9+.25,0.,1.);
   float lip=smoothstep(-.015,.02,x)*smoothstep(.17+.10*ns(vec2(p.y*7.,uT)),.0,x-.02);float band=smoothstep(.0,.06,x)*exp(-max(x-.05,0.)*mix(1.6,.85,mv));
   float f=clamp(lip*(.62+.5*ns(p*24.+uT))+lc*band*1.15+smoothstep(.62,.80,ns(fu*2.2+3.))*lc*.35*un*exp(-max(x,0.)*.5),0.,1.);
   float fs=smoothstep(.30,-.02,-x)*smoothstep(-.10,0.,x)*(1.-un);s*=1.-fs*.35; // the lip throws a small shadow ahead of it
   vec3 fc=vec3(.98,.985,.97)*(vec3(1.,.96,.9)*.86*edge*(.75+.35*grain)+vec3(.8,.9,1.)*.30*sao);s=mix(s,fc,f*.96);
   // suds left on the sand
  }
  float men=exp(-pow((d+W*.50)*26.,2.));s*=1.-men*.25;c=mix(c,s,in_);}
 o=vec4(max(c,0.),1);}`;
export default {
  id: 'tide', title: 'Tide', kind: 'hold', sounds: ['sea', 'foam', 'splash', 'drop', 'paper2', 'thud', 'bubble2'],
  async make(E, A) {
    const P = E.scene(FS), sand = await E.image('assets/sand.webp', { repeat: true }), room = await E.image('assets/room.webp', { repeat: true });
    const T = E.text((x, s) => { x.font = '600 .56px Sans'; x.textAlign = 'center'; x.filter = 'blur(2px)'; x.fillText(s, 2.25, .62); x.filter = 'none'; }, 4.5, 1.2, 260);
    const S = { p: 0, v: 0, ph: 'idle', t: 0, hold: false, wet: 0, erase: 0, write: 1.1, text: 'Hold to delete' }; T.draw(S.text); let C = 0, bits = []; const sea = A.loop('sea', { g: 0, lp: 1200 }), foam = A.loop('foam', { g: 0 }); const go = p => { S.ph = p; S.t = 0; };
    const scratch = () => A.play('paper2', { g: .5, rate: .72, lp: 2600 });
    return { S, lum: 1, hold(on) { S.hold = on; if (on && S.ph === 'idle') A.play('thud', { g: .10, rate: 1.6 }); },
      step(dt) {
        C += dt; S.t += dt; const t = S.t; let to = 0, k = 7, c = 5.2;
        if (S.ph === 'idle') { if (S.hold) { to = 1.12; k = 2.7; c = 2.5; } else { to = 0; k = 6; c = 4.9; } if (S.p > .985) { go('over'); S.erase = 0; A.play('splash', { g: .30, rate: .7, lp: 5000 }); } }
        else if (S.ph === 'over') { to = 1.08; k = 9; c = 6; S.erase = ss(0, .3, t); if (t > .55) go('back'); }
        else if (S.ph === 'back') { to = 0; k = 3.1; c = 3.7; if (t > 1.9) { go('wrote'); S.text = 'Deleted'; T.draw(S.text); S.erase = 0; S.write = -.05; scratch(); A.play('paper2', { g: .4, rate: .62, lp: 2200, delay: .42 }); } }
        else if (S.ph === 'wrote') { S.write = .22 + .62 * ss(0, .85, t); if (t > 2.3) go('again'); }
        else if (S.ph === 'again') { to = 1.12; k = 8; c = 4.6; if (S.p > .99) { S.erase = 1; if (t > .8) go('clear'); } }
        else if (S.ph === 'clear') { to = 0; k = 3.6; c = 3.9; if (t > 1.6) { go('rewrite'); S.text = 'Hold to delete'; T.draw(S.text); S.erase = 0; S.write = -.05; scratch(); A.play('paper2', { g: .4, rate: .8, lp: 2400, delay: .38 }); A.play('paper2', { g: .4, rate: .66, lp: 2400, delay: .74 }); } }
        else if (S.ph === 'rewrite') { S.write = -.05 + 1.15 * ss(0, 1.15, t); if (t > 1.2) go('idle'); }
        S.v += ((to - S.p) * k - S.v * c) * dt; S.p += S.v * dt; S.p = clamp(S.p, -.02, 1.12); S.wet = Math.max(S.wet - dt * (S.ph === 'idle' && !S.hold && t > .1 ? .075 : .012), S.p, 0); const sp = Math.abs(S.v);
        const fx = 2.3 - S.p * 4.6; sea.set({ g: clamp(sp * .95 + S.p * .16, 0, .95), lp: 700 + 3600 * clamp(sp * 1.1) + 900 * S.p, rate: S.v > 0 ? 1.05 : .9, pan: clamp(fx * .22, -.5, .5) }, .09); foam.set({ g: clamp((S.v < -.03 ? sp * 1.1 : sp * .45) + (S.p > .1 ? .05 : 0), 0, .6), pan: clamp(fx * .22, -.5, .5) }, .12);
      },
      draw(t) { E.begin(); E.use(P, { uT: C, uText: T.t, uSand: sand, uRoom: room, uP: S.p, uVel: S.v, uWet: S.wet, uErase: S.erase, uWrite: S.write, uWallD: hex('#dfeaec') }); E.full(); E.end({ bloom: .25, th: 1.1, vig: .12, t }); } };
  } };
