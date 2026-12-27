// Iluminação, céu, sombras e materiais do cenário.
'use strict';
const COMMON=`precision highp sampler2DShadow;
uniform sampler2D uNoise;uniform sampler2DShadow uShT;uniform mat4 uShM;uniform vec4 uShP;uniform vec3 uCam,uTop,uHor,uSun,uSunC;uniform float uTime,uFog,uNight,uExpo,uHead;uniform vec4 uLamp[6];uniform vec4 uHL,uHD;uniform vec4 uClip;uniform float uRain;
float hash1(vec2 p){return textureLod(uNoise,(floor(p)+.5)/256.,0.).a;}
uniform sampler2D uSkyT;uniform float uSkyOn;uniform vec3 uFlash;
vec3 skyB(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uTop,1.-exp(-h*3.6));float s=max(dot(d,uSun),0.);return c+uSunC*(pow(s,7.)*.22+pow(s,70.)*.55);}
#ifdef SKYGEN
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<6;i++){a+=w*(i%2==0?textureLod(uNoise,p,0.).r:textureLod(uNoise,p,0.).b);p=mat2(1.6,1.2,-1.2,1.6)*p+.37;w*=.5;}return a;}
vec3 sky(vec3 d){vec3 c=skyB(d);if(d.y>.004){vec2 q=d.xz/(d.y+.10);float k=smoothstep(.004,.16,d.y);vec2 w=vec2(fb(q*.045+3.1),fb(q*.045+7.7))-.5;float n=fb(q*.060+w*.34);float n2=fb(q*.17+w*.5+1.7);float dn=smoothstep(.36,.66,n*.78+n2*.24);
  vec2 sd=normalize(uSun.xz+1e-4)*.055;float n3=fb((q+sd*9.)*.060+w*.34);float lit=clamp((n-n3)*5.+.42,0.,1.);float mu=max(dot(d,uSun),0.);
  vec3 dark=uTop*.60+uHor*.05,bri=uTop*.95+uHor*.34+uSunC*(.05+.60*pow(mu,4.));vec3 cl=mix(dark,bri,lit*(.55+.6*n2));cl+=uSunC*pow(mu,14.)*(1.-dn)*.9;
  c=mix(c,cl,dn*k*.92);float ci=smoothstep(.52,.80,fb(vec2(q.x*.030+q.y*.012,q.y*.11)))*(1.-dn)*k;c+=(uHor*.22+uSunC*.12)*ci;}
 float s=max(dot(d,uSun),0.);c+=uSunC*smoothstep(.99925,.9997,s)*14.*step(.5,uSunC.r);return c;}
#else
vec3 sky(vec3 d){vec3 r;if(uSkyOn>.5){r=uFlash*(.35+.65*smoothstep(0.,.5,d.y))+textureLod(uSkyT,vec2(atan(d.z,d.x)*.1591549,sqrt(clamp(d.y,0.,1.))),0.).rgb;}else{float h=max(d.y,0.);vec3 c=skyB(d);if(d.y>.008){vec2 q=d.xz/(d.y+.20);float n=textureLod(uNoise,q*.07+uTime*.0012,0.).r*.65+textureLod(uNoise,q*.19+uTime*.002,1.).b*.35;c*=mix(1.,.55+.95*n,smoothstep(0.,.25,d.y));}r=c;}return r;}
#endif
// sombra: 0 = coberto, 1 = aberto
float shadow(vec3 p,vec3 n){if(uShP.x<=0.)return 1.;vec4 q=uShM*vec4(p+n*uShP.z,1.);vec3 c=q.xyz*.5+.5;vec2 e=abs(q.xy);float f=1.-smoothstep(.82,.98,max(e.x,e.y));if(f<=0.||c.z>1.)return 1.;float r=uShP.y,s=0.;float a=textureLod(uNoise,p.xz*3.1+p.y,0.).a*6.283;vec2 u=vec2(cos(a),sin(a))*r;
 s+=texture(uShT,vec3(c.xy+u,c.z));s+=texture(uShT,vec3(c.xy-u,c.z));s+=texture(uShT,vec3(c.xy+vec2(-u.y,u.x)*.6,c.z));s+=texture(uShT,vec3(c.xy+vec2(u.y,-u.x)*.6,c.z));s+=texture(uShT,vec3(c.xy,c.z));vec2 u2=vec2(u.x*.7-u.y*.7,u.x*.7+u.y*.7)*1.55;s+=texture(uShT,vec3(c.xy+u2,c.z));s+=texture(uShT,vec3(c.xy-u2,c.z));s+=texture(uShT,vec3(c.xy+vec2(-u2.y,u2.x),c.z));s+=texture(uShT,vec3(c.xy+vec2(u2.y,-u2.x),c.z));return mix(1.,s/9.,f);}
vec3 lamps(vec3 p,vec3 n){vec3 r=vec3(0);if(uNight>.01)for(int i=0;i<6;i++){vec3 d=uLamp[i].xyz-p;float l2=dot(d,d);r+=vec3(1.,.72,.38)*uLamp[i].w*max(dot(n,d)/sqrt(l2),.12)*46./(30.+l2);}
 vec3 d=p-uHL.xyz;float l=length(d);d/=l;float c=dot(d,uHD.xyz);r+=vec3(1.,.93,.8)*uHead*smoothstep(.86,.985,c)*max(dot(n,-d)+.25,.0)*170./(26.+l*l*.30);return r;}
vec3 lightS(vec3 p,vec3 n,float s){vec3 amb=mix(uHor*.36+uHor*vec3(.10,.045,.02),uTop*.95+uHor*.27,n.y*.5+.5);return amb*mix(1.-uShP.w,1.,s)+uSunC*max(dot(n,uSun),0.)*.95*s+lamps(p,n);}
vec3 light(vec3 p,vec3 n){return lightS(p,n,shadow(p,n));}
vec3 fog(vec3 c,vec3 p){vec3 v=p-uCam;float l=length(v);v/=l;float f=1.-exp(-pow(l*uFog,1.35));vec3 g=skyB(normalize(vec3(v.x,max(v.y,.015),v.z)));if(uHead>0.){g+=vec3(1.,.93,.8)*uHead*.03*smoothstep(.8,1.,dot(v,uHD.xyz));}return mix(c,g,f);}
vec4 tone(vec3 c){c*=uExpo;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}
vec3 envr(vec3 r){vec3 c=sky(vec3(r.x,abs(r.y),r.z));float t=textureLod(uNoise,vec2(atan(r.x,r.z)*.6,.3),2.).r*.16;return mix(c*.23,c,smoothstep(t,t+.06,r.y));}
// relevo a partir de uma altura em metros
vec3 bumpN(vec3 p,vec3 n,float h,float k){vec3 dx=dFdx(p),dy=dFdy(p);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float D=dot(dx,r1);if(abs(D)<1e-12)return n;return normalize(abs(D)*n-clamp(sign(D)*k,-1.,1.)*(hx*r1+hy*r2));}
`;
const VS_STATIC=`in vec3 aP,aN;in vec4 aC;in vec2 aT;uniform mat4 uVP;out vec3 vP,vN;out vec4 vC;out vec2 vT;uniform float uTime;
void main(){vec3 p=aP;
#ifdef LEAF
 float am=aC.a>.1?1.:0.;float s=sin(uTime*1.7+p.x*.4+p.z*.3)*.05+sin(uTime*4.1+p.z*1.3+p.x)*.022;p.xz+=s*vec2(1.,.6)*(aC.a*255.>7.5?(1.-aT.y*2.+1.)*.6:1.);
#endif
 vP=p;vN=aN;vC=aC;vT=aT;gl_Position=uVP*vec4(p,1);}`;
const FS_STATIC=COMMON+`in vec3 vP,vN;in vec4 vC;in vec2 vT;out vec4 o;uniform sampler2D uAtlas,uLeaf;uniform float uA2C,uFar;
#ifndef LEAF
// interior de loja calculado por raio, sem geometria
vec3 room(vec2 t,vec3 rd,float seed,float lit){vec3 B=vec3(3.4,2.7,4.2);vec3 ro=vec3(mod(t.x,B.x),clamp(t.y,.01,B.y-.01),0.);vec3 inv=1./(rd+vec3(1e-5));vec3 k=max((vec3(0.)-ro)*inv,(B-ro)*inv);float m=min(min(k.x,k.y),k.z);vec3 h=ro+rd*m;float dp=h.z/B.z;vec3 wall=mix(vec3(.62,.58,.50),vec3(.45,.55,.60),hash1(vec2(seed*91.,3.)));vec3 c;float fall=mix(1.,.45,dp);
 if(m==k.y){if(rd.y>0.){c=vec3(.7)*.8;float l=smoothstep(.16,.12,abs(h.x-B.x*.5))*step(.15,fract(h.z*.6))*step(h.z,3.8);c=mix(c,vec3(4.),l);}else{vec2 g=abs(fract(h.xz*2.2)-.5);c=vec3(.42,.40,.37)*(1.-.35*step(.47,max(g.x,g.y)));c+=vec3(.25)*smoothstep(.5,.0,abs(h.x-B.x*.5))*.5;}}
 else{bool bk=m==k.z;vec2 q=bk?h.xy:h.zy;c=wall;float sh=step(q.y,2.05)*step(.12,q.y);if(sh>.5&&hash1(vec2(seed*57.,bk?1.:7.))>.12){float ln=fract(q.y*2.4);vec2 id=vec2(floor(q.x*7.5),floor(q.y*2.4)+floor(seed*200.));float r=hash1(id),r2=hash1(id+31.);float ht=.35+.5*r2;vec3 pr=.5+.5*cos(6.283*(r+vec3(0.,.33,.67)));pr=mix(pr,vec3(dot(pr,vec3(.33))),.45)*mix(.35,.85,r2);pr=mix(pr,vec3(.75,.72,.66),step(.72,fract(r*7.3)));float gap=step(.08,fract(q.x*7.5));c=ln<.07?vec3(.30,.22,.15):(ln<.07+ht&&gap>.5&&r>.10?pr*(.55+.5*smoothstep(.07,.5,ln)):vec3(.07,.06,.05));}c*=.9;}
 return c*fall*lit;}
#endif
void main(){if(dot(uClip.xyz,vP)+uClip.w<0.)discard;vec3 n=normalize(vN),dv=uCam-vP;float dist=length(dv);vec3 v=dv/dist;int m=int(vC.a*255.+.5);vec3 a=vC.rgb*vC.rgb;float gloss=.05,em=0.;
#ifdef LEAF
 vec4 t=texture(uLeaf,vT);float al=t.a;if(uA2C>.5){al=clamp((t.a-.45)/max(fwidth(t.a),.0001)+.5,0.,1.);if(al<.02)discard;}else if(t.a<.45)discard;
 a*=t.rgb*t.rgb*2.7;a=mix(a,vec3(dot(a,vec3(.33))),.16);if(m==8){a*=mix(.35,1.15,1.-fract(vT.y*2.));n=vec3(0.,1.,0.);}
 float s=shadow(vP,vec3(0.,.5,0.));vec3 L=min(lightS(vP,n,s),vec3(1.7));L+=uSunC*pow(max(dot(-v,uSun),0.),3.)*1.1*s;vec3 c=a*L;vec3 h=normalize(v+uSun);c+=(uTop*.05+uSunC*.10*pow(max(dot(n,h),0.),18.)*s)*t.g*.35;o=vec4(tone(fog(c,vP)).rgb,uA2C>.5?al:1.);return;
#else
 float nr=smoothstep(45.,12.,dist);float w=textureLod(uNoise,vec2(vP.x+vP.z,vP.y)*.11,0.).r;vec3 tg=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-5,0.,0.));float side=1.-step(.6,abs(n.y));
 float ch=0.,ck=0.;vec3 refl=vec3(-1.);
 if(m==1){vec2 u=vec2(dot(vP,tg),vP.y);float g=texture(uNoise,u*.9).g;ch=g*.010*nr;ck=1.;float st=texture(uNoise,vec2(u.x*.33+w*.10,u.y*.05)).r*.6+texture(uNoise,vec2(u.x*.09,u.y*.06)).b*.4;a*=.74+.34*w+.10*g;a*=mix(1.,.76,smoothstep(.52,.80,st)*side*smoothstep(.3,3.,vT.y));float hb=vT.y;a=mix(a,vec3(.20,.075,.036),(1.-smoothstep(.0,.75,hb-w*.35))*.62*side);a*=mix(.72,1.,smoothstep(0.,.35,hb));gloss=.07;}
 else if(m==2){vec2 u=vec2(vT.x*4.6,vT.y*2.7);vec2 id=floor(u),f=fract(u);float r=hash1(id),r2=hash1(id.yx+17.);float pr=sin(f.x*3.14159);ch=(pr*.045+(1.-f.y)*.018)*smoothstep(70.,25.,dist);ck=1.;a*=.60+.42*pr;a*=.72+.55*r;a=mix(a,a*vec3(.55,.58,.50),smoothstep(.55,.8,texture(uNoise,vT*.07).b)*.75);a*=mix(.5,1.,smoothstep(0.,.14,f.y));gloss=.22;}
 else if(m==24){vec2 u=vec2(dot(vP,tg)*4.6,vP.y*11.5);u.x+=.5*step(.5,fract(u.y*.5));vec2 id=floor(u),f=fract(u);float mo=max(smoothstep(.06,.03,min(f.x,1.-f.x)),smoothstep(.14,.08,min(f.y,1.-f.y)));a=mix(vec3(.36,.125,.062)*(.65+.6*hash1(id)),vec3(.30,.28,.25),mo);a*=.75+.4*w;ch=(1.-mo)*.007*nr;ck=1.;a=mix(a,vec3(.16,.06,.03),(1.-smoothstep(0.,.5,vT.y))*.5);}
 else if(m==3||m==7){float r2=0.;bool gls=m==3;if(m==7){vec2 q=vT*vec2(.36,.33);vec2 f=fract(q);float g=step(.16,f.x)*step(f.x,.84)*step(.26,f.y)*step(f.y,.80);float fr=g*(1.-step(.19,f.x)*step(f.x,.81)*step(.30,f.y)*step(f.y,.77))+g*step(abs(f.x-.5),.012);r2=hash1(floor(q)+floor(vP.xz*.05));gls=g>.5&&fr<.5;if(!gls){float bal=step(.02,f.y)*step(f.y,.20);a*=(.72+.35*w)*mix(1.,.80,bal);if(fr>.5)a=vec3(.55);ch=(step(.20,f.y)*.0)+g*-.02;}}
  else{r2=hash1(vP.xz*.7+n.xz*.3+vP.y*.2);}
  if(gls){gloss=.80;float cur=smoothstep(.35,.45,fract(vT.x*1.1+r2))*step(.35,r2);float fold=.75+.25*sin(vT.x*70.);a=mix(vec3(.012,.015,.017),mix(vec3(.30,.28,.24),vec3(.28,.18,.13),r2)*fold,cur*.55);em=step(m==7?.70:.55,r2)*uNight;if(em>0.){o=tone(fog(mix(vec3(1.,.62,.27),vec3(1.,.80,.52),r2)*(.42+.35*w+.35*cur*fold),vP));return;}}}
 else if(m==23){vec3 rd=vec3(dot(-v,tg),-v.y,dot(-v,-n));float sg=sign(dot(dFdx(vP),tg)*dFdx(vT.x)+dot(dFdy(vP),tg)*dFdy(vT.x)+1e-9);rd.x*=sg;rd.z=max(rd.z,.02);vec2 cell=vec2(vT.x-.05,vT.y);float sd=hash1(floor(vP.xz*.21+.5)+floor(cell.x/3.4));vec3 c=room(cell,normalize(rd),sd,.34+1.15*uNight*step(.25,sd)+.0);vec2 f=vec2(fract(vT.x/1.7),vT.y);float fr=max(step(f.x,.022)+step(.978,f.x),step(abs(vT.y-2.12),.03));vec3 r=reflect(-v,n);float F=.05+.95*pow(1.-max(dot(n,v),0.),5.);c=mix(c,envr(r),F);c=mix(c,vec3(.30,.31,.32)*light(vP,n),min(fr,1.));o=tone(fog(c,vP));return;}
 else if(m==4){o=tone(fog(vC.rgb*mix(.55,2.6,uNight),vP));return;}
 else if(m==30){float g=vT.y,i=vT.x;float t=mod(uTime+(g>.5?14.:0.),28.);float st=t<11.5?2.:t<14.?1.:0.;bool on=abs(st-i)<.5;vec3 cl=i<.5?vec3(1.,.05,.03):i<1.5?vec3(1.,.55,.05):vec3(.06,1.,.40);if(on){o=tone(fog(cl*mix(1.6,3.2,uNight),vP));return;}a=cl*.03;gloss=.4;}
 else if(m==31){float b=.5+.5*sin(uTime*2.3+vT.x*9.);o=tone(fog(vC.rgb*mix(.25,.4+2.8*b,max(uNight,.12)),vP));return;}
 else if(m==5){gloss=.38;a*=.85+.25*w;}
 else if(m==8){float f=fract(vT.y*10.);ch=-abs(f-.5)*.022*smoothstep(40.,12.,dist);ck=1.;a*=(.70+.42*smoothstep(0.,.35,f))*(.78+.35*w);a=mix(a,vec3(.16,.06,.03),(1.-smoothstep(0.,.45,vT.y))*.35);gloss=.34;}
 else if(m==9){vec4 t=texture(uAtlas,vT);a=t.rgb*t.rgb;gloss=.24;vec3 c=a*(light(vP,n)+uNight*1.1);o=tone(fog(c+envr(reflect(-v,n))*.03,vP));return;}
 else if(m==25){vec2 u=vec2(vP.x+vP.z,vP.y);a*=.55+.75*texture(uNoise,vec2(u.x*2.6,u.y*.16)).g;ch=texture(uNoise,vec2(u.x*2.6,u.y*.16)).g*.006*nr;ck=1.;}
 else if(m==28){float bw=fwidth(vT.x)*.7;float bx2=abs(fract(vT.x/.13)-.5)*.13;if(bx2>.013+min(bw,.03))discard;gloss=.35;a*=.8;}
 else if(m==26){a*=.75+.4*texture(uNoise,vP.xz*.6).g;gloss=.30;}
 if(ck>0.)n=bumpN(vP,n,ch,1.);
 float s=shadow(vP,normalize(vN));vec3 c=a*lightS(vP,n,s);float F=pow(1.-max(dot(n,v),0.),4.);c+=envr(reflect(-v,n))*gloss*(.12+.88*F)*mix(.45,1.,s);c+=uSunC*pow(max(dot(reflect(-v,n),uSun),0.),40.)*gloss*1.5*s;o=tone(fog(c,vP));
#endif
}`;
const VS_GROUND=`in vec3 aP;in vec4 aC;in vec2 aT;uniform mat4 uVP;out vec3 vP;out vec4 vC;out vec2 vT;void main(){vP=aP;vC=aC;vT=aT;gl_Position=uVP*vec4(aP,1);}`;
const FS_GROUND=COMMON+`in vec3 vP;in vec4 vC;in vec2 vT;out vec4 o;uniform sampler2D uMap,uRefl;uniform vec4 uMapR,uCarA,uTrk;uniform sampler2D uTrkT;uniform vec2 uRes;uniform float uHasRefl;
float ring(vec2 p,float t){vec2 c=floor(p);vec4 h=textureLod(uNoise,(c+.5)/256.,0.);float ph=fract(t+h.a);vec2 q=fract(p)-.5-(vec2(h.g,h.r)-.5)*.4;float d=length(q);return sin((d-ph*.45)*60.)*smoothstep(.07,0.,abs(d-ph*.45))*(1.-ph);}
void main(){vec3 v=uCam-vP;float dist=length(v);v/=dist;vec2 m=(vP.xz-uMapR.xy)*uMapR.zw;vec4 mp=texture(uMap,m);float d=mp.r*24.-12.,park=mp.g;
 vec2 ex=vec2(1.3*uMapR.z,0.),ez=vec2(0.,1.3*uMapR.w);vec2 gd=vec2(texture(uMap,m+ex).r-texture(uMap,m-ex).r,texture(uMap,m+ez).r-texture(uMap,m-ez).r);gd/=max(length(gd),1e-4);
 vec4 n1=texture(uNoise,vP.xz/57.),n2=texture(uNoise,vP.xz/19.),n3=texture(uNoise,vP.xz/3.1),n4=texture(uNoise,vP.xz/.83),n5=texture(uNoise,vP.xz/.27);
 float nr=smoothstep(20.,5.,dist),pd=smoothstep(.56,.64,n1.r*.62+n2.r*.38),road=smoothstep(.04,-.04,d);
 float ag=mix(n4.g,n5.g,.5*smoothstep(9.,2.5,dist));float fine=mix(n3.g,ag,.6*nr);
 // asfalto: agregado, remendos, trincas, trilha de pneu e manchas de óleo
 float spk=smoothstep(.62,.80,n5.g)*nr;vec3 a=vec3(.074,.076,.080)*(.60+.75*fine)+vec3(.055,.053,.050)*spk;a*=.70+.62*n1.b;
 vec2 pc=floor(vP.xz*vec2(.45,.3)+n2.gb*.12);float ph=texture(uNoise,pc/61.).b;float patchy=smoothstep(.70,.715,ph);a=mix(a,vec3(.040,.041,.043)*(.55+.9*fine),patchy*.7);
 float cw=abs(n2.b-.5+(n3.r-.5)*.05);float crack=smoothstep(.018,.0,cw)*smoothstep(.42,.7,n1.r);float ck2=smoothstep(.014,0.,abs(n3.b-.5+(n4.r-.5)*.09))*smoothstep(.60,.74,n1.b);a*=1.-.62*max(crack,ck2*.8);
 a*=1.-.35*smoothstep(.66,.8,n2.g*.5+n1.r*.5);
 vec3 mk=vC.rgb*vC.rgb*(.50+.65*fine);float mw=(vC.a>.97?0.:vC.a)*smoothstep(.18,.42,n2.g*.7+fine*.45)*step(.01,vC.a);a=mix(a,mk,mw);
 // calçada, meio-fio, terra roxa e grama
 float kind=hash1(vP.xz/9.);vec2 su=vP.xz*mat2(.83,.56,-.56,.83);vec2 g=abs(fract(su*(kind>.5?1.7:2.5))-.5);float jn=smoothstep(.445,.49,max(g.x,g.y));vec3 sw=mix(vec3(.25,.24,.225),vec3(.30,.215,.17),step(.72,kind))*(.62+.35*n2.r+.38*fine)*(1.-.45*jn);sw*=mix(1.,.80+.4*hash1(su*1.7),.5);
 vec3 soil=mix(vec3(.205,.060,.027),vec3(.115,.036,.018),n2.r)*(.50+1.0*fine),grass=mix(vec3(.040,.075,.014),vec3(.090,.115,.026),n2.b)*(.32+1.35*ag);grass=mix(grass,vec3(.12,.10,.035)*(.5+ag),smoothstep(.60,.80,n1.g*.4+n2.g*.6)*.5);
 vec3 lot=mix(soil,grass,max(smoothstep(.40,.58,n1.b+(fine-.5)*.35),park));
 vec3 off=mix(sw,lot,max(smoothstep(2.5,2.62,d),park*smoothstep(.9,1.05,d)));float gs=smoothstep(.61,.70,n2.g+n1.r*.3+(fine-.5)*.18)*.85*step(.30,d);off=mix(off,grass,gs);
 float cb=step(-.02,d)*step(d,.17);off=mix(off,vec3(.40,.39,.36)*(.62+.5*fine)*(1.-.5*smoothstep(.03,.0,abs(fract(dot(vP.xz,vec2(-gd.y,gd.x)))-.5))),cb);
 float gut=smoothstep(-.75,-.1,d)*road;a=mix(a,vec3(.20,.19,.175)*(.55+.7*fine),smoothstep(-.42,-.39,d)*road*.75*(1.-patchy));
 a=mix(off,a,road);
 float dirt=smoothstep(-1.3,-.1,d)*road*smoothstep(.45,.75,n2.r+n3.g*.25);a=mix(a,vec3(.13,.045,.022)*(.6+.8*fine),dirt*.55);
 float wet=mix(.35+.25*smoothstep(2.6,2.4,d),.8,road);pd=mix(pd*.55*smoothstep(.3,.8,n2.r),max(pd,gut*smoothstep(.30,.55,n1.b)),road);
 a*=mix(1.,.5,wet)*mix(1.,.60,pd);
 // buraco: borda quebrada, base de terra e poça no fundo
 vec2 hb=vec2(0.);float hao=1.;if(vC.a>.97){float R=vC.b;vec2 q=vT;vec3 tv=v;float dep=vC.g*.25;
  float an=atan(q.y,q.x);float ir=(texture(uNoise,vec2(cos(an),sin(an))*.10+vC.r*7.).r-.5)*.62+(texture(uNoise,vec2(cos(an),sin(an))*.37+vC.r*3.).g-.5)*.22;
  float r0=length(q)+ir;float inn=smoothstep(1.02,.96,r0);
  vec2 px=(vP.xz-uCam.xz);vec2 dirv=normalize(px+1e-5)/max(R,.1);float sl=length(px)/max(uCam.y-vP.y,.4);vec2 wq=vP.xz+normalize(px+1e-5)*min(sl,3.)*dep*inn;vec2 off2=(wq-vP.xz)/R;float r1=length(q+off2*vec2(1.))+ir;
  float wall=smoothstep(.80,1.0,r1)*inn;float bot=inn*(1.-wall);
  vec3 base=mix(vec3(.17,.062,.032),vec3(.12,.10,.085),smoothstep(.4,.6,n4.r))*(.45+.95*texture(uNoise,wq/.31).g);vec3 cut=vec3(.050,.048,.046)*(.5+1.3*texture(uNoise,wq/.21).g);
  a=mix(a,mix(base,cut,wall),inn);float rim=smoothstep(1.34,1.02,r0)*(1.-inn);a=mix(a,a*.55+vec3(.030,.026,.022)*fine,rim*.75);a+=vec3(.05,.035,.022)*rim*spk;
  float wat=bot*smoothstep(.80,.66,r1+(n4.g-.5)*.12);pd=mix(pd,wat*.96,inn);a=mix(a,vec3(.075,.040,.024),wat*.8);
  hao=mix(1.,.42,wall)*mix(1.,.80,bot);hb=normalize(q+1e-4)*(smoothstep(.12,0.,abs(r0-1.))*.9);float ca=cos(0.);}
 // marca do pneu: empurra a água no asfalto e afunda no barro
 vec2 tk=vec2(0.);if(uTrk.w>.5&&max(abs(vP.x-uTrk.x),abs(vP.z-uTrk.y))<uTrk.z*.48){vec4 T=texture(uTrkT,vP.xz/uTrk.z);if(T.b>.02){vec2 t0=T.rg*2.-1.,td=normalize(t0+1e-4),pp=vec2(-td.y,td.x);bool md=length(t0)>.75;float k=md?smoothstep(.03,.6,T.b):clamp(T.b*2.-1.,0.,1.);float ac=T.a*2.-1.,al2=dot(vP.xz,td);float ch=fract(al2*7.5+abs(ac)*1.15);float bl=smoothstep(.10,.22,ch)*smoothstep(.62,.50,ch)*step(.10,abs(ac));float tn=smoothstep(30.,7.,dist);
   if(md){float onr=road;vec3 mudc=vec3(.105,.034,.016)*(.55+.9*fine);a=mix(a,mudc*mix(1.,.55,bl*tn),k*mix(.92,.80,onr));pd*=1.-.8*k;wet=mix(wet,.85,k);tk=-pp*ac*k*mix(1.15,.10,onr)*(1.-ac*ac*.4)+td*(bl-.4)*k*.34*tn;}
   else{pd*=1.-.86*k;a*=1.-.22*k;a=mix(a,a*.72,bl*k*tn*.8);wet=mix(wet,.55,k*.75);tk=td*(bl-.4)*k*.10*tn-pp*sign(ac)*smoothstep(.72,1.,abs(ac))*k*.22;}}}
 vec2 cl=vP.xz-uCarA.xy;cl=vec2(cl.x*uCarA.w-cl.y*uCarA.z,cl.x*uCarA.z+cl.y*uCarA.w);vec2 cd=abs(cl)-vec2(.62,1.75);float cs=length(max(cd,0.))+min(max(cd.x,cd.y),0.);float ao=mix(.12,1.,smoothstep(-.35,.6,cs));
 float edge=mix(1.,.60,smoothstep(1.6,2.6,d)*(1.-smoothstep(2.6,4.5,d))*(1.-park));edge*=mix(.62,1.,smoothstep(.0,.28,-d+step(0.,d)*2.));
 float rr=0.;if(uRain>0.&&dist<30.){rr=(ring(vP.xz*3.3,uTime*1.5)+ring(vP.xz*4.7+3.3,uTime*1.9+.4))*smoothstep(30.,8.,dist);}
 vec2 bump=(n3.rb-.5)*mix(.055,.010,pd)+rr*.022*mix(.3,1.,pd);vec2 gr=(n4.rb-.5)*.16*nr*(1.-pd)*mix(1.,.6,road)+(n5.rb-.5)*.22*nr*nr*(1.-pd);
 // água correndo na sarjeta
 vec2 al=vec2(-gd.y,gd.x);float fl=gut*pd*smoothstep(34.,10.,dist);bump+=fl*(texture(uNoise,vec2(dot(vP.xz,al)*.55-uTime*.35,d*1.4)).rb-.5)*.16;
 bump-=gd*(smoothstep(.11,0.,abs(d-.02))*.95-smoothstep(.05,0.,abs(d-.19))*.25);bump+=(1.-road)*jn*(fract(su*1.7)-.5)*.10*step(d,2.5)*nr*(1.-gs);
 bump+=hb;ao*=hao;vec3 n=normalize(vec3(bump.x+gr.x+tk.x,1.,bump.y+gr.y+tk.y));bump+=tk*.35;float nv=max(dot(vec3(0,1,0),v),0.);float F=.025+.975*pow(1.-nv,4.6);
 float sh=shadow(vP,vec3(0.,1.,0.));vec3 c=a*lightS(vP,n,sh)*ao*edge;vec3 R=reflect(-v,n);R.y=abs(R.y);
 vec3 rf;if(uHasRefl>.5){vec2 uv=gl_FragCoord.xy/uRes+vec2(bump.x,bump.y*1.6)*mix(1.1,1.5,pd)*clamp(14./dist,.12,1.);float lod=mix(3.3,.3,pd);rf=textureLod(uRefl,clamp(uv,.002,.998),lod).rgb;rf=pow(rf,vec3(2.2));rf=rf/(1.25-rf)*1.05/uExpo*.8;}else{rf=sky(R)*mix(.55,1.,smoothstep(.02,.25,R.y));}
 float k=mix(wet*.42,.96,pd)*mix(.5,1.,max(road,pd));rf*=mix(.72,1.,sh);c=mix(c,rf*ao,F*k);c+=rf*ao*k*.028;
 float sp=pow(max(dot(R,uSun),0.),mix(18.,240.,pd));c+=uSunC*sp*mix(.35,2.2,pd)*wet*ao*(F+.12)*sh;
 c+=vec3(.6)*max(rr,0.)*.07*(uTop+uHor)*pd;
 o=tone(fog(c,vP));}`;
const VS_FULL=`out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,.99999,1);}`;
const FS_SKY=COMMON+`in vec2 uv;out vec4 o;uniform vec3 uX,uY,uZ;uniform vec2 uTan;void main(){vec2 q=uv*2.-1.;vec3 d=normalize(uX*q.x*uTan.x+uY*q.y*uTan.y-uZ);vec3 c=sky(vec3(d.x,max(d.y,.0),d.z));
 // linha do horizonte: mata e prédios ao longe
 float an=atan(d.x,d.z);float t1=.012+.030*textureLod(uNoise,vec2(an*.55,.17),1.).r+.006*textureLod(uNoise,vec2(an*4.,.4),0.).g;float t2=.004+.018*textureLod(uNoise,vec2(an*1.3+.4,.63),1.).b+.008*textureLod(uNoise,vec2(an*9.,.8),0.).g;vec3 hz=skyB(vec3(d.x,.02,d.z));c=mix(c,hz*vec3(.80,.84,.88),smoothstep(t1+.003,t1,d.y)*.55);c=mix(c,hz*vec3(.62,.68,.68),smoothstep(t2+.002,t2,d.y)*.55);o=tone(c);}`;
const VS_DEPTH=`in vec3 aP;in vec2 aT;uniform mat4 uVP,uM;out vec2 vT;out vec3 vL;void main(){vT=aT;vL=aP;gl_Position=uVP*uM*vec4(aP,1);}`;
const FS_DEPTH=`in vec2 vT;in vec3 vL;uniform sampler2D uLeaf;uniform float uKind;void main(){if(uKind>.5&&uKind<1.5&&texture(uLeaf,vT).a<.45)discard;if(uKind>1.5&&vL.y>.96&&vL.y<1.35)discard;}`;
