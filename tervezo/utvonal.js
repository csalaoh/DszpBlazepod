// Az üres lapos terv értelmezése: rajt, cél, nyilak -> útvonal, sorok, mozgás.
// Minden hely méterben; a nyilak elemazonosítókat kötnek össze.
const F0R={cone:.45,start:.15,cel:.15};
const tav=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function utak(F){const N={},A=[...(F.nyilak||[])],add=(l,t)=>(l||[]).forEach(o=>N[o.id]={t,o,x:o.x,y:o.y});add(F.pods,'pod');add(F.props,'prop');add(F.starts,'start');add(F.cels,'cel');add(F.pontok,'pont');
 // gyors visszaút: a podhoz vezető nyíl v mezője ('ugyan' vagy egy mozgásforma), amíg nincs külön visszanyíl
 const innen=new Set(A.map(a=>a.a));for(const a of[...A])if(a.v&&N[a.a]&&N[a.b]?.t==='pod'&&!innen.has(a.b)){let s=a.a;for(let k=0;k<30&&N[s]&&N[s].t!=='start';k++)s=A.find(x=>x.b===s)?.a;if(N[s]?.t!=='start')continue;const st=N[s].o,c=st.ind==='egyszin'?null:[...(F.cels||[])].sort((p,q)=>tav(p,st)-tav(q,st))[0];A.push({id:a.id+'v',virt:st.id,a:a.b,b:c?c.id:st.id,f:a.v==='ugyan'?a.f:a.v})}
 const jo=A.filter(a=>N[a.a]&&N[a.b]),volt=new Set,szinek=[0,1,2,3].filter(c=>F.pods.some(p=>p.cs===c)),foglalt=new Set,db=c=>F.pods.filter(p=>p.cs===c).length;
 // ha oda és vissza is van nyíl ugyanazon a szakaszon, kicsit széthúzzuk őket
 const via=a=>{if(a.via)return a.via;if(!jo.some(b=>b.a===a.b&&b.b===a.a))return null;const p=N[a.a],q=N[a.b],l=tav(p,q)||1;return[(p.x+q.x)/2-(q.y-p.y)/l*.45,(p.y+q.y)/2+(q.x-p.x)/l*.45]};
 const U=(F.starts||[]).map(st=>{const legs=[],pod=[];let cur=[st.id],fan=false,vege=null,fi=-1;
  for(let i=0;i<40;i++){let ki=jo.filter(a=>cur.includes(a.a)&&!volt.has(a.id)&&(!a.virt||a.virt===st.id));
   if(!ki.length&&N[cur[0]].t==='pod'&&pod.length<=1)ki=jo.filter(a=>N[a.a].t==='pod'&&N[a.a].o.cs===N[cur[0]].o.cs&&!volt.has(a.id)&&(!a.virt||a.virt===st.id)&&!jo.some(b=>b.b===a.a&&N[b.a].t!=='start'));
   if(!ki.length)break;const cel=N[ki[0].b],mind=ki.filter(a=>N[a.b].t===cel.t),legyezo=cel.t==='pod'&&mind.length>1;
   const az=legyezo||cur.length>1||(cel.t!=='pod'&&mind.length>1)?mind:[ki[0]];az.forEach(a=>volt.add(a.id));if(legyezo){fan=true;fi=legs.length}
   legs.push({nodes:az.map(a=>N[a.b]),to:cel.t,f:ki[0].f,via:az.length===1?via(ki[0]):null,ar:az});if(cel.t==='pod')pod.push(...az.map(a=>N[a.b].o));
   cur=[...new Set(az.map(a=>a.b))];if(cel.t==='cel'||cel.t==='start'){vege=cel;break}}
  return{st,legs,pod:[...new Set(pod)],fan,fi,vege}});
 for(const u of U)if(u.pod.length){u.cs=u.pod[0].cs;foglalt.add(u.cs)}
 for(const u of U)if(u.cs==null&&szinek.length){const k=c=>{const P=F.pods.filter(p=>p.cs===c);return tav(u.st,{x:P.reduce((a,p)=>a+p.x,0)/P.length,y:P.reduce((a,p)=>a+p.y,0)/P.length})+(foglalt.has(c)?1e3:0)};u.cs=[...szinek].sort((a,b)=>k(a)-k(b))[0];foglalt.add(u.cs)}
 // saját podok: ha egy rajt több színhez megy, vagy két rajt ugyanazt a színt használja, mindenki az előtte lévőket kapja
 const szk=u=>new Set(u.pod.map(p=>p.cs)).size,sajatMod=U.some(u=>szk(u)>1||u.st.ind==='egyszin')||U.some((u,i)=>U.some((v,j)=>i<j&&u.cs!=null&&u.cs===v.cs&&!u.pod.some(p=>v.pod.includes(p)))),gazda=new Map;
 if(sajatMod){U.forEach(u=>u.pod.forEach(p=>gazda.has(p)||gazda.set(p,u)));for(const p of F.pods)if(!gazda.has(p))gazda.set(p,[...U].sort((a,b)=>tav(a.st,p)-tav(b.st,p))[0])}
 for(const u of U){u.sajat=F.pods.filter(p=>sajatMod?gazda.get(p)===u:p.cs===u.cs);if(sajatMod&&u.sajat.length)u.cs=u.sajat[0].cs;u.ures=!u.legs.length;u.egy=u.st.ind==='egyszin';u.lab=F.utes==='lab';u.szinf=u.fan&&szk(u)>1&&!u.egy;u.feny=u.ures||u.fan||(u.pod.length===1);
  if(u.ures&&szinek.length)u.legs.push({to:'feny',f:'fut',hozz:1,nodes:[]});
  else if(u.feny){const i=u.fan?u.fi:u.legs.findIndex(l=>l.to==='pod');u.legs[i].to='feny'}
  if(!u.vege){const l=u.legs[u.legs.length-1],h=l&&(l.nodes[0]||u.sajat[0])||u.st,c=u.egy?null:[...(F.cels||[])].sort((a,b)=>tav(a,h)-tav(b,h))[0];u.vege=N[c?c.id:u.st.id];u.legs.push({to:u.vege.t,nodes:[u.vege],f:l?.f||'fut',hozz:1})}
  u.vissza=u.vege.t==='start';u.korbe=!u.vissza&&tav(u.st,u.vege)<1.7;u.n=u.st.n;u.ind=u.st.ind;
  // ágak: ha a szín a mozgást jelenti, színenként külön út
  const ag=(l,ar,nodes)=>({...l,ar,nodes,f:ar[0]?.f||l.f,via:ar.length===1?via(ar[0]):null,hozz:ar.length?undefined:1});
  u.agak=!u.szinf?[{cs:null,pods:u.sajat,legs:u.legs}]:[...new Set(u.sajat.map(p=>p.cs))].map(cs=>({cs,pods:u.sajat.filter(p=>p.cs===cs),legs:u.legs.map((l,i)=>i===u.fi?ag(l,l.ar.filter(a=>N[a.b].o.cs===cs),l.nodes.filter(n=>n.o.cs===cs)):i===u.fi+1&&l.ar?.some(a=>N[a.a].t==='pod')?ag(l,l.ar.filter(a=>N[a.a].o.cs===cs),l.nodes):l)}))}
 // rajzhoz: minden nyíl vonala
 const R=jo.map(a=>({id:a.id,a:N[a.a],b:N[a.b],via:via(a),sajatVia:!!a.via,f:a.f,cs:[N[a.a],N[a.b]].find(n=>n.t==='pod')?.o.cs??U.find(u=>u.legs.some(l=>l.ar?.includes(a)))?.cs??null}));
 for(const u of U)for(const g of u.agak){let el=[N[u.st.id]];for(const l of g.legs){const ide=l.to==='feny'?(l.hozz?g.pods.map(p=>N[p.id]):l.nodes):l.nodes;if(l.hozz)for(const a of el)for(const b of ide)R.push({a,b,via:null,f:l.f,cs:g.cs??u.cs,hozz:1});
   if(l.to==='feny'&&!l.hozz&&(!u.fan||u.szinf||sajatMod))for(const p of g.pods)if(!l.nodes.some(n=>n.o.id===p.id))for(const a of el)R.push({a,b:N[p.id],via:null,f:l.f,cs:g.cs??u.cs,hozz:1});el=ide}}
 return{U,R,sajatMod,arva:jo.filter(a=>!volt.has(a.id)),N}}

// vonal két elem között, a közepén áthaladó ponttal; k: ennyivel áll meg az elemek előtt
function vonal(r,k=.38){const v=r.via,m=v?{x:v[0],y:v[1]}:null,q=m||r.b,w=m||r.a,l1=tav(r.a,q)||1,l2=tav(w,r.b)||1,ki=Math.min(k,tav(r.a,r.b)/4),a=[r.a.x+(q.x-r.a.x)/l1*ki,r.a.y+(q.y-r.a.y)/l1*ki],b=[r.b.x-(r.b.x-w.x)/l2*ki,r.b.y-(r.b.y-w.y)/l2*ki],kz=v||[(a[0]+b[0])/2,(a[1]+b[1])/2],cp=[2*kz[0]-(a[0]+b[0])/2,2*kz[1]-(a[1]+b[1])/2];
 return{a,b,cp,kz,sz:Math.atan2(b[1]-cp[1],b[0]-cp[0])}}
const ivPont=(a,cp,b,u)=>[(1-u)**2*a[0]+2*u*(1-u)*cp[0]+u*u*b[0],(1-u)**2*a[1]+2*u*(1-u)*cp[1]+u*u*b[1]];

// hol áll a sor: a mozgás irányától elfelé, ahol van hely
function sorHely(T,o,d,n,kor,tol){const cap=e=>{let l=99;if(e[0]>.05)l=Math.min(l,(T.w-o.x)/e[0]);if(e[0]<-.05)l=Math.min(l,-o.x/e[0]);if(e[1]>.05)l=Math.min(l,(T.h-o.y)/e[1]);if(e[1]<-.05)l=Math.min(l,-o.y/e[1]);return l-.9},kell=Math.min((n-1)*.6,1.2),J=kor?[d,[-d[0],-d[1]]]:[d,[-d[1],d[0]],[d[1],-d[0]]];let e=J.find(j=>cap(j)>=kell)||J.sort((a,b)=>cap(b)-cap(a))[0];
 const sor=Math.min(kor?5:99,Math.max(1,Math.floor(Math.max(0,cap(e))/.6)+1)),m=[-e[1],e[0]],s=(tol?(o.x-tol.x)*m[0]+(o.y-tol.y)*m[1]:(T.w/2-o.x)*m[0]+(T.h/2-o.y)*m[1])>=0?1:-1;return j=>[clamp(o.x+e[0]*(.7+j%sor*.6)+m[0]*s*Math.floor(j/sor)*.65,.25,T.w-.25),clamp(o.y+e[1]*(.7+j%sor*.6)+m[1]*s*Math.floor(j/sor)*.65,.25,T.h-.25)]}
const irany=(a,b)=>{const l=tav(a,b)||1;return[(b.x-a.x)/l,(b.y-a.y)/l]};
const kozepe=P=>({x:P.reduce((a,p)=>a+p.x,0)/P.length,y:P.reduce((a,p)=>a+p.y,0)/P.length});
function sorok(T,u){if(u.egy){const n=Math.max(1,u.n),R=n<2?0:n<5?.65:.9,e=(j)=>{const a=-Math.PI/2+j*2*Math.PI/n+(n%2?0:Math.PI/n);return[clamp(u.st.x+Math.cos(a)*R,.25,T.w-.25),clamp(u.st.y+Math.sin(a)*R,.25,T.h-.25)]};return{rajt:e,cel:null}}const elso=u.legs[0],c=elso.to==='feny'?kozepe(u.sajat):elso.nodes[0],[x,y]=irany(u.st,c),u2=u.legs[u.legs.length-2],h=u2?(u2.to==='feny'?kozepe(u.sajat):u2.nodes[0]):u.st;const kor=u.vissza&&!u.feny&&u.pod.length>2,k0=kor&&irany(kozepe(u.pod),u.st);return{rajt:kor?sorHely(T,u.st,k0,u.n,1):sorHely(T,u.st,[-x,-y],u.n,0,u.korbe?u.vege:null),cel:u.vissza||u.korbe?null:sorHely(T,u.vege,irany(h,u.vege),u.n)}}

// szimuláció: a futók a nyilak szerint mennek, a podok véletlenszerűen gyulladnak ki
function utSim(S,D,G,pods,t0,kid){const T=G.T,Q=G.ut,kes=G.be.kes,X=x=>ex(T,x),Y=y=>ey(T,y),eng=q=>[X(q[0]),Y(q[1])];
 const jel=(o,k=.55)=>{for(const s of[-1,1])S.props.push({type:'cone',x:X(o.x+o.m[0]*s*k),y:Y(o.y+o.m[1]*s*k),s:.8})},MEZ=[COL.y,COL.p,'#FFFFFF','#FF9E6B'];
 const E=Q.U.filter(u=>u.n&&u.sajat.length).map((u,i)=>{const h=sorok(T,u),r0=h.rajt(0),d=irany({x:r0[0],y:r0[1]},u.st);if(u.egy){if(u.n>1)S.props.push({type:'cone',x:X(u.st.x),y:Y(u.st.y),s:.8})}else jel({x:u.st.x,y:u.st.y,m:[-d[1],d[0]]},u.korbe?.35:.55);if(u.korbe)jel({x:u.vege.x,y:u.vege.y,m:[-d[1],d[0]]},.35);if(h.cel){const c0=h.cel(0),e=irany(u.vege,{x:c0[0],y:c0[1]});jel({x:u.vege.x,y:u.vege.y,m:[-e[1],e[0]]})}
  return{u,h,i,q:Array.from({length:u.n},(_,j)=>{const p=eng(h.rajt(j)),f=kid(p[0],p[1],{n:i*4+j,c:u.egy?COL[CSK[j%4]]:G.sajat&&(Q.U.length>1||u.szinf)?MEZ[i%4]:G.allomas>1||Q.U.length>1?COL[G.allomas>1?G.szin(u.sajat[0]):CSK[i%4]]:TS[j%3]});f.iv=[];f.m=u.egy?h.rajt(j):[u.st.x,u.st.y];
   f.lift=t=>{const q=at(f.k,t);if(q[2]<=1.5)return 0;if(G.akadE.some(a=>Math.abs(a[0]-q[0])<4&&Math.abs(a[1]-q[1])<6))return 58;const v=f.iv.find(z=>z[0]<=t&&t<z[1]);return v?.[2].hop?Math.abs(Math.sin(t*6+f.n))*v[2].hop:0};f.fm=t=>f.iv.find(z=>z[0]<=t&&t<z[1]+.1)?.[2];f.ball=t=>{const v=f.iv.find(z=>z[0]<=t&&t<z[1]);return v?.[2].ball&&at(f.k,t)[2]>1.5?1:0};return f}),kesz:[]}});
 const megy=(f,t,cel,l,pont)=>{const fo=FORMA[l.f]||FORMA.fut,s=Math.max(t,last(f)[0]);let e=t;const v=l.via&&{a:{x:f.m[0],y:f.m[1]},b:{x:cel[0],y:cel[1]},via:l.via};if(v){const o=vonal(v,0);for(const z of[.3,.6,.85])e=go(f,e,...eng(ivPont(o.a,o.cp,o.b,z)),fo.v)}const p=pont||eng(cel);e=go(f,e,p[0],p[1],fo.v);f.iv.push([s,e,fo]);if(fo.p)f.pose.push([s,e,fo.p]);f.m=cel;return e};
 const podhoz=(f,p)=>[p.x+side(f,p),p.y+.8];
 const lep=(f,t,l)=>{const n=l.nodes[0],r=F0R[n.o.type||n.t]||0;return megy(f,t,[n.x+(n.o.type==='cone'?r:0),n.y],l)};
 const rendez=(e,t)=>e.q.forEach((f,j)=>{if(last(f)[0]<t+.1){const p=eng(e.h.rajt(j));if(dist(last(f).slice(1),p)>.4)go(f,t,p[0],p[1],10);f.m=[e.u.st.x,e.u.st.y]}});
 const ujra=(e,t)=>{if(e.q.length||!e.kesz.length)return t;let m=t;const k=Math.max(t,...e.kesz.map(f=>last(f)[0]))+.3;e.kesz.forEach((f,j)=>{const p=eng(e.h.rajt(j));m=Math.max(m,go(f,k,p[0],p[1],20));f.m=[e.u.st.x,e.u.st.y]});e.q=e.kesz;e.kesz=[];return m+.3};
 const beer=(e,f,t,l)=>{if(e.u.vissza||e.u.korbe){e.q.push(f);const x=megy(f,t,e.u.korbe?[e.u.vege.x,e.u.vege.y]:[e.u.st.x+.7*(e.i%2?-1:1),e.u.st.y],l),p=eng(e.h.rajt(e.q.length-1));go(f,x,p[0],p[1],20);return x}const x=megy(f,t,[e.u.vege.x,e.u.vege.y],l);e.kesz.push(f);const p=eng(e.h.cel(e.kesz.length-1));go(f,x,p[0],p[1],14);return x};
 const KU=G.sajat?E.map(e=>[e]):[...new Set(E.map(e=>e.u.cs))].map(c=>E.filter(e=>e.u.cs===c));for(const[c,ES]of KU.entries()){const pp=pods.filter(p=>ES[0].u.sajat.some(q=>q.id===p.id)),L=ES.filter(e=>e.u.feny&&!e.u.egy),V=ES.filter(e=>!e.u.feny&&!e.u.egy);let pr=-1;const kov=()=>{let k;do{k=Math.floor(rnd()*pp.length)}while(k===pr&&pp.length>1);pr=k;return pp[k]};
  // mindenkinek saját színe van: akinek a színe villan, az megy, és visszaáll a helyére
  for(const e of ES)if(e.u.egy){let t=t0+c*.35,pj=-1;const lg=e.u.legs,i0=Math.max(0,lg.findIndex(l=>l.to==='feny'||l.to==='pod'));for(let g=0;g<200&&t<D+.5;g++){const p=kov();let j;do{j=Math.floor(rnd()*e.q.length)}while(j===pj&&e.q.length>1);pj=j;const f=e.q[j];lite(p,t,1e3,CSK[j%4]);let x=Math.max(t+.3,last(f)[0]);for(const l of lg.slice(0,i0))x=lep(f,x,l);const h=megy(f,x,[p.mx,p.my],{...lg[i0],via:null},podhoz(f,p));f.hit.push(h+.2);p.ev[p.ev.length-1][1]=h+.22;megy(f,h+.45,e.h.rajt(j),{...lg[lg.length-1],via:null});t=h+.22+Math.max(kes,.4)}}
  if(L.length){let t=t0+c*.25;for(let g=0;g<200&&t<D+.5;g++){L.forEach(e=>t=Math.max(t,ujra(e,t)));const p=kov();lite(p,t,1e3,p.szin);const ut=L.map(e=>{const lg=(e.u.agak.find(a=>a.cs===p.cs)||e.u.agak[0]).legs,f=e.q.shift();let x=t+.15,i=0;for(;lg[i].to!=='feny';i++)x=lep(f,x,lg[i]);const l=lg[i],v=l.nodes.some(n=>n.o.id===p.id)?l:{...l,via:null};const h=megy(f,x,[p.mx,p.my],v,podhoz(f,p));f.hit.push(h+.2);return{e,f,i,lg,h:h+.22}}),h=Math.min(...ut.map(z=>z.h));p.ev[p.ev.length-1][1]=h;
    let nx=0;for(const z of ut){const{e,f,lg}=z;let x=z.h+.05,i=z.i+1;for(;i<lg.length-1;i++)x=lep(f,x,lg[i]);const v=beer(e,f,x,lg[lg.length-1]);const k=e.u.ind==='folyam'?z.h:v;nx=Math.max(nx,k);rendez(e,k)}t=Math.max(h+Math.max(kes,.3),nx+.1)}}
  const at0=[];for(const e of V){let t=t0+e.i*.3;for(let g=0;g<200&&t<D+.5;g++){t=ujra(e,t);const f=e.q.shift();let x=Math.max(t,last(f)[0]);const ind=x;for(const l of e.u.legs.slice(0,-1)){if(l.to==='pod'){const p=pp.find(q=>q.id===l.nodes[0].o.id);if(!p){x=lep(f,x,l);continue}x=megy(f,x,[p.mx,p.my],l,podhoz(f,p));at0.push([x+.05,p,f])}else x=lep(f,x,l)}const v=beer(e,f,x,e.u.legs[e.u.legs.length-1]);t=e.u.ind==='folyam'?ind+1.3:v+.15;rendez(e,e.u.ind==='folyam'?ind+.3:v)}}
  if(V.length&&!L.length){at0.sort((a,b)=>a[0]-b[0]);let t=t0;while(t<D+1){const p=kov();if(!at0.some(z=>z[1]===p&&z[0]>t)){if(!at0.some(z=>z[0]>t+.4))break;if(!at0.some(z=>z[1]===p))continue}const z=at0.find(q=>q[1]===p&&q[0]>t+.4);lite(p,t,z?z[0]+.1:1e3,p.szin);if(!z)break;z[2].hit.push(z[0]);t=z[0]+.1+Math.max(kes,.25)}V.forEach(e=>[...e.q,...e.kesz].forEach(f=>f.hit.sort((a,b)=>a-b)))}}
 return S}

// a nyilak a film felülnézeti rajzán
function utRajz(G,x0,y0,k){const p=q=>[x0+q[0]*k,y0+q[1]*k];for(const r of G.ut.R){const v=vonal(r),a=p(v.a),b=p(v.b),q=p(v.cp),cw=r.hozz?'rgba(28,37,71,.38)':G.ut.U.some(u=>u.szinf)&&r.cs!=null?SOTET[r.cs]:'#1C2547';c.strokeStyle=c.fillStyle=cw;c.lineWidth=r.hozz?4:7;c.lineCap='round';c.setLineDash(r.hozz?[10,12]:[]);c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...q,...b);c.stroke();c.setLineDash([]);c.save();c.translate(...b);c.rotate(v.sz);c.beginPath();c.moveTo(6,0);c.lineTo(-18,-12);c.lineTo(-18,12);c.fill();c.restore()}
 for(const l of cimkek(G.ut.R,22/k)){const q=p([l.x,l.y]);c.save();c.translate(...q);c.rotate(l.szog);c.lineWidth=8;c.lineJoin='round';c.strokeStyle='#C9D6FA';c.font='800 22px Inter';c.textAlign='center';c.textBaseline='middle';c.strokeText(l.s,0,0);tx(l.s,0,0,22,'#1C2547','center',800);c.restore()}
 const tol=(o,M)=>{const m=M.find(m=>Math.abs(m.y-o.y)*k<34&&Math.abs(m.x-o.x)*k<84),d=m?Math.abs(m.x-o.x)*k:0;return m?{...o,x:o.x+(o.x<m.x?-1:1)*(84-d)/2/k}:o},tabla=(o,s,bg,fg)=>{const q=p([o.x,o.y]);rr(q[0]-46,q[1]-19,92,38,19,bg,'#1C2547',4);tx(s,q[0],q[1]+1,24,fg,'center',800)};
 for(const u of G.ut.U){const h=u.sajat.length?sorok(G.T,u).rajt:null,col=G.sajat?'#5D6B86':G.allomas>1?COL[CSK[u.cs]]:COL[CSK[G.ut.U.length>1?G.ut.U.indexOf(u)%4:1]];if(h)for(let j=0;j<Math.min(6,u.n);j++){const q=p(h(j));el(q[0],q[1],10,10,u.egy?COL[CSK[j%4]]:col)}if(u.egy){const q=p([u.st.x,u.st.y]);if(u.n>1){el(q[0],q[1],15,15,'#fff');tx(String(G.ut.U.indexOf(u)+1),q[0],q[1]+1,20,'#1C2547','center',800)}}else tabla(tol(u.st,G.cels),'RAJT','#fff','#1C2547')}for(const o of G.cels)tabla(tol(o,G.ut.U.map(u=>u.st)),'CÉL','#1C2547','#fff')}

const SOTET=['#C2202F','#1F4FD0','#12804A','#A87400'];
// feliratok a nyilak mentén, elforgatva, egymást kerülve (h: betűméret méterben)
function cimkek(R,h){const L=R.filter(r=>!r.hozz).map(r=>({r,v:vonal(r)})).sort((a,b)=>FORMA[b.r.f].n.length-FORMA[a.r.f].n.length),ki=[],mint=(x,y,a,w)=>[-.5,-.25,0,.25,.5].map(q=>[x+Math.cos(a)*w*q,y+Math.sin(a)*w*q]);
 for(const{r,v}of L){const s=FORMA[r.f].n.toLowerCase(),w=s.length*h*.54;let jo=null,jp=1e9;for(const u of[.64,.5,.38,.74,.26,.32,.44,.56,.7])for(const o of[1,-1]){const p=ivPont(v.a,v.cp,v.b,u),q=ivPont(v.a,v.cp,v.b,u+.02);let a=Math.atan2(q[1]-p[1],q[0]-p[0]);if(Math.abs(a)>Math.PI/2+.01)a+=a>0?-Math.PI:Math.PI;const x=p[0]-Math.sin(a)*o*h*.85,y=p[1]+Math.cos(a)*o*h*.85,M=mint(x,y,a,w);if(w>Math.hypot(v.b[0]-v.a[0],v.b[1]-v.a[1])*1.05)continue;let b=0;for(const c of ki)for(const m of M)if(c.M.some(n=>Math.hypot(n[0]-m[0],n[1]-m[1])<h*1.05))b+=50;if(b)continue;for(const z of L)if(z.r!==r)for(let i=1;i<10;i++){const n=ivPont(z.v.a,z.v.cp,z.v.b,i/10);if(M.some(m=>Math.hypot(n[0]-m[0],n[1]-m[1])<h*.8))b++}if(b<jp){jp=b;jo={x,y,szog:a,s,M}}}if(jo)ki.push(jo)}return ki}

// mondatok az útvonalhoz
function utMondat(u){const o=[],vg=L=>(u.vissza?'v_':'c_')+L[L.length-1].f,L=u.legs;let f=null;
 if(u.egy){for(const l of L)if(l.to==='feny'||l.to==='pod'){f=l.f;break}return['q_kor','q_szem','q_szem2','e_'+(f||'fut'),...(u.lab?['w_lab']:[]),'b_'+L[L.length-1].f]}
 if(u.szinf){const V=u.agak.map(a=>vg(a.legs)),egy=new Set(V).size===1;o.push('w_int');for(const l of L.slice(0,u.fi)){if(l.f!==f)o.push((f?'t_':'m_')+l.f);f=l.f}u.agak.forEach((a,i)=>{o.push('w'+a.cs+'_'+a.legs[u.fi].f);if(!egy)o.push(V[i])});o.push(u.lab?'w_lab':'w_utes');if(egy)o.push(V[0])}
 else{if(u.feny){o.push(u.lab?'q_lab':'q_feny');for(const l of L.slice(0,-1)){if(l.to==='feny')o.push('e_'+l.f);else if(!f)o.push('m_'+l.f);else if(l.f!==f)o.push('t_'+l.f);f=l.f}}
  else{o.push('q_ut','m_'+L[0].f);f=L[0].f;for(const l of L.slice(1,-1)){if(l.f!==f)o.push('t_'+l.f);f=l.f}}o.push(vg(L))}
 o.push(u.ind==='folyam'?(u.feny?'q_utes':'q_folyam'):u.vissza?'q_vissza':'q_celba');if(!u.vissza)o.push(u.korbe?'w_sor':'q_varj');return o}
function utFeladat(G){const U=G.ut.U.filter(u=>u.n&&u.sajat.length);if(!U.length)return[];if(U.length===1)return[...(U[0].egy?[]:['q_rajt']),...utMondat(U[0])];const M=U.map(utMondat),egy=M.every(m=>m.join()===M[0].join())&&new Set(U.map(u=>u.ind)).size===1;if(egy&&U[0].egy)return M[0];if(egy||G.allomas<2)return['q_tobb',...(G.sajat?['w_saj']:[]),...M[0]];if(G.sajat)return['q_tobb','w_saj',...U.flatMap((u,i)=>{const k='Sg'+i;MONDAT[k]=[null,1.8,`${G.ut.U.indexOf(u)+1}. rajt`];return[k,...M[i]]})];const v=new Set,o=['q_tobb'];U.forEach((u,i)=>{if(!v.has(u.cs)){v.add(u.cs);o.push('q_g'+u.cs,...M[i])}});return o}
