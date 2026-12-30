import { HL, clamp, lerp, ss, hex, rnd } from './core.js';
// The ball is a real sphere of flat mirrors. The spots on the wall are worked out from the same mirrors,
// so each one belongs to a tile and sweeps the right way when the ball rolls.
const BALL = `
const float R=.90, BZ=.40; const float TS=.118;
uniform mat3 uRot;`;
const PANELFS = BALL + `out vec4 o;
void main(){vec2 p=world(gl_FragCoord.xy);vec3 P=vec3(p,hgt(p)),n=nrm(p,1.);float ao=slotAO(p);vec3 c0=vec3(uX,0,BZ);
 float sh=rimShadow(P,SUN,.35,.8)*ballShadow(P,c0,R,SUN,.42);ao*=ballAO(P,n,c0,R);
 vec3 al=mix(uWallD,uWallN,uN)*(.96+.08*fbm(p*2.5));
 vec3 day=dayLight(p,P,n,sh,ao);
 vec3 Lb=normalize(vec3(.42,.70,.58));float sb=rimShadow(P,Lb,.3,.8)*ballShadow(P,c0,R,Lb,.25);
 float pool=exp(-dot(p-vec2(uX,0.),p-vec2(uX,0.))*.16);
 vec3 night=vec3(.15,.12,.34)*.34*ao+vec3(1.,.80,.92)*.20*sb*max(dot(n,Lb),0.)*pool*ao;
 o=vec4(al*mix(day,night,uN),1);}`;
const BALLFS = BALL + `uniform sampler2D uRoom;uniform float uFlash;out vec4 o;
vec3 room(vec3 d){vec2 u=vec2(atan(d.x,-d.y)/(2.*PI)+.5,.5+asin(clamp(d.z,-1.,1.))/PI);vec3 c=textureLod(uRoom,u,1.5).rgb;c=pow(c,vec3(2.2));float l=dot(c,vec3(.33));return mix(vec3(l),c,.45)*(1.+5.*smoothstep(.62,1.,l));}
void main(){vec2 p=world(gl_FragCoord.xy);vec2 q=(p-vec2(uX,0.))/R;float r2=dot(q,q);float px=1./(uPx*R);if(r2>1.+4.*px)discard;float rr=sqrt(r2);
 vec3 N=vec3(q,sqrt(max(1.-r2,0.)));vec3 l=uRot*N; // into the ball's own frame, axis = y
 float la=asin(clamp(l.y,-1.,1.)),row=floor(la/TS+.5);float lat=row*TS;float cnt=max(floor(2.*PI*cos(lat)/TS),3.);if(abs(row)>12.5){cnt=1.;}
 float lo=atan(l.x,l.z)/(2.*PI)*cnt,col=floor(lo+.5);float lon=col/cnt*2.*PI;vec2 id=vec2(row,mod(col,cnt));
 vec3 tn=vec3(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat));vec2 jt=(h22(id*1.7+3.)-.5)*.13;
 vec2 e=vec2((lo-col),(la-lat)/TS);vec2 ae=abs(e); // position inside the tile
 vec3 ax=vec3(cos(lon),0,-sin(lon)),ay=cross(tn,ax);
 vec3 bent=normalize(tn+ax*(jt.x+e.x*.022)+ay*(jt.y-e.y*.022)); vec3 n=bent*uRot;           // back to the world
 float w=max(fwidth(lo),fwidth(la/TS));if(fwidth(lo)>.5)w=fwidth(la/TS);
 float gap=1.-smoothstep(.455-w*.7,.455+w*.7,max(ae.x,ae.y)); float bev=smoothstep(.36,.45,max(ae.x,ae.y));
 vec3 V=vec3(0,0,-1),rd=reflect(V,n);
 float fr=.86+.14*pow(1.-max(n.z,0.),5.);
 // what this mirror sees: the room, or the wall it sits in
 vec3 env=room(rd)*(1.-uN)*.95+room(rd)*uN*.05;
 if(rd.z<-.12){vec3 e0=env;vec3 s=vec3(p,BZ+R*N.z);float t=-s.z/rd.z;vec2 h=s.xy+rd.xy*t;float in_=smoothstep(.05,-.15,sdPill(h));vec3 wl=mix(uWallD,uWallN,uN);float near=smoothstep(0.,.9,length(h-vec2(uX,0.))-R*.8);
  env=wl*mix(vec3(.72,.70,.68)*mix(.35,1.,near),vec3(.05,.035,.09)*mix(.3,1.,near),uN)*mix(1.,.55,in_)*exp(-t*.02);env*=.72+.5*h21(id+2.);env=mix(e0,env,smoothstep(-.12,-.62,rd.z));}
 vec3 c=env*fr; 
 // lights: sun by day; three coloured beams at night
 vec3 L0=normalize(vec3(.42,.70,.58)),L1=normalize(vec3(-.78,.32,.5)),L2=normalize(vec3(.75,-.45,.55));
 float s0=smoothstep(.978,.9985,dot(rd,L0)),s1=smoothstep(.972,.998,dot(rd,L1)),s2=smoothstep(.972,.998,dot(rd,L2));
 c+=uN*(vec3(1.,.93,.84)*s0*9.+vec3(1.,.22,.58)*s1*6.5+vec3(.24,.48,1.)*s2*6.5);
 c+=uN*(vec3(1.,.9,.85)*.10*max(dot(n,L0),0.)+vec3(1.,.2,.55)*.10*pow(max(dot(n,L1),0.),2.)+vec3(.2,.4,1.)*.12*pow(max(dot(n,L2),0.),2.));
 c+=(1.-uN)*vec3(1.,.96,.88)*smoothstep(.975,.999,dot(rd,SUN))*9.;
 c*=mix(1.,mix(.72,.30,uN)+mix(.5,1.25,uN)*h21(id+9.),mix(.55,.9,uN)); c=mix(c,c*.55,bev*.7);
 vec3 gr=vec3(.05,.05,.055)*(mix(1.,.18,uN))*(.4+max(dot(N,SUN),0.));c=mix(gr,c,gap);
 float ao=mix(.45,1.,smoothstep(-.35,.75,N.z*.9+dot(N.xy,vec2(-.25,.35))));c*=ao;
 float a=1.-smoothstep(1.-1.5*px,1.+.5*px,rr);o=vec4(c*a,a);}`;
const SPOTVS = `#version 300 es
layout(location=0)in vec4 a;uniform mat3 uRot;uniform vec2 uRes,uC;uniform float uPx,uX,uN;uniform vec3 uL,uCol;out vec2 u;out vec3 v;out vec2 w;
const float HL=${HL.toFixed(3)};float sd(vec2 p){p.x-=clamp(p.x,-HL,HL);return length(p)-1.;}
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 n=a.xyz*uRot;vec3 c=vec3(uX,0,.40);vec3 i=-uL;float nl=dot(n,uL);vec3 r=reflect(i,n);vec3 s=c+n*.90;v=vec3(0);u=k;w=vec2(0);gl_Position=vec4(2,2,0,1);
 if(nl<.02||r.z>-.05)return; float t=-s.z/r.z;vec2 h=s.xy+r.xy*t;if(sd(h)<-.16){float t2=(-.52-s.z)/r.z;h=s.xy+r.xy*t2;t=t2;} if(length(h-c.xy)<.55&&t<.4)return;
 vec3 up=normalize(cross(n,vec3(0,1,.01))),vv=cross(n,up);float g=.052*sqrt(max(nl,.12))+.020*t; // mirrors throw soft little windows that grow with distance
 vec3 A=reflect(up,n),B=reflect(vv,n);vec2 sx=(A.xy-r.xy*A.z/r.z)*g,sy=(B.xy-r.xy*B.z/r.z)*g;float mx=max(length(sx),length(sy));float lim=min(1.,.42/mx);sx*=lim;sy*=lim;
 vec2 p=h+(sx*k.x+sy*k.y)*1.5;v=uCol*nl*a.w*min(1.,1.1/(t*t*.35+.55))*pow(-r.z,.7)*mix(.4,1.,lim);w=p;gl_Position=vec4((p-uC)*uPx/uRes*2.,0,1);}`;
const SPOTFS = `#version 300 es
precision highp float;in vec2 u,w;in vec3 v;out vec4 o;uniform vec3 uAl;const float HL=${HL.toFixed(3)};float sd(vec2 p){p.x-=clamp(p.x,-HL,HL);return length(p)-1.;}
void main(){vec2 q=abs(u)*1.5;float m=length(max(q-.62,0.))/.8;float f=smoothstep(1.,.15,m);float d=sd(w);f*=1.-.55*smoothstep(-.17,-.10,d)*smoothstep(.02,-.05,d);o=vec4(v*f*uAl,0);}`;
const SONG = window.SONG || { file: 'disco', bpm: 131, off: 0, first: 0, room: 0, len: 32 * 60 / 131 }; // room: how much of it you hear through the wall while the light is off
export default {
  id: 'disco', title: 'Disco ball', kind: 'switch', sounds: ['roll', SONG.file, 'switch1', 'thud', 'tick2'],
  async make(E, A, Slide) {
    const gl = E.gl, Pp = E.scene(PANELFS), Pb = E.scene(BALLFS), Ps = E.prog(SPOTVS, SPOTFS), room = await E.image('assets/room.webp', { repeat: true });
    const TS = .118, d = []; const fr = x => x - Math.floor(x); for (let r = -12; r <= 12; r++) { const lat = r * TS, c = Math.max(Math.floor(2 * Math.PI * Math.cos(lat) / TS), 3); for (let k = 0; k < c; k++) { const lo = k / c * 2 * Math.PI, j = [rnd(-.04, .04), rnd(-.04, .04)]; let v = [Math.sin(lo) * Math.cos(lat) + Math.cos(lo) * j[0], Math.sin(lat) + j[1], Math.cos(lo) * Math.cos(lat) - Math.sin(lo) * j[0]]; const l = Math.hypot(...v); d.push(...v.map(x => x / l), rnd(.55, 1.2)); } }
    const n = d.length / 4, vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1); gl.bindVertexArray(E.vao);
    const S = new Slide(70, 12.5), wall = { uWallD: hex('#ebe5dc'), uWallN: hex('#6a6086') }; let ang = .4, spin = 0, N = 0, X = -HL, px = -HL, was = false;
    const roll = A.loop('roll', { g: 0, lp: 900 }), start = off => A.loop(SONG.file, { g: 0, lp: 180, q: .8, off }); let mus = start(SONG.off), off = SONG.off, rest = true, beat = -1, kick = 0, odd = 0;
    return { S, get lum() { return 1 - N; },
      step(dt) {
        X = S.step(dt); if (S.x < .01 && N < .01) rest = true; else if (rest && S.x > .03) { rest = false; if (SONG.len) { mus.stop(); off = SONG.len - 60 / SONG.bpm; mus = start(off); } } // start it so the big hit lands with the ball
        N += (ss(.30, .86, S.x) - N) * (1 - Math.exp(-dt * 9)); spin += ((N > .5 ? .42 : 0) - spin) * (1 - Math.exp(-dt * 1.6)); const bt = mus.pos() < 0 ? -1 : (mus.pos() + off - SONG.first) * SONG.bpm / 60; if (bt >= 0 || off) { kick = Math.exp(-(bt - Math.floor(bt)) * 3.4); odd = Math.abs(Math.floor(bt)) % 2; } S.night = N; ang += (X - px) / .90 + spin * (1 + 1.1 * kick) * dt; const sp = Math.abs(X - px) / dt; px = X;
        roll.set({ g: clamp(sp / 5) * .75, rate: .75 + clamp(sp / 7) * .7, lp: 500 + sp * 260, pan: X * .3 }); if (S.hit > .35) { A.play('thud', { g: clamp(S.hit * .10, 0, .32), rate: 1.7, pan: X * .4 }); A.play('tick2', { g: clamp(S.hit * .035, 0, .12), rate: .8, pan: X * .4 }); }
        if ((N > .5) !== was) { was = N > .5; A.play('switch1', { g: .3, rate: was ? .9 : 1.1 }); }
        mus.set({ g: .02 * clamp(S.x * 9) + SONG.room * (1 - N) + .62 * N, lp: 160 + 60 * !!SONG.room + (SONG.room ? 17000 : 9000) * N ** 3 }, SONG.room ? .03 : .06);
      },
      draw(t) {
        const c = Math.cos(ang), s = Math.sin(ang), tl = .16, ct = Math.cos(tl), st = Math.sin(tl); // spin about its own axis, which leans a little
        const m = [c, s * st, -s * ct, 0, ct, st, s, -c * st, c * ct]; const U = { uT: t, uX: X, uN: N, uRot: m, uRoom: room, ...wall };
        E.begin(); E.use(Pp, U); E.full();
        E.blend('add'); gl.bindVertexArray(vao); const al = wall.uWallD.map((v, i) => lerp(v, wall.uWallN[i], N));
        const nm = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
        const b0 = 1 + .38 * (kick - .35), b1 = 1 + (odd ? .75 : .1) * (kick - .35), b2 = 1 + (odd ? .1 : .75) * (kick - .35); // the beams breathe with the beat, pink and blue taking turns
        for (const [L, col] of [[nm(-.52, .62, .72), [1, .93, .78].map(v => v * .85 * (1 - N))], [nm(.42, .70, .58), [1, .86, .70].map(v => v * 4.6 * N * b0)], [nm(-.78, .32, .5), [1, .16, .52].map(v => v * 4.6 * N * b1)], [nm(.75, -.45, .55), [.18, .42, 1].map(v => v * 5 * N * b2)]]) { if (col[2] < .004) continue; E.use(Ps, { ...U, uL: L, uCol: col, uAl: al }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
        gl.bindVertexArray(E.vao); E.blend('over'); E.use(Pb, U); E.full(); E.blend(); E.end({ bloom: .35 + .45 * N, th: 1.0, vig: .12 + .3 * N, t });
      } };
  } };
