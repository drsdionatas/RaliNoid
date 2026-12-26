// Sedã compacto prata 2003 (modelado por código) e a física de tração dianteira no molhado.
'use strict';
const CAR={WB:[1.27,-1.20],TR:.695,R:.292,paints:[[.40,.415,.43],[.03,.03,.035],[.55,.55,.53],[.32,.02,.02],[.05,.09,.22],[.72,.72,.70],[.16,.17,.18]]};
CAR.build=()=>{const B=new Mesh;
 const loft=(M,rows,c,m)=>{const k=M.nv;let s=0;const t=new Mesh;t.grid(rows,c,m,1);for(let i=0;i<t.nv;i++)s+=t.n[i*3]*t.p[i*3]+t.n[i*3+1]*(t.p[i*3+1]-.6);M.grid(rows,c,m,s<0?-1:1)};
 const mir=h=>[...h.map(p=>[p[0],p[1],p[2]]),...h.slice(0,-1).reverse().map(p=>[-p[0],p[1],p[2]])];
 // carroceria: estações [z, meia largura, altura]
 const ST=[[2.075,.60,.615],[2.05,.68,.655],[1.98,.742,.70],[1.86,.782,.745],[1.66,.808,.797],[1.4,.82,.845],[1.1,.822,.893],[.95,.822,.922],[.7,.822,.948],[.3,.822,.955],[-.3,.822,.965],[-.9,.822,.975],[-1.3,.82,.986],[-1.6,.812,.996],[-1.84,.795,.99],[-1.97,.765,.965],[-2.045,.72,.915],[-2.075,.66,.83]],F=[0,.09,.27,.47,.66,.88,.975,1.008,1.018],X=[.90,.965,.992,1,.992,.962,.895,.6,0];
 const sh=(z,y)=>{const r=sstep(1.45,2.0,z),q=sstep(-1.6,-2.0,z);return z-r*(Math.max(0,y-.56)*.62+Math.max(0,.33-y)*.35)+r*.05*(1-sstep(.50,.60,y))-q*.07*(1-sstep(.52,.62,y))+q*Math.max(0,.33-y)*.35+q*Math.max(0,y-.62)*.16};
 const rows=ST.map(([z,w,h])=>mir(F.map((f,i)=>{const y=mix(.17,h,f);return[w*X[i],y,sh(z,y)]})));loft(B,rows,[1,1,1],10);
 for(const[r,s]of[[rows[0],1],[rows[rows.length-1],-1]]){const n=r.length;for(let i=0;i<(n-1)/2;i++)B.quad(r[i],r[n-1-i],r[n-2-i],r[i+1],[0,.05,s],[1,1,1],10)}
 B.quad([.72,.18,1.95],[-.72,.18,1.95],[-.72,.18,-1.95],[.72,.18,-1.95],[0,-1,0],[.1,.1,.1],12);
 // cabine
 const hw=y=>mix(.735,.565,clamp((y-.94)/.45,0,1)),GS=[1.0,.86,.7,.54,.38,.27,.20,.12,0,-.25,-.55,-.74,-.82,-.92,-1.05,-1.2,-1.32,-1.42],yr=z=>z>.2?mix(.945,1.385,(1-z)/.8):z>-.78?1.385+.03*Math.sin((.2-z)/.98*PI):mix(1.385,.985,(-.78-z)/.64);
 loft(B,GS.map(z=>{const h=yr(z),k=clamp((h-.95)/.3,0,1);return mir([[hw(.92),.92,z],...[.25,.5,.75].map(t=>{const y=mix(.92,h-.035,t);return[hw(y),y,z]}),[hw(h-.035),h-.035,z],[hw(h)-.04,h-.006,z],[hw(h)*.6,h+.010*k,z],[0,h+.017*k,z]])}),[1,1,1],11);
 // caixas de roda, retrovisores, escapamento, antena
 for(const z of CAR.WB)for(const s of[1,-1]){const c=[.03,.03,.03];const k=B.nv;for(let i=0;i<=16;i++){const a=i/16*2*PI,q=[0,-Math.cos(a),-Math.sin(a)];for(const x of[.52,.80])B.v([s*x,.292+Math.cos(a)*.362,z+Math.sin(a)*.362],q,c,12)}for(let i=0;i<16;i++){const q=k+i*2;B.tri(q,q+1,q+3);B.tri(q,q+3,q+2)}const e=B.v([s*.52,.292,z],[s,0,0],c,12);for(let i=0;i<=16;i++){const a=i/16*2*PI;B.v([s*.52,.292+Math.cos(a)*.37,z+Math.sin(a)*.37],[s,0,0],c,12)}for(let i=0;i<16;i++)B.tri(e,e+1+i,e+2+i)}
 for(const s of[1,-1]){const r=[];for(let i=0;i<=8;i++){const a=i/8*PI,q=[];for(let j=0;j<=12;j++){const b=j/12*2*PI,p=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);q.push([s*(.855+p(Math.cos(a),.7)*.095),1.0+p(Math.sin(a)*Math.cos(b),.7)*.068,.70+p(Math.sin(a)*Math.sin(b),.7)*.062])}r.push(q)}const M=new Mesh;M.grid(r,[.8,.8,.8],14,1);let q=0;for(let i=0;i<M.nv;i++)q+=M.n[i*3]*(M.p[i*3]-s*.855);B.grid(r,[.8,.8,.8],14,q<0?-1:1);B.quad([s*.78,.95,.637],[s*.93,.95,.637],[s*.93,1.05,.637],[s*.78,1.05,.637],[0,0,-1],[.4,.44,.46],12);B.box([s*.76,.965,.72],[.05,0,0],[0,.018,0],[0,0,.03],[.1,.1,.1],12)}
 B.tube([-.42,.215,-1.95],[-.42,.215,-2.17],.026,.026,8,[.5,.5,.5],12);B.tube([0,1.40,.12],[0,1.72,-.16],.006,.003,4,[.05,.05,.05],12);
 CAR.body=B.upload();
 // roda
 const Q=new Mesh,pr=[[.60,.19],[.605,.27],[.625,.290],[.70,.293],[.765,.290],[.785,.272],[.788,.225],[.77,.205]],rr=pr.map(([x,r])=>{const o=[];for(let j=0;j<=24;j++){const a=j/24*2*PI;o.push([x-.695,Math.cos(a)*r,Math.sin(a)*r])}return o});{const t=new Mesh;t.grid(rr,[1,1,1],12,1);let s=0;for(let i=0;i<t.nv;i++)s+=t.n[i*3+1]*t.p[i*3+1]+t.n[i*3+2]*t.p[i*3+2];Q.grid(rr,[.17,.17,.175],12,s<0?-1:1)}
 const c0=Q.v([.055,0,0],[1,0,0],[1,1,1],13,0,0);for(let j=0;j<=24;j++){const a=j/24*2*PI;Q.v([.078,Math.cos(a)*.21,Math.sin(a)*.21],[1,0,0],[1,1,1],13,Math.sin(a),Math.cos(a))}for(let j=0;j<24;j++)Q.tri(c0,c0+1+j,c0+2+j);CAR.wheel=Q.upload();
 // interior (motorista à esquerda = +x)
 const I=new Mesh,D=[.46,.46,.48],bx=(c,x,y,z,col,m=12)=>I.box(c,[x,0,0],[0,y,0],[0,0,z],col,m,false);
 {const pf=[[1.0,.925],[.86,.945],[.70,.945],[.60,.925],[.555,.885],[.55,.78],[.60,.62],[.66,.42]],r=[];for(let i=0;i<=12;i++){const x=(i/6-1)*.735;r.push(pf.map(([z,y])=>[x,y+.02*Math.exp(-Math.pow((x-.36)/.2,2))*(z<.75&&z>.55?1:0),z-.05*Math.exp(-Math.pow(x/.17,2))*(z<.7?1:0)]))}const t=new Mesh;t.grid(r,D,12,1);let s=0;for(let i=0;i<t.nv;i++)s+=t.n[i*3+1]*.3-t.n[i*3+2];I.grid(r,D,12,s<0?-1:1)}
 for(const x of[-.18,.18])I.quad([.36+x-.0,.835,.525],[.36+x-.0,.835,.535],[.36+x,.955,.535],[.36+x,.955,.525],[Math.sign(-x),0,0],D,12);
 bx([.36,.968,.60],.20,.012,.10,[.28,.28,.30]);I.quad([.53,.845,.520],[.19,.845,.520],[.19,.952,.532],[.53,.952,.532],[0,0,-1],[1,1,1],16,[0,1,1,1,1,0,0,0]);
 bx([0,.79,.50],.105,.028,.012,[.12,.12,.13]);bx([0,.79,.487],.05,.012,.003,[.2,.55,.35]);for(const x of[-.055,.055])bx([x,.865,.50],.045,.028,.012,[.08,.08,.08]);for(const x of[-.66,.66])bx([x,.87,.535],.05,.032,.012,[.08,.08,.08]);for(let i=0;i<3;i++)I.tube([-.065+i*.065,.70,.53],[-.065+i*.065,.70,.495],.022,.018,10,[.5,.5,.52],12,true);bx([0,.55,.35],.10,.09,.35,[.26,.26,.28]);I.tube([0,.62,.18],[.01,.76,.14],.012,.012,6,[.1,.1,.1],12);bx([.01,.785,.135],.024,.032,.024,[.16,.16,.17]);
 for(const s of[1,-1]){bx([s*.745,.72,-.1],.03,.215,.95,[.38,.37,.36]);bx([s*.70,.70,-.15],.03,.03,.25,[.3,.3,.31]);const a=[s*.725,.93,.955],b=[s*.560,1.378,.195],d=V.mul(V.sub(b,a),.5),n=V.norm(V.cross(d,[0,0,1]));I.box(V.mul(V.add(a,b),.5),V.mul(V.norm(V.cross(d,[s*.5,.3,.8])),.030),d,V.mul(n,.026),[.40,.39,.37],12,false);bx([s*.565,1.365,-.3],.035,.022,.52,[.62,.60,.56]);bx([s*.63,1.15,-.24],.035,.24,.045,[.4,.39,.37])}
 I.quad([.6,1.372,.21],[-.6,1.372,.21],[-.6,1.385,-1],[.6,1.385,-1],[0,-1,0],[.66,.64,.60],12);bx([0,1.372,.20],.57,.020,.035,[.5,.48,.45]);bx([0,1.285,.30],.115,.032,.012,[.1,.1,.1]);I.quad([.105,1.262,.285],[-.105,1.262,.285],[-.105,1.310,.285],[.105,1.310,.285],[-.25,.05,-1],[1,1,1],17);I.tube([0,1.31,.30],[0,1.37,.24],.008,.008,5,[.1,.1,.1],12);
 CAR.inner=I.upload();
 // volante com luvas
 const S=new Mesh,tr=[];for(let i=0;i<=32;i++){const a=i/32*2*PI,o=[];for(let j=0;j<=8;j++){const b=j/8*2*PI,r=.182+Math.cos(b)*.0145;o.push([Math.sin(a)*r,Math.cos(a)*r,Math.sin(b)*.0145])}tr.push(o)}{let t=new Mesh;t.grid(tr,D,12,1);const out=t.n[0]*t.p[0]+t.n[1]*(t.p[1]-.182);S.grid(tr,[.16,.16,.17],12,out<0?-1:1)}
 S.box([0,.183,0],[.024,0,0],[0,.017,0],[0,0,.017],[.98,.76,.10],12,false);for(const a of[PI/2,-PI/2,PI]){const d=[Math.sin(a),Math.cos(a),0];S.box([d[0]*.10,d[1]*.10,.012],V.mul(d,.08),[-d[1]*.02,d[0]*.02,0],[0,0,.006],[.3,.3,.32],12,false)}S.tube([0,0,.03],[0,0,-.018],.052,.058,16,[.2,.2,.21],12,true);
 for(const s of[1,-1]){const a=s*1.25,c=[Math.sin(a)*.186,Math.cos(a)*.186,0],d=[Math.sin(a),Math.cos(a),0],t=[d[1],-d[0],0];const r=[];for(let i=0;i<=6;i++){const u=i/6*PI,q=[];for(let j=0;j<=10;j++){const b=j/10*2*PI;const A=Math.cos(u)*.048,Bb=Math.sin(u)*Math.cos(b)*.030,Cc=Math.sin(u)*Math.sin(b)*.030-.006;q.push([c[0]+t[0]*A+d[0]*Bb,c[1]+t[1]*A+d[1]*Bb,Cc])}r.push(q)}const T=new Mesh;T.grid(r,D,12,1);let k=0;for(let i=0;i<T.nv;i++)k+=(T.p[i*3+2]+.006)*T.n[i*3+2];S.grid(r,[.86,.86,.84],12,k<0?-1:1);for(let f=0;f<4;f++){const e=(f-1.5)*.021,p=V.add(c,V.mul(t,e));S.tube(V.add(p,[d[0]*.022,d[1]*.022,.004]),V.add(p,[-d[0]*.012,-d[1]*.012,.030]),.0105,.009,6,[.80,.80,.78],12,true)}}
 CAR.steer=S.upload();
 const A=new Mesh;A.tube([0,0,0],[0,0,1],.058,.036,10,[.20,.25,.38],12);A.tube([0,0,.9],[0,0,1.02],.040,.038,10,[.86,.2,.14],12);CAR.arm=A.upload();
 const Wp=new Mesh;Wp.tube([0,0,0],[.56,0,0],.007,.004,5,[.05,.05,.05],12);Wp.box([.36,.0,-.006],[.25,0,0],[0,.007,0],[0,0,.006],[.04,.04,.04],12,false);CAR.wiper=Wp.upload()};
// ---- física
class Phys{constructor(){this.x=this.z=this.yaw=0;this.reset(0,0,0)}
 reset(x,z,yaw){Object.assign(this,{x,z,yaw,vx:0,vz:0,r:0,steer:0,thr:0,brk:0,hb:0,gear:1,rpm:900,y:hgt(x,z),vy:0,air:0,roll:0,pitch:0,rv:0,pv:0,spin:0,u:0,v:0,skid:0,hit:0,wet:0,splash:0,shift:0,up:[0,1,0],off:0,bump:0,rollG:0})}
 step(dt,inp,cols){const s=Math.sin(this.yaw),c=Math.cos(this.yaw),lx=c,lz=-s;let u=this.vx*s+this.vz*c,v=this.vx*lx+this.vz*lz;const au=Math.abs(u),sp=hyp(u,v);
  const mx=.60/(1+au*.052),want=inp.steer*mx+(inp.assist&&au>5?clamp(Math.atan2(v,au)*.45,-.25,.25):0);this.steer+=clamp(want-this.steer,-3.2*dt*(1-au*.006),3.2*dt*(1-au*.006));const d=this.steer;
  this.thr+=clamp(inp.gas-this.thr,-7*dt,5*dt);this.brk+=clamp(inp.brake-this.brk,-10*dt,7*dt);this.hb=inp.hand;
  const sd=W.sdf(this.x,this.z);this.off=sd;const pd=puddle(this.x,this.z)*(sd<0?1:.4);this.wet+=(pd-this.wet)*Math.min(1,dt*14);
  let mu=sd<.05?inp.mu:sd<2.6?inp.mu*.86:inp.mu*.60;mu*=1-.42*this.wet*sstep(9,26,sp);if(this.air>.04)mu=0;
  const m=1040,Iz=1520,a=1.02,b=1.45,g=9.81;const acc=this.acc||0;let Nf=m*g*(b-.52*acc/g*1)/(a+b),Nr=m*g-Nf;
  // motor 1.6 16V, câmbio de 5 marchas
  const G=[0,3.36,1.86,1.32,1.03,.82],fd=4.2;let rpm=Math.max(au/.29*G[this.gear]*fd*9.55,900+this.thr*1500);if(this.shift>0)this.shift-=dt;else if(rpm>5900&&this.gear<5&&this.thr>.1){this.gear++;this.shift=.20}else if(this.gear>1&&au/.29*G[this.gear-1]*fd*9.55<(this.thr>.8?4700:3300)){this.gear--;this.shift=.12}
  this.rpm+=(Math.min(rpm,6600)-this.rpm)*Math.min(1,dt*12);const tq=152*(1-Math.pow((this.rpm-4100)/5200,2))*1.62;let Fd=this.shift>0?0:this.thr*tq*G[this.gear]*fd/.29*.9;
  this.rev=0;let Fbf=0,Fbr=0;if(this.brk>.02){if(u>.6){Fbf=-this.brk*7600;Fbr=-this.brk*3300}else if(this.thr<.05){this.rev=1;Fd=-this.brk*2600*(1-sstep(5,9,-u))}}
  if(u<-.5&&this.thr>.05){Fbf=this.thr*7000}
  const lim=(F,N)=>clamp(F,-N,N);let Fxf=Fd+Fbf,Fxr=Fbr;const mf=mu*Nf,mr=mu*Nr*.97;const ws=Math.abs(Fxf)>mf*1.02;this.wspin=ws?Math.sign(Fxf):0;Fxf=lim(Fxf,mf*.96);if(this.hb&&au>.5)Fxr=-Math.sign(u)*mr*.62;Fxr=lim(Fxr,mr*.92);
  let Fyf,Fyr,sf=0,sr=0;const lo=sstep(1.5,5,au),dir=u<0?-1:1;
  sf=d*dir-Math.atan2(v+a*this.r,Math.max(au,1.2));sr=-Math.atan2(v-b*this.r,Math.max(au,1.2));const cv=(x,B)=>Math.sin(1.42*Math.atan(B*x));
  Fyf=Math.sqrt(Math.max(.04,1-Math.pow(Fxf/(mf+1),2)))*mf*cv(sf,9.5);Fyr=(this.hb?.42:Math.sqrt(Math.max(.05,1-Math.pow(Fxr/(mr+1),2))))*mr*cv(sr,11.5);
  const cd=Math.cos(d),sn=Math.sin(d);let ax=(Fxf*cd-Fyf*sn+Fxr)/m,ay=(Fyf*cd+Fxf*sn+Fyr)/m;const roll=(sd>2.6?.55:.13)+(sd>2.6?.035:.0)*au+this.wet*.06*au;ax-=(.0011*u*au*(1)+Math.sign(u)*Math.min(roll,au*2));ay-=v*.05;
  // inclinação do terreno
  const n=hN(this.x,this.z);ax+=g*(n[0]*s+n[2]*c)*.8;ay+=g*(n[0]*lx+n[2]*lz)*.8;
  this.acc=(this.acc||0)*.9+ax*.1;let rr=(a*(Fyf*cd+Fxf*sn)-b*Fyr)/Iz;
  let nu=u+(ax+v*this.r)*dt,nv=v+(ay-u*this.r)*dt;if(this.brk>.02&&u>0&&nu<0&&!this.rev)nu=0;if(this.hb&&au<.6)nu*=.9;
  this.r+=rr*dt;const kin=nu*Math.tan(d)/(a+b);this.r=mix(kin,this.r,lo);nv=mix(kin*b*.3,nv,lo);this.r*=1-dt*.35;
  this.yaw+=this.r*dt;const S=Math.sin(this.yaw),C=Math.cos(this.yaw);this.vx=nu*S+nv*C;this.vz=nu*C-nv*S;this.x+=this.vx*dt;this.z+=this.vz*dt;this.u=nu;this.v=nv;
  const lock=(this.hb&&au>2)||(this.brk>.7&&au>3&&Math.abs(Fbf)>mf);this.skid=mu?clamp((Math.max(Math.abs(sf)-.13,Math.abs(sr)-.12)*4+(ws?.35:0)+(lock?.5:0))*sstep(1.5,6,sp),0,1):0;this.splash=this.wet*sstep(5,16,sp);
  this.spin+=(this.hb?0:nu/.292+(ws?this.thr*14:0))*dt;
  // suspensão, lombadas e saltos
  const gy=hgt(this.x,this.z),fz=1.27,bf=W.bumpH(this.x+S*fz,this.z+C*fz),br=W.bumpH(this.x-S*1.2,this.z-C*1.2);const kerb=sd>0&&sd<.4?.05:0,rough=sd>2.6?(noiseR(this.x*.09,this.z*.09,1)-.5)*.10:(noiseR(this.x*.05,this.z*.05,1)-.5)*.018,tgt=gy+(bf+br)*.5+kerb+rough;
  const gv=(tgt-(this.ty??tgt))/dt;this.ty=tgt;this.vy-=g*dt;this.y+=this.vy*dt;if(this.y<=tgt){if(this.air>.18)this.land=clamp(-(this.vy-gv)*.4,0,1);this.air=0;this.y=tgt;this.vy=clamp(gv,-6,3.6)}else if(this.y<tgt+.035&&this.vy<.4){this.air=0;this.y=mix(this.y,tgt,.35);}else this.air+=dt;
  const tr=clamp(-ay*.0125,-.10,.10),tp=clamp(-ax*.0075,-.06,.05)-(bf-br)/2.47+(this.air>.05?.02:0);this.rv+=((tr-this.roll)*150-this.rv*13)*dt;this.pv+=((tp-this.pitch)*190-this.pv*14)*dt;this.roll+=this.rv*dt;this.pitch+=this.pv*dt;this.nrm=n;
  // colisões
  this.hit*=Math.exp(-dt*6);for(const H of cols){for(const k of[1.15,0,-1.15]){let px=this.x+S*k,pz=this.z+C*k;const R=.82;const L=H.get(Math.floor(px/CC)*4096+Math.floor(pz/CC));if(!L)continue;for(const o of L){if(o.off&&o.off())continue;const dx=px-o.x,dz=pz-o.z,A=dx*o.ux+dz*o.uz,Bq=-dx*o.uz+dz*o.ux,ca=clamp(A,-o.hx,o.hx),cb=clamp(Bq,-o.hz,o.hz);let ea=A-ca,eb=Bq-cb,D=hyp(ea,eb);if(D>=R)continue;let pen;if(D<1e-4){const qa=o.hx-Math.abs(A),qb=o.hz-Math.abs(Bq);if(qa<qb){ea=Math.sign(A)||1;eb=0;pen=qa+R}else{ea=0;eb=Math.sign(Bq)||1;pen=qb+R}}else{ea/=D;eb/=D;pen=R-D}
     const nx=ea*o.ux-eb*o.uz,nz=ea*o.uz+eb*o.ux;this.x+=nx*pen;this.z+=nz*pen;px+=nx*pen;pz+=nz*pen;const ox=S*k,oz=C*k,pvx=this.vx+this.r*oz,pvz=this.vz-this.r*ox,vn=pvx*nx+pvz*nz;if(vn<0){const rc=oz*nx-ox*nz,j=-(1.22)*vn/(1/m+rc*rc/Iz);this.vx+=nx*j/m;this.vz+=nz*j/m;this.r+=rc*j/Iz*.8;const tx=-nz,tz=nx,vt=this.vx*tx+this.vz*tz,f=clamp(vt,-.35*Math.abs(vn),.35*Math.abs(vn));this.vx-=tx*f;this.vz-=tz*f;this.r=clamp(this.r,-3,3);this.hit=Math.max(this.hit,clamp(-vn/9,0,1));if(o.knock)o.knock(this.vx,this.vz)}}}}
 }
 matrix(){const n=this.air>.05?[0,1,0]:(this.nrm||[0,1,0]);this.up=V.norm(V.add(V.mul(this.up,.8),V.mul(n,.2)));const f0=[Math.sin(this.yaw),0,Math.cos(this.yaw)];let y=this.up,x=V.norm(V.cross(y,f0)),z=V.cross(x,y);
  const r=(a,b,t)=>[V.add(V.mul(a,Math.cos(t)),V.mul(b,Math.sin(t))),V.add(V.mul(b,Math.cos(t)),V.mul(a,-Math.sin(t)))];this.base=M4.basis(x,y,z,[this.x,this.y,this.z]);
  let[x2,y2]=r(x,y,-this.roll);let[y3,z3]=r(y2,z,this.pitch);return M4.basis(x2,y3,z3,[this.x,this.y,this.z])}}
