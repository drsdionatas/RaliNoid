// Cidade: relevo, malha de ruas, lotes, vegetação, postes e colisões.
'use strict';
const BRL=[[-690,-957],[1339,318]];
function hgt(x,z){const ax=BRL[0][0],az=BRL[0][1],dx=BRL[1][0]-ax,dz=BRL[1][1]-az,L=hyp(dx,dz),q=((x-ax)*dz-(z-az)*dx)/L; // o espigão acompanha a BR-376
 return 7*Math.exp(-q*q/160000)+3.6*Math.sin(x*.0043+1)*Math.cos(z*.0051)+2.2*Math.sin((x+z)*.0083)+1.3*Math.sin(x*.013-z*.011)}
const hN=(x,z)=>V.norm([hgt(x-1,z)-hgt(x+1,z),2,hgt(x,z-1)-hgt(x,z+1)]);
const W={CS:128,HW:[4.2,6.4,12.5],kLot:2.6};
W.nodes=[];for(let i=0;i<MAPA.nodes.length;i+=2)W.nodes.push([MAPA.nodes[i],MAPA.nodes[i+1]]);
W.edges=MAPA.edges.map((e,i)=>{const p=[W.nodes[e[0]]];for(let k=4;k<e.length;k+=2)p.push([e[k],e[k+1]]);p.push(W.nodes[e[1]]);let L=0;for(let k=1;k<p.length;k++)L+=hyp(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);return{i,a:e[0],b:e[1],c:e[2],hw:W.HW[e[2]],n:MAPA.names[e[3]],p,L}});
const pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
W.br={i:-1,c:2,hw:12.5,n:'BR-376',p:pairs(MAPA.br),L:0};for(let k=1;k<W.br.p.length;k++)W.br.L+=hyp(W.br.p[k][0]-W.br.p[k-1][0],W.br.p[k][1]-W.br.p[k-1][1]);
W.rail=pairs(MAPA.rail);W.parks=MAPA.parks.map(pairs);
W.adj=W.nodes.map(()=>[]);for(const e of W.edges){W.adj[e.a].push([e.b,e]);W.adj[e.b].push([e.a,e])}
W.x0=-1286;W.z0=-960;W.sx=2624;W.sz=1864;W.gw=2048;W.gh=1456;
function along(p,s){for(let k=1;k<p.length;k++){const dx=p[k][0]-p[k-1][0],dz=p[k][1]-p[k-1][1],l=hyp(dx,dz);if(s<=l||k==p.length-1){return{x:p[k-1][0]+dx*s/l,z:p[k-1][1]+dz*s/l,ux:dx/l,uz:dz/l}}s-=l}}
function inPoly(P,x,z){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])r=!r}return r}
// ---- campo de distância às ruas
(function(){const{gw,gh,x0,z0}=W,cx=W.sx/gw,cz=W.sz/gh,f=new Float32Array(gw*gh).fill(12);W.segs=[];W.segH=new Map();
 for(const e of[...W.edges,W.br])for(let k=1;k<e.p.length;k++){const[a,b]=[e.p[k-1],e.p[k]],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1,R=e.hw+13;const sg={a,b,dx,dz,L2,e};W.segs.push(sg);
  const i0=clamp(((Math.min(a[0],b[0])-R-x0)/cx)|0,0,gw-1),i1=clamp(((Math.max(a[0],b[0])+R-x0)/cx)|0,0,gw-1),j0=clamp(((Math.min(a[1],b[1])-R-z0)/cz)|0,0,gh-1),j1=clamp(((Math.max(a[1],b[1])+R-z0)/cz)|0,0,gh-1);
  for(let j=j0;j<=j1;j++){const z=z0+(j+.5)*cz-a[1];for(let i=i0;i<=i1;i++){const x=x0+(i+.5)*cx-a[0];let t=(x*dx+z*dz)/L2;t=t<0?0:t>1?1:t;const ex=x-dx*t,ez=z-dz*t,d=Math.sqrt(ex*ex+ez*ez)-e.hw,q=j*gw+i;if(d<f[q])f[q]=d}}
  const C=48;for(let X=Math.floor((Math.min(a[0],b[0])-16)/C);X<=Math.floor((Math.max(a[0],b[0])+16)/C);X++)for(let Z=Math.floor((Math.min(a[1],b[1])-16)/C);Z<=Math.floor((Math.max(a[1],b[1])+16)/C);Z++){const kk=X*4096+Z;(W.segH.get(kk)||W.segH.set(kk,[]).get(kk)).push(sg)}}
 W.f=f;W.occ=new Uint8Array(gw*gh);const px=new Uint8Array(gw*gh*2);
 const strip=(pl,hw,v)=>{for(let k=1;k<pl.length;k++){const a=pl[k-1],b=pl[k],l=hyp(b[0]-a[0],b[1]-a[1]);for(let s=0;s<l;s+=.8)for(let q=-hw;q<=hw;q+=.8){const x=a[0]+(b[0]-a[0])*s/l-(b[1]-a[1])/l*q,z=a[1]+(b[1]-a[1])*s/l+(b[0]-a[0])/l*q,i=((x-x0)/cx)|0,j=((z-z0)/cz)|0;if(i>=0&&j>=0&&i<gw&&j<gh)W.occ[j*gw+i]=v}}};
 strip(W.rail,16,2);
 for(const P of W.parks){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}for(let j=((c-z0)/cz)|0;j<=(d-z0)/cz;j++)for(let i=((a-x0)/cx)|0;i<=(b-x0)/cx;i++)if(i>=0&&j>=0&&i<gw&&j<gh&&inPoly(P,x0+(i+.5)*cx,z0+(j+.5)*cz))W.occ[j*gw+i]=2}
 for(let q=0;q<gw*gh;q++){px[q*2]=clamp((f[q]+12)/24*255+.5,0,255);px[q*2+1]=W.occ[q]==2?255:0}W.px=px;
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
 for(const e of es)for(const sd of[1,-1]){for(let s=3;s<e.L-6;){const p=along(e.p,s),cd=center(p.x,p.z),shop=(e.c==1&&R()<.78)||(cd<330&&R()<.62);const w=shop?8+R()*6:10+R()*3,dp=shop?13+R()*4:14+R()*3;let ux=p.ux,uz=p.uz,nx=-uz*sd,nz=ux*sd;const x=p.x+nx*(e.hw+W.kLot+.05),z=p.z+nz*(e.hw+W.kLot+.05);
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
 // placas de esquina e lombadas
 W.nodes.forEach((n,i)=>{if(W.adj[i].length<3)return;const nm=[...new Set(W.adj[i].map(a=>a[1].n).filter(Boolean))];if(!nm.length)return;const[t,e]=W.adj[i][0],e2=W.adj[i][1][1],q=W.nodes[t],l=hyp(q[0]-n[0],q[1]-n[1]),ux=(q[0]-n[0])/l,uz=(q[1]-n[1])/l;for(const s of[1,-1]){const x=n[0]+ux*(e2.hw+1)-uz*s*(e.hw+.8),z=n[1]+uz*(e2.hw+1)+ux*s*(e.hw+.8),d=W.sdf(x,z);if(d>.3&&d<2.4){W.item(x,z,{k:'placa',x,z,ux,uz,nm:nm.slice(0,2)});break}}});
 for(const e of W.edges)if(e.c<2&&e.L>125&&R()<.42){const s=e.L*(.42+R()*.16),p=along(e.p,s);if(W.sdf(p.x,p.z)<-e.hw*.8){const b={x:p.x,z:p.z,ux:p.ux,uz:p.uz,hw:e.hw-.35,h:.11,l:1.15};W.bumps.push(b);W.item(p.x,p.z,{k:'lombada',b})}}
})();
W.bumpH=(x,z)=>{for(const b of W.bumps){const dx=x-b.x,dz=z-b.z;if(dx*dx+dz*dz>80)continue;const a=dx*b.ux+dz*b.uz,q=dx*b.uz-dz*b.ux;if(Math.abs(a)<b.l&&Math.abs(q)<b.hw+.3)return b.h*(Math.cos(a/b.l*PI)*.5+.5)}return 0};
// ---- texturas
function makeAtlas(){const c=document.createElement('canvas');const k=opt.q>=2?2:1;c.width=1024*k;c.height=2048*k;const g=c.getContext('2d');g.scale(k,k);g.textAlign='center';g.textBaseline='middle';
 const T=['PADARIA PÃO QUENTE','MERCADO DO BAIRRO','FARMÁCIA','AÇOUGUE BOI BOM','OFICINA MECÂNICA','LANCHONETE','PASTELARIA','BORRACHARIA','SALÃO DE BELEZA','AGROPECUÁRIA','PAPELARIA','AUTOELÉTRICA','CALÇADOS','MATERIAIS P/ CONSTRUÇÃO','SORVETES E AÇAÍ','ÓTICA','PET SHOP','MODA E CIA','BAR E MERCEARIA','CELULARES','MÓVEIS USADOS','ACADEMIA','LAVA CAR','PREFEITURA'],
  K=[['#c8231c','#fff'],['#0b4f9e','#ffe14a'],['#f4f4ee','#b3161b'],['#f3c418','#20201c'],['#1d6b3a','#fff'],['#22252b','#f3c418'],['#e8651a','#fff']];
 T.forEach((t,i)=>{const x=(i%4)*256,y=(i>>2)*64,k=i==23?['#e9e6dc','#123a6b']:K[(i*5+1)%7];g.fillStyle=k[0];g.fillRect(x,y,256,64);g.fillStyle=k[1];g.fillRect(x+6,y+54,244,3);let s=40;do g.font=`800 ${s}px "Saira Condensed","Arial Narrow",Arial,sans-serif`;while(g.measureText(t).width>236&&--s>12);g.fillText(t,x+128,y+30)});
 const ban=(y,t,bg,fg)=>{g.fillStyle=bg;g.fillRect(0,y,512,64);g.fillStyle=fg;g.font='800 52px "Saira Condensed","Arial Narrow",Arial,sans-serif';g.fillText(t,256,34+y)};ban(384,'LARGADA · RALINOID','#0b4f9e','#fff');ban(448,'CHEGADA · SARANDI','#c8231c','#fff');
 g.fillStyle='#b9bcbd';g.fillRect(512,384,256,128);g.strokeStyle='#222';g.lineWidth=5;g.strokeRect(516,388,248,120);g.fillStyle='#1a1a1a';g.font='700 19px Arial';g.fillText('PR · SARANDI',640,406);g.font='700 60px "Arial Narrow",Arial';g.fillText('RNO-2003',640,460,232);
 g.fillStyle='#f3c418';g.fillRect(768,384,256,64);g.fillStyle='#16181a';for(let i=0;i<4;i++){g.beginPath();const x=786+i*60;g.moveTo(x,390);g.lineTo(x+22,390);g.lineTo(x+46,416);g.lineTo(x+22,442);g.lineTo(x,442);g.lineTo(x+24,416);g.fill()}
 for(let i=0;i<8;i++){g.fillStyle=i&1?'#fff':'#c8231c';g.fillRect(768+i*32,448,32,64)}
 W.plate={};MAPA.names.forEach((n,i)=>{if(!n)return;const x=(i%2)*512,y=512+(i>>1)*32;W.plate[n]=[x/1024,y/2048];g.fillStyle='#0b3f8f';g.fillRect(x,y,512,32);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(x+2,y+2,508,28);g.fillStyle='#fff';g.font='700 24px "Saira Condensed","Arial Narrow",Arial,sans-serif';g.fillText(n,x+256,y+17,492)});
 return texture(c,0,0,{mip:1,aniso:1,clamp:1})}
function makeLeaf(){const c=document.createElement('canvas');const k=opt.q>=2?2:1;c.width=c.height=256*k;const g=c.getContext('2d'),R=rng(11);g.scale(k,k);g.clearRect(0,0,256,256);for(let i=0;i<620;i++){const a=R()*2*PI,r=Math.pow(R(),.6)*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r*.92,s=5+R()*8,v=95+R()*120;g.fillStyle=`rgb(${v*.82|0},${v|0},${v*.6|0})`;g.save();g.translate(x,y);g.rotate(R()*7);g.beginPath();g.ellipse(0,0,s,s*.42,0,0,7);g.fill();g.restore()}
 // evita borda escura nos mipmaps
 const d=g.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]<8){d.data[i]=100;d.data[i+1]=122;d.data[i+2]=74;d.data[i+3]=1}g.putImageData(d,0,0);return texture(c,0,0,{mip:1})}
// ---- construção das quadras
const PAR=[[.93,.90,.82],[.90,.82,.66],[.84,.88,.80],[.93,.78,.62],[.78,.84,.88],[.92,.92,.90],[.86,.70,.58],[.96,.90,.68],[.74,.80,.70],[.88,.80,.80]],TEL=[[.70,.34,.22],[.62,.29,.19],[.74,.42,.28],[.55,.30,.22]],MET=[[.62,.64,.65],[.30,.33,.36],[.55,.24,.18],[.22,.36,.46],[.80,.80,.78]];
const signUV=i=>{const x=(i%4)/4,y=(i>>2)*64/2048;return[x+.25,y+64/2048,x,y+64/2048,x,y,x+.25,y]};
function buildItem(o,B,F,Lm){const g=(x,z)=>hgt(x,z);
 if(o.nx!==undefined&&o.w){const R=rng(o.r||3),pick=a=>a[(R()*a.length)|0];const y0=Math.min(g(o.x,o.z),g(o.x+o.ux*o.w,o.z+o.uz*o.w)),yb=g(o.x+o.nx*o.d,o.z+o.nz*o.d),base=Math.max(y0,Math.min(yb,y0+1.2));
  const P=(a,y,b)=>[o.x+o.ux*a+o.nx*b,base+y,o.z+o.uz*a+o.nz*b],U=s=>[o.ux*s,0,o.uz*s],N=s=>[o.nx*s,0,o.nz*s],Y=s=>[0,s,0];
  const bx=(a0,a1,h0,h1,b0,b1,c,m)=>B.box(P((a0+a1)/2,(h0+h1)/2,(b0+b1)/2),U((a1-a0)/2),Y((h1-h0)/2),N((b1-b0)/2),c,m),fr=(a0,a1,h0,h1,b,c,m,uv)=>B.quad(P(a0,h0,b),P(a1,h0,b),P(a1,h1,b),P(a0,h1,b),[-o.nx,0,-o.nz],c,m,uv||[0,0,a1-a0,0,a1-a0,h1-h0,0,h1-h0]);
  const flip=o.nx*o.uz-o.nz*o.ux>0; // sentido do texto visto da rua
  const sign=(a0,a1,h0,h1,b,i)=>{const s=signUV(i);fr(a0,a1,h0,h1,b,[1,1,1],9,flip?[s[2],s[3],s[0],s[1],s[6],s[7],s[4],s[5]]:s)};
  const win=(a,h,w,ht,b)=>{fr(a-w/2-.07,a+w/2+.07,h-.07,h+ht+.07,b-.015,[.92,.92,.9],0);fr(a-w/2,a+w/2,h,h+ht,b-.03,[.1,.13,.15],3);fr(a-.025,a+.025,h,h+ht,b-.04,[.92,.92,.9],0);bx(a-w/2-.12,a+w/2+.12,h-.14,h-.06,b-.1,b,[.8,.79,.75],0)};
  if(o.k=='casa'){const wc=pick(PAR),mc=pick(PAR),rc=pick(TEL),mh=1.5+R()*.8,gw=2.7+R()*.6,ga=R()<.5?.4:o.w-gw-.4,mt=pick(MET);
   if(ga>.3)bx(0,ga,-1,mh,0,.15,mc,1);if(o.w-ga-gw>.3)bx(ga+gw,o.w,-1,mh,0,.15,mc,1);for(const a of[ga,ga+gw])bx(a-.14,a+.14,-1,mh+.18,-.04,.22,mc,1);
   if(R()<.55)fr(ga,ga+gw,.05,mh,.08,mt,8);else for(let a=ga+.2;a<ga+gw;a+=.2)bx(a-.018,a+.018,.05,mh,.05,.09,mt,0);
   bx(0,.12,-1,mh,.15,o.d,mc,1);
   const x0=1,x1=o.w-1,b0=4,b1=o.d-.3,h=2.9,ov=.55,rh=1.15+R()*.6;bx(x0,x1,-1,h,b0,b1,wc,1);
   const m=(x0+x1)/2,bm=(b0+b1)/2,e=[P(x0-ov,h-.08,b0-ov),P(x1+ov,h-.08,b0-ov),P(x1+ov,h-.08,b1+ov),P(x0-ov,h-.08,b1+ov)],W2=x1-x0+2*ov,D2=b1-b0+2*ov;
   if(R()<.6){const q=Math.min(W2,D2)*.42,r0=D2>W2?P(m,h+rh,b0-ov+q):P(x0-ov+q,h+rh,bm),r1=D2>W2?P(m,h+rh,b1+ov-q):P(x1+ov-q,h+rh,bm);const up=(a,b,c,d,L)=>{let n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));if(n[1]<0)n=V.mul(n,-1);B.quad(a,b,c,d,n,rc,2,[0,0,L,0,L*.7,4,L*.3,4])};
     if(D2>W2){up(e[0],e[1],r0,r0,W2);up(e[2],e[3],r1,r1,W2);up(e[1],e[2],r1,r0,D2);up(e[3],e[0],r0,r1,D2)}else{up(e[3],e[0],r0,r0,D2);up(e[1],e[2],r1,r1,D2);up(e[0],e[1],r1,r0,W2);up(e[2],e[3],r0,r1,W2)}}
   else{const r0=P(m,h+rh,b0-ov),r1=P(m,h+rh,b1+ov);for(const[a,b]of[[e[0],e[3]],[e[1],e[2]]]){let n=V.norm(V.cross(V.sub(b,a),V.sub(r0,a)));if(n[1]<0)n=V.mul(n,-1);B.quad(a,b,r1,r0,n,rc,2,[0,0,D2,0,D2,4,0,4])}for(const[b,s,r]of[[b0,-1,r0],[b1,1,r1]]){const a=P(x0,h-.05,b),c=P(x1,h-.05,b),t=P(m,h+rh-.12,b),n=[o.nx*s,0,o.nz*s];B.quad(a,c,t,t,n,wc,1,[0,2,3,2,2,3,2,3])}}
   B.quad(e[0],e[1],e[2],e[3],[0,-1,0],[.8,.78,.72],0);
   win(mix(x0,x1,.27),1,1.5,1.15,b0);win(mix(x0,x1,.76),1,1.3,1.15,b0);const da=mix(x0,x1,.52);fr(da-.42,da+.42,0,2.1,b0-.02,[.38,.24,.15],8);if(R()<.4)bx(m-.5,m+.5,h+rh*.7,h+rh+.65,bm-.4,bm+.4,[.25,.42,.62],5);
   if(R()<.45)tree(B,F,P(R()<.5?1.6:o.w-1.6,0,2),.42+R()*.25,o.r,true)}
  else if(o.k=='loja'||o.k=='predio'){const wc=pick(PAR),fl=o.k=='predio'?7+(R()*9|0):R()<.55?1:R()<.7?2:3,b0=o.k=='predio'?2:0,g1=3.5,H=g1+(fl-1)*3+.9;if(o.k=='predio'){bx(.5,o.w-.5,g1,H,b0+1,o.d,wc,7);bx(0,o.w,-1,g1,b0,o.d,pick(PAR),1);bx(o.w*.3,o.w*.7,H,H+2.6,o.d*.4,o.d*.7,wc,1)}else{bx(0,o.w,-1,H,b0,o.d,wc,1);bx(-.05,o.w+.05,H-.12,H+.04,b0-.06,o.d,[.75,.74,.7],0)}
   const n=Math.max(1,Math.round(o.w/3.6)),s=(o.w-.6)/n;for(let i=0;i<n;i++){const a=.3+i*s;R()<.42?fr(a+.15,a+s-.15,.03,2.7,b0-.03,[.1,.12,.13],3):fr(a+.15,a+s-.15,.03,2.7,b0-.03,pick(MET),8)}
   const si=(R()*23)|0;bx(.3,o.w-.3,2.86,3.62,b0-.16,b0,[.3,.3,.3],0);sign(.3,Math.min(o.w-.3,.3+3.6),2.86,3.62,b0-.18,si);
   if(R()<.55)B.box(P(o.w/2,2.72,b0-.75),U(o.w/2-.2),V.add(Y(.03),N(0)),V.add(N(.75),[0,.12,0]),pick([[.7,.15,.12],[.12,.32,.6],[.15,.42,.25],[.85,.82,.75]]),0,false);
   if(o.k=='loja')for(let f=1;f<fl;f++)for(let i=0;i<n;i++)win(.3+(i+.5)*s,g1+(f-1)*3+.95,1.6,1.25,b0)}
  else if(o.k=='vago'){bx(0,o.w,-1,.9+R()*.6,0,.14,[.66,.60,.55],1)}
  else if(o.k=='igreja'){const c=[.93,.89,.80];bx(0,0,0,0,0,0,c,1);const a0=-o.w/2,a1=o.w/2,b0=-o.d/2,b1=o.d/2;bx(a0,a1,-1,8,b0,b1,c,1);const r0=P(0,13,b0-.6),r1=P(0,13,b1+.4);for(const s of[a0-.6,a1+.6]){const e0=P(s,7.7,b0-.6),e1=P(s,7.7,b1+.4);let n=V.norm(V.cross(V.sub(e1,e0),V.sub(r0,e0)));if(n[1]<0)n=V.mul(n,-1);B.quad(e0,e1,r1,r0,n,TEL[0],2,[0,0,o.d,0,o.d,7,0,7])}
   for(const[b,s]of[[b0,-1],[b1,1]]){const t=P(0,12.7,b);B.quad(P(a0,8,b),P(a1,8,b),t,t,[o.nx*s,0,o.nz*s],c,1,[0,3,4,3,3,4,3,4])}
   bx(-2.2,2.2,-1,20,b0-2.4,b0+1.6,c,1);const t=P(0,26,b0-.4),q=[P(-2.5,20,b0-2.7),P(2.5,20,b0-2.7),P(2.5,20,b0+1.9),P(-2.5,20,b0+1.9)];for(let i=0;i<4;i++){let n=V.norm(V.cross(V.sub(q[(i+1)%4],q[i]),V.sub(t,q[i])));if(n[1]<0)n=V.mul(n,-1);B.quad(q[i],q[(i+1)%4],t,t,n,TEL[1],2,[0,0,4,0,2,5,2,5])}
   bx(-.07,.07,25.8,28.4,b0-.47,b0-.33,[.9,.9,.88],0);bx(-.7,.7,27.2,27.36,b0-.47,b0-.33,[.9,.9,.88],0);fr(-1,1,0,3.4,b0-2.43,[.36,.22,.13],8);for(const h of[8,14])fr(-.7,.7,h,h+3,b0-2.43,[.1,.12,.16],3);for(let i=0;i<5;i++)for(const s of[1,-1]){const b=b0+3+i*4.4;B.quad(P(s*(a1+.03),2.5,b),P(s*(a1+.03),2.5,b+1.4),P(s*(a1+.03),6,b+1.4),P(s*(a1+.03),6,b),[o.ux*s,0,o.uz*s],[.14,.16,.24],3)}}
  else{const c=[.90,.89,.84],a0=-o.w/2,a1=o.w/2,b0=-o.d/2,b1=o.d/2,H=o.k=='pref'?8:5;bx(a0,a1,-1,H,b0+2,b1,c,1);bx(a0-.6,a1+.6,H,H+.7,b0,b1+.3,[.72,.73,.72],0);for(let a=a0+.6;a<=a1-.5;a+=(o.w-1.2)/6)bx(a-.2,a+.2,-1,H,b0+.3,b0+.7,[.94,.94,.92],1);for(let f=0;f<(H>6?2:1);f++)for(let i=0;i<6;i++)fr(a0+1.2+i*(o.w-1.6)/6,a0+3.9+i*(o.w-1.6)/6,.7+f*3.7,3+f*3.7,b0+1.97,[.1,.13,.15],3);if(o.k=='pref')sign(-4,4,H-.05,H+1.5,b0-.04,23)}
  return}
 if(o.k=='arvore')return tree(B,F,[o.x,g(o.x,o.z)-.1,o.z],o.s,o.r);
 if(o.k=='poste'){const y=g(o.x,o.z),c=[.62,.61,.58];B.tube([o.x,y-.3,o.z],[o.x,y+9,o.z],.17,.11,6,c,0);const L=[-o.nz,0,o.nx];B.box([o.x,y+8.4,o.z],[o.nx*.95,0,o.nz*.95],[0,.06,0],V.mul(L,.05),[.45,.38,.30],0);
  B.tube([o.x,y+7.1,o.z],[o.x-o.nx*2.1,y+7.6,o.z-o.nz*2.1],.035,.03,4,c,0);B.box([o.x-o.nx*2.2,y+7.55,o.z-o.nz*2.2],[o.nx*.32,0,o.nz*.32],[0,.06,0],V.mul(L,.12),[.5,.5,.5],0);B.quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[o.x-o.nx*(2.2+a*.28),y+7.47,o.z-o.nz*(2.2+a*.28)].map((v,i)=>v+L[i]*b*.1)),[0,-1,0],[.62,.55,.42],4);
  if(o.last){const[lx,lz,mx,mz]=o.last,ly=g(lx,lz);for(const[q,h]of[[-.85,8.5],[0,8.5],[.85,8.5],[-.12,6.7],[-.12,6.5]]){let pr=null;for(let i=0;i<=8;i++){const t=i/8,p=[mix(lx+mx*q,o.x+o.nx*q,t),mix(ly,y,t)+h-(h<7?1.0:.6)*4*t*(1-t),mix(lz+mz*q,o.z+o.nz*q,t)];if(pr){Lm.v(pr,[0,1,0],[.05,.05,.05],0);Lm.v(p,[0,1,0],[.05,.05,.05],0)}pr=p}}}
  else if(o.a)B.box([o.x+o.nx*.0,y+7.7,o.z],V.mul(L,.28),[0,.42,0],[o.nx*.28,0,o.nz*.28],[.45,.47,.48],5);return}
 if(o.k=='placa'){const y=g(o.x,o.z);B.tube([o.x,y-.2,o.z],[o.x,y+2.9,o.z],.035,.035,5,[.55,.56,.57],5);o.nm.forEach((n,i)=>{const q=W.plate[n];if(!q)return;const d=i?[-o.uz,o.ux]:[o.ux,o.uz],h=y+2.55-i*.3,w=.72;for(const s of[1,-1]){const nn=[-d[1]*s,0,d[0]*s],e=.015*s,pt=(a,b)=>[o.x+d[0]*a-d[1]*e,h+b,o.z+d[1]*a+d[0]*e],u0=s>0?q[0]+.5:q[0],u1=s>0?q[0]:q[0]+.5;B.quad(pt(-w,-.12),pt(w,-.12),pt(w,.12),pt(-w,.12),nn,[1,1,1],9,[u1,q[1]+.0156,u0,q[1]+.0156,u0,q[1],u1,q[1]])}});return}
 if(o.k=='trilho'){const{a,b}=o,l=hyp(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,n=Math.ceil(l/8);for(let i=0;i<n;i++){const s0=i*l/n,s1=(i+1)*l/n,pt=(s,q,h)=>{const x=a[0]+ux*s-uz*q,z=a[1]+uz*s+ux*q;return[x,g(x,z)+h,z]};B.quad(pt(s0,-1.6,.03),pt(s1,-1.6,.03),pt(s1,1.6,.03),pt(s0,1.6,.03),[0,1,0],[.36,.31,.28],0);const m=(s0+s1)/2;if(W.sdf(pt(m,0,0)[0],pt(m,0,0)[2])>1)for(let s=s0;s<s1;s+=.9)B.quad(pt(s,-1.25,.07),pt(s+.25,-1.25,.07),pt(s+.25,1.25,.07),pt(s,1.25,.07),[0,1,0],[.22,.17,.14],0);
   for(const q of[-.55,.55]){const p=pt(s0,q,.1),r=pt(s1,q,.1);B.quad(pt(s0,q-.04,.12),pt(s1,q-.04,.12),pt(s1,q+.04,.12),pt(s0,q+.04,.12),[0,1,0],[.62,.60,.58],5);B.quad(pt(s0,q-.04,.12),pt(s1,q-.04,.12),pt(s1,q-.04,0),pt(s0,q-.04,0),[uz,0,-ux],[.3,.22,.18],0);B.quad(pt(s0,q+.04,.12),pt(s1,q+.04,.12),pt(s1,q+.04,0),pt(s0,q+.04,0),[-uz,0,ux],[.3,.22,.18],0)}}return}
 if(o.k=='lombada'){const b=o.b,n=8;for(let i=0;i<n;i++)for(let j=0;j<8;j++){const pt=(i,j)=>{const a=(i/n*2-1)*b.l,q=(j/8*2-1)*b.hw,x=b.x+b.ux*a+b.uz*q,z=b.z+b.uz*a-b.ux*q;return[x,g(x,z)+.012+b.h*(Math.cos(a/b.l*PI)*.5+.5),z]},c=(i+j*2)%4<2?[.85,.64,.08]:[.13,.13,.14];let A=pt(i,j),C=pt(i+1,j),D=pt(i+1,j+1),E=pt(i,j+1),nn=V.norm(V.cross(V.sub(C,A),V.sub(E,A)));if(nn[1]<0)nn=V.mul(nn,-1);B.quad(A,C,D,E,nn,c,5)}}}
function tree(B,F,p,s,seed,bush){const R=rng(seed),H=(2.5+R()*1)*s,rad=(2+R()*.9)*s,hue=R(),c=bush?[.42,.62,.30]:hue<.12?[.80,.66,.22]:hue<.2?[.72,.42,.66]:[.40+R()*.14,.52+R()*.12,.27];if(!bush){B.tube(p,[p[0]+.1*s,p[1]+H,p[2]],.17*s,.11*s,6,[.30,.24,.20],0);for(let i=0;i<3;i++){const a=i*2.1+R();B.tube([p[0]+.08*s,p[1]+H*.85,p[2]],[p[0]+Math.cos(a)*rad*.55,p[1]+H+rad*.45,p[2]+Math.sin(a)*rad*.55],.08*s,.03*s,4,[.28,.22,.18],0)}}
 const C=[p[0],p[1]+(bush?rad*.55:H+rad*.45),p[2]],n=bush?6:17;for(let i=0;i<n;i++){const a=i*2.399,yy=1-2*(i+.5)/n,rr=Math.sqrt(1-yy*yy),d=[Math.cos(a)*rr,yy*.62,Math.sin(a)*rr],q=V.add(C,V.mul(d,rad*.56)),sz=rad*(.62+R()*.25),t=R()*PI,pi=(R()-.5)*1.1,X=[Math.cos(t)*sz,0,Math.sin(t)*sz],Y=[-Math.sin(t)*Math.sin(pi)*sz,Math.cos(pi)*sz,Math.cos(t)*Math.sin(pi)*sz],sh=.55+.45*(yy*.5+.5)+R()*.08;
  const P4=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>V.add(q,V.add(V.mul(X,u),V.mul(Y,v)))),k=F.nv,uv=[[0,1],[1,1],[1,0],[0,0]];P4.forEach((v,j)=>F.v(v,V.norm(V.add(V.sub(v,C),[0,rad*.35,0])),[c[0]*sh,c[1]*sh,c[2]*sh],6,...uv[j]));F.i.push(k,k+1,k+2,k,k+2,k+3)}}
W.ensure=(c)=>{if(c.m)return;const B=new Mesh,F=new Mesh,L=new Mesh;for(const o of c.it)buildItem(o,B,F,L);c.m={s:B.upload(),f:F.nv?F.upload():null,l:L.nv?L.upload(true):null}};
W.drop=c=>{if(!c.m)return;c.m.s.free();c.m.f&&c.m.f.free();c.m.l&&c.m.l.free();c.m=null};
// ---- chão em blocos + pintura de solo
W.initGL=()=>{W.mapT=texture(W.px,W.gw,W.gh,{fmt:gl.RG,int:gl.RG8,clamp:1});W.atlas=makeAtlas();W.leaf=makeLeaf();W.noiseT=texture(NOISE,NS,NS,{mip:1,aniso:1});W.ground=[];
 const S=128,n=16;for(let x=W.x0-S;x<W.x0+W.sx+S;x+=S)for(let z=W.z0-S;z<W.z0+W.sz+S;z+=S){const m=new Mesh;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const X=x+i*S/n,Z=z+j*S/n;m.v([X,hgt(X,Z),Z],[0,1,0],[0,0,0],0)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;m.i.push(q,q+n+1,q+n+2,q,q+n+2,q+1)}W.ground.push({x:x+S/2,z:z+S/2,m})}
 const gAt=(x,z)=>W.ground[Math.floor((x-W.x0+S)/S)*Math.ceil((W.sz+2*S)/S)+Math.floor((z-W.z0+S)/S)];
 const dec=(x,z,ux,uz,hl,hw,c,al=235)=>{const g=gAt(x,z);if(!g)return;const n=Math.max(1,Math.ceil(hl/3)),m=g.m;for(let i=0;i<n;i++){const a0=-hl+2*hl*i/n,a1=-hl+2*hl*(i+1)/n,k=m.nv;for(const[a,b]of[[a0,-hw],[a1,-hw],[a1,hw],[a0,hw]]){const X=x+ux*a-uz*b,Z=z+uz*a+ux*b;m.v([X,hgt(X,Z)+.018,Z],[0,1,0],c,al)}m.i.push(k,k+2,k+1,k,k+3,k+2)}};
 const WH=[.93,.93,.90],YE=[.95,.72,.12];
 for(const e of W.edges){const deep=(p,o)=>W.sdf(p.x,p.z)<-(e.hw-o)-.2?false:true;
  if(e.c==1){for(let s=e.hw+3;s<e.L-e.hw-3;s+=4){const p=along(e.p,s);if(W.sdf(p.x,p.z)>-e.hw-.9){dec(p.x,p.z,p.ux,p.uz,2,.055,YE);dec(p.x-p.uz*.2,p.z+p.ux*.2,p.ux,p.uz,2,.055,YE)}}
   for(let s=12;s<e.L-12;s+=6)for(const q of[-3.7,3.7]){const p=along(e.p,s);dec(p.x-p.uz*q,p.z+p.ux*q,p.ux,p.uz,1.1,.05,WH)}}
  else for(let s=12;s<e.L-12;s+=7){const p=along(e.p,s);dec(p.x,p.z,p.ux,p.uz,1.3,.05,YE,190)}
  // faixas de pedestre
  for(const[nd,s,sg]of[[e.a,0,1],[e.b,e.L,-1]]){const ad=W.adj[nd];if(ad.length<3||!ad.some(a=>a[1].c==1))continue;let o=0;for(const a of ad)if(a[1]!=e)o=Math.max(o,a[1].hw);const S=s+sg*(o+3.4);if(e.L<o*2+16)continue;const p=along(e.p,S);for(let q=-e.hw+.7;q<e.hw-.5;q+=.95)dec(p.x-p.uz*q,p.z+p.ux*q,p.ux,p.uz,1.5,.24,WH);const p2=along(e.p,S+sg*2.6);dec(p2.x,p2.z,-p2.uz,p2.ux,e.hw-.5,.17,WH)}}
 for(let s=5;s<W.br.L;s+=8){const p=along(W.br.p,s);for(const q of[-6.2,6.2])dec(p.x-p.uz*q,p.z+p.ux*q,p.ux,p.uz,1.8,.07,WH);for(const q of[-.35,.35])dec(p.x-p.uz*q,p.z+p.ux*q,p.ux,p.uz,4,.08,YE);for(const q of[-11.6,11.6])dec(p.x-p.uz*q,p.z+p.ux*q,p.ux,p.uz,4,.07,WH)}
 for(const g of W.ground)g.m=g.m.upload()};
// ---- rota: Dijkstra entre pontos da etapa
W.path=(wp)=>{const out=[],used=new Set;for(let w=1;w<wp.length;w++){const S=wp[w-1],T=wp[w],D=new Map([[S,0]]),P=new Map,Q=new Set([S]);while(Q.size){let u=-1,b=1e9;for(const q of Q)if(D.get(q)<b){b=D.get(q);u=q}Q.delete(u);if(u==T)break;for(const[v,e]of W.adj[u]){const d=b+e.L*(e.c?0.93:1);if(d<(D.get(v)??1e9)){D.set(v,d);P.set(v,[u,e]);Q.add(v)}}}
  const seq=[];let c=T;while(c!=S){const p=P.get(c);if(!p)throw Error('sem rota '+S+'-'+T);seq.unshift([p[1],p[0],c]);c=p[0]}for(const[e,a]of seq){used.add(e.i);const pts=e.a==a?e.p:[...e.p].reverse();for(const q of pts){const l=out[out.length-1];if(!l||hyp(l[0]-q[0],l[1]-q[1])>.5)out.push(q)}}}
 return{pts:out,used}};
