(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))i(o);new MutationObserver(o=>{for(const h of o)if(h.type==="childList")for(const a of h.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function e(o){const h={};return o.integrity&&(h.integrity=o.integrity),o.referrerPolicy&&(h.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?h.credentials="include":o.crossOrigin==="anonymous"?h.credentials="omit":h.credentials="same-origin",h}function i(o){if(o.ep)return;o.ep=!0;const h=e(o);fetch(o.href,h)}})();function rt(p,t,e=()=>0){let i=null,o=!1,h=0;const a=r=>{const n=p.getBoundingClientRect();return{x:r.clientX-n.left,y:r.clientY-n.top-e(),t:r.timeStamp}};p.addEventListener("pointerdown",r=>{o=!0,h=0,i=a(r);try{p.setPointerCapture(r.pointerId)}catch{}}),p.addEventListener("pointermove",r=>{if(!r.isPrimary)return;const n=a(r);if(i){const c=n.x-i.x,f=n.y-i.y;h+=Math.hypot(c,f),(!o||h>10)&&t.stir(n.x,n.y,c,f,(n.t-i.t)/1e3,o)}i=n}),p.addEventListener("pointerup",r=>{const n=a(r);o&&h<=10&&t.feed(n.x,n.y),o=!1}),p.addEventListener("pointercancel",()=>{o=!1,i=null}),p.addEventListener("pointerleave",()=>{i=null})}const M=22,q=1.3,I=q/(M-1);function O(p){let t=p>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}const T=p=>Math.atan2(Math.sin(p),Math.cos(p)),R=(p,t,e)=>Math.min(e,Math.max(t,p)),A=(p,t)=>1-Math.exp(-p*t);class W{constructor(t,e,i,o,h,a,r){this.x=t,this.y=e,this.heading=i,this.len=o,this.coat=h,this.seed=a,this.r=r,this.home=this.depth=.15+.75*r(),this.wander=r()*100,this.phase=r()*6.28,this.beat=r()*2,this.speed=.25,this.ang.fill(i),this.pose()}x;y;heading;len;coat;seed;r;ang=new Float32Array(M);px=new Float32Array(M);py=new Float32Array(M);speed=0;turn=0;effort=0;phase=0;depth;flare=.4;gulp=0;target=null;beat=0;beating=!1;wander;notice=-1;full=0;fright=0;frightDir=0;home;get size(){return this.len*(1-.16*this.depth)}scare(t,e){this.frightDir=Math.atan2(this.y-e,this.x-t)+(this.r()-.5)*.9,this.fright=.45+this.r()*.35,this.drop(),this.full=Math.max(this.full,1.2)}drop(){this.target?.by===this&&(this.target.by=null),this.target=null,this.notice=-1}seek(t,e){if(this.target&&(this.target.gone||this.target.by!==this)&&this.drop(),this.full=Math.max(0,this.full-e),this.target||this.full>0||this.fright>0)return;let i=null,o=1/0;for(const h of t.food){if(h.gone||h.by)continue;const a=h.x-this.x,r=h.y-this.y,n=Math.hypot(a,r)/this.len+Math.abs(T(Math.atan2(r,a)-this.heading))*.5;n<o&&(o=n,i=h)}if(!i){this.notice=-1;return}this.notice<0&&(this.notice=.15+o*.22+this.r()*.7),this.notice-=e,this.notice<=0&&(this.target=i,i.by=this)}update(t,e){const i=this.len;this.seek(t,e),this.wander+=e*.23;let o=this.heading+Math.sin(this.wander*2.1+this.seed)*.5+Math.sin(this.wander*.83+this.seed*2.7)*.55,h,a=this.home+.12*Math.sin(this.wander+this.seed),r=1;this.beat-=e,this.beat<=0&&(this.beating=!this.beating,this.beat=this.beating?.7+this.r()*1.1:1.1+this.r()*2.2),h=this.beating?.5:.1;const n=i*.9,c=this.x+Math.cos(this.heading)*n,f=this.y+Math.sin(this.heading)*n,s=i*.1;if(c<t.left+s||f<t.top+s||c>t.w-s||f>t.h-s){let m=t.w-this.x*.7-t.w*.15,y=t.h-this.y*.7-t.h*.15,g=1;for(const v of t.fish)if(v!==this){const k=Math.hypot(v.x-this.x,v.y-this.y)/i+.3;m+=(this.x+(this.x-v.x))*.4/k,y+=(this.y+(this.y-v.y))*.4/k,g+=.4/k}m=R(m/g,t.left+(t.w-t.left)*.12,t.left+(t.w-t.left)*.88),y=R(y/g,t.top+(t.h-t.top)*.15,t.top+(t.h-t.top)*.85),o=this.heading+T(Math.atan2(y-this.y,m-this.x)-this.heading),r=1.25,h=Math.max(h,.35)}let x=0;const b=this.px[7],l=this.py[7];for(const m of t.fish){if(m===this)continue;for(const g of[1,7,13]){const v=this.x-m.px[g],k=this.y-m.py[g],D=Math.hypot(v,k)/i;D<.75&&(x+=Math.sign(T(Math.atan2(k,v)-this.heading)||1)*(.75-D)*1.5)}const y=Math.hypot(b-m.px[7],l-m.py[7])/i;y<.6&&(a+=(this.home>m.home||this.home===m.home&&this.seed>m.seed?1:-1)*(.6-y)*.9)}const u=this.target;if(u){const m=Math.hypot(u.x-this.x,u.y-this.y)/i,y=T(Math.atan2(u.y-this.y,u.x-this.x)-this.heading);if(o=this.heading+y,x*=R(m-.2,0,.6),r=1.7,h=m>1.1?.8:m>.45?.32:.14,Math.abs(y)>1.1&&m<.7&&(h=.3),m<1.4&&(a=0),m<.13&&Math.abs(y)<.9&&this.depth<.28){this.gulp=Math.max(this.gulp,.4);const g=A(16,e);u.x+=(this.x-u.x)*g,u.y+=(this.y-u.y)*g,m<.045&&(u.gone=!0,this.gulp=1,this.drop(),this.full=.5+this.r()*1.6,this.beating=!1,this.beat=.5+this.r()*.6,t.ripple(this.x,this.y,i*.055,.85))}}else if(t.lure&&this.fright<=0&&t.fish.filter(m=>m!==this&&t.lure&&Math.hypot(m.x-t.lure.x,m.y-t.lure.y)<Math.hypot(this.x-t.lure.x,this.y-t.lure.y)).length<2){const m=t.lure.x-this.x,y=t.lure.y-this.y,g=Math.hypot(m,y)/i;g>.3?(o=Math.atan2(y,m),h=g>1?.55:.3,r=1.4,x*=.5):h=.08,a=.1}else this.full>0&&(a=Math.max(a,this.home));this.fright>0&&(this.fright-=e,o=this.frightDir,h=1,r=3.2,a=Math.max(a,.75),x=0),this.effort+=(h-this.effort)*A(h>this.effort?5:2.6,e),this.speed+=(this.effort*this.effort*1.9+this.effort*.22-this.speed*(.75+this.flare*.35))*e;const d=(.35+this.speed*1.9)*r,E=R(T(o-this.heading)*1.7*r+x,-d,d);this.turn+=(E-this.turn)*A(this.fright>0?12:3.4,e),this.heading=T(this.heading+this.turn*e),this.depth+=(R(a,0,1)-this.depth)*A(u?1.7:.7,e),this.phase+=e*6.283*(.55+this.effort*2.3),this.flare+=(R(.95-this.effort*1.5+Math.abs(this.turn)*.25,.08,1)-this.flare)*A(3,e),this.gulp=Math.max(0,this.gulp-e*2.6);const w=this.speed*i*e;this.x+=Math.cos(this.heading)*w,this.y+=Math.sin(this.heading)*w,this.follow(w,e),this.pose(),this.depth<.3&&this.effort>.3&&this.r()<e*14&&t.ripple(this.px[17],this.py[17],i*.05,.1*this.effort)}hold(t,e,i,o,h,a){this.x=t,this.y=e,this.len=o,this.heading=i,this.depth=0,this.effort+=(h-this.effort)*A(3,a),this.phase+=a*6.283*(.45+this.effort*1.5),this.flare+=(.32-this.effort*.4-this.flare)*A(3,a);const r=Math.sin(this.phase*.21)*.16;for(let n=0;n<M;n++)this.ang[n]=i+r*Math.sin(n/M*3);this.pose()}follow(t,e){const i=this.ang,o=I*this.len,h=Math.min(1,t/o);i[0]=this.heading;for(let a=1;a<M;a++){let r=T(i[a-1]-i[a]);r*=1-Math.min(1,h+1.1*e);const n=.05+.13*(a/M);i[a]=T(i[a-1]-R(r,-n,n))}}pose(){const t=I*this.size,e=.1+this.effort*.9;let i=this.x,o=this.y;for(let h=0;h<M;h++){const a=h*I,r=Math.sin(this.phase-a*5.4)*e*(.07+.62*a*a*(a>1?1.1:1));this.px[h]=i,this.py[h]=o;const n=this.ang[h]+r*.8;i-=Math.cos(n)*t,o-=Math.sin(n)*t}}}class K{w=2;h=2;cell=10;a=new Float32Array(4);b=new Float32Array(4);resize(t,e){this.cell=Math.max(6,Math.sqrt(t*e/26e3)),this.w=Math.ceil(t/this.cell)+2,this.h=Math.ceil(e/this.cell)+2,this.a=new Float32Array(this.w*this.h),this.b=new Float32Array(this.w*this.h)}poke(t,e,i,o){const{w:h,h:a,cell:r,a:n}=this,c=t/r,f=e/r,s=Math.max(1.2,i/r),x=Math.max(1,Math.floor(c-s*2)),b=Math.min(h-2,Math.ceil(c+s*2)),l=Math.max(1,Math.floor(f-s*2)),u=Math.min(a-2,Math.ceil(f+s*2));for(let d=l;d<=u;d++)for(let E=x;E<=b;E++){const w=((E-c)**2+(d-f)**2)/(s*s);n[d*h+E]+=o*(1-w)*Math.exp(-w*1.4)}}step(){const{w:t,h:e,a:i,b:o}=this;for(let h=1;h<e-1;h++){const a=h*t;for(let r=a+1;r<a+t-1;r++){const n=i[r-1]+i[r+1]+i[r-t]+i[r+t]-4*i[r];o[r]=(i[r]*2-o[r]+n*.22)*.988}}this.a=o,this.b=i}slope(t,e){const i=Math.min(this.w-2,Math.max(1,Math.round(t/this.cell))),h=Math.min(this.h-2,Math.max(1,Math.round(e/this.cell)))*this.w+i;return[this.a[h+1]-this.a[h-1],this.a[h+this.w]-this.a[h-this.w]]}}const $=24,j=9,Q=[0,3,0,1,0,2,0,3];class ct{constructor(t=!1,e="two"){this.calm=t,this.corners=e}calm;corners;w=1;h=1;t=0;top=0;left=0;water=new K;fish=[];shown=[];food=[];pads=[];lure=null;r=O(20261228);acc=0;resize(t,e){const i=this.w,o=this.h;this.w=t,this.h=e,this.water.resize(t,e);const h=Math.min(420,Math.max(170,Math.sqrt(t*e)*.335));if(this.fish.length)for(const n of this.fish)n.x*=t/i,n.y*=e/o,n.len*=h/this.unit;else{const n=t*e<42e4?5:6;for(let c=0;c<n;c++){const f=c/n*6.28+.6,s=.62+.38*this.r();this.fish.push(new W(this.left+(t-this.left)*(.5+.34*Math.cos(f)*s),this.top+(e-this.top)*(.5+.34*Math.sin(f)*s),f+1.9+this.r()*.8,h*(.8+.35*this.r()),Q[c],3.1+c*7.7,O(77+c*991)))}}for(const n of this.food)n.x*=t/i,n.y*=e/o;this.unit=h;const a=h,r=[[t+a*.02,a*.12,.44],[t-a*.5,-a*.02,.31],[t-a*.08,a*.68,.24],[t-a*.62,a*.42,.17],[a*.05,e-a*.1,.4],[a*.52,e+a*.03,.27],[a*.1,e-a*.66,.2]];if(this.corners==="one"&&r.splice(4,3,...t>700?[[t-a*.12,e+a*.02,.22]]:[]),this.corners==="shore"){const n=this.shore;r.splice(0,r.length,[t*.07,n-a*.5,.2],[t*.33,n-a*.2,.17],[t*.72,n-a*.55,.24],[t*.95,n-a*.3,.16],[t*.05,n+a*.42,.21],[t*.15,n+a*.62,.12],[t*.93,n+a*.4,.24],[t*.82,n+a*.56,.11],[-a*.02,e-a*.2,.34])}this.corners==="none"&&(r.length=0),this.pads=[...r,...this.extra.map(([n,c,f])=>[n*t,c*e,f])].map(([n,c,f],s)=>({x:n,y:c,r:f*a,rot:s*2.4+.5,hx:n,hy:c,vx:0,vy:0,spin:0}))}extra=[];unit=200;shore=0;ripple(t,e,i,o){this.water.poke(t,e,i,this.calm?o*.4:o)}feed(t,e,i=4){for(let o=0;o<i&&this.food.length<$;o++){const h=this.r()*6.28,a=o?this.unit*(.12+.24*this.r()):0,r={x:t+Math.cos(h)*a,y:e+Math.sin(h)*a,vx:Math.cos(h)*8,vy:Math.sin(h)*8,age:-o*.07,by:null,gone:!1};r.x=Math.min(this.w-8,Math.max(8,r.x)),r.y=Math.min(this.h-8,Math.max(8,r.y)),this.food.push(r)}}stir(t,e,i,o,h,a){const r=Math.hypot(i,o)/Math.max(h,.008);if(this.ripple(t,e,this.unit*(a?.09:.05),Math.min(1,r/1800)*(a?.7:.22)),a&&r>350)for(const n of this.fish)Math.hypot(n.x-t,n.y-e)<this.unit*.7&&n.scare(t,e)}update(t){for(t=Math.min(t,.05),this.t+=t,this.acc+=t;this.acc>=1/60;this.acc-=1/60)this.water.step();for(const i of this.food){const o=i.age;i.age+=t,o<.05&&i.age>=.05&&this.ripple(i.x,i.y,this.unit*.04,.6);const[h,a]=this.water.slope(i.x,i.y);i.vx+=(-h*60-i.vx*1.4)*t,i.vy+=(-a*60-i.vy*1.4)*t,i.x+=i.vx*t,i.y+=i.vy*t,(i.x<0||i.y<0||i.x>this.w||i.y>this.h)&&(i.gone=!0)}this.food=this.food.filter(i=>!i.gone);const e=this.calm?.6:1;for(const i of this.fish)i.update(this,t*e);for(const i of this.pads){const[o,h]=this.water.slope(i.x,i.y);i.vx+=(-o*40+(i.hx-i.x)*1.2-i.vx*1.1)*t,i.vy+=(-h*40+(i.hy-i.y)*1.2-i.vy*1.1)*t,i.x+=i.vx*t,i.y+=i.vy*t,i.spin+=(i.vx*6e-4-i.spin)*t,i.rot+=i.spin*t+Math.sin(this.t*.3+i.hx)*.008*t}}}const P=" .'`,:;-_~=+\"^!|/\\()<>[]{}?*iltjfrcvxzsoeaunwkhdbqpmyILJCYVXZTUOQSAHKNRGDBMWEFP0123456789&%$#@",B=2,G=3;function J(p,t,e){const i=P.length,o=document.createElement("canvas");o.width=p*i,o.height=t;const h=o.getContext("2d",{willReadFrequently:!0});h.fillStyle="#000",h.fillRect(0,0,o.width,t),h.fillStyle="#fff",h.textAlign="center",h.textBaseline="alphabetic",h.font=`600 ${(p/.6).toFixed(2)}px ${e}, ui-monospace, Menlo, monospace`;for(let c=0;c<i;c++)h.save(),h.beginPath(),h.rect(c*p,0,p,t),h.clip(),h.fillText(P[c],(c+.5)*p,t*.76),h.restore();const a=h.getImageData(0,0,o.width,t).data,r=new Float32Array(i*8);let n=0;for(let c=0;c<i;c++){for(let f=0;f<t;f++)for(let s=0;s<p;s++){const x=Math.min(G-1,Math.floor(f/t*G))*B+Math.min(B-1,Math.floor(s/p*B));r[c*8+x]+=a[(f*o.width+c*p+s)*4]/255}for(let f=0;f<6;f++)r[c*8+f]/=p*t/6,n=Math.max(n,r[c*8+f])}for(let c=0;c<r.length;c++)r[c]/=n;return{canvas:o,shape:r,count:i}}const Y=4,H=6,F=`#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=vec2(p.x,1.-p.y); gl_Position=vec4(p*2.-1.,0,1); }`,U=`
vec2 h2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
float n1(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y); }
float fbm(vec2 p){ return n1(p)*.55+n1(p*2.1+7.)*.28+n1(p*4.3+3.)*.17; }
// Light bent by the surface gathers along the borders between cells.
float web(vec2 p,float t){
  p+=.55*vec2(n1(p*.9+t*.21),n1(p*.9-t*.17+9.))+.24*vec2(n1(p*2.3-t*.2+3.),n1(p*2.3+t*.23+5.));
  vec2 i=floor(p),f=fract(p); float a=9.,b=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=h2(i+g); o=.5+.42*sin(t+6.283*o);
    float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; }
  return b-a; }
float caustic(vec2 q,float t){
  return pow(1.-smoothstep(0.,.46,web(q*2.1,t*.5)),2.)*.75+pow(1.-smoothstep(0.,.4,web(q*3.7+5.,t*.38+3.)),2.)*.35; }
`,N="float hushed(float y){ return hush.w*smoothstep(hush.x-hush.z,hush.x,y)*(1.-smoothstep(hush.y,hush.y+hush.z,y)); }",Z=`#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform vec2 size; uniform float t,unit,cam; uniform sampler2D hgt; uniform vec2 hs;
${U}
void main(){
  vec2 px=uv*size-vec2(0,cam),hu=px/hs,e=1./vec2(textureSize(hgt,0)); float c=texture(hgt,hu).r;
  float r=texture(hgt,hu+vec2(e.x,0)).r,l=texture(hgt,hu-vec2(e.x,0)).r,d=texture(hgt,hu+vec2(0,e.y)).r,u=texture(hgt,hu-vec2(0,e.y)).r;
  vec2 q=px/unit; float pool=.25+1.15*smoothstep(.28,.72,fbm(q*.8+t*.025));
  float k=caustic(q+vec2(r-l,d-u)*.35,t)*pool;
  float v=.03+.07*fbm(q*1.6+30.)+k*.31-clamp(r+l+u+d-4.*c,-.4,.4)*.95;
  o=vec4(mix(vec3(.30,.52,.55),vec3(.62,.80,.78),clamp(k,0.,1.))*min(max(v,0.)*1.1,.5),1);
}`,tt=`#version 300 es
in vec2 p; in vec2 n; in vec3 q; uniform vec2 size,off; out vec2 sv; out vec2 nrm; flat out float kind; out vec2 px;
void main(){ sv=q.xy; kind=q.z; nrm=n; px=p; gl_Position=vec4((p+off)/size*vec2(2,-2)+vec2(-1,1),0,1); }`,et=`#version 300 es
precision highp float; in vec2 sv,nrm,px; flat in float kind; out vec4 o;
uniform float t,unit,coat,seed,depth,shadow,gulp,cam; uniform vec4 hush;
${U}
${N}
void main(){
  float s=sv.x,v=sv.y,a=1.; vec3 c; const vec3 W=vec3(.96,.94,.89),R=vec3(.97,.27,.09);
  if(kind<.5){
    // red markings, soft at the front edge and crisp at the back like real ones
    float m=fbm(vec2(s*4.6+seed,v*.9+seed*1.7)); float red=0.;
    if(coat<.5) red=smoothstep(.485,.525,m)*smoothstep(.05,.11,s)*(1.-smoothstep(.88,.93,s));
    else if(coat<1.5) red=1.-smoothstep(.8,1.05,length(vec2((s-.115)/.062,v/.62)));
    else if(coat>2.5) red=smoothstep(.36,.40,m+.05);
    c=mix(W,R,red);
    float up=sqrt(max(0.,1.-v*v)); vec3 n=vec3(nrm*v,up);
    float lit=.42+.66*max(0.,dot(n,normalize(vec3(-.45,-.6,.85))));
    // scales, fading out over the head
    vec2 g=vec2(s*44.,asin(clamp(v,-1.,1.))*4.6); g.y+=.5*mod(floor(g.x),2.); vec2 f=fract(g)-.5;
    lit*=1.-.46*smoothstep(.2,.58,length(f*vec2(1.,.9)+vec2(.2,0)))*smoothstep(.2,.3,s);
    lit*=1.-.42*smoothstep(.035,0.,abs(s-.205-.03*(1.-v*v)))*step(.25,abs(v)); // gill
    float fin=smoothstep(.34,.4,s)*(1.-smoothstep(.62,.7,s)); lit+=fin*(.30*exp(-pow(v*6.,2.))-.24*exp(-pow((v-.26)*7.,2.)));
    lit+=.22*exp(-pow((v+.32)*4.,2.))*smoothstep(.0,.2,s);
    c*=lit;
    float eye=length(vec2((s-.075)/.017,(abs(v)-.80)/.17)); c=mix(vec3(.01),c,smoothstep(.75,1.1,eye));
    c=mix(c,vec3(.02),gulp*(1.-smoothstep(.6,1.,length(vec2(s/.03,v/.6)))));
    a=1.-smoothstep(.93,1.,abs(v));
  } else {
    // fins: s runs from root to edge, v across
    float ray=.62+.38*sin(v*(kind<1.5?26.:19.)+sin(s*3.)); float edge=kind<1.5?1.-.42*exp(-v*v*7.)-.12*v*v:1.-.25*v*v;
    a=(1.-smoothstep(edge-.12,edge,s))*(1.-smoothstep(.88,1.,abs(v)))*mix(.95,.66,s);
    float red=coat>2.5?.75:0.; c=mix(W,R,red)*ray*mix(.86,.74,s);
  }
  c*=.80+.5*caustic(px/unit,t)*(1.-depth*.4);
  c=mix(c,c*vec3(.34,.50,.54),depth*.85);
  a*=1.-hushed(px.y+cam);
  if(shadow>0.){ o=vec4(0,0,0,a*shadow); return; }
  o=vec4(c*a,a);
}`,it=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform vec2 size; uniform vec4 hush;
${N}
void main(){ o=vec4(0,0,0,hushed(uv.y*size.y)); }`,st=`#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform vec2 size; uniform float t,unit; uniform float cam; uniform vec4 pads[${j}]; uniform int np; uniform vec3 food[${$}]; uniform int nf; uniform sampler2D word; uniform float wordY; uniform vec4 hush;
${U}
${N}
void main(){
  vec2 px=uv*size-vec2(0,cam); vec4 c=vec4(0);
  for(int i=0;i<np;i++){ // shadows first
    vec2 d=px-pads[i].xy-vec2(.05,.075)*unit; c.a=max(c.a,.72*(1.-smoothstep(.86,1.08,length(d)/pads[i].z))*(1.-hushed(px.y+cam))); }
  // A word lying in the water: solid along the top, going under toward the bottom.
  vec2 wo=vec2(.035,.055)*unit/size; c.a=max(c.a,.6*texture(word,uv-wo-vec2(0,wordY/size.y)).r);
  vec2 wu=uv-vec2(0,wordY/size.y); vec4 wd=texture(word,wu); float sink=mix(1.,.34,smoothstep(.35,1.,wd.g/max(wd.r,.01)));
  c=mix(c,vec4(mix(vec3(.97,.94,.88),vec3(.97,.27,.09),smoothstep(.575,.60,fbm(wu*size/unit*2.1+11.)))*(.96+.30*caustic(px/unit,t)),1),wd.r*sink);
  for(int i=0;i<nf;i++){ float d=length(px-food[i].xy)/food[i].z; float a=1.-smoothstep(.75,1.,d);
    c=mix(c,vec4(vec3(.98,.80,.50)*(1.05-.35*d),1),a); }
  float open=1.-hushed(px.y+cam);
  for(int i=0;i<np;i++){
    vec2 d=px-pads[i].xy; float r=length(d)/pads[i].z; if(r>1.05)continue;
    float an=atan(d.y,d.x)-pads[i].w; an=atan(sin(an),cos(an));
    float rim=1.+.018*sin(an*7.+float(i)); float a=1.-smoothstep(rim-.03,rim,r); a*=smoothstep(.0,.035,abs(an)*r-.10*r*r)*open;
    float vein=smoothstep(.80,1.,abs(cos(an*6.5)))*smoothstep(.06,.3,r);
    vec2 n=d/pads[i].z; float lit=.50+.30*dot(n,normalize(vec2(-.6,-.8)))+.16*fbm(d/unit*7.+float(i)*9.)+.26*smoothstep(.86,.97,r)-.20*vein;
    vec3 g=mix(vec3(.40,.60,.36),vec3(.56,.62,.32),h2(vec2(float(i),3.)).x)*lit*1.12;
    c=mix(c,vec4(g,1),a);
  }
  o=c;
}`,ot=`#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D scene,hgt,shape; uniform vec2 grid,size,hs; uniform int count; uniform float unit,cam;
float lum(vec3 c){ return mix(dot(c,vec3(.3,.55,.15)),max(c.r,max(c.g,c.b)),.8); }
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  vec2 cell=floor(vec2(uv.x,uv.y)*grid),mid=(cell+.5)/grid; vec2 e=1./vec2(textureSize(hgt,0)),hu=(mid*size-vec2(0,cam))/hs;
  vec2 g=vec2(texture(hgt,hu+vec2(e.x,0)).r-texture(hgt,hu-vec2(e.x,0)).r,texture(hgt,hu+vec2(0,e.y)).r-texture(hgt,hu-vec2(0,e.y)).r);
  vec2 bend=clamp(g*unit*.10,-14.,14.)/size; float shine=pow(clamp(dot(g,vec2(-.55,-.83))*2.2,0.,1.),2.)*.55;
  float L[6]; vec3 sum=vec3(0);
  for(int i=0;i<6;i++){ vec2 q=(cell+vec2((float(i%2)+.5)/2.,(float(i/2)+.5)/3.))/grid+bend;
    vec3 c=texture(scene,vec2(q.x,1.-q.y)).rgb+vec3(.72,.86,.84)*shine; sum+=c; L[i]=lum(c); }
  sum/=6.; float m=lum(sum);
  // sharpen inside the cell so outlines choose slashes and brackets
  for(int i=0;i<6;i++) L[i]=pow(clamp(m+(L[i]-m)*1.35,0.,1.),.86);
  float best=1e9; int id=0;
  for(int i=0;i<count;i++){ vec4 a=texelFetch(shape,ivec2(i*2,0),0),b=texelFetch(shape,ivec2(i*2+1,0),0);
    float d=0.; vec4 x=vec4(L[0],L[1],L[2],L[3])*.86-a; vec2 y=vec2(L[4],L[5])*.86-b.xy; d=dot(x,x)+dot(y,y)+h1(cell+float(i)*17.)*.16*m*m;
    if(d<best){best=d;id=i;} }
  float top=max(sum.r,max(sum.g,sum.b));
  vec3 col=sum/max(top,.001)*mix(.30,1.,smoothstep(.0,.6,top));
  o=vec4(col,(float(id)+.5)/255.);
}`,ht=`#version 300 es
precision highp float; out vec4 o; uniform sampler2D pick,atlas; uniform vec2 cell; uniform float high,split; uniform sampler2D scene;
void main(){
  if(gl_FragCoord.x<split){ o=vec4(texture(scene,vec2(gl_FragCoord.x/(cell.x*float(textureSize(pick,0).x)),1.-(high-gl_FragCoord.y)/(cell.y*float(textureSize(pick,0).y)))).rgb*1.12,1); return; }
  ivec2 px=ivec2(gl_FragCoord.x,high-gl_FragCoord.y),cs=ivec2(cell),c=px/cs; ivec2 g=textureSize(pick,0);
  vec4 k=texelFetch(pick,ivec2(min(c.x,g.x-1),g.y-1-min(c.y,g.y-1)),0); int id=int(k.a*255.);
  float ink=texelFetch(atlas,ivec2(id*cs.x+px.x%cs.x,px.y%cs.y),0).r;
  o=vec4(mix(vec3(.0235,.047,.055),k.rgb,ink),1);
}`,_=[[0,.03],[.025,.052],[.08,.08],[.18,.106],[.33,.12],[.5,.107],[.68,.075],[.85,.042],[1,.026]];function V(p){for(let t=1;t<_.length;t++)if(p<=_[t][0]){const[e,i]=_[t-1],[o,h]=_[t],a=(p-e)/(o-e);return i+(h-i)*a*a*(3-2*a)*.5+(h-i)*a*.5}return _[_.length-1][1]}const at=`#version 300 es
precision highp float; out vec4 o; uniform sampler2D pick,atlas,hgt,mask; uniform vec2 cell,hs,band; uniform float high,t,unit,shore,dpr;
${U}
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  ivec2 px=ivec2(gl_FragCoord.x,high-gl_FragCoord.y),cs=ivec2(cell),c=px/cs; ivec2 g=textureSize(pick,0);
  vec4 k=texelFetch(pick,ivec2(min(c.x,g.x-1),g.y-1-min(c.y,g.y-1)),0); int id=int(k.a*255.);
  float ink=texelFetch(atlas,ivec2(id*cs.x+px.x%cs.x,px.y%cs.y),0).r;
  vec2 at=(vec2(c)+.5)*cell/dpr,q=at/unit; float lift=texture(hgt,at/hs).r;
  // how far under the surface this cell is, in koi lengths
  float line=shore/unit+.15*(n1(vec2(q.x*2.1+t*.10,t*.13))-.5)+.10*(n1(vec2(q.x*7.-t*.16,t*.22))-.5)-.22*lift;
  float d=q.y-line,grain=.62*n1(vec2(q.x*13.,q.y*21.)+vec2(t*.12,-t*.2))+.38*h1(vec2(c));
  float wet=step(grain,smoothstep(-.10,.13,d));
  // foam: patches of paper riding on the water, thinning out with depth
  float foam=fbm(vec2(q.x*4.2+t*.07,q.y*9.-t*.10)); wet*=1.-step(.60+d*.75,foam+.16*h1(vec2(c)+7.));
  vec4 m=texture(mask,vec2(gl_FragCoord.x/float(textureSize(mask,0).x),(float(px.y)-band.x)/band.y)); if(float(px.y)<band.x||float(px.y)>band.x+band.y) m=vec4(0);
  float in_=max(wet,m.r*(1.-smoothstep(.02,.16,d)));
  float deep=clamp(d/2.6,0.,1.);
  vec3 ground=mix(vec3(.17,.60,.80),vec3(.05,.31,.56),smoothstep(-.05,1.,deep*1.1));
  float hi=max(k.r,max(k.g,k.b)),sat=(hi-min(k.r,min(k.g,k.b)))/max(hi,.01);
  // Sunlight: bright water warms the paper-blue behind it, leaves and red scales color it.
  float hue=smoothstep(.34,.55,sat)*smoothstep(.33,.46,hi),fish=smoothstep(.80,.96,k.r/max(k.b,.01))*smoothstep(.34,.62,hi)*(1.-hue);
  vec3 lively=k.r>k.g?vec3(1.,.36,.20)*(.45+.62*hi):k.rgb*vec3(1.12,1.18,.80)*1.25;
  vec3 sun=ground+vec3(.24,.30,.20)*smoothstep(.30,.75,hi)*(1.-hue);
  vec3 soft=mix(1.-(1.-sun)*(1.-k.rgb*.9),vec3(1.),fish);
  vec3 back=mix(mix(sun,vec3(.80,.88,.92)*(.55+.45*hi),fish*.92),lively*.80,hue*.82);
  vec3 ch=mix(soft,min(lively*1.22+.06,1.),hue); ground=back;
  vec3 water=mix(ground,ch,ink);
  const vec3 paper=vec3(.996,.996,.99);
  // spray: characters in water color on the paper, just above the line
  float spray=ink*(1.-wet)*step(grain*.9,smoothstep(-.22,.06,d))*smoothstep(-.2,0.,d)*(1.-smoothstep(.5,1.4,d));
  vec3 dry=mix(paper,vec3(.16,.50,.68),spray*.85);
  o=vec4(mix(mix(dry,water,in_),vec3(.07,.36,.54),m.g*(1.-smoothstep(-.02,.14,d))),1);
}`,nt=`#version 300 es
precision highp float; out vec4 o; uniform sampler2D pick,atlas,hgt,mask; uniform vec2 cell,hs,band; uniform float high,t,unit,dpr,cam; uniform vec4 ponds[6];
${U}
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
// distance outside the bank in koi lengths. A pond is a lumpy ellipse.
float bank(vec2 at,vec4 e){ vec2 v=(at-e.xy)/e.zw; float r=length(v),a=atan(v.y,v.x);
  r+=.055*sin(a*2.+.7)+.045*sin(a*3.+2.1)+.02*sin(a*5.+t*.12); return (r-1.)*min(e.z,e.w)/unit; }
void main(){
  ivec2 px=ivec2(gl_FragCoord.x,high-gl_FragCoord.y),cs=ivec2(cell),c=px/cs; ivec2 g=textureSize(pick,0);
  vec4 k=texelFetch(pick,ivec2(min(c.x,g.x-1),g.y-1-min(c.y,g.y-1)),0); int id=int(k.a*255.);
  float ink=texelFetch(atlas,ivec2(id*cs.x+px.x%cs.x,px.y%cs.y),0).r;
  vec2 at=(vec2(c)+.5)*cell/dpr,q=(at-vec2(0,cam))/unit; float lift=texture(hgt,(at-vec2(0,cam))/hs).r;
  float d=9.; for(int i=0;i<6;i++) if(ponds[i].z>0.) d=min(d,bank(at,ponds[i])); d+=.12*(n1(q*3.+t*.08)-.5)-.16*lift;
  float grain=.55*n1(q*13.+vec2(t*.10,-t*.13))+.45*h1(vec2(c));
  float wet=step(grain,1.-smoothstep(-.09,.09,d));
  float y=float(px.y)-band.x; float name=y<0.||y>band.y?0.:texture(mask,vec2(gl_FragCoord.x/float(textureSize(mask,0).x),y/band.y)).r;
  const vec3 INK=vec3(.0235,.047,.055),PAPER=vec3(.985,.985,.972);
  float hi=max(k.r,max(k.g,k.b)),sat=(hi-min(k.r,min(k.g,k.b)))/max(hi,.01);
  float hue=smoothstep(.34,.55,sat)*smoothstep(.33,.46,hi),pale=smoothstep(.80,.93,k.r/max(k.b,.01))*(1.-hue)*smoothstep(.31,.40,hi);
  float body=max(hue,pale); // a fish or a leaf, not water
  float dark=mix(wet,1.-wet,name); // is it dark right behind this pixel?
  vec3 back=mix(PAPER,INK,dark);
  vec3 tint=k.r>k.g?vec3(.80,.14,.03):vec3(.27,.46,.20);
  vec3 onPaper=mix(mix(vec3(.62),INK,smoothstep(.32,.85,hi)),tint*(1.25-.4*hi),hue);
  // water only shows in the pond, with a little spray on the paper beside it
  float water=mix(wet*(1.-name),(1.-wet)*(1.-name)*step(grain,1.-smoothstep(-.02,.26,d))*.6*(1.-smoothstep(.0,.28,d)),1.-wet);
  vec3 chars=mix(onPaper,min(k.rgb*1.14,1.),dark);
  o=vec4(mix(back,chars,ink*max(body,water)),1);
}`;class ft{constructor(t){this.canvas=t;const e=t.getContext("webgl2",{antialias:!1,alpha:!1,powerPreference:"high-performance"});if(!e)throw new Error("webgl2");this.gl=e,this.init()}canvas;gl;prog={};quad;mesh;buf;tex={};sceneF;pickF;data=new Float32Array(42*600);n=0;w=1;h=1;cw=6;ch=10;cols=1;rows=1;init(){const t=this.gl,e=(i,o,h,a)=>{const r=t.createProgram();for(const[c,f]of[[t.VERTEX_SHADER,o],[t.FRAGMENT_SHADER,h]]){const s=t.createShader(c);if(t.shaderSource(s,f),t.compileShader(s),!t.getShaderParameter(s,t.COMPILE_STATUS)&&!t.isContextLost())throw new Error(i+t.getShaderInfoLog(s));t.attachShader(r,s)}a.forEach((c,f)=>t.bindAttribLocation(r,f,c)),t.linkProgram(r);const n={};for(let c=0,f=t.getProgramParameter(r,t.ACTIVE_UNIFORMS)||0;c<f;c++){const s=t.getActiveUniform(r,c).name.replace("[0]","");n[s]=t.getUniformLocation(r,s)}this.prog[i]={p:r,u:n}};e("floor",F,Z,["p"]),e("fish",tt,et,["p","n","q"]),e("quiet",F,it,["p"]),e("top",F,st,["p"]),e("pick",F,ot,["p"]),e("type",F,ht,["p"]),e("flip",F,nt,["p"]),e("shore",F,at,["p"]),this.quad=t.createVertexArray(),t.bindVertexArray(this.quad),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),this.mesh=t.createVertexArray(),this.buf=t.createBuffer(),t.bindVertexArray(this.mesh),t.bindBuffer(t.ARRAY_BUFFER,this.buf),[2,2,3].forEach((i,o)=>{t.enableVertexAttribArray(o),t.vertexAttribPointer(o,i,t.FLOAT,!1,28,[0,8,16][o])});for(const i of["scene","hgt","shape","pick","atlas","word","mask"]){this.tex[i]=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.tex[i]);const o=i==="scene"||i==="hgt"||i==="word"||i==="mask"?t.LINEAR:t.NEAREST;t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)}t.bindTexture(t.TEXTURE_2D,this.tex.word),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(4)),this.sceneF=t.createFramebuffer(),this.pickF=t.createFramebuffer()}resize(t,e,i){const o=this.gl;this.w=t,this.h=e,this.canvas.width=Math.round(t*i),this.canvas.height=Math.round(e*i),this.cw=Math.max(4,Math.round((t<600?3.8:4.4)*i)),this.ch=Math.round(this.cw*1.62),this.cols=Math.ceil(this.canvas.width/this.cw),this.rows=Math.ceil(this.canvas.height/this.ch);const h=J(this.cw,this.ch,'"IBM Plex Mono"');o.pixelStorei(o.UNPACK_ALIGNMENT,1),o.bindTexture(o.TEXTURE_2D,this.tex.atlas),o.texImage2D(o.TEXTURE_2D,0,o.R8,o.RED,o.UNSIGNED_BYTE,h.canvas),o.bindTexture(o.TEXTURE_2D,this.tex.shape),o.texImage2D(o.TEXTURE_2D,0,o.RGBA32F,h.count*2,1,0,o.RGBA,o.FLOAT,h.shape);for(const[a,r,n,c]of[["scene",this.sceneF,this.cols*Y,this.rows*H],["pick",this.pickF,this.cols,this.rows]])o.bindTexture(o.TEXTURE_2D,this.tex[a]),o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,n,c,0,o.RGBA,o.UNSIGNED_BYTE,null),o.bindFramebuffer(o.FRAMEBUFFER,r),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,this.tex[a],0)}wordY=0;hush=[0,0,1,0];split=0;paper=null;flip=null;cam=0;setMask(t){const e=this.gl;e.bindTexture(e.TEXTURE_2D,this.tex.mask),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,t)}setWord(t){const e=this.gl;e.bindTexture(e.TEXTURE_2D,this.tex.word),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,t)}vert(t,e,i,o,h,a,r){const n=this.n++*7,c=this.data;c[n]=t,c[n+1]=e,c[n+2]=i,c[n+3]=o,c[n+4]=h,c[n+5]=a,c[n+6]=r}strip(t,e){for(let i=1;i<t.length;i++){const o=t[i-1],h=t[i],a=(r,n)=>this.vert(r[0]+r[2]*r[4]*n,r[1]+r[3]*r[4]*n,r[2],r[3],r[5],n,e);a(o,-1),a(o,1),a(h,-1),a(h,-1),a(o,1),a(h,1)}}build(t){this.n=0;const e=t.size,i=44,o=q/(M-1),h=n=>{const c=Math.min(M-1.001,n/o),f=Math.floor(c),s=c-f,x=Math.max(0,f-1),b=Math.min(M-1,f+2),l=v=>.5*(2*v[f]+(v[f+1]-v[x])*s+(2*v[x]-5*v[f]+4*v[f+1]-v[b])*s*s+(3*v[f]-v[x]-3*v[f+1]+v[b])*s*s*s),u=t.px[f]-t.px[f+1],d=t.py[f]-t.py[f+1],E=t.px[Math.min(f+1,M-2)]-t.px[Math.min(f+2,M-1)],w=t.py[Math.min(f+1,M-2)]-t.py[Math.min(f+2,M-1)],m=u*(1-s)+E*s,y=d*(1-s)+w*s,g=Math.hypot(m,y)||1;return[l(t.px),l(t.py),-y/g,m/g]};for(const[n,c,f,s]of[[.2,.2,.55+t.flare*.75,.44],[.53,.11,.42+t.flare*.3,.36]])for(const x of[-1,1]){const[b,l,u,d]=h(n),E=V(n)*e*.82,w=-d,m=u,y=Math.sin(t.phase*.5+x+n*4)*.1*(.4+t.flare),g=f+y,v=b+u*x*E,k=l+d*x*E,D=w*Math.cos(g)+u*x*Math.sin(g),X=m*Math.cos(g)+d*x*Math.sin(g),C=[];for(let z=0;z<=8;z++){const S=z/8,L=S*c*e;C.push([v+D*L+w*L*S*.25,k+X*L+m*L*S*.25,-X,D,(.012+Math.sin(Math.min(1,S*1.15)*1.75)*s*c*.8)*e,S])}this.strip(C,2)}const a=[];for(let n=0;n<=12;n++){const c=n/12,[f,s,x,b]=h(.97+c*(q-.975));a.push([f,s,x,b,(.022+.082*Math.pow(c,.8))*e,c])}this.strip(a,1);const r=[];for(let n=0;n<=i;n++){const c=Math.pow(n/i,1.7),[f,s,x,b]=h(c),l=1-Math.min(1,c/.05),u=Math.sqrt(1-l*l);r.push([f,s,x,b,V(c)*e*u*(1+t.gulp*.16*Math.max(0,1-c*9)),c])}this.strip(r,0)}draw(t){const e=this.gl;if(e.isContextLost())return;const{w:i,h:o}=this,h=t.water,a=[i,o],r=[h.w*h.cell,h.h*h.cell],n=l=>{const u=this.prog[l];return e.useProgram(u.p),u.u},c=(l,u,d)=>{e.activeTexture(e.TEXTURE0+l),e.bindTexture(e.TEXTURE_2D,this.tex[u]),e.uniform1i(d,l)},f=()=>{e.bindVertexArray(this.quad),e.drawArrays(e.TRIANGLE_STRIP,0,4)};e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.tex.hgt),e.texImage2D(e.TEXTURE_2D,0,e.R16F,h.w,h.h,0,e.RED,e.FLOAT,h.a),e.bindFramebuffer(e.FRAMEBUFFER,this.sceneF),e.viewport(0,0,this.cols*Y,this.rows*H),e.disable(e.BLEND);let s=n("floor");e.uniform1f(s.cam,this.cam),c(0,"hgt",s.hgt),e.uniform2fv(s.size,a),e.uniform2fv(s.hs,r),e.uniform1f(s.t,t.t),e.uniform1f(s.unit,t.unit),f(),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),s=n("fish"),e.uniform2fv(s.size,a),e.uniform1f(s.t,t.t),e.uniform1f(s.unit,t.unit),e.bindVertexArray(this.mesh),e.bindBuffer(e.ARRAY_BUFFER,this.buf);const x=(l,u)=>{this.build(l),e.bufferData(e.ARRAY_BUFFER,this.data.subarray(0,this.n*7),e.STREAM_DRAW),e.uniform1f(s.coat,l.coat),e.uniform1f(s.seed,l.seed),e.uniform1f(s.depth,this.paper||this.flip?l.depth*.3:l.depth),e.uniform1f(s.gulp,Math.min(1,l.gulp*1.6));const d=(1.15-l.depth)*l.len;e.uniform1f(s.shadow,.62),e.uniform2f(s.off,d*.12,d*.17+u),e.drawArrays(e.TRIANGLES,0,this.n),e.uniform1f(s.shadow,0),e.uniform2f(s.off,0,u),e.drawArrays(e.TRIANGLES,0,this.n)};if(e.uniform1f(s.cam,this.cam),e.uniform4fv(s.hush,this.flip?this.hush:[0,0,1,0]),[...t.fish].sort((l,u)=>u.depth-l.depth).forEach(l=>x(l,this.cam)),this.hush[3]>0){if(!this.flip){const l=n("quiet");e.uniform2fv(l.size,a),e.uniform4fv(l.hush,this.hush),f()}n("fish"),e.uniform4fv(s.hush,[0,0,1,0]),e.bindVertexArray(this.mesh),e.bindBuffer(e.ARRAY_BUFFER,this.buf),t.shown.forEach(l=>x(l,0))}s=n("top"),e.uniform1f(s.cam,this.cam),e.uniform2fv(s.size,a),e.uniform1f(s.t,t.t),e.uniform1f(s.unit,t.unit),e.uniform4fv(s.pads,new Float32Array(t.pads.flatMap(l=>[l.x,l.y,l.r,l.rot]))),e.uniform1i(s.np,t.pads.length);const b=t.food.filter(l=>l.age>0);if(b.length&&e.uniform3fv(s.food,new Float32Array(b.flatMap(l=>[l.x,l.y,t.unit*.026]))),c(0,"word",s.word),e.uniform1f(s.wordY,this.wordY),e.uniform4fv(s.hush,this.hush),e.uniform1i(s.nf,b.length),f(),e.disable(e.BLEND),e.bindFramebuffer(e.FRAMEBUFFER,this.pickF),e.viewport(0,0,this.cols,this.rows),s=n("pick"),e.uniform1f(s.cam,this.cam),c(0,"scene",s.scene),c(1,"hgt",s.hgt),c(2,"shape",s.shape),e.uniform2f(s.grid,this.cols,this.rows),e.uniform2fv(s.size,a),e.uniform2fv(s.hs,r),e.uniform1i(s.count,P.length),e.uniform1f(s.unit,t.unit),f(),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,this.canvas.width,this.canvas.height),this.paper){const l=this.paper;s=n("shore"),c(0,"pick",s.pick),c(1,"atlas",s.atlas),c(2,"hgt",s.hgt),c(3,"mask",s.mask),e.uniform2f(s.cell,this.cw,this.ch),e.uniform1f(s.high,this.canvas.height),e.uniform2fv(s.hs,r),e.uniform2fv(s.band,l.band),e.uniform1f(s.t,t.t),e.uniform1f(s.unit,t.unit),e.uniform1f(s.shore,l.shore),e.uniform1f(s.dpr,l.dpr),f();return}if(this.flip){const l=this.flip;s=n("flip"),c(0,"pick",s.pick),c(1,"atlas",s.atlas),c(2,"hgt",s.hgt),c(3,"mask",s.mask),e.uniform2f(s.cell,this.cw,this.ch),e.uniform1f(s.high,this.canvas.height),e.uniform2fv(s.hs,r),e.uniform2fv(s.band,l.band),e.uniform1f(s.cam,this.cam),e.uniform1f(s.t,t.t),e.uniform1f(s.unit,t.unit),e.uniform4fv(s.ponds,new Float32Array(24).map((u,d)=>l.ponds[d]??0)),e.uniform1f(s.dpr,l.dpr),f();return}s=n("type"),c(0,"pick",s.pick),c(1,"atlas",s.atlas),c(2,"scene",s.scene),e.uniform1f(s.split,this.split*this.canvas.width),e.uniform2f(s.cell,this.cw,this.ch),e.uniform1f(s.high,this.canvas.height),f()}}export{W as K,ct as P,ft as R,rt as h,O as r};
