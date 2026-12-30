import { HL } from './core.js';
// A painted orange: gouache and coloured pencil, drawn by a shader. As it rolls, the peel tears off and stays behind,
// lying flat with its white side up. Everything is worked out from how far the fruit has rolled.
export const PAINTED = `
uniform float uA,uPe,uTip,uOpen,uB,uGlow,uInk;uniform sampler2D uText;out vec4 o;
const float R=.90,LEN=3.10;const vec3 HOT=vec3(1.,.50,.13);
float st(vec2 p,float f){return ns(vec2(p.x*2.2,p.y*f))*.6+ns(vec2(p.x*5.+9.,p.y*f*2.3+4.))*.4;}           // a dry brush, dragged along x
float wob(float x){return ns(vec2(x,uB*7.3))-.5;}                                                      // the hand is never quite steady
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec4 cell(vec3 p){vec3 i=floor(p),f=fract(p),b=vec3(1);float d=9.,e=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),h=h33(i+g),r=f-g-.2-.6*h;float q=dot(r,r);if(q<d){d=q;e=h.x;b=r;}}return vec4(b,e);}
float tooth(vec2 p){return ns(p*95.)*.5+ns(p*47.+3.)*.5;}
float hatch(vec2 p,float a,float f){p=rot(a+.16*(ns(p*1.3)-.5))*p;p.y+=.05*ns(p*vec2(1.6,.8))+.016*ns(p*vec2(9.,3.));f*=1.7;float k=floor(p.y*f),s=1.-abs(fract(p.y*f)-.5)*2.;float on=ns(vec2(p.x*3.+h11(k)*50.,k*3.7));return smoothstep(.30,.75,s*(.45+on))*smoothstep(.18,.5,on)*(.55+.45*ns(p*vec2(60.,60.)));}

vec3 skin(vec3 N,vec3 b,vec2 p){
 vec2 g=vec2(atan(N.x,N.z)*.9+N.y*.5,N.y-.35*N.x);float br=st(g,13.)-.5,nl=dot(N,SUN),t=nl*.5+.5+br*.20;
 vec3 c=mix(vec3(.60,.095,.012),vec3(.88,.225,.012),smoothstep(.26,.44,t));c=mix(c,vec3(.985,.315,.016),smoothstep(.58,.70,t));c=mix(c,vec3(1.,.46,.055),smoothstep(.88,.99,t));
 c=mix(c,vec3(.95,.30,.05),.55*smoothstep(.72,1.,length(N.xy))*smoothstep(.1,.8,dot(N.xy,normalize(vec2(.6,-.8)))));   // light bounced up from the slot
 vec4 k=cell(b*8.5);float kd=length(k.xyz),kr=.13+.12*k.w,on=step(.34,k.w);c*=1.-.40*on*smoothstep(kr,kr*.45,kd);c+=vec3(.30,.20,.08)*on*smoothstep(.10,.03,length(k.xyz-vec3(.10,-.13,0.)))*smoothstep(.45,.8,t);
 vec4 k2=cell(b*17.+4.);c*=1.-.20*smoothstep(.22,.10,length(k2.xyz));
 float pc=st(rot(.55)*g+3.,62.);c=mix(c,c*vec3(.72,.50,.50),.55*smoothstep(.56,.72,pc)*smoothstep(.80,.40,t));c=mix(c,vec3(1.,.70,.28),.38*smoothstep(.62,.76,st(rot(.55)*g+8.,48.))*smoothstep(.55,.85,t));
 float hs=dot(N,normalize(SUN+vec3(0,0,1)));c=mix(c,vec3(1.,.90,.70),.92*smoothstep(.972,.984,hs+(st(g*1.3+5.,20.)-.5)*.034));
 return mix(c,c*1.25+.03,.35*smoothstep(.62,.80,tooth(p)));}

vec4 flesh(vec3 N,vec3 b,vec2 p){ // a: how much light gets through
 float s=max(length(b.xz),1e-3),lo=atan(b.x,b.z)/(2.*PI)*10.,k=floor(lo),u=fract(lo)-.5,e=(.5-abs(u))*.628*s,sd=h11(k+3.);vec3 T=normalize(vec3(b.z,0.,-b.x));
 float bend=u*1.5*smoothstep(.02,.3,s);float t=dot(normalize(N+vec3(bend*.8,0.,-abs(bend)*.25)),SUN)*.5+.5+(st(vec2(b.y*1.4+sd*9.,u*s*1.2),9.)-.5)*.26;
 vec3 c=mix(vec3(.80,.155,.008),vec3(.98,.33,.014),smoothstep(.30,.50,t));c=mix(c,vec3(1.,.48,.055),smoothstep(.62,.76,t));c=mix(c,vec3(1.,.66,.20),smoothstep(.90,1.,t));
 vec2 v=vec2(u*s*13.,b.y*4.6+sd*5.+u*u*2.);vec2 vi=floor(v+vec2(0.,.5*mod(floor(v.x),2.))),vf=fract(v+vec2(0.,.5*mod(floor(v.x),2.)))-.5;vf+=(h22(vi+k*7.)-.5)*.3;float dr=length(vf*vec2(1.25,.95+.5*vf.y));   // the little sacs of juice
 c=mix(c,vec3(1.,.70,.24),.50*smoothstep(.40,.30,dr)*smoothstep(.10,.30,dr)*step(.25,h21(vi+k)));c=mix(c,c*vec3(.86,.60,.5),.5*smoothstep(.40,.47,dr));
 float w=.011+.016*ns(vec2(b.y*4.,k*3.7))+.004*wob(b.y*9.+k);float m=smoothstep(w+.010,w-.002,e);c=mix(c,vec3(.66,.12,.01),.60*smoothstep(w+.050,w,e)*(1.-m));c=mix(c,vec3(1.,.83,.56),m*.94);
 float th=abs(ns(vec2(u*s*7.+k*5.,b.y*3.2+3.*ns(b.xy*3.)))-.5);float thr=smoothstep(.030,.012,th)*smoothstep(.45,.60,ns(vec2(b.y*3.+k*2.,u*4.)));c=mix(c,vec3(1.,.86,.62),thr*.72);
 float core=smoothstep(.15,.07,s+.05*(ns(b.xz*22.)-.5));c=mix(c,vec3(1.,.88,.66),core);
 float hs=dot(normalize(N+vec3(bend*.5,0.,0.)),normalize(SUN+vec3(0,0,1)));c=mix(c,vec3(1.,.95,.84),.85*smoothstep(.978,.990,hs+(st(vec2(b.y,u)*2.,14.)-.5)*.03)*(1.-m));
 return vec4(mix(c,c*1.2+.03,.30*smoothstep(.62,.80,tooth(p))),1.-.35*max(m,core)-.2*thr);}

// the peel on the floor of the slot. x: distance in from its edge, y: distance along it, z: which side
float rag(float x,float s){return (ns(vec2(x*1.9,s*9.))-.5)*.26+(ns(vec2(x*6.1,s*5.+2.))-.5)*.10+(ns(vec2(x*23.,s*3.+6.))-.5)*.055;}
float side(float c,float s,vec2 p){float z=1.-clamp((c-.05)/.56,0.,1.),h=.60*sqrt(max(1.-z*z,0.))+rag(c,s)*smoothstep(0.,.4,c-.05)+.07*sin(c*2.4+.9+s);
 for(int i=0;i<3;i++){float f=float(i),n=.62+.86*f+.34*h11(f*3.+s*1.7)+.18*s,w=.030+.035*h11(f+s*2.+5.),x=abs(c-n-.16*(abs(p.y)-.4)-.03*(ns(vec2(p.y*14.,f))-.5));h-=(.17+.17*h11(f*7.+s))*pow(max(1.-x/w,0.),.7)+.10*exp(-x*8.);}   // little splits, where a round skin has to give to lie flat
 return h;}
vec3 lay(vec2 p){float c=p.x-(uX-uPe/(2.*PI)*LEN);c+=.16*(ns(vec2(p.y*3.+4.,1.))-.5)+.07*(ns(vec2(p.y*11.,3.))-.5);float k=smoothstep(-.22,.22,p.y),h=k<=0.?side(c,-1.,p):k>=1.?side(c,1.,p):mix(side(c,-1.,p),side(c,1.,p),k);
 float end=uX+.10-.72*uTip-p.x+.16*(ns(vec2(p.y*4.,7.))-.5);return vec3(min(min(h-abs(p.y),(c-.05)*1.1),end),c,k*2.-1.);}
float gone(){return smoothstep(.02,.20,uPe);}

vec3 pith(vec2 p,vec3 L,float px,out float lip){
 vec2 m=vec2(L.y,p.y);float cl=fbm(m*3.1+2.),da=st(rot(.5)*m*1.6+3.,8.),br=cl*.6+da*.4,d=L.x;vec3 c=mix(vec3(.89,.70,.42),vec3(.975,.87,.66),smoothstep(.30,.58,br));c=mix(c,vec3(1.,.96,.85),.85*smoothstep(.54,.70,fbm(m*4.6+9.)*.6+da*.4));
 vec4 pt=cell(vec3(m*11.,1.));c*=1.-.13*smoothstep(.34,.12,length(pt.xyz))*step(.4,pt.w);float web=abs(ns(m*vec2(4.2,5.)+2.*ns(m*3.))-.5);c=mix(c,vec3(1.,.97,.88),.45*smoothstep(.030,.0,web));c=mix(c,vec3(.80,.56,.27),.20*smoothstep(.030,.0,abs(web-.050)));
 c=mix(c,vec3(.97,.58,.20),.50*smoothstep(.17,.02,d+.05*(cl-.5)));c=mix(c,vec3(.74,.47,.22),.32*hatch(p,.7,11.)*smoothstep(.30,.0,d));
 // here and there the edge curls over and shows its orange side
 float cw=.030+.42*mix(max(ns(vec2(L.y*1.7-4.,-6.))-.47,0.),max(ns(vec2(L.y*1.7+4.,10.))-.47,0.),L.z*.5+.5);lip=smoothstep(cw+px,cw-px,d);float u=clamp(d/cw,0.,1.);vec3 q=normalize(vec3(L.y,p.y*L.z,0.)+.01);
 vec3 sk=mix(vec3(.80,.18,.010),vec3(.99,.42,.035),smoothstep(.15,.65,u+(br-.5)*.5+(L.z>0.?.2:-.12)));vec4 k=cell(vec3(p.x-uX+uPe*LEN/(2.*PI),p.y,.3)*13.);sk*=1.-.30*smoothstep(.22,.10,length(k.xyz));sk=mix(sk,vec3(1.,.74,.36),.6*smoothstep(.12,.0,abs(u-.72))*smoothstep(.4,.6,br));
 c*=mix(vec3(1.),vec3(.70,.50,.33),.85*smoothstep(cw+.09,cw,d)*(1.-lip));c=mix(c,sk,lip);return mix(c,vec3(.52,.13,.02),.75*smoothstep(.016+px,.004,d+.008*wob(L.y*8.)));}

void main(){vec2 p=world(gl_FragCoord.xy);float px=1./uPx;vec3 P=vec3(p,hgt(p)),n=nrm(p,.6);float ao=slotAO(p);
 float hz=R-D;vec3 c0=vec3(uX,0,hz);float fl=smoothstep(-W*.8,-W*1.2,sdPill(p));
 float rs=rimShadow(P,SUN,.35,.8),bs=ballShadow(P,c0,R*.99,SUN,.16);ao*=mix(1.,ballAO(P,n,c0,R),.75);
 // peel shadow, a little way down and to the right
 vec3 S1=lay(p+SUN.xy/SUN.z*.055),S2=lay(p+SUN.xy/SUN.z*.03);float ps=smoothstep(-.05,.05,S1.x)*.6+smoothstep(-.015,.02,S2.x)*.3;ps*=gone()*fl;
 // wall: laid paper with pencil in the shadows
 float gr=tooth(p*.8);vec3 al=mix(uWallD,uWallN,uN)*(.95+.07*fbm(p*2.2)+.07*(gr-.5)+.05*(ns(p*vec2(150.,9.))-.5));
 float sh=rs*bs;vec3 day=dayLight(p,P,n,sh,ao);float dk=(1.-sh)*max(1.-uN*.4,0.);day*=1.-.20*dk*hatch(p,.72,11.)-.13*dk*hatch(p+.3,1.02,13.);
 vec3 gl=HOT*uGlow;vec2 d2=p-vec2(uX,0.);vec3 lt=gl*(lamp(P,n,vec3(uX-.1,0.,.62),.30)*1.5*mix(1.,ao,.6));
 vec3 night=vec3(.24,.33,.62)*(.15*ao+.24*sh*max(dot(n,SUN),0.))*(1.-.20*dk*hatch(p,.72,11.))+lt*(1.-.12*hatch(p,.72,11.)*(1.-ao));
 vec3 E=mix(day,night,uN),c=al*E;c*=1.-.62*ps*mix(1.,.6,uN);
 // peel
 vec3 L=lay(p);float pm=smoothstep(-px,px,L.x)*gone()*fl;if(pm>0.){float lip;vec3 k=pith(p,L,px*1.3,lip);float up=L.x<.2?.03:0.;vec3 Pn=vec3(0,0,1);
  float s2=mix(rs,1.,.25)*bs;vec3 dl=vec3(1.,.95,.87)*.80*s2+vec3(.92,.92,.92)*.30*ao;dl*=1.-.20*(1.-s2)*hatch(p,.72,12.);vec3 nl=vec3(.24,.33,.62)*(.20*ao+.30*s2)+gl*.62/(.42+dot(d2,d2))*(1.-.35*lip);
  c=mix(c,k*mix(dl,nl,uN),pm);}
 vec2 q=(p-vec2(-2.4,-1.86))/vec2(4.8,.62);if(uInk>0.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)c=mix(c,vec3(1.,.95,.86)*(E*.75+.22),texture(uText,q).a*uInk*(1.-.35*smoothstep(.55,.75,gr)));
 // the fruit
 vec2 a=d2;float gap=0.,sg=-1.;if(uOpen>0.001){float an=atan(a.x,-a.y)-uA,kk=(floor(an/(PI*.2))+.5)*PI*.2+uA;vec2 dir=vec2(sin(kk),-cos(kk));float op=min(uOpen*2.5,1.);a-=dir*uOpen*.12;float hw=PI*.1,e=dot(a,dir)*sin(hw)-abs(dot(a,vec2(-dir.y,dir.x)))*cos(hw)+.010*wob(length(a)*7.+kk),k=.012+.10*op,rr=R*.985-length(a);vec2 z=max(vec2(k+.012*op-e,k-rr),0.);sg=length(z)-k;gap=smoothstep(-px,px,sg)*op;}
 float an=atan(a.y,a.x),pe=smoothstep(.0,.25,uPe),Rr=R*(1.+.010*(ns(vec2(cos(an),sin(an))*1.7+4.)-.5)+.006*wob(an*3.));vec2 qv=a/Rr;float r=length(qv);
 if(r<1.02){vec3 N=vec3(qv,sqrt(max(1.-min(r*r,1.),0.)));float ct=cos(uTip),si=sin(uTip);vec3 m=vec3(N.x,ct*N.y+si*N.z,ct*N.z-si*N.y);float ca=cos(uA),sa=sin(uA);vec3 b=vec3(ca*m.x-sa*m.z,m.y,sa*m.x+ca*m.z);
  float th=atan(m.x,m.z),phi=mod(th-PI,2.*PI);float edge=(phi-uPe)*max(length(m.xz),.12)+.22*(ns(vec2(b.y*2.6,2.))-.5)+.13*(ns(vec2(b.y*7.5,5.))-.5)+.045*(ns(vec2(b.y*24.,8.))-.5)-.16*pow(abs(m.y),10.);float full=smoothstep(6.05,6.25,uPe);edge=mix(edge,-1.,full);edge=mix(1.,edge,step(.001,uPe));
  float cov=smoothstep(-px,px,edge),rim=smoothstep(.055+.03*ns(vec2(b.y*9.,1.))+px,.045,edge)*cov; // torn edge: a strip of white before the skin starts
  float inR=mix(1.,.945,1.-smoothstep(-.03,.05,edge));vec4 F=flesh(N,b,p);vec3 kf=F.rgb,ks=skin(N,b,p);kf*=1.-.50*smoothstep(-.13,.0,edge)*(1.-cov);
  vec3 kp=mix(vec3(.88,.66,.36),vec3(1.,.93,.78),st(vec2(b.y*2.,edge*3.),14.));vec3 k=mix(kf,mix(ks,kp,rim),cov);
  float ol=smoothstep(.020+.012*wob(an*2.+7.)+px,.004,abs(r-inR*.985))*(.45+.55*ns(vec2(an*2.5,3.)));k=mix(k,mix(vec3(.62,.12,.01),vec3(.42,.06,.01),cov),ol*.75);
  k=mix(k,vec3(1.,.84,.58),smoothstep(-.050,-.030,sg)*min(uOpen*3.,1.));k=mix(k,vec3(.62,.14,.01),.7*smoothstep(-.014,-.002,sg)*min(uOpen*3.,1.));float nl=dot(N,SUN);vec3 dl=vec3(1.05,1.02,.98)+F.rgb*(1.-cov)*.10;vec3 nn=vec3(.50,.40,.46)*(.30+.62*max(nl,0.))+gl*.10*rim;vec3 em=kf*(1.-cov)*uGlow*F.a*(1.05-.25*r*r)*vec3(1.12,1.,.9);
  vec3 f=mix(k*dl,k*nn+em*(1.-ol*.5),uN);float al_=smoothstep(inR+px*.8,inR-px*.8,r)*(1.-gap);c=mix(c,f,al_);}
 o=vec4(max(c,0.),1);}`;
export const roll = p => (p + .11 * Math.sin(Math.PI * p)) * Math.PI * 2.02; // how far round it has turned
