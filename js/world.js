// Cidade: relevo, malha de ruas, lotes, vegetação, postes e colisões.
'use strict';
const BRL=[[-690,-957],[1339,318]];
function hgt(x,z){const ax=BRL[0][0],az=BRL[0][1],dx=BRL[1][0]-ax,dz=BRL[1][1]-az,L=hyp(dx,dz),q=((x-ax)*dz-(z-az)*dx)/L; // o espigão acompanha a BR-376
 return 7*Math.exp(-q*q/160000)+3.6*Math.sin(x*.0043+1)*Math.cos(z*.0051)+2.2*Math.sin((x+z)*.0083)+1.3*Math.sin(x*.013-z*.011)}
const hN=(x,z)=>V.norm([hgt(x-1,z)-hgt(x+1,z),2,hgt(x,z-1)-hgt(x,z+1)]);
const W={CS:128,HW:[4.2,6.4,12.5],kLot:2.6};
W.nodes=[];for(let i=0;i<MAPA.nodes.length;i+=2)W.nodes.push([MAPA.nodes[i],MAPA.nodes[i+1]]);
W.PISTA=new Set(MAPA.stages[0].e);
W.edges=MAPA.edges.map((e,i)=>{const p=[W.nodes[e[0]]];for(let k=4;k<e.length;k+=2)p.push([e[k],e[k+1]]);p.push(W.nodes[e[1]]);let L=0;for(let k=1;k<p.length;k++)L+=hyp(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);return{i,a:e[0],b:e[1],c:e[2],hw:W.PISTA.has(i)?Math.max(6.4,W.HW[e[2]]):W.HW[e[2]],n:MAPA.names[e[3]],p,L}});
const pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
W.br={i:-1,c:2,hw:12.5,n:'BR-376',p:pairs(MAPA.br),L:0};for(let k=1;k<W.br.p.length;k++)W.br.L+=hyp(W.br.p[k][0]-W.br.p[k-1][0],W.br.p[k][1]-W.br.p[k-1][1]);
W.rail=pairs(MAPA.rail);W.parks=MAPA.parks.map(pairs);
W.adj=W.nodes.map(()=>[]);for(const e of W.edges){W.adj[e.a].push([e.b,e]);W.adj[e.b].push([e.a,e])}
{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,z]of W.nodes){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}W.x0=Math.floor(a-90);W.z0=Math.floor(c-90);W.sx=Math.ceil((b-a+180)/128)*128;W.sz=Math.ceil((d-c+180)/128)*128;W.gw=Math.min(4096,W.sx/1.28|0);W.gh=Math.min(4096,W.sz/1.28|0)}W.crops=(MAPA.crops||[]).map(pairs);
function along(p,s){for(let k=1;k<p.length;k++){const dx=p[k][0]-p[k-1][0],dz=p[k][1]-p[k-1][1],l=hyp(dx,dz);if(s<=l||k==p.length-1){return{x:p[k-1][0]+dx*s/l,z:p[k-1][1]+dz*s/l,ux:dx/l,uz:dz/l}}s-=l}}
function inPoly(P,x,z){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])r=!r}return r}
// ---- campo de distância às ruas
(function(){const{gw,gh,x0,z0}=W,cx=W.sx/gw,cz=W.sz/gh,f=new Float32Array(gw*gh).fill(12),f2=new Float32Array(gw*gh).fill(99),du=new Float32Array(gw*gh),dv=new Float32Array(gw*gh);W.segs=[];W.segH=new Map();
 for(const e of[...W.edges,W.br])for(let k=1;k<e.p.length;k++){const[a,b]=[e.p[k-1],e.p[k]],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1,R=e.hw+13;const sg={a,b,dx,dz,L2,e};W.segs.push(sg);const sl=Math.sqrt(L2),su=dx/sl,sv=dz/sl;
  const i0=clamp(((Math.min(a[0],b[0])-R-x0)/cx)|0,0,gw-1),i1=clamp(((Math.max(a[0],b[0])+R-x0)/cx)|0,0,gw-1),j0=clamp(((Math.min(a[1],b[1])-R-z0)/cz)|0,0,gh-1),j1=clamp(((Math.max(a[1],b[1])+R-z0)/cz)|0,0,gh-1);
  for(let j=j0;j<=j1;j++){const z=z0+(j+.5)*cz-a[1];for(let i=i0;i<=i1;i++){const x=x0+(i+.5)*cx-a[0];let t=(x*dx+z*dz)/L2;const inn=t>-.02&&t<1.02;t=t<0?0:t>1?1:t;const ex=x-dx*t,ez=z-dz*t,d=Math.sqrt(ex*ex+ez*ez)-e.hw,q=j*gw+i;if(Math.abs(su*du[q]+sv*dv[q])>.8||(!du[q]&&!dv[q])){if(d<f[q])f[q]=d;du[q]=su;dv[q]=sv}else if(d<f[q]){f2[q]=f[q];f[q]=d;du[q]=su;dv[q]=sv}else if(inn&&d<f2[q])f2[q]=d}}
  const C=48;for(let X=Math.floor((Math.min(a[0],b[0])-16)/C);X<=Math.floor((Math.max(a[0],b[0])+16)/C);X++)for(let Z=Math.floor((Math.min(a[1],b[1])-16)/C);Z<=Math.floor((Math.max(a[1],b[1])+16)/C);Z++){const kk=X*4096+Z;(W.segH.get(kk)||W.segH.set(kk,[]).get(kk)).push(sg)}}
 // esquinas arredondadas: une as ruas com raio, como o meio-fio de verdade
 for(let q=0;q<gw*gh;q++){const h=Math.max(0,8-Math.abs(f[q]-f2[q]))/8;if(h&&f2[q]<20)f[q]=Math.min(f[q],f2[q])-h*h*2}
 W.f=f;W.occ=new Uint8Array(gw*gh);const px=new Uint8Array(gw*gh*2);
 const strip=(pl,hw,v)=>{for(let k=1;k<pl.length;k++){const a=pl[k-1],b=pl[k],l=hyp(b[0]-a[0],b[1]-a[1]);for(let s=0;s<l;s+=.8)for(let q=-hw;q<=hw;q+=.8){const x=a[0]+(b[0]-a[0])*s/l-(b[1]-a[1])/l*q,z=a[1]+(b[1]-a[1])*s/l+(b[0]-a[0])/l*q,i=((x-x0)/cx)|0,j=((z-z0)/cz)|0;if(i>=0&&j>=0&&i<gw&&j<gh)W.occ[j*gw+i]=v}}};
 strip(W.rail,16,2);const fill=(P,v)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}for(let j=Math.max(0,((c-z0)/cz)|0);j<=(d-z0)/cz&&j<gh;j++)for(let i=Math.max(0,((a-x0)/cx)|0);i<=(b-x0)/cx&&i<gw;i++)if(inPoly(P,x0+(i+.5)*cx,z0+(j+.5)*cz)&&f[j*gw+i]>2.4)W.occ[j*gw+i]=v};for(const P of W.crops)fill(P,4);
 for(const P of W.parks){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}for(let j=((c-z0)/cz)|0;j<=(d-z0)/cz;j++)for(let i=((a-x0)/cx)|0;i<=(b-x0)/cx;i++)if(i>=0&&j>=0&&i<gw&&j<gh&&inPoly(P,x0+(i+.5)*cx,z0+(j+.5)*cz))W.occ[j*gw+i]=2}
 for(let q=0;q<gw*gh;q++){px[q*2]=clamp((f[q]+12)/24*255+.5,0,255);px[q*2+1]=W.occ[q]==2||W.occ[q]==4?255:0}W.px=px;
 W.sdf=(x,z)=>{const u=(x-x0)/cx-.5,v=(z-z0)/cz-.5,i=clamp(u|0,0,gw-2),j=clamp(v|0,0,gh-2),a=clamp(u-i,0,1),b=clamp(v-j,0,1),q=j*gw+i;return mix(mix(f[q],f[q+1],a),mix(f[q+gw],f[q+gw+1],a),b)};
 W.oc=(x,z)=>{const i=((x-x0)/cx)|0,j=((z-z0)/cz)|0;return i<0||j<0||i>=gw||j>=gh?1:W.occ[j*gw+i]};
 W.mark=(x,z,v)=>{const i=((x-x0)/cx)|0,j=((z-z0)/cz)|0;if(i>=0&&j>=0&&i<gw&&j<gh)W.occ[j*gw+i]=v}})();
W.street=(x,z)=>{let b=null,bd=16;for(const s of W.segH.get(Math.floor(x/48)*4096+Math.floor(z/48))||[]){const t=clamp(((x-s.a[0])*s.dx+(z-s.a[1])*s.dz)/s.L2,0,1),d=hyp(x-s.a[0]-s.dx*t,z-s.a[1]-s.dz*t)-(s.e.n?1:0);if(d<bd){bd=d;b=s}}return b};
// ---- colisores (caixas orientadas) em grade
W.colH=new Map();const CC=16;
W.addCol=(c,H=W.colH)=>{const r=hyp(c.hx,c.hz);for(let X=Math.floor((c.x-r)/CC);X<=Math.floor((c.x+r)/CC);X++)for(let Z=Math.floor((c.z-r)/CC);Z<=Math.floor((c.z+r)/CC);Z++){const k=X*4096+Z;(H.get(k)||H.set(k,[]).get(k)).push(c)}};
// ---- lotes: só descritores; a malha nasce por quadra conforme o carro anda
W.chunks=new Map();const ckey=(x,z)=>Math.floor((x-W.x0)/W.CS)+Math.floor((z-W.z0)/W.CS)*64;
W.item=(x,z,o)=>{const k=ckey(x,z);let c=W.chunks.get(k);if(!c){const i=k%64,j=k>>6;W.chunks.set(k,c={x:W.x0+(i+.5)*W.CS,z:W.z0+(j+.5)*W.CS,it:[],lamps:[]});}c.it.push(o);return c};
W.parked=[];W.bumps=[];
(function(){const R=rng(2003),center=(x,z)=>hyp(x-60,z+90);
 const lot=(x,z,ux,uz,nx,nz,w,dp)=>{for(let a=.4;a<=w;a+=1.25)for(let b=.35;b<=dp+1;b+=1.25){const X=x+ux*a+nx*b,Z=z+uz*a+nz*b;if(W.oc(X,Z)||W.sdf(X,Z)<2.45)return false}for(let a=0;a<=w-.6;a+=.6)for(let b=0;b<=dp;b+=.6)W.mark(x+ux*a+nx*b,z+uz*a+nz*b,1);return true};
 // marcos
 for(const[nm,t,x,z]of MAPA.places){const s=t=='igreja'?[15,24]:t=='pref'?[24,16]:[26,14],u=[.83,.56],n=[-.56,.83];for(let a=-s[0]/2-1;a<s[0]/2+1;a+=.7)for(let b=-s[1]/2-1;b<s[1]/2+1;b+=.7)W.mark(x+u[0]*a+n[0]*b,z+u[1]*a+n[1]*b,3);W.item(x,z,{k:t,x,z,ux:u[0],uz:u[1],nx:n[0],nz:n[1],w:s[0],d:s[1]});W.addCol({x,z,ux:u[0],uz:u[1],hx:s[0]/2,hz:s[1]/2,h:9})}
 const es=[...W.edges].sort((a,b)=>b.c-a.c||a.i-b.i);
 for(const e of es)for(const sd of[1,-1]){for(let s=3;s<e.L-6;){const p=along(e.p,s),cd=center(p.x,p.z),shop=(e.c==1&&R()<(cd<700?.78:.40))||(cd<330&&R()<.62);const w=shop?8+R()*6:10+R()*3,dp=shop?13+R()*4:14+R()*3;let ux=p.ux,uz=p.uz,nx=-uz*sd,nz=ux*sd;const x=p.x+nx*(e.hw+W.kLot+.05),z=p.z+nz*(e.hw+W.kLot+.05);
   if(!lot(x,z,ux,uz,nx,nz,w,dp)){s+=2.5;continue}
   const tall=shop&&cd<420&&R()<.075,k=R()<.045?'vago':tall?'predio':shop?'loja':'casa',o={k,x,z,ux,uz,nx,nz,w,d:dp,r:(R()*1e9)|0};W.item(x+ux*w/2+nx*dp/2,z+uz*w/2+nz*dp/2,o);
   const col=(a0,a1,b0,b1)=>W.addCol({x:x+ux*(a0+a1)/2+nx*(b0+b1)/2,z:z+uz*(a0+a1)/2+nz*(b0+b1)/2,ux,uz,hx:(a1-a0)/2,hz:(b1-b0)/2});
   if(k=='loja'||k=='predio')col(0,w,k=='predio'?2:0,dp);else if(k=='casa')col(0,w,0,.25),col(1,w-1,4,dp);s+=w+.05}
  // postes de um lado só, árvores e carros estacionados
  let last=null;for(let s=sd>0?9:14;s<e.L-7;s+=sd>0?31:15.5){const p=along(e.p,s),nx=-p.uz*sd,nz=p.ux*sd,q=e.hw+(sd>0?.62:1.15),x=p.x+nx*q,z=p.z+nz*q,d=W.sdf(x,z);if(d<.35){last=null;continue}
   if(sd>0){const c=W.item(x,z,{k:'poste',x,z,nx,nz,last,a:e.c==1});c.lamps.push([x-nx*2.1,hgt(x,z)+7.4,z-nz*2.1]);W.addCol({x,z,ux:1,uz:0,hx:.14,hz:.14});last=[x,z,nx,nz]}
   if(R()<.42&&sd<0||sd>0&&R()<.5){const S=s+(sd>0?14:0),p2=along(e.p,Math.min(S,e.L-6)),x2=p2.x+nx*(e.hw+1.2),z2=p2.z+nz*(e.hw+1.2);if(W.sdf(x2,z2)>.8){W.item(x2,z2,{k:'arvore',x:x2,z:z2,r:(R()*1e9)|0,s:.75+R()*.6});W.addCol({x:x2,z:z2,ux:1,uz:0,hx:.16,hz:.16})}}
   if(R()<.2){const x3=p.x+p.ux*6+nx*(e.hw-1),z3=p.z+p.uz*6+nz*(e.hw-1);if(W.sdf(x3,z3)<-.6&&s+18<e.L)W.parked.push({x:x3,z:z3,yaw:Math.atan2(p.ux,p.uz)+(sd>0?PI:0),e:e.i,ux:p.ux,uz:p.uz,hx:2.05,hz:.82,c:(R()*7)|0})}}}
 // árvores em praças e na faixa da linha
 for(const P of W.parks){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}const fld=P===W.parks[3]||P===W.parks[4]||P===W.parks[7]||P===W.parks[8];for(let x=a;x<b;x+=fld?26:12)for(let z=c;z<d;z+=fld?26:12){const X=x+R()*8,Z=z+R()*8;if(inPoly(P,X,Z)&&W.sdf(X,Z)>1.6&&W.oc(X,Z)==2){W.item(X,Z,{k:'arvore',x:X,z:Z,r:(R()*1e9)|0,s:1+R()*.8});W.addCol({x:X,z:Z,ux:1,uz:0,hx:.2,hz:.2})}}}
 for(let k=1;k<W.rail.length;k++){const[a,b]=[W.rail[k-1],W.rail[k]],l=hyp(b[0]-a[0],b[1]-a[1]);W.item((a[0]+b[0])/2,(a[1]+b[1])/2,{k:'trilho',a,b});for(let s=0;s<l;s+=9)for(const q of[-1,1])if(R()<.6){const o=q*(8+R()*6),x=a[0]+(b[0]-a[0])*s/l-(b[1]-a[1])/l*o,z=a[1]+(b[1]-a[1])*s/l+(b[0]-a[0])/l*o;if(W.sdf(x,z)>3&&W.oc(x,z)!=1){W.item(x,z,{k:'arvore',x,z,r:(R()*1e9)|0,s:.8+R()*.7});W.addCol({x,z,ux:1,uz:0,hx:.2,hz:.2})}}}
 // semáforos, pontos de ônibus e lixeiras
 W.sem=new Map;W.nodes.forEach((n,i)=>{const A=W.adj[i].filter(a=>a[1].c==1);if(A.length<3||new Set(A.map(a=>a[1].n)).size<2)return;let k=0,h0=null;const S=new Map;for(const[t,e]of A){const q=e.a==i?e.p[1]:e.p[e.p.length-2],l=hyp(q[0]-n[0],q[1]-n[1])||1,ux=(q[0]-n[0])/l,uz=(q[1]-n[1])/l,x=n[0]+ux*(e.hw+3)+uz*(e.hw+.75),z=n[1]+uz*(e.hw+3)-ux*(e.hw+.75),d=W.sdf(x,z);if(d<.3||d>3)continue;W.item(x,z,{k:'semaforo',x,z,ux:-ux,uz:-uz,nx:uz,nz:-ux,g:(h0===null?(h0=[ux,uz],0):Math.abs(ux*h0[0]+uz*h0[1])>.7?0:1)});k++;S.set(e.i,W._g=Math.abs(ux*h0[0]+uz*h0[1])>.7?0:1);W.sem.set(i,S);W.addCol({x,z,ux:1,uz:0,hx:.12,hz:.12});if(k>3)break}});
 for(const e of W.edges){if(e.L<70)continue;for(const sd of[1,-1]){if(e.c==1&&R()<.22){const p=along(e.p,e.L*(.3+R()*.4)),nx=-p.uz*sd,nz=p.ux*sd,x=p.x+nx*(e.hw+.75),z=p.z+nz*(e.hw+.75);if(W.sdf(x,z)>.5){W.item(x,z,{k:'ponto',x,z,ux:p.ux,uz:p.uz,nx,nz,c:[[.10,.35,.62],[.72,.16,.12],[.14,.45,.28]][(R()*3)|0]});W.addCol({x:x+nx*.6,z:z+nz*.6,ux:p.ux,uz:p.uz,hx:1.8,hz:.6})}}
  if(R()<.30){const p=along(e.p,e.L*(.2+R()*.6)),nx=-p.uz*sd,nz=p.ux*sd,x=p.x+nx*(e.hw+.45),z=p.z+nz*(e.hw+.45);if(W.sdf(x,z)>.3)W.item(x,z,{k:'lixeira',x,z,ux:p.ux,uz:p.uz,nx,nz,c:[[.85,.45,.08],[.10,.42,.25],[.15,.30,.55]][(R()*3)|0]})}}}
 // buracos: mais frequentes nas ruas de bairro, às vezes em sequência
 W.holes=[];{const Q=rng(376);for(const e of W.edges){const gap=W.PISTA.has(e.i)?120:e.c==1?62:34;for(let s=14+Q()*gap;s<e.L-12;s+=gap*(.45+Q()*1.2)){const n=Q()<.30?2+(Q()*3|0):1;for(let k=0;k<n;k++){const p=along(e.p,Math.min(e.L-9,s+k*(1.3+Q()*1.6))),q=(Q()*2-1)*(e.hw-1.1),x=p.x-p.uz*q,z=p.z+p.ux*q,r=.32+Math.pow(Q(),1.6)*.62;if(W.sdf(x,z)>-r-.45)continue;W.holes.push({x,z,r,h:.045+r*.085,a:Q()*6.28,s:Q(),e:e.i})}}}}
 // placas de esquina e lombadas
 W.nodes.forEach((n,i)=>{if(W.adj[i].length<3)return;const nm=[...new Set(W.adj[i].map(a=>a[1].n).filter(Boolean))];if(!nm.length)return;const[t,e]=W.adj[i][0],e2=W.adj[i][1][1],q=W.nodes[t],l=hyp(q[0]-n[0],q[1]-n[1]),ux=(q[0]-n[0])/l,uz=(q[1]-n[1])/l;for(const s of[1,-1]){const x=n[0]+ux*(e2.hw+1)-uz*s*(e.hw+.8),z=n[1]+uz*(e2.hw+1)+ux*s*(e.hw+.8),d=W.sdf(x,z);if(d>.3&&d<2.4){W.item(x,z,{k:'placa',x,z,ux,uz,nm:nm.slice(0,2)});break}}});
 for(const e of W.edges)if(e.c<2&&e.L>125&&R()<.42){const s=e.L*(.42+R()*.16),p=along(e.p,s);if(W.sdf(p.x,p.z)<-e.hw*.8){const b={x:p.x,z:p.z,ux:p.ux,uz:p.uz,hw:e.hw-.35,h:.11,l:1.15};W.bumps.push(b);W.item(p.x,p.z,{k:'lombada',b})}}
})();
{const H=new Map,C=16,add=(x,z,o)=>{for(const i of[-1,0,1])for(const j of[-1,0,1]){const k=(Math.floor(x/C)+i)*4096+Math.floor(z/C)+j;(H.get(k)||H.set(k,[]).get(k)).push(o)}};for(const b of W.bumps)add(b.x,b.z,b);for(const b of W.holes)add(b.x,b.z,b);W.near=(x,z)=>H.get(Math.floor(x/C)*4096+Math.floor(z/C))||[]}
W.bumpH=(x,z)=>{for(const b of W.near(x,z)){if(b.r){const d=hyp(x-b.x,z-b.z)/b.r;if(d<1)return-b.h*sstep(1,.62,d);continue}const dx=x-b.x,dz=z-b.z;if(dx*dx+dz*dz>80)continue;const a=dx*b.ux+dz*b.uz,q=dx*b.uz-dz*b.ux;if(Math.abs(a)<b.l&&Math.abs(q)<b.hw+.3)return b.h*(Math.cos(a/b.l*PI)*.5+.5)}return 0};
// ---- texturas
function makeAtlas(){const c=document.createElement('canvas');const k=opt.q>=2?2:1;c.width=1024*k;c.height=2048*k;const g=c.getContext('2d');g.scale(k,k);g.textAlign='center';g.textBaseline='middle';
 const T=['PADARIA PÃO QUENTE','MERCADO DO BAIRRO','FARMÁCIA','AÇOUGUE BOI BOM','OFICINA MECÂNICA','LANCHONETE','PASTELARIA','BORRACHARIA','SALÃO DE BELEZA','AGROPECUÁRIA','PAPELARIA','AUTOELÉTRICA','CALÇADOS','MATERIAIS P/ CONSTRUÇÃO','SORVETES E AÇAÍ','ÓTICA','PET SHOP','MODA E CIA','BAR E MERCEARIA','CELULARES','MÓVEIS USADOS','ACADEMIA','LAVA CAR','PREFEITURA'],
  K=[['#c8231c','#fff'],['#0b4f9e','#ffe14a'],['#f4f4ee','#b3161b'],['#f3c418','#20201c'],['#1d6b3a','#fff'],['#22252b','#f3c418'],['#e8651a','#fff']];
 T.forEach((t,i)=>{const x=(i%4)*256,y=(i>>2)*64,k=i==23?['#e9e6dc','#123a6b']:K[(i*5+1)%7];g.fillStyle=k[0];g.fillRect(x,y,256,64);g.fillStyle=k[1];g.fillRect(x+6,y+54,244,3);let s=40;do g.font=`800 ${s}px "Saira Condensed","Arial Narrow",Arial,sans-serif`;while(g.measureText(t).width>236&&--s>12);g.fillText(t,x+128,y+30)});
 const ban=(y,t,bg,fg)=>{g.fillStyle=bg;g.fillRect(0,y,512,64);g.fillStyle=fg;g.font='800 52px "Saira Condensed","Arial Narrow",Arial,sans-serif';g.fillText(t,256,34+y,470)};ban(384,'LARGADA E CHEGADA','#0b4f9e','#fff');ban(448,'RALINOID · SARANDI','#c8231c','#fff');
 g.fillStyle='#b9bcbd';g.fillRect(512,384,256,128);g.strokeStyle='#222';g.lineWidth=5;g.strokeRect(516,388,248,120);g.fillStyle='#1a1a1a';g.font='700 19px Arial';g.fillText('PR · SARANDI',640,406);g.font='700 60px "Arial Narrow",Arial';g.fillText('RNO-2003',640,460,232);
 g.fillStyle='#f3c418';g.fillRect(768,384,256,64);g.fillStyle='#16181a';for(let i=0;i<4;i++){g.beginPath();const x=786+i*60;g.moveTo(x,390);g.lineTo(x+22,390);g.lineTo(x+46,416);g.lineTo(x+22,442);g.lineTo(x,442);g.lineTo(x+24,416);g.fill()}
 for(let i=0;i<8;i++){g.fillStyle=i&1?'#fff':'#c8231c';g.fillRect(768+i*32,448,32,64)}
 {const y0=1536;g.clearRect(0,y0,1024,512);g.fillStyle='#0a0a0a';g.font='800 118px "Saira Condensed","Arial Narrow",Arial,sans-serif';PILOTOS.forEach((q,i)=>g.fillText(q.num,i*128+64,y0+70,120));g.fillStyle='#fff';g.font='800 50px "Saira Condensed","Arial Narrow",Arial,sans-serif';['TERRA ROXA','NOID TURBO','PÉ NA LAMA','OFICINA 27','VIA LÁCTEA','CAPIVARA','BURACO ZERO','CHUVA & CIA'].forEach((t,i)=>g.fillText(t,(i%4)*256+128,y0+128+(i>>2)*64+34,244));g.font='800 60px "Saira Condensed","Arial Narrow",Arial,sans-serif';g.fillText('R A L I N O I D',256,y0+290,496)}
 W.plate={};MAPA.names.forEach((n,i)=>{if(!n)return;const x=(i%2)*512,y=512+(i>>1)*32;W.plate[n]=[x/1024,y/2048];g.fillStyle='#0b3f8f';g.fillRect(x,y,512,32);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(x+2,y+2,508,28);g.fillStyle='#fff';g.font='700 24px "Saira Condensed","Arial Narrow",Arial,sans-serif';g.fillText(n,x+256,y+17,492)});
 return texture(c,0,0,{mip:1,aniso:1,clamp:1})}
// ---- construção das quadras
function buildItem(o,B,F,Lm){const g=(x,z)=>hgt(x,z);
 if(o.nx!==undefined&&o.w)return edificio(o,B,F);
 if(o.k=='semaforo'||o.k=='ponto'||o.k=='lixeira')return mobilia(o,B,F);
 if(o.k=='arvore')return tree(B,F,[o.x,g(o.x,o.z)-.1,o.z],o.s,o.r);
 if(o.k=='poste'){const y=g(o.x,o.z),c=[.62,.61,.58];B.tube([o.x,y-.3,o.z],[o.x,y+9,o.z],.17,.11,6,c,0);const L=[-o.nz,0,o.nx];B.box([o.x,y+8.4,o.z],[o.nx*.95,0,o.nz*.95],[0,.06,0],V.mul(L,.05),[.45,.38,.30],0);
  B.tube([o.x,y+7.1,o.z],[o.x-o.nx*2.1,y+7.6,o.z-o.nz*2.1],.035,.03,4,c,0);B.box([o.x-o.nx*2.2,y+7.55,o.z-o.nz*2.2],[o.nx*.32,0,o.nz*.32],[0,.06,0],V.mul(L,.12),[.5,.5,.5],0);B.quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[o.x-o.nx*(2.2+a*.28),y+7.47,o.z-o.nz*(2.2+a*.28)].map((v,i)=>v+L[i]*b*.1)),[0,-1,0],[.62,.55,.42],4);
  if(o.last){const[lx,lz,mx,mz]=o.last,ly=g(lx,lz);for(const[q,h]of[[-.85,8.5],[0,8.5],[.85,8.5],[-.12,6.7],[-.12,6.5]]){let pr=null;for(let i=0;i<=8;i++){const t=i/8,p=[mix(lx+mx*q,o.x+o.nx*q,t),mix(ly,y,t)+h-(h<7?1.0:.6)*4*t*(1-t),mix(lz+mz*q,o.z+o.nz*q,t)];if(pr){Lm.v(pr,[0,1,0],[.05,.05,.05],0);Lm.v(p,[0,1,0],[.05,.05,.05],0)}pr=p}}}
  else if(o.a)B.box([o.x+o.nx*.0,y+7.7,o.z],V.mul(L,.28),[0,.42,0],[o.nx*.28,0,o.nz*.28],[.45,.47,.48],5);return}
 if(o.k=='placa'){const y=g(o.x,o.z);B.tube([o.x,y-.2,o.z],[o.x,y+2.9,o.z],.035,.035,5,[.55,.56,.57],5);o.nm.forEach((n,i)=>{const q=W.plate[n];if(!q)return;const d=i?[-o.uz,o.ux]:[o.ux,o.uz],h=y+2.55-i*.3,w=.72;for(const s of[1,-1]){const nn=[-d[1]*s,0,d[0]*s],e=.015*s,pt=(a,b)=>[o.x+d[0]*a-d[1]*e,h+b,o.z+d[1]*a+d[0]*e],u0=s>0?q[0]+.5:q[0],u1=s>0?q[0]:q[0]+.5;B.quad(pt(-w,-.12),pt(w,-.12),pt(w,.12),pt(-w,.12),nn,[1,1,1],9,[u1,q[1]+.0156,u0,q[1]+.0156,u0,q[1],u1,q[1]])}});return}
 if(o.k=='trilho'){const{a,b}=o,l=hyp(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,n=Math.ceil(l/8);for(let i=0;i<n;i++){const s0=i*l/n,s1=(i+1)*l/n,pt=(s,q,h)=>{const x=a[0]+ux*s-uz*q,z=a[1]+uz*s+ux*q;return[x,g(x,z)+h,z]};B.quad(pt(s0,-1.6,.03),pt(s1,-1.6,.03),pt(s1,1.6,.03),pt(s0,1.6,.03),[0,1,0],[.36,.31,.28],0);const m=(s0+s1)/2;if(W.sdf(pt(m,0,0)[0],pt(m,0,0)[2])>1)for(let s=s0;s<s1;s+=.9)B.quad(pt(s,-1.25,.07),pt(s+.25,-1.25,.07),pt(s+.25,1.25,.07),pt(s,1.25,.07),[0,1,0],[.22,.17,.14],0);
   for(const q of[-.55,.55]){const p=pt(s0,q,.1),r=pt(s1,q,.1);B.quad(pt(s0,q-.04,.12),pt(s1,q-.04,.12),pt(s1,q+.04,.12),pt(s0,q+.04,.12),[0,1,0],[.62,.60,.58],5);B.quad(pt(s0,q-.04,.12),pt(s1,q-.04,.12),pt(s1,q-.04,0),pt(s0,q-.04,0),[uz,0,-ux],[.3,.22,.18],0);B.quad(pt(s0,q+.04,.12),pt(s1,q+.04,.12),pt(s1,q+.04,0),pt(s0,q+.04,0),[-uz,0,ux],[.3,.22,.18],0)}}return}
 if(o.k=='lombada'){const b=o.b,n=8;for(let i=0;i<n;i++)for(let j=0;j<8;j++){const pt=(i,j)=>{const a=(i/n*2-1)*b.l,q=(j/8*2-1)*b.hw,x=b.x+b.ux*a+b.uz*q,z=b.z+b.uz*a-b.ux*q;return[x,g(x,z)+.012+b.h*(Math.cos(a/b.l*PI)*.5+.5),z]},c=(i+j*2)%4<2?[.85,.64,.08]:[.13,.13,.14];let A=pt(i,j),C=pt(i+1,j),D=pt(i+1,j+1),E=pt(i,j+1),nn=V.norm(V.cross(V.sub(C,A),V.sub(E,A)));if(nn[1]<0)nn=V.mul(nn,-1);B.quad(A,C,D,E,nn,c,5)}}}
// monta a quadra aos poucos: ms = tempo máximo por quadro
W.ensure=(c,ms=1e9)=>{if(c.m)return true;const J=c.job||(c.job={B:new Mesh,F:new Mesh,L:new Mesh,i:0}),t0=performance.now();while(J.i<c.it.length){buildItem(c.it[J.i++],J.B,J.F,J.L);if(performance.now()-t0>ms)return false}const{B,F,L}=J;if(!J.G){J.G=new Mesh;if(opt.q>=2)gramado(c,J.G);if(performance.now()-t0>ms)return false}const Gm=J.G;c.job=null;c.m={g:Gm.nv?Gm.upload():null,s:B.upload(),f:F.nv?F.upload():null,l:L.nv?L.upload(true):null}};
W.drop=c=>{if(!c.m)return;c.m.s.free();c.m.f&&c.m.f.free();c.m.l&&c.m.l.free();c.m.g&&c.m.g.free();c.m=null};
// ---- chão em blocos + pintura de solo
W.initGL=()=>{W.mapT=texture(W.px,W.gw,W.gh,{fmt:gl.RG,int:gl.RG8,clamp:1});W.atlas=makeAtlas();W.leaf=makeLeaf();W.noiseT=texture(NOISE,NS,NS,{mip:1,aniso:1});W.ground=[];
 const S=128,n=16;for(let x=W.x0-S;x<W.x0+W.sx+S;x+=S)for(let z=W.z0-S;z<W.z0+W.sz+S;z+=S){const m=new Mesh;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const X=x+i*S/n,Z=z+j*S/n;m.v([X,hgt(X,Z),Z],[0,1,0],[0,0,0],0)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;m.i.push(q,q+n+1,q+n+2,q,q+n+2,q+1)}W.ground.push({x:x+S/2,z:z+S/2,m})}
 const gAt=(x,z)=>W.ground[Math.floor((x-W.x0+S)/S)*Math.ceil((W.sz+2*S)/S)+Math.floor((z-W.z0+S)/S)];
 const dec=(x,z,ux,uz,hl,hw,c,al=235)=>{const g=gAt(x,z);if(!g)return;const n=Math.max(1,Math.ceil(hl/3)),m=g.m;for(let i=0;i<n;i++){const a0=-hl+2*hl*i/n,a1=-hl+2*hl*(i+1)/n,k=m.nv;for(const[a,b]of[[a0,-hw],[a1,-hw],[a1,hw],[a0,hw]]){const X=x+ux*a-uz*b,Z=z+uz*a+ux*b;m.v([X,hgt(X,Z)+.018,Z],[0,1,0],c,al)}m.i.push(k,k+2,k+1,k,k+3,k+2)}};
 const hole=b=>{const g=gAt(b.x,b.z);if(!g)return;const m=g.m,k=m.nv,R=b.r*1.75,c=Math.cos(b.a),s=Math.sin(b.a);for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const X=b.x+(u*c-v*s)*R,Z=b.z+(u*s+v*c)*R;m.v([X,hgt(X,Z)+.022,Z],[0,1,0],[b.s,b.h*4,b.r],255,u*1.75,v*1.75)}m.i.push(k,k+2,k+1,k,k+3,k+2)};
 const WH=[.93,.93,.90],YE=[.95,.72,.12];
 for(const e of W.edges){const deep=(p,o)=>W.sdf(p.x,p.z)<-(e.hw-o)-.2?false:true;
  if(e.c==1){for(let s=e.hw+3;s<e.L-e.hw-3;s+=4){const p=along(e.p,s);if(W.sdf(p.x,p.z)>-e.hw-.9){dec(p.x,p.z,p.ux,p.uz,2,.055,YE);dec(p.x-p.uz*.2,p.z+p.ux*.2,p.ux,p.uz,2,.055,YE)}}
   for(let s=12;s<e.L-12;s+=6)for(const q of[-3.7,3.7]){const p=along(e.p,s);dec(p.x-p.uz*q,p.z+p.ux*q,p.ux,p.uz,1.1,.05,WH)}}
  else for(let s=12;s<e.L-12;s+=7){const p=along(e.p,s);dec(p.x,p.z,p.ux,p.uz,1.3,.05,YE,190)}
  // faixas de pedestre
  for(const[nd,s,sg]of[[e.a,0,1],[e.b,e.L,-1]]){const ad=W.adj[nd];if(ad.length<3||!ad.some(a=>a[1].c==1))continue;let o=0;for(const a of ad)if(a[1]!=e)o=Math.max(o,a[1].hw);const S=s+sg*(o+3.4);if(e.L<o*2+16)continue;const p=along(e.p,S);for(let q=-e.hw+.7;q<e.hw-.5;q+=.95)dec(p.x-p.uz*q,p.z+p.ux*q,p.ux,p.uz,1.5,.24,WH);const p2=along(e.p,S+sg*2.6);dec(p2.x,p2.z,-p2.uz,p2.ux,e.hw-.5,.17,WH)}}
 for(let s=5;s<W.br.L;s+=8){const p=along(W.br.p,s);for(const q of[-6.2,6.2])dec(p.x-p.uz*q,p.z+p.ux*q,p.ux,p.uz,1.8,.07,WH);for(const q of[-.35,.35])dec(p.x-p.uz*q,p.z+p.ux*q,p.ux,p.uz,4,.08,YE);for(const q of[-11.6,11.6])dec(p.x-p.uz*q,p.z+p.ux*q,p.ux,p.uz,4,.07,WH)}
 for(const b of W.holes)hole(b);
 for(const g of W.ground)g.m=g.m.upload()};
// ---- rota: Dijkstra entre pontos da etapa
W.path=(wp)=>{W._le=null;const out=[],used=new Set;for(let w=1;w<wp.length;w++){const S=wp[w-1],T=wp[w],LE=W._le,D=new Map([[S,0]]),P=new Map,Q=new Set([S]);while(Q.size){let u=-1,b=1e9;for(const q of Q)if(D.get(q)<b){b=D.get(q);u=q}Q.delete(u);if(u==T)break;for(const[v,e]of W.adj[u]){if(u==S&&e===LE)continue;const d=b+e.L*(e.c?0.93:1);if(d<(D.get(v)??1e9)){D.set(v,d);P.set(v,[u,e]);Q.add(v)}}}
  const seq=[];let c=T;while(c!=S){const p=P.get(c);if(!p)throw Error('sem rota '+S+'-'+T);seq.unshift([p[1],p[0],c]);c=p[0]}if(seq.length)W._le=seq[seq.length-1][0];for(const[e,a]of seq){used.add(e.i);const pts=e.a==a?e.p:[...e.p].reverse();for(const q of pts){const l=out[out.length-1];if(!l||hyp(l[0]-q[0],l[1]-q[1])>.5)out.push(q)}}}
 return{pts:out,used}};
