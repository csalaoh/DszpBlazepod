// A rajzoló- és app-makett-motor (a filmek közös kódjából a tervezőhöz kellő rész)
const TIMING={};
const W=1920;
const H=1080;
const cv=document.createElement('canvas');
cv.width=W;
cv.height=H;
const c=cv.getContext('2d',{alpha:false});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,k)=>a+(b-a)*k;
const ease=k=>{k=clamp(k);return k*k*(3-2*k)};
const fade=(t,a,d=.35)=>ease((t-a)/d);
const COL={b:'#2F6BFF',r:'#FF3B4E',g:'#21D07A',y:'#FFC22E',p:'#B05CFF',o:'#FF8A2A',c:'#25D4EE',w:'#FFFFFF'};
const P=(x,y)=>{const s=.62+.48*y/100;return[960+(x-50)*17.6*s,306+634*Math.pow(clamp(y,0,120)/100,1.12),s]};
const F=(sz,w=700)=>`${w} ${sz}px Inter`;
function rr(x,y,w,h,r,f,st,lw){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=lw||3;c.stroke()}}
function tx(s,x,y,sz,col='#fff',al='left',w=700){c.font=F(sz,w);c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y)}
function el(x,y,a,b,f){c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=f;c.fill()}
function A(al,fn){if(al<=.003)return;c.save();c.globalAlpha*=clamp(al);fn();c.restore()}
const bg=document.createElement('canvas');
bg.width=W;
bg.height=H;
(()=>{const g=bg.getContext('2d');
 g.fillStyle='#F3E9CF';g.fillRect(0,0,W,306);g.fillStyle='#E9DCBB';g.fillRect(0,190,W,116);
 for(let i=0;i<4;i++){const x=60+i*190;g.fillStyle='#fff';g.fillRect(x,28,140,140);g.fillStyle='#CFE6F5';g.fillRect(x+10,38,120,120);g.fillStyle='#fff';g.fillRect(x+66,38,8,120);g.fillRect(x+10,92,120,8)}
 g.fillStyle='#fff';g.strokeStyle='#33405f';g.lineWidth=5;g.fillRect(880,30,160,100);g.strokeRect(880,30,160,100);g.strokeRect(930,72,60,42);g.strokeStyle='#F0642D';g.lineWidth=7;g.beginPath();g.ellipse(960,136,34,9,0,0,7);g.stroke();
 g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2.5;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(960+i*10,140);g.lineTo(960+i*6,186);g.stroke()}
 for(let k=0;k<6;k++){const x=1150+k*128;g.fillStyle='#D9A441';g.fillRect(x-6,18,12,288);g.fillStyle='#EDBE63';for(let r=0;r<13;r++)g.fillRect(x,28+r*21,128,9)}g.fillStyle='#D9A441';g.fillRect(1912,18,8,288);
 g.fillStyle='#7C6A4B';g.fillRect(0,298,W,10);
 const f=g.createLinearGradient(0,306,0,H);f.addColorStop(0,'#5E73AE');f.addColorStop(1,'#435893');g.fillStyle=f;g.fillRect(0,308,W,H-308);
 g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=5;const L=(a,b,d,e)=>{const p=P(a,b),q=P(d,e);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()};L(4,6,96,6);L(4,6,4,112);L(96,6,96,112);
})();
function pod(x,y,col,k=1,sc=1){const[X,Y,s0]=P(x,y),s=s0*sc;podS(X,Y,s,col,k)}
function podS(X,Y,s,col,k=1){el(X,Y+5*s,52*s,21*s,'rgba(15,25,60,.28)');
 if(col&&k>0){const R=150*s;c.save();c.translate(X,Y-8*s);c.scale(1,.55);const g=c.createRadialGradient(0,0,10*s,0,0,R);g.addColorStop(0,col+'E0');g.addColorStop(.35,col+'70');g.addColorStop(1,col+'00');c.globalAlpha*=k;c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.restore()}
 el(X,Y,50*s,20*s,'#7DBFE8');el(X,Y-4*s,42*s,16*s,'#9AD3F3');el(X,Y-6*s,31*s,13*s,'#2A3040');c.fillStyle='#2A3040';c.fillRect(X-31*s,Y-17*s,62*s,11*s);el(X,Y-17*s,31*s,13*s,'#3b4358');el(X,Y-18*s,27*s,11*s,'#F4F6FA');
 if(col&&k>0)A(k,()=>{el(X,Y-18*s,27*s,11*s,col);el(X,Y-19*s,15*s,6*s,'rgba(255,255,255,.65)')})}
function podCol(p,t){for(const e of p.ev||[])if(t>=e[0]&&t<e[1]+.12){const k=Math.min(clamp((t-e[0])/.1),1-clamp((t-e[1])/.12));return[COL[e[2]]||e[2],k]}return[null,0]}
function at(k,t){if(!k||!k.length)return null;if(t<=k[0][0])return[k[0][1],k[0][2],0,0];for(let i=1;i<k.length;i++)if(t<k[i][0]){const a=k[i-1],b=k[i],d=b[0]-a[0],u=(t-a[0])/d,q=k.lin?u:lerp(u,ease(u),.55);const m=Math.hypot(b[1]-a[1],(b[2]-a[2])*.7);return[lerp(a[1],b[1],q),lerp(a[2],b[2],q),m/d,b[1]-a[1]]}const z=k[k.length-1];return[z[1],z[2],0,0]}
const SKIN=['#F0CDAE','#D9A67F','#F5D8BE','#B98260'];
const HAIR=['#4a3427','#2b2430','#8a5a33','#c98f4a'];
function dirAt(f,t){let d=f.dx||1;if(f.k.lin){const x=at(f.k,t)[0];for(const w of[.3,.7,1.3,2]){const v=x-at(f.k,t-w)[0];if(Math.abs(v)>.7)return Math.sign(v)}return d}for(let i=1;i<f.k.length;i++){if(f.k[i-1][0]>t)break;const v=f.k[i][1]-f.k[i-1][1];if(Math.abs(v)>1)d=Math.sign(v)}return d}
/* a tanulófigura rajza: figura.js */
const PROP={bench(X,Y,s){el(X,Y+4*s,120*s,14*s,'rgba(15,25,60,.25)');c.fillStyle='#A87430';c.fillRect(X-95*s,Y-34*s,14*s,34*s);c.fillRect(X+81*s,Y-34*s,14*s,34*s);rr(X-118*s,Y-48*s,236*s,18*s,5,'#E0AC5A')},
 box(X,Y,s){el(X,Y+4*s,84*s,16*s,'rgba(15,25,60,.25)');rr(X-70*s,Y-84*s,140*s,86*s,8,'#C98B3F');c.fillStyle='#A87030';for(let i=1;i<3;i++)c.fillRect(X-70*s,Y-84*s+i*30*s,140*s,4*s);rr(X-74*s,Y-98*s,148*s,24*s,9,'#7A4B2A')},
 hoop(X,Y,s,o){c.lineWidth=8*s;c.strokeStyle=o.c||'#FFC22E';c.beginPath();c.ellipse(X,Y,64*s,25*s,0,0,7);c.stroke()},
 mat(X,Y,s,o){const w=(o.w||150)*s;c.beginPath();c.moveTo(X-w*.5+10*s,Y-26*s);c.lineTo(X+w*.5-10*s,Y-26*s);c.lineTo(X+w*.5,Y+22*s);c.lineTo(X-w*.5,Y+22*s);c.closePath();c.fillStyle=o.c||'#2FA7A0';c.fill();c.fillStyle='rgba(0,0,0,.22)';c.fillRect(X-w*.5,Y+22*s,w,8*s)},
 hurdle(X,Y,s){c.lineCap='round';c.lineWidth=9*s;c.strokeStyle='#F4F6FA';c.beginPath();c.moveTo(X-10*s,Y-34*s);c.lineTo(X-10*s,Y-70*s);c.lineTo(X+14*s,Y+30*s-20*s);c.lineTo(X+14*s,Y+30*s);c.moveTo(X-10*s,Y-70*s);c.stroke();c.lineWidth=11*s;c.strokeStyle='#FF5A4E';c.beginPath();c.moveTo(X-10*s,Y-70*s);c.lineTo(X+14*s,Y-14*s);c.stroke()},
 goal(X,Y,s){c.strokeStyle='rgba(70,85,125,.4)';c.lineWidth=2;for(let i=0;i<=16;i++){c.beginPath();c.moveTo(X-200*s+i*25*s,Y-215*s);c.lineTo(X-200*s+i*25*s,Y);c.stroke()}for(let i=0;i<9;i++){c.beginPath();c.moveTo(X-200*s,Y-215*s+i*26*s);c.lineTo(X+200*s,Y-215*s+i*26*s);c.stroke()}c.lineWidth=13*s;c.lineCap='butt';for(let i=0;i<12;i++){c.strokeStyle=i%2?'#fff':'#E5394A';const seg=(u)=>{const L=215*2+400,d=u*L;return d<215?[X-200*s,Y-d*s]:d<615?[X-200*s+(d-215)*s,Y-215*s]:[X+200*s,Y-215*s+(d-615)*s]};c.beginPath();for(let j=0;j<=6;j++){const p=seg((i+j/6)/12);j?c.lineTo(...p):c.moveTo(...p)}c.stroke()}},
 cone(X,Y,s,o){c.beginPath();c.moveTo(X-16*s,Y);c.lineTo(X,Y-50*s);c.lineTo(X+16*s,Y);c.fillStyle='#FF8A2A';c.fill()},
 card(X,Y,s,o){const w=(o.w||150)*s,h=52*s;c.fillStyle='#6b7694';c.fillRect(X-3*s,Y-30*s,6*s,30*s);rr(X-w/2,Y-30*s-h,w,h,10*s,'#fff');tx(o.t,X,Y-30*s-h/2+1,26*s,'#1C2547','center',700)}};
function ball(x,y,z,col='#F0752D',r=17){const[X,Y,s]=P(x,y);el(X,Y,r*s,6*s,'rgba(15,25,60,.25)');el(X,Y-r*s-z*s,r*s,r*s,col);c.strokeStyle='rgba(60,20,0,.5)';c.lineWidth=2;c.beginPath();c.arc(X,Y-r*s-z*s,r*s,.5,2.6);c.stroke()}
function scene(S,t){JELPOD=S.pods||URES;ZOKNI=S.bg===HATTER.tornaszoba;c.drawImage(S.bg||bg,0,0);const L=[];
 for(const q of S.flat||[])q(t);
 for(const p of S.props||[]){const a=p.a?p.a(t):1;const pos=p.k?at(p.k,t):[p.x,p.y];L.push([pos[1]+(p.z||0),()=>A(a,()=>{const[X,Y,s]=P(pos[0],pos[1]);PROP[p.type](X,Y,s*(p.s||1),p)})])}
 for(const p of S.pods||[]){const pos=p.k?at(p.k,t):[p.x,p.y];const[cl,k]=podCol(p,t);L.push([pos[1]+(p.z||-.5),()=>A(p.a?p.a(t):1,()=>{if(p.lift){const[X,Y,s]=P(pos[0],pos[1]);podS(X,Y-p.lift*s,s*(p.sc||1),cl,k)}else pod(pos[0],pos[1],cl,k,p.sc)})])}
 for(const f of S.figs||[]){const q=at(f.k,t);L.push([q[1]+(f.z||0),()=>A(f.a?f.a(t):1,()=>{fig(f,t);})])}
 for(const b of S.balls||[]){const q=at(b.k,t);const z=b.z?b.z(t):0;L.push([q[1]+.4,()=>A(b.a?b.a(t):1,()=>ball(q[0],q[1],z,b.c))])}
 L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
 for(const o of S.over||[])o(t)}
const V=26;
const dist=(a,b)=>Math.hypot(a[0]-b[0],(a[1]-b[1])*.7);
function mk(x,y,o={}){return Object.assign({k:[[0,x,y]],hit:[],pose:[]},o)}
const last=f=>f.k[f.k.length-1];
function go(f,t,x,y,v=V){const l=last(f);t=Math.max(t,l[0]);if(t>l[0])f.k.push([t,l[1],l[2]]);const d=dist([l[1],l[2]],[x,y]);const e=t+Math.max(.25,d/v);f.k.push([e,x,y]);return e}
function side(f,p){const l=last(f);return l[1]<=p.x?-2.4:2.4}
function hitP(f,t,p,v){const e=go(f,t,p.x+side(f,p),p.y+.8,v);f.hit.push(e+.2);return e+.22}
const lite=(p,a,b,col)=>{(p.ev=p.ev||[]).push([a,b,col])};
let _s=7;
const rnd=()=>{_s=(_s*16807)%2147483647;return _s/2147483647};
const seed=n=>{_s=n*7919+13};
const SH=['#ffffff','#FFD25E','#8FE3C0','#FF9C8A','#A9C7FF','#E3B7FF','#F7F3E8','#FFB55E'];
function label(s,x,y,o={}){const sz=o.sz||34;c.font=F(sz,700);const w=c.measureText(s).width+sz*1.3;rr(x-w/2,y-sz*.9,w,sz*1.8,sz*.55,o.bg||'#fff');tx(s,x,y+1,sz,o.col||'#1C2547','center')}
const over=(a,fn,b=1e9)=>t=>{const k=Math.min(fade(t,a),1-fade(t,b));A(k,()=>fn(t,t-a))};
function tick(x,y,r,ok=true){el(x,y,r,r,ok?'#1DB56A':'#E5394A');c.strokeStyle='#fff';c.lineWidth=r*.24;c.lineCap='round';c.lineJoin='round';c.beginPath();if(ok){c.moveTo(x-r*.42,y+r*.03);c.lineTo(x-r*.1,y+r*.36);c.lineTo(x+r*.45,y-r*.32)}else{c.moveTo(x-r*.34,y-r*.34);c.lineTo(x+r*.34,y+r*.34);c.moveTo(x+r*.34,y-r*.34);c.lineTo(x-r*.34,y+r*.34)}c.stroke()}
function ring(x,y,r,k,col,lw=14){c.lineCap='round';c.lineWidth=lw;c.strokeStyle='rgba(255,255,255,.22)';c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.strokeStyle=col;c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(k,.001,.999));c.stroke()}
const dim=(a,m=.55)=>t=>A(fade(t,a)*m,()=>{c.fillStyle='#0E1430';c.fillRect(0,0,W,H)});
function phone(x,y,s,scr,t){c.save();c.translate(x,y);c.scale(s,s);rr(-222,-442,444,892,66,'rgba(8,12,30,.35)');rr(-222,-450,444,900,66,'#11131f');c.beginPath();c.roundRect(-206,-434,412,868,52);c.clip();const g=c.createLinearGradient(0,-434,0,434);g.addColorStop(0,'#1a1b33');g.addColorStop(.5,'#24246a');g.addColorStop(1,'#1a1a45');c.fillStyle=g;c.fillRect(-206,-434,412,868);rr(-60,-422,120,30,15,'#0a0b14');APP[scr.name](t,scr);c.restore()}
function bt(x,y,s,col){c.strokeStyle=col;c.lineWidth=s*.14;c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(x-s*.34,y-s*.3);c.lineTo(x+s*.34,y+s*.3);c.lineTo(x,y+s*.62);c.lineTo(x,y-s*.62);c.lineTo(x+s*.34,y-s*.3);c.lineTo(x-s*.34,y+s*.3);c.stroke()}
function bulb(x,y,s,col){c.save();el(x,y-s*.15,s*.42,s*.42,col);c.fillStyle=col;c.fillRect(x-s*.2,y+s*.1,s*.4,s*.3);c.fillStyle='#fff';c.globalAlpha*=.75;c.fillRect(x-s*.18,y+s*.46,s*.36,s*.09);c.restore()}
function tap(x,y,k){if(k<=0||k>=1)return;A(1-k,()=>{c.lineWidth=6;c.strokeStyle='#fff';c.beginPath();c.arc(x,y,20+k*55,0,7);c.stroke();el(x,y,20,20,'rgba(255,255,255,.7)')})}
const APP={
 pods(t,o){const n=Math.floor(o.n(t));tx('Connected Pods',-176,-340,32);el(150,-340,34,34,'#4B4BE0');tx(String(n),150,-339,30,'#fff','center');
  rr(-176,-290,352,70,20,n>=12?'#1DB56A':'#4B4BE0');bt(-128,-255,34,'#fff');tx(n>=12?'12 pod él':'Összes',-90,-254,30);if(o.tap)tap(60,-255,(t-o.tap)/.6);
  for(let i=0;i<12;i++){const x=-118+(i%3)*118,y=-140+Math.floor(i/3)*138,on=i<n;rr(x-52,y-58,104,122,18,on?'rgba(110,120,255,.35)':'rgba(255,255,255,.07)');el(x,y-14,30,30,on?'#9AD3F3':'#4a4d70');el(x,y-14,19,19,on?(o.lit&&o.lit(t)===i?COL.b:'#F4F6FA'):'#6b6e90');if(o.bulb){bulb(x-20,y+38,26,o.lit&&o.lit(t)===i?'#FFD84D':'#8f93c8');rr(x+6,y+28,32,18,5,null,'#B9F5D3',3);c.fillStyle='#21D07A';c.fillRect(x+10,y+32,[24,24,17,24,20,24,24,15,24,24,20,24][i],10)}else tx(String(i+1),x,y+38,22,on?'#fff':'#777aa5','center',600)}
  if(o.lit&&o.lt)tap(-118+(o.lit(t)%3)*118-20,-140+Math.floor(o.lit(t)/3)*138+38,(t-o.lt)/.6)},
 setup(t,o){tx('Új gyakorlat',-176,-340,36);o.rows.forEach((r,i)=>{const y=-230+i*170,a=fade(t,r.at);rr(-176,y-58,352,146,22,a>.5?'rgba(120,120,255,.42)':'rgba(255,255,255,.07)');tx(r.h,-152,y-26,24,'#B9BDF5','left',600);A(a,()=>tx(r.v,-152,y+32,38))});if(o.save){const a=fade(t,o.save);rr(-176,330,352,72,22,a>.5?'#1DB56A':'#3a3c70');tx('Mentés',0,367,32,'#fff','center');tap(0,367,(t-o.save)/.6)}},
 start(t,o){tx('Első gyakorlat',-176,-340,36);for(let i=0;i<4;i++){const x=-110+i*74;el(x,-190,28,28,'#9AD3F3');el(x,-190,18,18,'#F4F6FA')}rr(-176,-60,352,96,26,t>o.a?'#6A5CFF':'#3a3c70');tx('Start Now',0,-11,36,'#fff','center');tap(0,-11,(t-o.a)/.6);rr(-176,70,352,96,26,t>o.b?'#6A5CFF':'#3a3c70');tx('Start on hit',0,119,36,'#fff','center');tap(0,119,(t-o.b)/.6)},
 run(t,o){tx('Random',-176,-350,32);const T=Math.max(0,o.T-(t-o.t0)*o.sp);ring(0,-190,104,T/o.T,'#7FC4FF',12);tx('00:'+String(Math.floor(T)).padStart(2,'0'),0,-188,54,'#fff','center');rr(-176,-50,352,440,26,'rgba(90,90,230,.55)','#7C8BFF',3);const h=o.hits(t);tx(o.avg(t),-90,10,42,'#fff','center');tx('Avg. Reaction',-90,54,20,'#C9CCFF','center',500);rr(36,-22,112,104,16,'rgba(20,20,80,.6)');tx(String(h),92,16,48,'#fff','center');tx('Hits',92,60,20,'#C9CCFF','center',500);tx('Reaction time (ms)',-152,118,21,'#fff','left',600);for(let i=0;i<Math.min(h,12);i++)el(-140+i*25,250-70*Math.sin(i*2.3+1)+i*5,8,8,'#9FE0FF')}};
function frameUI(E,seg,t,lt){const k=fade(lt,.25)*(1-fade(lt,seg.dur-.35,.3));A(1,()=>{rr(40,34,10,56,5,'#FF5A4E');c.font=F(30,800);const w=c.measureText(E.title).width;rr(62,34,w+44,56,14,'rgba(20,28,64,.88)');tx(E.title,84,63,30,'#fff','left',800)});
 A(k,()=>{c.font=F(38,700);const w=c.measureText(seg.cap).width+72;rr(960-w/2,972,w,74,24,'rgba(20,28,64,.93)');tx(seg.cap,960,1010,38,'#fff','center')})}
function titleCard(E,t,d){const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1B2450');g.addColorStop(1,'#3A3F9E');c.fillStyle=g;c.fillRect(0,0,W,H);const cs=['b','g','y','r','p','c'];for(let i=0;i<6;i++)podS(410+i*220,820,1.5,COL[cs[i]],fade(t,.2+i*.16,.2)*(.75+.25*Math.sin(t*4+i)));
 A(fade(t,.15),()=>{tx('BLAZEPOD A TESIÓRÁN',960,300,34,'#9FB4FF','center',800);tx(E.title,960,430,E.title.length>28?84:104,'#fff','center',800);tx(E.who,960,560,46,'#FFD25E','center',600)})}
function endCard(E,t,d){titleBase();A(fade(t,.1),()=>{tx(E.next?'Következő rész':'Jó játékot!',960,E.next?410:500,E.next?40:100,E.next?'#9FB4FF':'#fff','center',800);if(E.next)tx(E.next,960,520,80,'#fff','center',800)})}
function titleBase(){const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1B2450');g.addColorStop(1,'#3A3F9E');c.fillStyle=g;c.fillRect(0,0,W,H)}
const INTRO=2.6;
const OUTRO=2.4;
function prep(id){const E=TIMING[id];E.t0=[];let t=INTRO;E.scenes=E.segs.map((s,i)=>{seed(i+id.charCodeAt(0)*3+id.length);E.t0.push(t);t+=s.dur;const M=j=>s.marks[Math.min(j,s.marks.length-1)][0];const X=EPI[id][i](s.dur,M,s);return X});E.total=t+OUTRO;return E.total}
function draw(id,t){const E=TIMING[id];c.globalAlpha=1;if(t<INTRO){titleCard(E,t)}else if(t>=E.total-OUTRO){endCard(E,t-(E.total-OUTRO))}else{let i=E.t0.length-1;while(E.t0[i]>t)i--;const lt=t-E.t0[i];scene(E.scenes[i],lt);frameUI(E,E.segs[i],t,lt);const X=E.scenes[i];if(X.top)X.top(lt)}
 // rövid átmenet
 const cuts=[INTRO,...E.t0.slice(1),E.total-OUTRO];let v=0;for(const q of cuts)v=Math.max(v,1-Math.abs(t-q)/.22);v=Math.max(v,1-t/.4,1-(E.total-t)/.5);if(v>0)A(v,()=>{c.fillStyle='#1B2450';c.fillRect(0,0,W,H)})}
const EPI={};
const S0=()=>({pods:[],figs:[],props:[],balls:[],over:[],flat:[]});
const LT='#25C4EE';
function abg(top='#12275A',bot='#0C1428'){const g=c.createLinearGradient(0,-434,0,434);g.addColorStop(0,top);g.addColorStop(.45,bot);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(-206,-434,412,868);rr(-50,-424,100,26,13,'#05070f')}
function podIcon(x,y,n,col='#fff'){c.strokeStyle=col;c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(x-26,y+12);c.lineTo(x-17,y-10);c.lineTo(x+13,y-10);c.lineTo(x+22,y+12);c.lineTo(x+10,y+12);c.lineTo(x+7,y+5);c.lineTo(x-11,y+5);c.lineTo(x-14,y+12);c.closePath();c.stroke();tx(String(n),x+32,y-16,22,col,'center',800)}
function backArr(x,y,col='#fff'){c.strokeStyle=col;c.lineWidth=5;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x+14,y);c.lineTo(x-12,y);c.moveTo(x-2,y-10);c.lineTo(x-12,y);c.lineTo(x-2,y+10);c.stroke()}
function logo(x,y,s,col=LT){c.strokeStyle=col;c.lineWidth=.3*s;c.lineCap='round';c.beginPath();c.arc(x+.12*s,y+.2*s,.62*s,0,7);c.stroke();for(const d of[[-.75,-.55,.0,-.0],[-.4,-.9,.0,0]]){c.beginPath();c.moveTo(x+d[0]*s,y+d[1]*s);c.lineTo(x+d[0]*s+.42*s,y+d[1]*s+.42*s);c.stroke()}}
function nav(act=0){const X=[-134,-67,0,67,134],y=381;rr(-184,349,368,64,32,'rgba(58,72,98,.96)','rgba(255,255,255,.22)',2);rr(-181,352,92,58,29,'rgba(20,28,44,.55)');const col=i=>i===act?LT:'#fff';c.lineWidth=4;c.lineJoin='round';c.lineCap='round';
 c.beginPath();c.moveTo(X[0]-15,y-2);c.lineTo(X[0],y-15);c.lineTo(X[0]+15,y-2);c.lineTo(X[0]+11,y-2);c.lineTo(X[0]+11,y+14);c.lineTo(X[0]+4,y+14);c.lineTo(X[0]+4,y+4);c.lineTo(X[0]-4,y+4);c.lineTo(X[0]-4,y+14);c.lineTo(X[0]-11,y+14);c.lineTo(X[0]-11,y-2);c.closePath();c.fillStyle=col(0);c.fill();
 c.strokeStyle=col(1);c.beginPath();c.arc(X[1],y+2,12,0,7);c.moveTo(X[1],y+2);c.lineTo(X[1]+5,y-3);c.moveTo(X[1]-4,y-15);c.lineTo(X[1]+4,y-15);c.stroke();logo(X[2],y,17,col(2));
 c.strokeStyle=col(3);c.lineWidth=3.5;c.beginPath();c.roundRect(X[3]-13,y-13,26,26,6);c.moveTo(X[3]-5,y+6);c.lineTo(X[3]-5,y);c.moveTo(X[3]+1,y+6);c.lineTo(X[3]+1,y-6);c.moveTo(X[3]+7,y+6);c.lineTo(X[3]+7,y-3);c.stroke();
 c.strokeStyle=col(4);c.beginPath();c.arc(X[4],y,4.5,0,7);c.stroke();c.lineWidth=4;c.beginPath();c.arc(X[4],y,11,0,7);c.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(X[4]+12*Math.cos(a),y+12*Math.sin(a));c.lineTo(X[4]+15*Math.cos(a),y+15*Math.sin(a));c.stroke()}}
function btn(x,y,w,h,s,o={}){const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#4030C8');g.addColorStop(1,LT);rr(x-w/2,y-h/2,w,h,o.r??h/2,o.bg||g,o.st,3);tx(s,x,y+1,o.sz||28,o.col||'#fff','center')}
function mini(x,y,w,h,n){rr(x,y,w,h,14,'#2B4A78');A(.9,()=>{podS(x+w*.28,y+h*.8,.45,COL.c);podS(x+w*.72,y+h*.86,.45,null)});el(x+w*.5,y+h*.3,11,12,SKIN[n%4]);c.lineCap='round';c.lineWidth=20;c.strokeStyle=SH[n+1];c.beginPath();c.moveTo(x+w*.5,y+h*.45);c.lineTo(x+w*.5,y+h*.62);c.stroke()}
Object.assign(APP,{
 store(t,o){c.fillStyle='#000';c.fillRect(-206,-434,412,868);rr(-50,-424,100,26,13,'#15181f');rr(-184,-320,124,124,28,'#17305e','#2d4a80',2);logo(-122,-258,38);tx('BlazePod',-42,-306,30,'#fff','left',800);tx('Egészség és fitnesz',-42,-276,19,'#8d93a0','left',500);const ok=t>o.done;rr(-42,-230,ok?136:122,40,20,'#3E8BFF');tx(ok?'Megnyitás':'Letöltés',ok?26:19,-209,21,'#fff','center');c.fillStyle='#2a2e37';c.fillRect(-184,-172,390,2);[['ÉRTÉKELÉS','★★★★★'],['KORHATÁR','9+'],['NYELV','EN']].forEach((r,i)=>{tx(r[0],-126+i*126,-148,14,'#8d93a0','center');tx(r[1],-126+i*126,-116,i?26:20,'#a9aebb','center')});c.fillRect(-184,-84,390,2);tx('Előnézet',-184,-46,28,'#fff','left',800);for(let i=0;i<2;i++)rr(-184+i*200,-14,186,400,22,'#17305e');logo(-91,150,44);for(let i=0;i<5;i++)podS(109,260-i*42,.8,COL.c)},
 login(t){abg();logo(0,-150,78);tx('BLAZEPOD',0,-20,44,'#fff','center',800);btn(0,190,320,74,'Sign Up')},
 login2(t){abg('#2b3f63','#10203c');logo(-92,-104,30);tx('BLAZEPOD',30,-104,34,'#fff','center',800);tx('Follow Your Instincts',0,98,29,LT,'center',800);for(let i=0;i<3;i++)rr(-[140,130,34][i],[132,154,176][i],2*[140,130,34][i],8,4,'rgba(255,255,255,.28)');for(let i=0;i<5;i++)el(-42+i*21,290,5.5,5.5,i?'rgba(255,255,255,.35)':LT);btn(-96,350,178,48,'Log In',{bg:'rgba(0,0,0,0)',st:'#3E8BFF',col:'#5b9dff',sz:23});btn(96,350,178,48,'Sign Up',{sz:23})},
 signin(t,o){abg('#2b4a8a','#181f2c');tx('Welcome Back!',0,-347,32,LT,'center',800);tx('Please log in with your details',0,-321,16,'#C9D4F2','center',500);['E-mail','Password'].forEach((s,i)=>{const y=-280+i*72;rr(-185,y,370,51,6,'#1f2d42');const n=clamp(Math.floor((t-o.at-i*1)/.1),0,8);n?tx('● '.repeat(n).trim(),-166,y+26,20,'#fff','left'):tx(s,-166,y+26,18,'#7f8ba6','left',500)});btn(0,-111,370,51,'Log In',{sz:23});tx('Forgot password?',0,-59,17,'#8b8fb5','center',500);tx('You can also Login with',0,6,17,'#b9c0cf','center',500);['#4f6ea5','#5f97ee','#fff'].forEach((k,i)=>{el(-84+i*84,66,26,26,k);tx(['f','G','A'][i],-84+i*84,67,26,i==2?'#111':'#fff','center',800)});c.fillStyle='#132744';c.fillRect(-206,280,412,51);tx("Don't have an account yet?  Sign Up",0,306,17,'#C9D4F2','center',500)},
 reg(t,o){abg();tx('Sign Up',0,-330,38,'#fff','center');['E-mail','Google','Apple','Facebook'].forEach((s,i)=>{const on=t>o.at+i*.35;rr(-166,-240+i*104,332,78,39,on?'rgba(37,196,238,.28)':'rgba(255,255,255,.08)',on?LT:'rgba(255,255,255,.25)',3);tx(s,0,-200+i*104,30,'#fff','center')})},
 code(t,o){abg();tx('BlazePod Pro',0,-300,40,'#fff','center');tx('Membership code',0,-190,26,'#B8C5E6','center',500);rr(-166,-150,332,76,18,'rgba(255,255,255,.1)',LT,3);const n=clamp(Math.floor((t-o.at)/.14),0,8);tx('● '.repeat(n).trim(),0,-111,26,'#fff','center');btn(0,10,320,74,'Next');tx('Skip',0,340,32,'#C9D4F2','center',600)},
 you(t){abg();tx('Adatok, érdeklődés',0,-320,32,'#fff','center');for(let i=0;i<4;i++){const on=fade(t,0+i*.0,.1);rr(-166,-240+i*104,332,78,18,'rgba(255,255,255,.1)');rr(-140,-212+i*104,[120,160,100,190][i],22,11,'rgba(255,255,255,.35)');tick(130,-201+i*104,20)}btn(0,260,320,74,'Next')},
 home(t,o){abg('#24459f','#19212f');el(-166,-352,20,20,'#1b2b4d');c.strokeStyle='#7f93bf';c.lineWidth=2;c.beginPath();c.arc(-166,-352,20,0,7);c.stroke();c.strokeRect(-173,-357,14,10);tx('Hi!',-130,-362,20,'#fff','left',700);tx('Welcome back',-130,-342,14,'#C9D4F2','left',500);
  c.save();c.beginPath();c.rect(-206,-322,412,756);c.clip();c.translate(0,-(o.scroll!==undefined?ease((t-o.scroll)/1.6)*620:0));
  const H=(s,y,all)=>{tx(s,-184,y,19,'#D5DBE8','left',600);if(all)tx('See all',184,y,17,LT,'right',600)};
  H('Monthly Challenge',-282);rr(-184,-256,338,200,14,'#4b5566');podS(70,-90,.8,COL.g);podS(10,-76,.7,null);tx('Heti és havi',-160,-212,26,'#fff','left',800);tx('kihívások',-160,-180,26,'#fff','left',800);
  H('BLAZEPOD Collections',-10,1);for(let i=0;i<2;i++){rr(-172+i*256,16,230,236,16,i?'#2a4fb5':'#2a56c4');tx(['Kosárlabda','Mini Kit'][i],-150+i*256,54,24,'#fff','left',800);tx('gyakorlatcsomag',-150+i*256,84,15,'#C9D4F2','left',500);for(let j=0;j<3;j++){el(-120+i*256+j*44,196,26,26,'#5d83d8');podS(-120+i*256+j*44,204,.34,COL['gyc'[j]])}}
  H('Training Hub',300,1);mini(-184,324,176,230,3);mini(8,324,176,230,4);
  if(o.scroll!==undefined){H('My Activities',596,1);rr(-184,622,78,238,14,'#25395f');el(-145,741,23,23,'#3f86e0');c.strokeStyle='#fff';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-154,741);c.lineTo(-136,741);c.moveTo(-145,732);c.lineTo(-145,750);c.stroke();for(let i=0;i<2;i++){rr(-86+i*258,622,244,238,14,'#1f3357');tx([o.saved||'Alap fókusz',o.saved?'Alap fókusz':'Páros'][i],-62+i*258,662,!i&&(o.saved||'').length>15?21:24,'#fff','left',800);[[60,760],[170,730],[90,820],[190,810]].forEach((p,k)=>podS(-86+i*258+p[0],p[1],.75,k===0?COL.c:k===1?COL.r:null))}H('My Collections',908,1);rr(-172,934,230,200,16,'#2a56c4')}
  c.restore();podIcon(148,-350,o.n||0);nav(0)},
 pset(t,o){abg('#16263f','#0b1426');const n=Math.floor(o.n(t)),B=(x,y)=>el(x,y,20,20,'#0d1a30'),K='#C3CDF0';backArr(-168,-350);tx('Pod Settings',0,-350,27,'#fff','center',800);
  const gl=c.createLinearGradient(-206,0,206,0);gl.addColorStop(0,'rgba(58,44,150,.55)');gl.addColorStop(1,'rgba(52,104,170,.6)');c.fillStyle=gl;c.fillRect(-206,-250,412,150);podS(0,-205,2.1,COL.c);
  const row=(y,name,on,lit,bat)=>{tx(name,-180,on?y-9:y,23,on?'#7FDDF7':'#C9D4F2');if(on){rr(-180,y+7,30,14,4,null,'#B8C5E6',2.5);c.fillStyle='#21D07A';c.fillRect(-177,y+10,24*bat/100,8);tx(bat+'%',-142,y+15,16,'#B8C5E6','left',500);bulb(63,y-2,30,lit?'#FFD84D':'#7f8db5')}el(116,y,20,20,on?LT:'rgba(255,255,255,.1)');tx('A',116,y+1,20,'#fff','center');el(169,y,20,20,on?LT:'rgba(255,255,255,.1)');bt(169,y,18,'#fff')};
  const circA=(x,y)=>{B(x,y);c.strokeStyle=K;c.lineWidth=2.5;c.lineCap='round';c.beginPath();c.arc(x+1,y,12,-2.6,2.5);c.stroke();c.beginPath();c.moveTo(x-16,y-3);c.lineTo(x-11,y+3);c.lineTo(x-6,y-4);c.stroke();tx('A',x+1,y+1,14,K,'center')};
  const head=(y,s,sort)=>{rr(-206,y-38,412,90,26,'#17273f');tx(s,-186,y,21,'#D5DCF5','left',700);if(sort){rr(18,y-16,68,32,5,'#25344f');tx('Sort',62,y+1,15,K,'center',500);c.fillStyle=K;[14,9,4].forEach((w,q)=>c.fillRect(33-w/2,y-7+q*6,w,2.5))}else{B(63,y);bulb(63,y-2,24,K)}circA(116,y);B(169,y);bt(169,y,17,K)};
  c.save();c.beginPath();c.rect(-206,-434,412,868);c.clip();
  if(n<12){head(-65,'Connected Pods'+(n?' ('+n+')':''));if(!n){tx("It seems you aren't connected",0,14,16,'#C9D4F2','center',500);tx('to any Pods at the moment',0,38,16,'#C9D4F2','center',500)}head(113,'Available Pods ('+(12-n)+')',1);for(let i=0;i<Math.min(6,12-n);i++)row(178+i*56,'Pod '+String(n+i+1).padStart(3,'0'),false)}else{head(-65,'Connected Pods (12)');for(let i=0;i<8;i++)row(10+i*62,'Pod '+String(i+1).padStart(3,'0'),true,o.lit&&o.lit(t)===i,[96,88,71,92,100,84,79,95][i])}c.restore()},
 logic(t,o){abg('#1a3a7c');backArr(-164,-340);tx('Choose Light Logic',-12,-340,25,'#fff','center');podIcon(150,-340,12);const sl=o.swipe,u=ease((t-sl)/.6)-ease((t-sl-1.5)/.6);const cards=[['Random',['Véletlenszerűen','villan a következő']],['All At Once',['Mind egyszerre','világít']]];cards.forEach((k,i)=>{const x=i*330-u*330;rr(x-146,-270,292,420,20,'#1B3158');rr(x-146,-270,292,220,20,'#2A5794');[[-60,-190],[40,-170],[-70,-100],[52,-92]].forEach((p,j)=>podS(x+p[0],p[1],.95,i||j===Math.floor(t*1.6)%4?COL.c:null));tx(k[0],x-122,-14,28,'#fff','left',800);k[1].forEach((s,j)=>tx(s,x-122,36+j*32,23,'#C9D4F2','left',500))});for(let i=0;i<5;i++)el(-44+i*22,182,6,6,i===(u>.5?1:0)?LT:'#4c5f8c');btn(0,270,320,72,'Choose')},
 light(ti,h,p){c.fillStyle='#F1F4FD';c.fillRect(-206,-434,412,868);const g=c.createLinearGradient(-206,0,206,0);g.addColorStop(0,'#1d3d70');g.addColorStop(1,'#12284a');c.fillStyle=g;c.fillRect(-206,-434,412,112);rr(-50,-424,100,26,13,'#05070f');backArr(-172,-356);tx(ti,-4,-355,23,'#fff','center',800);podIcon(148,-354,12);tx(h,-186,-284,22,'#24344f','left',700);for(let i=0;i<3;i++)el(140+i*22,-286,5.5,5.5,i===p?'#18B0E6':'#C3CCE2')},
 pan(y,h){rr(-186,y,372,h,3,'#E3E8F5')},
 cnt(y,l,s,v){APP.pan(y,90);tx(l,-142,y+(s?32:40),21,'#1C2547','left',700);el(-164,y+(s?34:40),8,8,'#8a9ab8');if(s)tx(s,-142,y+58,15,'#5d83b8','left',500);for(const q of[-1,1]){const dis=q<0&&v<2;rr(q<0?34:128,y+22,36,36,6,'#fff','#D5DCEE',2);tx(q<0?'−':'+',q<0?52:146,y+40,24,dis?'#D9DEEA':'#4a78b5','center')}tx(String(v),99,y+41,21,'#1C2547','center',600)},
 seg(y,opts,on,h=50){rr(-166,y,332,h,6,'#D0D9EB');const w=332/opts.length;opts.forEach((s,j)=>{const a=j===on;if(a)rr(-166+j*w,y,w,h,6,'#fff','#D5DCEE',2);s.split('|').forEach((q,k,A)=>tx(q,-166+j*w+w/2,y+h/2+(A.length>1?(k?9:-9):0),A.length>1?14:17,a?'#1C2547':'#9AA6C0','center',600))})},
 nxt(){tx('Next',0,378,24,'#2F7FE6','center',700)},
 setA(t,o){APP.light('Create Random','Defining Setup',0);APP.cnt(-242,'Stations','',o.st?o.st(t):1);APP.cnt(-134,'Pods','per Station',o.pods(t));APP.cnt(-26,'Colors','per Player',o.cp?o.cp(t):1);const nS=o.cols?(o.nS||3):1,sg=o.cols?90:0;for(let q=0;q<nS;q++){const Y=q*sg,hh=o.cols?56:150;tx('Station '+(q+1),-172,96+Y-(o.cols?10:0),o.cols?16:19,'#24344f');rr(-186,116+Y-(o.cols?16:0),372,hh,14,'#fff','#DDE4F2',2);rr(-176,130+Y-(o.cols?23:0),112,42,20,'#EEF2FC');el(-155,151+Y-(o.cols?23:0),13,13,'#4a6fa8');tx('Guest',-134,152+Y-(o.cols?23:0),16,'#24344f','left',600);const cc=o.cols?(t>o.cols[q]?(o.cc||[COL.r,COL.b,COL.g])[q]:'#3558E0'):'#3558E0';const ck=o.cpk&&t>(o.cols?o.cols[q]:o.cpt)?o.cpk:[cc];ck.forEach((C,k)=>el(146-(ck.length-1-k)*36,o.cols?128+Y:218,o.cols?15:12,o.cols?15:12,C))}if(!o.cols||1)APP.nxt()},
 setB(t,o){APP.light('Create Random','Pod Light Rules',1);APP.pan(-242,150);tx('Lights Out',-142,-206,21,'#1C2547');el(-164,-206,8,8,'#8a9ab8');APP.seg(-172,['Hit','Timeout','Hit or Timeout'],t>o.a?0:1);APP.pan(-72,150);tx('Light Delay Time',-142,-36,21,'#1C2547');el(-164,-36,8,8,'#8a9ab8');APP.seg(-2,['None','Fixed','Random'],o.fx&&t>o.fx?1:0);if(o.fx&&t>o.fx){const v=1+((o.mp||3)-1)*ease((t-o.fx-.5)/.9);APP.pan(84,84);tx('Delay',-166,106,18,'#1C2547','left',600);rr(-150,140,300,6,3,'#fff');rr(-150,140,(v-1)/9*300+10,6,3,'#18B0E6');el(-140+(v-1)/9*300,143,12,12,'#fff');c.strokeStyle='#B7C4DE';c.lineWidth=2;c.beginPath();c.arc(-140+(v-1)/9*300,143,12,0,7);c.stroke();tx(Math.round(v)+' Sec.',170,106,18,'#1C2547','right',700)}APP.nxt()},
 setC(t,o){APP.light('Create Random','Finalize Activity',2);APP.pan(-242,222);tx('Duration',-142,-206,21,'#1C2547');el(-164,-206,8,8,'#8a9ab8');const set=t>o.b;tx(set?(o.mn?o.mn+':00 min.':'0:30 min.'):'1:00 min.',170,-206,15,'#24344f','right',500);APP.seg(-180,['Time','Hit count','Time or|Hit count'],t>o.a?0:1);tx('Time',-172,-62,19,'#24344f');const m=set?(o.mn||0):1,s=set&&!o.mn?30:0;[[-40,m,1],[112,s,5]].forEach(([x,v,d])=>{rr(x-48,-76,96,26,13,'#CDD5E6');tx(String(v).padStart(d>1?2:1,'0'),x,-62,18,'#1C2547','center',600);A(.35,()=>{tx(String(v+d).padStart(d>1?2:1,'0'),x,-38,14,'#1C2547','center',500)})});tx(':',36,-64,26,'#1C2547','center');APP.cnt(-4,'Cycles','',1);
  btn(0,150,368,48,'Start Now',{sz:19});btn(0,213,368,48,'Save',{sz:19,bg:'#fff',st:'#E3E8F5',col:'#1C2547'});btn(0,276,368,48,'Start On Hit',{sz:19,bg:'#F1F4FD',st:'#18B0E6',col:'#18B0E6'});tx('Back',0,378,20,'#2F7FE6','center',600)},
 name(t,o){APP.light('Create Random','',9);c.fillStyle='#E3E8F5';c.fillRect(-206,-322,412,226);c.strokeStyle='#24344f';c.lineWidth=4;c.beginPath();c.roundRect(-18,-236,36,28,6);c.stroke();c.beginPath();c.arc(0,-222,8,0,7);c.stroke();tx('Upload Photo / Video',0,-186,15,'#24344f','center',600);tx('Activity Name*',-184,-62,18,'#24344f','left',600);rr(-184,-42,368,48,6,'#E3E8F5',LT,3);const w=o.w||'Első gyakorlat';tx(w.slice(0,Math.floor(clamp((t-o.at)/1.3)*w.length)),-172,-17,21,'#1C2547','left',600);tx('Activity Description',-184,30,18,'#24344f','left',600);rr(-184,50,368,112,6,'#E3E8F5');tx('Activity Tags',-184,200,18,'#24344f','left',600);['Fields','Goals','Accessories'].forEach((s,i)=>{rr(-184,222+i*72,368,56,6,'#E3E8F5');tx(s,-164,250+i*72,19,'#1C2547','left',600);tx('Edit',164,250+i*72,17,'#7a93bd','right',600)})}
});
const PX=560;
const PY=508;
const PS=.975;
function step(S,D,o){S.flat.push(dim(-1,.5));const fl=t=>{let i=0;while(i<o.scr.length-1&&o.scr[i+1][0]<=t)i++;return i};
 S.over.push(t=>{const i=fl(t),q=o.scr[i];phone(PX,PY,PS,Object.assign({name:q[1]},q[2]||{}),t);const k=i?1-fade(t,q[0],.3):0;if(k>0){c.save();c.translate(PX,PY);c.scale(PS,PS);c.beginPath();c.roundRect(-206,-434,412,868,52);c.clip();A(k,()=>{c.fillStyle='#0C1428';c.fillRect(-206,-434,412,868)});c.restore()}});
 const RX=900,RY=o.head?276:210,RH=o.rh||128;
 S.over.push(t=>{if(o.head){el(RX+52,176,52,52,'#FF5A4E');tx(o.no,RX+52,178,60,'#fff','center',800);tx(o.head,RX+128,178,54,'#fff','left',800)}
  if(o.foot){const[fx,fy,fw,fh,ft]=o.foot;A(fade(t,ft-.6),()=>rr(PX+(fx-fw/2)*PS-8,PY+(fy-fh/2)*PS-8,fw*PS+16,fh*PS+16,30,null,'#FFC22E',8));c.save();c.translate(PX,PY);c.scale(PS,PS);tap(fx,fy,(t-ft)/.6);c.restore()}
  o.rows.forEach((r,i)=>{const nx=o.rows[i+1]?o.rows[i+1].at:1e9,k=fade(t,r.at);if(k<=0)return;const act=t<nx,y=RY+i*RH;
   A(k,()=>{rr(RX,y,960,RH-18,24,act?'#fff':'rgba(255,255,255,.78)');if(r.b)rr(RX,y,14,RH-18,7,act?'#FFC22E':'#C9CFE0');tx(r.h,RX+40,y+(r.s?(RH-18)*.34:(RH-18)*.5),r.s?36:38,'#1C2547','left',800);if(r.s)tx(r.s,RX+40,y+(RH-18)*.72,28,'#54607f','left',600)});
   if(r.b){const[bx,by,bw,bh]=r.b,u=Math.min(k,r.show?fade(t,r.show):1,1-fade(t,r.end||(r.tap?r.tap+.45:nx-.1),.25));A(u,()=>{const p=8+4*Math.sin(t*7),x0=PX+(bx-bw/2)*PS-p,y0=PY+(by-bh/2)*PS-p,w=bw*PS+2*p,h=bh*PS+2*p;rr(x0,y0,w,h,Math.min(h/2,24),null,'#FFC22E',8);c.strokeStyle='#FFC22E';c.lineWidth=6;c.lineJoin='round';const yy=y+(RH-18)/2,mx=PX+206*PS+48;c.beginPath();c.moveTo(Math.max(x0+w,bx+bw/2>120?0:PX+222*PS),y0+h/2);c.lineTo(mx,y0+h/2);c.lineTo(mx,yy);c.lineTo(RX,yy);c.stroke()})}
   if(r.tap){c.save();c.translate(PX,PY);c.scale(PS,PS);tap(r.b[0],r.b[1],(t-r.tap)/.6);c.restore()}})});return S}
const HB=[-145,121,78,238];
const mkbg=fn=>{const v=document.createElement('canvas');v.width=W;v.height=H;fn(v.getContext('2d'));return v};
const TS=[COL.y,COL.p,'#FFFFFF'];
const bgU=mkbg(g=>{const k=g.createLinearGradient(0,0,0,306);k.addColorStop(0,'#A9D8F5');k.addColorStop(1,'#E3F3FB');g.fillStyle=k;g.fillRect(0,0,W,306);
 const cl=(x,y,s)=>{g.fillStyle='rgba(255,255,255,.85)';for(const[a,b,r]of[[0,0,34],[38,-14,42],[84,0,32],[42,10,36]]){g.beginPath();g.ellipse(x+a*s,y+b*s,r*s*1.2,r*s*.8,0,0,7);g.fill()}};cl(560,70,1);cl(1240,50,1.2);
 g.fillStyle='#F2E2C0';g.fillRect(660,96,600,210);g.fillStyle='#C9654A';g.beginPath();g.moveTo(630,100);g.lineTo(700,44);g.lineTo(1220,44);g.lineTo(1290,100);g.fill();for(let i=0;i<6;i++){g.fillStyle='#fff';g.fillRect(694+i*92,132,64,72);g.fillStyle='#8FBAD6';g.fillRect(700+i*92,138,52,60)}
 for(const[x,r]of[[90,74],[300,60],[500,66],[1420,68],[1620,60],[1830,76]]){g.fillStyle='#8A6242';g.fillRect(x-9,200,18,100);g.fillStyle='#5FA85A';g.beginPath();g.arc(x,160,r,0,7);g.fill();g.fillStyle='#74BC6C';g.beginPath();g.arc(x-r*.25,160-r*.25,r*.6,0,7);g.fill()}
 g.strokeStyle='#7d8797';g.lineWidth=4;for(let x=0;x<=W;x+=48){g.beginPath();g.moveTo(x,236);g.lineTo(x,306);g.stroke()}g.beginPath();g.moveTo(0,240);g.lineTo(W,240);g.moveTo(0,290);g.lineTo(W,290);g.stroke();
 const f=g.createLinearGradient(0,306,0,H);f.addColorStop(0,'#7A8391');f.addColorStop(1,'#5B6472');g.fillStyle=f;g.fillRect(0,306,W,H-306);g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=5;const L=(a,b,d,e)=>{const p=P(a,b),q=P(d,e);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()};L(2,8,98,8);L(2,8,2,112);L(98,8,98,112)});
const MF={x0:18,x1:82,sz:19};
const bgT=mkbg(g=>{g.fillStyle='#EFE7F3';g.fillRect(0,0,W,306);const a=P(MF.x0,0)[0],b=P(MF.x1,0)[0];g.fillStyle='#C9B79A';g.fillRect(a-8,72,b-a+16,234);g.fillStyle='#E4D3B4';g.fillRect(a,80,b-a,226);g.strokeStyle='rgba(120,95,60,.35)';g.lineWidth=3;for(let i=1;i<5;i++){g.beginPath();g.moveTo(a+(b-a)*i/5,80);g.lineTo(a+(b-a)*i/5,306);g.stroke()}
 const cs=['#E5394A','#2F6BFF','#1DB56A','#FFC22E','#B05CFF','#FF8A2A'];let r=11;const R=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<17;i++)for(let j=0;j<5;j++){g.fillStyle=cs[Math.floor(R()*6)];g.beginPath();g.ellipse(a+24+(b-a-48)*i/16+R()*18-9,104+j*42+R()*16-8,9+R()*4,7+R()*3,R()*3,0,7);g.fill()}
 for(const x of[70,1610]){g.fillStyle='#fff';g.fillRect(x,60,240,140);g.fillStyle='#CFE6F5';g.fillRect(x+10,70,105,120);g.fillRect(x+125,70,105,120)}
 g.fillStyle='#9C8FB0';g.fillRect(0,298,W,10);const f=g.createLinearGradient(0,306,0,H);f.addColorStop(0,'#58A79C');f.addColorStop(1,'#3F8379');g.fillStyle=f;g.fillRect(0,308,W,H-308);
 g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=3;const L=(x,y,d,e)=>{const p=P(x,y),q=P(d,e);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()};for(let i=-2;i<=12;i++)L(i*10,0,i*10,118);for(let j=1;j<10;j++)L(-30,j*12.5,130,j*12.5);
 const q=[P(MF.x0,0),P(MF.x1,0),P(MF.x1,MF.sz),P(MF.x0,MF.sz)];g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle='#2F62C9';g.fill();g.fillStyle='#234B9E';g.fillRect(q[3][0],q[3][1],q[2][0]-q[3][0],16);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=3;for(let i=1;i<3;i++){const x=MF.x0+(MF.x1-MF.x0)*i/3;L(x,0,x,MF.sz)}});
PROP.post=(X,Y,s,o)=>{const d=o.d;el(X,Y+3*s,40*s,12*s,'rgba(15,25,60,.25)');c.lineCap='round';c.strokeStyle='#4B5568';c.lineWidth=15*s;c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y-330*s);c.lineTo(X+d*70*s,Y-372*s);c.stroke();c.fillStyle='#fff';c.strokeStyle='#33405f';c.lineWidth=6*s;c.beginPath();c.moveTo(X+d*64*s,Y-450*s);c.lineTo(X+d*88*s,Y-438*s);c.lineTo(X+d*88*s,Y-316*s);c.lineTo(X+d*64*s,Y-328*s);c.closePath();c.fill();c.stroke();c.strokeStyle='#F0642D';c.lineWidth=8*s;c.beginPath();c.ellipse(X+d*124*s,Y-344*s,34*s,9*s,0,0,7);c.stroke();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=3*s;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(X+d*124*s+i*10*s,Y-340*s);c.lineTo(X+d*124*s+i*6*s,Y-294*s);c.stroke()}};
PROP.fal=(X,Y,s,o)=>{const w=o.w*17.6*s;c.fillStyle='#D9B08A';c.fillRect(X-w/2,Y-150*s,w,150*s);c.strokeStyle='rgba(140,90,50,.45)';c.lineWidth=3;for(let j=0;j<5;j++)for(let i=0;i<=o.w/6;i++)c.strokeRect(X-w/2+i*w/(o.w/6)-(j%2?w/(o.w/3):0)*0,Y-150*s+j*30*s,w/(o.w/6),30*s);c.fillStyle='#B98A60';c.fillRect(X-w/2-8,Y-162*s,w+16,14*s)};
PROP.pad=(X,Y,s,o)=>{const w=o.w*17.6*s;el(X,Y+4*s,w/2,12*s,'rgba(15,25,60,.25)');c.fillStyle='#A87430';for(const k of[-.42,0,.42])c.fillRect(X+k*w-8*s,Y-34*s,16*s,34*s);rr(X-w/2,Y-50*s,w,20*s,6,'#E0AC5A')};
const HY=46;
const kid=(x,y,col,r=17)=>{el(x,y,r+3,r+3,'#1C2547');el(x,y,r,r,col)};
const ppod=(x,y,col,on=1,r=26)=>{el(x,y,r*1.5,r*1.5,col+'44');el(x,y,r,r,'#1C2547');el(x,y,r*.75,r*.75,on?col:'#fff')};
const dimL=(x0,y0,x1,y1,s,tx0,ty0,col='#1C2547')=>{c.strokeStyle=col;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);const v=Math.abs(y1-y0)>Math.abs(x1-x0);for(const[x,y]of[[x0,y0],[x1,y1]]){c.moveTo(x-(v?14:0),y-(v?0:14));c.lineTo(x+(v?14:0),y+(v?0:14))}c.stroke();c.font=F(36,800);const w=c.measureText(s).width;rr(tx0-w/2-10,ty0-24,w+20,48,10,'rgba(234,240,255,.92)');tx(s,tx0,ty0+1,36,col,'center',800)};
const nyil=(S,a,b,pts)=>S.over.push(over(a,t=>{c.strokeStyle='#FFD25E';c.fillStyle='#FFD25E';c.lineWidth=16;c.lineCap='round';const k=.6+.4*Math.sin(t*5);A(k,()=>pts.forEach(([p,q,r])=>{const A0=P(...p),B=P(...q),C=P(...r);c.beginPath();c.moveTo(A0[0],A0[1]);c.quadraticCurveTo(B[0],B[1],C[0],C[1]);c.stroke();const g=Math.atan2(C[1]-B[1],C[0]-B[0]);c.save();c.translate(C[0],C[1]);c.rotate(g);c.beginPath();c.moveTo(34,0);c.lineTo(-14,-28);c.lineTo(-14,28);c.fill();c.restore()}))},b));
const indit=(BGX,r)=>(D,M)=>step(Object.assign(S0(),{bg:BGX}),D,{no:'5',head:'Indítás',scr:[[0,'setC',{a:-1,b:-1,mn:2}]],rows:r(M).map(x=>x.go?Object.assign({b:[0,150,368,48],tap:x.at+2.4,end:x.end||1e9},x):x)});
const fel=(fn,dy=-143)=>(D,M)=>{const S=fn(D,M);S.over=S.over.map(o=>t=>{c.save();c.translate(0,dy);o(t);c.restore()});return S};
const kreta=(S,M,a)=>S.flat.push(t=>A(a?a(t):1,()=>{c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=7;c.lineJoin='round';for(const m of M){c.beginPath();[[m.x0,m.y0],[m.x1,m.y0],[m.x1,m.y1],[m.x0,m.y1]].forEach((p,i)=>{const q=P(...p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();c.stroke()}}));
function vonat(S,m,pp,D,o={}){const N=o.n||5,gap=o.gap||5.2,v=o.v||15,dt=.1,cx=(m.x0+m.x1)/2,cy=(m.y0+m.y1)/2;const pts=[[cx,cy+gap*N*1.35],[cx,cy]];const L=[0,dist(pts[0],pts[1])];
 const add=(p)=>{const l=pts[pts.length-1];pts.push(p);L.push(L[L.length-1]+dist(l,p))};const pos=s=>{s=Math.max(0,s);let i=1;while(i<L.length-1&&L[i]<s)i++;const u=clamp((s-L[i-1])/((L[i]-L[i-1])||1));return[lerp(pts[i-1][0],pts[i][0],u),lerp(pts[i-1][1],pts[i][1],u)]};
 const F=[];for(let i=0;i<N;i++){const f=mk(0,0,{kid:1,n:o.s+i,c:o.c,dx:1,joinT:-9});f.k=[];f.k.lin=1;F.push(f);S.figs.push(f)}const T0=o.t0||.6;let s=L[1],prev=-1,wait=T0,goal=null,cur=null;const heads=[];
 const next=t=>{let k;do{k=Math.floor(rnd()*pp.length)}while(k===prev);prev=k;cur=pp[k];lite(cur,t,1e3,o.col);const e=pos(s),ax=cur.x+(cur.x<cx?2.6:-2.6),ay=cur.y+(cur.y<cy?3:-1.5);
  // az útvonalat a mozdony helyénél vágjuk el
  while(L.length>1&&L[L.length-1]>s){L.pop();pts.pop()}if(dist(pts[pts.length-1],e)>.01)add(e);add([lerp(e[0],cx,.28)*.6+.4*lerp(e[0],ax,.4),lerp(e[1],cy,.28)*.6+.4*lerp(e[1],ay,.4)]);add([ax,ay]);goal=L[L.length-1]};
 heads.push([-1,F[0]]);let st=0;for(let t=0;t<D+1;t+=dt){if(st===0&&t>=T0){next(t);st=1}
  if(st===1&&t>=wait){const left=goal-s;s=Math.min(goal,s+v*dt*(left<5?.6:1));if(s>=goal-.01){const f=F[0];f.hit.push(t+.2);cur.ev[cur.ev.length-1][1]=t+.22;st=2;wait=t+.5}}
  else if(st===2&&t>=wait){const f=F.shift();f.joinT=t;f.from=pos(s);F.push(f);s-=gap;heads.push([t,F[0]]);next(t-.2);st=1;wait=t}
  F.forEach((f,j)=>{let q=pos(s-j*gap);const u=(t-f.joinT)/1.7;if(u<1&&j===N-1){const e=ease(u),b=Math.sin(e*Math.PI)*(f.from[0]<cx?1:-1)*4.5;q=[lerp(f.from[0],q[0],e)+b,lerp(f.from[1],q[1],e)]}f.k.push([t,clamp(q[0],m.x0+1,m.x1-1),q[1]])})}
 if(o.hop)for(const f of F)f.lift=t=>{const q=at(f.k,t);return q[2]>2?Math.abs(Math.sin(t*7+f.n))*30:0};
 const mozd=t=>{let h=heads[0][1];for(const q of heads)if(q[0]<=t)h=q[1];return h};
 if(o.ball)for(const f of F)f.ball=t=>mozd(t)===f?1:0;
 S.over.push(t=>{const f=mozd(t),q=at(f.k,t),[X,Y,sc]=P(q[0],q[1]),y=Y-190*sc*.8-24*sc+Math.sin(t*6)*4;A(o.a?o.a(t):1,()=>{c.fillStyle='#FFC22E';c.strokeStyle='#1C2547';c.lineWidth=3;c.beginPath();c.moveTo(X-15*sc,y-22*sc);c.lineTo(X+15*sc,y-22*sc);c.lineTo(X,y);c.closePath();c.fill();c.stroke()})})}
PROP.bordas=(X,Y,s,o)=>{const w=o.w*17.6*s,h=196*s;el(X,Y+4*s,w/2,9*s,'rgba(15,25,60,.2)');c.fillStyle='#E9BC68';for(let j=0;j<6;j++)c.fillRect(X-w/2,Y-(22+j*32)*s,w,8*s);c.fillStyle='#B57F2C';for(let i=0;i<=5;i++)c.fillRect(X-w/2+i*w/5-6*s,Y-h,12*s,h)};
