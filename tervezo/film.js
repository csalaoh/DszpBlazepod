// A tervből film: ugyanazzal a rajzmotorral, mint a kész videók (motor/*.js)
const TERMEK={
 tornaterem:{n:'Tornaterem',w:12,h:14,becs:1},
 udvar:{n:'Udvar',w:24,h:12,becs:1},
 tornaszoba:{n:'Tornaszoba',w:8,h:6,becs:0},
 tanterem:{n:'Tanterem',w:8,h:7,becs:1}};
// az app a gyakorlat nevében nem fogad el ékezetes betűt
const appNev=s=>'DSZP '+(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const CSN=['Piros','Kék','Zöld','Sárga'],CSK=['r','b','g','y'];
const PADOK=T=>{const o=[];for(const y of[.46,.76])for(const x of[.2,.5,.8])o.push([T.w*x,T.h*y]);return o};
// méter -> a motor koordinátái (0-100)
const ex=(T,x)=>4+92*x/T.w;
const ey=(T,y)=>T.id==='tornaszoba'?(y<1.8?y/1.8*19:19+(y-1.8)/(T.h-1.8)*87):8+98*y/T.h;
// osztályterem háttér
const bgO=mkbg(g=>{g.fillStyle='#F4EFE2';g.fillRect(0,0,W,306);g.fillStyle='#A87430';g.fillRect(610,40,700,190);g.fillStyle='#2F6B55';g.fillRect(622,52,676,166);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=5;g.beginPath();g.moveTo(670,110);g.lineTo(860,110);g.moveTo(670,150);g.lineTo(800,150);g.stroke();
 for(const x of[90,330,1400,1640]){g.fillStyle='#fff';g.fillRect(x,40,190,180);g.fillStyle='#CFE6F5';g.fillRect(x+10,50,170,160);g.fillStyle='#fff';g.fillRect(x+91,50,8,160);g.fillRect(x+10,126,170,8)}
 g.fillStyle='#8C7A5A';g.fillRect(0,298,W,10);const f=g.createLinearGradient(0,306,0,H);f.addColorStop(0,'#C99F6B');f.addColorStop(1,'#B58750');g.fillStyle=f;g.fillRect(0,308,W,H-308);g.strokeStyle='rgba(90,60,25,.22)';g.lineWidth=3;for(let i=-30;i<=130;i+=8){const p=P(i,0),q=P(i,120);g.beginPath();g.moveTo(p[0],308);g.lineTo(q[0],H);g.stroke()}});
PROP.pad=(X,Y,s)=>{el(X,Y+4*s,128*s,16*s,'rgba(60,35,10,.25)');c.fillStyle='#7d8797';for(const x of[-108,98])c.fillRect(X+x*s,Y-62*s,10*s,62*s);rr(X-122*s,Y-78*s,244*s,20*s,6,'#E9C98F','#A87430',3)};
const HATTER={tornaterem:bg,udvar:bgU,tornaszoba:bgT,tanterem:bgO};
const PADMAG=72;

// mozgásformák: v = tempó, p = testtartás, hop = ugrálás
const FORMA={fut:{n:'Futás',v:24},seta:{n:'Séta',v:12},oldal:{n:'Oldalazás',v:15},szok:{n:'Szökdelés',v:17,hop:34},medve:{n:'Medvejárás',v:12,p:'bear'},pok:{n:'Pókjárás',v:12,p:'spider'},beka:{n:'Békaugrás',v:13,p:'frog',hop:46},labda:{n:'Labdavezetés',v:17,ball:1},ugral:{n:'Páros lábú ugrálás',v:13,hop:40},egylab:{n:'Ugrálás egy lábon',v:11,hop:30}};
const GYAK={gugg:{n:'Guggolás',p:'squat'},hely:{n:'Helyben futás',p:'jog'},ugr:{n:'Ugrálás',p:'jump'},fek:{n:'Fekvőtámasz',p:'push'},egy:{n:'Egy lábon állás',p:'bal'}};
const ALLO=['csoport','parbaj','eropar','sor'],mozog=m=>!ALLO.includes(m);
const ESZKOZ={cone:{n:'Bója',m:'cone'},bench:{n:'Pad',m:'bench'},box:{n:'Zsámoly',m:'box'},hoop:{n:'Karika',m:'hoop'},mat:{n:'Szőnyeg',m:'mat'}};

function jatek(S,D,G,o={}){const T=G.T;S.bg=HATTER[T.id];seed(5);const X=x=>ex(T,x),Y=y=>ey(T,y),t0=o.t0||.5,kes=G.be.kes,fo=FORMA[G.forma]||FORMA.fut,gp=GYAK[G.gyak]?.p||'low',tobb=G.allomas>1;
 const pods=G.pods.map(p=>({id:p.id,x:X(p.x),y:Y(p.y),mx:p.x,my:p.y,cs:p.cs,szin:G.szin(p),pad:p.pad,ev:[],sc:G.pods.length>8?.85:1}));
 pods.forEach(p=>{if(p.pad)p.lift=PADMAG});S.pods.push(...pods);
 if(T.id==='tanterem')for(const[x,y]of PADOK(T))S.props.push({type:'pad',x:X(x),y:Y(y)+.6,z:-1.4});
 for(const p of G.props)S.props.push({type:p.type,x:X(p.x),y:Y(p.y),s:p.type==='cone'?1:.8,w:150});
 const akad=G.props.filter(p=>p.type!=='cone').map(p=>[X(p.x),Y(p.y)]);
 const fig1=(x,y,k)=>{const f=mk(x,y,Object.assign({kid:1,lab:G.utes==='lab'},k));S.figs.push(f);
  if(mozog(k.mit)){f.fm=()=>fo;if(fo.ball)f.ball=t=>at(f.k,t)[2]>1.5?1:0;f.lift=t=>{const q=at(f.k,t);if(q[2]<=1.5)return 0;if(akad.some(a=>Math.abs(a[0]-q[0])<4&&Math.abs(a[1]-q[1])<6))return 58;return fo.hop?Math.abs(Math.sin(t*6+f.n))*fo.hop:0}}return f};
 const forma=(f,a,b)=>{if(fo.p)f.pose.push([a,b,fo.p])};
 if(G.ut?.U.length){G.akadE=akad;utSim(S,D,G,pods,t0,(x,y,k)=>{const f=mk(x,y,Object.assign({kid:1,lab:G.utes==='lab'},k));S.figs.push(f);return f})}
 for(const g of G.g){const i=g.cs,pp=pods.filter(p=>p.cs===i),n=g.n;if(!pp.length||!n)continue;const cx=pp.reduce((a,p)=>a+p.x,0)/pp.length,cy=pp.reduce((a,p)=>a+p.y,0)/pp.length,col=pp[0].szin,ing=tobb?COL[col]:null,kd=j=>({n:i*3+j,mit:g.mit,c:ing||TS[j%3]});let prev=-1;const kov=()=>{let k;do{k=Math.floor(rnd()*pp.length)}while(k===prev&&pp.length>1);prev=k;return pp[k]};
  if(g.mit==='valto'||g.mit==='parvalto'){const duo=g.mit==='parvalto'&&n>1,bx=X(g.x),by=Y(g.y),[dx,dy]=g.ir,un=[];S.props.push({type:'cone',x:bx-(dy?5:0),y:by-(dx?5:0),s:1});
   const db=duo?Math.ceil(n/2):n,gap=dy?5.2:3.6,slot=j=>[clamp(bx+dx*(2.4+j*gap)+(dy?(j%2?1:-1)*(j&&!duo?1:0):0),-2,102),clamp(by+dy*(3.4+j*gap)+(dx?2:0),1,112)];
   for(let j=0;j<db;j++){const s=slot(j),a=[fig1(s[0]-(duo?1.6:0),s[1],kd(duo?j*2:j))];if(duo&&j*2+1<n)a.push(fig1(s[0]+1.6,s[1]+.3,kd(j*2+1)));un.push(a)}
   let t=t0+i*.25;while(t<D+.5){const p=kov(),u=un.shift(),f=u[0];lite(p,t,1e3,col);const h=hitP(f,t+.15,p,fo.v);p.ev[p.ev.length-1][1]=h;const vx=bx+(dy?3.5:0),vy=by+(dx?4:0)+(dy?dy*2:0),b=go(f,h+.05,vx,vy,fo.v);let e=go(f,b+.05,...slot(db-1),18);
    if(u[1]){const s=side(f,p),h2=go(u[1],t+.15,p.x-(last(f)[1]<=p.x?-2.4:2.4)*0+(s<0?-5.6:5.6),p.y+1.1,fo.v);go(u[1],Math.max(h2,h+.05),vx+3,vy+.3,fo.v);const s2=slot(db-1);go(u[1],b+.05,s2[0]+1.6,s2[1]+.3,18)}
    u.forEach(q=>forma(q,t,b));if(un[0])un[0][0].pose.push([b-.5,b+.15,'hand']);un.forEach((q,j)=>q.forEach((w,z)=>{if(last(w)[0]<b+.1){const s=slot(j);go(w,b+.1,s[0]+(duo?(z?1.6:-1.6):0),s[1]+(z?.3:0),10)}}));un.push(u);t=Math.max(h+Math.max(kes,.3),b+.15)}
  }else if(g.mit==='vonat'&&pp.length>1){const xs=pp.map(p=>p.x),ys=pp.map(p=>p.y),m={x0:Math.min(...xs)-3,x1:Math.max(...xs)+3,y0:Math.min(...ys)-6,y1:Math.max(...ys)+8};kreta(S,[m]);const e=S.figs.length;vonat(S,m,pp,D,{s:i*2,n,c:ing||COL.y,col,t0:t0+i*.2,v:Math.min(14,fo.v),gap:Math.min(5.2,24/n),hop:fo.hop?1:0,ball:fo.ball});S.figs.slice(e).forEach(f=>forma(f,0,1e3))
  }else if(g.mit==='zona'){const xs=pp.map(p=>p.x),ys=pp.map(p=>p.y);kreta(S,[{x0:Math.min(...xs)-3,x1:Math.max(...xs)+3,y0:Math.min(...ys)-6,y1:Math.max(...ys)+8}]);
   const F=Array.from({length:n},(_,j)=>{const p=pp[j%pp.length],r=j<pp.length?.5:.12,x=lerp(cx,p.x,r)+(j<pp.length?0:(j%2?2.6:-2.6)),y=lerp(cy,p.y,r)+(j<pp.length?0:3),f=fig1(x,y,kd(j));f.o=[x,y];return f});
   let t=t0+i*.3;while(t<D+.5){const p=kov(),f=F.reduce((a,b)=>dist(last(b).slice(1),[p.x,p.y])<dist(last(a).slice(1),[p.x,p.y])?b:a);lite(p,t,1e3,col);const h=hitP(f,t+.35,p,fo.v);p.ev[p.ev.length-1][1]=h;const b=go(f,h+.1,...f.o,14);forma(f,t+.35,b);t=h+Math.max(kes,.35)}
   F.forEach(f=>f.pose.push([0,1e3,'low']))
  }else if(g.mit==='ut'&&g.utp?.length>2){const pt=g.utp.map(q=>[X(q[0]),Y(q[1])]),L=[0];pt.forEach((p,j)=>L.push(L[j]+dist(p,pt[(j+1)%pt.length])));const TT=L[pt.length]||1,v=Math.min(T.id==='udvar'?13:10,fo.v*.62);
   const pos=s=>{s=((s%TT)+TT)%TT;let j=0;while(j<pt.length-1&&L[j+1]<=s)j++;const u=(s-L[j])/((L[j+1]-L[j])||1),a=pt[j],b=pt[(j+1)%pt.length];return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]};
   pp.forEach(p=>{let b=1e9;for(let s=0;s<TT;s+=.8){const d=dist(pos(s),[p.x,p.y]);if(d<b){b=d;p.s=s}}});
   const F=Array.from({length:n},(_,j)=>{const f=fig1(0,0,kd(j));f.k=[];f.k.lin=1;for(let t=0;t<=D+1;t+=.12)f.k.push([t,...pos(j/n*TT+v*t)]);forma(f,0,1e3);return f});
   let t=t0+i*.2;while(t<D+1){const p=kov();let b=1e9,f=null;F.forEach((w,j)=>{let d=(p.s-j/n*TT-v*(t+.7))%TT;if(d<0)d+=TT;const a=t+.7+d/v;if(a<b){b=a;f=w}});lite(p,t,b+.05,col);f.hit.push(b);t=b+Math.max(kes,.25)}
  }else if(ALLO.includes(g.mit)){const hits=pp.map(()=>[]);const F=pp.map((p,q)=>{const k=Math.floor(n/pp.length)+(q<n%pp.length?1:0);return Array.from({length:k},(_,j)=>{const a=g.mit==='sor'?[3+j*3.2,.5]:k===1?[2.6,.6]:[[-3.6,.4],[3.6,.4],[0,-3.4],[-3.6,-3.6],[3.6,-3.6]][j%5],f=fig1(p.x+a[0]*(p.pad?1.35:1),p.y+(p.pad?-3+Math.min(0,a[1]):a[1]),{...kd(q+j*2),dx:a[0]>0?-1:1});f.k.push([.01,f.k[0][1]+(a[0]>0?-.01:.01),f.k[0][2]]);f.o=f.k[1].slice(1);return f})});
   const sor=F.map(w=>[...w]);let t=t0+i*.3;while(t<D+1){const p=kov(),k=pp.indexOf(p),w=F[k],h=t+1;lite(p,t,h,col);if(w.length){if(g.mit==='sor'){const f=sor[k].shift();f.hit.push(h);const cel=w.map(q=>q.o);sor[k].push(f);if(w.length>1){go(f,h+.3,f.o[0],p.y+4.5,20);sor[k].forEach((q,j)=>go(q,h+(q===f?.5:.6),...cel[j],12))}}else{const j=g.mit==='parbaj'?Math.floor(rnd()*Math.min(2,w.length)):hits[k].length%w.length;w[j].hit.push(h);if(g.mit==='parbaj'){w[j].pose.push([h+.3,h+1.3,'cheer']);w.forEach((q,z)=>{if(z!==j&&z<2)q.hit.push(h+.12)})}}hits[k].push(h)}t=h+Math.max(kes,.35)}
   F.forEach((w,k)=>w.forEach((f,j)=>{if(g.mit==='eropar'){let a=0;[...hits[k],1e3].forEach((h,z)=>{f.pose.push([a,h+.3,(z+j)%Math.max(2,w.length)?gp:'low']);a=h+.3})}else f.pose.unshift([0,1e3,g.mit==='sor'&&sor[k][0]!==f&&w.length>1?gp:gp])}));
   if(g.mit==='parbaj')F.flat().forEach(f=>{f.pose.reverse()});F.flat().forEach(f=>{const po=f.pose;if(g.mit==='parbaj'){const c0=po.filter(q=>q[2]==='cheer').sort((a,b)=>a[0]-b[0]);f.pose=[];let a=0;for(const q of c0){f.pose.push([a,q[0]-.001,gp],q);a=q[1]+.001}f.pose.push([a,1e3,gp])}})}
 }return S}

// felülnézeti rajz a filmben
function eszkozRajz(type,x,y,k){c.save();c.translate(x,y);if(type==='cone'){c.fillStyle='#FF8A2A';c.beginPath();c.moveTo(-14,14);c.lineTo(0,-18);c.lineTo(14,14);c.fill()}else if(type==='bench')rr(-.9*k,-.17*k,1.8*k,.34*k,5,'#E0AC5A','#A87430',3);else if(type==='box')rr(-.5*k,-.35*k,k,.7*k,6,'#C98B3F','#7A4B2A',4);else if(type==='hoop'){c.strokeStyle='#E09A00';c.lineWidth=7;c.beginPath();c.arc(0,0,.4*k,0,7);c.stroke()}else rr(-.8*k,-.45*k,1.6*k,.9*k,6,'#2FA7A0','#1F7B76',3);c.restore()}
function rajz(G){const T=G.T,k=Math.min(1500/T.w,765/T.h),w=T.w*k,h=T.h*k,x0=960-w/2,y0=118;c.fillStyle='#EAF0FF';c.fillRect(0,0,W,H);
 rr(x0,y0,w,h,8,{udvar:'#D3D9E4',tanterem:'#EFDDBE',tornaszoba:'#CFE8E3',tornaterem:'#C9D6FA'}[T.id],'#1C2547',8);
 c.strokeStyle='rgba(28,37,71,.13)';c.lineWidth=2;c.beginPath();for(let i=1;i<T.w;i++){c.moveTo(x0+i*k,y0+4);c.lineTo(x0+i*k,y0+h-4)}for(let i=1;i<T.h;i++){c.moveTo(x0+4,y0+i*k);c.lineTo(x0+w-4,y0+i*k)}c.stroke();
 if(T.id==='tornaszoba'){rr(x0+w*.14,y0+4,w*.72,1.8*k,6,'#2F62C9');tx('szőnyeg',960,y0+.9*k,34,'#fff','center',800)}
 if(T.id==='tanterem')for(const[x,y]of PADOK(T))rr(x0+(x-.7)*k,y0+(y-.3)*k,1.4*k,.6*k,8,'#E9C98F','#A87430',3);
 const r=Math.max(16,Math.min(26,k*.3));let jel=0;
 for(const p of G.props)eszkozRajz(p.type,x0+p.x*k,y0+p.y*k,k);
 for(const g of G.g){const col=COL[CSK[G.allomas>1?g.cs:1]];if(g.mit==='ut'&&g.utp?.length>2){c.strokeStyle='#1C2547';c.lineWidth=6;c.setLineDash([18,14]);c.lineJoin='round';c.beginPath();g.utp.forEach((q,i)=>c[i?'lineTo':'moveTo'](x0+q[0]*k,y0+q[1]*k));c.closePath();c.stroke();c.setLineDash([])}
  if(g.mit==='valto'||g.mit==='parvalto'){const X=x0+g.x*k,Y=y0+g.y*k,[dx,dy]=g.ir;c.strokeStyle='#1C2547';c.lineWidth=7;c.beginPath();c.moveTo(X-dy*k,Y-dx*k);c.lineTo(X+dy*k,Y+dx*k);c.stroke();for(let j=0;j<Math.min(5,g.n);j++)el(X+dx*(30+j*30),Y+dy*(30+j*30),12,12,col);
   if(!jel++)for(const p of G.pods.filter(p=>p.cs===g.cs))tx(Math.hypot(p.x-g.x,p.y-g.y).toLocaleString('hu',{maximumFractionDigits:1})+' m',x0+p.x*k+r+16,y0+p.y*k,28,'#1C2547','left',800)}}
 if(G.ut)utRajz(G,x0,y0,k);
 for(const p of G.pods)ppod(x0+p.x*k,y0+p.y*k,COL[G.szin(p)],1,r);
 dimL(x0,y0+h+44,x0+w,y0+h+44,T.w.toLocaleString('hu')+' m',960,y0+h+44);dimL(x0+w+50,y0,x0+w+50,y0+h,T.h.toLocaleString('hu')+' m',x0+w+110,y0+h/2)}

const FELIRAT={v1:'Váltófutás: a fény mondja meg, meddig',v2:'Fuss oda, üsd le, vissza, kézbe csapás',t1:'Fényvonat: sorban kocogtok a fényhez',t2:'A mozdony leüti, és a sor végére áll',k1:'Körpálya: mindenki egy irányba halad',k2:'Világít melletted? Üsd le, és tovább!',h1:'Helyben, futás nélkül',h2:'Minden podnál egy kis csoport',h4:'Ahol fény gyullad, ott leütitek',c2:'Két csapat',c3:'Három csapat',c4:'Négy csapat',
 zo1:'Zónaőrség: minden csapatnak saját terület',zo2:'A legközelebb álló üti le',pb1:'Fénypárbaj: egymással szemben, középen a pod',pb2:'Aki előbb üti le, az nyer',pv1:'Páros váltó, kézen fogva',pv2:'Együtt oda, egyikük leüti, együtt vissza',ep1:'Páros erősítő',ep2:'Egyik dolgozik, másik figyel, aztán csere',sz1:'Szlalom a podok között',ak1:'Akadálypálya podokkal',fo1:'Fényőrség: egy őr, a többiek mögötte',fo2:'Ütés után a sor végére',kk1:'Két körpálya, két csapat',kk2:'Mindenki a saját körén, a saját színét',ut1:'Haladás az útvonalon, egymás után',sa1:null,
 m_seta:'Sétálva',m_oldal:'Oldalazva',m_medve:'Medvejárásban',m_beka:'Békaugrással',m_pok:'Pókjárásban',m_szok:'Szökdelve',m_labda:'Labdavezetéssel',g_gugg:'A fények között: guggolás',g_hely:'A fények között: futás helyben',g_ugr:'A fények között: ugrálás',g_fek:'A fények között: fekvőtámasz',g_egy:'A fények között: állás fél lábon',
 r0:'Mondd el, és mutasd is meg',r1:'Nyitott tenyérrel, ne lábbal',rv1:'Csak a saját színetekre',rv2:'Indulás, ha a kezedbe csaptak',rt1:'Karnyújtásnyi távolság, nincs előzés',rt2:'Csak a mozdony üt',rk1:'Egy irányba, előzés nélkül',rk2:'Nem fordulunk vissza a fényért',rh1:'Mindenki a saját podjánál marad',rh2:'Minden fény után más üt',rpb:'A podot üsd, ne a másik kezét',rpv:'Kézen fogva, rángatás nélkül',rep:'Minden fény után csere',rzo:'Maradj a saját területeden',rak:'Egy akadályon egyszerre egy gyerek',rfo:'Mindig csak az első üthet',
 q_rajt:'Sorban állnak a rajtnál',q_tobb:'Minden csoportnak saját rajtja van',q_feny:'Amelyik pod világít, ahhoz, és üsd le',q_ut:'A nyilak mentén. Világít melletted? Üsd le!',q_vissza:'Indulás, ha az előző visszaért',q_celba:'Indulás, ha az előző célba ért',q_utes:'Indulás, ha az előző leütötte a fényt',q_folyam:'Folyamatosan, két-három lépésre',q_varj:'A célnál megvárják a többieket',q_g0:'Piros csoport',q_g1:'Kék csoport',q_g2:'Zöld csoport',q_g3:'Sárga csoport',m_fut:'Futva',m_ugral:'Páros lábon ugrálva',m_egylab:'Egy lábon ugrálva',r_nyil:'Csak a nyilak irányába',r_rajt:'A rajtvonal mögött várunk',
 w_int:'A szín mondja meg a mozgást',w_saj:'Minden csoport a saját podjaihoz megy',w_utes:'Aki odaért, leüti a fényt',w_sor:'Aki beért, a sor végére áll',w_r1:'A színt figyeld: az a mozgás',w_r2:'Csak a saját podjaitokhoz',
 q_szem:'Minden gyereknek saját színe van',q_szem2:'Akinek a színe villan, az megy',q_kor:'Minden csapat a podjai között áll',q_lab:'Amelyik pod világít, ahhoz, és oltsd ki lábbal',w_lab:'Lábbal oltjuk ki a fényt',r_lab:'Lábbal csak finoman, ne állj rá',r_szem:'Csak a saját színedre indulj',r_hely:'Utána vissza a helyedre',
 f1:'Mindenki cipőben legyen',f2:'Vizes, jeges udvaron ne játsszátok',f3:'Táskák el az útból',f4:'Elmozdult pod: csak két kör között',f5:'Nincs új fény? Idő, töltöttség',z1:'A végén: podok a töltőre, ha kell'};
const HOGY={"fut": "futva", "seta": "sétálva", "oldal": "oldalazva", "szok": "szökdelve", "medve": "medvejárásban", "pok": "pókjárásban", "beka": "békaugrással", "labda": "labdát vezetve", "ugral": "páros lábon ugrálva", "egylab": "egy lábon ugrálva"};for(const k in HOGY){FELIRAT['e_'+k]='A fényhez: '+HOGY[k];FELIRAT['v_'+k]='Vissza a rajthoz: '+HOGY[k];FELIRAT['b_'+k]='Vissza a helyükre: '+HOGY[k];FELIRAT['c_'+k]='A célba: '+HOGY[k];FELIRAT['t_'+k]='Onnan tovább: '+HOGY[k];CSN.forEach((n,i)=>FELIRAT['w'+i+'_'+k]=n+': '+HOGY[k])}
const MIT={valto:{n:'Kifutnak a fényhez, vissza, és váltanak',f:['v2'],r:['rv2']},parvalto:{n:'Párban futnak ki, és váltanak',f:['pv2'],r:['rpv','rv2']},vonat:{n:'Sorban kocognak a fényhez',f:['t2'],r:['rt1','rt2']},ut:{n:'Körbemennek az útvonalon',f:['ut1','k2'],r:['rk1','rk2']},zona:{n:'Területet őriznek, a legközelebbi üt',f:['zo2'],r:['rzo']},csoport:{n:'Kis csoport áll minden podnál',f:['h2','h4'],r:['rh1','rh2']},parbaj:{n:'Párok versenyeznek a podnál',f:['pb2'],r:['rpb']},eropar:{n:'Párban: egyik dolgozik, másik figyel',f:['ep2'],r:['rep']},sor:{n:'Egy őr a podnál, a többiek mögötte',f:['fo2'],r:['rfo']}};

// jelenetek: [fejezet, felirat, mondatok, rajzoló]
function jelenetek(G,appal){const T=G.T,B=HATTER[T.id],bgS=()=>Object.assign(S0(),{bg:B}),cs=Math.max(1,G.allomas),per=Math.max(1,Math.round(G.pods.length/cs)),cc=G.szinek.map(k=>COL[k]),nev=appNev(G.nev),nagy=cs>1,kes=G.be.kes,perc=G.be.perc,uj=l=>[...new Set(l)];
 for(const k in MONDAT)if(k[0]==='S')delete MONDAT[k];const sajat=(p,l)=>l.map((s,i)=>{MONDAT['S'+p+i]=[null,Math.max(2.2,s.length/14),s];return'S'+p+i});
 const U=(G.ut?.U||[]).filter(u=>u.n&&u.sajat.length),utF=U.flatMap(u=>u.agak.flatMap(a=>a.legs.map(l=>l.f))),cp=G.sajat?G.cp:1,szinf=U.some(u=>u.szinf),egyv=U.some(u=>u.egy),sorv=U.some(u=>!u.egy),mits=uj(G.g.filter(g=>g.n&&G.pods.some(p=>p.cs===g.cs)).map(g=>g.mit)),futos=mits.some(mozog)||U.length>0,fut=mits.some(mozog)&&['fut','labda','szok'].includes(G.forma)||utF.some(f=>['fut','labda','szok'].includes(f));
 const F=uj([...(G.intro||['sa1',...sajat('f',G.feladat),...(U.length?utFeladat(G):[]),...mits.flatMap(m=>MIT[m].f)]),...(nagy&&G.csapatos?['c'+cs]:[]),...(mits.some(mozog)&&G.forma!=='fut'?['m_'+G.forma]:[]),...(mits.some(m=>!mozog(m))?['g_'+G.gyak]:[])]);
 const felir=id=>id[0]==='S'?MONDAT[id][2]:FELIRAT[id];
 const cimke=(s,y)=>{let z=50;c.font=F0(z);while(z>28&&c.measureText(s).width>1500){z-=2;c.font=F0(z)}label(s,960,y,{sz:z})};
 const jat=ids=>(D,M)=>{const S=jatek(S0(),D,G);S.over.push(t=>ids.forEach((id,i)=>{const s=felir(id);if(!s)return;const a=M(i),b=i<ids.length-1?M(i+1)-.1:1e9;A(Math.min(fade(t,a),1-fade(t,b)),()=>cimke(s,190))}));return S};
 const R=uj(['r0',G.utes==='lab'?'r_lab':'r1',...(egyv?['r_szem','r_hely']:[]),...(szinf?['w_r1']:[]),...(nagy&&futos?[G.sajat?'w_r2':'rv1']:[]),...mits.flatMap(m=>MIT[m].r),...(G.props.some(p=>p.type!=='cone')&&(mits.includes('ut')||U.length)?['rak']:[]),...(sorv?['r_rajt']:[]),...(U.some(u=>u.ind==='folyam'||u.legs.length>2)?['r_nyil']:[]),...sajat('r',G.szabaly||[])]);
 const valt=mits.includes('valto')||mits.includes('parvalto')||U.length>0,hol=['o1',...(nagy?['o2']:[]),'p1',...(sorv?[U.some(u=>!u.vissza)?'p6':'p5']:[]),...(egyv?['p7','q_mez']:[]),...(G.props.length?['p4']:[]),valt&&fut?'p2':'p3'];
 const fig=[...(futos&&T.id!=='tornaszoba'?['f1']:[]),...(T.id==='udvar'?['f2']:T.id==='tanterem'?['f3']:[]),'f4','f5'];
 const ido=perc<1?'0 perc 30 másodperc':perc+' perc 0 másodperc',mn=perc<1?0:perc;
 const app=[
  ['app','Létrehozás az appban',['a1','a2','a3'],(D,M)=>step(bgS(),D,{no:'2',head:'Létrehozás az appban',scr:[[0,'home',{n:12,scroll:M(1)+.4}],[M(2)-.25,'logic',{swipe:1e4}]],rows:[{at:M(0)+.3,h:'Még nincs meg a közös fiókban?',s:'egyszer kell létrehozni, utána mindenkié',end:M(1)-.1},{at:M(1),h:'My Activities: plusz jel',s:'új gyakorlat létrehozása',b:HB,show:M(1)+2.2,tap:M(2)-.8},{at:M(2),h:'Random',s:'véletlenszerűen villan a következő',b:[-64,-14,140,46]},{at:M(2)+2,h:'Choose',b:[0,270,320,72],tap:D-1.3,end:1e9}]})],
  ['app','Beállítás: elrendezés',['st'+cs,'pp'+per,cp>1?'cl'+cp:'cl',...(nagy?[G.egyszin?'w_szin':'sz']:[])],(D,M)=>{const b=nagy?M(3)+.8:0;return step(bgS(),D,{no:'2',head:'Első oldal: elrendezés',rh:118,scr:[[0,'setA',{nS:Math.min(3,cs),cc,st:t=>clamp(1+Math.floor((t-M(0)-1.2)/.4),1,cs),pods:t=>clamp(1+Math.floor((t-M(1)-.6)/.2),1,per),cp:t=>clamp(1+Math.floor((t-M(2)-.8)/.4),1,cp),cpt:M(2)+1.6,cpk:G.egyszin||cp>1?cc:null,cols:nagy?[b,b+.5,b+1]:null}]],rows:[{at:M(0),h:'Stations: '+cs,s:nagy?(G.sajat?'minden csoportnak egy állomás':'színenként egy állomás'):'egy közös állomás',b:[0,-197,372,90]},{at:M(1),h:'Pods per Station: '+per,s:'ennyi pod jut egy állomásra',b:[0,-89,372,90]},{at:M(2),h:'Colors per Player: '+cp,s:cp>1?'ennyi szín villanhat egy állomáson':'egy állomásnak egy színe van',b:[0,19,372,90]},...(nagy?[{at:M(3),h:G.egyszin?'Minden állomásnál ugyanez':'Állomásonként más szín',s:G.szinek.map(k=>CSN[CSK.indexOf(k)]).join(', ').toLowerCase(),b:cp>1?[92,218,170,232]:[146,218,60,232],end:1e9}]:[])]})}],
  ['app','Beállítás: villanás',['lo',kes?(kes===3&&valt&&G.intro?'df':'d'+kes):'dn'],(D,M)=>step(bgS(),D,{no:'2',head:'Második oldal: villanás',scr:[[0,'setB',{a:M(0)+1.5,fx:kes?M(1)+1.4:0,mp:kes}]],rows:[{at:M(0),h:'Lights Out: Hit',s:'ütésre alszik ki a lámpa',b:[-111,-147,110,50],tap:M(0)+1.5,end:M(1)-.1},kes?{at:M(1),h:'Light Delay Time: Fixed',s:kes+' másodperc két fény között',b:[0,23,110,50],tap:M(1)+1.4,end:1e9}:{at:M(1),h:'Light Delay Time: None',s:'ütés után azonnal jön a következő fény',b:[-111,23,110,50],end:1e9}]})],
  ['app','Beállítás: időtartam',[perc<1?'m05':'m'+perc,'sv','sm'],(D,M)=>step(bgS(),D,{no:'2',head:'Harmadik oldal: időtartam',scr:[[0,'setC',{a:M(0)+1.4,b:perc===1?1e9:M(0)+2.6,mn}],[M(1)+1.5,'name',{at:M(1)+1.7,w:nev}],[M(2)-.1,'home',{n:12,scroll:M(2)-3,saved:nev}]],rows:[{at:M(0),h:'Duration: Time',s:ido,b:[36,-62,270,42],end:M(1)-.1},{at:M(1),h:'Save',b:[0,213,368,48],tap:M(1)+1.1,end:M(1)+1.4},{at:M(1)+1.6,h:nev,s:'pontosan így, ékezet nélkül',b:[0,-18,368,48],end:M(2)-.2},{at:M(2),h:'My Activities',s:'itt találja mindenki',b:[36,121,244,238],end:1e9}]})]];
 return[
  ['fel','A feladat',F,jat(F)],...(appal?app:[]),
  ['hol','A podok helye',hol,(D,M)=>{const S=bgS(),o=M(nagy?2:1)-.15,n=G.pods.length;S.pods=G.pods.map((p,i)=>({x:50+(i%6)*8,y:60+Math.floor(i/6)*18,ev:[]}));for(let t=.6,k=0;t<o+1;t+=1.1,k++)S.pods.forEach((p,i)=>{const s=G.szin(G.pods[i]);if(!nagy||(G.sajat?G.pods[i].al===k%cs:s===G.szinek[k%cs]))p.ev.push([t,t+.5,s==='w'?G.szinek[(k+i)%G.szinek.length]:s])});
    S.over.push(over(0,t=>{phone(390,510,.95,{name:'home',n:12,scroll:-3,saved:nev},t);c.save();c.translate(390,510);c.scale(.95,.95);A(1-fade(t,2.6),()=>rr(-90,-2,252,246,20,null,'#FFC22E',8));tap(36,121,(t-1.8)/.6);c.restore()},o),over(.2,()=>label('Koppints rá: '+nev,1180,190,{sz:44}),o));
    S.over.push(t=>A(fade(t,o,.3),()=>{rajz(G);label(t<M(hol.length-1)?'Így tedd le '+(n===1?'a podot':(n===5?'az ':'a ')+n+' podot')+' (egy négyzet 1 méter)':valt&&fut?'A fal előtt legalább 3 méter':'Fal, bútor, oszlop mellé ne kerüljön pod',960,62,{sz:44,bg:'#1C2547',col:'#fff'})}));return S}],
  ['sza','Mit mondasz a gyerekeknek?',R,jat(R)],
  ['ind','Indítás',['i1','i2','i3'],(D,M)=>step(bgS(),D,{no:'5',head:'Indítás',scr:[[0,'setC',{a:-1,b:-1,mn}]],rows:[{at:M(0),h:'Mindenkit láss',s:'és a telefon maradjon nálad'},{at:M(1),h:'Három, kettő, egy: Start Now',b:[0,150,368,48],tap:M(1)+2.4,end:1e9},{at:M(2),h:'Az első kör próba',s:'pontozás nélkül'}]})],
  ['fig','Mire figyelj közben?',['f0',...fig,'z1'],jat(['f0',...fig,'z1'])]]}
const F0=z=>`700 ${z}px Inter`;

function filmEpit(G,appal){const L=jelenetek(G,appal);
 TIMING.TERV={title:G.nev,who:`${G.T.n}, ${G.pods.length} pod, ${G.gyerek} gyerek`,next:null,segs:L.map(([f,cap,ids])=>{let t=.4;const marks=ids.map(id=>{const m=MONDAT[id],r=[t,t+m[1],m[2],id];t+=m[1]+.3;return r});return{f,cap,marks,dur:t+.35}})};
 EPI.TERV=L.map(l=>l[3]);prep('TERV');return TIMING.TERV}
