// Sedã compacto prata de 2003: malha gerada por código em alta resolução e shader próprio
// (pintura metálica com verniz, faróis com profundidade, vidros transparentes, gotas de chuva).
'use strict';
{const curve=(K,z)=>{let i=0;while(i<K.length-2&&z<K[i+1][0])i++;const m=j=>{const a=K[Math.max(0,j-1)],b=K[Math.min(K.length-1,j+1)];return(b[1]-a[1])/(b[0]-a[0])},[x0,y0]=K[i],[x1,y1]=K[i+1],h=x1-x0,t=clamp((z-x0)/h,0,1),t2=t*t,t3=t2*t;return y0*(2*t3-3*t2+1)+m(i)*h*(t3-2*t2+t)+y1*(-2*t3+3*t2)+m(i+1)*h*(t3-t2)};
const TOP=[[2.085,.655],[2.0,.70],[1.85,.748],[1.6,.802],[1.3,.856],[1.02,.905],[.7,.925],[0,.936],[-.9,.952],[-1.4,.984],[-1.62,1.0],[-1.85,1.002],[-2.0,.988],[-2.11,.95]];
const PRO=[[0,.86],[.04,.93],[.12,.972],[.27,.992],[.47,1],[.64,.996],[.78,.985],[.88,.965],[.945,.93],[.985,.86],[1.003,.72],[1.012,.45],[1.016,0]];
const Zf=2.085,Zr=-2.11,wid=z=>{if(z>1.32){const u=clamp((z-1.32)/(Zf-1.32),0,1);return .825*Math.pow(1-Math.pow(u,3.3),1/2.7)}if(z<-1.42){const u=clamp((-1.42-z)/(-1.42-Zr),0,1);return .822*Math.pow(1-Math.pow(u,4.2),1/3.1)}return .825-.004*Math.pow(z/1.4,2)};
const loft=(M,rows,c,m)=>{const t=new Mesh;t.grid(rows,c,m,1);let s=0;for(let i=0;i<t.nv;i++)s+=t.n[i*3]*t.p[i*3]+t.n[i*3+1]*(t.p[i*3+1]-.6);M.grid(rows,c,m,s<0?-1:1)},mir=h=>[...h.map(p=>[...p]),...h.slice(0,-1).reverse().map(p=>[-p[0],p[1],p[2]])];
const auto=(M,r,c,m,ctr)=>{const t=new Mesh;t.grid(r,c,m,1);let s=0;for(let i=0;i<t.nv;i++)s+=t.n[i*3]*(t.p[i*3]-ctr[0])+t.n[i*3+1]*(t.p[i*3+1]-ctr[1])+t.n[i*3+2]*(t.p[i*3+2]-ctr[2]);M.grid(r,c,m,s<0?-1:1)};
// caixa arredondada (superelipsoide)
const blob=(M,c,r,e,col,m,nu=10,nv=16)=>{const p=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k),R=[];for(let i=0;i<=nu;i++){const a=i/nu*PI,q=[];for(let j=0;j<=nv;j++){const b=j/nv*2*PI;q.push([c[0]+r[0]*p(Math.cos(a),e),c[1]+r[1]*p(Math.sin(a),e)*p(Math.cos(b),e),c[2]+r[2]*p(Math.sin(a),e)*p(Math.sin(b),e)])}R.push(q)}auto(M,R,col,m,c)};
const lathe=(M,pr,seg,col,m,x0=0)=>{const R=pr.map(([x,r])=>{const o=[];for(let j=0;j<=seg;j++){const a=j/seg*2*PI;o.push([x+x0,Math.cos(a)*r,Math.sin(a)*r])}return o});return R};
// cabine
const Yb=.935,hw=y=>mix(.745,.575,clamp((y-Yb)/.47,0,1)),roof=z=>z>.26?mix(Yb,1.400,Math.pow((1.0-z)/.74,.94)):z>-.84?1.400+.036*Math.sin((.26-z)/1.10*PI):mix(1.400,.99,Math.pow((-.84-z)/.62,1.06));
const shell=(lod)=>{const nz=[150,56,30][lod],nc=[44,20,12][lod],B=new Mesh;const rows=[],zs=[];
  for(let i=0;i<=nz;i++){const t=i/nz;let z;if(t<.27)z=Zf-(Zf-1.32)*Math.pow(t/.27,1.9);else if(t<.76)z=mix(1.32,-1.42,(t-.27)/.49);else z=Zr+(-1.42-Zr)*Math.pow((1-t)/.24,1.9);zs.push(z)}
  for(const z of zs){const w=wid(z),h=curve(TOP,z),e=sstep(1.5,2.05,z)+sstep(-1.5,-2.05,z),yb=.172+.045*e,r=sstep(1.45,2.0,z),q=sstep(-1.6,-2.05,z),R=[];
   for(let j=0;j<=nc;j++){const u=j/nc,f0=u<.62?u/.62*.93:mix(.93,1.016,Math.pow((u-.62)/.38,.7));let f=f0,x;if(u<.62)x=curveUp(f);else{const k=(u-.62)/.38,fx=curveUp(.93);x=fx*Math.cos(k*PI/2*.999);x=mix(fx,0,k);f=.93+(.086)*(1-Math.pow(x/fx,3.2))}
    const y=mix(yb,h,f);let X=w*x;const zz=z-r*(Math.max(0,y-.57)*.66+Math.max(0,.34-y)*.30)+r*.018*(1-sstep(.555,.585,y))-q*.020*(1-sstep(.585,.61,y))+q*Math.max(0,.34-y)*.35+q*Math.max(0,y-.62)*.17;
    for(const a of CAR.WB){const d=hyp(y-.292,zz-a);X+=.017*Math.exp(-Math.pow((d-.340)/.045,2))*sstep(.60,.78,X)}
    R.push([X,y,zz])}rows.push(mir(R))}
  loft(B,rows,[1,1,1],10);return B};
const curveUp=f=>{let i=0;while(i<PRO.length-2&&f>PRO[i+1][0])i++;const m=j=>{const a=PRO[Math.max(0,j-1)],b=PRO[Math.min(PRO.length-1,j+1)];return(b[1]-a[1])/(b[0]-a[0])},[x0,y0]=PRO[i],[x1,y1]=PRO[i+1],h=x1-x0,t=clamp((f-x0)/h,0,1),t2=t*t,t3=t2*t;return y0*(2*t3-3*t2+1)+m(i)*h*(t3-2*t2+t)+y1*(-2*t3+3*t2)+m(i+1)*h*(t3-t2)};
const cabin=lod=>{const C=new Mesh,nz=[90,40,22][lod],ns=[9,5,4][lod],nt=[14,7,5][lod],rows=[];for(let i=0;i<=nz;i++){const z0=mix(1.0,-1.46,i/nz),h=roof(z0),R=[],bow=(x,y)=>z0+(z0>.26?-.085*Math.pow(x/.74,2)*sstep(.26,.5,z0):z0<-.84?.07*Math.pow(x/.74,2)*sstep(-.84,-1.05,z0):0),rad=Math.min(.055,(h-.915)*.45);
   for(let j=0;j<=ns;j++){const y=mix(.915,h-rad,j/ns);R.push([hw(y),y,bow(hw(y),y)])}const xc=hw(h-rad)-rad*1.05,k=clamp((h-Yb)/.35,0,1);for(let j=1;j<=6;j++){const a=j/6*PI/2;R.push([xc+Math.cos(a)*rad*1.05,h-rad+Math.sin(a)*rad,bow(xc+Math.cos(a)*rad,h)])}for(let j=1;j<=nt;j++){const x=xc*(1-j/nt);R.push([x,h+.020*k*(1-Math.pow(x/xc,2)),bow(x,h)])}rows.push(mir(R))}loft(C,rows,[1,1,1],11);return C};
CAR.build=()=>{
 const extras=(B,full)=>{const K=[.03,.03,.032];
  B.quad([.74,.185,1.75],[-.74,.185,1.75],[-.74,.185,-1.8],[.74,.185,-1.8],[0,-1,0],[.1,.1,.1],12);
  for(const z of CAR.WB)for(const s of[1,-1]){const k=B.nv,N=full?32:14;for(let i=0;i<=N;i++){const a=i/N*2*PI,q=[0,-Math.cos(a),-Math.sin(a)];for(const x of[.50,.805])B.v([s*x,Math.max(.168,.292+Math.cos(a)*.342)-0,z+Math.sin(a)*.342],q,K,12)}for(let i=0;i<N;i++){const q=k+i*2;B.tri(q,q+1,q+3);B.tri(q,q+3,q+2)}const e=B.v([s*.50,.292,z],[s,0,0],K,12);for(let i=0;i<=N;i++){const a=i/N*2*PI;B.v([s*.50,.292+Math.max(-.124,Math.cos(a)*.348),z+Math.sin(a)*.348],[s,0,0],K,12)}for(let i=0;i<N;i++)B.tri(e,e+1+i,e+2+i);
   if(full)blob(B,[s*.655,.36,z+(z>0?-.115:.115)],[.035,.075,.045],.5,[.42,.42,.43],12,6,8)}
  for(const s of[1,-1]){blob(B,[s*.885,1.005,.735],[.088,.066,.060],.62,[1,1,1],14,full?14:6,full?24:8);B.box([s*.785,.965,.755],[.045,.004,0],[0,.017,0],[0,0,.026],K,12,false);
   {const x0=s*.812,x1=s*.955;B.quad([x0,.957,.671],[x1,.957,.671],[x1,1.052,.671],[x0,1.052,.671],[0,0,-1],[1,1,1],18)}
   if(full){for(const z of[-.055,-.845]){blob(B,[s*.822,.800,z],[.014,.020,.088],.45,[1,1,1],14,8,16);blob(B,[s*.815,.797,z],[.010,.031,.070],.5,[.16,.16,.17],12,6,12)}blob(B,[s*.822,.70,.86],[.007,.012,.028],.6,[.95,.50,.08],14,6,10)}}
  if(full){B.tube([-.45,.215,-1.80],[-.45,.212,-2.13],.027,.027,16,[.72,.72,.74],20);B.tube([-.45,.212,-2.12],[-.45,.212,-1.95],.022,.022,16,[.03,.03,.03],12);B.tube([0,1.436,-.62],[0,1.452,-.62],.02,.014,12,K,12,true);B.tube([0,1.45,-.62],[.0,1.74,-.86],.0045,.002,6,K,12);
   for(const s of[1,-1])for(const z of[.88,-1.60])B.box([s*.70,.20,z],[.085,0,0],[0,.075,0],[0,0,.004],K,12,false);
   // calha das borrachas do para-brisa
   for(const s of[1,-1]){const n=14;let p=null;for(let i=0;i<=n;i++){const z=mix(.93,.20,i/n),y=roof(z)-.02,q=[s*(hw(y)-.012),y+.014,z-.075];if(p)B.tube(p,q,.007,.007,5,K,12);p=q}}}};
 const mk=(lod)=>{const B=shell(lod);extras(B,lod==0);return{body:B.upload(),cab:cabin(lod).upload()}};CAR.lod=[mk(0),mk(1),mk(2)];
 // ---- roda: pneu com sulcos, aro, 8 raios e disco de freio
 const wheel=lod=>{const Q=new Mesh,N=lod?22:56,ty=[[-.090,.196],[-.094,.235],[-.088,.272],[-.074,.288],[-.045,.2925],[0,.2935],[.045,.2925],[.074,.288],[.088,.272],[.094,.235],[.090,.205],[.080,.197]];auto(Q,lathe(Q,ty,N),[.055,.055,.057],19,[0,0,0]);
  const S=[.78,.79,.80];if(lod){const c=Q.v([.06,0,0],[1,0,0],S,13,0,0);for(let j=0;j<=N;j++){const a=j/N*2*PI;Q.v([.080,Math.cos(a)*.2,Math.sin(a)*.2],[1,0,0],S,13,Math.sin(a),Math.cos(a))}for(let j=0;j<N;j++)Q.tri(c,c+1+j,c+2+j);return Q.upload()}
  auto(Q,lathe(Q,[[.070,.176],[.078,.180],[.086,.190],[.089,.198],[.084,.204]],N),S,20,[-.2,0,0]);
  {const R=lathe(Q,[[-.08,.182],[.072,.178]],N),k=Q.nv;Q.grid(R,[.30,.30,.31],20,1);for(let i=k;i<Q.nv;i++){const p=[Q.p[i*3+1],Q.p[i*3+2]],l=hyp(...p);Q.n[i*3]=0;Q.n[i*3+1]=-p[0]/l;Q.n[i*3+2]=-p[1]/l}const I=Q.i.splice(Q.i.length-(R.length-1)*N*6);for(let i=0;i<I.length;i+=3)Q.tri(I[i],I[i+1],I[i+2])}
  const disc=(x,r0,r1,c,m)=>{const k=Q.nv;for(let j=0;j<=N;j++){const a=j/N*2*PI,cs=Math.cos(a),sn=Math.sin(a);Q.v([x,cs*r0,sn*r0],[1,0,0],c,m,0,a);Q.v([x,cs*r1,sn*r1],[1,0,0],c,m,1,a)}for(let j=0;j<N;j++){Q.tri(k+j*2,k+j*2+1,k+j*2+3);Q.tri(k+j*2,k+j*2+3,k+j*2+2)}};disc(-.055,0,.18,[.05,.05,.05],12);disc(-.012,.06,.128,[.55,.55,.56],20);
  for(let q=0;q<8;q++){const a=q/8*2*PI,d=[0,Math.cos(a),Math.sin(a)],t=[0,-Math.sin(a),Math.cos(a)],R=[];for(let i=0;i<=10;i++){const u=i/10,r=mix(.030,.186,u),w=mix(.021,.0165,u)+.012*Math.pow(1-u,3)+.010*Math.pow(u,6),x=.060+.022*Math.pow(u,1.6)-.014*Math.sin(u*PI),row=[];for(let j=0;j<=10;j++){const b=j/10*PI,cx=Math.cos(b),sx=Math.sin(b);const o=Math.sign(cx)*Math.pow(Math.abs(cx),.6)*w;row.push([x-.026+Math.pow(sx,.45)*.026,d[1]*r+t[1]*o,d[2]*r+t[2]*o])}R.push(row)}auto(Q,R,S,20,[-.05,d[1]*.1,d[2]*.1])}
  auto(Q,lathe(Q,[[.045,.052],[.066,.050],[.074,.043],[.078,.030],[.079,.0005]],28),S,20,[-.1,0,0]);for(let q=0;q<4;q++){const a=q/4*2*PI+.4;Q.tube([.070,Math.cos(a)*.036,Math.sin(a)*.036],[.081,Math.cos(a)*.036,Math.sin(a)*.036],.0065,.006,8,[.5,.5,.5],20,true)}
  return Q.upload()};CAR.wheels=[wheel(0),wheel(1)];
 // ---- interior (motorista à esquerda = +x)
 const I=new Mesh,D=[.44,.44,.46],bx=(c,x,y,z,col,m=12)=>I.box(c,[x,0,0],[0,y,0],[0,0,z],col,m,false);
 {const pf=[[1.0,.915],[.92,.930],[.82,.940],[.72,.942],[.645,.934],[.595,.915],[.565,.885],[.55,.84],[.553,.78],[.57,.70],[.60,.62],[.66,.42]],r=[];for(let i=0;i<=40;i++){const x=(i/20-1)*.700,h=Math.exp(-Math.pow((x-.36)/.19,4));r.push(pf.map(([z,y])=>[x,y+.030*h*sstep(.80,.70,z)*sstep(.50,.60,z),z-.055*Math.exp(-Math.pow(x/.17,4))*sstep(.72,.6,z)-.13*Math.pow(x/.7,2)*sstep(.7,1,z)]))}auto(I,r,D,12,[0,.6,1.3])}
 const DQ=(x0,x1,y0,y1,z0,z1,u)=>I.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z1],[x1,y1,z1],[0,.1,-1],[1,1,1],29,[u[0],u[3],u[2],u[3],u[2],u[1],u[0],u[1]]);
 I.quad([.545,.838,.538],[.175,.838,.538],[.175,.952,.560],[.545,.952,.560],[0,.1,-1],[1,1,1],16,[0,1,1,1,1,0,0,0]);
 blob(I,[.36,.962,.60],[.205,.014,.075],.6,[.30,.30,.32],12,10,28);
 for(const s of[1,-1]){const c=.36+s*.0782;for(let i=0;i<32;i++){const a=i/32*2*PI,b=(i+1)/32*2*PI,p=t=>[c+Math.cos(t)*.0535,.895+Math.sin(t)*.0535,.5485+Math.sin(t)*.0103];I.tube(p(a),p(b),.0016,.0016,5,[.80,.80,.82],20)}}
 blob(I,[0,.79,.492],[.108,.034,.014],.3,[.12,.12,.13],12,12,24);DQ(-.098,.098,.764,.816,.4765,.4775,[640/1024,0,1,160/512]);for(const x of[-.083,.083])I.tube([x,.790,.478],[x,.790,.462],.0125,.0115,20,[.20,.20,.21],12,true);
 blob(I,[0,.712,.500],[.112,.040,.014],.35,[.15,.15,.16],12,12,24);DQ(-.104,.104,.680,.745,.4845,.4855,[640/1024,160/512,1,300/512]);
 blob(I,[0,.921,.560],[.022,.010,.012],.5,[.75,.08,.06],12,8,14);
 // porta-luvas, costuras do painel e friso
 I.box([-.44,.665,.592],[.20,0,0],[0,.075,-.006],[0,0,.006],[.33,.33,.35],12,false);blob(I,[-.44,.728,.578],[.035,.008,.008],.6,[.14,.14,.15],12,6,12);for(const[x,w]of[[-.44,.205]])for(const y of[.588,.742])I.box([x,y,.588],[w,0,0],[0,.0016,0],[0,0,.006],[.05,.05,.05],12,false);
 {let p=null;for(let i=0;i<=40;i++){const x=mix(-.69,.69,i/40),q=[x,.944+.030*Math.exp(-Math.pow((x-.36)/.19,4))*0+.0005,.70-.03*Math.pow(x/.7,2)];if(Math.abs(x-.36)<.215){p=null;continue}if(p)I.tube(p,q,.0014,.0014,4,[.55,.55,.56],12);p=q}}
 for(const y of[.846])I.box([-.35,y,.548],[.30,0,0],[0,.004,0],[0,0,.003],[.62,.63,.65],20,false);
 // alavancas de seta e limpador, chave
 for(const s of[1,-1])I.tube([.36+s*.035,.850,.44],[.36+s*.165,.872,.405],.0075,.0095,10,[.13,.13,.14],12,true);I.tube([.30,.795,.46],[.285,.785,.40],.012,.010,12,[.6,.6,.62],20,true);I.box([.283,.772,.385],[.012,0,0],[0,.020,0],[0,0,.004],[.08,.08,.09],12,false);
 blob(I,[.36,.80,.50],[.050,.045,.10],.5,[.17,.17,.18],12,10,18);
 for(const[x,y,w]of[[-.056,.872,.047],[.056,.872,.047],[-.655,.872,.050],[.655,.872,.050]]){const z=Math.abs(x)<.1?.492:.548;blob(I,[x,y,z],[w,.031,.012],.35,[.15,.15,.16],12);for(let i=0;i<5;i++)I.box([x,y-.020+i*.010,z-.0125],[w*.86,0,0],[0,.0016,0],[0,0,.004],[.42,.42,.43],12,false)}
 for(let i=0;i<3;i++){I.tube([-.066+i*.066,.700,.50],[-.066+i*.066,.700,.468],.024,.020,20,[.30,.30,.31],12,true);I.box([-.066+i*.066,.708,.467],[.002,0,0],[0,.011,0],[0,0,.002],[.9,.9,.9],12,false)}
 blob(I,[0,.52,.20],[.105,.10,.42],.3,[.32,.32,.34],12);I.tube([0,.60,.16],[.01,.755,.12],.011,.010,10,[.75,.75,.76],20);blob(I,[.01,.785,.115],[.026,.034,.026],.8,[.20,.20,.21],12);I.tube([0,.60,.16],[0,.655,.15],.045,.016,12,[.14,.14,.14],12);
 for(const s of[1,-1]){bx([s*.735,.68,-.30],.022,.225,1.08,[.46,.45,.44]);blob(I,[s*.715,.70,-.12],[.035,.030,.27],.4,[.38,.38,.39],12);blob(I,[s*.722,.785,.24],[.012,.016,.055],.6,[.6,.6,.61],20,10,18);blob(I,[s*.712,.70,.02],[.020,.030,.17],.45,[.42,.43,.46],27,10,18);I.tube([s*.714,.60,.24],[s*.690,.60,.24],.020,.018,14,[.2,.2,.21],12,true);I.tube([s*.694,.60,.24],[s*.690,.655,.225],.007,.007,8,[.2,.2,.21],12);for(let q=0;q<9;q++)I.box([s*.712,.545+q*.013,.52-Math.abs(q-4)*.0],[.002,0,0],[0,.003,0],[0,0,Math.sqrt(1-Math.pow((q-4)/4.6,2))*.07],[.06,.06,.06],12,false);bx([s*.712,.885,-.25],.012,.026,.98,[.40,.40,.41]);
  {const n=12;let p=null;for(let i=0;i<=n;i++){const z=mix(.93,.24,i/n),y=roof(z)-.03,q=[s*(hw(y)-.050),y-.006,z-.10];if(p)I.box(V.mul(V.add(p,q),.5),[.024,0,0],[0,.014,.014],V.mul(V.sub(q,p),.52),[.50,.49,.47],12,false);p=q}}
  bx([s*.535,1.355,-.30],.026,.014,.50,[.70,.68,.65]);I.box([s*.628,1.14,-.19],[.014,0,0],[-s*.072,.205,0],[0,0,.040],[.50,.49,.47],12,false);I.box([s*.605,1.15,-1.01],[.012,0,0],[-s*.050,.16,.13],[0,0,.045],[.55,.54,.52],12,false);
  bx([s*.30,1.372,.17],.17,.008,.075,[.66,.64,.61])}
 {const r=[];for(let i=0;i<=14;i++){const z=mix(.24,-.90,i/14),q=[];for(let j=0;j<=10;j++){const x=(j/5-1)*.54;q.push([x,roof(z)-.030-.03*Math.pow(Math.abs(x)/.58,4),z])}r.push(q)}auto(I,r,[.70,.68,.65],12,[0,2.5,-.3])}
 bx([0,1.374,.215],.52,.016,.028,[.62,.60,.57]);blob(I,[0,1.287,.315],[.122,.036,.018],.45,[.10,.10,.10],12,12,24);I.quad([.112,1.258,.296],[-.112,1.258,.296],[-.112,1.316,.296],[.112,1.316,.296],[-.25,.05,-1],[1,1,1],17);I.tube([0,1.32,.32],[0,1.385,.26],.008,.008,8,[.1,.1,.1],12);
 I.quad([.74,.30,.95],[-.74,.30,.95],[-.74,.30,-1.4],[.74,.30,-1.4],[0,1,0],[.16,.16,.17],12);I.quad([.68,.93,-1.02],[-.68,.93,-1.02],[-.62,.94,-1.36],[.62,.94,-1.36],[0,1,0],[.26,.26,.27],12);
 const FAB=[.36,.37,.41],FM=27;for(const s of[1,-1]){const x=s*.36;blob(I,[x,.50,-.22],[.235,.085,.26],.45,FAB,FM,12,20);{const r=[];for(let i=0;i<=8;i++){const a=i/8*PI,q=[];for(let j=0;j<=16;j++){const b=j/16*2*PI,p=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k),yy=.29*p(Math.sin(a),.45)*p(Math.cos(b),.45);q.push([x+.225*p(Math.cos(a),.45),.82+yy,-.50-yy*.30+.065*p(Math.sin(a),.45)*p(Math.sin(b),.45)])}r.push(q)}auto(I,r,FAB,FM,[x,.82,-.5])}blob(I,[x,1.19,-.615],[.125,.075,.045],.6,FAB,FM,10,16)}
 blob(I,[0,.52,-.98],[.66,.09,.24],.4,FAB,FM,12,20);{const r=[];for(let i=0;i<=6;i++){const y=mix(.5,.96,i/6);r.push([-.66,-.3,0,.3,.66].map(x=>[x,y,-1.08-(y-.5)*.34]))}auto(I,r,FAB,FM,[0,.7,-1.6])}
 CAR.inner=I.upload();
 // ---- piloto (só visto por fora)
 {const T=new Mesh;blob(T,[.36,.80,-.33],[.21,.27,.13],.75,[.17,.22,.38],12,14,20);const r=[];for(let i=0;i<=20;i++){const a=i/20*PI,q=[];for(let j=0;j<=28;j++){const b=j/28*2*PI;q.push([.36+Math.sin(a)*Math.sin(b)*.122,1.185+Math.cos(a)*.140,-.235+Math.sin(a)*Math.cos(b)*.145])}r.push(q)}auto(T,r,[1,1,1],21,[.36,1.185,-.235]);CAR.pilot=T.upload()}
 // ---- volante com luvas
 const S=new Mesh,tr=[];for(let i=0;i<=64;i++){const a=i/64*2*PI,o=[];for(let j=0;j<=14;j++){const b=j/14*2*PI,r=.182+Math.cos(b)*.0145;o.push([Math.sin(a)*r,Math.cos(a)*r,Math.sin(b)*.0145])}tr.push(o)}{const t=new Mesh;t.grid(tr,D,12,1);const out=t.n[0]*t.p[0]+t.n[1]*(t.p[1]-.182);S.grid(tr,[.17,.17,.18],12,out<0?-1:1)}
 S.box([0,.183,0],[.012,0,0],[0,.0165,0],[0,0,.0165],[.98,.76,.10],12,false);for(const a of[PI/2-.12,-PI/2+.12,PI]){const d=[Math.sin(a),Math.cos(a),0],c=V.add(V.mul(d,.105),[0,0,.010]);S.box(c,V.mul(d,.076),[-d[1]*.019,d[0]*.019,0],[0,0,.007],[.26,.26,.27],12,false)}blob(S,[0,-.005,.004],[.078,.066,.026],.6,[.24,.24,.25],12,14,28);
 for(const s of[1,-1]){const a=s*1.25,c=[Math.sin(a)*.186,Math.cos(a)*.186,0],d=[Math.sin(a),Math.cos(a),0],t=[d[1],-d[0],0],r=[];for(let i=0;i<=12;i++){const u=i/12*PI,q=[];for(let j=0;j<=18;j++){const b=j/18*2*PI,A=Math.cos(u)*.047,Bb=Math.sin(u)*Math.cos(b)*.028,Cc=Math.sin(u)*Math.sin(b)*.026-.010;q.push([c[0]+t[0]*A+d[0]*Bb,c[1]+t[1]*A+d[1]*Bb,Cc])}r.push(q)}auto(S,r,[.88,.88,.86],12,[c[0],c[1],-.010]);
  for(let f=0;f<4;f++){const e=(f-1.5)*.0215,p=V.add(c,V.mul(t,e)),J=[[.026,-.006],[.024,.012],[.008,.024],[-.012,.020]].map(([o,z])=>V.add(p,[d[0]*o,d[1]*o,z]));for(let k=0;k<3;k++)S.tube(J[k],J[k+1],.0112,.0106,10,[.84,.84,.82],12,true)}S.tube(V.add(c,V.add(V.mul(t,-.030),V.mul(d,-.012))),V.add(c,V.add(V.mul(t,-.055),V.mul(d,-.024))),.0125,.010,10,[.84,.84,.82],12,true)}
 for(let i=0;i<72;i++){const a=i/72*2*PI;if(Math.abs(Math.sin(a))<.80)continue;const d=[Math.sin(a),Math.cos(a),0],t=[d[1],-d[0],0],c=[d[0]*.1688,d[1]*.1688,-.006];S.tube(V.add(c,V.mul(t,-.0035)),V.add(V.add(c,V.mul(t,.0035)),V.mul(d,.003)),.0011,.0011,4,[.80,.80,.78],12)}
 S.tube([0,-.004,-.021],[0,-.004,-.0245],.017,.016,24,[.62,.63,.65],20,true);
 CAR.steer=S.upload();
 const A=new Mesh;{const R=[];for(let i=0;i<=12;i++){const u=i/12,r=mix(.060,.038,u)+.004*Math.sin(u*19),q=[];for(let j=0;j<=18;j++){const b=j/18*2*PI;q.push([Math.cos(b)*r,Math.sin(b)*r,u])}R.push(q)}auto(A,R,[.20,.25,.42],27,[0,0,.5])}A.tube([0,0,.90],[0,0,1.03],.042,.040,18,[.82,.82,.80],12);CAR.arm=A.upload();
 const Wp=new Mesh;Wp.tube([0,0,.010],[.50,0,.006],.0065,.0035,8,[.05,.05,.05],12);Wp.box([.35,0,-.004],[.25,0,0],[0,.0025,0],[0,0,.007],[.04,.04,.04],12,false);Wp.tube([.12,0,.006],[.58,0,.004],.004,.003,6,[.05,.05,.05],12);CAR.wiper=Wp.upload()}}

const VS_CAR=`in vec3 aP,aN;in vec4 aC;in vec2 aT;uniform mat4 uVP,uM;out vec3 vP,vN,vL,vNL;out vec4 vC;out vec2 vT;void main(){vL=aP;vNL=aN;vec4 w=uM*vec4(aP,1);vP=w.xyz;vN=mat3(uM)*aN;vC=aC;vT=aT;gl_Position=uVP*w;}`;
const FS_CAR=COMMON+`precision highp samplerCube;in vec3 vP,vN,vL,vNL;in vec4 vC;in vec2 vT;out vec4 o;uniform mat4 uM;uniform sampler2D uAtlas;uniform samplerCube uEnvC;uniform sampler2D uDash,uMirT;uniform vec3 uMirX,uMirY,uMirZ;uniform vec2 uMirK;uniform float uMirOn;uniform vec3 uPaint,uCamL,uDec,uDec2,uRim;uniform float uKit,uNum,uMud,uBoost;uniform float uBrake,uLights,uGhost,uIn,uRPM,uKMH,uRev,uGlass,uEnvOn,uNear;
#define S(e,x) smoothstep(e,-e,x)
float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float pg(vec2 p,vec2 v[6]){float d=dot(p-v[0],p-v[0]),s=1.;for(int i=0,j=5;i<6;j=i,i++){vec2 e=v[j]-v[i],w=p-v[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
vec3 W(vec3 v){return mat3(uM)*v;}
vec4 cel(vec4 r,vec2 u){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture(uAtlas,r.xy+vec2(u.x,1.-u.y)*r.zw);}
vec3 numero(vec3 c,vec2 q,vec2 b,float aw){float d=bx(q,b)-.014;c=mix(c,vec3(.80,.80,.78),S(aw,d));c=mix(c,vec3(.02),S(aw,abs(d+.008)-.003));vec4 t=cel(vec4(uNum/8.,.75,.125,.0625),q/b*.5*vec2(.86,1.)+.5);return mix(c,t.rgb*t.rgb/max(t.a,.01),t.a);}
// grafismo: onda do para-lama à traseira, faixas no capô e no teto, número e patrocínio inventado
vec3 rali(vec3 l,vec3 nl,bool side,vec3 c,float aw){float ax=abs(l.x);if(side){float yb=.40+.56*smoothstep(1.35,-1.9,l.z);c=mix(c,uDec,S(aw,l.y-yb));c=mix(c,uDec2,S(aw,abs(l.y-yb-.040)-.020));c=mix(c,uDec,S(aw,abs(l.y-yb-.088)-.007));float sg=sign(l.x);if(l.y<.93){c=numero(c,vec2(-sg*(l.z-.285),l.y-.715),vec2(.165,.125),aw);vec4 t=cel(vec4(mod(uNum,4.)*.25,.8125+floor(uNum/4.)*.03125,.25,.03125),vec2(-sg*(l.z-.27)/.80+.5,(l.y-.365)/.10+.5));c=mix(c,vec3(.85),t.a);t=cel(vec4(mod(uNum+3.,4.)*.25,.8125,.25,.03125),vec2(-sg*(l.z+.60)/.46+.5,(l.y-.86)/.07+.5));c=mix(c,vec3(.85),t.a);}}
 else{if(nl.y>.35||l.y>.6){c=mix(c,uDec,S(aw,ax-.235));c=mix(c,uDec2,S(aw,abs(ax-.275)-.018));}if(l.y>1.3)c=numero(c,vec2(-l.x,l.z+.42),vec2(.20,.155),aw);else if(l.z>1.&&nl.y>.6){vec4 t=cel(vec4(0.,.875,.5,.03125),vec2(l.x/.62+.5,(1.62-l.z)/.10+.5));c=mix(c,vec3(.88),t.a);}}return c;}
vec3 env(vec3 r,float lod){if(uEnvOn>.5){vec3 c=min(textureLod(uEnvC,r,lod).rgb,.985);c=pow(c,vec3(2.2));return c/(1.25-c)*.86/uExpo;}return envr(r);}
vec3 mirror(vec3 r){float z=-dot(r,uMirZ);if(uMirOn>.5&&z>.05){vec2 q=vec2(dot(r,uMirX),dot(r,uMirY))/z/uMirK*.5+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec3 c=pow(texture(uMirT,q).rgb,vec3(2.2));return c/(1.25-min(c,vec3(.985)))*.86/uExpo;}}return env(r,.5);}
const vec2 HL[6]=vec2[6](vec2(.375,.630),vec2(.360,.685),vec2(.520,.752),vec2(.845,.800),vec2(.845,.700),vec2(.640,.632));
const vec2 TL[6]=vec2[6](vec2(.520,.735),vec2(.545,.935),vec2(.660,.962),vec2(.860,.945),vec2(.860,.715),vec2(.640,.705));
const vec2 WN[6]=vec2[6](vec2(.815,.962),vec2(.735,1.010),vec2(.150,1.352),vec2(-.700,1.356),vec2(-.900,1.290),vec2(-1.135,.990));
float seamD(vec3 l,bool side){float d=1.;float ax=abs(l.x);
 if(side){if(l.y>.25&&l.y<.96){d=min(d,abs(l.z-.755));d=min(d,abs(l.z+.185));float rz=-.985+max(0.,.67-l.y)*.86;d=min(d,abs(l.z-rz));}
  if(l.z<.755&&l.z>-.63)d=min(d,abs(l.y-.252));
  if(l.x<0.)d=min(d,abs(bx(vec2(l.z+1.27,l.y-.815),vec2(.055,.055))-.018));}
 if(l.z>1.30){d=min(d,abs(l.y-(.578+.012*smoothstep(.3,.8,ax))));}
 if(l.z>.93&&l.z<1.80&&l.y>.72&&!side)d=min(d,abs(ax-mix(.700,.560,smoothstep(1.,1.75,l.z))));
 if(l.z<-1.42)d=min(d,abs(l.y-.602));
 if(l.z<-1.50&&!side&&l.y>.602)d=min(d,abs(ax-.505-.12*smoothstep(-1.95,-1.6,l.z)));
 return d;}
float hgtC(vec3 l,bool side){float ax=abs(l.x);float h=-.0035*smoothstep(.0052,.0012,seamD(l,side));
 if(side){float st=bx(vec2(l.z-.06,l.y-.500),vec2(.80,.018))-.008;h+=.007*smoothstep(.004,-.004,st);h+=.0045*smoothstep(.030,-.030,l.y-.735-.035*l.z*.3)*smoothstep(-.10,.10,l.y-.62);}
 if((l.z>1.45||l.z<-1.5)&&ax>.225){h+=.006*smoothstep(.004,-.004,abs(l.y-.500)-.022);}
 if(l.z>1.3&&l.z<1.95&&!side)h+=.006*smoothstep(.03,-.03,abs(ax-.33-.10*(1.95-l.z)))*smoothstep(1.95,1.7,l.z);
 return h;}
vec4 beads(vec2 p){vec2 i=floor(p),f=fract(p)-.5;vec4 h=textureLod(uNoise,(i+.5)/256.,0.);vec2 q=f-(vec2(h.a,textureLod(uNoise,(i.yx+91.5)/256.,0.).a)-.5)*.5;float r=mix(.02,.36,h.g*h.a*h.a);float d=length(q);float k=smoothstep(r,r*.8,d);return vec4(q/r,k,smoothstep(r,r*.6,d)-smoothstep(r*.95,r*.5,d));}
void main(){if(dot(uClip.xyz,vP)+uClip.w<0.)discard;if(uGhost>0.&&(uGlass>.5&&uGlass<1.5||fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))>.3))discard;
 int m=int(vC.a*255.+.5);vec3 l=vL,nl=normalize(vNL),a=vC.rgb*vC.rgb;float ax=abs(l.x);bool gpass=uGlass>.5&&uGlass<1.5;if(gpass&&m!=11)discard;
 bool inside=uIn>.5&&m!=10&&m!=11;vec3 v=normalize(uCam-vP),vd=normalize(l-uCamL);float aw=length(fwidth(l))*.6+.0006;
 float met=0.,cc=0.,rough=5.,F0=.04,ao=1.;vec3 em=vec3(0),fin=vec3(-1);bool glass=false,skip=false;vec3 dx=dFdx(l),dy=dFdy(l);
 if(m==11&&!gl_FrontFacing){if(gpass)discard;nl=-nl;}
 bool side=abs(nl.x)>.60;
 if(m==10){float wa=min(length(vec2(l.y-.292,l.z-1.27)),length(vec2(l.y-.292,l.z+1.20)));if(ax>.55&&wa<.336)discard;
  if((uIn>.5||uGlass<1.5)&&l.y>.80&&l.z<.88&&l.z>-1.36&&ax<.755&&!side)discard;
  a=uPaint;met=1.;cc=1.;if(uKit>.5){a=rali(l,nl,side,a,aw);}ao=mix(.38,1.,smoothstep(.15,.50,l.y))*mix(.35,1.,smoothstep(.338,.380,wa));
  float sd=seamD(l,side),cov=clamp(.0045/aw,0.,1.);a*=1.-.86*cov*smoothstep(.0032+aw,.0012,sd);ao*=1.-.5*cov*smoothstep(.010,.002,sd);
  if(uNear>.5){float h0=hgtC(l,side),hx=hgtC(l+dx,side)-h0,hy=hgtC(l+dy,side)-h0;vec3 r1=cross(dy,nl),r2=cross(nl,dx);float dt=dot(dx,r1);if(abs(dt)>1e-14)nl=normalize(abs(dt)*nl-sign(dt)*(hx*r1+hy*r2)*clamp(.006/aw,0.,1.));}
  float blk=0.;if(side)blk=S(aw,bx(vec2(l.z-.06,l.y-.500),vec2(.80,.018))-.008);if((l.z>1.45||l.z<-1.5)&&ax>.225)blk=max(blk,S(aw,abs(l.y-.500)-.022));blk=max(blk,S(aw,l.y-.222));
  if(blk>.5){a=vec3(.022);met=0.;cc=.35;rough=5.;skip=true;}
  if(l.z>1.42&&nl.z>-.2){vec2 p=vec2(ax,l.y);float hd=max(pg(p,HL)-.010,(1.46-l.z)*.6);
   if(hd<0.&&l.z>1.36){skip=true;vec3 iw=normalize(vec3(-sign(l.x)*.30,0.,-1.));float t=.070/max(dot(vd,iw),.55);vec3 q=l+vd*t;vec2 qp=vec2(q.x*sign(l.x),q.y);
     vec3 rn=normalize(vec3(sin(q.x*330.)*.16,sin(q.y*90.)*.10,1.));vec3 c=env(W(reflect(vd,rn)),3.)*.34*smoothstep(-.03,.02,-pg(qp,HL)+.02)+.004;
     for(int i=0;i<2;i++){vec2 ce=i==0?vec2(.500,.683):vec2(.628,.712);float r=i==0?.050:.058;vec2 d=qp-ce;float L=length(d);if(L<r){vec3 nb=normalize(vec3(-d.x*sign(l.x)*1.5/r,-d.y*1.5/r,.75));c=env(W(reflect(vd,nb)),1.2)*.80+.015;c*=smoothstep(r,r-.004,L)*.7+.3;c=mix(c,vec3(.55,.57,.62)*light(vP,vN),smoothstep(.013,.010,L));em+=vec3(1.,.95,.84)*uLights*(exp(-L*L/(r*r*.16))*9.+exp(-L*L/(r*r*.9))*1.3);}else if(L<r+.006)c=env(W(reflect(vd,normalize(vec3(d*8./r,1.)))),2.)*.6;}
     if(qp.x>.708){float rb=.7+.5*sin(q.x*520.);c=mix(c,vec3(.80,.26,.02)*(env(W(vec3(0,0,1)),4.)*.8+.05)*rb,.85);}
     vec3 nn=normalize(vNL);float F=.05+.95*pow(1.-max(dot(-vd,nn),0.),5.);c=mix(c*.94,env(W(reflect(vd,nn)),.0),F);c=mix(c,vec3(.01),smoothstep(-.007-aw,-.004,hd));fin=c;}
   else a*=1.-.8*smoothstep(.006,.001,hd);
   if(l.z>1.7){float gr=bx(vec2(ax,l.y-.652),vec2(.270,.018))-.018;if(gr<0.){skip=true;float t=.032/max(-vd.z,.3);vec3 q=l+vd*t;float s=fract(q.y*46.);vec3 nb=normalize(vec3(0.,s>.45?.9:-.5,.6));fin=(s>.40?vec3(.020)*light(vP,W(nb))+env(W(reflect(vd,nb)),4.)*.05:vec3(.0015))*smoothstep(-.036,-.018,-abs(q.y-.652));if(gr>-.0085){vec3 nb2=normalize(vec3(0.,(l.y-.652)*22.,1.));fin=env(W(reflect(vd,nb2)),1.)*.72+.01;}}
    float lo=bx(vec2(ax,l.y-.338),vec2(.400,.036))-.028;if(lo<0.){skip=true;float t=.05/max(-vd.z,.3);vec3 q=l+vd*t;vec2 g=vec2(q.x*30.+step(.5,fract(q.y*17.))*.5,q.y*34.);vec2 f=abs(fract(g)-.5);float bar=smoothstep(.36,.42,max(f.x,f.y));fin=vec3(.018)*bar*light(vP,vN)+env(W(reflect(vd,vec3(0,.4,.9))),4.)*.03*bar+.0008;fin*=smoothstep(.0,-.02,lo)*.8+.2;if(lo>-.005)fin=vec3(.012)*light(vP,vN);}
    vec2 fc=vec2(ax-.590,l.y-.345);float L=length(fc);if(L<.054){skip=true;vec3 q=l+vd*(.03/max(-vd.z,.3));vec2 d=vec2(q.x*sign(l.x)-.590,q.y-.345);float K=length(d);vec3 nb=normalize(vec3(-d.x*sign(l.x)*30.,-d.y*30.,.8));fin=env(W(reflect(vd,nb)),1.5)*.7+.01;em+=vec3(1.,.92,.75)*uLights*exp(-K*K*2200.)*1.6;float F=.05+.95*pow(1.-max(dot(-vd,normalize(vNL)),0.),5.);fin=mix(fin,env(W(reflect(vd,normalize(vNL))),0.),F);if(L>.044)fin=vec3(.012)*light(vP,vN);}
    vec2 pq=vec2(l.x,l.y-.505);float pl=bx(pq,vec2(.196,.058))-.004;if(pl<0.){skip=true;vec2 uv=vec2(pq.x/.4+.5,.5-pq.y/.124);vec3 t=texture(uAtlas,vec2(mix(.5,.75,uv.x),mix(.1875,.25,uv.y))).rgb;a=t*t;met=0.;cc=.5;fin=vec3(-1);if(pl>-.006)a=vec3(.02);}else a*=mix(.55,1.,smoothstep(0.,.014,pl));}}
  if(l.z<-1.60&&nl.z<.35){vec2 p=vec2(ax,l.y);float td=max(pg(p,TL)-.010,(l.z+1.74)*.6);
   if(td<0.&&l.z<-1.70){skip=true;vec3 iw=normalize(vec3(-sign(l.x)*.30,0.,1.));float t=.038/max(dot(vd,iw),.30);vec3 q=l+vd*t;vec2 qp=vec2(q.x*sign(l.x),q.y);vec2 pr=vec2(sin(q.x*420.),sin(q.y*420.));vec3 rn=normalize(vec3(pr*.35,-1.));vec3 e=env(W(reflect(vd,rn)),3.5);vec3 c=vec3(.42,.012,.010)*(e*.75+.05);
     em+=vec3(1.,.035,.02)*uLights*.30*(.6+.4*pr.x*pr.y);
     for(int i=0;i<3;i++){vec2 ce=i==0?vec2(.690,.872):i==1?vec2(.612,.765):vec2(.728,.768);float r=i==0?.062:.040;float L=length(qp-ce);if(L<r){vec3 nb=normalize(vec3((qp-ce)*-14.,-.9));vec3 e2=env(W(reflect(vd,nb)),2.)*.8+.03;vec3 tc=i==0?vec3(.62,.02,.015):i==1?vec3(.72):vec3(.80,.28,.03);c=tc*e2*(.75+.35*sin(L*620.));float gw=exp(-L*L/(r*r*.35));if(i==0)em+=vec3(1.,.05,.03)*uBrake*(gw*7.+1.6);if(i==1)em+=vec3(1.)*uRev*gw*4.;}else if(L<r+.005)c*=.35;}
     em+=vec3(1.,.04,.02)*uBrake*.5;vec3 nn=normalize(vNL);float F=.05+.95*pow(1.-max(dot(-vd,nn),0.),5.);c=mix(c,env(W(reflect(vd,nn)),0.),F);c=mix(c,vec3(.008),smoothstep(-.006-aw,-.003,td));fin=c;}
   else a*=1.-.8*smoothstep(.006,.001,td);
   if(l.z<-1.88){vec2 pq=vec2(l.x,l.y-.712);float rc=bx(pq,vec2(.245,.066))-.012;if(rc<0.){ao*=mix(.45,.8,smoothstep(.07,-.07,pq.y));a*=.8;}
     float pl=bx(pq,vec2(.196,.058))-.004;if(pl<0.){skip=true;vec2 uv=vec2(-pq.x/.4+.5,.5-pq.y/.124);vec3 t=texture(uAtlas,vec2(mix(.5,.75,uv.x),mix(.1875,.25,uv.y))).rgb;a=t*t;met=0.;cc=.4;em+=a*uLights*(.25+uNight*.5);if(pl>-.006)a=vec3(.02);}
     float cr=bx(vec2(l.x,l.y-.812),vec2(.235,.004))-.007;if(cr<0.){skip=true;vec3 nb=normalize(vec3(0.,(l.y-.812)*80.,-1.));fin=env(W(reflect(vd,nb)),1.)*.75+.01;}
     float rf=bx(vec2(ax-.62,l.y-.365),vec2(.055,.008))-.006;if(rf<0.){skip=true;fin=vec3(.45,.01,.008)*(env(W(reflect(vd,normalize(vec3(sin(l.x*500.)*.4,sin(l.y*500.)*.4,-1.)))),3.)+.05);}}}
 }else if(m==11){a=uPaint;met=1.;cc=1.;if(uKit>.5&&nl.y>.5)a=rali(l,nl,false,a,aw);float t=(l.y-.935)/.47;
  if(!gl_FrontFacing){a=vec3(.30);met=0.;cc=0.;inside=true;}
  float e=1.,hwd=mix(.745,.575,t);if(side)e=pg(vec2(l.z,l.y),WN)-.018;else if(l.z>.28)e=max(ax-(hwd-.052),max(.950-l.y,l.y-1.385));else if(l.z<-.86)e=max(ax-(hwd-.060),max(1.012-l.y,l.y-1.372));
  float pil=side?min(abs(l.z+.185-t*.03)-.034,abs(l.z+.895-t*.13)-.010):1.;bool bl=e<.013||(side&&pil<0.&&e<.0);glass=e<0.&&pil>0.;
  if(glass&&!side&&(e>-.022||(l.z>0.&&length(vec2(l.x,l.y-1.35))<.06)))  {glass=false;bl=true;}
  if(gl_FrontFacing==false&&bl)a=vec3(.02);
  if(glass){if(uGlass<.5)discard;}else if(gpass)discard;
  if(!glass&&gl_FrontFacing){if(bl){a=vec3(.012);met=0.;cc=.6;skip=true;}else{ao*=mix(.55,1.,smoothstep(.013,.030,e));if(side){float dl=abs(e-.040);a*=1.-.8*smoothstep(.0035+aw,.001,dl)*step(-.99+t*.1,l.z);}
    else if(l.z<.28&&l.z>-.86){float ch=abs(ax-.500);a*=1.-.75*smoothstep(.007,.003,ch);nl=normalize(nl+vec3(sign(l.x)*sign(ax-.5)*.25*smoothstep(.014,.004,ch),0.,0.));}}}
 }else if(m==14){a=vC.rgb*uPaint;met=1.;cc=1.;if(vC.b<.3){a=vec3(.80,.24,.02);met=0.;}}
 else if(m==18){vec3 r=reflect(vd,normalize(vec3(-sign(l.x)*(uIn>.5?.215:.10)+(l.x-sign(l.x)*.88)*.6,.073+(l.y-1.)*.5,-1.)));fin=(uIn>.5?mirror(W(r)):env(W(r),.5))*.82;skip=true;float e=bx(vec2(ax-.8835,l.y-1.0045),vec2(.058,.036))-.010;if(e>0.)fin=vec3(.015)*light(vP,vN);}
 else if(m==20){met=1.;cc=0.;a=vC.rgb*vC.rgb*.78;rough=3.;if(uKit>.5&&vC.r>.7)a=uRim*uRim*.9;ao=smoothstep(-.03,.06,l.x)*.7+.3;if(vT.x>0.&&l.x<-.005&&l.x>-.02){float r=length(l.yz);rough=3.5;nl=normalize(vec3(1.,sin(r*1900.)*l.yz/r*.12));}}
 else if(m==19){float an=atan(l.z,l.y),r=length(l.yz);cc=.12;a=vec3(.017);if(r>.284){float tr=step(.42,fract(an*20.+abs(l.x)*16.));float gv=smoothstep(.0045,.003,min(abs(abs(l.x)-.016),abs(abs(l.x)-.050)));a*=(1.-.75*gv)*mix(.45,1.,max(tr,step(abs(l.x),.05)));}else{nl=normalize(nl+vec3(0.,l.yz/r)*(sin(r*900.)*.16));a*=.85+.5*smoothstep(.0015,.0,abs(r-.247))+.5*smoothstep(.0015,.0,abs(r-.262));}a+=.012*textureLod(uNoise,vec2(an,r*3.),0.).g*smoothstep(.27,.2935,r);}
 else if(m==13){float r=length(vT),an=atan(vT.y,vT.x);float sp=abs(fract(an/6.2831853*8.)-.5)*2.;met=1.;rough=3.;a=vec3(.6);if(r<.88&&r>.24&&sp<.5){a=vec3(.02);met=0.;}}
 else if(m==21){cc=1.;vec3 d=normalize(l-vec3(.36,1.185,-.235));float vz=bx(vec2(atan(d.x,d.z),d.y-.02),vec2(1.05,.20))-.10;a=vec3(.80,.81,.82);if(abs(d.x)<.16&&d.y>.1)a=vec3(.03,.10,.40);if(vz<.05)a=vec3(.02);if(vz<0.){a=vec3(.008);F0=.10;}}
 else if(m==12||m==27){vec3 w=abs(nl);w/=w.x+w.y+w.z;float sc=m==27?0.:1.;if(m==12){vec3 q=l*21.;float g=texture(uNoise,q.zy).g*w.x+texture(uNoise,q.xz).g*w.y+texture(uNoise,q.xy).g*w.z;a*=.88+.22*g;if(uNear>.5)nl=bumpN(l,nl,g*.00085*clamp(.0025/aw,0.,1.),1.);cc=inside?.16:.25;}
  else{vec2 q=(w.x>.5?l.zy:w.y>.5?l.xz:l.xy)*420.;float g=sin(q.x)*sin(q.y);float fd=clamp(.0012/aw,0.,1.);float big=texture(uNoise,(w.x>.5?l.zy:w.y>.5?l.xz:l.xy)*2.2).r;a*=.82+.20*g*fd+.32*(big-.5);cc=0.;}
  if(inside){ao=mix(.34,1.,smoothstep(.50,.93,l.y))*mix(.55,1.,smoothstep(-.9,.25,l.z));}}
 else if(m==30){a=vec3(.010,.013,.014);cc=1.;F0=.06;}
 else if(m==31){a=vec3(.55);cc=1.;em=vC.rgb*uLights*2.6;}
 else if(m==32){a=vec3(.35,.012,.010);cc=1.;em=vC.rgb*(uLights*.35+uBrake*2.6);}
 else if(m==33){cc=.9;}
 else if(m==34){em=vC.rgb*step(.35,fract(l.x*13.))*step(.3,fract(l.y*22.))*1.4;a=vec3(.01);}
 else if(m==37){a=uDec;met=.6;cc=1.;}
 else if(m==38){a=uDec*.35;cc=.8;vec4 t=cel(vec4(0.,.875,.5,.03125),vec2(vT.x,1.-vT.y));a=mix(a,vec3(.90),t.a);em=vec3(.9)*t.a*uNight*.25;}
 else if(m==35){float R=length(vT);vec3 nb=normalize(vec3(-vT*1.35,.75));vec3 c=env(W(reflect(vd,nb)),1.2)*.85+.02;float rb=.82+.18*sin(vT.x*46.);c*=rb;float gw=exp(-R*R*3.2);em=vec3(1.,.95,.84)*uLights*(gw*7.5*rb+.8);float F=.05+.95*pow(1.-max(-dot(vd,nl),0.),5.);fin=mix(c,env(W(reflect(vd,nl)),0.),F);if(R>.93)fin=vec3(.02);if(dot(vd,nl)>0.){fin=vec3(.018);em=vec3(0.);}skip=true;}
 else if(m==36){float i=floor(vT.x*10.),f=fract(vT.x*10.);float on=step(i/10.*.42+.56,uRPM*1.0);vec3 cl=i<4.?vec3(.1,1.,.25):i<7.?vec3(1.,.65,.05):vec3(1.,.06,.04);a=vec3(.01);float dt2=S(.05,length(vec2(f-.5,(vT.y-.5)*.8))-.33);em=cl*dt2*mix(.03,1.7,on);}
 else if(m==39){float R=length(vT),an=atan(-vT.x,-vT.y);an=an<0.?an+6.28318:an;float t=(an-.75)/4.78;a=vec3(.008);if(R>.72&&R<.90&&t>0.&&t<1.){float k=fract(t*6.+.5)-.5;em=(t>.78?vec3(1.,.08,.03):vec3(.9,.94,1.))*S(.02,abs(k)-.045)*.5;}float ta=.75+clamp(uBoost,0.,1.)*4.3;vec2 dr=vec2(-sin(ta),-cos(ta));float al=dot(vT,dr),ac=abs(dot(vT,vec2(-dr.y,dr.x)));em=mix(em,vec3(1.3,.30,.04),S(.03,ac-.045*(1.-al*.6))*step(-.12,al)*step(al,.74));if(R>.93)em+=vec3(.25);cc=.4;}
 else if(m==40){cc=1.;vec3 d=normalize(l-vec3(-.36,1.185,-.235));float vz=bx(vec2(atan(d.x,d.z),d.y-.02),vec2(1.05,.20))-.10;a=uDec2;if(abs(d.x)<.16&&d.y>.1)a=vec3(.8);if(vz<.05)a=vec3(.02);if(vz<0.){a=vec3(.008);F0=.10;}}
 else if(m==29){vec4 t=texture(uDash,vT);a=t.rgb*t.rgb;cc=.35;float lit=smoothstep(.42,.75,max(t.g,t.b));em=a*lit*(.25+.85*uNight);if(inside)ao=.75;if(uIn>1.5)em*=.3;}
 else if(m==22){o=vec4(tone(vC.rgb*(.35+.8*uNight)*(uIn>1.5?.3:1.)).rgb,uIn>.5&&uIn<1.5?0.:.3);return;}
 else if(m==16){vec3 t=texture(uDash,vec2(mix(0.,640./1024.,vT.x),mix(0.,197./512.,vT.y))).rgb;t*=t;a=t*.35;em=t*(.40+.55*uNight);vec2 q=vT*2.-1.;q.x*=3.25;q.y=-q.y;q.y=-q.y;
  for(int i=0;i<4;i++){vec2 c=i==0?vec2(-1.36,0.):i==1?vec2(1.36,0.):i==2?vec2(-.17,-.42):vec2(.17,-.42);bool big=i<2;vec2 p=q-c;float R=big?1.:.36;p/=R;float r=length(p),px=fwidth(p.x)*1.1+.004;float val=i==0?uRPM:i==1?uKMH/220.:i==2?.55:.72;float ta=big?.75+val*4.78:2.1+val*2.08;vec2 dr=vec2(-sin(ta),cos(ta));float al=dot(p,dr),ac=abs(dot(p,vec2(-dr.y,dr.x)));float nd=S(px,ac-(big?.020:.045)*(1.-al*.7))*step(-.14,al)*step(al,big?.72:.8);a=mix(a,vec3(.5,.06,.01),nd);em=mix(em,vec3(1.1,.20,.03),nd);float hub=S(px,r-(big?.11:.16));a=mix(a,vec3(.02),hub);em=mix(em,vec3(.004),hub);}cc=.30;if(uIn>1.5)em*=.25;ao=.9;}
 else if(m==17){vec3 mn=normalize(vec3(.31+l.x*.15,-.120+(l.y-1.287)*.25,-1.));vec3 mc=mirror(W(reflect(vd,mn)))*.80;o=vec4(tone(mc).rgb,uIn>1.5?.3:0.);return;}
 // barro: sobe das rodas e das saias conforme a corrida
float mdk=0.;if(uMud>.01&&!inside&&!glass&&uGlass!=1.&&m!=16&&m!=17&&m!=18&&m!=22&&m!=29&&m!=36&&m!=39&&m!=21&&m!=40&&m!=27&&!(m==11&&!gl_FrontFacing)){vec3 wn=abs(vNL);vec2 mu=wn.x>.6?l.zy:wn.y>.6?l.xz:l.xy;float nz=texture(uNoise,mu*.42+.13).r*.50+texture(uNoise,mu*1.3).b*.30+texture(uNoise,mu*5.1).g*.20;float wz=exp(-pow((l.z+1.75)/.55,2.))*.55+exp(-pow((l.z-.72)/.30,2.))*.35;float lev=uMud*(smoothstep(1.02,.12,l.y)*1.05+wz*smoothstep(1.15,.3,l.y)+(m==20||m==19?.35:0.))-(wn.y>.6&&vNL.y>0.?.18:0.);float th=1.-lev*.78;mdk=smoothstep(th-.02,th+.05,nz);float fine2=smoothstep(th-.22,th,nz)*.45;float k2=max(mdk,fine2);if(k2>.01){vec3 mc=vec3(.150,.050,.024)*(.55+.8*texture(uNoise,mu*7.3).g);if(uNear>.5&&m!=19)nl=bumpN(l,nl,mdk*.004+texture(uNoise,mu*9.).g*mdk*.002,1.);if(fin.x>=0.){fin=mix(fin,mc*light(vP,normalize(vN)),k2*.72);em*=1.-.45*k2;}else{a=mix(a,mc,k2);met*=1.-k2;cc=mix(cc,.10,k2);}}}
 // gotas de chuva sobre a lataria e os vidros
 float dist=length(vP-uCam);vec3 ns=nl;float bk=0.;if(uNear>.5&&(m==10||m==11||m==14||m==37)&&!inside&&mdk<.4&&dist<11.&&!(m==10&&l.y<.24)){vec3 an=abs(vNL);vec2 uv=an.y>.6?l.xz:an.x>.6?l.zy:l.xy;vec4 b=beads(uv*40.);vec4 b2=beads(uv*88.+7.3);if(b.z<.05){b=b2;b.xy*=.8;}float fd=smoothstep(11.,4.,dist);bk=b.z*fd;vec3 T=an.y>.6?vec3(b.x,0.,b.y):an.x>.6?vec3(0.,b.y,b.x):vec3(b.xy,0.);ns=normalize(nl+T*.42*bk);}
 vec3 n=normalize(W(nl)),nw=normalize(W(ns));vec3 L=inside?lightS(vP,n,mix(.80,1.,shadow(vP,n))):light(vP,n);if(inside){float dk=uIn>1.5?.30:.92;float opn=smoothstep(-.5,1.,dot(nl,normalize(vec3(0.,.75,.55))));L=L*dk*mix(.40,1.30,opn)*(.50+.55*smoothstep(-.6,1.,l.z))+uHor*.055*dk+vec3(.010);}
 float nv=max(dot(nw,v),0.),fr=pow(1.-nv,5.);vec3 r=reflect(-v,nw);vec3 c;
 if(glass){float F=.055+.945*fr;vec3 e=env(r,bk*1.5);float al=side?.34:.30;if(!side&&l.z>0.)al=mix(al,.72,smoothstep(1.335,1.375,l.y));if(l.z<-.86&&!side)al=max(al,.75*smoothstep(.0022+aw,.0005,abs(fract(l.y*30.)-.5)/30.));if(uGlass>1.5)al=1.;float A=mix(al,1.,F);c=e*F+vec3(.008,.012,.011)*L*al+uSunC*pow(max(dot(r,uSun),0.),400.)*2.;
   if(l.z<-.86&&!side&&bx(vec2(l.x,l.y-1.345),vec2(.11,.010))<0.){c+=vec3(1.,.04,.02)*uBrake*3.;A=1.;}c+=bk*F*.3*uHor;vec3 q=tone(fog(c/A,vP)).rgb;if(uGlass>1.5)o=vec4(q,.3);else o=vec4(q*A,A);return;}
 if(fin.x>=0.)c=fin;else if(met>.5){float fl=textureLod(uNoise,l.zy*23.+l.x*9.,0.).a-.5;vec3 rr=normalize(r+W(vec3(fl,fl*.7,-fl))*.05*uNear);c=a*L*.36*ao+a*env(rr,rough)*(.88+fl*.18*uNear)*ao*.80;c+=a*uSunC*pow(max(dot(rr,uSun),0.),14.)*.55*ao;if(cc>0.){float F=.045+.955*fr;c=mix(c,env(r,bk*1.2),F*mix(.5,1.,ao)*cc);c+=uSunC*pow(max(dot(r,uSun),0.),380.)*2.2*cc;}}
 else{float F=F0+(1.-F0)*fr;c=a*L*ao;c=mix(c,env(r,mix(6.,1.,cc))*(inside?.30:1.),F*cc);c+=uSunC*pow(max(dot(r,uSun),0.),120.)*cc*.6;}
 c+=em;if(uGhost>0.)c=mix(c,vec3(.2,.65,1.),.6);c=fog(c,vP);o=vec4(tone(c).rgb,(uIn>.5&&uIn<1.5&&m!=10)?0.:.3);}`;

// arte do painel: mostradores com números, rádio e comandos do ar
function makeDash(){const c=document.createElement('canvas'),K=opt.q>=2?2:1;c.width=1024*K;c.height=512*K;const g=c.getContext('2d');g.scale(K,K);g.fillStyle='#050608';g.fillRect(0,0,1024,512);const F='"Saira Condensed","Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';const H=197,U=H/2,X=x=>320+x*U,Y=y=>H/2+y*U;
 const dial=(cx,cy,R,a0,a1,n,sub,lab,red,fs)=>{const G0=g.createRadialGradient(X(cx),Y(cy),2,X(cx),Y(cy),R*U);G0.addColorStop(0,'#171a1f');G0.addColorStop(1,'#08090b');g.fillStyle=G0;g.beginPath();g.arc(X(cx),Y(cy),R*U*.94,0,7);g.fill();for(let i=0;i<=n*sub;i++){const t=i/(n*sub),a=a0+t*(a1-a0),mj=i%sub==0,dx=-Math.sin(a),dy=Math.cos(a),r0=R*(mj?.74:.81),r1=R*.89;g.strokeStyle=red&&t>=red?'#ff3a24':'#eef3f7';g.lineWidth=mj?2.4:1.1;g.beginPath();g.moveTo(X(cx+dx*r0),Y(cy+dy*r0));g.lineTo(X(cx+dx*r1),Y(cy+dy*r1));g.stroke();if(mj&&lab){g.fillStyle=red&&t>=red?'#ff5a40':'#f2f6fa';g.font='700 '+fs+'px '+F;const L=lab(i/sub);if(L!=='')g.fillText(L,X(cx+dx*R*.57),Y(cy+dy*R*.57))}}};
 dial(-1.36,0,1,.75,5.53,7,4,i=>i,.857,18);dial(1.36,0,1,.75,5.53,11,2,i=>i%2?'':i*20,0,15);dial(-.17,-.42+0,.36,2.1,4.18,2,2,null,0,8);dial(.17,-.42,.36,2.1,4.18,2,2,null,0,8);
 g.fillStyle='#aab4bd';g.font='600 9px '+F;g.fillText('x1000/min',X(-1.36),Y(.36));g.fillText('km/h',X(1.36),Y(.36));g.font='700 9px '+F;g.fillText('°C',X(-.17),Y(-.18));g.fillText('E   F',X(.17),Y(-.18));
 g.fillStyle='#20382f';g.fillRect(X(-.30),Y(.28),.60*U,.34*U);g.fillStyle='#8ff0c4';g.font='700 13px "Courier New",monospace';g.fillText('087 451',X(0),Y(.38));g.font='600 10px "Courier New",monospace';g.fillText('20.03 km',X(0),Y(.53));for(const[x,c1]of[[-.32,'#1d5f33'],[-.16,'#5f1a14'],[0,'#6a4c10'],[.16,'#5f1a14'],[.32,'#15406a']]){g.fillStyle=c1;g.beginPath();g.arc(X(x),Y(.80),4,0,7);g.fill()}
 // rádio
 g.fillStyle='#0c0d0f';g.fillRect(640,0,384,160);g.fillStyle='#0f2f2b';g.fillRect(740,26,184,60);g.fillStyle='#7df2d8';g.font='700 34px "Courier New",monospace';g.fillText('FM 98.7',832,57);g.fillStyle='#1b1d21';g.fillRect(740,8,184,11);for(let i=0;i<6;i++){g.fillStyle='#24272c';g.fillRect(712+i*41,104,35,34);g.fillStyle='#dfe6ea';g.font='700 18px '+F;g.fillText(i+1,729+i*41,122)}
 // ar e ventilação
 g.fillStyle='#17191c';g.fillRect(640,160,384,140);for(let i=0;i<3;i++){const x=704+i*128,y=232;for(let k=0;k<=10;k++){const a=2.5+k/10*4.4,q=k/10;g.strokeStyle=i==0?`rgb(${60+q*195|0},${120-q*60|0},${255-q*215|0})`:'#e9eef2';g.lineWidth=3;g.beginPath();g.moveTo(x+Math.cos(a)*47,y+Math.sin(a)*47);g.lineTo(x+Math.cos(a)*55,y+Math.sin(a)*55);g.stroke()}g.fillStyle='#0b0c0e';g.beginPath();g.arc(x,y,42,0,7);g.fill()}
 return texture(c,0,0,{mip:1,aniso:1,clamp:1})}
