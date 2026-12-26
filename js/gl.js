// Núcleo gráfico: matemática, malhas, texturas e shaders (WebGL2, sem bibliotecas).
'use strict';
const PI=Math.PI,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hyp=Math.hypot,angDiff=(a,b)=>{let d=(a-b)%(2*PI);return d>PI?d-2*PI:d<-PI?d+2*PI:d};
function rng(s){s=s|0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=hyp(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const M4={mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 persp(fy,as,n,f){const t=1/Math.tan(fy/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])},
 // base: colunas X,Y,Z e posição
 basis:(x,y,z,p)=>new Float32Array([x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0],p[1],p[2],1]),
 look(e,t,up){const z=V.norm(V.sub(e,t)),x=V.norm(V.cross(up,z)),y=V.cross(z,x);return{view:new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]),x,y,z}},
 reflect(n,p){const d=-V.dot(n,p),[a,b,c]=n;return new Float32Array([1-2*a*a,-2*a*b,-2*a*c,0,-2*a*b,1-2*b*b,-2*b*c,0,-2*a*c,-2*b*c,1-2*c*c,0,-2*a*d,-2*b*d,-2*c*d,1])},
 pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
 dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]]};
let gl;
// ---- construtor de malhas: pos(3f) normal(4b) cor+material(4ub) uv(2f) = 28 bytes
class Mesh{
 constructor(){this.p=[];this.n=[];this.c=[];this.t=[];this.i=[]}
 get nv(){return this.p.length/3}
 v(p,n,c,m,u=0,w=0){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c[0],c[1],c[2],m);this.t.push(u,w);return this.nv-1}
 tri(a,b,c){const P=this.p,N=this.n,A=a*3,B=b*3,C=c*3,ux=P[B]-P[A],uy=P[B+1]-P[A+1],uz=P[B+2]-P[A+2],vx=P[C]-P[A],vy=P[C+1]-P[A+1],vz=P[C+2]-P[A+2];
  const d=(uy*vz-uz*vy)*(N[A]+N[B]+N[C])+(uz*vx-ux*vz)*(N[A+1]+N[B+1]+N[C+1])+(ux*vy-uy*vx)*(N[A+2]+N[B+2]+N[C+2]);d>=0?this.i.push(a,b,c):this.i.push(a,c,b)}
 quad(a,b,c,d,n,col,m=0,uv=[0,0,1,0,1,1,0,1]){if(!n){n=V.norm(V.cross(V.sub(b,a),V.sub(d,a)))}const k=this.v(a,n,col,m,uv[0],uv[1]);this.v(b,n,col,m,uv[2],uv[3]);this.v(c,n,col,m,uv[4],uv[5]);this.v(d,n,col,m,uv[6],uv[7]);this.tri(k,k+1,k+2);this.tri(k,k+2,k+3)}
 // caixa orientada: centro, eixos com meia-extensão
 box(c,X,Y,Z,col,m=0,skipBottom=true){const s=(a,b,d)=>[c[0]+X[0]*a+Y[0]*b+Z[0]*d,c[1]+X[1]*a+Y[1]*b+Z[1]*d,c[2]+X[2]*a+Y[2]*b+Z[2]*d],nx=V.norm(X),ny=V.norm(Y),nz=V.norm(Z),lx=2*hyp(...X),ly=2*hyp(...Y),lz=2*hyp(...Z);
  for(const q of[-1,1]){this.quad(s(q,-1,-1),s(q,-1,1),s(q,1,1),s(q,1,-1),V.mul(nx,q),col,m,[0,0,lz,0,lz,ly,0,ly]);this.quad(s(-1,-1,q),s(1,-1,q),s(1,1,q),s(-1,1,q),V.mul(nz,q),col,m,[0,0,lx,0,lx,ly,0,ly]);if(q>0||!skipBottom)this.quad(s(-1,q,-1),s(1,q,-1),s(1,q,1),s(-1,q,1),V.mul(ny,q),col,m,[0,0,lx,0,lx,lz,0,lz])}}
 // tubo entre dois pontos
 tube(a,b,r0,r1,seg,col,m=0,cap=false){const d=V.norm(V.sub(b,a)),u=V.norm(V.cross(Math.abs(d[1])<.9?[0,1,0]:[1,0,0],d)),w=V.cross(d,u),k=this.nv;
  for(let i=0;i<=seg;i++){const t=i/seg*2*PI,n=V.add(V.mul(u,Math.cos(t)),V.mul(w,Math.sin(t)));this.v(V.add(a,V.mul(n,r0)),n,col,m,i/seg,0);this.v(V.add(b,V.mul(n,r1)),n,col,m,i/seg,1)}
  for(let i=0;i<seg;i++){const q=k+i*2;this.tri(q,q+2,q+3);this.tri(q,q+3,q+1)}
  if(cap){const e=this.v(b,d,col,m);for(let i=0;i<=seg;i++){const t=i/seg*2*PI;this.v(V.add(b,V.add(V.mul(u,Math.cos(t)*r1),V.mul(w,Math.sin(t)*r1))),d,col,m)}for(let i=0;i<seg;i++)this.tri(e,e+1+i,e+2+i)}}
 // superfície por grade de pontos com normais suavizadas
 grid(rows,col,m,flip=1){const R=rows.length,C=rows[0].length,k=this.nv,at=(r,c)=>rows[clamp(r,0,R-1)][clamp(c,0,C-1)];
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){let n=V.cross(V.sub(at(r+1,c),at(r-1,c)),V.sub(at(r,c+1),at(r,c-1)));if(hyp(...n)<1e-7)n=[0,1,0];n=V.mul(V.norm(n),flip);this.v(rows[r][c],n,col,m,c/(C-1),r/(R-1))}
  for(let r=0;r<R-1;r++)for(let c=0;c<C-1;c++){const q=k+r*C+c;this.tri(q,q+1,q+C+1);this.tri(q,q+C+1,q+C)}}
 upload(lines){const n=this.nv,b=new ArrayBuffer(n*28),f=new Float32Array(b),i8=new Int8Array(b),u8=new Uint8Array(b);
  for(let i=0;i<n;i++){const o=i*7,q=i*28;f[o]=this.p[i*3];f[o+1]=this.p[i*3+1];f[o+2]=this.p[i*3+2];for(let k=0;k<3;k++){i8[q+12+k]=clamp(this.n[i*3+k],-1,1)*127;u8[q+16+k]=clamp(this.c[i*4+k],0,1)*255}u8[q+19]=this.c[i*4+3];f[o+5]=this.t[i*2];f[o+6]=this.t[i*2+1]}
  const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,28,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,28,16);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,28,20);
  const count=lines?n:this.i.length;if(!lines){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,n>65535?new Uint32Array(this.i):new Uint16Array(this.i),gl.STATIC_DRAW)}gl.bindVertexArray(null);
  const type=n>65535?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,sz=n>65535?4:2;
  return{count,draw(a=0,c=count){if(!c)return;gl.bindVertexArray(vao);lines?gl.drawArrays(gl.LINES,0,c):gl.drawElements(gl.TRIANGLES,c,type,a*sz)},free(){gl.deleteVertexArray(vao);gl.deleteBuffer(vb);gl.deleteBuffer(ib)}}}
}
function program(vs,fs,defs=''){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2D;\n'+defs+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h)+defs);gl.attachShader(p,h)}
 ['aP','aN','aC','aT'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace('[0]','');u[nm]={l:gl.getUniformLocation(p,a.name),t:a.type,s:a.size}}
 return{p,u,use(){gl.useProgram(p)},set(o){for(const k in o){const q=u[k];if(!q)continue;const v=o[k];switch(q.t){case gl.FLOAT:q.s>1?gl.uniform1fv(q.l,v):gl.uniform1f(q.l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q.l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q.l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q.l,v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(q.l,false,v);break;default:gl.uniform1i(q.l,v)}}}}}
function texture(src,w,h,o={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const f=o.fmt||gl.RGBA,inf=o.int||gl.RGBA8;gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 if(src&&src.getContext)gl.texImage2D(gl.TEXTURE_2D,0,inf,f,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,inf,w,h,0,f,gl.UNSIGNED_BYTE,src);
 const wr=o.clamp?gl.CLAMP_TO_EDGE:gl.REPEAT;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
 if(o.mip){gl.generateMipmap(gl.TEXTURE_2D);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e&&o.aniso)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4)}return t}
// ---- ruído repetível 256² (R: manchas, G: grão fino, B: manchas 2, A: branco)
const NS=256,NOISE=new Uint8Array(NS*NS*4);
{const layer=(ps,seed)=>{const o=new Float32Array(NS*NS);let amp=1;for(const p of ps){const r=rng(seed+p),g=Float32Array.from({length:p*p},r),s=p/NS;for(let y=0;y<NS;y++){const fy=y*s,y0=fy|0,ty=(fy-y0)*(fy-y0)*(3-2*(fy-y0)),a=y0*p,b=((y0+1)%p)*p;for(let x=0;x<NS;x++){const fx=x*s,x0=fx|0,tx=(fx-x0)*(fx-x0)*(3-2*(fx-x0)),x1=(x0+1)%p;o[y*NS+x]+=amp*mix(mix(g[a+x0],g[a+x1],tx),mix(g[b+x0],g[b+x1],tx),ty)}}amp*=.5}
  let lo=1e9,hi=-1e9;for(const v of o){lo=Math.min(lo,v);hi=Math.max(hi,v)}return o.map(v=>(v-lo)/(hi-lo)*255)};
 [layer([4,8,16,32,64],7),layer([32,64,128],19),layer([4,8,16,32,64],91)].forEach((l,k)=>{for(let i=0;i<NS*NS;i++)NOISE[i*4+k]=l[i]});const r=rng(5);for(let i=0;i<NS*NS;i++)NOISE[i*4+3]=r()*256}
function noiseR(u,v,ch=0){u=u*NS-.5;v=v*NS-.5;const x=Math.floor(u),y=Math.floor(v),fx=u-x,fy=v-y,g=(a,b)=>NOISE[((b&255)*NS+(a&255))*4+ch]/255;return mix(mix(g(x,y),g(x+1,y),fx),mix(g(x,y+1),g(x+1,y+1),fx),fy)}
const puddle=(x,z)=>sstep(.56,.64,noiseR(x/57,z/57)*.62+noiseR(x/19,z/19)*.38);

// ================= SHADERS =================
const COMMON=`
uniform sampler2D uNoise;uniform vec3 uCam,uTop,uHor,uSun,uSunC;uniform float uTime,uFog,uNight,uExpo,uHead;uniform vec4 uLamp[6];uniform vec4 uHL,uHD;uniform vec4 uClip;uniform float uRain;
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uTop,1.-exp(-h*3.6));if(d.y>.01){vec2 q=d.xz/(d.y+.22);float n=textureLod(uNoise,q*.09+uTime*.0012,0.).r*.65+textureLod(uNoise,q*.31+uTime*.002,1.).b*.35;c*=mix(1.,.62+.8*n,smoothstep(0.,.22,d.y));}
 float s=max(dot(d,uSun),0.);return c+uSunC*(pow(s,7.)*.22+pow(s,70.)*.55);}
vec3 lamps(vec3 p,vec3 n){vec3 r=vec3(0);if(uNight>.01)for(int i=0;i<6;i++){vec3 d=uLamp[i].xyz-p;float l2=dot(d,d);r+=vec3(1.,.72,.38)*uLamp[i].w*max(dot(n,d)/sqrt(l2),.12)*46./(30.+l2);}
 vec3 d=p-uHL.xyz;float l=length(d);d/=l;float c=dot(d,uHD.xyz);r+=vec3(1.,.93,.8)*uHead*smoothstep(.86,.985,c)*max(dot(n,-d)+.25,.0)*170./(26.+l*l*.30);return r;}
vec3 light(vec3 p,vec3 n){return mix(uHor*.42,uTop*.95+uHor*.25,n.y*.5+.5)+uSunC*max(dot(n,uSun),0.)*.8+lamps(p,n);}
vec3 fog(vec3 c,vec3 p){vec3 v=p-uCam;float l=length(v);v/=l;float f=1.-exp(-pow(l*uFog,1.35));vec3 g=sky(normalize(vec3(v.x,max(v.y,.015),v.z)));if(uHead>0.){g+=vec3(1.,.93,.8)*uHead*.03*smoothstep(.8,1.,dot(v,uHD.xyz));}return mix(c,g,f);}
vec4 tone(vec3 c){c*=uExpo;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}
vec3 envr(vec3 r){vec3 c=sky(vec3(r.x,abs(r.y),r.z));float t=textureLod(uNoise,vec2(atan(r.x,r.z)*.6,.3),2.).r*.16;return mix(c*.23,c,smoothstep(t,t+.06,r.y));}
`;
const VS_STATIC=`in vec3 aP,aN;in vec4 aC;in vec2 aT;uniform mat4 uVP;out vec3 vP,vN;out vec4 vC;out vec2 vT;uniform float uTime;
void main(){vec3 p=aP;
#ifdef LEAF
 float s=sin(uTime*1.7+p.x*.4+p.z*.3)*.05+sin(uTime*4.1+p.z*1.3)*.02;p.xz+=s*vec2(1.,.6);
#endif
 vP=p;vN=aN;vC=aC;vT=aT;gl_Position=uVP*vec4(p,1);}`;
const FS_STATIC=COMMON+`in vec3 vP,vN;in vec4 vC;in vec2 vT;out vec4 o;uniform sampler2D uAtlas,uLeaf;
void main(){if(dot(uClip.xyz,vP)+uClip.w<0.)discard;vec3 n=normalize(vN),v=normalize(uCam-vP);int m=int(vC.a*255.+.5);vec3 a=vC.rgb*vC.rgb;float gloss=.05,em=0.;
#ifdef LEAF
 vec4 t=texture(uLeaf,vT);if(t.a<.42)discard;a*=t.rgb*t.rgb*2.6;a=mix(a,vec3(dot(a,vec3(.33))),.22);vec3 L=min(light(vP,n),vec3(1.6));L+=uSunC*pow(max(dot(-v,uSun),0.),4.)*.8;o=tone(fog(a*L,vP));return;
#else
 float w=textureLod(uNoise,vec2(vP.x+vP.z,vP.y)*.11,0.).r;
 if(m==1){a*=.78+.35*w;a*=mix(.62,1.,smoothstep(.0,.9,vT.y+w*.4));a*=.9;}
 else if(m==2){float r=fract(vT.x*4.5),c=fract(vT.y*2.8);a*=.55+.6*sin(r*3.14159);a*=mix(.65,1.,smoothstep(0.,.18,c));a*=.7+.6*texture(uNoise,vT*.09).b;gloss=.16;}
 else if(m==3||m==7){if(m==7){vec2 q=vT*vec2(.36,.33);vec2 f=fract(q);float g=step(.2,f.x)*step(f.x,.8)*step(.28,f.y)*step(f.y,.78);float r=textureLod(uNoise,(floor(q)+.5)/256.+floor(vP.xz*.05)/97.,0.).a;if(g<.5){a*=.8+.3*w;}else{a=vec3(.03,.035,.04);gloss=.7;em=step(.72,r)*uNight;}}
  else{gloss=.75;vec2 h=floor(vP.xz*.7+n.xz*.3)/97.;em=step(.6,textureLod(uNoise,h,0.).a)*uNight;}
  if(em>0.){o=tone(fog(vec3(1.,.66,.3)*(.75+.4*w),vP));return;}}
 else if(m==4){o=tone(fog(vC.rgb*mix(.55,2.6,uNight),vP));return;}
 else if(m==5){gloss=.35;}
 else if(m==8){a*=.6+.4*step(.18,fract(vT.y*9.));gloss=.28;}
 else if(m==9){vec4 t=texture(uAtlas,vT);a=t.rgb*t.rgb;gloss=.2;vec3 c=a*(light(vP,n)+uNight*1.1);o=tone(fog(c+envr(reflect(-v,n))*.03,vP));return;}
 vec3 c=a*light(vP,n);float F=pow(1.-max(dot(n,v),0.),4.);c+=envr(reflect(-v,n))*gloss*(.12+.88*F);o=tone(fog(c,vP));
#endif
}`;
const VS_GROUND=`in vec3 aP;in vec4 aC;uniform mat4 uVP;out vec3 vP;out vec4 vC;void main(){vP=aP;vC=aC;gl_Position=uVP*vec4(aP,1);}`;
const FS_GROUND=COMMON+`in vec3 vP;in vec4 vC;out vec4 o;uniform sampler2D uMap,uRefl;uniform vec4 uMapR,uCarA;uniform vec2 uRes;uniform float uHasRefl;
float ring(vec2 p,float t){vec2 c=floor(p);float r=0.;vec4 h=textureLod(uNoise,(c+.5)/256.,0.);float ph=fract(t+h.a);vec2 q=fract(p)-.5-(vec2(h.g,h.r)-.5)*.4;float d=length(q);return sin((d-ph*.45)*60.)*smoothstep(.07,0.,abs(d-ph*.45))*(1.-ph);}
void main(){vec3 v=uCam-vP;float dist=length(v);v/=dist;vec2 m=(vP.xz-uMapR.xy)*uMapR.zw;vec4 mp=texture(uMap,m);float d=mp.r*24.-12.,park=mp.g;
 vec4 n1=texture(uNoise,vP.xz/57.),n2=texture(uNoise,vP.xz/19.),n3=texture(uNoise,vP.xz/3.1);
 float pd=smoothstep(.56,.64,n1.r*.62+n2.r*.38);float road=smoothstep(.04,-.04,d);
 float fine=n3.g;vec3 a=vec3(.085,.088,.094)*(.62+.8*fine);a*=.72+.6*n1.b;float patchy=smoothstep(.70,.715,texture(uNoise,floor(vP.xz*vec2(.45,.3))/61.).b);a=mix(a,vec3(.045)*(.6+fine),patchy*.55);
 float crack=smoothstep(.022,.0,abs(n2.b-.5))*smoothstep(.45,.7,n1.r);a*=1.-.55*crack;
 vec3 mk=vC.rgb*vC.rgb*(.55+.6*fine);a=mix(a,mk,vC.a*smoothstep(.16,.4,n2.g*.7+fine*.45)*step(.01,vC.a));
 // calçada, meio-fio, terra roxa e grama
 vec2 g=abs(fract(vP.xz*1.7)-.5);vec3 sw=vec3(.25,.24,.225)*(.7+.5*n2.r)*(1.-.35*smoothstep(.45,.49,max(g.x,g.y)));
 vec3 soil=mix(vec3(.21,.062,.028),vec3(.13,.042,.022),n2.r)*(.6+.8*fine),grass=mix(vec3(.05,.085,.018),vec3(.095,.12,.03),n2.b)*(.45+1.1*fine);
 vec3 lot=mix(soil,grass,max(smoothstep(.42,.6,n1.b+(fine-.5)*.3),park));
 vec3 off=mix(sw,lot,max(smoothstep(2.5,2.62,d),park*smoothstep(.9,1.05,d)));off=mix(off,grass,smoothstep(.62,.7,n2.g+n1.r*.3)*.7*step(.35,d));
 off=mix(off,vec3(.42,.41,.38)*(.7+.4*fine),smoothstep(.11,.09,abs(d-.09)));
 a=mix(off,a,road);float gut=smoothstep(-.75,-.1,d)*road;
 float wet=mix(.35+.25*smoothstep(2.6,2.4,d),.8,road);pd=mix(pd*.55*smoothstep(.3,.8,n2.r),max(pd,gut*smoothstep(.35,.6,n1.b)),road);
 a*=mix(1.,.5,wet)*mix(1.,.62,pd);
 // sombra de contato do carro
 vec2 cl=vP.xz-uCarA.xy;cl=vec2(cl.x*uCarA.w-cl.y*uCarA.z,cl.x*uCarA.z+cl.y*uCarA.w);vec2 cd=abs(cl)-vec2(.62,1.75);float cs=length(max(cd,0.))+min(max(cd.x,cd.y),0.);float ao=mix(.12,1.,smoothstep(-.35,.6,cs));
 float edge=mix(1.,.62,smoothstep(1.6,2.6,d)*(1.-smoothstep(2.6,4.5,d))*(1.-park));
 float rr=0.;if(uRain>0.&&dist<26.){rr=(ring(vP.xz*3.3,uTime*1.5)+ring(vP.xz*4.7+3.3,uTime*1.9+.4))*smoothstep(26.,8.,dist);}
 vec2 bump=(n3.rb-.5)*mix(.10,.012,pd)+rr*.02*mix(.3,1.,pd);vec3 n=normalize(vec3(bump.x,1.,bump.y));
 float nv=max(dot(vec3(0,1,0),v),0.);float F=.025+.975*pow(1.-nv,4.6);
 vec3 c=a*light(vP,n)*ao*edge;vec3 R=reflect(-v,n);R.y=abs(R.y);
 vec3 rf;if(uHasRefl>.5){vec2 uv=gl_FragCoord.xy/uRes+vec2(bump.x,bump.y*1.6)*mix(1.1,1.5,pd)*clamp(14./dist,.12,1.);float lod=mix(3.3,.3,pd);rf=textureLod(uRefl,clamp(uv,.002,.998),lod).rgb;rf=pow(rf,vec3(2.2));rf=rf/(1.25-rf)*1.05/uExpo*.8;}else{rf=sky(R)*mix(.55,1.,smoothstep(.02,.25,R.y));}
 float k=mix(wet*.42,.96,pd)*mix(.5,1.,max(road,pd));c=mix(c,rf*ao,F*k);c+=rf*ao*k*.028;
 float sp=pow(max(dot(R,uSun),0.),mix(18.,240.,pd));c+=uSunC*sp*mix(.35,2.2,pd)*wet*ao*(F+.12);
 c+=vec3(.6)*max(rr,0.)*.07*(uTop+uHor)*pd;
 o=tone(fog(c,vP));}`;
const VS_CAR=`in vec3 aP,aN;in vec4 aC;in vec2 aT;uniform mat4 uVP,uM;out vec3 vP,vN,vL,vNL;out vec4 vC;out vec2 vT;void main(){vL=aP;vNL=aN;vec4 w=uM*vec4(aP,1);vP=w.xyz;vN=mat3(uM)*aN;vC=aC;vT=aT;gl_Position=uVP*w;}`;
const FS_CAR=COMMON+`in vec3 vP,vN,vL,vNL;in vec4 vC;in vec2 vT;out vec4 o;uniform sampler2D uAtlas;uniform vec3 uPaint;uniform float uBrake,uLights,uGhost,uIn,uSpin,uRPM,uKMH,uRev;
float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
#define S(e,x) smoothstep(e,-e,x)
void main(){if(dot(uClip.xyz,vP)+uClip.w<0.)discard;if(uGhost>0.&&fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))>.3)discard;
 vec3 n=normalize(vN),v=normalize(uCam-vP),l=vL;int m=int(vC.a*255.+.5);float ax=abs(l.x);vec3 a=vC.rgb*vC.rgb;float gl=.0,spec=.04,flake=0.;vec3 em=vec3(0);float aw=fwidth(l.y)+fwidth(l.z)*.5+.0015;
 if(m==10||m==11){vec3 P=uPaint;a=P;spec=.10;gl=1.;flake=1.;bool side=abs(vNL.x)>.62;
  if(m==10){
   float wf=length(vec2(l.y-.292,l.z-1.27)),wr=length(vec2(l.y-.292,l.z+1.20));float wa=min(wf,wr);if(ax>.52&&wa<.352)discard;if(uIn>.5&&l.y>.80&&l.z<.86&&l.z>-1.4)discard;
   if(ax>.5&&wa<.372){a*=.35;}
   if(side){float ln=1.;for(int i=0;i<3;i++){float z=i==0?.70:i==1?-.17:-.93+max(0.,(.62-l.y))*.75;if(l.y>.25)ln=min(ln,smoothstep(.0,.0045+aw,abs(l.z-z)));}
     if(l.z<.70&&l.z>-.95)ln=min(ln,smoothstep(0.,.004+aw,abs(l.y-.25)));a*=mix(.12,1.,ln);
     float st=S(aw,bx(vec2(l.z+.12,l.y-.505),vec2(.79,.026))-.004);a=mix(a,vec3(.035),st);if(st>.5){spec=.04;flake=0.;}
     for(int i=0;i<2;i++){float h=bx(vec2(l.z-(i==0?-.06:-.80),l.y-.795),vec2(.075,.015))-.01;a=mix(a,a*.25,S(.012,h-.012));a=mix(a,P*1.05,S(aw,h));}
     float ind=bx(vec2(l.z-.80,l.y-.70),vec2(.03,.012))-.006;a=mix(a,vec3(.75,.28,.03),S(aw,ind));}
   if(l.y<.235){a=vec3(.02);flake=0.;spec=.03;}
   // frente
   if(l.z>1.50){float bl=S(aw,abs(l.y-.575-.02*smoothstep(.2,.7,ax))-.0035)*step(1.62,l.z);a*=1.-.85*bl;
     float t=(ax-.30)/.50;float top=mix(.655,.775,clamp(t,0.,1.)),bot=mix(.612,.600,clamp(t,0.,1.));float hd=max(max(l.y-top,bot-l.y),max(.30-ax,-9.));if(l.z<1.52+.0)hd=9.;hd=max(hd,1.60-l.z+max(0.,l.y-.62)*.3);
     if(hd<0.){vec2 q=vec2(ax-.47,l.y-.655),q2=vec2(ax-.62,l.y-.675);float r=min(length(q)-.040,length(q2)-.046);a=mix(vec3(.30),vec3(.75),S(.004,r));a*=.65+.5*fract(ax*42.);spec=.16;flake=0.;em=vec3(1.,.95,.82)*uLights*(S(.012,r)*5.+.7);if(ax>.715)a=vec3(.75,.32,.05);}
     else if(hd<.007)a*=.12;
     float gr=max(ax-.265,abs(l.y-.628)-.030);if(gr<0.){a=vec3(.012)*(1.+step(.5,fract(l.y*62.)));flake=0.;if(ax<.035){a=P*.9;flake=1.;}if(gr>-.006)a=vec3(.5);}
     float lo=bx(vec2(ax,l.y-.335),vec2(.40,.050))-.025;if(lo<0.){a=vec3(.012)*(1.+2.*step(.6,fract(l.y*38.)));flake=0.;}
     float fg=length(vec2(ax-.575,l.y-.345));if(fg<.062){a=vec3(.03);flake=0.;}if(fg<.045){a=vec3(.6);em+=vec3(1.,.9,.7)*uLights*1.2;spec=.2;}
     float bs=S(aw,abs(l.y-.475)-.022)*step(1.72,l.z);a=mix(a,vec3(.035),bs);
     float hl=S(aw,abs(ax-mix(.66,.47,smoothstep(.9,1.7,l.z)))-.0035)*step(.72,l.y)*step(l.z,1.70);a*=1.-.75*hl;}
   // traseira
   if(l.z<-1.72){float tl=max(max(l.y-.945,.695-l.y),.50+.10*smoothstep(.72,.93,l.y)-ax);tl=max(tl,l.z+1.86-.0);if(tl<0.){a=vec3(.42,.015,.012);flake=0.;spec=.14;float rv=step(l.y,.775)*step(.735,l.y);if(rv>.5){a=vec3(.62);em+=vec3(1.)*uRev*1.5;}else em+=vec3(1.,.04,.02)*(uLights*.45+uBrake*3.2)*(.55+.45*fract(l.y*46.));if(tl>-.005)a*=.2;}
     float bl=S(aw,abs(l.y-.60)-.0035);a*=1.-.85*bl;float bt=S(aw,abs(ax-.50)-.003)*step(.6,l.y);a*=1.-.8*bt;
     float bs=S(aw,abs(l.y-.475)-.024);a=mix(a,vec3(.035),bs);
     vec2 pq=vec2(l.x,l.y-.715);if(l.z<-1.95&&bx(pq,vec2(.26,.075))<0.)a*=.4;if(l.z<-1.95&&bx(pq,vec2(.2,.062))<0.){vec2 uv=vec2(-pq.x/.4+.5,.5-pq.y/.124);a=texture(uAtlas,vec2(mix(.5,.75,uv.x),mix(.1875,.25,uv.y))).rgb;a*=a;flake=0.;spec=.05;em+=a*uLights*.5;}}
   float ap=S(aw,bx(vec2(l.x,l.z-2.),vec2(0.)));
  }else{float t=(l.y-.94)/.45;float zf=mix(1.00,.20,t),zr=mix(-1.42,-.80,t),hw=mix(.735,.565,t);bool g=false,blk=false;
   if(side){float e=max(max(.045-t,t-.86+.12*smoothstep(-.4,-1.,l.z)*0.),max(l.z-(zf-.13),(zr+.17)-l.z));g=e<0.;blk=e<.018;if(abs(l.z+.17)<.045&&t<.9&&t>.02){g=false;blk=true;}if(abs(l.z+.86-t*.10)<.012&&g){g=false;blk=true;}
     if(!g&&!blk){float dl=S(aw,abs(t-.955)-.008);a*=1.-.8*dl;}}
   else if(l.z>.24||l.z<-.80){float e=max(ax-(hw-.075),max(.015-t,t-.93));g=e<0.;blk=e<.022;if(l.z<0.&&g&&fract(l.y*24.)<.07)a=vec3(.1,.05,.02);}
   if(g||blk){flake=0.;a=blk?vec3(.012):vec3(.014,.018,.018);spec=g?.09:.04;gl=1.;}}
 }else if(m==13){float r=length(vT),an=atan(vT.y,vT.x)+uSpin;float sp=abs(fract(an/6.2831853*7.)-.5)*2.;a=vec3(.02);if(r>.92)a=vec3(.52);else if(r<.2)a=vec3(.42)*(r<.17?1.:.3);else if(sp<mix(.62,.40,r)){a=vec3(.46)*(.7+.5*(1.-sp));}spec=.12;gl=.8;}
 else if(m==12){a*=.8;spec=.05;gl=.35;}
 else if(m==14){a*=uPaint*1.6;spec=.10;gl=1.;}
 else if(m==16){vec2 q=vT*2.-1.;q.x*=2.1;a=vec3(.012);for(int i=0;i<2;i++){vec2 c=vec2(i==0?-1.03:1.03,-.05);vec2 p=q-c;float r=length(p),an=atan(-p.x,-p.y);an=an<0.?an+6.28318:an;float t=(an-.75)/4.78;if(r<.84&&r>.70&&t>0.&&t<1.){float k=fract(t*(i==0?7.:11.)+.03);em+=vec3(.85,.9,.95)*step(k,.09)*.9;if(i==0&&t>.86)em+=vec3(.9,.05,.02)*.6;}
    float val=i==0?uRPM:uKMH/220.;float ta=.75+val*4.78;vec2 dr=vec2(-sin(ta),-cos(ta));float al=dot(p,dr),ac=abs(dot(p,vec2(-dr.y,dr.x)));if(al>-.12&&al<.68&&ac<.035)em+=vec3(1.,.28,.06)*1.3;if(r<.12)a=vec3(.02);if(abs(r-.88)<.02)em+=vec3(.2);}em*=.45+.55*uNight;}
 else if(m==17){o=vec4(tone(sky(reflect(-v,n))*.5).rgb,0.);return;}
 vec3 L=light(vP,n);if(uIn>.5&&m!=10){L=L*.62*(.45+.55*smoothstep(-.6,1.,l.z))+uHor*.05+vec3(.012);}
 vec3 c=a*L;float nv=max(dot(n,v),0.),F=spec+(1.-spec)*pow(1.-nv,5.);if(uIn>.5&&m!=10)F*=.25;
 if(flake>.5){float fl=textureLod(uNoise,l.zy*9.+l.x*3.,0.).a;c*=.72+.55*nv+.10*fl;F=max(F,.13);}
 vec3 r=reflect(-v,n);c=mix(c,envr(r)*(flake>.5?mix(vec3(1),uPaint*1.4,.45):vec3(1)),F*gl);c+=uSunC*pow(max(dot(r,uSun),0.),90.)*gl*.8;c+=em;
 if(uGhost>0.)c=mix(c,vec3(.2,.65,1.),.6);c=fog(c,vP);o=vec4(tone(c).rgb,(uIn>.5&&m!=10)?0.:1.);}`;
const VS_FULL=`out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,.99999,1);}`;
const FS_SKY=COMMON+`in vec2 uv;out vec4 o;uniform vec3 uX,uY,uZ;uniform vec2 uTan;void main(){vec2 q=uv*2.-1.;vec3 d=normalize(uX*q.x*uTan.x+uY*q.y*uTan.y-uZ);vec3 c=sky(vec3(d.x,max(d.y,.0),d.z));o=tone(c);}`;
const VS_RAIN=`uniform mat4 uVP;uniform vec3 uCam,uVel;uniform float uTime;out float vA;float h(float n){return fract(sin(n)*43758.5453);}
void main(){float id=float(gl_VertexID/2),e=float(gl_VertexID&1);vec3 B=vec3(22.,14.,22.);vec3 p=vec3(h(id*1.31),h(id*2.17+4.),h(id*3.7+9.))*B;vec3 vel=vec3(1.2,-13.5,.6);p+=vel*uTime;p=mod(p-uCam+B*.5,B)-B*.5;vec3 s=(vel-uVel)*.018;p+=uCam+s*e;vA=(.26+.2*h(id))*(1.-e*.8);gl_Position=uVP*vec4(p,1);}`;
const FS_RAIN=`in float vA;out vec4 o;uniform vec3 uCol;void main(){o=vec4(uCol,vA);}`;
const VS_PART=`in vec4 aQ;in vec4 aK;uniform mat4 uVP;uniform float uPx;out vec4 vK;void main(){vK=aK;gl_Position=uVP*vec4(aQ.xyz,1);gl_PointSize=clamp(aQ.w*uPx/gl_Position.w,1.,420.);}`;
const FS_PART=`in vec4 vK;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float a=max(1.-dot(q,q),0.);o=vec4(vK.rgb,vK.a*a*a);}`;
const FS_POST=`in vec2 uv;out vec4 o;uniform sampler2D uT,uNoise;uniform float uTime,uSpeed,uDrops,uAsp,uNight,uWA,uWT;uniform vec2 uCtr;
vec3 drops(vec2 p,float t,float sc){vec2 q=p*sc;vec2 id=floor(q);vec4 h=textureLod(uNoise,(id+.5)/256.,0.);vec2 f=fract(q)-.5-(vec2(h.a,textureLod(uNoise,(id.yx+37.5)/256.,0.).a)-.5)*.6;f.y*=.8;float r=mix(.07,.27,h.g*h.g);float life=smoothstep(h.a*.8,h.a*.8+.08,t);float d=length(f);float k=smoothstep(r,r*.55,d)*life;return vec3(f/r*k,k);}
void main(){vec2 p=uv;float mk=0.;vec4 s0=texture(uT,uv);vec2 off=vec2(0);
 if(uDrops>0.&&s0.a>.5){vec2 a=vec2((uv.x-.5)*uAsp,uv.y);
  float w=1.;for(int i=0;i<2;i++){vec2 pv=vec2(i==0?-.42*uAsp*.8:.10*uAsp,.12);vec2 q=a-pv;float an=atan(q.y,q.x);float rl=length(q);if(rl<.80&&rl>.1&&an>.12&&an<2.75){float ph=an/3.0;float dt=uWA>ph?(uWT>0.?uWA-ph:2.-uWA-ph+0.):(uWT>0.?uWA+ph:ph-uWA);w=min(w,clamp(dt*.55,0.,1.));}}
  vec3 d=drops(a,w,13.)+drops(a+7.7,w*.9,24.)*.7;off=d.xy*-.035;mk=min(d.z,1.);p=clamp(uv+off,0.,1.);}
 vec3 c=vec3(0);vec2 dv=(p-uCtr)*uSpeed*.05*s0.a*(1.-mk);float tw=0.;for(int i=0;i<5;i++){vec4 s=textureLod(uT,p-dv*float(i)*.25,mk*1.5);float w=i==0?1.:s.a;c+=s.rgb*w;tw+=w;}c/=tw;
 vec3 b=textureLod(uT,uv,3.5).rgb*.4+textureLod(uT,uv,5.).rgb*.35+textureLod(uT,uv,6.5).rgb*.25;b=max(b-mix(.72,.42,uNight),0.);c+=b*mix(.55,1.25,uNight);
 c+=mk*.05;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.12);c=mix(c,c*c*(3.-2.*c),.35);vec2 q=uv-.5;c*=1.-dot(q,q)*.62;c+=(textureLod(uNoise,gl_FragCoord.xy/256.+fract(uTime*7.3),0.).a-.5)*.022;o=vec4(c,1);}`;
