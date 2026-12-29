/* Tanulófigura: térbeli csontváz (váll, könyök, csípő, térd), oldal-, elöl- és hátulnézetben is.
   Egység: testmagasság. Tengelyek a testhez képest: F előre, R jobbra, U felfelé. */
const BOR=[['#F1CBAA','#D9A884'],['#D8A67F','#BB8660'],['#F6DAC0','#DFB795'],['#B27C5A','#925F41']],HAJ=[['#4A3427','#33231A'],['#2B2430','#1B161F'],['#8A5A33','#6B4324'],['#C9964F','#A67637']],NADR=[['#26304F','#1A223A'],['#3A4666','#2A344F'],['#4B4F63','#373A4B']],CIPO=['#E9EEF5','#FF7A59','#3FA7D6','#F2C94C'];
const sotet=(h,k)=>{const n=parseInt(h.slice(1),16);return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(clamp(k<0?v*(1+k):v+(255-v)*k,0,255)).toString(16).padStart(2,'0')).join('')},_ar={},arny=h=>_ar[h]??=/^#[0-9a-f]{6}$/i.test(h)?sotet(h,-.17):h,_ls={},feny_=h=>_ls[h]??=/^#[0-9a-f]{6}$/i.test(h)?sotet(h,.16):h;
const URES=[];let JELPOD=URES,ZOKNI=false;
/* lépésciklus: a megtett úttal arányos, ezért a láb nem csúszik a földön */
const CIK=v=>clamp(5.4+v*.32,6.5,15.5);
function fazis(f,t){const k=f.k,n=k.length;if(f._cn!==n){f._cp=[0];for(let i=1;i<n;i++){const d=Math.hypot(k[i][1]-k[i-1][1],(k[i][2]-k[i-1][2])*.7),T=k[i][0]-k[i-1][0];f._cp[i]=f._cp[i-1]+(T>0?d/CIK(d/T):0)}f._cn=n}
 if(t<=k[0][0])return 0;let a=1,b=n;while(a<b){const m=a+b>>1;k[m][0]>t?b=m:a=m+1}if(a>=n)return f._cp[n-1];const p=k[a-1],q=k[a],u=(t-p[0])/(q[0]-p[0]),e=k.lin?u:lerp(u,ease(u),.55);return lerp(f._cp[a-1],f._cp[a],e)}
/* tartások: medence magassága, dőlés, két láb és két kéz célja. Láb: [F,R,U]; kéz: a vállhoz képest, abs=1 esetén a talajhoz. */
const TART={
 all:{m:.475,d:.02,l:[[.0,-.075,0],[.0,.075,0]],k:[[.03,-.045,-.27],[.03,.045,-.27]]},
 jog:(t,n)=>{const p=t*9+n,a=Math.sin(p);return{m:.465+.012*Math.abs(a),d:.07,l:[[.02,-.06,Math.max(0,a)*.15],[.02,.06,Math.max(0,-a)*.15]],k:[[.14-a*.09,-.02,-.08-a*.05],[.14+a*.09,.02,-.08+a*.05]]}},
 squat:(t,n,pk)=>{const u=.5-.5*Math.cos(pk*6);return{m:.475-.2*u,d:.05+.55*u,l:[[.02,-.1,0],[.02,.1,0]],k:[[lerp(.03,.25,u),-.02,lerp(-.27,.0,u)],[lerp(.03,.25,u),.02,lerp(-.27,.0,u)]]}},
 jump:(t,n,pk)=>{const u=(pk*1.7)%1,a=Math.sin(u*Math.PI),g=1-a;return{y:a*.25,m:.475-.1*g*g,d:.12*g,l:[[-.02*a,-.07-.03*a,0],[-.02*a,.07+.03*a,0]],k:[[.06,-.1,lerp(-.2,.24,a)],[.06,.1,lerp(-.2,.24,a)]]}},
 low:()=>({m:.33,d:.42,l:[[.05,-.11,0],[-.04,.11,0]],k:[[.2,-.02,-.12],[.2,.02,-.12]]}),
 bal:(t,n)=>({m:.48,d:.03+.02*Math.sin(t*2+n),w:.03*Math.sin(t*3+n),l:[[0,-.015,0],[.06,.09,.23]],k:[[.02,-.26,.0+.03*Math.sin(t*3+n)],[.02,.26,.0-.03*Math.sin(t*3+n)]]}),
 cheer:(t,n)=>{const a=Math.abs(Math.sin(t*6+n));return{y:a*.06,m:.46,d:-.03,l:[[0,-.08,0],[0,.08,0]],k:[[.03,-.09,.265],[.03,.09,.265]],mos:1}},
 clap:(t,n)=>{const a=Math.abs(Math.sin(t*7+n));return{m:.472,d:.02,l:[[0,-.075,0],[0,.075,0]],k:[[.2,.05-.07*a+.03,-.02],[.2,-.05+.07*a-.03,-.02]],mos:1}},
 bear:(t,n,pk,p)=>{const a=Math.sin(p),b=Math.cos(p);return{m:.4,d:1.95,fej:.75,l:[[-.06+a*.1,-.08,Math.max(0,b)*.05],[-.06-a*.1,.08,Math.max(0,-b)*.05]],k:[[.3-a*.09,-.09,Math.max(0,-b)*.05],[.3+a*.09,.09,Math.max(0,b)*.05]],abs:1}},
 spider:(t,n,pk,p)=>{const a=Math.sin(p),b=Math.cos(p);return{m:.2,d:-1.25,fej:-.75,l:[[.24+a*.06,-.1,Math.max(0,b)*.04],[.24-a*.06,.1,Math.max(0,-b)*.04]],k:[[-.35-a*.05,-.13,Math.max(0,-b)*.04],[-.35+a*.05,.13,Math.max(0,b)*.04]],abs:1,hat:1}},
 push:(t,n,pk)=>{const u=.5+.5*Math.cos(pk*4);return{m:lerp(.1,.2,u),d:lerp(1.48,1.27,u),fej:.8,l:[[-.46,-.05,.02],[-.46,.05,.02]],k:[[.27,-.15,0],[.27,.15,0]],abs:1}},
 frog:(t,n,pk,p,la)=>{const a=clamp(la*3.4);return{m:lerp(.22,.42,a),d:lerp(.75,.65,a),l:[[lerp(.04,-.2,a),-.12,lerp(0,.05,a)],[lerp(.04,-.2,a),.12,lerp(0,.05,a)]],k:a>.5?[[.26,-.03,.05],[.26,.03,.05]]:[[.2,-.03,-.2],[.2,.03,-.2]]}}};
/* kézbe csapás: a sor eleje kinyújtja a kezét a visszaérkező felé */
TART.hand=()=>({m:.47,d:.08,l:[[0,-.08,0],[.03,.08,0]],k:[[.02,-.05,-.27],[.12,.23,-.03]]});
TART.kneel=TART.hide=TART.low;
const kev=(a,b,w)=>{if(w<=0)return a;if(w>=1)return b;const v=(x,y)=>x.map((q,i)=>q.map((z,j)=>lerp(z,y[i][j],w)));return{m:lerp(a.m,b.m,w),d:lerp(a.d,b.d,w),y:lerp(a.y||0,b.y||0,w),w:lerp(a.w||0,b.w||0,w),fej:lerp(a.fej||0,b.fej||0,w),cs:lerp(a.cs||0,b.cs||0,w),l:v(a.l,b.l),k:v(a.k,b.k),mos:w>.5?b.mos:a.mos}};
/* futás: talajfogás és lendítés; a = 0..1 mennyire fut, különben séta */
function lepes(p,fut,er){const L=[],K=[];for(const g of[0,1]){const u=((p/(2*Math.PI)+g*.5)%1+1)%1,tam=lerp(.6,.4,fut),h=lerp(.17,.25,fut)*er;let F,U;if(u<tam){const q=u/tam;F=lerp(h,-h*1.05,q);U=q>.72?(q-.72)*.16:0}else{const q=(u-tam)/(1-tam);F=lerp(-h*1.05,h,ease(q));U=Math.sin(Math.PI*Math.pow(q,.8))*lerp(.07,.24,fut)*er+(q<.2?.045*(1-q*5):0)}
  L.push([F,(g?1:-1)*lerp(.06,.04,fut),U]);const s=Math.sin((u-tam/2)*2*Math.PI+Math.PI);K.push([lerp(.02,.045,fut)-s*lerp(.1,.135,fut)*er,(g?-1:1)*lerp(.0,.03,fut),lerp(-.265,-.13,fut)-s*lerp(.02,.075,fut)*er])}
 return{m:.47-.012*fut+Math.cos(p*2)*lerp(.006,.017,fut)*er,y:Math.max(0,Math.cos(p*2+.6))*.035*fut*er,d:lerp(.05,.24,fut)*er,l:L,k:K,cs:Math.sin(p)*.35*er}}
const huz=(pts,f)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=f;c.fill()};
function cso(a,b,ra,rb,f){const g=Math.atan2(b[1]-a[1],b[0]-a[0]);c.beginPath();c.arc(a[0],a[1],ra,g+Math.PI/2,g+Math.PI*1.5);c.arc(b[0],b[1],rb,g-Math.PI/2,g+Math.PI/2);c.closePath();c.fillStyle=f;c.fill()}
/* végtagrész árnyékkal: a sötét alap jobb alul marad meg, a fény balról fentről jön */
const vt=(a,b,ra,rb,col,ar)=>{cso(a,b,ra,rb,ar);cso([a[0]-ra*.2,a[1]-ra*.12],[b[0]-rb*.2,b[1]-rb*.12],ra*.78,rb*.78,col)};
const KOR=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)]);
function burok(L){const P0=[];for(const[p,r]of L)for(const[a,b]of KOR)P0.push([p[0]+a*r,p[1]+b*r]);P0.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const x=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),A0=[],B0=[];for(const p of P0){while(A0.length>1&&x(A0[A0.length-2],A0[A0.length-1],p)<=0)A0.pop();A0.push(p)}for(const p of P0.reverse()){while(B0.length>1&&x(B0[B0.length-2],B0[B0.length-1],p)<=0)B0.pop();B0.push(p)}A0.pop();B0.pop();return A0.concat(B0)}
/* két csontos végtag: a térd és a könyök helye */
function iz(a,b,l1,l2,h){let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],D=Math.hypot(...d)||1e-6,M=(l1+l2)*.995;d=d.map(v=>v/D);if(D>M){b=a.map((v,i)=>v+d[i]*M);D=M}const x=clamp((l1*l1-l2*l2+D*D)/(2*D),-l1,l1),y=Math.sqrt(Math.max(0,l1*l1-x*x)),s=h[0]*d[0]+h[1]*d[1]+h[2]*d[2];let n=h.map((v,i)=>v-s*d[i]);const N=Math.hypot(...n)||1;n=n.map(v=>v/N);return[a.map((v,i)=>v+d[i]*x+n[i]*y),b]}
function nezes(f,t,cel,hi,old,po){const q=at(f.k,t),a0=at(f.k,Math.max(f.k[0][0],t-.1)),a1=at(f.k,t+.1),vx=(a1[0]-a0[0])/.2,vy=(a1[1]-a0[1])*.7/.2,er=clamp(Math.hypot(vx,vy)/7),d0=dirAt(f,t);
 let ny=[d0*.8,.75];if(JELPOD.length){let nx=0,nz=0,S=0;for(const p of JELPOD){const x=p.x-q[0],z=(p.y-q[1])*.7,w=1/(x*x+z*z+6);nx+=x*w;nz+=z*w;S+=w}const N=Math.hypot(nx,nz)/S;if(N>.4){const g=clamp(N/2);ny=[lerp(ny[0],nx/S/N+d0*.12,g),lerp(ny[1],nz/S/N+.22,g)]}}
 let W0=1-er*.85,mx=vx/6,my=vy/6;if(old){mx*=.18;my=my*.18+er}let x=mx+ny[0]*W0,y=my+ny[1]*W0;if(cel){const cx=cel.x-q[0],cy=(cel.y-q[1])*.7+.35,N=Math.hypot(cx,cy)||1,M=Math.hypot(x,y)||1;x=lerp(x/M,cx/N*1.3,hi);y=lerp(y/M,cy/N*1.3,hi)}
 let th=Math.atan2(y,x);if(po==='bear'||po==='spider'||po==='push'){const o=er>.3?Math.sign(vx||d0):d0;if(Math.abs(Math.cos(th))<.75||po==='push')th=o>0?.3:Math.PI-.3}return th}
/* a leütött pod és a leütés mértéke (0..1) */
function celpont(f,t,q){let hi=0,ht=0;for(const a of f.hit||[]){const w=t<a?clamp(1-(a-t)/.3):clamp(1-(t-a-.05)/.32);if(w>hi){hi=w;ht=a}}hi=ease(hi);let cel=null;if(hi>.01){let b=99;for(const p of JELPOD){const D=Math.hypot(p.x-q[0],(p.y-q[1])*.7),e=(p.ev||[]).some(e=>Math.abs(e[1]-ht)<.25)?0:4;if(D<8&&D+e<b){b=D+e;cel=p}}}return{hi,cel}}
/* merre néz: 20-szor másodpercenként kiszámolt, simított iránysor, ezért a fordulás folyamatos, és bárhová tekerve ugyanaz */
function nezet(f,t){const T0=f.k[0][0],H=.05,n=Math.max(0,(t-T0)/H),i=Math.floor(n);let Y=f._y;if(!Y||f._yk!==f.k.length||f._yp!==JELPOD){Y=f._y=[];f._yk=f.k.length;f._yp=JELPOD}
 while(Y.length<i+2){const u=T0+Y.length*H+.13,q=at(f.k,u),{hi,cel}=celpont(f,u,q);let po=null;for(const p of f.pose||[])if(u>=p[0]&&u<=p[1])po=p[2];const g=nezes(f,u,cel,hi,f.fm?.(u)===FORMA_OLDAL(),po),e=Y[Y.length-1];if(e===undefined){Y.push(g);continue}let d=(g-e)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;if(Math.abs(d)>2.9&&f._yd)d=Math.abs(d)*f._yd;f._yd=Math.sign(d);Y.push(e+clamp(d*.4,-.55,.55))}
 return lerp(Y[i],Y[i+1],n-i)}
function fig(f,t){const q=at(f.k,t);if(!q)return;const[X,Y0,s]=P(q[0],q[1]),h=190*s*(f.kid?.8:1)*(1+((f.n||0)*7%5-2)*.012),n=f.n||0;
 // sebesség és irány, simítva
 const T0=f.k[0][0],a0=at(f.k,Math.max(T0,t-.14)),a1=at(f.k,t+.14),vx=a1[0]-a0[0],vy=(a1[1]-a0[1])*.7,sp=Math.hypot(vx,vy)/.28,er=clamp(sp/7),fut=clamp((sp-11)/9),d0=dirAt(f,t);
 const{hi,cel}=celpont(f,t,q);
 let po=null,pk=0,pw=0;for(const p of f.pose||[])if(t>=p[0]&&t<=p[1]){po=p[2];pk=t-p[0];pw=ease(clamp(Math.min(t-p[0],p[1]-t+.02)/.2))}
 if(po&&!TART[po])po=null;
 const fm=f.fm?.(t),old=fm===FORMA_OLDAL();
 const th=nezet(f,t,old);
 const C=Math.cos(th),Z=Math.sin(th),ph=fazis(f,t)*2*Math.PI+n*1.3,la=f.lift?f.lift(t)/190/(f.kid?.8:1):0;
 // tartás
 const id=TART.all,lz=Math.sin(t*2.1+n)*.004;let b={...id,m:id.m+lz,k:id.k.map((k,i)=>[k[0]+Math.sin(t*1.3+n+i)*.012,k[1],k[2]])},ab=0,L0=null;
 const mz=er>.02&&!(po&&['bear','spider','frog','push'].includes(po));
 if(mz){let L;if(old){const u=Math.sin(ph*1.2);L={m:.44+.012*Math.abs(u),d:.12,l:[[0,-.1-.07*u,Math.max(0,Math.cos(ph*1.2))*.06],[0,.1+.07*u,Math.max(0,-Math.cos(ph*1.2))*.06]],k:[[.1,-.14,-.08],[.1,.14,-.08]]}}
  else if(fm?.hop&&fm.p!=='frog'){const a=clamp(la*4.2),egy=fm.hop===30,kt=fm.hop===40;if(kt||egy)L={m:lerp(.4,.48,a),d:lerp(.3,.1,a),l:[[lerp(.05,-.03,a),egy?-.01:-.045,0],egy?[-.13,.07,.2]:[lerp(.05,-.03,a),.045,0]],k:[[lerp(-.05,.16,a),-.08,lerp(-.2,.02,a)],[lerp(-.05,.16,a),.08,lerp(-.2,.02,a)]]};
   else{const g=Math.floor((t*6+n)/Math.PI)%2,e=[[lerp(.03,-.14,a),0,.02*a],[lerp(.02,.15,a),0,lerp(.05,.22,a)]],k=[[lerp(0,.2,a),-.03,lerp(-.22,.02,a)],[lerp(0,-.12,a),.03,-.2]];L={m:lerp(.43,.48,a),d:.12,l:g?[e[0],e[1]]:[e[1],e[0]],k:g?k:[[k[1][0],-.03,k[1][2]],[k[0][0],.03,k[0][2]]]};L.l=L.l.map((v,i)=>[v[0],(i?1:-1)*.05,v[2]])}}
  else L=lepes(ph,fut,Math.max(er,.35));b=kev(b,L,ease(er))}
 if(po){const v=TART[po],p=typeof v==='function'?v(t,n,pk,ph*1.15,la):v;const w=['clap','cheer','jog','squat','jump','bal','low','hand'].includes(po)?pw*(1-er):pw;if(p.abs){ab=w>.5;const r=kev({...b,k:ab?p.k:b.k},p,w);if(!ab)r.k=b.k;b=r}else b=kev(b,p,w)}
 // leütés: előrelépve lehajol, a kéz a podon
 let keztol=null,labtol=null;if(cel){const D=Math.hypot((cel.x-q[0])*17.6*s,(cel.y-q[1])*6.6*s/.32)/h,e=clamp(D,.12,.34),mg=(17*s*(cel.sc||1)+(cel.lift||0)*s)/h+.015;if(f.lab){b=kev(b,{m:.46,d:-.08,l:[[0,-.03,0],[e,.03,mg]],k:[[.06,-.2,-.1],[.02,.2,-.08]]},hi)}
  else{const mag=clamp(mg*1.4,0,.4);b=kev(b,{m:lerp(.27,.45,mag/.4),d:lerp(1.14,.5,mag/.4),fej:.35,l:[[-.2,-.07,.015],[.1,.08,0]],k:[[-.02,-.14,-.16],[.1,.03,-.25]]},hi);keztol=[e,0,mg]}}
 const bm=typeof f.ball==='function'?f.ball(t):f.ball||0,bz=bm===2?62:Math.abs(Math.sin(t*8+n))*62,bF=bm===2?.2:.27,bR=bm===2?0:.1;if(bm&&!cel)keztol=[bF-.03,bR,bm===2?.5:Math.max((34+bz)/152+.01,.4)];f._th=th;
 const Yt=Y0-(f.lift?f.lift(t)*s:0)-(b.y||0)*h,vet=(p)=>{const gx=p[0]*C-p[1]*Z,gz=p[0]*Z+p[1]*C;return[X+gx*h,Yt-p[2]*h+gz*h*.3,gz]};
 el(X,Y0+3*s,lerp(po&&['push','bear','spider'].includes(po)?lerp(34,po==='push'?88:58,pw):34,26,clamp(la*3))*s,lerp(12,8,clamp(la*3))*s*1,'rgba(15,25,60,.26)');
 // csontok
 const sd=Math.sin(b.d),cd=Math.cos(b.d),cs=b.cs||0,med=[-sd*.03,b.w||0,b.m],nyak=[med[0]+sd*.3,med[1],med[2]+cd*.3],vs=g=>[nyak[0]-g*Math.sin(cs)*.1*cd-sd*.025,nyak[1]+g*Math.cos(cs)*.1,nyak[2]-cd*.028+g*Math.sin(cs)*.1*sd],cp=g=>[med[0]+g*Math.sin(cs*.5)*.03,med[1]+g*.047,med[2]];
 const bo=BOR[n%4],hj=HAJ[(n*3+1)%4],na=f.pt?[f.pt,arny(f.pt)]:NADR[n%3],mez=[f.c||'#FFFFFF',(f.c||'#fff').toLowerCase()==='#ffffff'||(f.c||'')==='#fff'?'#D5DCE8':arny(f.c)],ci=CIPO[(n*5+2)%4];c.lineCap='round';c.lineJoin='round';
 const rajz=[];
 for(const[i,g]of[[0,-1],[1,1]]){const a=cp(g),l=b.l[i],bk=[l[0],l[1],l[2]+.045];const[tr,bo2]=iz(a,bk,.222,.222,[b.hat?.3:1,g*.12,.25]);const A1=vet(a),B1=vet(tr),D1=vet(bo2),lg=[bo2[0]+.075,bo2[1]+g*.008,bo2[2]-.028+(l[2]>.05&&!b.abs?-.03:0)],E1=vet(lg),sk=vet([bo2[0]-.018,bo2[1],bo2[2]-.026]);
  rajz.push([(A1[2]+D1[2])/2-(b.hat?0:.02),()=>{vt(B1,D1,h*.034,h*.024,bo[0],bo[1]);const zk=[lerp(B1[0],D1[0],.72),lerp(B1[1],D1[1],.72)];vt(zk,D1,h*.028,h*.026,'#F7F9FC','#CBD3DF');vt(A1,B1,h*.05,h*.036,bo[0],bo[1]);const cz=[lerp(A1[0],B1[0],.62),lerp(A1[1],B1[1],.62)];vt(A1,cz,h*.058,h*.052,na[0],na[1]);cso(sk,E1,h*.03,h*.026,ZOKNI?'#CBD3DF':arny(ci));cso([sk[0],sk[1]-h*.008],[E1[0],E1[1]-h*.007],h*.028,h*.023,ZOKNI?'#F7F9FC':ci);if(!ZOKNI)cso([sk[0],sk[1]+h*.022],[E1[0],E1[1]+h*.018],h*.009,h*.008,'#fff')}])}
 const kar=(i,g)=>{const a=vs(g),k=bm===2&&!cel?[.17,-g*.02,-.18]:b.k[i];let z=ab?k.slice():[a[0]+k[0],a[1]+k[1],a[2]+k[2]];if(keztol&&i===1)z=z.map((v,j)=>lerp(v,keztol[j],bm&&!cel?1:hi));const[ko,ke]=iz(a,z,.142,.148,ab?[-.6,g*.8,.1]:k[2]>.15?[.1,g,0]:[-.8,g*.45,-.7]),A1=vet(a),B1=vet(ko),D1=vet(ke),v=[D1[0]+(D1[0]-B1[0])*.14,D1[1]+(D1[1]-B1[1])*.14];
  return[A1[2]*.6+D1[2]*.4+(keztol&&i===1?.05*hi:0),()=>{vt(B1,D1,h*.026,h*.019,bo[0],bo[1]);cso(D1,v,h*.022,h*.019,bo[0]);vt(A1,B1,h*.031,h*.027,bo[0],bo[1]);const uj=[lerp(A1[0],B1[0],.55),lerp(A1[1],B1[1],.55)];vt(A1,uj,h*.041,h*.039,mez[0],mez[1])}]};
 rajz.push(kar(0,-1),kar(1,1));
 const v1=vet(vs(-1)),v2=vet(vs(1)),c1=vet(cp(-1)),c2=vet(cp(1)),mk0=vet([lerp(med[0],nyak[0],.62)+cd*.018,med[1],lerp(med[2],nyak[2],.62)-sd*.018]),ny1=vet(nyak);
 rajz.push([(ny1[2]+c1[2]/2+c2[2]/2)/2,()=>{huz(burok([[c1,h*.05],[c2,h*.05],[[lerp(c1[0],v1[0],.18),lerp(c1[1],v1[1],.18)],h*.047],[[lerp(c2[0],v2[0],.18),lerp(c2[1],v2[1],.18)],h*.047]]),na[1]);
  const T1=burok([[v1,h*.036],[v2,h*.036],[mk0,h*.066],[[lerp(c1[0],v1[0],.14),lerp(c1[1],v1[1],.14)],h*.052],[[lerp(c2[0],v2[0],.14),lerp(c2[1],v2[1],.14)],h*.052]]);huz(T1,mez[1]);c.save();c.beginPath();T1.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.clip();c.translate(-h*.022,-h*.012);huz(T1,mez[0]);c.restore()}]);
 // fej
 const fd=b.d*(1-clamp(Math.abs(b.fej||0)))*.55-(b.fej>0?-b.d*.25*(b.fej>.6?1:.4):0),fe=[nyak[0]+Math.sin(b.d*.8)*.045+Math.sin(fd)*.075,nyak[1],nyak[2]+Math.cos(b.d*.8)*.045+Math.cos(fd)*.075],H1=vet(fe),r=h*.088,bil=clamp(fd,-.6,.9),szem=(az,em)=>{const e=em-bil*.8,F0=Math.cos(e)*Math.cos(az),R0=Math.cos(e)*Math.sin(az),U=Math.sin(e);return[H1[0]+(F0*C-R0*Z)*r,H1[1]-U*r*1.1+(F0*Z+R0*C)*r*.12,F0*Z+R0*C]};
 rajz.push([H1[2]+.06,()=>{const x=H1[0],y=H1[1];cso(ny1,[lerp(ny1[0],x,.6),lerp(ny1[1],y,.6)],h*.033,h*.031,bo[1]);
  const st=n%4,lo=er*Math.sin(ph*2)*.12;
  const lof=()=>{if(st===1){const b0=szem(Math.PI,.35),b1=[b0[0]-C*r*(.55+er*.5),b0[1]+r*(1.15-er*.55+lo)];cso(b0,b1,r*.3,r*.13,hj[0]);el(b0[0],b0[1],r*.2,r*.2,ci)}else if(st===3){for(const g of[-1,1]){const b0=szem(g*2,-.15);if(b0[2]>-1)cso(b0,[b0[0]-C*r*.25*er,b0[1]+r*(.75+lo)],r*.2,r*.11,hj[0])}}};
  if(Z>-.2)lof();el(x,y,r*1.09,r*1.17,hj[1]);el(x-r*.05,y-r*.05,r*1.03,r*1.11,hj[0]);
  for(const g of[-1,1]){const e=szem(g*1.62,-.08);if(e[2]>-.45)el(e[0],e[1],r*.17,r*.24,bo[1])}
  const lt=Z,o=szem(0,-.2);if(lt>-.62){const w=clamp((lt+.62)/.5);c.save();c.beginPath();c.ellipse(x,y,r,r*1.09,0,0,7);c.clip();const cx=lerp(x+C*r*1.25,x+C*r*.52,w),rx=r*lerp(.6,lerp(.86,.9,clamp(lt)),w);el(cx,o[1]+r*.12,rx,r*.95,bo[0]);c.restore();
   if(lt>-.35){const sc=Math.max(1.2,r*.105);for(const g of[-1,1]){const e=szem(g*.42,.02);e[0]-=C*r*.1;if(e[2]>-.12){const cs2=(t*.27+n*.37)%1<.03?.25:1;el(e[0],e[1],sc,sc*1.35*cs2,'#2A2430');const m=szem(g*.42,.3);c.strokeStyle=hj[1];c.lineWidth=r*.07;c.beginPath();c.moveTo(m[0]-r*.13,m[1]+r*.02);c.lineTo(m[0]+r*.13,m[1]);c.stroke()}}
    const oz=szem(0,-.18);if(oz[2]>-.3)el(oz[0]+C*r*.03,oz[1],r*.1,r*.085,Math.abs(C)>.8?bo[0]:bo[1]);const s1=szem(-.26,-.5),s2=szem(.26,-.5),s0=szem(0,-.64);if(s0[2]>-.05){c.strokeStyle='#9C4F45';c.lineWidth=r*.085;c.beginPath();c.moveTo(s1[2]>-.25?s1[0]:s0[0],s1[2]>-.25?s1[1]:s0[1]);c.quadraticCurveTo(s0[0],s0[1]+r*(b.mos?.14:.05),s2[2]>-.25?s2[0]:s0[0],s2[2]>-.25?s2[1]:s0[1]);c.stroke()}}}
  if(st===2)for(let i=0;i<7;i++){const a=Math.PI*(1.02+i*.16);el(x+Math.cos(a)*r*.86,y+Math.sin(a)*r*.93,r*.33,r*.33,i%2?hj[0]:hj[1])}
  if(Z<=-.2)lof()}]);
 if(bm){const gx=bF*C-bR*Z,gz=bF*Z+bR*C;rajz.push([gz,()=>ball(q[0]+gx*h/(17.6*s),q[1]+gz*h*.3/(6.6*s),bz)])}
 rajz.sort((a,b)=>a[0]-b[0]);for(const z of rajz)z[1]()}
const FORMA_OLDAL=()=>typeof FORMA==='undefined'?0:FORMA.oldal;
