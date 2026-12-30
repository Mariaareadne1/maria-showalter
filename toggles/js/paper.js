import { HL, clamp, lerp, ss, hex, rnd } from './core.js';
const FS = `uniform sampler2D uText,uText2;uniform float uTh,uFire,uSlide,uLv;out vec4 o;const float PZ=-.10;
float field(vec2 p){return (2.02-p.x)/4.04+(fbm(p*2.1+3.)-.5)*.34+(ns(p*8.)-.5)*.045+(ns(p*26.)-.5)*.014-.05*p.y*p.y+.03;}
float paperSd(vec2 p){p.x-=uSlide;return sdPill(p)+.185;}
float text(sampler2D s,vec2 p){vec2 q=(p-vec2(-2.,-.45))/vec2(4.,.9);return (q.x<0.||q.x>1.||q.y<0.||q.y>1.)?0.:texture(s,q).a;}
void main(){vec2 p=world(gl_FragCoord.xy);float d=sdPill(p);vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p);float rs=rimShadow(P,SUN,.35,.8);
 float fl=.86+.14*sin(uT*27.)*sin(uT*17.3)+.10*(ns(vec2(uT*9.,2.))-.5);vec3 warm=vec3(1.,.50,.16)*uFire*fl;float fx=2.02-(uTh+.0)*4.04;
 vec3 fireL=vec3(0);for(int i=0;i<3;i++){float y=(float(i)-1.)*.52;vec3 L=vec3(clamp(fx,-2.,2.)+.18*sin(float(i)*2.+uT*3.),y+.12,.34);fireL+=lamp(P,n,L,.16);}fireL*=.62;
 vec3 amb=dayLight(p,P,n,rs,ao)*uLv;vec3 al=uWallN*(.95+.10*fbm(p*2.6));
 // the paper throws a shadow on the slot floor
 vec2 sp=p+SUN.xy/SUN.z*(PZ-P.z);float ps=smoothstep(.05,-.05,paperSd(sp))*smoothstep(-.03,.03,field(sp-vec2(uSlide,0.))-uTh);
 vec3 lt=amb*(1.-ps*.55*step(P.z,PZ))+warm*fireL*mix(1.,ao,.6);
 float t2=text(uText2,p);vec3 fa=mix(al,vec3(.90,.87,.80),t2*step(P.z,-.3)*.88);vec3 c=fa*lt;
 // ash dust on the floor where paper has gone
 vec2 pp=p-vec2(uSlide,0.);float e=field(pp)-uTh;float pd=paperSd(p);float px=1./uPx;
 float gone=smoothstep(.0,-.02,e)*smoothstep(0.,-.06,pd);float aged=smoothstep(-.0,-.55,e);
 float fk=smoothstep(.60,.70,ns(pp*7.+fbm(pp*5.)*2.))*smoothstep(-.42,-.03,e);float dust=smoothstep(.55,.9,ns(pp*30.))*.35*(1.-aged*.7);
 vec3 ash=vec3(.115,.11,.108)*(.55+.9*ns(pp*38.))*lt*1.25+vec3(1.,.20,.02)*smoothstep(-.14,-.015,e)*pow(ns(pp*15.+uT*.6),3.)*uFire*1.6;c=mix(c,ash,gone*clamp(fk*.92+dust,0.,1.));
 // the paper itself
 float pa=smoothstep(px,-px,pd)*smoothstep(px,-px,d)*smoothstep(-.004,.004,e);
 if(pa>0.){float fib=ns(vec2(pp.x*9.+ns(pp*4.)*3.,pp.y*70.))*.5+ns(pp*90.)*.5;float cur=smoothstep(.085,.0,e);vec2 eg=vec2(field(pp+vec2(.01,0))-field(pp-vec2(.01,0)),field(pp+vec2(0,.01))-field(pp-vec2(0,.01)))/.02;
  vec2 b=vec2(ns(pp*60.+.6)-ns(pp*60.-.6),ns(pp*60.+vec2(.6,-.6)+9.)-ns(pp*60.-vec2(.6,-.6)+9.))*.05;float tx=text(uText,pp),tx2=text(uText,pp+vec2(-.006,.007));
  vec3 N=normalize(vec3(b+eg*cur*1.6+vec2(-1.,1.)*(tx-tx2)*.35+vec2(0.,(ns(pp*vec2(1.2,.8))-.5)*.10),1.));vec3 Pp=vec3(p,PZ);
  vec3 L=vec3(0);for(int i=0;i<3;i++){float y=(float(i)-1.)*.52;L+=lamp(Pp,N,vec3(clamp(fx,-2.,2.)+.10,y,.40),.45);}L*=.42;
  float ks=rimShadow(Pp,SUN,.35,.5);vec3 t=vec3(.90,.835,.70)*(.93+.10*fib);t=mix(t,vec3(.055,.045,.04),tx*.90);
  float sc=smoothstep(.20,.03,e+.03*(ns(pp*13.)-.5));t*=mix(vec3(1.),vec3(.52,.27,.10),sc);t=mix(t,vec3(.012,.010,.009),smoothstep(.052,.020,e+.018*(ns(pp*34.)-.5)));
  vec3 k=t*(vec3(1.,.955,.89)*1.12*max(dot(N,SUN),0.)*ks*uLv+vec3(.8,.9,1.)*.32*uLv*smoothstep(-.02,.10,-pd+.02)*1.+warm*L);
  k+=t*vec3(1.,.42,.10)*uFire*smoothstep(.22,.02,e)*.55; // light glowing through the thin sheet
  float em=smoothstep(.026,.003,e)*(.35+1.3*pow(ns(pp*22.+vec2(uT*1.3,-uT)),2.));k+=vec3(1.,.24,.025)*em*(uFire*7.+.0);c=mix(c,k,pa);}
 // flames: follow the burning edge upwards from each pixel's feet
 if(uFire>.01&&p.x>fx-1.3&&p.x<fx+1.5&&abs(p.y)<2.2){float acc=0.,ht=0.;float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<30;i++){float k=(float(i)+jt)*.034+.006;float w=k*k;vec2 q=pp-vec2((ns(vec2(p.x*2.6+7.,p.y*2.4-uT*2.9))-.5)*1.15*k+(ns(vec2(p.x*7.,p.y*5.-uT*5.2))-.5)*.42*k,k);float ee=(2.02-q.x)/4.04+(fbm(q*2.1+3.)-.5)*.34+(ns(q*8.)-.5)*.045-.05*q.y*q.y+.03-uTh;float s=smoothstep(.034,.0,abs(ee-.002))*smoothstep(.03,-.05,sdPill(q)+.19);float life=.42+.75*ns(vec2(q.x*2.3+uT*.9,q.y*3.1+uT*1.3));s*=smoothstep(life,life*.15,k);acc+=s*(1.-k*.55);ht=max(ht,s*(1.-k/life));}
  acc*=.105*uFire;acc*=.72+.55*ns(vec2(p.x*9.,p.y*7.-uT*6.5));vec3 f=vec3(1.,.36,.055)*acc*2.1+vec3(1.,.66,.20)*pow(acc,2.)*4.2+vec3(1.,.9,.6)*pow(acc,4.)*4.;c=c*(1.-min(acc*.45,.6))+f*1.25;}
 o=vec4(max(c,0.),1);}`;
export default {
  id: 'paper', title: 'Paper', kind: 'hold', sounds: ['fire', 'crackle', 'paper1', 'paper2', 'paper3', 'ignite', 'thud', 'wing1'],
  async make(E, A) {
    const P = E.scene(FS); const mk = s => { const T = E.text(x => { x.font = '600 .50px Sans'; x.textAlign = 'center'; x.fillText(s, 2, .47); }, 4, .9, 260); T.draw(); return T; }; const T1 = mk('Hold to delete'), T2 = mk('Deleted');
    const S = { p: 0, v: 0, ph: 'idle', t: 0, hold: false, fire: 0, slide: 0 }; let C = 0, bits = [], smoke = []; const fire = A.loop('fire', { g: 0, lp: 6000 }), crk = A.loop('crackle', { g: 0 }); const go = p => { S.ph = p; S.t = 0; };
    return { S, lum: 0, hold(on) { if (on && !S.hold && S.ph === 'idle') { A.play('ignite', { g: .34, rate: .7, lp: 4200, pan: .3 }); A.play('paper1', { g: .3, pan: .3 }); } S.hold = on; },
      step(dt) {
        C += dt; S.t += dt; const t = S.t; let to = 0;
        if (S.ph === 'idle') { to = S.hold ? 1 : 0; const sp = S.hold ? .47 : -.62; S.v += (sp - S.v) * (1 - Math.exp(-dt * (S.hold ? 3.2 : 5))); S.p = clamp(S.p + S.v * dt); if (S.p <= 0 && !S.hold) S.v = 0; S.fire += ((S.hold ? 1 : S.p > .02 ? .30 : 0) - S.fire) * (1 - Math.exp(-dt * (S.hold ? 7 : 5))); if (S.p >= 1) { go('gone'); } }
        else if (S.ph === 'gone') { S.fire *= Math.exp(-dt * 3.4); if (t > 2.4) { go('new'); S.p = 0; S.v = 0; S.slide = -7; A.play('paper3', { g: .55, rate: .8, pan: -.3 }); A.play('paper2', { g: .4, rate: 1, delay: .18, pan: -.1 }); } }
        else if (S.ph === 'new') { S.fire = 0; const u = clamp(t / .85); S.slide = -6.2 * (1 - u) ** 3; if (u >= 1) { S.slide = 0; go('idle'); A.play('thud', { g: .12, rate: 1.8 }); } }
        const fx = 2.02 - (S.p * 1.56 - .32) * 4.04, act = S.fire; fire.set({ g: act * .85, rate: .95 + .1 * act, pan: clamp(fx * .2, -.4, .4) }, .06); crk.set({ g: act * .75, pan: clamp(fx * .2, -.4, .4) }, .05);
        if (act > .2 && rnd() < dt * 85 * act && fx > -2.3 && fx < 2.4) bits.push({ x: fx + rnd(-.3, .3), y: rnd(-.75, .75), vx: rnd(-.35, .35), vy: rnd(.5, 1.7), l: rnd(.5, 1.7), L: 1.7, s: rnd(9), r: rnd(.004, .011) }); for (const q of bits) { q.l -= dt; q.vy += dt * .5; q.x += (q.vx + .5 * Math.sin(C * 5 + q.s * 3)) * dt; q.y += q.vy * dt; } bits = bits.filter(q => q.l > 0);
        if ((S.ph === 'idle' && !S.hold && S.p > .02 && rnd() < dt * 26) || (S.ph === 'gone' && t < 1 && rnd() < dt * 30)) smoke.push({ x: (S.ph === 'gone' ? rnd(-1.9, 1.6) : fx + rnd(-.2, .2)), y: rnd(-.5, .6), l: 1.6, s: rnd(9) }); for (const q of smoke) { q.l -= dt; q.y += dt * .75; q.x += Math.sin(C * 1.7 + q.s) * dt * .18; } smoke = smoke.filter(q => q.l > 0);
      },
      draw(t) { E.begin(); E.use(P, { uT: C, uText: T1.t, uText2: T2.t, uTh: S.ph === 'gone' ? 1.24 + S.t * .15 : S.p * 1.56 - .32, uFire: S.fire, uSlide: S.slide, uLv: .54, uWallN: hex('#7b8288') }); E.full();
        for (const q of smoke) { const u = 1 - q.l / 1.6; E.spark(q.x, q.y, 0, 0,   .30 + .75 * u, 2.6, [.8, .85, .95], .030 * Math.sin(u * 3.14)); }
        for (const q of bits) { const u = q.l / q.L; E.spark(q.x, q.y, q.vx * .012, q.vy * .012, q.r, 1.1, [1, .22 + .4 * u, .04 + .1 * u], 6 * Math.min(1, u * 2) * (.6 + .4 * Math.sin(C * 30 + q.s * 7))); } E.flush(); E.end({ bloom: .55, th: 1, vig: .3, t }); } };
  } };
