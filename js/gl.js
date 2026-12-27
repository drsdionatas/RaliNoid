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
  return{count,vao,type,draw(a=0,c=count){if(!c)return;gl.bindVertexArray(vao);lines?gl.drawArrays(gl.LINES,0,c):gl.drawElements(gl.TRIANGLES,c,type,a*sz)},free(){gl.deleteVertexArray(vao);gl.deleteBuffer(vb);gl.deleteBuffer(ib)}}}
}
function program(vs,fs,defs=''){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2D;\n'+defs+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h)+defs);gl.attachShader(p,h)}
 ['aP','aN','aC','aT'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace('[0]','');u[nm]={l:gl.getUniformLocation(p,a.name),t:a.type,s:a.size}}
 return{p,u,use(){gl.useProgram(p)},set(o){for(const k in o){const q=u[k];if(!q)continue;const v=o[k];switch(q.t){case gl.FLOAT:q.s>1?gl.uniform1fv(q.l,v):gl.uniform1f(q.l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q.l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q.l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q.l,v);break;case gl.SAMPLER_2D_SHADOW:case gl.SAMPLER_CUBE:gl.uniform1i(q.l,v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(q.l,false,v);break;default:gl.uniform1i(q.l,v)}}}}}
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

const VS_RAIN=`uniform mat4 uVP;uniform vec3 uCam,uVel;uniform float uTime;out float vA;float h(float n){return fract(sin(n)*43758.5453);}
void main(){float id=float(gl_VertexID/2),e=float(gl_VertexID&1);vec3 B=vec3(22.,14.,22.);vec3 p=vec3(h(id*1.31),h(id*2.17+4.),h(id*3.7+9.))*B;vec3 vel=vec3(1.2,-13.5,.6);p+=vel*uTime;p=mod(p-uCam+B*.5,B)-B*.5;vec3 s=(vel-uVel)*.018;p+=uCam+s*e;vA=(.26+.2*h(id))*(1.-e*.8);gl_Position=uVP*vec4(p,1);}`;
const FS_RAIN=`in float vA;out vec4 o;uniform vec3 uCol;void main(){o=vec4(uCol,vA);}`;
const VS_PART=`in vec4 aQ;in vec4 aK;uniform mat4 uVP;uniform float uPx;uniform vec3 uCam,uSun,uSunC;out vec4 vK;out float vB;void main(){vK=aK;gl_Position=uVP*vec4(aQ.xyz,1);vec3 v=aQ.xyz-uCam;float L=length(v);v/=L;if(aK.a<1.01)vK.a*=smoothstep(.8,5.,L);vB=pow(max(dot(v,uSun),0.),5.);if(aK.a<1.01)vK.rgb+=uSunC*vB*.13;gl_PointSize=clamp(aQ.w*uPx/gl_Position.w,aK.a>1.5?1.2:1.,480.);}`;
// a parte inteira do alfa escolhe a forma: até 1 névoa, 1.6 gota, 2 torrão
const FS_PART=`in vec4 vK;in float vB;out vec4 o;uniform vec3 uSunC,uL;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(vK.a>1.01){if(d>1.)discard;vec3 n=vec3(q.x,-q.y,sqrt(1.-d));float df=.45+.55*max(dot(n,uL),0.);if(vK.a>1.8)o=vec4(vK.rgb*df*1.25,1.);else o=vec4(vK.rgb*(.55+.75*pow(max(n.z,0.),3.))+uSunC*vB*.16,.55);return;}float a=1.-d;if(a<=0.)discard;o=vec4(vK.rgb,vK.a*a*a);}`;
const FS_POST=`in vec2 uv;out vec4 o;uniform sampler2D uT,uNoise;uniform float uTime,uSpeed,uDrops,uAsp,uNight,uWA,uWT,uFx,uShp,uMB;uniform sampler2D uXt,uZ;uniform mat4 uPV;uniform vec3 uCamP,uX,uY,uZz,uG0,uG1;uniform vec2 uTan,uNF;uniform vec2 uCtr;
vec3 drops(vec2 p,float t,float sc){vec2 q=p*sc;vec2 id=floor(q);vec4 h=textureLod(uNoise,(id+.5)/256.,0.);vec2 f=fract(q)-.5-(vec2(h.a,textureLod(uNoise,(id.yx+37.5)/256.,0.).a)-.5)*.6;f.y*=.8;float r=mix(.07,.27,h.g*h.g);float life=smoothstep(h.a*.8,h.a*.8+.08,t);float d=length(f);float k=smoothstep(r,r*.55,d)*life;return vec3(f/r*k,k);}
void main(){vec2 p=uv;float mk=0.;vec4 s0=texture(uT,uv);vec2 off=vec2(0);
 if(uDrops>0.&&s0.a>.15){vec2 a=vec2((uv.x-.5)*uAsp,uv.y);
  float w=1.;for(int i=0;i<2;i++){vec2 pv=vec2(i==0?-.42*uAsp*.8:.10*uAsp,.12);vec2 q=a-pv;float an=atan(q.y,q.x);float rl=length(q);if(rl<.80&&rl>.1&&an>.12&&an<2.75){float ph=an/3.0;float dt=uWA>ph?(uWT>0.?uWA-ph:2.-uWA-ph+0.):(uWT>0.?uWA+ph:ph-uWA);w=min(w,clamp(dt*.55,0.,1.));}}
  vec3 d=drops(a,w,13.)+drops(a+7.7,w*.9,24.)*.7;off=d.xy*-.035;mk=min(d.z,1.);p=clamp(uv+off,0.,1.);}
 vec3 c=vec3(0);vec2 dv=vec2(0.);
 // desfoque de movimento: velocidade real de cada ponto, tirada da profundidade; os carros ficam nítidos
 if(uMB>0.&&s0.a>.6&&mk<.3){float z=textureLod(uZ,p,0.).r*2.-1.;float l=min(2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)),320.);vec2 s=p*2.-1.;vec3 w=uCamP+(uX*s.x*uTan.x+uY*s.y*uTan.y-uZz)*l;vec4 h=uPV*vec4(w,1.);if(h.w>.05){dv=(p-(h.xy/h.w*.5+.5))*uMB;float m=length(dv*vec2(uAsp,1.));dv*=min(1.,.085/max(m,1e-5));}}
 float jt=textureLod(uNoise,gl_FragCoord.xy/256.+fract(uTime*3.7),0.).a;float tw=0.;if(dot(dv,dv)>1e-7){for(int i=0;i<13;i++){float f=(float(i)+jt)/13.-.5;vec4 q=textureLod(uT,clamp(p+dv*f,.001,.999),0.);float k=smoothstep(.45,.75,q.a)+.0001;c+=q.rgb*k;tw+=k;}c/=tw;}else c=textureLod(uT,p,mk*1.5).rgb;
 if(uShp>0.&&mk<.05){vec2 tx=1./vec2(textureSize(uT,0));vec3 bl=(texture(uT,p+vec2(tx.x,0.)).rgb+texture(uT,p-vec2(tx.x,0.)).rgb+texture(uT,p+vec2(0.,tx.y)).rgb+texture(uT,p-vec2(0.,tx.y)).rgb)*.25;c+=clamp(textureLod(uT,p,0.).rgb-bl,-.12,.12)*uShp*(1.-clamp(length(dv)*60.,0.,1.));}
 if(uFx>.5){vec2 tx=1./vec2(textureSize(uXt,0));vec4 f=(textureLod(uXt,p+tx*vec2(.75,.75),0.)+textureLod(uXt,p+tx*vec2(-.75,.75),0.)+textureLod(uXt,p+tx*vec2(.75,-.75),0.)+textureLod(uXt,p+tx*vec2(-.75,-.75),0.))*.25;c*=mix(1.,f.a,.85);vec3 g=pow(max(f.rgb,0.),vec3(1./1.6));c=1.-(1.-clamp(c,0.,1.))*(1.-g*.85);}
 vec3 b=textureLod(uT,uv,3.5).rgb*.4+textureLod(uT,uv,5.).rgb*.35+textureLod(uT,uv,6.5).rgb*.25;b=max(b-mix(.72,.42,uNight),0.);c+=b*mix(.55,1.25,uNight);
 c+=mk*.05;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.14);c=mix(c,c*c*(3.-2.*c),.42);
 // correção de cor: sombra fria, luz quente, como em filme
 l=dot(clamp(c,0.,1.),vec3(.3,.6,.1));c+=uG0*(1.-smoothstep(0.,.55,l))+uG1*smoothstep(.35,1.,l);vec2 q=uv-.5;c*=1.-dot(q,q)*.62;c+=(textureLod(uNoise,gl_FragCoord.xy/256.+fract(uTime*7.3),0.).a-.5)*.022;o=vec4(c,1);}`;
