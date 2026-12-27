// Física do sedã de rali: 1.6 turbo, tração nas quatro rodas, câmbio sequencial de 6 marchas e pista molhada. A malha fica em carro3d.js.
'use strict';
const CAR={WB:[1.27,-1.20],TR:.695,R:.292,paints:[[.50,.515,.53],[.03,.03,.035],[.55,.55,.53],[.32,.02,.02],[.05,.09,.22],[.72,.72,.70],[.16,.17,.18]]};
// ---- física
class Phys{constructor(){this.x=this.z=this.yaw=0;this.reset(0,0,0)}
 reset(x,z,yaw){Object.assign(this,{x,z,yaw,vx:0,vz:0,r:0,steer:0,thr:0,brk:0,hb:0,gear:1,rpm:900,y:hgt(x,z),vy:0,air:0,roll:0,pitch:0,rv:0,pv:0,spin:0,u:0,v:0,skid:0,hit:0,wet:0,splash:0,shift:0,up:[0,1,0],off:0,bump:0,rollG:0,boost:0,pop:0,bov:0,tk:null,acc:0,ty:undefined})}
 step(dt,inp,cols){const s=Math.sin(this.yaw),c=Math.cos(this.yaw),lx=c,lz=-s;let u=this.vx*s+this.vz*c,v=this.vx*lx+this.vz*lz;const au=Math.abs(u),sp=hyp(u,v);
  const mx=.60/(1+au*.052),want=inp.steer*mx+(inp.assist&&au>5?clamp(Math.atan2(v,au)*.45,-.25,.25):0);this.steer+=clamp(want-this.steer,-3.2*dt*(1-au*.006),3.2*dt*(1-au*.006));const d=this.steer;
  this.thr+=clamp(inp.gas-this.thr,-7*dt,5*dt);this.brk+=clamp(inp.brake-this.brk,-10*dt,7*dt);this.hb=inp.hand;
  const sd=W.sdf(this.x,this.z);this.off=sd;const pd=puddle(this.x,this.z)*(sd<0?1:.4);this.wet+=(pd-this.wet)*Math.min(1,dt*14);
  let mu=sd<.05?inp.mu:sd<2.6?inp.mu*.86:inp.mu*.70;mu*=1-.34*this.wet*sstep(9,26,sp);if(this.air>.04)mu=0;
  const m=1120,Iz=1500,a=1.02,b=1.45,g=9.81;const acc=this.acc||0;let Nf=m*g*(b-.52*acc/g*1)/(a+b),Nr=m*g-Nf;
  // 1.6 turbo com anti-lag: a pressão sobe com a rotação e segura no alívio
  const G=[0,3.10,2.12,1.58,1.24,1.00,.83],fd=4.35;let rpm=Math.max(au/.29*G[this.gear]*fd*9.55,900+this.thr*1500);if(this.shift>0)this.shift-=dt;else if(rpm>6900&&this.gear<6&&this.thr>.1){this.gear++;this.shift=.085;if(this.boost>.7&&Math.random()<.6)this.pop=1}else if(this.gear>1&&au/.29*G[this.gear-1]*fd*9.55<(this.thr>.8?5600:4300)){this.gear--;this.shift=.07;if(this.thr<.2&&this.rpm>3600&&Math.random()<.7)this.pop=1}
  this.rpm+=(Math.min(rpm,7250)-this.rpm)*Math.min(1,dt*15);const bt=this.thr>.35?clamp((this.rpm-2100)/1500,0,1)*this.thr:this.rpm>3300?.32:0;if(this.boost>.6&&inp.gas<.1&&!this.bv){this.bov=this.boost;this.bv=1}if(inp.gas>.5)this.bv=0;this.boost+=clamp(bt-this.boost,-4.5*dt,(1.5+this.boost*3)*dt);if(this.thr<.12&&this.boost>.25&&this.rpm>4200&&Math.random()<dt*5)this.pop=1;const tq=(135+225*this.boost)*(1-Math.pow(Math.max(0,this.rpm-4600)/5200,2));let Fd=this.shift>0?0:this.thr*tq*G[this.gear]*fd/.29*.9;
  this.rev=0;let Fbf=0,Fbr=0;if(this.brk>.02){if(u>.6){Fbf=-this.brk*7600;Fbr=-this.brk*3300}else if(this.thr<.05){this.rev=1;Fd=-this.brk*2600*(1-sstep(5,9,-u))}}
  if(u<-.5&&this.thr>.05){Fbf=this.thr*7000}
  const lim=(F,N)=>clamp(F,-N,N);let Fxf=Fd*.46+Fbf,Fxr=Fbr+Fd*.54;const mf=mu*Nf,mr=mu*Nr*.97;const ws=Math.abs(Fxf)>mf*1.02||Math.abs(Fxr)>mr*1.02;this.wspin=ws?Math.sign(Fxf):0;Fxf=lim(Fxf,mf*.96);if(this.hb&&au>.5)Fxr=-Math.sign(u)*mr*.62;Fxr=lim(Fxr,mr*.92);
  let Fyf,Fyr,sf=0,sr=0;const lo=sstep(1.5,5,au),dir=u<0?-1:1;
  sf=d*dir-Math.atan2(v+a*this.r,Math.max(au,1.2));sr=-Math.atan2(v-b*this.r,Math.max(au,1.2));const cv=(x,B)=>Math.sin(1.42*Math.atan(B*x));
  Fyf=Math.sqrt(Math.max(.04,1-Math.pow(Fxf/(mf+1),2)))*mf*cv(sf,9.5);Fyr=(this.hb?.42:Math.sqrt(Math.max(.05,1-Math.pow(Fxr/(mr+1),2))))*mr*cv(sr,11.5);
  const cd=Math.cos(d),sn=Math.sin(d);let ax=(Fxf*cd-Fyf*sn+Fxr)/m,ay=(Fyf*cd+Fxf*sn+Fyr)/m;const roll=(sd>2.6?.55:.13)+(sd>2.6?.035:.0)*au+this.wet*.06*au;ax-=(.00108*u*au*(1)+Math.sign(u)*Math.min(roll,au*2));ay-=v*.05;
  // inclinação do terreno
  const n=hN(this.x,this.z);ax+=g*(n[0]*s+n[2]*c)*.8;ay+=g*(n[0]*lx+n[2]*lz)*.8;
  this.acc=(this.acc||0)*.9+ax*.1;let rr=(a*(Fyf*cd+Fxf*sn)-b*Fyr)/Iz;
  let nu=u+(ax+v*this.r)*dt,nv=v+(ay-u*this.r)*dt;if(this.brk>.02&&u>0&&nu<0&&!this.rev)nu=0;if(this.hb&&au<.6)nu*=.9;
  this.r+=rr*dt;const kin=nu*Math.tan(d)/(a+b);this.r=mix(kin,this.r,lo);nv=mix(kin*b*.3,nv,lo);this.r*=1-dt*.35;
  this.yaw+=this.r*dt;const S=Math.sin(this.yaw),C=Math.cos(this.yaw);this.vx=nu*S+nv*C;this.vz=nu*C-nv*S;this.x+=this.vx*dt;this.z+=this.vz*dt;this.u=nu;this.v=nv;
  const lock=(this.hb&&au>2)||(this.brk>.7&&au>3&&Math.abs(Fbf)>mf);this.skid=mu?clamp((Math.max(Math.abs(sf)-.13,Math.abs(sr)-.12)*4+(ws?.35:0)+(lock?.5:0))*sstep(1.5,6,sp),0,1):0;this.splash=this.wet*sstep(5,16,sp);
  this.spin+=(this.hb?0:nu/.292+(ws?this.thr*14:0))*dt;
  // suspensão, lombadas e saltos
  const gy=hgt(this.x,this.z),fz=1.27,wl=(f,s)=>W.bumpH(this.x+S*f+C*s,this.z+C*f-S*s),fl=wl(fz,.7),fr=wl(fz,-.7),rl=wl(-1.2,.7),rr2=wl(-1.2,-.7),bf=(fl+fr)*.5,br=(rl+rr2)*.5;{const mn=Math.min(fl,fr,rl,rr2),sp2=hyp(this.vx,this.vz);if(mn<-.02&&this.air<.05){if(!this.inH){this.hole=clamp(-mn*7*sstep(1.5,14,sp2),0,1);this.vx*=1+mn*.35;this.vz*=1+mn*.35;this.rv+=(fl+rl-fr-rr2)*sp2*1.1;this.r+=(fr-fl)*sp2*.10}this.inH=1}else this.inH=0}const kerb=sd>0&&sd<.4?.05:0,rough=sd>2.6?(noiseR(this.x*.09,this.z*.09,1)-.5)*.10:(noiseR(this.x*.05,this.z*.05,1)-.5)*.018,tgt=gy+(bf+br)*.5+kerb+rough;
  const gv=(tgt-(this.ty??tgt))/dt;this.ty=tgt;this.vy-=g*dt;this.y+=this.vy*dt;if(this.y<=tgt){if(this.air>.18)this.land=clamp(-(this.vy-gv)*.4,0,1);this.air=0;this.y=tgt;this.vy=clamp(gv,-6,3.6)}else if(this.y<tgt+.035&&this.vy<.4){this.air=0;this.y=mix(this.y,tgt,.35);}else this.air+=dt;
  const tr=clamp(-ay*.0125,-.10,.10)+(fl+rl-fr-rr2)*.35,tp=clamp(-ax*.0075,-.06,.05)-(bf-br)/2.47+(this.air>.05?.02:0);this.rv+=((tr-this.roll)*150-this.rv*13)*dt;this.pv+=((tp-this.pitch)*190-this.pv*14)*dt;this.roll+=this.rv*dt;this.pitch+=this.pv*dt;this.nrm=n;
  // colisões
  this.hit*=Math.exp(-dt*6);for(const H of cols){for(const k of[1.15,0,-1.15]){let px=this.x+S*k,pz=this.z+C*k;const R=.82;const L=H.get(Math.floor(px/CC)*4096+Math.floor(pz/CC));if(!L)continue;for(const o of L){if(o.off&&o.off())continue;const dx=px-o.x,dz=pz-o.z,A=dx*o.ux+dz*o.uz,Bq=-dx*o.uz+dz*o.ux,ca=clamp(A,-o.hx,o.hx),cb=clamp(Bq,-o.hz,o.hz);let ea=A-ca,eb=Bq-cb,D=hyp(ea,eb);if(D>=R)continue;let pen;if(D<1e-4){const qa=o.hx-Math.abs(A),qb=o.hz-Math.abs(Bq);if(qa<qb){ea=Math.sign(A)||1;eb=0;pen=qa+R}else{ea=0;eb=Math.sign(Bq)||1;pen=qb+R}}else{ea/=D;eb/=D;pen=R-D}
     const nx=ea*o.ux-eb*o.uz,nz=ea*o.uz+eb*o.ux;this.x+=nx*pen;this.z+=nz*pen;px+=nx*pen;pz+=nz*pen;const ox=S*k,oz=C*k,pvx=this.vx+this.r*oz,pvz=this.vz-this.r*ox,vn=pvx*nx+pvz*nz;if(vn<0){const rc=oz*nx-ox*nz,j=-(1.22)*vn/(1/m+rc*rc/Iz);this.vx+=nx*j/m;this.vz+=nz*j/m;this.r+=rc*j/Iz*.8;const tx=-nz,tz=nx,vt=this.vx*tx+this.vz*tz,f=clamp(vt,-.35*Math.abs(vn),.35*Math.abs(vn));this.vx-=tx*f;this.vz-=tz*f;this.r=clamp(this.r,-3,3);this.hit=Math.max(this.hit,clamp(-vn/9,0,1));if(o.knock)o.knock(this.vx,this.vz)}}}}
 }
 matrix(){const n=this.air>.05?[0,1,0]:(this.nrm||[0,1,0]);this.up=V.norm(V.add(V.mul(this.up,.8),V.mul(n,.2)));const f0=[Math.sin(this.yaw),0,Math.cos(this.yaw)];let y=this.up,x=V.norm(V.cross(y,f0)),z=V.cross(x,y);
  const r=(a,b,t)=>[V.add(V.mul(a,Math.cos(t)),V.mul(b,Math.sin(t))),V.add(V.mul(b,Math.cos(t)),V.mul(a,-Math.sin(t)))];this.base=M4.basis(x,y,z,[this.x,this.y,this.z]);
  let[x2,y2]=r(x,y,-this.roll);let[y3,z3]=r(y2,z,this.pitch);return M4.basis(x2,y3,z3,[this.x,this.y,this.z])}}
