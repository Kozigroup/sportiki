// Мини-игра на первом экране: 1 км по набережной Дананга, по дороге собираешь компанию.
// Всё рисуется кодом на canvas. Единица длины везде h, рост бегуна. Свет падает справа, от солнца.
{
const INK='#0d0f12',PINK='#ff9cc2',BLUE='#60a9dc',TAU=Math.PI*2,RAD=Math.PI/180;
const still=matchMedia('(prefers-reduced-motion:reduce)');
const MARK=new Path2D('M307 376.4H296C283 376.4 277 382 277 391.5C277 401 286 405.8 307 406.7V394.2H295.8C293 394.2 293 390.6 295.8 390.6H307ZM276.7 408H295.9L296.6 411.2H307V425.3H297C284 425.3 276.7 419 276.7 408ZM311.9 376.4H328.6V425.3H311.9ZM333.7 376.4H349C363 376.4 369.7 385 369.7 400.8S363 425.3 349 425.3H333.7V409.9H344.5C349.3 409.9 351.8 407 351.8 400.8S349.3 391.5 344.5 391.5H333.7Z');

// ---------- цвет и простые формы
const parse=x=>{if(x.length<5)x='#'+x.slice(1).replace(/./g,'$&$&');const n=parseInt(x.slice(1,7),16);return[n>>16,n>>8&255,n&255]};
const memo=new Map();
const mix=(a,b,t)=>{t=Math.round(t*64)/64;const k=a+b+t;let v=memo.get(k);if(!v){const p=parse(a),q=parse(b);v='#'+p.map((n,i)=>Math.round(n+(q[i]-n)*t).toString(16).padStart(2,'0')).join('');memo.set(k,v)}return v};
const dark=(a,t)=>mix(a,'#1a1038',t),lite=(a,t)=>mix(a,'#fff6e0',t);
const mod=(a,n)=>((a%n)+n)%n,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=n=>{const s=Math.sin(n*127.1)*43758.5;return s-Math.floor(s)};
const disc=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()};
const oval=(c,x,y,a,b,col,rot=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,rot,0,TAU);c.fill()};
const seg=(c,x1,y1,x2,y2,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
const poly=(c,p,col)=>{c.fillStyle=col;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()};
const rr=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const lg=(c,x1,y1,x2,y2,...s)=>{const g=c.createLinearGradient(x1,y1,x2,y2);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const limb=(c,x1,y1,r1,x2,y2,r2,col)=>{const a=Math.atan2(y2-y1,x2-x1),d=Math.hypot(x2-x1,y2-y1)||1,k=Math.acos(clamp((r1-r2)/d,-1,1));c.fillStyle=col;c.beginPath();c.arc(x1,y1,r1,a+k,a-k+TAU);c.arc(x2,y2,r2,a-k,a+k);c.closePath();c.fill()};
const col0=c=>/^#[0-9a-f]{6}$/i.test(c)?c:/^#[0-9a-f]{3}$/i.test(c)?'#'+[...c.slice(1)].map(x=>x+x).join(''):'#808080';
const chain=(c,L,col,t=.17)=>{const d=dark(col,t);L.forEach(q=>limb(c,...q,d));L.forEach(([x1,y1,r1,x2,y2,r2])=>{const o=r1*.2,p=r2*.2;limb(c,x1+o,y1-o*.4,r1-o,x2+p,y2-p*.4,r2-p,col)})};
const lit=(c,x1,y1,r1,x2,y2,r2,col)=>{limb(c,x1,y1,r1,x2,y2,r2,dark(col,.2));const o=r1*.24;limb(c,x1+o,y1-o*.3,r1-o,x2+o*.8,y2-o*.3,r2-o*.7,col)};

// ---------- люди
const KITS=[
 {top:PINK,sh:'#1b1f27',skin:'#edb48f',hair:'#4c2c1d',st:'cap',cap:INK,shoe:'#ffffff',acc:BLUE,mark:INK},
 {top:'#1d2129',sh:'#1d2129',skin:'#f6c8a6',hair:'#e0ab55',st:'tail',shoe:PINK,acc:'#fff',fem:1,crop:1,leg:1,mark:PINK},
 {top:'#ffffff',sh:'#1b5fae',skin:'#c98960',hair:'#231713',st:'short',shoe:'#ffd23f',acc:INK,glass:1,mark:INK},
 {top:PINK,sh:'#262a34',skin:'#f7cbb0',hair:'#b5512e',st:'tail',shoe:'#ffffff',acc:PINK,fem:1,leg:1,mark:INK},
 {top:'#1f7a63',sh:'#1b1f27',skin:'#e7ab84',hair:'#b98546',st:'curly',shoe:'#ffffff',acc:'#1f7a63',beard:1,mark:'#fff'},
 {top:'#ffd23f',sh:'#1b1f27',skin:'#9c6240',hair:'#1b1210',st:'bun',shoe:'#ffffff',acc:PINK,fem:1,crop:1,mark:INK},
 {top:BLUE,sh:'#12315c',skin:'#edb795',hair:'#2f1d16',st:'cap',cap:'#fff',shoe:'#ff6a4d',acc:'#fff',glass:1,mark:INK},
 {top:'#ffffff',sh:'#1d2129',skin:'#efbb98',hair:'#38241b',st:'bob',shoe:PINK,acc:INK,fem:1,leg:1,hb:PINK,mark:BLUE},
 {top:'#ff6a4d',sh:'#1b1f27',skin:'#dc9f78',hair:'#1c1412',st:'short',shoe:BLUE,acc:'#fff',beard:1,hb:'#fff',mark:'#fff'}];
const MAX={top:'#ffffff',sh:'#3b4250',skin:'#ecb592',hair:'#6a4630',st:'cap',cap:'#d8262c',shoe:'#ffffff',acc:'#1c7a3a',apron:'#1c7a3a',beard:1};
const BD={slim:[-.5,-.2,-.2],reg:[0,0,0],ath:[.6,.14,.08],str:[1.35,.3,.17],big:[.45,.5,.32]};
const TEAMK=[['Игорь','Igor',{top:'#22252c',sh:'#1b1f27',skin:'#dfa67f',hair:'#3a2a20',st:'bald',beard:1,bd:'ath'}],['Макс','Max',{...MAX,apron:0,acc:BLUE,bd:'str',back:1}],['Игорь Б.','Igor B.',{top:'#ffffff',sh:'#ffffff',skin:'#f0bf9c',hair:'#c79a5e',st:'short',beard:1}],['Лера','Valeria',{top:'#8d9199',sh:'#1b1f27',skin:'#edb48f',hair:'#e0ab55',st:'bun',fem:1,leg:1}],['Дима','Dmitry',{top:'#1d2129',sh:'#1d2129',skin:'#dc9f78',hair:'#231713',st:'short',beard:1}],['Настя','Anastasia',{top:PINK,sh:'#1b1f27',skin:'#e7ab84',hair:'#b98546',st:'curly',fem:1,leg:1}]];
// ---------- свет: общий для всех игр
let slowG=0,tn=0,ts=0,t30=0;const tick=ms=>{if(slowG>1||ms>200)return;ts+=ms;if(ms>30&&ms<37)t30++;if(++tn===90){const m=ts/tn;if(m>25&&t30<76)slowG=slowG&&m>30?2:1;tn=ts=t30=0}}; // ровные 30 кадров это энергосбережение, а не слабый телефон
const SIL={},sil=(key,h,d,fn)=>{let s=SIL[key];if(slowG&&s&&s.h0===h)return s;const w=h*1.9,q=h*1.55,pw=Math.ceil(w*d),ph=Math.ceil(q*d);if(!s)s=SIL[key]=document.createElement('canvas');if(s.width!==pw||s.height!==ph){s.width=pw;s.height=ph}const k=s.getContext('2d');k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-over';k.clearRect(0,0,pw,ph);k.setTransform(d,0,0,d,w*.5*d,h*1.4*d);fn(k);k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-in';const g=k.createLinearGradient(0,h*1.4*d,0,h*.1*d);g.addColorStop(0,'#1a1c4cff');g.addColorStop(1,'#1a1c4c66');k.fillStyle=g;k.fillRect(0,0,pw,ph);s.sw=w;s.sh=q;s.h0=h;return s};
const lay=(c,s,x,y,h,skew,len,a,mir=1)=>{if(slowG)return;const k=h/s.h0;c.save();c.globalAlpha*=a;c.translate(x,y);c.transform(mir*k,0,-skew*k,-len*k,0,0);c.drawImage(s,-s.sw/2,-s.h0*1.4,s.sw,s.sh);c.restore()};
const RUNS=[],runSil=(p,air)=>{const n=16,i=air?n:((Math.round(mod(p,TAU)/TAU*n))%n);return RUNS[i]||(RUNS[i]=sil('run'+i,90,1,k=>person(k,0,0,90,i/n*TAU,KITS[1],air?{air:1,vy:1,t:0}:{t:0})))};
const glint=(c,x,y,s,a,col='#ffffff')=>{if(a<=.02||slowG)return;c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(x,y-s);c.quadraticCurveTo(x+s*.12,y-s*.12,x+s,y);c.quadraticCurveTo(x+s*.12,y+s*.12,x,y+s);c.quadraticCurveTo(x-s*.12,y+s*.12,x-s,y);c.quadraticCurveTo(x-s*.12,y-s*.12,x,y-s);c.fill();c.globalAlpha=1};
const rays=(c,x,y,r0,r1,t,a,col)=>{if(a<=.01)return;const g=c.createRadialGradient(x,y,r0,x,y,r1),v=k=>`rgba(${col},${k})`;g.addColorStop(0,v(a));g.addColorStop(1,v(0));c.fillStyle=g;c.beginPath();for(let i=0;i<11;i++){const z=i*TAU/11+t*.035,w=.075+.05*Math.sin(i*2.3+t*.4);c.moveTo(x,y);c.lineTo(x+Math.cos(z-w)*r1,y+Math.sin(z-w)*r1);c.lineTo(x+Math.cos(z+w)*r1,y+Math.sin(z+w)*r1);c.closePath()}c.fill()};
// действующие лица отдельным слоем: тонкий светлый контур отрывает их от фона
const cut=(key,c,W,y0,y1,D,fn)=>fn(c);
const SP=window.SPK={legTo:(...a)=>legTo(...a),cut,tick,get lite(){return slowG},sil,lay,glint,rays,glow:(c,x,y,r,col,a,ry)=>{c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.drawImage(glowS(col),x-r,y-(ry||r),r*2,(ry||r)*2);c.restore()},art:()=>({palm,hills,cloud,trawler,basket,umbrella,scooter,nonla,bridge,sprite,crab:THINGS.crab}),MARK,KITS,MAX,TEAMK,maxHead:(...a)=>maxHead(...a),me:KITS[0],name:'',person:(...a)=>person(...a)};// вызов друга: ?vs=игра.очки.имя
try{const v=new URLSearchParams(location.search).get('vs')||'',m=/^(run|hyrox|padel|yoga)\.(\d{1,6})\.(.*)$/.exec(v);if(m&&+m[2]>0)SP.vs={g:m[1],p:+m[2],n:m[3].replace(/[^\p{L}\p{N} .-]/gu,'').trim().slice(0,12)}}catch(e){}
try{const q=JSON.parse(localStorage.getItem('spk-me'));if(q&&q.k&&q.k.skin){SP.me=q.k;SP.name=String(q.n||'').slice(0,12)}}catch(e){}
// ключевые позы бега: касание, амортизация, опора, толчок, захлёст, пронос, вынос, спуск
const HIP=[33,23,2,-25,-22,8,50,52],KNEE=[13,34,32,14,70,114,98,40],FOOT=[12,2,0,-36,-68,-60,-26,6];
const cyc=(a,u)=>{const n=a.length,f=mod(u,1)*n,i=f|0,t=f-i,p0=a[(i+n-1)%n],p1=a[i],p2=a[(i+1)%n],p3=a[(i+2)%n];return p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0)))};

function head(c,h,k,t,sway,cheer){
 const r=.09*h,H=k.hair,Hd=dark(H,.25),Hl=lite(H,.22),S=k.skin,Sd=dark(S,.16);
 const Hs=mix(H,Hd,.55),Hh=mix(H,Hl,.7),strand=(x,y,x2,y2,x3,y3,w)=>{c.fillStyle=Hd;c.beginPath();c.moveTo(x,y-w);c.quadraticCurveTo(x2,y2-w*1.5,x3,y3);c.quadraticCurveTo(x2+w*.2,y2+w*1.3,x,y+w);c.fill();c.strokeStyle=Hl;c.lineWidth=w*.3;c.lineCap='round';c.beginPath();c.moveTo(x-r*.1,y-w*.3);c.quadraticCurveTo(x2,y2-w*.5,x3+r*.15,y3-r*.1);c.stroke()};
 const ln=(pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w*r;c.lineCap='round';c.beginPath();c.moveTo(pts[0]*r,pts[1]*r);for(let i=2;i<pts.length;i+=4)c.quadraticCurveTo(pts[i]*r,pts[i+1]*r,pts[i+2]*r,pts[i+3]*r);c.stroke()};
 if(k.st==='tail'){const w=sway*2.6,lift=Math.abs(sway)*3;c.save();c.translate(-r*.82,-r*.66);c.rotate(.12+sway*1.4+(lift?.12:0));
  // объёмный хвост: тёмный низ, основной цвет, пряди, раздвоенный кончик
  const tail=(o)=>{c.beginPath();c.moveTo(r*.12,-r*.2);c.bezierCurveTo(-r*.7,-r*(.75-o),-r*(1.5-o),-r*(.35-o),-r*(1.5-o),r*(.55+w));c.bezierCurveTo(-r*(1.5-o),r*(1.15+w),-r*(1.25-o*.6),r*(1.45+w),-r*(1.42-o),r*(1.95+w));c.bezierCurveTo(-r*1.1,r*(1.85+w),-r*1.0,r*(1.75+w),-r*(.92+o*.3),r*(1.55+w));c.bezierCurveTo(-r*.86,r*(1.72+w),-r*.8,r*(1.78+w),-r*(.68+o*.3),r*(1.82+w));c.bezierCurveTo(-r*.62,r*(1.2+w),-r*(.45+o*.4),r*(.75+w*.6),-r*(.5+o*.4),r*(.42+w*.4));c.bezierCurveTo(-r*.5,r*.18,-r*.25,r*.1,r*.08,r*.18);c.closePath()};
  c.fillStyle=Hd;tail(0);c.fill();c.save();tail(0);c.clip();c.translate(-r*.1,-r*.1);c.fillStyle=lg(c,-r*1.5,0,-r*.4,0,H,mix(H,Hd,.35));tail(.08);c.fill();
  ln([-.05,-.12,-.95,-.4,-1.12,.5,-1.2,1.1,-1.12,1.6+w],.07,Hd);ln([-.02,.02,-.7,-.1,-.8,.55,-.84,1.0,-.82,1.4+w],.06,Hd);ln([-.25,-.33,-1.15,-.42,-1.3,.35],.12,Hl);ln([-.3,-.12,-.86,-.12,-.98,.45],.07,Hl);c.restore();c.restore();
  oval(c,-r*.86,-r*.62,r*.17,r*.29,dark(PINK,.18),-.5);oval(c,-r*.83,-r*.64,r*.12,r*.25,PINK,-.5)}
 if(k.st==='bun'){const bx=-r*.68,by=-r*1.12;disc(c,bx,by,r*.56,Hd);disc(c,bx+r*.05,by-r*.05,r*.48,H);c.save();c.translate(bx+r*.04,by-r*.04);ln([-.4,.12,-.3,-.42,.16,-.36],.09,Hl);ln([-.2,.34,-.34,-.1,.06,-.14,.3,-.12,.24,.14],.07,Hd);ln([.34,-.22,.46,.1,.16,.36],.07,Hd);c.restore();oval(c,-r*.5,-r*.8,r*.32,r*.13,dark(PINK,.18),-.6);oval(c,-r*.49,-r*.82,r*.29,r*.09,PINK,-.6);}
 if(k.st==='bob'){c.fillStyle=Hd;c.beginPath();c.moveTo(r*.2,-r);c.bezierCurveTo(-r*1.1,-r*1.3,-r*(1.45+sway),-r*.2,-r*(1.34+sway),r*.62);c.quadraticCurveTo(-r*(1.3+sway),r*.95,-r*(1.05+sway),r*1.0);c.quadraticCurveTo(-r*.5,r*1.05,-r*.1,r*.72);c.fill();ln([-1.02,-.3,-1.2-sway,.2,-1.1-sway,.66],.16,H);ln([-.7,.1,-.8-sway,.45,-.68-sway,.78],.14,H)}
 // лицо
 disc(c,0,0,r,Sd);disc(c,r*.09,-r*.02,r*.94,S);
 c.fillStyle=S;c.beginPath();c.moveTo(-r*.35,r*.35);c.quadraticCurveTo(-r*.05,r*1.13,r*.5,r*1.1);c.quadraticCurveTo(r*.92,r*1.02,r*.93,r*.45);c.quadraticCurveTo(r*.93,r*.32,r*1.13,r*.24);c.quadraticCurveTo(r*1.14,r*.1,r*.93,-r*.15);c.lineTo(0,-r*.3);c.fill();
 oval(c,r*.4,r*.42,r*.2,r*.12,'#ff7f8c55');c.save();c.globalAlpha=.5;ln([.84,.37,.92,.41,.98,.34],.07,Sd);if(k.st!=='bald'){c.fillStyle=Sd;c.beginPath();c.moveTo(-r*.3,-r*.16);c.quadraticCurveTo(r*.1,-r*.12,r*.34,-r*.4);c.quadraticCurveTo(r*.6,-r*.34,r*.88,-r*.3);c.lineTo(r*.86,-r*.5);c.lineTo(r*.2,-r*.62);c.lineTo(-r*.4,-r*.4);c.fill()}c.restore();
 if(k.beard){c.fillStyle=mix(H,S,.18);c.beginPath();c.moveTo(-r*.3,r*.2);c.quadraticCurveTo(-r*.08,r*1.2,r*.5,r*1.16);c.quadraticCurveTo(r*.96,r*1.06,r*.9,r*.62);c.quadraticCurveTo(r*.62,r*.46,r*.42,r*.6);c.quadraticCurveTo(r*.06,r*.55,-r*.02,r*.12);c.fill();const bd=mix(H,S,.18),b2=dark(bd,.18);ln([.0,.7,.2,1.02,.56,1.04],.1,b2);ln([.46,.5,.68,.4,.92,.5],.1,bd)}
 // улыбка
 if(cheer){c.fillStyle='#7c2b33';c.beginPath();c.moveTo(r*.42,r*.52);c.quadraticCurveTo(r*.66,r*.6,r*.9,r*.48);c.quadraticCurveTo(r*.78,r*.95,r*.42,r*.52);c.fill();c.fillStyle='#fff';c.fillRect(r*.5,r*.55,r*.32,r*.08)}
 else{c.strokeStyle='#8d3d3f';c.lineWidth=r*.09;c.lineCap='round';c.beginPath();c.moveTo(r*.5,r*.6);c.quadraticCurveTo(r*.7,r*.74,r*.87,r*.56);c.stroke()}
 oval(c,-r*.18,r*.12,r*.18,r*.24,Sd);oval(c,-r*.16,r*.1,r*.17,r*.23,S);ln([-.2,-.02,-.02,.0,-.12,.2],.06,Sd);
 if(!k.glass){const bl=mod(t+H.length*.7+S.charCodeAt(2),3.4)<.12;if(bl)seg(c,r*.48,0,r*.7,0,r*.08,'#2a1a18');else{oval(c,r*.6,-r*.02,r*.16,r*.2,'#fff');oval(c,r*.66,-r*.01,r*.1,r*.15,'#2a1a18');disc(c,r*.7,-r*.07,r*.04,'#fff')}
  ln(k.fem?[.42,-.33,.6,-.46,.82,-.38]:[.4,-.31,.62,-.43,.83,-.33],k.fem?.07:.1,Hd);if(k.fem){ln([.45,-.12,.58,-.27,.76,-.17],.06,'#2a1a18');ln([.47,-.13,.4,-.13,.37,-.18],.05,'#2a1a18')}}
 // волосы
 const scalp=()=>{c.beginPath();c.moveTo(r*.86,-r*.42);c.quadraticCurveTo(r*.8,-r*1.18,-r*.05,-r*1.14);c.quadraticCurveTo(-r*1.2,-r*1.02,-r*1.05,r*.1);c.quadraticCurveTo(-r*.95,r*.5,-r*.5,r*.55);c.quadraticCurveTo(-r*.42,r*.1,-r*.28,-r*.18);c.quadraticCurveTo(r*.1,-r*.3,r*.3,-r*.55);c.quadraticCurveTo(r*.6,-r*.5,r*.86,-r*.42);c.closePath()};
 if(k.st!=='bald'){c.fillStyle=lg(c,-r*.9,r*.4,r*.3,-r*1.1,Hd,H,H);scalp();c.fill();
  if(k.st!=='curly'&&k.st!=='cap'){c.save();scalp();c.clip();
   if(k.st==='tail'||k.st==='bun'){ln([.72,-.62,.1,-.94,-.84,-.66],.045,Hs);ln([.3,-.56,-.2,-.7,-.9,-.44],.045,Hs);ln([.56,-.84,.05,-1.08,-.55,-.86],.12,Hh)}
   else ln([-.66,-.7,-.88,-.42,-.86,-.06],.12,Hh);c.restore()}
  if(k.st==='short'){c.fillStyle=lg(c,0,-r*.5,r*.2,-r*1.3,H,H,Hh);c.beginPath();c.moveTo(-r*.75,-r*.86);c.bezierCurveTo(-r*.2,-r*1.34,r*.66,-r*1.42,r*.94,-r*.96);c.bezierCurveTo(r*1.06,-r*.74,r*.98,-r*.5,r*.8,-r*.47);c.bezierCurveTo(r*.6,-r*.45,r*.5,-r*.62,r*.24,-r*.58);c.bezierCurveTo(-r*.1,-r*.54,-r*.5,-r*.5,-r*.75,-r*.86);c.fill();ln([-.2,-.98,.3,-1.14,.7,-.92],.1,Hh);ln([.0,-.76,.36,-.86,.66,-.68],.045,Hs)}
  if(k.st==='bob'){c.fillStyle=H;c.beginPath();c.moveTo(-r*.2,-r*1.1);c.bezierCurveTo(r*.5,-r*1.3,r*1.05,-r*.85,r*.92,-r*.24);c.quadraticCurveTo(r*.6,-r*.46,r*.3,-r*.42);c.quadraticCurveTo(-r*.1,-r*.4,-r*.24,-r*.1);c.closePath();c.fill();ln([.34,-.92,.56,-.76,.56,-.5],.045,Hs);ln([-.02,-.92,.14,-.74,.1,-.48],.045,Hs);ln([-.45,-.86,.1,-1.08,.6,-.84],.12,Hh)}
 }
 if(k.st==='curly'){const B=[[-1.0,.18,.27],[-1.08,-.2,.3],[-.98,-.58,.32],[-.68,-.92,.33],[-.26,-1.12,.33],[.2,-1.14,.32],[.6,-.95,.3],[.82,-.64,.24]];B.forEach(([X,Y,q])=>disc(c,(X-.03)*r,(Y+.04)*r,q*r,Hd));B.forEach(([X,Y,q])=>disc(c,(X+.05)*r,(Y+.03)*r,q*r*.86,H));for(const[X,Y,q]of[[-.55,-.5,.4],[0,-.72,.36],[.42,-.7,.28],[-.78,-.1,.26]])disc(c,X*r,Y*r,q*r,H);c.save();c.globalAlpha=.75;for(const[X,Y,q]of[[-.86,-.66,.1],[-.56,-.98,.11],[-.12,-1.18,.11],[.32,-1.16,.1],[-.34,-.62,.08],[.12,-.84,.08],[.62,-.96,.08]])oval(c,X*r,Y*r,q*r*1.25,q*r*.75,Hh,-.5);c.restore()}
 if(k.hb){c.strokeStyle=k.hb;c.lineWidth=r*.24;c.lineCap='butt';c.beginPath();c.moveTo(r*.9,-r*.42);c.quadraticCurveTo(0,-r*.62,-r*1.02,-r*.12);c.stroke()}
 if(k.st==='cap'){const C=k.cap;c.fillStyle=dark(C,.18);c.beginPath();c.moveTo(-r*1.1,-r*.1);c.quadraticCurveTo(-r*1.12,-r*1.24,0,-r*1.24);c.quadraticCurveTo(r*.98,-r*1.2,r*.98,-r*.36);c.quadraticCurveTo(0,-r*.5,-r*1.1,-r*.1);c.fill();
  c.fillStyle=lite(C,C===INK?.12:0);c.beginPath();c.moveTo(-r*.3,-r*.4);c.quadraticCurveTo(-r*.2,-r*1.2,r*.12,-r*1.2);c.quadraticCurveTo(r*.96,-r*1.12,r*.96,-r*.4);c.quadraticCurveTo(r*.3,-r*.48,-r*.3,-r*.4);c.fill();
  if(k.back){c.save();c.translate(-r*.15,r*.5);c.scale(-1,1);c.rotate(-.42)}c.fillStyle=dark(C,.3);c.beginPath();c.moveTo(r*.5,-r*.46);c.quadraticCurveTo(r*1.3,-r*.55,r*1.75,-r*.2);c.quadraticCurveTo(r*1.2,-r*.24,r*.62,-r*.22);c.fill();if(k.back)c.restore();ln([.1,-1.2,.42,-.9,.42,-.44],.04,dark(C,.3));ln([-.12,-1.2,-.62,-.9,-.66,-.3],.04,dark(C,.4));disc(c,0,-r*1.24,r*.09,dark(C,.3))}
 if(k.glass){seg(c,-r*.15,-r*.04,r*.45,-r*.08,r*.1,INK);c.fillStyle=lg(c,r*.35,-r*.25,r*.95,r*.2,'#1b5fae','#0d0f12','#ff9cc2');c.beginPath();c.roundRect(r*.36,-r*.24,r*.66,r*.42,[r*.1,r*.1,r*.2,r*.22]);c.fill();seg(c,r*.5,-r*.12,r*.66,-r*.14,r*.06,'#ffffffb0')}
}

// профили: доля пути (0 начало, 1 сустав, 2 конец), толщина спереди, толщина сзади
const LEGP=[[0,.06,.062],[.35,.06,.056],[.75,.046,.043],[1,.039,.036],[1.2,.034,.041],[1.45,.031,.043],[1.75,.025,.029],[2,.021,.023]],ARMP=[[0,.036,.038],[.4,.034,.034],[.8,.028,.028],[1,.026,.027],[1.25,.029,.029],[1.6,.024,.024],[2,.0185,.0185]];
const PN=11,prof=P=>{const o=[];for(let i=0;i<=PN*2;i++){const u=i/PN;let k=0;while(k<P.length-2&&P[k+1][0]<u)k++;const a=P[k],b=P[k+1],t=clamp((u-a[0])/(b[0]-a[0]),0,1),e=t*t*(3-2*t);o.push([a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e])}return o},LEGW=prof(LEGP),ARMW=prof(ARMP);
const tube=(c,x0,y0,x1,y1,x2,y2,h,W,m1,m2,col,mir=1)=>{const F=[],B=[],D=[],q=.3;let px,py;const at=u=>{if(u<1-q){const t=u;return[x0+(x1-x0)*t,y0+(y1-y0)*t]}if(u>1+q){const t=u-1;return[x1+(x2-x1)*t,y1+(y2-y1)*t]}const t=(u-1+q)/(2*q),ax=x1+(x0-x1)*q,ay=y1+(y0-y1)*q,bx=x1+(x2-x1)*q,by=y1+(y2-y1)*q,n=1-t;return[n*n*ax+2*n*t*x1+t*t*bx,n*n*ay+2*n*t*y1+t*t*by]};
 for(let i=0;i<=PN*2;i++){const u=i/PN,[x,y]=at(u),[X,Y]=at(Math.min(2,u+.02)),[a,b]=at(Math.max(0,u-.02)),d=Math.hypot(X-a,Y-b)||1,nx=(Y-b)/d*mir,ny=-(X-a)/d*mir,m=(m1+(m2-m1)*u/2)*h,f=W[i][0]*m,k=W[i][1]*m;F.push(x+nx*f,y+ny*f);B.push(x-nx*k,y-ny*k);D.push(x-nx*k*.42,y-ny*k*.42);px=x;py=y}
 const path=R=>{c.beginPath();const l=F.length,r0=Math.hypot(F[0]-B[0],F[1]-B[1])/2,cx=(F[0]+B[0])/2,cy=(F[1]+B[1])/2,an=Math.atan2(F[1]-cy,F[0]-cx);c.arc(cx,cy,r0,an+Math.PI,an+(mir>0?0:TAU),mir<0);if(R!==B)c.moveTo(R[0],R[1]);else c.lineTo(F[0],F[1]);if(R!==B)c.lineTo(F[0],F[1]);for(let i=2;i<l-2;i+=2)c.quadraticCurveTo(F[i],F[i+1],(F[i]+F[i+2])/2,(F[i+1]+F[i+3])/2);c.lineTo(F[l-2],F[l-1]);c.lineTo(R[l-2],R[l-1]);for(let i=l-4;i>0;i-=2)c.quadraticCurveTo(R[i],R[i+1],(R[i]+R[i-2])/2,(R[i+1]+R[i-1])/2);c.lineTo(R[0],R[1]);c.closePath()};
 c.fillStyle=dark(col,.13);path(B);c.fill();c.fillStyle=col;path(D);c.fill()};
// обратная кинематика ноги: куда поставить щиколотку относительно таза (в долях роста) → [бедро, колено] в градусах
const legTo=(x,y)=>{const d=Math.min(.4635,Math.hypot(x,y)),b=2*Math.acos(d/.464);return[(Math.atan2(x,y)+b/2)/RAD,b/RAD]};
// s: {air,vy,wave,cheer,t}
function person(c,x,y,h,p,k,s={}){
 const T=.232*h,S=.232*h,u=p/TAU,t=s.t||0,P=s.pose,run=!s.air&&!s.wave&&!s.cheer&&!P;
 const leg=(v,near)=>{let a=cyc(HIP,v),b=cyc(KNEE,v),f=cyc(FOOT,v);
  if(s.air){const q=clamp((s.vy||0)/5,-1,1);[a,b,f]=near?[58+q*8,78-q*14,-12]:[-30+q*4,46+q*22,-48]}
  if(s.wave||s.cheer){const q=Math.max(0,Math.sin(t*6));[a,b,f]=near?[5+q*5,3+q*10,0]:[-6+q*5,2+q*10,0]}
  if(P)[a,b,f]=near?P.A:P.B;a*=RAD;b*=RAD;const kx=Math.sin(a)*T,ky=Math.cos(a)*T,fx=kx+Math.sin(a-b)*S,fy=ky+Math.cos(a-b)*S,ro=-f*RAD;return{kx,ky,fx,fy,ro,low:fy+.036*h*Math.cos(ro)+Math.max(0,Math.sin(ro))*.088*h}};
 const A=leg(u,1),B=leg(u+.5,0),v=mod(u,.5),fly=run&&v>.36?.045*h*Math.sin((v-.36)/.14*Math.PI):0,low=Math.max(A.low,B.low);
 c.save();c.translate(x,P&&P.hip?y-P.hip*h:y-low-fly);
 const lean=P?P.lean:run?.15:s.air?.1:0,sl=Math.sin(lean),cl=Math.cos(lean),bob=run?Math.sin(p*2)*.006*h:0;
 const lm=1+((BD[k.bd]||[])[2]||0);
 const drawLeg=(L,far)=>{const f=far?.11:0,sk=dark(k.skin,f),shc=dark(k.sh,f),so=dark(k.shoe,f);
  const kx=L.kx,ky=L.ky,dx=L.fx-kx,dy=L.fy-ky,ux=kx/T,uy=ky/T,sx1=dx/S,sy1=dy/S,at=(q,n)=>[kx+dx*q-sy1*n*h,ky+dy*q+sx1*n*h];
  tube(c,0,0,kx,ky,...at(1,0),h,LEGW,lm,1,k.leg?shc:sk);
  if(!k.leg&&!(P&&P.bare)){const sc=dark('#ffffff',f*.8);chain(c,[[...at(.8,0),.0275*h,...at(1,0),.026*h]],sc,.1);const a=at(.8,.026),b=at(.8,-.026);seg(c,...a,...b,.006*h,dark(sc,.16))}
  if(!k.leg){const e=.7,w=.064*h*lm,wb=.071*h*lm,sway=run?Math.sin(p*2+(far?1:0))*.006*h:0,hx=kx*e,hy=ky*e,A1=[hx-uy*w*1.02-ux*sway,hy+ux*w*1.02-uy*sway],B1=[hx+uy*w+ux*(.01*h+sway),hy-ux*w+uy*(.01*h+sway)];
   const sh=()=>{c.beginPath();c.moveTo(uy*wb*.98,-ux*wb*.98);c.quadraticCurveTo(kx*.36+uy*wb*1.02,ky*.36-ux*wb*1.02,...B1);c.quadraticCurveTo(hx+ux*.02*h,hy+uy*.02*h,...A1);c.quadraticCurveTo(kx*.34-uy*wb*1.04,ky*.34+ux*wb*1.04,-uy*wb,ux*wb);c.arc(0,0,wb,Math.atan2(ux,-uy),Math.atan2(-ux,uy));c.closePath()};
   c.fillStyle=lg(c,-uy*wb,ux*wb,uy*wb,-ux*wb,dark(shc,.24),dark(shc,.06),shc,lite(shc,.07));sh();c.fill();c.save();sh();c.clip();c.strokeStyle=dark(shc,.3);c.lineWidth=.007*h;c.beginPath();c.moveTo(A1[0]-ux*.013*h,A1[1]-uy*.013*h);c.quadraticCurveTo(hx+ux*.006*h,hy+uy*.006*h,B1[0]-ux*.013*h,B1[1]-uy*.013*h);c.stroke();
   if(!far){c.lineCap='round';c.lineWidth=.006*h;c.strokeStyle=dark(shc,.22);c.beginPath();c.moveTo(uy*.05*h+ux*.03*h,-ux*.05*h+uy*.03*h);c.quadraticCurveTo(ux*.05*h+uy*.01*h,uy*.05*h-ux*.01*h,ux*.06*h-uy*.02*h,uy*.06*h+ux*.02*h);c.stroke()}
   c.restore();const n=-.03*h*lm;c.strokeStyle=dark(k.top==='#1d2129'?PINK:k.top===k.sh?k.acc:k.top,f);c.lineWidth=.011*h;c.lineCap='round';c.beginPath();c.moveTo(ux*.05*h-uy*.036*h,uy*.05*h+ux*.036*h);c.quadraticCurveTo(kx*.4-uy*.042*h,ky*.4+ux*.042*h,kx*.6-uy*.036*h,ky*.6+ux*.036*h);c.stroke()}
  else if(!far){c.strokeStyle=dark(shc,.3);c.lineWidth=.005*h;c.lineCap='round';for(const q of[0,.022]){c.beginPath();c.moveTo(kx-ux*(.03-q)*h-uy*.034*h,ky-uy*(.03-q)*h+ux*.034*h);c.quadraticCurveTo(kx-ux*(.012-q)*h-uy*.012*h,ky-uy*(.012-q)*h+ux*.012*h,kx-ux*(.018-q)*h+uy*.01*h,ky-uy*(.018-q)*h-ux*.01*h);c.stroke()}}
  c.save();c.translate(L.fx,L.fy);c.rotate(L.ro);
  if(P&&P.bare){c.fillStyle=sk;c.beginPath();c.moveTo(-.024*h,-.02*h);c.bezierCurveTo(-.03*h,.0*h,-.042*h,.014*h,-.034*h,.03*h);c.quadraticCurveTo(-.028*h,.036*h,-.014*h,.035*h);c.quadraticCurveTo(.02*h,.028*h,.04*h,.036*h);c.lineTo(.078*h,.036*h);c.quadraticCurveTo(.094*h,.034*h,.09*h,.022*h);c.quadraticCurveTo(.084*h,.012*h,.066*h,.01*h);c.quadraticCurveTo(.036*h,.0*h,.024*h,-.022*h);c.closePath();c.fill();c.strokeStyle=dark(sk,.2);c.lineWidth=.004*h;c.lineCap='round';c.beginPath();for(const q of[.066,.075]){c.moveTo(q*h,.018*h);c.lineTo((q+.004)*h,.027*h)}c.stroke();c.restore();return}
  c.fillStyle=dark(k.shoe,f+.12);c.beginPath();c.moveTo(-.043*h,-.03*h);c.quadraticCurveTo(-.056*h*lm,.008*h,-.05*h,.022*h);c.lineTo(.1*h,.022*h);c.quadraticCurveTo(.106*h,.002*h,.072*h,-.008*h);c.quadraticCurveTo(.04*h,-.018*h,.027*h,-.037*h);c.closePath();c.fill();
  c.fillStyle=so;c.beginPath();c.moveTo(-.012*h,-.031*h);c.quadraticCurveTo(0,.004*h,.006*h,.02*h);c.lineTo(.1*h,.02*h);c.quadraticCurveTo(.106*h,.002*h,.072*h,-.008*h);c.quadraticCurveTo(.04*h,-.018*h,.027*h,-.037*h);c.fill();
  poly(c,[[-.05*h,.016*h],[-.047*h,-.014*h],[-.02*h,.004*h],[-.016*h,.018*h]],dark(k.acc,f));
  for(const q of[0,1])seg(c,(.026+q*.018)*h,(-.026+q*.008)*h,(.038+q*.018)*h,(-.012+q*.006)*h,.007*h,dark(k.acc,f));
  c.fillStyle=dark('#ffffff',f);c.beginPath();c.roundRect(-.053*h,.015*h,.16*h,.021*h,[.004*h,.012*h,.01*h,.01*h]);c.fill();c.fillStyle=dark('#c9d3dc',f);c.fillRect(-.05*h,.03*h,.148*h,.005*h);c.restore()};
 const sx=sl*.262*h,sy=-cl*.262*h+bob;
 const drawArm=far=>{const f=far?.11:0,sg=far?-1:1;let a=-.12-.72*sg*Math.cos(TAU*(u-.87)),e=a+1.62+.18*sg*Math.sin(p);
  if(s.air){a=far?1.05:-.95;e=a+(far?1.1:1.35)}
  if(s.wave){a=far?2.65+.1*Math.sin(t*9):-.22;e=far?2.85+.42*Math.sin(t*9):.12}
  if(s.give&&!far){a=1.15;e=1.75}if(P)[a,e]=far?P.far:P.near;
  if(s.cheer){a=(far?2.35:-2.45)+.12*Math.sin(t*8+(far?1:0));e=a+(far?.35:-.3)}
  const ex=sx+Math.sin(a)*.142*h,ey=sy+Math.cos(a)*.142*h,wx=ex+Math.sin(e)*.13*h,wy=ey+Math.cos(e)*.13*h,sk=dark(k.skin,f),tp=dark(k.top,f);
  const bf=(BD[k.bd]||[k.buff||0])[0],am=1+.36*bf;tube(c,sx,sy,ex,ey,wx,wy,h,ARMW,am*(k.fem?.92:1),1+.12*bf,sk);c.save();c.translate(wx,wy);c.rotate(-e);if(P&&P.hold&&!far)P.hold(c,h);const op=P&&P.open&&(far||(!P.hold&&P.open!=='far')),sd=dark(sk,.16);
  if(op){ // раскрытая ладонь: пальцы вместе, большой в сторону
   c.fillStyle=sk;c.beginPath();c.moveTo(-.018*h,-.004*h);c.bezierCurveTo(-.026*h,.012*h,-.024*h,.026*h,-.021*h,.036*h);c.bezierCurveTo(-.02*h,.056*h,-.016*h,.074*h,-.008*h,.076*h);c.bezierCurveTo(-.003*h,.082*h,.005*h,.081*h,.008*h,.074*h);c.bezierCurveTo(.015*h,.07*h,.018*h,.05*h,.018*h,.034*h);c.bezierCurveTo(.026*h,.044*h,.034*h,.05*h,.04*h,.045*h);c.bezierCurveTo(.045*h,.039*h,.034*h,.022*h,.018*h,-.004*h);c.closePath();c.fill();
   c.strokeStyle=sd;c.lineWidth=.0035*h;c.lineCap='round';c.beginPath();c.moveTo(-.01*h,.046*h);c.lineTo(-.007*h,.07*h);c.moveTo(.004*h,.046*h);c.lineTo(.005*h,.07*h);c.stroke()}
  else{ // кулак
   c.fillStyle=sk;c.beginPath();c.moveTo(-.018*h,-.004*h);c.bezierCurveTo(-.03*h,.012*h,-.028*h,.044*h,-.006*h,.046*h);c.bezierCurveTo(.018*h,.048*h,.03*h,.04*h,.028*h,.02*h);c.bezierCurveTo(.027*h,.008*h,.022*h,.0*h,.018*h,-.004*h);c.closePath();c.fill();
   if(!far){c.strokeStyle=sd;c.lineWidth=.004*h;c.lineCap='round';c.beginPath();for(const q of[.02,.03]){c.moveTo(.012*h,q*h);c.quadraticCurveTo(.02*h,(q+.001)*h,.026*h,(q-.002)*h)}c.moveTo(-.004*h,.004*h);c.quadraticCurveTo(.012*h,.008*h,.012*h,.018*h);c.quadraticCurveTo(.01*h,.027*h,-.002*h,.025*h);c.stroke()}}c.restore();
  if(!far)limb(c,ex+(wx-ex)*.82,ey+(wy-ey)*.82,.0225*h,ex+(wx-ex)*.92,ey+(wy-ey)*.92,.022*h,k.acc==='#fff'?INK:k.acc);
  
  if(k.crop){disc(c,sx,sy,.036*h*am,sk);if(!far)seg(c,sx-.022*h,sy-.03*h,sx-.03*h,sy+.02*h,.016*h,tp)}else if(bf>.9||k.tank)disc(c,sx,sy,.04*h*am,sk);else{const mx=sx+(ex-sx)*.52,my=sy+(ey-sy)*.52,dx=(ex-sx)/(.142*h),dy=(ey-sy)/(.142*h),q=.043*h*am;lit(c,sx,sy,.047*h*am,mx,my,.042*h*am,tp);seg(c,mx+dx*q*.45-dy*q*.8,my+dy*q*.45+dx*q*.8,mx+dx*q*.45+dy*q*.8,my+dy*q*.45-dx*q*.8,.007*h,dark(k.top,f+.3));if(!far)seg(c,sx+dx*q*.5-dy*q*.55,sy+dy*q*.5+dx*q*.55,sx+dx*q*1.1-dy*q*.1,sy+dy*q*1.1+dx*q*.1,.005*h,dark(k.top,.24))}};
 drawArm(true);drawLeg(B,true);drawLeg(A,false);
 // шея и корпус
 lit(c,sl*.27*h,-cl*.27*h+bob,.033*h,sl*.33*h+.008*h,-cl*.33*h+bob,.031*h,dark(k.skin,.12));
 c.save();c.rotate(lean);c.scale(h,h);
 const body=()=>{c.beginPath();c.save();c.scale(1+(BD[k.bd]?BD[k.bd][1]:.24*(k.buff||0)),1);if(k.fem){c.moveTo(-.062,.03);c.bezierCurveTo(-.066,-.05,-.042,-.1,-.052,-.17);c.bezierCurveTo(-.066,-.25,-.045,-.292,.004,-.292);c.bezierCurveTo(.042,-.29,.05,-.262,.058,-.225);c.bezierCurveTo(.076,-.185,.052,-.15,.044,-.11);c.bezierCurveTo(.044,-.06,.062,-.03,.06,.03)}
  else{c.moveTo(-.066,.03);c.bezierCurveTo(-.068,-.08,-.084,-.17,-.074,-.25);c.bezierCurveTo(-.066,-.296,-.03,-.302,.012,-.3);c.bezierCurveTo(.056,-.294,.074,-.26,.078,-.215);c.bezierCurveTo(.082,-.13,.062,-.06,.064,.03)}c.restore();c.closePath()};
 const lum=parse(col0(k.top)),dkT=lum[0]*.3+lum[1]*.6+lum[2]*.1<70,tone=col=>lg(c,-.078,0,.08,-.03,dark(col,.2),dark(col,.06),col,lite(col,col===k.top&&dkT?.07:.18));
 const bx=1+(BD[k.bd]?BD[k.bd][1]:.24*(k.buff||0)),hw=run?Math.sin(p*2+.8)*.007:s.air?-.012:Math.sin(t*2)*.002,wv=k.fem?.066:.07;
 const shirt=()=>{c.save();c.scale(bx,1);c.beginPath();if(k.fem){c.moveTo(-(wv+.004)-hw,.022+hw);c.bezierCurveTo(-.062,-.04,-.045,-.1,-.052,-.17);c.bezierCurveTo(-.066,-.25,-.045,-.292,.004,-.292);c.bezierCurveTo(.042,-.29,.05,-.262,.058,-.225);c.bezierCurveTo(.076,-.185,.054,-.15,.048,-.11);c.bezierCurveTo(.05,-.06,wv-.002,-.03,wv+.002-hw,.004-hw)}else{c.moveTo(-(wv+.006)-hw,.022+hw);c.bezierCurveTo(-.074,-.08,-.084,-.17,-.074,-.25);c.bezierCurveTo(-.066,-.296,-.03,-.302,.012,-.3);c.bezierCurveTo(.056,-.294,.074,-.26,.078,-.215);c.bezierCurveTo(.082,-.13,.068,-.06,wv+.002-hw,.004-hw)}c.bezierCurveTo(.03,.024-hw,-.03,.012+hw,-(wv+.005)-hw,.022+hw);c.restore();c.closePath()};
 if(k.crop){c.save();c.beginPath();c.rect(-.2,-.4,.4,.36);c.clip();c.fillStyle=tone(k.skin);body();c.fill();c.restore();c.save();c.beginPath();c.rect(-.2,-.4,.4,.255);c.clip();c.fillStyle=tone(k.top);body();c.fill();c.restore()}else{c.fillStyle=tone(k.top);shirt();c.fill()}
 if(k.crop){c.fillStyle=k.sh;c.beginPath();c.moveTo(-.055*bx,-.062);c.quadraticCurveTo(0,-.038,.054*bx,-.056);c.bezierCurveTo(.068*bx,-.02,.05*bx,.035,0,.045);c.bezierCurveTo(-.05*bx,.045,-.072*bx,.005,-.055*bx,-.062);c.fill();c.strokeStyle=lite(k.sh,.16);c.lineWidth=.012;c.lineCap='round';c.beginPath();c.moveTo(-.053*bx,-.057);c.quadraticCurveTo(0,-.033,.052*bx,-.051);c.stroke()}
 c.save();if(k.crop)body();else shirt();c.clip();
 if(k.apron){c.fillStyle=lg(c,-.05,0,.09,0,dark(k.apron,.15),k.apron);c.fillRect(-.01,-.23,.1,.3);c.fillStyle='#fff';c.fillRect(-.09,-.075,.2,.011)}
 else if(!k.crop){c.lineCap='round';c.strokeStyle=dark(k.top,.16);c.lineWidth=.009;c.beginPath();c.moveTo(-.066,-.035);c.quadraticCurveTo(-.02,-.05+hw,.012,-.085);c.moveTo(.066,-.03);c.quadraticCurveTo(.03,-.035-hw,.004,-.05);c.moveTo(-.07,-.1);c.quadraticCurveTo(-.045,-.112,-.03,-.135);c.stroke();c.strokeStyle=dark(k.top,.22);c.lineWidth=.005;c.beginPath();c.moveTo(-.12,.012+hw);c.bezierCurveTo(-.03,.002+hw,.03,.014-hw,.12,-.008-hw);c.stroke();c.strokeStyle=dark(k.top,.34);c.lineWidth=.007;c.beginPath();c.moveTo(-.034,-.296);c.quadraticCurveTo(.004,-.262,.044,-.288);c.stroke()}
 c.restore();
 if(k.mark){c.save();c.translate(.022,-.205);c.scale(.00078,.00078);c.translate(-323,-401);c.fillStyle=k.mark;c.fill(MARK);c.restore()}
 c.restore();
 if(k.apron)poly(c,[[-.01*h,-.03*h],[.07*h,-.03*h],[.075*h,.13*h],[-.005*h,.14*h]],k.apron);
 c.save();if(P&&P.flip){const q=P.flip,ox=.022*h,oy=-.028*h,hr=lean*(.35+.65*q),cr=Math.cos(lean*q),sr=Math.sin(lean*q);c.translate(sl*.36*h+ox*cr-oy*sr,-cl*.36*h+ox*sr+oy*cr);c.rotate(hr-lean*.35)}else c.translate(sl*.36*h+.022*h,-cl*.36*h-.028*h+bob*1.4);c.rotate(lean*.35+(run?Math.sin(p*2+.6)*.025:0));head(c,h,k,t,run?Math.sin(p*2)*.1:s.air?-.16:Math.sin(t*2)*.03,s.cheer||s.wave);c.restore();
 drawArm(false);c.restore();
}

// ---------- еда и препятствия; w, h нужны для столкновений
function bm(c,x,y,s,rot=-.22){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
 oval(c,0,.03,.52,.2,'#b06f2c');c.fillStyle='#4fae4e';c.beginPath();for(let i=0;i<=10;i++)c.lineTo(-.46+i*.092,.02+(i%2?.085:.02));c.lineTo(.44,-.06);c.lineTo(-.44,-.06);c.fill();
 seg(c,-.36,.0,.36,.0,.09,'#8c3f22');for(let i=0;i<6;i++)disc(c,-.32+i*.13,-.005,.045,i%2?'#a9522c':'#74321a');seg(c,-.28,-.045,-.06,-.04,.028,'#ff86b0');seg(c,.06,-.04,.26,-.05,.028,'#ff86b0');
 c.fillStyle=lg(c,0,-.24,0,-.02,'#f7d08a','#d8963f');c.beginPath();c.moveTo(-.52,-.03);c.bezierCurveTo(-.5,-.28,.5,-.28,.52,-.03);c.quadraticCurveTo(0,-.09,-.52,-.03);c.fill();for(let i=0;i<9;i++)oval(c,-.36+i*.09,-.12-.05*Math.sin(i*.8),.018,.01,'#fff3cf',i);c.restore()}
const THINGS={
 dur:{w:.32,h:.3,d(c,h){ // дуриан
  c.save();c.translate(0,-.145*h);const N=18;for(const[r1,r2,col,dx]of[[.118,.158,'#6f7f22',0],[.1,.134,'#a9b83a',.012]]){c.fillStyle=col;c.beginPath();for(let i=0;i<N*2;i++){const a=i*Math.PI/N,r=(i%2?r1:r2)*h;c.lineTo(dx*h+Math.cos(a)*r*1.04,Math.sin(a)*r*.92)}c.fill()}
  for(const[x,y]of[[-.05,-.04],[.01,-.065],[.065,-.03],[-.07,.02],[-.01,.0],[.05,.035],[-.035,.06],[.02,.075]])poly(c,[[(x-.017)*h,(y+.014)*h],[x*h,(y-.02)*h],[(x+.017)*h,(y+.014)*h]],'#dfe37a');c.restore();seg(c,0,-.28*h,.02*h,-.325*h,.03*h,'#7a5a2c')}},
 box:{w:.36,h:.32,d(c,h){ // сумка-холодильник с бутылками
  for(const[x,col]of[[-.06,'#57b06c'],[.045,'#ffb84d']]){rr(c,(x-.026)*h,-.31*h,.052*h,.12*h,.014*h,col);rr(c,(x-.013)*h,-.355*h,.026*h,.06*h,.006*h,col);rr(c,(x-.016)*h,-.365*h,.032*h,.018*h,.005*h,'#ffffff')}
  rr(c,-.165*h,-.205*h,.33*h,.205*h,.026*h,'#2f86c9');rr(c,-.165*h,-.205*h,.05*h,.205*h,.026*h,'#2470ad');rr(c,-.178*h,-.235*h,.356*h,.052*h,.02*h,'#ffffff');rr(c,-.165*h,-.1*h,.33*h,.03*h,0,'#ffffff');rr(c,-.035*h,-.2*h,.07*h,.04*h,.01*h,'#d7e4ef')}},
 ring:{w:.32,h:.34,d(c,h){ // надувной круг
  const R=.118*h,y=-.17*h;c.lineCap='butt';c.lineWidth=.088*h;c.strokeStyle='#ffffff';c.beginPath();c.arc(0,y,R,0,TAU);c.stroke();c.strokeStyle='#ff6f91';for(let i=0;i<4;i++){c.beginPath();c.arc(0,y,R,i*TAU/4+.25,i*TAU/4+.25+TAU/8);c.stroke()}c.strokeStyle='#ffffff80';c.lineWidth=.014*h;c.lineCap='round';c.beginPath();c.arc(0,y,R+.018*h,-1.5,-.35);c.stroke()}},
 coco:{w:.36,h:.28,d(c,h){const nut=(x,y,r,top)=>{c.fillStyle=(()=>{const g=c.createRadialGradient(x+r*.35,y-r*.4,r*.1,x,y,r*1.05);g.addColorStop(0,'#a6dc6b');g.addColorStop(.55,'#4aa84f');g.addColorStop(1,'#1f6b3c');return g})();c.beginPath();c.ellipse(x,y,r,r*1.04,0,0,TAU);c.fill();if(top){poly(c,[[x-r*.5,y-r*.86],[x+r*.5,y-r*.86],[x+r*.38,y-r*1.12],[x-r*.38,y-r*1.12]],'#f6e3bd');oval(c,x,y-r*1.12,r*.38,r*.12,'#fffaf0');oval(c,x,y-r*1.11,r*.2,r*.06,'#d8c08e');seg(c,x+r*.05,y-r*1.12,x+r*.55,y-r*1.95,r*.14,PINK);seg(c,x+r*.55,y-r*1.95,x+r*.85,y-r*1.85,r*.14,PINK)}else{oval(c,x-r*.1,y-r*.82,r*.26,r*.12,'#7a5a2c')}};nut(-.09*h,-.085*h,.098*h);nut(.1*h,-.085*h,.098*h);nut(.005*h,-.215*h,.098*h,1)}},
 bell:{w:.3,h:.34,d(c,h){c.lineCap='round';c.strokeStyle='#2c2f37';c.lineWidth=.052*h;c.beginPath();c.moveTo(-.075*h,-.17*h);c.bezierCurveTo(-.11*h,-.37*h,.11*h,-.37*h,.075*h,-.17*h);c.stroke();c.strokeStyle='#767d8b';c.lineWidth=.014*h;c.beginPath();c.moveTo(.012*h,-.325*h);c.quadraticCurveTo(.08*h,-.31*h,.083*h,-.2*h);c.stroke();const g=c.createRadialGradient(.05*h,-.18*h,.01*h,0,-.125*h,.15*h);g.addColorStop(0,'#7b8291');g.addColorStop(.45,'#3d424e');g.addColorStop(1,'#17191f');c.fillStyle=g;c.beginPath();c.arc(0,-.125*h,.138*h,0,TAU);c.fill();oval(c,-.005*h,-.125*h,.076*h,.076*h,PINK);c.fillStyle=INK;c.font=`900 italic ${.085*h}px Sofia,Impact,sans-serif`;c.textAlign='center';c.fillText('16',-.008*h,-.096*h)}},
 cone:{w:.26,h:.34,d(c,h){oval(c,0,-.012*h,.165*h,.034*h,'#b83c10');oval(c,0,-.026*h,.155*h,.03*h,'#ff7a33');c.save();c.beginPath();c.moveTo(-.11*h,-.03*h);c.quadraticCurveTo(0,.0,.11*h,-.03*h);c.lineTo(.026*h,-.35*h);c.quadraticCurveTo(0,-.365*h,-.026*h,-.35*h);c.closePath();c.fillStyle=lg(c,-.11*h,0,.11*h,0,'#d94e14','#ff7a33','#ffa866');c.fill();c.clip();c.fillStyle=lg(c,-.1*h,0,.1*h,0,'#d6dce3','#ffffff');c.fillRect(-.2*h,-.24*h,.4*h,.055*h);c.fillRect(-.2*h,-.145*h,.4*h,.045*h);c.restore()}},
 crab:{w:.34,h:.2,d(c,h,t){const w=Math.sin(t*10);for(const s of[-1,1]){for(let i=0;i<3;i++){const l=Math.sin(t*10+i*2+s)*.02*h,x=s*(.07+i*.022)*h;c.strokeStyle='#b52f18';c.lineWidth=.02*h;c.lineCap='round';c.beginPath();c.moveTo(x,-.07*h);c.lineTo(x+s*.055*h,-.075*h-Math.abs(l));c.lineTo(x+s*.075*h,-.004*h);c.stroke()}
   seg(c,s*.1*h,-.1*h,s*.15*h,-.165*h,.032*h,'#d63f22');c.save();c.translate(s*.16*h,-.195*h+w*.008*h);c.scale(s,1);c.rotate(-.3+w*.12);oval(c,0,0,.05*h,.036*h,'#f0593a');poly(c,[[.012*h,-.006*h],[.06*h,-.034*h],[.06*h,.006*h]],'#f7d7bd');c.restore();seg(c,s*.03*h,-.14*h,s*.036*h,-.195*h,.014*h,'#d63f22');disc(c,s*.036*h,-.205*h,.022*h,'#fff');disc(c,s*.04*h,-.205*h,.011*h,INK)}
   oval(c,0,-.09*h,.122*h,.075*h,'#c8391d');oval(c,.012*h,-.1*h,.108*h,.06*h,'#f0593a');for(const x of[-.04,.0,.045])disc(c,x*h,-.125*h,.009*h,'#ffa48c');c.strokeStyle='#8c2410';c.lineWidth=.01*h;c.beginPath();c.arc(0,-.085*h,.03*h,.3,Math.PI-.3);c.stroke()}},
 hen:{w:.36,h:.32,d(c,h,t){const n=Math.sin(t*7)*.018*h,l=Math.sin(t*12)*.03*h; // уличный петух
  for(const s of[-1,1]){seg(c,.0,-.09*h,s*l,-.008*h,.014*h,'#e09a1f');seg(c,s*l-.02*h,-.004*h,s*l+.035*h,-.004*h,.012*h,'#e09a1f')}
  for(const[a,b,col]of[[-.24,-.34,'#12584a'],[-.27,-.27,'#1d7a63'],[-.25,-.2,'#0f3f4f']]){c.strokeStyle=col;c.lineWidth=.036*h;c.lineCap='round';c.beginPath();c.moveTo(-.07*h,-.15*h);c.quadraticCurveTo(-.15*h,b*h-.04*h,a*h*.8,b*h+.04*h);c.stroke()}
  oval(c,0,-.145*h,.115*h,.082*h,'#a84518',-.15);oval(c,.015*h,-.155*h,.095*h,.062*h,'#cf6424',-.15);c.fillStyle='#7f2f12';c.beginPath();c.ellipse(-.02*h,-.145*h,.066*h,.04*h,.25,0,TAU);c.fill();
  limb(c,.07*h,-.17*h,.055*h,.12*h+n,-.27*h,.032*h,'#eda236');disc(c,.125*h+n,-.285*h,.036*h,'#e8932a');for(const q of[-.025,0,.025])disc(c,(.12+q)*h+n,(-.325+Math.abs(q)*.4)*h,.017*h,'#e02b2b');poly(c,[[.155*h+n,-.295*h],[.2*h+n,-.275*h],[.155*h+n,-.265*h]],'#ffc93a');oval(c,.145*h+n,-.245*h,.012*h,.022*h,'#e02b2b');disc(c,.135*h+n,-.292*h,.009*h,INK)}},
 ball:{air:1,d(c,h,t){c.save();c.rotate(t*2.4);const g=c.createRadialGradient(.02*h,-.025*h,.005*h,0,0,.08*h);g.addColorStop(0,'#f7ff9c');g.addColorStop(1,'#b6cf1e');c.fillStyle=g;c.beginPath();c.arc(0,0,.076*h,0,TAU);c.fill();c.strokeStyle='#ffffff';c.lineWidth=.013*h;c.beginPath();c.arc(-.08*h,0,.06*h,-.95,.95);c.stroke();c.beginPath();c.arc(.08*h,0,.06*h,Math.PI-.95,Math.PI+.95);c.stroke();c.restore()}},
 cof:{air:1,d(c,h){seg(c,.012*h,-.1*h,.05*h,-.215*h,.018*h,PINK);c.fillStyle='#ffffff70';c.beginPath();c.moveTo(-.078*h,-.12*h);c.lineTo(.078*h,-.12*h);c.lineTo(.058*h,.115*h);c.lineTo(-.058*h,.115*h);c.fill();c.fillStyle=lg(c,0,-.08*h,0,.11*h,'#3f1d0e','#6d3a1c','#e9c79a','#fff0d8');c.beginPath();c.moveTo(-.07*h,-.075*h);c.lineTo(.07*h,-.075*h);c.lineTo(.054*h,.105*h);c.lineTo(-.054*h,.105*h);c.fill();for(const[x,y,a]of[[-.04,-.07,.2],[.0,-.055,-.3],[.03,-.075,.4]]){c.save();c.translate(x*h+.01*h,y*h);c.rotate(a);rr(c,-.018*h,-.018*h,.036*h,.036*h,.006*h,'#ffffffa8');c.restore()}oval(c,0,-.12*h,.082*h,.016*h,'#ffffffd0');seg(c,.058*h,-.09*h,.045*h,.07*h,.01*h,'#ffffff90')}}};

// ---------- декорации, рисуются один раз
const sprite=(w,h,d,draw,o)=>{const s=document.createElement('canvas');s.width=Math.ceil(w*d);s.height=Math.ceil(h*d);const c=s.getContext('2d');c.scale(d,d);draw(c,w,h,o);s.w=w;s.h=h;if(o!==0){const n=document.createElement('canvas');n.width=s.width;n.height=s.height;const k=n.getContext('2d');k.drawImage(s,0,0);k.globalCompositeOperation='multiply';k.fillStyle='#46529c';k.fillRect(0,0,n.width,n.height);k.globalCompositeOperation='destination-in';k.drawImage(s,0,0);k.globalCompositeOperation='source-over';if(draw.lit){k.scale(d,d);draw.lit(k,w,h,o)}s.n=n}return s};
const glows={};const glowS=col=>glows[col]||(glows[col]=(()=>{const g=document.createElement('canvas');g.width=g.height=128;const c=g.getContext('2d'),q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,col);q.addColorStop(.25,col+'88');q.addColorStop(1,col+'00');c.fillStyle=q;c.fillRect(0,0,128,128);return g})());
// время суток по дистанции: [доля пути, четыре цвета неба, высота солнца, ночь]
const SKY=[[0,'#60a9dc','#8fc0e6','#ffbfd4','#ffe3c2',.45,0],[.2,'#3f9ade','#7cc3ee','#bfe2f6','#f1f8fb',2.3,0],[.3,'#4a94d8','#9cc4e6','#ffd0c0','#ffe6b8',1.2,0],[.37,'#4a69b8','#c98fbf','#ff8f80','#ffc97e',.1,.3],[.45,'#0f1848','#232e6e','#473f88','#8d5c94',-1.6,1],[.67,'#0f1848','#232e6e','#473f88','#8d6c9e',-1.6,1],[.8,'#60a0d8','#93bbe4','#ffb6cd','#ffdcb4',.35,0],[1,'#3f9ade','#7cc3ee','#cfe6f4','#fff4e2',2.1,0]];
function palm(c,w,h,flip){
 if(flip){c.translate(w,0);c.scale(-1,1)}
 const tx=w*.52,ty=h*.3,at=t=>{const u=1-t,x=u*u*w*.36+2*u*t*w*.41+t*t*tx,y=u*u*h+2*u*t*h*.6+t*t*ty;return[x,y]},wd=t=>w*(.036-.016*t+(t<.08?(.08-t)*.22:0));
 for(let i=0;i<46;i++){const t=i/46,[x,y]=at(t),[x2,y2]=at(t+1/40),r=wd(t);poly(c,[[x-r,y],[x+r,y],[x2+r*.97,y2],[x2-r*.97,y2]],flip?'#6b4636':'#6b4636');poly(c,[[x-r*.1,y],[x+r,y],[x2+r*.97,y2],[x2-r*.1,y2]],'#94664a');poly(c,[[x+r*.45,y],[x+r,y],[x2+r*.97,y2],[x2+r*.45,y2]],'#c08c62');if(i%2)seg(c,x-r*.9,y,x+r*.9,y-r*.25,h*.0035,'#4a2e25aa')}
 const frond=(a,L,ds,c1,c2)=>{const ex=tx+Math.cos(a)*L,ey=ty+Math.sin(a)*L*.8+L*ds,mx=tx+Math.cos(a)*L*.52,my=ty+Math.sin(a)*L-L*.16,n=30,P=t=>{const u=1-t;return[u*u*tx+2*u*t*mx+t*t*ex,u*u*ty+2*u*t*my+t*t*ey]};
  for(let i=2;i<=n;i++){const t=i/n,[x,y]=P(t),[x0,y0]=P(t-.02),an=Math.atan2(y-y0,x-x0),l=L*.3*Math.sin(Math.PI*(.1+t*.84));
   for(const s of[-1,1]){const b=an+s*(1.05-.35*t),dx=Math.cos(b)*l,dy=Math.sin(b)*l+l*.45;c.fillStyle=(Math.sin(b)<0)?c2:c1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.5+Math.cos(an)*l*.16,y+dy*.3,x+dx,y+dy);c.quadraticCurveTo(x+dx*.42-Math.cos(an)*l*.05,y+dy*.5,x-(x-x0)*1.6,y-(y-y0)*1.6);c.fill()}}
  c.strokeStyle=c2;c.lineWidth=w*.007;c.lineCap='round';c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(mx,my,ex,ey);c.stroke()};
 for(const[a,l,d]of[[-2.75,.38,.5],[-.4,.38,.5],[-1.95,.34,.3],[-1.1,.34,.3],[2.95,.34,.62],[.2,.34,.62]])frond(a,w*l,d,'#0d4a45','#17635a');
 for(const[x,y]of[[-.028,.012],[.03,.016],[.002,.03]]){disc(c,tx+x*w,ty+y*w,w*.024,'#5a3a20');disc(c,tx+x*w+w*.006,ty+y*w-w*.006,w*.015,'#97663a')}
 for(const[a,l,d]of[[-2.35,.42,.36],[-.75,.42,.36],[-3.1,.4,.46],[-.02,.4,.46],[-1.55,.33,.12]])frond(a,w*l,d,'#1d8064','#4db27a');
}
function bridge(c,w,h){ // мост Дракона
 const dk=h*.74;for(let i=0;i<6;i++){const x=w*(.09+i*.158);c.fillStyle=lg(c,x-9,0,x+9,0,'#7f8fb4','#c4cfe4');c.beginPath();c.moveTo(x-h*.06,dk);c.lineTo(x+h*.06,dk);c.quadraticCurveTo(x+h*.03,dk+h*.12,x+h*.045,h);c.lineTo(x-h*.045,h);c.quadraticCurveTo(x-h*.03,dk+h*.12,x-h*.06,dk);c.fill()}
 const Y=t=>dk-h*.03-Math.pow(Math.abs(Math.sin(t*Math.PI*3)),.85)*h*(.34+.13*Math.sin(t*Math.PI)),X=t=>w*(.045+t*.78),N=150;
 for(let i=3;i<N;i+=3){const t=i/N;seg(c,X(t),Y(t),X(t)+(i%2?3:-3),dk,1,'#ffffffa0')}
 rr(c,0,dk,w,h*.05,3,'#ffffff');c.fillStyle='#aab8d6';c.fillRect(0,dk+h*.045,w,h*.028);for(let x=8;x<w;x+=h*.2){seg(c,x,dk,x,dk-h*.085,1.4,'#f4f6fb');disc(c,x,dk-h*.09,2.2,'#fff3c4')}
 const path=(dy,lw,col,a=0,b=1)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.beginPath();for(let i=0;i<=N;i++){const t=a+(b-a)*i/N;c.lineTo(X(t),Y(t)+dy)}c.stroke()};
 for(let i=5;i<N-4;i+=4){const t=i/N,x=X(t),y=Y(t)-h*.03;poly(c,[[x-h*.026,y],[x+h*.03,y],[x-h*.018,y-h*.075]],i%8===1?'#ef7f1a':'#ff9d2e')}
 path(h*.012,h*.088,'#b96f0a');path(0,h*.076,'#f0a81c');path(-h*.014,h*.045,'#ffcf3a');path(-h*.028,h*.013,'#fff0a6');
 for(let i=2;i<N-2;i+=2){const t=i/N;c.strokeStyle='#c67c0c90';c.lineWidth=1.3;c.beginPath();c.arc(X(t),Y(t)+h*.004,h*.024,-.7,1.9);c.stroke()}
 poly(c,[[X(0)-w*.045,dk-h*.17],[X(0)-w*.015,dk-h*.12],[X(0)-w*.04,dk-h*.06],[X(0)+4,dk-h*.03],[X(0)+h*.05,dk-h*.09]],'#ff9d2e');
 // голова
 const x=X(1),y=Y(1),u=h*.2;c.save();c.translate(x,y);limb(c,0,0,u*.24,u*.22,-u*.85,u*.3,'#d18f12');limb(c,u*.04,-u*.05,u*.18,u*.26,-u*.88,u*.24,'#ffc52e');
 c.fillStyle='#ff9d2e';for(const[a,b,d]of[[-.1,-.6,-.75],[-.2,-.95,-.95],[-.1,-1.25,-.85]]){c.beginPath();c.moveTo(u*.1,u*b);c.quadraticCurveTo(u*(a-.3),u*(b-.18),u*d,u*(b-.12));c.quadraticCurveTo(u*(a-.2),u*(b+.12),u*.15,u*(b+.24));c.fill()}
 c.strokeStyle='#fff3cf';c.lineWidth=u*.1;c.lineCap='round';c.beginPath();c.moveTo(u*.3,-u*1.3);c.quadraticCurveTo(u*.05,-u*1.75,-u*.4,-u*1.82);c.moveTo(u*.46,-u*1.32);c.quadraticCurveTo(u*.35,-u*1.7,0,-u*1.92);c.stroke();
 c.fillStyle='#8c1c2b';c.beginPath();c.moveTo(u*.55,-u*.86);c.lineTo(u*1.38,-u*.9);c.lineTo(u*1.18,-u*.52);c.lineTo(u*.6,-u*.55);c.fill();
 c.fillStyle='#e6a51d';c.beginPath();c.moveTo(u*.1,-u*.5);c.quadraticCurveTo(u*.6,-u*.3,u*1.22,-u*.46);c.quadraticCurveTo(u*1.26,-u*.58,u*1.1,-u*.6);c.quadraticCurveTo(u*.7,-u*.55,u*.5,-u*.72);c.fill();
 c.fillStyle=lg(c,0,-u*1.45,0,-u*.75,'#ffe07a','#ffbf26');c.beginPath();c.moveTo(u*.02,-u*.75);c.quadraticCurveTo(0,-u*1.42,u*.45,-u*1.4);c.quadraticCurveTo(u*.75,-u*1.38,u*.88,-u*1.12);c.quadraticCurveTo(u*1.2,-u*1.2,u*1.46,-u*1.06);c.quadraticCurveTo(u*1.58,-u*.9,u*1.4,-u*.84);c.quadraticCurveTo(u*.9,-u*.82,u*.55,-u*.76);c.fill();
 for(const q of[.72,.9,1.08,1.26])poly(c,[[u*q,-u*.85],[u*(q+.1),-u*.85],[u*(q+.05),-u*.7]],'#fff');disc(c,u*1.36,-u*1.05,u*.05,'#a5640a');
 disc(c,u*.6,-u*1.12,u*.15,'#fff');disc(c,u*.64,-u*1.11,u*.08,INK);seg(c,u*.42,-u*1.32,u*.76,-u*1.24,u*.08,'#c4760c');c.strokeStyle='#ff9d2e';c.lineWidth=u*.05;c.beginPath();c.moveTo(u*1.35,-u*.95);c.quadraticCurveTo(u*1.7,-u*.8,u*1.6,-u*.45);c.stroke();c.restore();
 c.canvas.mx=x+u*1.35;c.canvas.my=y-u*.68;c.canvas.u=u;
}
bridge.lit=(c,w,h)=>{const dk=h*.74,Y=t=>dk-h*.03-Math.pow(Math.abs(Math.sin(t*Math.PI*3)),.85)*h*(.34+.13*Math.sin(t*Math.PI)),X=t=>w*(.045+t*.78),line=(dy,lw,col)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineCap=c.lineJoin='round';c.beginPath();for(let i=0;i<=150;i++)c.lineTo(X(i/150),Y(i/150)+dy);c.stroke()};
 for(let i=3;i<150;i+=3)seg(c,X(i/150),Y(i/150),X(i/150)+(i%2?3:-3),dk,1.3,['#ff9cc2','#ffd23f','#7fd0ff'][(i/50)|0]+'b0');c.shadowColor='#ff8a1e';c.shadowBlur=h*.2;line(0,h*.05,'#ffb52e');line(-h*.014,h*.026,'#ffe27a');line(-h*.026,h*.01,'#fffbe0');c.shadowBlur=h*.1;for(let x=8;x<w;x+=h*.2)disc(c,x,dk-h*.09,2.6,'#fff6cc');c.fillStyle='#ffd98a';c.fillRect(0,dk+h*.05,w,h*.014);c.shadowBlur=0;
 const u=h*.2;c.save();c.translate(X(1),Y(1));c.shadowColor='#ff5a1e';c.shadowBlur=h*.12;disc(c,u*.6,-u*1.12,u*.13,'#fff2a0');disc(c,u*.64,-u*1.11,u*.06,'#ff3a1e');c.restore()};
palm.lit=(c,w,h,f)=>{if(f===1){c.translate(w,0);c.scale(-1,1)}for(let i=0;i<26;i++){const t=.06+i/29,u=1-t,x=u*u*w*.36+2*u*t*w*.41+t*t*w*.52+Math.sin(i*1.5)*w*.016,y=u*u*h+2*u*t*h*.6+t*t*h*.3;disc(c,x,y,w*.012,'#ffb84a55');disc(c,x,y,w*.0055,'#fff0b0')}};
function hills(c,w,h){ // Шонча и Леди Будда
 const line=(pts,a,b)=>{c.fillStyle=lg(c,0,h*.05,0,h,a,b);c.beginPath();c.moveTo(0,h);let px=0,py=pts[0]*h;c.lineTo(0,py);pts.forEach((v,i)=>{if(!i)return;const x=w*i/(pts.length-1),y=v*h;c.bezierCurveTo((px+x)/2,py,(px+x)/2,y,x,y);px=x;py=y});c.lineTo(w,h);c.fill()};
 line([1,.82,.5,.6,.24,.3,.52,.46,.74,.92,1],'#86a3cf','#c9c3e2');line([1,1,.9,.72,.76,.5,.58,.84,.8,1,1],'#5e8fae','#a9bfd6');
 for(let i=0;i<170;i++){const x=w*(.26+rnd(i)*.5),y=h*(.72+rnd(i+300)*.28);disc(c,x,y,h*(.012+rnd(i+90)*.02),i%2?'#5b92a333':'#4c809633')}
 const x=w*.56,y=h*.55,s=h*.3;poly(c,[[x-s*.16,y+s*.1],[x+s*.16,y+s*.1],[x+s*.12,y-s*.02],[x-s*.12,y-s*.02]],'#dfe6f0');c.fillStyle=lg(c,x-s*.12,0,x+s*.12,0,'#c7d2e4','#ffffff');c.beginPath();c.moveTo(x-s*.11,y);c.quadraticCurveTo(x-s*.14,y-s*.45,x-s*.06,y-s*.6);c.quadraticCurveTo(x-s*.07,y-s*.8,x,y-s*.84);c.quadraticCurveTo(x+s*.07,y-s*.8,x+s*.06,y-s*.6);c.quadraticCurveTo(x+s*.14,y-s*.45,x+s*.11,y);c.fill();
}
hills.lit=(c,w,h)=>{const g=c.createRadialGradient(w*.56,h*.42,2,w*.56,h*.42,h*.42);g.addColorStop(0,'#fff6d8b0');g.addColorStop(1,'#fff6d800');c.fillStyle=g;c.fillRect(w*.4,0,w*.32,h)};
city.lit=(c,w,h)=>city(c,w,h,2);
function city(c,w,h,o){const LT=o===2;let x=h*.06,i=0;const pal=[['#c9b9dc','#efd6e2'],['#a9b4da','#d6d2ea'],['#d9bcd2','#f8dfe0'],['#93a9d4','#c6cde8']];
 while(x<w-h*.35){const bw=h*(.16+rnd(++i)*.24),bh=h*(.24+rnd(i+50)*.62),[a,b]=pal[i%4],y=h-bh,k=i%5;if(!LT){c.fillStyle=lg(c,x,0,x+bw,0,a,b);c.beginPath();
  if(k===1){c.moveTo(x,h);c.lineTo(x,y+bw*.4);c.quadraticCurveTo(x+bw*.2,y-bw*.1,x+bw,y);c.lineTo(x+bw,h)}else if(k===3)c.roundRect(x,y,bw,bh,[bw*.5,bw*.5,0,0]);else c.roundRect(x,y,bw,bh,[3,3,0,0]);c.fill();
  if(k===2){c.fillStyle=a;c.fillRect(x+bw*.2,y-h*.04,bw*.6,h*.04);seg(c,x+bw*.5,y-h*.04,x+bw*.5,y-h*.13,1.5,a)}if(k===4){c.fillStyle='#8fd0e8';c.fillRect(x+bw*.1,y-3,bw*.8,3)}}else{const cc=['#ff7fb5','#5fd0ff','#ffd23f','#b98aff'][i%4];c.shadowColor=cc;c.shadowBlur=9;if(k===2||k===4)rr(c,x+bw*.12,y+3,bw*.76,2.4,1,cc);if(k===0)seg(c,x+bw-1,y+4,x+bw-1,h,1.8,cc);c.shadowBlur=0}
  const cols=Math.max(2,Math.round(bw/8)),cw=bw/cols;for(let yy=y+h*.09;yy<h-4;yy+=6.5)for(let q=0;q<cols;q++){const v=rnd(i*31+q*7+yy);if(LT&&v<.42)continue;c.fillStyle=LT?(v>.9?'#ff9cc2':v>.7?'#fff3c4':'#ffcf7a'):v>.86?'#fff0b8':v>.4?'#ffffff66':'#6d7fb84d';c.fillRect(x+q*cw+cw*.2,yy,cw*.6,3.2)}x+=bw+h*rnd(i+20)*.1}}
function cloud(c,w,h,n){c.save();c.beginPath();c.rect(0,0,w,h*.86);c.clip();const g=lg(c,0,0,0,h,'#ffffff','#ffffff','#ffd9e2');for(let i=0;i<9;i++){const t=i/8,r=h*(.16+.3*Math.sin(Math.PI*(.12+t*.76))*(.75+rnd(i+n*9)*.45));c.fillStyle=g;c.beginPath();c.arc(w*(.14+t*.72),h*.86-r*.62,r,0,TAU);c.fill()}c.restore()}
const nonla=(c,x,y,r)=>{poly(c,[[x-r,y],[x,y-r*.72],[x+r,y]],'#d9a94b');poly(c,[[x-r*.1,y],[x,y-r*.72],[x+r,y]],'#f6d98d');oval(c,x,y,r,r*.14,'#c08f35')};
function basket(c,w,h){oval(c,w*.5,h*.9,w*.42,h*.05,'#0d3f7a40');seg(c,w*.72,h*.2,w*.94,h*.94,w*.022,'#7b4a24');oval(c,w*.96,h*.93,w*.035,h*.07,'#9b6232',-.3);limb(c,w*.5,h*.6,w*.1,w*.5,h*.38,w*.085,'#3c6ea8');limb(c,w*.54,h*.42,w*.035,w*.74,h*.4,w*.025,'#3c6ea8');disc(c,w*.745,h*.4,w*.03,'#d79a6d');disc(c,w*.51,h*.28,w*.065,'#d79a6d');nonla(c,w*.5,h*.27,w*.17);
 c.fillStyle=lg(c,w*.1,0,w*.9,0,'#6f3f1c','#a9672f','#d59a57');c.beginPath();c.moveTo(w*.1,h*.58);c.bezierCurveTo(w*.14,h*.96,w*.86,h*.96,w*.9,h*.58);c.quadraticCurveTo(w*.5,h*.72,w*.1,h*.58);c.fill();c.save();c.clip();c.strokeStyle='#5c331640';c.lineWidth=1.4;for(let i=-6;i<16;i++){c.beginPath();c.moveTo(w*i*.1,h*.5);c.lineTo(w*(i*.1+.3),h);c.moveTo(w*(i*.1+.3),h*.5);c.lineTo(w*i*.1,h);c.stroke()}c.restore();c.strokeStyle='#e8bb7a';c.lineWidth=h*.045;c.beginPath();c.moveTo(w*.1,h*.58);c.quadraticCurveTo(w*.5,h*.72,w*.9,h*.58);c.stroke()}
function trawler(c,w,h){seg(c,w*.42,h*.45,w*.42,h*.04,2,'#8a5a36');seg(c,w*.42,h*.08,w*.86,h*.5,1,'#ffffffa0');seg(c,w*.42,h*.08,w*.1,h*.52,1,'#ffffffa0');poly(c,[[w*.42,h*.05],[w*.56,h*.1],[w*.42,h*.16]],'#e02b2b');rr(c,w*.18,h*.34,w*.26,h*.24,3,'#fff4dc');rr(c,w*.15,h*.3,w*.32,h*.06,3,'#e4573b');rr(c,w*.23,h*.4,w*.06,h*.09,1,'#5b93c4');rr(c,w*.33,h*.4,w*.06,h*.09,1,'#5b93c4');
 c.fillStyle=lg(c,0,h*.5,0,h*.95,'#2f7fc9','#17508e');c.beginPath();c.moveTo(w*.03,h*.5);c.quadraticCurveTo(w*.5,h*.68,w*.98,h*.38);c.quadraticCurveTo(w*.9,h*.8,w*.8,h*.92);c.lineTo(w*.14,h*.92);c.quadraticCurveTo(w*.05,h*.8,w*.03,h*.5);c.fill();c.strokeStyle='#ff6a4d';c.lineWidth=h*.05;c.beginPath();c.moveTo(w*.04,h*.54);c.quadraticCurveTo(w*.5,h*.72,w*.96,h*.43);c.stroke();disc(c,w*.83,h*.64,h*.045,'#fff');disc(c,w*.84,h*.64,h*.022,INK)}
umbrella.lit=(c,w,h)=>{for(let i=0;i<=8;i++){disc(c,w*(.24+i*.09),h*(.47+.03*Math.sin(i*1.6)),w*.03,'#ffb84a50');disc(c,w*(.24+i*.09),h*(.47+.03*Math.sin(i*1.6)),w*.012,'#fff0b0')}};
trawler.lit=(c,w,h)=>{for(let i=0;i<7;i++){const t=i/6,x=w*(.42+.44*t),y=h*(.08+.42*t);disc(c,x,y,h*.05,'#8fffc060');disc(c,x,y,h*.02,'#eafff0')}rr(c,w*.23,h*.4,w*.06,h*.09,1,'#ffd98a');rr(c,w*.33,h*.4,w*.06,h*.09,1,'#ffd98a')};
function umbrella(c,w,h){rr(c,w*.02,h*.76,w*.4,h*.05,3,'#fff');poly(c,[[w*.3,h*.78],[w*.46,h*.6],[w*.49,h*.63],[w*.38,h*.81]],'#ffffff');for(const x of[.07,.34])seg(c,w*x,h*.8,w*x,h*.94,3,'#b98a5e');rr(c,w*.05,h*.735,w*.22,h*.035,3,BLUE);seg(c,w*.6,h*.98,w*.6,h*.2,w*.022,'#8a5a36');
 c.fillStyle=lg(c,w*.24,0,w*.98,0,'#9b7038','#cfa05a','#f0cd86');c.beginPath();c.moveTo(w*.22,h*.42);c.quadraticCurveTo(w*.42,h*.12,w*.6,h*.04);c.quadraticCurveTo(w*.78,h*.12,w*.98,h*.42);for(let i=0;i<=16;i++)c.lineTo(w*(.98-i*.0475),h*(i%2?.42:.47));c.fill();c.strokeStyle='#7f582a50';c.lineWidth=1.5;for(let i=0;i<9;i++){c.beginPath();c.moveTo(w*.6,h*.05);c.quadraticCurveTo(w*(.4+i*.05),h*.18,w*(.25+i*.088),h*.43);c.stroke()}
 seg(c,w*.86,h*.96,w*.86,h*.9,2,'#8a5a36');oval(c,w*.86,h*.89,w*.07,h*.02,'#d9a066');seg(c,w*.87,h*.88,w*.89,h*.8,2,PINK);oval(c,w*.86,h*.85,w*.03,h*.04,'#ffb52e')}
function boards(c,w,h){for(const[x,a,m,n]of[[.28,-.1,PINK,'#fff'],[.55,.04,'#ffffff',BLUE],[.8,.14,'#ffd23f',INK]]){c.save();c.translate(w*x,h*.98);c.rotate(a);c.fillStyle=lg(c,-w*.09,0,w*.09,0,dark(m,.15),m);c.beginPath();c.moveTo(0,-h*.92);c.bezierCurveTo(w*.13,-h*.66,w*.12,-h*.2,w*.05,0);c.lineTo(-w*.05,0);c.bezierCurveTo(-w*.12,-h*.2,-w*.13,-h*.66,0,-h*.92);c.fill();seg(c,0,-h*.84,0,-h*.02,2,n);c.restore()}}
function lamp(c,w,h){c.fillStyle=lg(c,w*.44,0,w*.56,0,'#2c3a4c','#6d8198');c.fillRect(w*.47,h*.1,w*.06,h*.9);rr(c,w*.4,h*.94,w*.2,h*.06,3,'#2c3a4c');c.strokeStyle='#44566c';c.lineWidth=w*.05;c.beginPath();c.moveTo(w*.5,h*.14);c.quadraticCurveTo(w*.5,h*.04,w*.8,h*.06);c.stroke();rr(c,w*.68,h*.055,w*.28,h*.022,4,'#2c3a4c');oval(c,w*.82,h*.08,w*.11,h*.012,'#fff3c4');poly(c,[[w*.2,h*.26],[w*.46,h*.26],[w*.46,h*.47],[w*.33,h*.445],[w*.2,h*.47]],BLUE);c.save();c.translate(w*.33,h*.36);c.scale(w*.0022,w*.0022);c.translate(-323,-401);c.fillStyle=INK;c.fill(MARK);c.restore()}
function planter(c,w,h){for(let i=0;i<34;i++){const x=w*(.12+rnd(i)*.76),y=h*(.3+rnd(i+40)*.34),r=h*(.1+rnd(i+80)*.09);oval(c,x,y,r,r*.6,['#1d6f55','#2c8f63','#57b06c'][i%3],rnd(i+7)*3)}for(let i=0;i<11;i++){const x=w*(.14+rnd(i+11)*.72),y=h*(.2+rnd(i+55)*.36),r=h*.055,col=i%3?'#ff5f8f':'#ffd23f';for(let k=0;k<5;k++)disc(c,x+Math.cos(k*1.257)*r*.8,y+Math.sin(k*1.257)*r*.8,r*.62,col);disc(c,x,y,r*.42,'#fff3c4')}c.fillStyle=lg(c,0,h*.6,0,h,'#ffffff','#cfd8e2');c.beginPath();c.roundRect(w*.05,h*.62,w*.9,h*.38,4);c.fill();rr(c,w*.03,h*.6,w*.94,h*.07,3,'#fff');c.fillStyle=BLUE;c.fillRect(w*.05,h*.8,w*.9,h*.05)}
function scooter(c,w,h){const wh=x=>{disc(c,x,h*.82,h*.17,'#1b1f27');disc(c,x,h*.82,h*.1,'#c4ced9');disc(c,x,h*.82,h*.04,'#59636f')};wh(w*.22);wh(w*.8);c.fillStyle=lg(c,0,h*.3,0,h*.85,'#7fc4ee','#2b7fc0');c.beginPath();c.moveTo(w*.06,h*.62);c.quadraticCurveTo(w*.1,h*.42,w*.42,h*.45);c.lineTo(w*.5,h*.72);c.lineTo(w*.6,h*.72);c.lineTo(w*.72,h*.3);c.lineTo(w*.78,h*.3);c.quadraticCurveTo(w*.82,h*.55,w*.92,h*.68);c.lineTo(w*.8,h*.64);c.quadraticCurveTo(w*.68,h*.68,w*.63,h*.84);c.lineTo(w*.36,h*.84);c.quadraticCurveTo(w*.3,h*.6,w*.06,h*.62);c.fill();rr(c,w*.12,h*.36,w*.32,h*.1,h*.05,'#3a2a24');seg(c,w*.74,h*.3,w*.7,h*.16,h*.04,'#3b4654');seg(c,w*.66,h*.16,w*.75,h*.13,h*.045,'#1b1f27');disc(c,w*.8,h*.36,h*.05,'#fff3c4');disc(c,w*.28,h*.27,h*.11,PINK);c.fillStyle='#fff';c.fillRect(w*.18,h*.28,w*.2,h*.025);rr(c,w*.02,h*.6,w*.05,h*.06,2,'#e02b2b')}
function bench(c,w,h){for(const x of[.14,.82]){seg(c,w*x,h*.55,w*x,h*.98,w*.03,'#2c3a4c');seg(c,w*x,h*.55,w*(x-.03),h*.1,w*.025,'#2c3a4c')}for(const y of[.12,.28])rr(c,w*.05,h*y,w*.86,h*.1,3,'#c98d57');rr(c,w*.05,h*.5,w*.9,h*.12,3,'#e0a76d');rr(c,w*.05,h*.6,w*.9,h*.04,2,'#a36c3d')}

function pig(c,x,y,r,flag){ // свинка с афиши: нон ла, китель, бань ми
 c.save();c.translate(x,y);c.scale(r,r);
 seg(c,1.25,1.5,1.7,-1.0,.11,'#7a4b1e');c.save();c.translate(1.7,-1.02);const f=flag||0;[['#17181c',0],['#d8262c',.25],['#ffcc1e',.5]].forEach(([q,d])=>{c.fillStyle=q;c.beginPath();c.moveTo(0,d);c.quadraticCurveTo(.4,d-.12+f,.62,d);c.quadraticCurveTo(.9,d+.1-f,1.2,d);c.lineTo(1.2,d+.26);c.quadraticCurveTo(.9,d+.36-f,.62,d+.26);c.quadraticCurveTo(.4,d+.14+f,0,d+.26);c.fill()});c.restore();
 c.fillStyle=lg(c,-1,0,1.1,0,'#d5dbe4','#ffffff');c.beginPath();c.moveTo(-.95,2.15);c.quadraticCurveTo(-1.1,.8,-.5,.66);c.lineTo(.5,.66);c.quadraticCurveTo(1.1,.8,.95,2.15);c.fill();limb(c,-.8,1.05,.26,-1.12,1.4,.2,'#e6eaf0');limb(c,.8,1.05,.26,1.2,1.35,.2,'#ffffff');for(const q of[-.22,.22])for(const v of[1.12,1.46,1.8])disc(c,q,v,.065,'#17181c');poly(c,[[-.42,.62],[0,1.0],[.42,.62]],'#d8262c');
 for(const q of[-1,1]){poly(c,[[q*.95,-.2],[q*.95,-.98],[q*.3,-.68]],'#e8879d');poly(c,[[q*.84,-.34],[q*.86,-.78],[q*.46,-.6]],'#c9607a')}
 const g=c.createRadialGradient(.3,-.3,.1,0,0,1.1);g.addColorStop(0,'#ffd0d9');g.addColorStop(.7,'#f8a6b6');g.addColorStop(1,'#e58398');c.fillStyle=g;c.beginPath();c.ellipse(0,0,1.02,.94,0,0,TAU);c.fill();
 oval(c,-.62,.3,.2,.13,'#ff6f8c55');oval(c,.62,.3,.2,.13,'#ff6f8c55');oval(c,0,.25,.42,.3,'#ee8ba0');oval(c,.02,.21,.38,.25,'#f9b0be');oval(c,-.15,.25,.075,.11,'#a94a62');oval(c,.17,.25,.075,.11,'#a94a62');
 for(const q of[-.38,.4]){oval(c,q,-.16,.17,.21,'#fff');oval(c,q+.03,-.14,.1,.15,'#241416');disc(c,q+.07,-.2,.04,'#fff')}c.strokeStyle='#9d3f57';c.lineWidth=.08;c.lineCap='round';c.beginPath();c.arc(0,.42,.32,.35,Math.PI-.35);c.stroke();
 poly(c,[[-1.5,-.42],[0,-1.62],[1.5,-.42]],'#d8a63f');poly(c,[[-.2,-.5],[0,-1.62],[1.5,-.42]],'#f8dc92');c.strokeStyle='#b98528';c.lineWidth=.035;for(const q of[.3,.55,.8]){c.beginPath();c.moveTo(-1.5*q,-1.62+1.2*q);c.quadraticCurveTo(0,-1.62+1.42*q,1.5*q,-1.62+1.2*q);c.stroke()}c.strokeStyle='#c08f35';c.lineWidth=.1;c.beginPath();c.moveTo(-1.5,-.42);c.quadraticCurveTo(0,-.16,1.5,-.42);c.stroke();
 disc(c,1.24,1.36,.24,'#f8a6b6');bm(c,-1.3,1.25,1.5);disc(c,-1.05,1.42,.22,'#f8a6b6');c.restore()}
function kiosk(c,w,H){ // будка Bánh Mỳ Max
 const top=H*.36,mid=H*.66,bw=w*.84,bx=w*.03,F=(s,z)=>`italic 800 ${z}px Onest,Arial,sans-serif`;
 // боковая стена и навес
 poly(c,[[bx+bw,top],[w*.955,top+H*.03],[w*.955,H*.975],[bx+bw,H]],'#c97a22');poly(c,[[bx+bw,mid],[w*.955,mid+H*.015],[w*.955,H*.975],[bx+bw,H]],'#e8922f');poly(c,[[bx+bw,top],[w*.955,top+H*.03],[w*.955,top+H*.11],[bx+bw,top+H*.1]],'#d9b254');
 // внутри
 c.fillStyle=lg(c,0,top,0,mid,'#5b4030','#8a6546');c.fillRect(bx,top+H*.09,bw,mid-top-H*.09);const g=c.createRadialGradient(bx+bw*.62,top+H*.12,2,bx+bw*.62,top+H*.2,bw*.34);g.addColorStop(0,'#ffe9a8d0');g.addColorStop(1,'#ffe9a800');c.fillStyle=g;c.fillRect(bx,top+H*.09,bw,mid-top-H*.09);
 rr(c,bx+bw*.47,top+H*.125,bw*.17,H*.09,3,'#26382e');for(let i=0;i<4;i++)seg(c,bx+bw*.49,top+H*(.145+i*.018),bx+bw*(.57+rnd(i)*.05),top+H*(.145+i*.018),1.6,i?'#ffffffb0':PINK);
 rr(c,bx+bw*.67,top+H*.185,bw*.13,H*.1,3,'#c9d2da');rr(c,bx+bw*.685,top+H*.2,bw*.1,H*.04,2,'#ffb347');for(let i=0;i<4;i++)bm(c,bx+bw*(.44+i*.062),mid-H*.022,H*.075,0);
 // ставни
 const shut=(x,ww)=>{rr(c,x,top+H*.115,ww,mid-top-H*.13,4,lg(c,x,0,x+ww,0,'#dfe4ea','#ffffff'));c.strokeStyle='#b9c3ce';c.lineWidth=1.5;c.strokeRect(x+5,top+H*.13,ww-10,mid-top-H*.16);seg(c,x+6,(top+mid)/2+H*.05,x+ww-6,(top+mid)/2+H*.05,1.5,'#c7d0d9')};shut(bx+bw*.045,bw*.25);shut(bx+bw*.355,bw*.065);shut(bx+bw*.895,bw*.06);
 for(const x of[0,.305,.965]){c.fillStyle=lg(c,bx+bw*x,0,bx+bw*(x+.04),0,'#b07a12','#ffe58a','#d29a22');c.fillRect(bx+bw*x,top+H*.09,bw*.035,mid-top-H*.09)}
 // козырёк с вывеской
 c.fillStyle=lg(c,0,top-H*.01,0,top+H*.1,'#fff6d8','#f3c44e');c.beginPath();c.roundRect(bx-w*.012,top-H*.012,bw+w*.024,H*.112,5);c.fill();c.fillStyle='#d8262c';c.fillRect(bx-w*.012,top+H*.012,bw+w*.024,H*.022);c.fillStyle='#fff';c.fillRect(bx-w*.012,top+H*.034,bw+w*.024,H*.014);c.fillStyle='#d8262c';c.fillRect(bx-w*.012,top+H*.048,bw+w*.024,H*.01);
 rr(c,bx+bw*.4,top-H*.03,bw*.5,H*.115,8,'#1c7a3a');rr(c,bx+bw*.406,top-H*.024,bw*.488,H*.103,7,'#fff8e3');c.textAlign='center';c.textBaseline='middle';c.font=F(0,H*.066);c.fillStyle='#1c7a3a';c.fillText('Bánh Mỳ Max',bx+bw*.65,top+H*.03);
 c.save();for(let i=0;i<=24;i++){const x=bx+bw*i/24,y=top+H*.108;disc(c,x,y,H*.017,'#ffd97a55');disc(c,x,y,H*.008,'#fff7d0')}c.restore();
 // прилавок
 c.fillStyle=lg(c,0,mid,0,H,'#ffe6a0','#ffc25c','#f08c33');c.fillRect(bx,mid,bw,H-mid);rr(c,bx-w*.015,mid-H*.012,bw+w*.03,H*.035,4,lg(c,0,mid-H*.012,0,mid+H*.023,'#fffbe0','#e0a826'));
 disc(c,bx+bw*.2,mid+H*.16,H*.085,'#fff7d8');for(let i=0;i<7;i++){const yy=mid+H*(.215+i*.014);c.fillStyle='#e8812a50';c.fillRect(bx+bw*(.02+rnd(i)*.06),yy,bw*(.3+rnd(i+4)*.12),H*.006)}
 const by=mid+H*.215;c.fillStyle='#b5731a';c.fillRect(bx+bw*.02,by,bw*.45,H*.012);c.strokeStyle='#d7930f';c.lineWidth=H*.026;c.lineCap='round';c.beginPath();for(let i=0;i<=60;i++)c.lineTo(bx+bw*(.04+i/60*.34),by-Math.abs(Math.sin(i/60*Math.PI*3))*H*.07);c.stroke();c.strokeStyle='#ffd451';c.lineWidth=H*.011;c.stroke();oval(c,bx+bw*.405,by-H*.05,H*.036,H*.022,'#e8a51c',-.5);poly(c,[[bx+bw*.41,by-H*.07],[bx+bw*.46,by-H*.066],[bx+bw*.42,by-H*.035]],'#e8a51c');disc(c,bx+bw*.412,by-H*.058,H*.005,INK);
 // лента: Германия, Вьетнам
 const L=[['#ffffff','#1c57b5','#d8262c'],['#17181c','#d8262c','#ffcc1e'],['#d8262c','#d8262c','#d8262c']],W3=(x)=>mid+H*.06+Math.sin(x*9)*H*.014;for(let j=0;j<3;j++)for(let i=20;i<60;i++){const a=.17+i*.0066,q=L[i/20|0][j];c.fillStyle=q;const y1=W3(a),y2=W3(a+.0068);c.beginPath();c.moveTo(bx+bw*a,y1+j*H*.018);c.lineTo(bx+bw*(a+.0072),y2+j*H*.018);c.lineTo(bx+bw*(a+.0072),y2+(j+1)*H*.018+.6);c.lineTo(bx+bw*a,y1+(j+1)*H*.018+.6);c.fill()}
 {const sx=bx+bw*.5,sy=W3(.5)+H*.027,r=H*.021;c.fillStyle='#ffdf3a';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;c.lineTo(sx+Math.cos(a)*q,sy+Math.sin(a)*q)}c.fill()}
 pig(c,bx+bw*.72,mid+H*.135,H*.05);c.font=F(0,H*.052);c.lineWidth=H*.012;c.strokeStyle='#fff3cf';c.lineJoin='round';c.strokeText('Bánh Mỳ Max',bx+bw*.72,H*.955);c.fillStyle='#1c7a3a';c.fillText('Bánh Mỳ Max',bx+bw*.72,H*.955);c.textBaseline='alphabetic';
 c.fillStyle='#a45a17';c.fillRect(bx,H*.986,bw,H*.014);pig(c,bx+bw*.19,top-H*.168,H*.083);
}

// Макс-фотограф: голова в кепке козырьком назад, вылезает боком. Радиус 1, лицо анфас.
function maxHead(c,x,y,r,wink){
 c.save();c.translate(x,y);c.rotate(Math.PI/2);c.scale(r,r);const S='#e2a683',SD='#bd7c5c',B='#33241d';
 c.fillStyle=lg(c,-.5,0,.5,0,'#a86a4c','#cf9271');c.beginPath();c.moveTo(-.46,.5);c.lineTo(.46,.5);c.quadraticCurveTo(.44,1.6,.7,3.4);c.lineTo(-.7,3.4);c.quadraticCurveTo(-.44,1.6,-.46,.5);c.fill();
 for(const q of[-1,1]){oval(c,q*.8,.06,.16,.27,SD,q*.15);oval(c,q*.79,.06,.1,.19,S,q*.15);oval(c,q*.78,.09,.045,.1,'#a9694d',q*.15)}
 const face=()=>{c.beginPath();c.moveTo(-.76,-.7);c.bezierCurveTo(-.86,.2,-.72,.72,-.4,1.0);c.quadraticCurveTo(0,1.24,.4,1.0);c.bezierCurveTo(.72,.72,.86,.2,.76,-.7);c.closePath()};
 {const g=c.createRadialGradient(-.15,.05,.1,0,.1,1.15);g.addColorStop(0,'#f6c6a4');g.addColorStop(.6,S);g.addColorStop(1,'#c98a68');c.fillStyle=g;face();c.fill()}
 c.save();face();c.clip(); // щетина и борода
 c.fillStyle=B+'e6';c.beginPath();c.moveTo(-.9,-.12);c.lineTo(-.7,-.1);c.bezierCurveTo(-.7,.3,-.6,.42,-.42,.4);c.bezierCurveTo(-.26,.3,-.14,.3,0,.36);c.bezierCurveTo(.14,.3,.26,.3,.42,.4);c.bezierCurveTo(.6,.42,.7,.3,.7,-.1);c.lineTo(.9,-.12);c.lineTo(.9,1.4);c.lineTo(-.9,1.4);c.fill();
 c.strokeStyle='#5a4032';c.lineWidth=.014;for(let i=0;i<90;i++){const a=rnd(i)*1.5-.75,b=.42+rnd(i+200)*.72;c.beginPath();c.moveTo(a,b);c.lineTo(a+a*.06,b+.06);c.stroke()}c.restore();
 // улыбка
 c.fillStyle='#5b1820';c.beginPath();c.moveTo(-.43,.47);c.quadraticCurveTo(0,.6,.43,.47);c.quadraticCurveTo(.33,.9,0,.92);c.quadraticCurveTo(-.33,.9,-.43,.47);c.fill();c.save();c.clip();c.fillStyle='#fffdf6';c.beginPath();c.moveTo(-.44,.45);c.quadraticCurveTo(0,.6,.44,.45);c.lineTo(.36,.64);c.quadraticCurveTo(0,.78,-.36,.64);c.fill();c.strokeStyle='#d9d2c4';c.lineWidth=.012;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(i*.1,.5);c.lineTo(i*.095,.74);c.stroke()}oval(c,0,.9,.2,.1,'#d9606e');c.restore();c.strokeStyle='#b5605a';c.lineWidth=.045;c.lineCap='round';c.beginPath();c.moveTo(-.45,.46);c.quadraticCurveTo(0,.6,.45,.46);c.stroke();
 c.strokeStyle=SD;c.lineWidth=.03;for(const q of[-1,1]){c.beginPath();c.moveTo(q*.27,.18);c.quadraticCurveTo(q*.5,.25,q*.54,.44);c.stroke()}
 // нос, глаза, брови
 c.fillStyle='#d3916f';c.beginPath();c.moveTo(-.05,-.22);c.quadraticCurveTo(-.06,.08,-.17,.18);c.quadraticCurveTo(-.15,.29,0,.29);c.quadraticCurveTo(.15,.29,.17,.18);c.quadraticCurveTo(.06,.08,.05,-.22);c.fill();oval(c,.01,.14,.09,.09,'#f3bf9d');oval(c,-.08,.235,.035,.02,'#7c4632');oval(c,.08,.235,.035,.02,'#7c4632');oval(c,-.5,.18,.15,.09,'#ff7f6e40');oval(c,.5,.18,.15,.09,'#ff7f6e40');
 for(const q of[-1,1]){if(q>0&&wink){c.strokeStyle=B;c.lineWidth=.045;c.beginPath();c.moveTo(.2,-.1);c.quadraticCurveTo(.34,-.2,.48,-.09);c.stroke()}else{oval(c,q*.34,-.12,.155,.105,'#fff');disc(c,q*.34+.02,-.12,.085,'#5a3420');disc(c,q*.34+.02,-.12,.045,'#140c0a');disc(c,q*.34+.055,-.155,.022,'#fff');c.strokeStyle=B;c.lineWidth=.035;c.beginPath();c.moveTo(q*.34-.17,-.1);c.quadraticCurveTo(q*.34,-.27,q*.34+.17,-.1);c.stroke()}
  c.fillStyle=B;c.beginPath();c.moveTo(q*.12,-.29);c.quadraticCurveTo(q*.36,-.46,q*.6,-.27);c.quadraticCurveTo(q*.36,-.35,q*.13,-.21);c.fill();c.strokeStyle=SD;c.lineWidth=.018;for(const v of[-.03,.03]){c.beginPath();c.moveTo(q*.56,-.1+v);c.lineTo(q*.65,-.12+v*2.4);c.stroke()}}
 // кепка задом наперёд
 c.translate(0,-.2);
 c.fillStyle='#2c1d17';c.beginPath();c.ellipse(0,-.62,.74,.28,0,0,TAU);c.fill();for(const q of[-1,1])poly(c,[[q*.8,-.4],[q*.66,-.4],[q*.7,.12],[q*.79,.16]],'#2c1d17');
 c.fillStyle=lg(c,-.8,-1,.8,-.4,'#ffffff','#f1f3f7','#c6ccda');c.beginPath();c.moveTo(-.84,-.34);c.bezierCurveTo(-.92,-1.5,.92,-1.5,.84,-.34);c.quadraticCurveTo(.6,-.5,.36,-.53);c.bezierCurveTo(.32,-.95,-.32,-.95,-.36,-.53);c.quadraticCurveTo(-.6,-.5,-.84,-.34);c.fill();
 c.strokeStyle='#b8bfcd';c.lineWidth=.02;c.beginPath();c.moveTo(0,-1.21);c.lineTo(0,-.85);c.moveTo(-.42,-1.05);c.quadraticCurveTo(-.52,-.8,-.5,-.52);c.moveTo(.42,-1.05);c.quadraticCurveTo(.52,-.8,.5,-.52);c.stroke();
 c.strokeStyle='#dfe3ea';c.lineWidth=.13;c.lineCap='butt';c.beginPath();c.moveTo(-.82,-.36);c.quadraticCurveTo(0,-.66,.82,-.36);c.stroke();c.strokeStyle='#aab2c2';c.lineWidth=.012;for(const v of[-.045,.045]){c.beginPath();c.moveTo(-.82,-.36+v);c.quadraticCurveTo(0,-.66+v,.82,-.36+v);c.stroke()}rr(c,-.1,-.585,.2,.15,.03,'#8f98aa');rr(c,-.065,-.555,.13,.09,.02,'#e9ecf2');
 c.restore();
}

// препятствия тянем из перемешанной колоды: пока не вышли все, ни одно не повторяется
const deck=()=>{let d=[],last='';return()=>{if(!d.length){d=['coco','hen','bell','cone','crab','dur','box','ring'];for(let i=d.length-1;i;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}if(d[d.length-1]===last)d.reverse()}return last=d.pop()}};
// ---------- игра
function init(root){
 const cv=root.querySelector('canvas'),c0=cv.getContext('2d'),T=JSON.parse(root.dataset.t),q=s=>root.querySelector(s);
 const pz=q('.pz'),elD=q('.m-d'),elL=q('.m-l'),bar=q('.hud b'),done=q('.done');
 let c=c0,W=0,H=0,D=1,h,gy,hor,bot,road=false,sp={},mode='demo',run=null,raf=0,last=0,vis=true,paused=false,held=false,FX=[],shake=0,nt=0,flash=0,dark0=false,cap=2,slow=0,seen=0;const snap=q('.real canvas'),HTML=document.documentElement,keep=(k,v)=>{try{if(v!=null)localStorage.setItem('sportiki-'+k,v);return +localStorage.getItem('sportiki-'+k)||0}catch{return 0}};
 elL.innerHTML='<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15.5 1 11.7 1 7.2 1 3.8 3.6 1.3 6.8 1.3c2 0 4 1.100 5.200 2.900 1.200-1.800 3.200-2.900 5.200-2.900C20.400 1.300 23 3.800 23 7.200c0 4.500-4 8.300-11 13.800z"/></svg>'.repeat(3);
 const lives=()=>{elL.setAttribute('aria-label',run.lives+'/3');[...elL.children].forEach((e,i)=>e.classList.toggle('no',i>=run.lives))};
 const next=deck(),plan=()=>{const o=[];let n=0;
  for(let m=50;m<960;m+=38){if(m>190&&m<330)continue;const j=Math.random()*8-4;
   if(n%2)o.push({k:'pal',m:m+j,kit:KITS[(n>>1)%(KITS.length-1)+1]});
   else{o.push({k:next(),m:m+j});if(Math.random()<.65)o.push({k:Math.random()<.5?'ball':'cof',m:m+j,y:1.5})}n++}
  o.push({k:'kiosk',m:250});return o};
 // второй тур: бесконечный, интервалы держим такими, чтобы прыжок всегда успевал
 const more=r=>{while(r.gen<r.x+260){const v=speed(r.gen),km=r.gen%1000;if(km>190&&km<330){if(!r.ks[r.gen/1000|0]){r.ks[r.gen/1000|0]=1;r.obj.push({k:'kiosk',m:(r.gen/1000|0)*1000+250})}r.gen=(r.gen/1000|0)*1000+332;continue}
   const z=Math.random();if(z<.2)r.obj.push({k:'pal',m:r.gen,kit:KITS[1+(Math.random()*(KITS.length-1)|0)]});else{r.obj.push({k:next(),m:r.gen});if(z>.55)r.obj.push({k:z>.78?'ball':'cof',m:r.gen,y:1.5})}
   r.gen+=v*(1.08+Math.random()*Math.max(.25,.95-r.gen/5000))}r.obj=r.obj.filter(o=>o.m>r.x-90)};
 const fresh=(demo,lvl=1)=>({demo,lvl,lives:3,gen:55,ks:{},best:lvl===2?keep('rec'):0,x:0,y:0,vy:0,air:false,t:0,ph:0,pack:demo?KITS.slice(1,6).map(kit=>({kit,in:1})):[],obj:lvl===2?[]:plan(),hist:[],bon:0,pts:0,hurt:0,lost:[],pop:[],end:0,buf:0,sq:0,et:0,next:880});
 function size(){const r=root.getBoundingClientRect();if(!r.width)return;const nd=Math.min(devicePixelRatio||1,cap);if(r.width===W&&r.height===H&&nd===D&&sp.f===document.fonts?.check('italic 800 20px Onest','ỳ'))return;W=r.width;H=r.height;D=nd;cv.width=W*D;cv.height=H*D;
  const full=mode==='play'||mode==='done',bh=full?(H>W?H*.27:H>560?H*.27:14):104;road=full&&bh>60;h=Math.max(88,Math.min(178,H*.185,W*(full?.27:.4)));bot=H-bh;gy=bot-h*.17;hor=gy-h*1.3;
  sp={f:document.fonts?.check('italic 800 20px Onest','ỳ'),p1:sprite(h*2.3,h*2.35,D,palm),p2:sprite(h*2,h*2.05,D,palm,1),br:sprite(h*7,h*1.75,D,bridge),hill:sprite(h*10,h*1.5,D,hills),city:sprite(h*8,h*.95,D,city),c1:sprite(h*1.9,h*.7,D,cloud,1),c2:sprite(h*1.3,h*.5,D,cloud,2),c3:sprite(h*2.4,h*.78,D,cloud,3),
   bas:sprite(h*.72,h*.62,D,basket),tr:sprite(h*1.15,h*.68,D,trawler),um:sprite(h*1.25,h*1.02,D,umbrella),bo:sprite(h*.55,h*.7,D,boards),la:sprite(h*.62,h*1.75,D,lamp),pl:sprite(h*.72,h*.4,D,planter),sc:sprite(h*.78,h*.52,D,scooter),be:sprite(h*.7,h*.36,D,bench),ki:sprite(h*3.3,h*2.7,D,kiosk,0)};draw()}
 const ppm=()=>h*.14,speed=(x=run.x)=>run.demo?17:run.lvl===2?Math.min(35,22+x/1000*4.5):19+x/1000*5; // м/с
 const lx=()=>Math.min(W*.3,h*1.15+W*.1); // бегущие слева, впереди видно дорогу
 // места в кучке: [назад, в глубину, рост]
 const CREW=[[.3,-.075,.95],[.34,.07,1.0],[.58,-.01,.97],[.74,-.085,.93],[.8,.075,.99],[1.02,-.01,.96],[.13,-.11,.92],[1.16,.07,.98],[1.2,-.09,.93]],TEAM=[[-.36,.05],[.36,.05],[-.72,.03],[.72,.03],[-.17,-.13],[.2,-.13],[-.54,-.13],[.56,-.13],[.9,-.12]];
 const puff=(x,y,n,col='#ffffff')=>{for(let i=0;i<n;i++)FX.push({k:'d',x:x+(Math.random()-.5)*h*.12,y,vx:-h*(.3+Math.random()*.9),vy:-h*Math.random()*.5,r:h*(.018+Math.random()*.03),t:0,l:.35+Math.random()*.25,col})};
 const spark=(x,y,n,cols)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=h*(.6+Math.random()*1.6);FX.push({k:'s',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-h*.6,r:h*(.016+Math.random()*.022),t:0,l:.5+Math.random()*.3,col:cols[i%cols.length],a})}};
 const party=()=>{const cols=[PINK,BLUE,'#ffd23f','#ffffff','#ff6a4d'];for(let i=0;i<150;i++)FX.push({k:'c',x:Math.random()*W,y:-Math.random()*H*.5,vx:(Math.random()-.5)*h*.5,vy:h*(.7+Math.random()*.9),r:h*(.02+Math.random()*.03),t:0,l:7,col:cols[i%5],a:Math.random()*TAU})};
 const lift=()=>{if(!run.demo)hop();run.air=true;run.vy=5.05;run.buf=0;puff(lx(),gy,run.demo?3:7)};
 const hint=q('.rn-hint');let knows=false;const tipOff=()=>{if(hint)hint.hidden=true};
 function jump(){if(mode!=='play'||paused||run.end||run.dead)return;if(run.t>.4&&!run.demo){knows=true;tipOff()}held=true;if(run.air)run.buf=.13;else lift()}
 const drop=()=>{held=false;if(mode==='play'&&run.air&&run.vy>3.7)run.vy=3.7}; // короткий тап: прыжок ниже
 const say=(s,o={})=>run.pop.push({s,t:0,...o});
 // очки и звук
 const AC=window.AudioContext||window.webkitAudioContext;let ac=null,mute=keep('mute')===1;const elS=q('.m-s'),snd=q('.snd');
 const tone=(f,at,d,type='square',v=.05,f2)=>{if(!ac||mute)return;try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}};
 const ding=()=>{tone(988,0,.08);tone(1319,.08,.28)},hop=()=>tone(330,0,.13,'square',.035,660),ouch=()=>tone(180,0,.22,'sawtooth',.06,70),fanfare=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.2,'square',.05));
 const sndUp=()=>{if(snd){snd.setAttribute('aria-pressed',mute?'false':'true');snd.classList.toggle('off',mute)}};snd&&snd.addEventListener('click',e=>{e.stopPropagation();mute=!mute;keep('mute',mute?1:0);sndUp();if(!mute)ding()});sndUp();
 const add=(n,quiet)=>{run.pts+=n;const lp=run.pop[run.pop.length-1];if(lp&&lp.n&&lp.t<.6){lp.n+=n;lp.s='+'+lp.n;lp.t=Math.min(lp.t,.15)}else say('+'+n,{n});if(!quiet)ding();if(elS){elS.classList.remove('bump');void elS.offsetWidth;elS.classList.add('bump')}};
 function step(dt){
  const r=run;r.t+=dt;if(r.dead){r.et+=dt;r.x+=speed()*dt*Math.max(0,.5-r.et)}else if(!r.end)r.x+=speed()*dt;if(r.lvl===2&&!r.demo)more(r);const op=r.ph;r.ph+=dt*(r.end||r.dead?0:12);r.buf=Math.max(0,r.buf-dt);r.sq=Math.max(0,r.sq-dt*5);shake=Math.max(0,shake-dt*3.2);
  if(!r.air&&!r.end&&!r.dead&&(op/Math.PI|0)!==(r.ph/Math.PI|0))puff(lx(),gy,1);
  if(r.demo&&r.x>r.next){r.obj=r.obj.filter(o=>o.m>r.x-60);for(const o of plan())if(o.k!=='pal')r.obj.push({...o,m:o.m+r.next+80});r.next+=960}
  if(r.air){r.y+=r.vy*dt;r.vy-=13.2*dt;if(r.y<=0){r.y=0;r.vy=0;r.air=false;r.sq=1;puff(lx(),gy,r.demo?3:8);if(r.buf>0)lift()}}
  r.hist.push([r.x,r.y,r.vy]);if(r.hist.length>400)r.hist.shift();r.hurt=Math.max(0,r.hurt-dt);
  const u=ppm()/h,L=lx();
  for(const o of r.obj){if(o.hit||r.dead)continue;const d=(o.m-r.x)*u,th=THINGS[o.k];
   if(o.k==='kiosk'){if(d<-1.75){o.hit=1;if(!r.demo){r.fed=1;r.ate=1;const up=r.lives<3;if(up){r.lives++;lives()}say(up?T.life:T.eat,{big:1});add(500);spark(L,gy-h*1.2,14,['#ffd23f','#ffffff','#57b06c'])}}continue}
   if(r.demo){if(th&&!th.air&&!r.air&&d>0&&d<.95)lift();if(th?.air&&Math.abs(d)<.2)o.hit=1;continue}
   if(o.k==='pal'){if(d<.1){o.hit=1;if(r.pack.length<9)r.pack.push({kit:o.kit,in:0});add(200);spark(L+h*.1,gy-h*.8,9,[PINK,'#ffffff',BLUE])}}
   else if(th.air){if(Math.abs(d)<.26&&r.y>.4){o.hit=1;r.bon++;add(100);spark(L+h*.1,gy-o.y*h,12,o.k==='ball'?['#e8f56a','#ffffff']:['#e9c79a','#ffffff',PINK])}}
   else if(!o.ok&&d<-th.w*.5-.1){o.ok=1;add(50,1)}
  else if(!o.ok&&Math.abs(d)<th.w*.5+.02&&r.y<th.h*.76){o.hit=1;ouch();o.kick=r.t;r.hurt=.7;shake=1;puff(L+h*.1,gy-h*.1,10);if(r.fed){r.fed=0;say(T.save,{say:1});continue}r.lives--;lives();{const cut=Math.min(100,r.pts);r.pts-=cut;say(cut?'−'+cut:'−1',{});if(elS){elS.classList.remove('bump','hit');void elS.offsetWidth;elS.classList.add('hit')}}if(r.lives<=0){r.dead=1;r.et=0;r.y=0;r.air=false;continue}const p=r.pack.pop();if(p)r.lost.push({kit:p.kit,m:r.x-(r.pack.length+1)*.42/u,t:0})}}
  for(const p of r.pack)p.in=Math.min(1,p.in+dt*1.6);for(const p of r.pop)p.t+=dt;r.pop=r.pop.filter(p=>p.t<(p.big?1.9:p.max?1.15:p.say?1.3:.9));r.lost=r.lost.filter(p=>(p.t+=dt)<4);
  for(const p of FX){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='s')p.vy+=h*4*dt;if(p.k==='c'){p.vx+=Math.sin(p.t*4+p.a)*h*dt;p.a+=dt*4}if(p.k==='d')p.vx*=.94}FX=FX.filter(p=>p.t<p.l&&p.y<H+20);
  if(!r.demo){if(elS)elS.textContent=r.pts;elD.textContent=(r.lvl===2?r.x|0:Math.min(1000,r.x|0))+' '+T.m;bar.style.width=Math.min(100,r.x/(r.lvl===2?Math.max(1000,r.best):1000)*100)+'%';
   if(r.lvl===2&&r.best>0&&r.x>r.best&&!r.nr){r.nr=1;say(T.newrec,{big:1});party()}
   if(r.lvl===1&&r.x>=1000&&!r.end){r.end=1;r.y=0;r.air=false;party()}
   if(r.lvl===1&&r.x>600&&!r.pre){r.pre=1;rv.decode?.().catch(()=>{})}
   if(r.dead&&r.et>1.1&&mode==='play')finish();
   if(r.end&&mode==='play'){r.et+=dt;if(r.et>.75&&!r.ch){r.ch=1;say(T.cheese,{max:1})}if(r.et>2&&!r.shot){r.shot=1;flash=1;photo()}if(r.et>3.1)finish()}}
  flash=Math.max(0,flash-dt*1.6);
 }
 // кадр для карточки финиша
 function photo(){const cw=Math.min(W,lx()+h*1.55),b=gy+h*.16,ch=Math.min(b,Math.max(cw/1.5,h*3.25)),f=flash;flash=0;run.clean=1;draw();run.clean=0;flash=f;snap.width=Math.min(1200,cw*D);snap.height=snap.width*ch/cw;snap.getContext('2d').drawImage(cv,0,(b-ch)*D,cw*D,ch*D,0,0,snap.width,snap.height)}
 // финиш: рисованный снимок в рамке превращается в настоящее общее фото и раскрывается на весь экран
 const real=q('.real'),rv=q('.real img');let tm=[];
 function reveal(n){q('.d-n').textContent=n>1?T.won.replace('{n}',n):T.solo;real.className='real';real.hidden=false;const at=(ms,f)=>tm.push(setTimeout(f,ms));
  if(still.matches){real.classList.add('flat','live','full');q('.rt').focus({preventScroll:true});return}
  at(1500,()=>real.classList.add('flat'));at(1850,()=>real.classList.add('live'));at(2700,()=>real.classList.add('full'));at(3500,()=>q('.rt').focus({preventScroll:true}))}
 function clear(){tm.forEach(clearTimeout);tm=[];real.hidden=true;done.hidden=true}
 function finish(){tipOff();mode='done';const n=run.pack.length+1,x=run.x|0,L2=run.lvl===2;root.classList.remove('play');root.classList.add('over');
  const bonus=run.end?run.lives*300+run.pack.length*100:0,pts=run.pts+bonus,bp=keep('pts')||0,nb=pts>bp;if(nb)keep('pts',pts);SP.board&&SP.board.add('run',pts);const ptx=T.pts.replace('{p}',pts)+(nb?' '+T.ptsnew:' '+T.ptsbest.replace('{b}',bp));root.querySelectorAll('.d-s').forEach(e=>{if(e.classList.contains('sc')){e.textContent='';const b=document.createElement('b'),s=document.createElement('span');b.textContent=pts;s.textContent=T.ptsw+(nb?' · '+T.ptsnew.replace('.',''):'');e.append(b,s)}else e.textContent=ptx});root.querySelectorAll('.shr').forEach(e=>e.dataset.x=T.share.replace('{p}',pts));if(run.end)fanfare();
  if(run.end){reveal(n);return}
  let t=T.out,p=T.outp.replace('{x}',x);if(L2){const rec=x>run.best;if(rec)keep('rec',x);t=x+' '+T.m;p=rec?T.rec:T.recp.replace('{r}',run.best)}
  q('.d-t').textContent=t;q('.d-p').textContent=p;const ag=q('.again');ag.dataset.l=L2?2:1;done.hidden=false;ag.focus({preventScroll:true})}
 const put=(s,x,y)=>{if(nt<1||!s.n)c.drawImage(s,x,y,s.w,s.h);if(nt>0&&s.n){const g=c.globalAlpha;c.globalAlpha=g*nt;c.drawImage(s.n,x,y,s.w,s.h);c.globalAlpha=g}};
 const N=col=>{if(!nt)return col;const p=parse(col);return mix(col,'#'+[p[0]*.27,p[1]*.32,p[2]*.6].map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),nt)};
 const glow=(x,y,r,col,a=1,ry=r)=>{c.globalAlpha=a;c.drawImage(glowS(col),x-r,y-ry,r*2,ry*2);c.globalAlpha=1};
 // слой декораций: [спрайт, место, низ], повтор каждые P
 const strip=(list,par,P,off)=>{P*=h;const o=off*par;for(const[s,x,y,f]of list)for(let a=mod(x*h-o,P)-P;a<W;a+=P)if(a+s.w>0){put(s,a,y-s.h);f&&f(a,y-s.h,s)}};
 const ah=(a,b)=>Math.round(a+(b-a)*nt).toString(16).padStart(2,'0'); // прозрачность день → ночь
 const shadow=(x,w,k=1)=>oval(c0,x,gy+h*.018,w*k,h*.028*k,'#3b1d4a40');
 function wheel(x,y,r){c.strokeStyle='#ffffffb0';c.lineWidth=Math.max(1,r*.05);c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.lineWidth=1;const cols=[PINK,'#ffd23f',BLUE,'#ffffff'];for(let i=0;i<12;i++){const a=run.t*.18+i*TAU/12,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();disc(c,X,Y+r*.05,r*.075,cols[i%4])}seg(c,x,y,x-r*.5,y+r*1.25,r*.07,'#dfe3f2');seg(c,x,y,x+r*.5,y+r*1.25,r*.07,'#ffffff');disc(c,x,y,r*.12,'#fff')}
 // тихая дорога под набережной: место для пальцев, взгляд остаётся на бегунах
 function street(off){const a0=bot+h*.13;c.fillStyle=N('#c9d3e2');c.fillRect(-20,bot,W+40,h*.13);for(let a=-mod(off,h*.9);a<W;a+=h*.9){c.fillStyle=N('#ff9ac1');c.fillRect(a,bot,h*.45,h*.1)}c.fillStyle=N('#8b98b4');c.fillRect(-20,bot+h*.1,W+40,h*.035);
  c.fillStyle=lg(c,0,a0,0,H,N('#93a0c4'),N('#6f7da8'));c.fillRect(-20,a0,W+40,H-a0+20);
  c.fillStyle='#ffffff'+ah(80,48);for(let a=-mod(off*1.12,h*1.5)-h;a<W+h;a+=h*1.5){const y=a0+(H-a0)*.45;c.beginPath();c.moveTo(a+h*.05,y);c.lineTo(a+h*.75,y);c.lineTo(a+h*.7,y+h*.04);c.lineTo(a,y+h*.04);c.fill()}}
 function draw(){c=c0;
  if(!W)return;const r=run,off=r.x*ppm(),tm=r.demo?.045+.045*Math.sin(r.t*.1):r.lvl===2?(z=>z<1?z:2-z)((r.x/1300+.28)%2):clamp(r.x/1000,0,1),L=lx(),X=m=>L+(m-r.x)*ppm();
  let si=0;while(si<SKY.length-2&&SKY[si+1][0]<=tm)si++;const S0=SKY[si],S1=SKY[si+1],sk=(tm-S0[0])/(S1[0]-S0[0]),se=sk*sk*(3-2*sk),sunh=S0[5]+(S1[5]-S0[5])*se,day=clamp((sunh-.45)/1.75,0,1),sc=i=>mix(S0[i],S1[i],se);nt=clamp(S0[6]+(S1[6]-S0[6])*se,0,1);
  if((nt>.45)!==dark0){dark0=nt>.45;root.classList.toggle('night',dark0)}
  c.setTransform(D,0,0,D,0,0);if(shake>0&&!still.matches)c.translate(Math.sin(r.t*70)*shake*h*.012,Math.cos(r.t*58)*shake*h*.009);
  // небо и солнце: рассвет переходит в утро
  c.fillStyle=(()=>{const g=c.createLinearGradient(0,0,0,hor);g.addColorStop(0,sc(1));g.addColorStop(.48,sc(2));g.addColorStop(.78,sc(3));g.addColorStop(1,sc(4));return g})();c.fillRect(-20,-20,W+40,hor+24);
  const sx=W*.8,sr=Math.min(W*.13,H*.13,h*.75),sy=hor-sr*sunh;if(nt<1){const g=c.createRadialGradient(sx,sy,sr*.6,sx,sy,sr*3.2);g.addColorStop(0,mix('#fff0cc','#fffbe0',day)+'cc');g.addColorStop(.35,'#fff2e044');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(-20,-20,W+40,hor+24)}
  c.fillStyle=lg(c,0,sy-sr,0,sy+sr,mix('#fff6d8','#fffef4',day),mix('#ffd9a0','#fff0b8',day));c.beginPath();c.arc(sx,sy,sr,0,TAU);c.fill();
  if(nt<.6){c.save();c.beginPath();c.rect(-20,-20,W+40,hor+20);c.clip();rays(c,sx,sy,sr,h*3.6,r.t,.34*(1-nt/.6),'255,246,214');c.restore()}
  if(nt>0){ // звёзды, луна, фейерверк, небесные фонарики
   for(let i=0;i<90;i++){c.globalAlpha=nt*(.35+.6*Math.abs(Math.sin(r.t*(.6+rnd(i))+i)));disc(c,rnd(i)*W,rnd(i+100)*(hor-h*.9),.7+rnd(i+30)*1.3,'#ffffff')}c.globalAlpha=1;
   const mx=W*.8,my=hor-h*2.35,mr=h*.24;c.globalCompositeOperation='lighter';glow(mx,my,mr*4,'#aebcff',nt*.55);c.globalCompositeOperation='source-over';c.globalAlpha=nt;disc(c,mx,my,mr,'#fff8df');disc(c,mx-mr*.3,my-mr*.2,mr*.2,'#ead9b4');disc(c,mx+mr*.25,my+mr*.3,mr*.15,'#ead9b4');disc(c,mx+mr*.3,my-mr*.35,mr*.1,'#ead9b4');c.globalAlpha=1;
   c.globalCompositeOperation='lighter';
   if(r.end)for(let k=0;k<4;k++){const P=2.7,z=r.t/P+k*.27,id=(z|0)*4+k,f=z%1,fx=W*(.12+rnd(id)*.8),fy=hor-h*(1.55+rnd(id+9)*.95),col=['#ff7fb5','#ffd23f','#6fd4ff','#b6ff9c'][id%4];if(f<.22){const e=f/.22;seg(c,fx,hor-(hor-fy)*e,fx,hor-(hor-fy)*Math.max(0,e-.12),2,'#ffe9b0'+(nt>.6?'cc':'33'));continue}const e=(f-.22)/.78,R=h*.62*(1-Math.pow(1-e,3)),al=nt*Math.min(1,r.et*2)*Math.pow(1-e,1.3);glow(fx,fy,h*.7,col,al*.55);for(let i=0;i<34;i++){const a=i*TAU/17+(i>16?.18:0),q=i>16?.55:1,X=fx+Math.cos(a)*R*q,Y=fy+Math.sin(a)*R*q+e*e*h*.22;c.globalAlpha=al;seg(c,X,Y,X-Math.cos(a)*R*.14*q,Y-Math.sin(a)*R*.14*q-e*h*.02,1.9,i>16?'#ffffff':col)}c.globalAlpha=1}
   c.globalCompositeOperation='source-over';
   for(let i=0;i<11;i++){const z=mod(r.t*.035+rnd(i+3),1),X=mod(rnd(i)*W*1.2-off*.03+Math.sin(r.t*.5+i)*h*.1,W+h)-h*.5,Y=hor-h*.35-z*h*2.3,q=h*(.035+rnd(i+5)*.03);c.globalAlpha=nt*Math.min(1,(1-z)*4,z*8);c.fillStyle='#ffb347';c.beginPath();c.roundRect(X-q,Y-q*1.3,q*2,q*2.5,q*.7);c.fill();oval(c,X,Y+q*.6,q*.6,q*.7,'#fff0b0');c.globalCompositeOperation='lighter';glow(X,Y,q*4.5,'#ff8a2e',c.globalAlpha*.6);c.globalCompositeOperation='source-over'}c.globalAlpha=1}
  const cy=hor-h*2.1;c.globalAlpha=.9;for(const[s,x,y,v]of[[sp.c1,1.2,.1,5],[sp.c3,5.6,.42,7],[sp.c2,9.4,-.12,4],[sp.c2,12.5,.6,6]]){const P=W+h*7,a=mod(x*h-off*.015-r.t*v,P)-h*3;const q=.9-nt*.45,Y=Math.max(H*.1,cy+y*h);if(nt<1){c.globalAlpha=q*(1-nt);c.drawImage(s,a,Y,s.w,s.h)}if(nt>0&&s.n){c.globalAlpha=q*nt;c.drawImage(s.n,a,Y,s.w,s.h)}}c.globalAlpha=1;
  if(nt<.5){c.globalAlpha=1-nt*2;for(let i=0;i<5;i++){const a=mod(i*h*.42+W*.5-off*.03+r.t*9,W+h*4)-h*2,y=hor-h*(1.25+.12*Math.sin(i*2.4))+Math.sin(r.t+i)*4,f=Math.sin(r.t*7+i*1.7)*h*.035;c.strokeStyle='#ffffff';c.lineWidth=h*.014;c.lineCap='round';c.beginPath();c.moveTo(a-h*.07,y-f);c.quadraticCurveTo(a-h*.025,y-h*.03,a,y);c.quadraticCurveTo(a+h*.025,y-h*.03,a+h*.07,y-f);c.stroke()}c.globalAlpha=1}
  strip([[sp.hill,3,hor+1]],.04,13,off);
  {const P=h*15,a=mod(h*9.4-off*.075,P)-h;if(a<W+h){wheel(a,hor-h*.5,h*.4);if(nt>0){c.globalCompositeOperation='lighter';glow(a,hor-h*.5,h*.62,'#ff7fd0',nt*.5);for(let i=0;i<12;i++){const z=r.t*.18+i*TAU/12;glow(a+Math.cos(z)*h*.4,hor-h*.5+Math.sin(z)*h*.4,h*.1,['#ff7fb5','#ffd23f','#6fd4ff'][i%3],nt)}c.globalCompositeOperation='source-over'}}}
  strip([[sp.city,0,hor+1]],.08,11,off);
  c.fillStyle=lg(c,0,hor-h*.9,0,hor,'#ffffff00',mix(mix('#ffe0d2','#eaf6fc',day),'#7a5a9e',nt)+ah(168,96));c.fillRect(-20,hor-h*.9,W+40,h*.9+1);
  // море
  const sea=gy-h*.6;c.fillStyle=lg(c,0,hor,0,sea+h*.2,N(mix('#7fb6dc','#6ccbe6',day)),N(mix('#3f8ac8','#2f9fd0',day)),N(mix('#1f66b0','#1c7fbd',day)));c.fillRect(-20,hor,W+40,sea-hor+h*.25);
  if(nt>0){c.globalCompositeOperation='lighter';for(let i=0;i<30;i++){const a=mod(i*h*.47-off*.08,W+h)-h*.5,l=h*(.12+rnd(i)*.34)*(.8+.2*Math.sin(r.t*3+i)),col=['#ffcf7a','#ff7fb5','#6fd4ff','#ffe9b0'][i%4];c.fillStyle=lg(c,0,hor,0,hor+l,col+'aa',col+'00');c.globalAlpha=nt;c.fillRect(a+Math.sin(r.t*2+i)*2,hor,h*(.02+rnd(i+4)*.03),l)}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  for(let k=0;k<11;k++){const p=k/11,rw=sr*(1.7-p*.7)*(.7+.3*Math.sin(r.t*2.4+k*1.9)),y=hor+3+p*p*(sea-hor);oval(c,sx+Math.sin(r.t*1.5+k)*sr*.12,y,rw*.62,1.2+p*2.4,mix('#fff0c4','#ffffff',day)+(k%2?'b0':'80'))}
  strip([[sp.br,mod((W*.6-sp.br.mx)/h+560*.155*.15,13),hor+h*.36]],.15,13,off);
  for(let i=0;i<34;i++){const d=(i%6+1)/6,y=hor+h*.05+d*d*(sea-hor)*.95,w=h*(.1+d*.34),a=mod(i*173.7-off*(.12+d*.3)+Math.sin(r.t*1.3+i)*7,W+h*2)-h;c.strokeStyle='#ffffff'+(d>.6?'70':'48');c.lineWidth=1+d*1.8;c.lineCap='round';c.beginPath();c.moveTo(a,y);c.quadraticCurveTo(a+w*.25,y-h*.016*d,a+w*.5,y);c.quadraticCurveTo(a+w*.75,y+h*.012*d,a+w,y);c.stroke()}
  const bobY=k=>Math.sin(r.t*1.5+k)*h*.014;strip([[sp.tr,2.2,hor+h*.34+bobY(0)],[sp.bas,6.4,hor+h*.52+bobY(1)],[sp.bas,10.7,hor+h*.44+bobY(2)]],.26,14,off);
  // прибой и песок
  const wave=(dy,a,f,v)=>{c.beginPath();c.moveTo(-20,gy);for(let x=-20;x<=W+30;x+=14)c.lineTo(x,sea+dy+Math.sin((x+off*.62)*f/h+Math.sin(r.t*v)*.9)*a+Math.sin((x+off*.62)*f*2.3/h)*a*.4);c.lineTo(W+20,gy);c.closePath()};
  const tide=Math.sin(r.t*.9)*h*.022;c.fillStyle=mix('#8fe0ea','#4a78b8',nt)+'80';wave(-h*.03+tide,h*.02,2.1,.8);c.fill();c.fillStyle=N('#ffffff');wave(h*.02+tide,h*.02,2.1,.8);c.fill();c.fillStyle=N('#e2b48c');wave(h*.055+tide*.8,h*.019,2.1,.8);c.fill();c.fillStyle=lg(c,0,sea+h*.08,0,gy-h*.18,N('#f7d3a6'),N('#ffe3bd'));wave(h*.115,h*.013,2.1,0);c.fill();
  for(let i=0;i<46;i++)oval(c,mod(i*97.3-off*.72,W+40)-20,sea+h*(.17+rnd(i)*.22),h*.012,h*.005,i%3?'#dfae7c88':'#ffffffa0');
  c.fillStyle=lg(c,0,hor-h*1.2,0,gy-h*.3,mix('#e6f3ff','#2b2f7a',nt)+'00',mix('#e6f3ff','#2f3686',nt)+'58',mix('#fdeee6','#343a8c',nt)+'30');c.fillRect(-20,hor-h*1.2,W+40,gy-h*.3-hor+h*1.2);
  const by=gy-h*.2;strip([[sp.um,.3,by-h*.04],[sp.p1,1.5,by+h*.02],[sp.bo,4.1,by],[sp.p2,5.2,by-h*.02],[sp.um,7.2,by],[sp.p1,8.8,by+h*.02],[sp.p2,11.6,by]],.72,13.5,off);
  // воздух: даль светлее и мягче, люди впереди читаются
  c.fillStyle=lg(c,0,hor-h*1.5,0,gy-h*.2,mix('#e6f3ff','#2b2f7a',nt)+'00',mix('#e6f3ff','#2f3686',nt)+'2c',mix('#fdeee6','#343a8c',nt)+'2c');c.fillRect(-20,hor-h*1.5,W+40,gy-h*.2-hor+h*1.5);
  // набережная
  const p0=gy-h*.24;c.fillStyle=N('#ffffff');c.fillRect(-20,p0,W+40,h*.045);c.fillStyle=N('#d3b5a8');c.fillRect(-20,p0+h*.04,W+40,h*.018);c.fillStyle=lg(c,0,p0+h*.05,0,bot,N('#f3ddd0'),N('#e7c5b6'));c.fillRect(-20,p0+h*.055,W+40,bot-p0);
  c.strokeStyle='#c99f8f66';c.lineWidth=1.2;c.beginPath();for(const y of[.13,.24])if(1){c.moveTo(-20,p0+h*y);c.lineTo(W+20,p0+h*y)}for(let a=-mod(off,h*.5)-h;a<W+h;a+=h*.5){c.moveTo(a+h*.1,p0+h*.058);c.lineTo(a-h*.1,bot)}c.stroke();
  c.fillStyle=N(BLUE);c.fillRect(-20,bot-h*.075,W+40,h*.03);for(let a=-mod(off,h*1.1);a<W;a+=h*1.1){c.fillStyle='#ffffff';c.beginPath();c.moveTo(a+h*.02,bot-h*.075);c.lineTo(a+h*.3,bot-h*.075);c.lineTo(a+h*.28,bot-h*.045);c.lineTo(a,bot-h*.045);c.fill()}
  c.fillStyle='#fff';c.fillRect(-20,bot-h*.022,W+40,h*.024);if(road)street(off);else{c.fillStyle=N(BLUE);c.fillRect(-20,bot,W+40,H-bot+20)}
  if(!r.demo)for(let m=Math.max(100,(r.x/100|0)*100);m<(r.lvl===2?r.x+200:1000);m+=100){const a=X(m);if(a>-h&&a<W+h){c.save();c.translate(a,gy+h*.105);c.transform(1,0,-.35,.62,0,0);c.font=`italic 900 ${h*.24}px Sofia,Impact,sans-serif`;c.textAlign='center';c.fillStyle=mix('#1b5fae','#ffffff',nt)+ah(102,144);c.fillText(m+' '+T.m,0,0);c.restore()}}
  const kio=r.obj.find(o=>o.k==='kiosk'&&o.m>r.x-40)||r.obj.find(o=>o.k==='kiosk'),kx=kio?X(kio.m):-1e5,free=a=>a+h<kx-h*1.75||a>kx+h*2.6;
  const LP=[];{const P=9*h;for(const[s,x]of[[sp.la,.4],[sp.pl,2],[sp.be,3.4],[sp.la,4.9],[sp.sc,6.2],[sp.pl,7.7]])for(let a=mod(x*h-off,P)-P;a<W;a+=P)if(a+s.w>0&&free(a)){oval(c,a+s.w*.5,p0+h*.075,s.w*.46,h*.018,'#3b1d4a2e');put(s,a,p0+h*.08-s.h);if(s===sp.la)LP.push([a+s.w*.82,p0+h*.08-s.h*.92])}}
  if(!r.demo&&r.lvl===1){const x=X(1000);if(x<W+h*3)arch(x,0)}
  if(r.lvl===2&&r.best>0){const x=X(r.best);if(x>-h&&x<W+h){seg(c,x,gy-h*.05,x,gy-h*1.5,h*.035,'#ffffff');poly(c,[[x,gy-h*1.5],[x+h*.62,gy-h*1.33],[x,gy-h*1.14]],PINK)}}
  const scene=z=>{c=z;for(const o of r.obj){const x=X(o.m);
   if(o.k==='kiosk'){const s=sp.ki;if(x>-s.w&&x<W+s.w){oval(c0,x-h*.05,p0+h*.1,s.w*.47,h*.045,'#3b1d4a40');c0.drawImage(s,x-s.w*.5,p0+h*.1-s.h,s.w,s.h);const mx=x+h*1.72;shadow(mx,h*.15);const got=o.hit&&!r.demo;c.save();c.translate(mx,gy-h*.02);c.scale(-1,1);person(c,0,0,h,0,MAX,got?{wave:1,t:r.t}:{wave:1,give:1,t:r.t});c.restore();if(!got)bm(c,mx-h*.27,gy-h*.79+Math.sin(r.t*4)*h*.01,h*.26)}continue}
   if(x<-h||x>W+h)continue;
   if(o.k==='pal'){if(!o.hit){shadow(x,h*.15);c.save();c.translate(x,gy);c.scale(-1,1);person(c,0,0,h*.97,0,o.kit,{wave:1,t:r.t+o.m});c.restore()}continue}
   const t=THINGS[o.k];if(t.air){if(o.hit)continue;const y=gy-o.y*h+Math.sin(r.t*4+o.m)*h*.03;const g=c0.createRadialGradient(x,y,h*.03,x,y,h*.24);g.addColorStop(0,'#ffffffd0');g.addColorStop(1,'#ffffff00');c0.fillStyle=g;c0.beginPath();c0.arc(x,y,h*.24,0,TAU);c0.fill();c.save();c.translate(x,y);t.d(c,h,r.t+o.m);c.restore();oval(c0,x,gy+h*.018,h*.06,h*.012,'#3b1d4a26')}
   else{c.save();let y=gy+h*.01,a=0;if(o.kick!=null){const f=r.t-o.kick;y-=h*(2.6*f-5*f*f);a=f*7;if(f>.8){c.restore();continue}}else shadow(x,h*t.w*.52);c.translate(x+(o.kick!=null?(r.t-o.kick)*h*2.2:0),y);c.rotate(a);t.d(c,h*1.06,r.t+o.m);c.restore()}}
  for(const p of r.lost){shadow(X(p.m),h*.15);person(c,X(p.m),gy,h*.96,0,p.kit,{wave:1,t:r.t})}
  const at=x=>{const a=r.hist;for(let i=a.length-1;i>=0;i--)if(a[i][0]<=x)return a[i];return[0,0,0]},end=!!r.end;
  const cst=(x,y,q,p,up)=>{const c=c0;c.save();c.beginPath();c.rect(-20,p0,W+40,bot-p0-h*.08);c.clip();lay(c,runSil(p,up>.03),x-up*h*.55,y+up*h*.03,q,-.95,.13,.34*(1-nt*.45)*(1-Math.min(.45,up*.5)));c.restore()};
  // бегут кучкой: дальний ряд, середина, ближний ряд; на финише собираются на фото вокруг первого
  const fx=Math.max(L+h*.14,h*1.12),g=end?clamp(r.et/.6,0,1):0,ge=g*g*(3-2*g),lead=()=>{const x=L+(fx-L)*ge;if(!end&&!r.dead)cst(x,gy+h*.012,h*1.03,r.ph,r.y);shadow(x,h*.18,1-Math.min(.5,r.y*.5));c.save();c.translate(x,gy-r.y*h+(end?h*.06*ge:0));const k=Math.sin(r.sq*Math.PI)*.07-(r.air?clamp(r.vy,-3,5)*.008:0);c.scale(1+k,1-k);person(c,0,0,h*1.03,r.ph,SP.me,end?{cheer:1,t:r.t}:r.dead?{wave:1,t:0}:{air:r.air,vy:r.vy,t:r.t});c.restore();if(SP.name&&!r.fed&&!r.clean&&!end&&r.x<42){c.globalAlpha=Math.min(1,(42-r.x)/8);c.font=`700 ${h*.13}px Onest,sans-serif`;c.textAlign='center';c.textBaseline='middle';const tw=c.measureText(SP.name).width+h*.14,ty=gy-r.y*h-h*1.22;c.fillStyle='#fff';c.beginPath();c.roundRect(x-tw/2,ty-h*.1,tw,h*.2,h*.1);c.fill();c.fillStyle=INK;c.fillText(SP.name,x,ty+h*.008);c.globalAlpha=1}if(r.fed)bm(c,x+h*.05,gy-r.y*h-h*1.27+Math.sin(r.t*5)*h*.02,h*.32)};
  const kx2=Math.min(1,(L-h*.16)/h/1.2),row=[{z:0,f:lead}];r.pack.forEach((p,i)=>{const[dx,dz,sz]=CREW[i%9],[tx,tz]=TEAM[i%9],[,yy,vv]=end||r.dead?[0,0,0]:at(r.x-dx*kx2*h/ppm());
   const x0=L-dx*kx2*h*p.in-(1-p.in)*h*.2,x=x0+(fx+tx*h*.82-x0)*ge,z=dz+(tz-dz)*ge,flip=end&&tx>0&&ge>.6?-1:1;
   row.push({z,f(){if(!end&&!r.dead)cst(x,gy+z*h+h*.012,h*sz,r.ph+i*1.9,yy);oval(c0,x,gy+z*h+h*.018,h*.17*(1-Math.min(.5,yy*.5)),h*.026,'#3b1d4a40');c.save();c.translate(x,gy+z*h-yy*h);c.scale(flip,1);person(c,0,0,h*sz,r.ph+i*1.9,p.kit,end?{[i%3===1?'wave':'cheer']:1,t:r.t+i*.7}:r.dead?{wave:1,t:r.t+i}:{air:yy>.02,vy:vv,t:r.t+i});c.restore()}})});
  row.sort((a,b)=>a.z-b.z).forEach(o=>o.f());c=c0};cut(r.demo?'rd':'rn',c0,W,gy-h*2.7,Math.min(H,gy+h*.45),D,scene,Math.max(1.4,h*.015),nt>.5?'#ffeccb':'#ffffff',.95,0,gy-h*(1.72+(()=>{let m=r.y;for(let i=r.hist.length-1;i>=0&&r.hist[i][0]>r.x-45;i--)m=Math.max(m,r.hist[i][1]);return m})()));
  if(!r.demo&&r.lvl===1){const x=X(1000);if(x<W+h*3)arch(x,1)}
  if(nt>0){c.globalCompositeOperation='multiply';c.fillStyle=mix('#ffffff','#e2e6ff',nt);c.fillRect(-20,p0-h*1.1,W+40,bot-p0+h*1.1);c.globalCompositeOperation='lighter';
   for(const[a,y]of LP){glow(a,y,h*.42,'#ffd98a',nt);c.globalAlpha=nt*.3;c.fillStyle=lg(c,0,y,0,gy,'#ffe6a8','#ffe6a800');c.beginPath();c.moveTo(a-h*.06,y);c.lineTo(a+h*.06,y);c.lineTo(a+h*.6,gy+h*.08);c.lineTo(a-h*.6,gy+h*.08);c.fill();glow(a,gy-h*.02,h*.95,'#ffc56a',nt*.6,h*.17)}
   c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  for(const p of FX){const a=1-p.t/p.l;c.globalAlpha=p.k==='c'?Math.min(1,(p.l-p.t)):a*(p.k==='d'?.75:1);if(p.k==='d')disc(c,p.x,p.y,p.r*(1.4-a*.5),p.col);else if(p.k==='s'){c.save();c.translate(p.x,p.y);c.rotate(p.a+p.t*6);c.fillStyle=p.col;c.beginPath();for(let i=0;i<8;i++){const z=i*TAU/8,q=i%2?p.r*.4:p.r*1.3;c.lineTo(Math.cos(z)*q,Math.sin(z)*q)}c.fill();c.restore()}else{c.save();c.translate(p.x,p.y);c.rotate(p.a);c.scale(1,Math.cos(p.t*7+p.a));c.fillStyle=p.col;c.fillRect(-p.r,-p.r*.5,p.r*2,p.r);c.restore()}}c.globalAlpha=1;
  if(r.end&&mode==='play'){const e=clamp((r.et-.35)/.5,0,1),o=clamp((r.et-2.45)/.45,0,1),b1=1+2.2*Math.pow(e-1,3)+1.2*Math.pow(e-1,2),k=b1*(1-o*o),R=Math.min(h*.86,W*.27),hy=gy-h*(W<=700?2.25:2.15);if(e>0)maxHead(c,-R*1.5+k*R*2.82,hy+Math.sin(r.t*2.6)*R*.03,R,r.et>1.75&&r.et<2.3);
   if(r.et>1.15&&r.et<2&&!r.clean){const cw=Math.min(W,L+h*1.55),b=gy+h*.16,ch=Math.min(b,Math.max(cw/1.5,h*3.25)),m=h*.12,z=h*.3,x1=m,y1=b-ch+m,x2=cw-m,y2=b-m;c.strokeStyle='#ffffff';c.lineWidth=4;c.lineCap='round';c.lineJoin='round';for(const[a,d,p,q]of[[x1,y1,1,1],[x2,y1,-1,1],[x1,y2,1,-1],[x2,y2,-1,-1]]){c.beginPath();c.moveTo(a+p*z,d);c.lineTo(a,d);c.lineTo(a,d+q*z);c.stroke()}if((r.et*5|0)%2)disc(c,x2-h*.14,y1+h*.14,h*.045,'#ff3a3a')}}
  c.textAlign='center';for(const p of r.clean?[]:r.pop){const big=p.big,sy2=p.say||p.max,l=big?1.9:p.max?1.15:sy2?1.3:.9,z=h*(big||p.max?.27:sy2?.19:.36),k=Math.min(1,p.t*7);c.globalAlpha=clamp((l-p.t)*4,0,1);c.font=`italic 900 ${z}px Sofia,Impact,sans-serif`;const tw=c.measureText(p.s).width,cx=clamp(p.max?h*2.5:L+h*(sy2?-.5:.2),tw/2+22,W-tw/2-22),ty=gy-h*(p.max?(W<=700?3.3:2.55):big?1.62:sy2?1.32:1.5)-(big||sy2?0:r.y*h)-p.t*h*(big?.08:sy2?.12:.5);c.save();c.translate(cx,ty);c.scale(k,k);if(big||sy2){const m=z*.42;rr(c,-tw/2-m,-z*.92,tw+m*2,z*1.28,z*.3,big?INK:'#ffffff');if(sy2)poly(c,[[-z*.3,z*.3],[z*.3,z*.3],[z*.1,z*.72]],'#ffffff');c.fillStyle=big?'#ffd23f':INK;c.fillText(p.s,0,0)}else{c.lineJoin='round';c.lineWidth=z*.2;c.strokeStyle='#fff';c.strokeText(p.s,0,0);c.fillStyle=INK;c.fillText(p.s,0,0)}c.restore();c.globalAlpha=1}
  if(flash>0&&!still.matches){c.globalAlpha=flash*flash;c.fillStyle='#ffffff';c.fillRect(-30,-30,W+60,H+60);c.globalAlpha=1}
 }
 function arch(x,front){const b=h*2,tw=h*1.5,tube=(px,y1,y2)=>{c.fillStyle=lg(c,px-h*.11,0,px+h*.11,0,'#d9588c','#ff8fbb','#ffc6dc');c.beginPath();c.roundRect(px-h*.1,y1,h*.2,y2-y1,h*.09);c.fill()};
  if(!front){oval(c,x-h*.55,gy-h*.1,h*.2,h*.03,'#3b1d4a40');tube(x-h*.55,gy-b,gy-h*.1);return}
  oval(c,x+tw*.55,gy+h*.06,h*.22,h*.035,'#3b1d4a40');tube(x+tw*.55,gy-b,gy+h*.06);c.fillStyle=lg(c,0,gy-b-h*.12,0,gy-b+h*.42,'#23272f','#0d0f12');c.beginPath();c.roundRect(x-h*.72,gy-b-h*.14,h*1.72,h*.56,h*.1);c.fill();c.strokeStyle=PINK;c.lineWidth=h*.022;c.stroke();c.fillStyle='#fff';c.font=`italic 900 ${h*.46}px Sofia,Impact,sans-serif`;c.textAlign='center';c.fillText(T.fin,x+h*.14,gy-b+h*.28);
  for(let i=0;i<9;i++){const a=x-h*.6+i*h*.19,y=gy-b+h*.42+Math.sin(i/8*Math.PI)*h*.05;poly(c,[[a,y],[a+h*.13,y],[a+h*.065,y+h*.13]],[PINK,BLUE,'#ffd23f','#ffffff'][i%4])}}
 function frame(t){raf=0;const gap=t-last;if(gap<200){slow+=gap;if(++seen===70){if(run.t>4&&slow/70>36&&D>1.5){cap=1.5;size()}slow=seen=0}} // слабое устройство: снижаем чёткость, не плавность
  const dt=Math.min(.034,(t-last)/1000||0);last=t;if(!paused)step(dt);draw();kick()}
 function kick(){const on=vis&&!document.hidden&&W&&!paused&&(mode==='play'||!still.matches);if(on&&!raf)raf=requestAnimationFrame(frame)}
 function start(lvl=1){if(AC){try{ac=ac||new AC();ac.resume()}catch(e){}}for(let i=0;i<=16;i++)runSil(i/16*TAU,i===16);mode='play';run=fresh(false,lvl);FX=[];paused=false;pz.textContent=T.pz;clear();root.classList.remove('over');root.classList.add('play');HTML.classList.add('gaming');cv.style.touchAction='none';elD.textContent='0 '+T.m;lives();size();if(lvl===2)say(T.ready,{big:1});if(hint){hint.lastElementChild.textContent=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window?T.how:T.howk;hint.hidden=knows||lvl!==1}last=performance.now();document.activeElement?.blur();kick()}
 function exit(){tipOff();paused=false;mode='demo';run=fresh(true);run.x=30;FX=[];clear();root.classList.remove('play','over','night');dark0=false;HTML.classList.remove('gaming');cv.style.touchAction='';size();last=performance.now();draw();root.scrollIntoView({block:'nearest'});kick();dispatchEvent(new Event('s3kick'))}
 const pause=v=>{if(mode!=='play')return;paused=v;pz.textContent=v?T.cont:T.pz;last=performance.now();draw();kick()};
 run=fresh(true);run.x=30;for(let i=0;i<40;i++)run.hist.push([i*.75,0,0]);
 q('.go').addEventListener('click',()=>start());q('.again').addEventListener('click',e=>start(+e.currentTarget.dataset.l||1));q('.go2').addEventListener('click',()=>{exit();window.SPKopen&&window.SPKopen(root)});root.querySelectorAll('.x').forEach(b=>b.addEventListener('click',exit));
 // финал закрывается и свайпом, и прокруткой
 {let y0=null;for(const e of[real,done]){e.addEventListener('touchstart',t=>{y0=t.touches[0].clientY},{passive:true});e.addEventListener('touchend',t=>{if(y0!=null&&Math.abs(t.changedTouches[0].clientY-y0)>70&&!t.target.closest('a,button'))exit();y0=null},{passive:true});e.addEventListener('wheel',t=>{if(Math.abs(t.deltaY)>30)exit()},{passive:true})}};
 cv.addEventListener('pointerdown',jump);cv.addEventListener('click',()=>{if(mode==='demo')start()}); // тап по сцене сразу запускает забег
 for(const e of['pointerup','pointercancel'])addEventListener(e,()=>held&&drop());
 pz.addEventListener('click',()=>pause(!paused));
 q('.stop').addEventListener('click',exit);
 const JK=['Space','ArrowUp','KeyW'];addEventListener('keydown',e=>{if(e.code==='KeyP')pause(!paused);if(e.code==='Escape'&&mode!=='demo')mode==='play'&&!paused?pause(true):exit();if(mode==='play'&&vis&&JK.includes(e.code)&&!e.target.closest?.('button,a')){e.preventDefault();if(!e.repeat)jump()}});addEventListener('keyup',e=>{if(held&&JK.includes(e.code))drop()});
 document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)pause(true);kick()});still.addEventListener('change',kick);
 const io=new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;if(!vis)pause(true);last=performance.now();kick()});io.observe(root);
 const ro=new ResizeObserver(()=>{size();kick()});ro.observe(root);
 document.fonts?.ready.then(()=>{size();kick()});
 root.game={exit,step,draw,start,jump,get run(){return run}}; // для проверки
}
document.querySelectorAll('.game').forEach(init);
}

// Турнирная таблица: лучший результат каждого героя в каждой игре и сумма. Хранится на этом устройстве.
(()=>{'use strict';const SP=window.SPK;if(!SP)return;const KEY='sportiki-board',GAMES=['run','hyrox','padel','yoga'];
const D0={mark:'#0d0f12',shoe:'#ffffff',acc:'#60a9dc',cap:'#0d0f12'};
SP.face=(cv,k,bg,zm=1)=>{const S=cv.width,x=cv.getContext('2d'),z=S/132*zm;x.clearRect(0,0,S,S);if(bg){x.fillStyle=bg;x.fillRect(0,0,S,S)}SP.person(x,S/2+2-6*(zm-1)*z,S/2+269*z+(zm-1)*8,290*z,0,{...D0,...k},{t:1,pose:{A:[0,0,0],B:[0,0,0],lean:0,near:[-.1,.05],far:[.1,.15]}})};
const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return v&&typeof v==='object'?v:{}}catch(e){return{}}};
const sum=p=>GAMES.reduce((a,g)=>a+(+p[g]||0),0);
const rows=g=>{const b=load();return Object.values(b).map(p=>({n:p.n,k:p.k,v:g==='all'?sum(p):+p[g]||0})).filter(p=>p.v>0).sort((a,b)=>b.v-a.v)};
// вызов: подписываем кнопку результатом и сравниваем с очками друга
const EN=e=>(e.closest('[lang]')||document.documentElement).lang==='en';
const duel=(g,v)=>{document.querySelectorAll('.shr').forEach(e=>e.dataset.v=g+'.'+v);document.querySelectorAll('.vsr').forEach(e=>e.remove());const o=SP.vs;if(!o||o.g!==g)return;document.querySelectorAll('.hy-sub,.d-s.sc').forEach(e=>{const p=document.createElement('p'),en=EN(e),w=v>o.p,n=o.n||(en?'your friend':'друг'),d=Math.abs(v-o.p);p.className='vsr'+(w?' win':'');p.textContent=en?(w?`Challenge won: ${d} ahead of ${n}`:v===o.p?`Level with ${n}`:`${d} short of ${n}`):(w?`Вызов взят! ${n}: ты впереди на ${d}`:v===o.p?`${n}: ровно столько же`:`${n} впереди на ${d}. Ещё раз?`);const rb=e.closest('.real')&&e.closest('.real').querySelector('.rt .btns');rb?rb.before(p):e.after(p)})};
SP.board={rows,add(g,v){const n=SP.name||'?',b=load(),id=n.toLowerCase(),p=b[id]||{};p.n=n;p.k=SP.me;p[g]=Math.max(+p[g]||0,Math.round(v));b[id]=p;try{localStorage.setItem(KEY,JSON.stringify(b))}catch(e){}duel(g,Math.round(v))}};
document.querySelectorAll('.brd').forEach(root=>{const T=JSON.parse(root.dataset.t),q=s=>root.querySelector(s),list=q('.b-list'),tabs=q('.b-tabs');let cur='all',from=null;
 const nf=v=>String(v).replace(/\B(?=(\d{3})+$)/g,'\u202f');
 const render=()=>{[...tabs.children].forEach(b=>b.setAttribute('aria-selected',b.dataset.g===cur?'true':'false'));list.textContent='';const L=rows(cur);q('.b-empty').hidden=L.length>0;L.forEach((p,i)=>{const li=document.createElement('li'),n=document.createElement('b'),cv=document.createElement('canvas'),s=document.createElement('span'),v=document.createElement('em');n.textContent=i+1;cv.width=cv.height=132;SP.face(cv,p.k,['#ffd23f','#d9e3ec','#ffc09a'][i]||'#dfe8f0',1.45);s.textContent=p.n;v.textContent=nf(p.v);li.className=(i<3?'t'+(i+1):'')+(p.n===SP.name?' me':'');li.append(n,cv,s,v);list.append(li)})};
 [...tabs.children].forEach(b=>b.onclick=()=>{cur=b.dataset.g;render();list.scrollTop=0});
 const close=()=>{root.classList.remove('on');root.hidden=true;from&&from.focus({preventScroll:true})};
 q('.b-x').onclick=close;root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
 root._open=(g,b)=>{cur=g||'all';from=b;root.hidden=false;root.classList.add('on');render();q('.b-x').focus({preventScroll:true})}});
document.addEventListener('click',e=>{const b=e.target.closest('.tbl');if(!b)return;const r=(b.closest('.view')||document).querySelector('.brd');r&&r._open(b.dataset.g,b)})})();

// Hyrox: восемь станций, у каждой своё движение. Лыжи: тап, когда кольцо сошлось. Сани толкать: частые тапы. Сани тянуть: канат вниз. Бёрпи: палец вниз и вверх. Гребля: рукоять влево и обратно. Гири: держать. Выпады: слева-справа. Мяч: оттянуть, как рогатку.
(()=>{'use strict';const SP=window.SPK;if(!SP)return;
const TAU=Math.PI*2,INK='#0d0f12',PINK='#ff9cc2',BLUE='#60a9dc',SEA='#1b5fae',SUN='#ffd23f',cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,rn=n=>{const s=Math.sin(n*91.7)*43758.5;return s-Math.floor(s)},ez=t=>t*t*(3-2*t);
const HTML=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const get=k=>{try{return+localStorage.getItem('sportiki-'+k)||0}catch(e){return 0}},put=(k,v)=>{try{localStorage.setItem('sportiki-'+k,v)}catch(e){}};
// обратная кинематика: два звена, углы от вертикали вниз, вперёд — плюс
const ik=(x,y,a,b,s)=>{const d=cl(Math.hypot(x,y),Math.abs(a-b)+.01,a+b-.001),p=Math.atan2(x,y),A=Math.acos(cl((a*a+d*d-b*b)/(2*a*d),-1,1)),B=Math.acos(cl((b*b+d*d-a*a)/(2*b*d),-1,1));return[p+s*A,p-s*B]};
const legs=(x,y,f)=>{const[a,e]=ik(x,y,.232,.232,1),D=180/Math.PI;return[a*D,(a-e)*D,f]};
const arms=(lean,x,y,s=-1)=>ik(x-Math.sin(lean)*.262,y+Math.cos(lean)*.262,.142,.13,s);
const K=['ski','push','pull','burp','row','farm','lunge','wall'],N=K.length,LEN=[0,7,0,8.4,0,14,6.72,0],DIST=[1000,50,50,80,1000,200,100,0],GAP=3.2,RB=62,SKI=7,PULL=10,DRAG=56,ROW=8,STEP=.56,REPS=6,TG=1.4;
document.querySelectorAll('.hyx:not(.px):not(.yg)').forEach(root=>{
 const q=s=>root.querySelector(s),cv=q('canvas'),c0=cv.getContext('2d'),T=JSON.parse(root.dataset.t),elT=q('.hy-time'),elP=q('.hy-pts'),hint=q('.hy-hint'),hb=q('.hy-hint b'),hs=q('.hy-hint span'),pips=[...q('.hy-pips').children],res=q('.hy-res'),snd=q('.snd');
 let c=c0,W=0,H=0,h=0,gy=0,hx=0,r=null,raf=0,last=0,open=false,down=false,ac=null,mute=get('mute')===1;
 const size=()=>{W=root.clientWidth;H=root.clientHeight;const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0);h=Math.min(H*.33,W*.6,360);gy=H*(H<480?.66:.64);hx=Math.max(W*.3,W/2-h*.55)};
 const tone=(f,at,d,type='square',v=.05,f2)=>{if(!ac||mute)return;try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}};
 const ding=()=>{tone(988,0,.08);tone(1319,.08,.28)},thud=()=>tone(150,0,.2,'sawtooth',.06,60),fan=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.2));
 const sup=()=>{snd.classList.toggle('off',mute);snd.setAttribute('aria-pressed',mute?'false':'true')};snd.onclick=e=>{e.stopPropagation();mute=!mute;put('mute',mute?1:0);sup();if(!mute)ding()};sup();
 const say=(s,o={})=>r.pop.push({s,t:0,...o}),add=(n,txt)=>{r.pts=Math.max(0,r.pts+n);say((txt?txt+' ':'')+(n<0?'−'+-n:'+'+n),{bad:n<0});n<0?thud():ding();elP.textContent=r.pts};
 const at=[];{let x=GAP;for(let i=0;i<N;i++){at.push(x);x+=LEN[i]+GAP}at.push(x-GAP+3.6)}
 const fmt=t=>{t=Math.round(t*10)/10;const m=t/60|0,s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
 const show=i=>{hint.classList.remove('off');hint.classList.remove('pop');void hint.offsetWidth;hint.classList.add('pop');hint.hidden=i>=N;if(i<N){hb.textContent=T.st[i];hs.textContent=T.how[i]}pips.forEach((p,k)=>p.className=k<i?'was':k===i?'on':'')};
 const fresh=()=>({t:0,clk:0,x:0,i:0,on:false,v:0,ph:0,pts:0,pop:[],fx:[],n:0,mark:0,md:1,used:false,str:9,grip:1,drop:0,pow:0,chg:false,ball:9,ok:true,squat:0,end:0,shake:0,pl:0,pp:0,j:0,jd:0,bd:0,lu:1,lb:0,side:0,stun:0,pan:0,pk:0,ro:0,acc:0,fy:0,idle:1,ey:0,bt:0,dn:0,up:0,ut:0,rd:0,hit:9,key:0,hy:0,y0:0,off:0});const is=k=>K[r.i]===k;
 const next=()=>{r.on=false;r.i++;r.v=0;r.n=0;show(r.i)};
 // side: -1 слева, 1 справа, 0 клавиша; pull приходит из свайпа
 function pull(){if(!r||!r.on||r.end||r.fin||!is('pull')||r.str<.26)return;r.str=0;r.n++;r.tap=1;tone(170+r.n*14,0,.14,'sawtooth',.035,110);if(r.n%2===0&&r.n<PULL)add(50);if(r.n>=PULL)r.fin=.55}
 function press(side=0,swipe=false){if(!open||!r||r.end)return;down=true;if(!r.on)return;r.key=swipe?0:1;r.hit=0;if(!['pull','burp','row','wall'].includes(K[r.i])||!swipe)r.idle=0;
  if(is('push')){r.v=Math.min(2.5,r.v+.42);r.tap=.12;tone(210+r.v*60,0,.05,'square',.03)}
  else if(is('pull')){if(!swipe)pull()}
  else if(is('ski')){if(r.fin||r.str<.3||r.mark<.12)return;const d=Math.abs(r.mark-.8);r.mark=0;if(d<.17){r.n++;r.str=0;add(d<.06?100:50,d<.06?T.perf:'');tone(240,0,.3,'sine',.05,120);if(r.n>=SKI)r.fin=.7}else{r.mark=-.3;say(T.miss,{bad:1});thud()}}
  else if(is('burp')){r.ey=r.fy;r.ut=r.t}
  else if(is('lunge')){if(r.lu<1||r.stun>0||r.fin)return;const w=r.side?1:-1;if(side&&side!==w){r.stun=.35;say(T.other,{bad:1});thud();return}r.lu=0;r.lb=r.x;r.side=r.side?0:1;r.n++;tone(260+(r.side?40:0),0,.07,'square',.03)}
  else if(is('wall')&&!swipe&&r.ball>.95&&!r.fin){r.chg=true;r.pow=0;r.pd=1}}
 // движение пальца: у каждой станции своё
 function drag(dx,dy){if(!r.on||r.fin)return;
  if(is('pull')){if(dy>0){r.ro+=dy;r.acc=Math.min(DRAG*3,r.acc+dy)}}
  else if(is('row'))r.pl=cl(r.pl-dx/Math.min(W*.34,150),0,1);
  else if(is('burp')){const y=r.fy;if(r.j||r.up){r.ey=y;r.ut=r.t;return}if(!r.dn){r.ey=Math.min(r.ey,y);r.bt=cl((y-r.ey)/RB,0,1);if(r.bt>=1){r.dn=1;r.ey=y;r.ut=r.t;tone(150,0,.1,'sine',.05,90)}}else{r.ey=Math.max(r.ey,y);const u=r.ey-y;if(u<10)r.ut=r.t;if(u>RB*.7)r.up=cl(1.2-(r.t-r.ut)*2.4,.35,1)}}
  else if(is('wall')&&r.ball>.95){if(!r.chg){r.chg=true;r.y0=r.fy-dy}r.y0=Math.min(r.y0,r.fy);r.pow=cl((r.fy-r.y0)/Math.min(H*.26,170),0,1)}}
 // куда полетит мяч: высота на стене в ростах героя
 const aim=()=>mix(.72,1.96,cl(r.pow,0,1))+(still?0:Math.sin(r.t*4.2)*.05);
 function release(){down=false;if(!open||!r||r.end||!r.on)return;
  if(is('burp')){if(r.key)r.up=1;else if(!r.dn)r.bt=0;r.key=0}
  if(is('row'))r.key=0;
  if(is('wall')&&r.chg){r.chg=false;if(r.pow<.14&&!r.key){r.pow=0;return}r.hy=aim();const d=Math.abs(r.hy-TG);r.ball=0;r.ok=d<.21;if(r.ok){r.n++;r.gain=d<.075?250:150;if(r.n>=REPS)r.fin=1.15}else r.low=r.hy<TG;tone(300,0,.16,'square',.035,640)}}
 function step(dt){r.t+=dt;r.hit+=dt;{const w=r.i<N&&!r.end?r.i:-1;if(r.pk!==w){r.pan=Math.max(0,r.pan-dt/.22);if(!r.pan&&w>=0)r.pk=w}else r.pan=Math.min(1,r.pan+dt/.35)}if(r.on)r.idle=down?0:r.idle+dt;{const o=r.on&&r.idle<2.5&&(r.n>0||is('wall')&&r.chg)?1:0;if(o!==r.off){r.off=o;hint.classList.toggle('off',!!o)}}r.pop=r.pop.filter(p=>(p.t+=dt)<1);r.shake=Math.max(0,r.shake-dt*3);r.fx=r.fx.filter(f=>(f.t+=dt)<f.l);
  if(r.end){r.end+=dt;if(r.end>1.7&&res.hidden)result();return}
  r.clk+=dt;elT.textContent=fmt(r.clk);
  if(!r.on){const goal=at[r.i];r.x=Math.min(goal,r.x+2.7*dt);r.ph+=dt*11;if(r.x>=goal){if(r.i>=N){finish();return}r.on=true;r.mark=0;r.md=1;r.used=false;r.grip=1;r.str=9;r.ball=9;r.fin=0;r.chg=false;r.pow=0;r.pl=r.pp=r.j=r.bd=r.side=r.stun=r.back=0;r.lu=1;r.lb=r.x;r.idle=1;r.ey=r.y0=r.fy;r.bt=r.dn=r.up=r.rd=r.key=0;r.ut=r.t}return}
  if(is('ski')){r.str+=dt;r.pl=r.str<.24?ez(r.str/.24):r.str<.72?1-ez((r.str-.24)/.48):0;r.ph+=dt*3;if(!r.fin){r.mark+=dt/1.1;if(r.mark>1.04)r.mark=-.12}if(r.fin&&(r.fin-=dt)<=0){add(200,T.st[r.i]);next()}}
  else if(is('pull')){r.str+=dt;if(!down&&r.str<.26)r.ro+=dt*230;if(r.acc>=DRAG&&r.str>=.26&&!r.fin){r.acc-=DRAG;pull()}r.pp+=(r.n/PULL-r.pp)*Math.min(1,dt*7);if(r.fin&&(r.fin-=dt)<=0){r.pp=1;add(200,T.st[r.i]);next()}}
  else if(is('burp')){r.bd+=((r.j?0:r.dn||r.up||(r.key&&down)?1:r.bt)-r.bd)*Math.min(1,dt*(r.j?16:15));if(r.up&&!r.j&&r.bd>.74){const p=r.up;r.up=r.dn=r.bt=0;r.ey=r.fy;r.j=.001;r.lb=r.x;r.n++;r.jd=Math.min(.55+.95*p,at[r.i]+LEN[r.i]-r.x);r.ok=p>.85;tone(180,0,.22,'square',.035,520)}if(r.j){r.j+=dt/.62;const k=cl((r.j-.2)/.68,0,1);r.x=r.lb+r.jd*k;if(r.j>=1.05){r.j=0;r.x=r.lb+r.jd;add(r.ok?100:50,r.ok?T.perf:'');r.shake=Math.max(r.shake,.25);if(r.x>=at[r.i]+LEN[r.i]-.02){add(200,T.st[r.i]);next()}}}}
  else if(is('lunge')){r.stun=Math.max(0,r.stun-dt);if(r.lu<1){r.lu=Math.min(1,r.lu+dt/.32);r.x=r.lb+STEP*ez(r.lu);if(r.lu===1){if(r.x>=at[r.i]+LEN[r.i]-.02){add(200,T.st[r.i]);next()}else if(r.n%3===0)add(50)}}}
  else if(is('push')){r.v*=Math.exp(-1.55*dt);r.x+=r.v*dt;r.ph+=r.v*dt*7;const m=(r.x-at[1])/LEN[1]*4|0;if(m>r.n){r.n=m;if(m<4)add(50)}if(r.x>=at[1]+LEN[1]){r.x=at[1]+LEN[1];add(200,T.st[1]);next()}}
  else if(is('row')){if(r.key)r.pl=down?1:0;else if(!down)r.pl=Math.max(0,r.pl-dt/.3);r.rd+=((r.fin?0:r.pl)-r.rd)*Math.min(1,dt*12);if(!r.used&&r.rd>.86&&!r.fin){r.used=true;r.n++;add(100);tone(170+r.n*12,0,.2,'sawtooth',.03,110);if(r.n>=ROW)r.fin=.7}if(r.rd<.28)r.used=false;if(r.fin&&(r.fin-=dt)<=0){add(200,T.st[4]);next()}}
  else if(is('farm')){if(r.drop>0){r.drop-=dt;if(r.drop<=0)r.grip=.6}else if(down){r.grip-=dt/2.6;r.x+=2.15*dt;r.ph+=dt*8.5;if(r.grip<=0){r.grip=0;r.drop=1.3;r.shake=1;add(-100)}}else r.grip=Math.min(1,r.grip+dt/1.15);
   const m=(r.x-at[5])/LEN[5]*4|0;if(m>r.n){r.n=m;if(m<4)add(50)}if(r.x>=at[5]+LEN[5]){r.x=at[5]+LEN[5];add(200,T.st[5]);next()}}
  else{const b0=r.ball;r.ball+=dt;if(r.chg&&r.key){r.pow+=r.pd*dt*1.1;if(r.pow>1){r.pow=1;r.pd=-1}if(r.pow<0){r.pow=0;r.pd=1}}r.squat+=((r.chg?Math.min(1,.25+r.pow*1.3):0)-r.squat)*Math.min(1,dt*12);if(b0<.42&&r.ball>=.42){if(r.ok)add(r.gain,r.gain>200?T.perf:'');else{say(r.low?T.low:T.high,{bad:1});thud()}}if(r.fin&&(r.fin-=dt)<=0)next()}}
 function finish(){r.end=.01;hint.hidden=true;pips.forEach(p=>p.className='was');fan();r.bonus=Math.max(0,Math.round((150-r.clk)*2)*10);if(r.bonus)add(r.bonus,T.bonus);if(!still)for(let i=0;i<70;i++)r.fx.push({t:0,l:1.6+rn(i)*1.2,x:hx+(rn(i+9)-.5)*W*.8,y:gy-h*1.9,vx:(rn(i+3)-.5)*160,vy:-60-rn(i+5)*160,c:[PINK,SUN,'#fff',BLUE][i%4],s:5+rn(i+7)*6})}
 function result(){const b=get('hx8-t'),nb=!b||r.clk<b,bp=get('hx8-p');if(nb)put('hx8-t',r.clk.toFixed(2));if(r.pts>bp)put('hx8-p',r.pts);SP.board&&SP.board.add('hyrox',r.pts);q('.hy-big').textContent=fmt(r.clk);q('.hy-sub').textContent=T.pts.replace('{p}',r.pts)+' '+(nb?T.rec:T.best.replace('{b}',fmt(b)));root.querySelectorAll('.shr').forEach(e=>e.dataset.x=T.share.replace('{t}',fmt(r.clk)));res.hidden=false;q('.hy-res .btn').focus({preventScroll:true})}
 // ---------- рисунок
 const R=(x,y,w,H2,rad,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,H2,rad);c.fill()},L=(x1,y1,x2,y2,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()},O=(x,y,a,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,a,0,TAU);c.fill()},G=(x1,y1,x2,y2,...s)=>{const g=c.createLinearGradient(x1,y1,x2,y2);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
 const X=wx=>hx+(wx-r.x)*h;
 function hall(){const t=r.t;c.fillStyle=G(0,0,0,gy,'#123f7c','#2f7cc4','#8cc4ea');c.fillRect(0,0,W,gy+2);
  // лучи и фермы
  for(let i=0;i<5;i++){const x=W*(i+.5)/5-((r.x*h*.12)%(W/5)),a=Math.sin(t*.7+i*1.7)*.22;c.save();c.translate(x,H*.02);c.rotate(a);c.fillStyle=G(0,0,0,gy*.9,i%2?'#ffd9ea66':'#fff4c866','#ffffff00');c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.lineTo(h*.3,gy*.95);c.lineTo(-h*.3,gy*.95);c.fill();c.restore()}
  const ty=Math.max(H*.115,gy-h*2.35);L(0,ty,W,ty,h*.018,'#0c2c5a');L(0,ty+h*.12,W,ty+h*.12,h*.018,'#0c2c5a');const tw=h*.16,off=(r.x*h*.25)%tw;for(let x=-off-tw;x<W+tw;x+=tw){L(x,ty+h*.12,x+tw/2,ty,h*.01,'#0c2c5a');L(x+tw/2,ty,x+tw,ty+h*.12,h*.01,'#0c2c5a')}for(let i=-1;i<W/(h*.64)+2;i++){const x=i*h*.64-(r.x*h*.25)%(h*.64);R(x-h*.05,ty+h*.12,h*.1,h*.08,h*.02,'#0c2c5a');O(x,ty+h*.21,h*.035,'#fffbe6')}
  // флаги-растяжки
  const bw=h*1.5,bo=(r.x*h*.4)%(bw*2);for(let i=-1;i<W/bw+3;i++){const x=i*bw-bo,k=Math.abs(i+((r.x*h*.4)/(bw*2)|0)*2)%2;R(x,gy-h*1.72,h*.42,h*.62,[0,0,h*.05,h*.05],k?PINK:SUN);c.save();c.translate(x+h*.21,gy-h*1.42);c.scale(h*.0034,h*.0034);c.translate(-323,-401);c.fillStyle=INK;c.fill(SP.MARK);c.restore()}
  // трибуна
  for(let row=0;row<3;row++){const y=gy-h*(.86-row*.17),s=h*(.052+row*.007),p=.45+row*.08,g=s*3.1,o0=r.x*h*p,i0=Math.floor(o0/g)-1;c.fillStyle=['#3f86c6','#3678b8','#2c69a8'][row];c.fillRect(0,y+s*.6,W,h*.4);for(let i=i0;i<i0+W/g+3;i++){const x=i*g-o0+(row%2)*g/2,n=rn(i*3.1+row*17),j=still?0:Math.max(0,Math.sin(t*(5+n*4)+n*9))*s*(r.on||r.end?.7:.35);const col=['#ffb9d4','#ffe08a','#d9ecfa','#7fb9e4','#f7f7fb'][n*5|0];R(x-s*1.05,y+s*.75-j,s*2.1,s*3,s*.8,col);O(x,y-j,s*.82,['#f1c3a2','#d79a72','#a86f4b','#f7d3b8'][n*37%4|0]);c.fillStyle=['#3a2a20','#8a5a30','#1d1613','#d9a94c'][n*71%4|0];c.beginPath();c.arc(x,y-j-s*.1,s*.86,Math.PI,TAU);c.fill();if(n>.72)L(x+s*.9,y+s*1.1-j,x+s*1.5,y-s*1.2-j,s*.5,col)}}
  // борт
  R(-5,gy-h*.42,W+10,h*.32,0,'#ffffff');c.fillStyle='#d7e4ef';c.fillRect(0,gy-h*.13,W,h*.03);c.font=`italic 900 ${h*.24}px Sofia,Impact,sans-serif`;c.textBaseline='middle';c.textAlign='left';const w=c.measureText('SPORTIKI').width+h*.5,o=(r.x*h*.8)%w;for(let x=-o-w;x<W+w;x+=w){c.fillStyle=INK;c.fillText('SPORTIKI',x,gy-h*.265);O(x-h*.25,gy-h*.275,h*.045,PINK)}
  // зал в полутьме, на героя светит прожектор
  c.fillStyle=G(0,gy-h*1.9,0,gy-h*.1,'#0f346e00','#0f346e70','#0f346e8c');c.fillRect(0,gy-h*1.9,W,h*1.8);SP.glow(c,hx+h*.12,gy-h*.55,h*.95,'#bfe0ff',.5);
  // пол
  c.fillStyle=G(0,gy-h*.1,0,H,'#f6d668','#ffd23f','#f0bd1f');c.fillRect(0,gy-h*.1,W,H);c.fillStyle='#ffffff';c.fillRect(0,gy-h*.1,W,h*.022);c.fillRect(0,gy+h*.13,W,h*.022);const d=h*1.0,dx=(r.x*h)%d;c.fillStyle='#e2ae12';for(let x=-dx-d;x<W+d;x+=d){c.beginPath();c.moveTo(x,gy+h*.152);c.lineTo(x+h*.03,gy+h*.152);c.lineTo(x-h*.35,H);c.lineTo(x-h*.42,H);c.fill()}}
 const bell=(x,y,s)=>{c.strokeStyle='#aab3c0';c.lineWidth=s*.2;c.lineCap='round';c.beginPath();c.moveTo(x-s*.3,y+s*.62);c.bezierCurveTo(x-s*.55,y-s*.12,x+s*.55,y-s*.12,x+s*.3,y+s*.62);c.stroke();O(x,y+s*1.08,s*.62,'#e0709c');O(x+s*.05,y+s*1.04,s*.55,PINK);O(x+s*.24,y+s*.82,s*.13,'#ffd9e8');R(x-s*.34,y+s*1.58,s*.68,s*.14,s*.05,INK)};
 const sled=x=>{const y=gy;R(x-h*.02,y-h*.07,h*.62,h*.07,[0,h*.05,h*.02,h*.02],'#0d0f12');R(x+h*.0,y-h*.09,h*.58,h*.035,h*.01,'#2c3340');for(const k of[.03,.5]){R(x+k*h,y-h*.56,h*.035,h*.49,h*.015,'#aab3c0');R(x+k*h,y-h*.56,h*.012,h*.49,h*.006,'#e6ebf1')}for(let i=0;i<4;i++){R(x+h*.13,y-h*(.155+i*.066),h*.31,h*.06,h*.018,i%2?SUN:PINK);R(x+h*.13,y-h*(.112+i*.066),h*.31,h*.017,h*.008,i%2?'#d6a800':'#e0709c')}R(x+h*.265,y-h*.43,h*.04,h*.1,h*.01,'#aab3c0')};
 const rower=(x,d,hand)=>{const y=gy;R(x-h*.5,y-h*.13,h*1.22,h*.035,h*.015,'#c3ccd7');R(x-h*.5,y-h*.13,h*1.22,h*.012,h*.006,'#ffffff');R(x-h*.48,y-h*.1,h*.03,h*.1,0,INK);R(x-h*.56,y-h*.02,h*.2,h*.022,h*.01,INK);R(x+h*.6,y-h*.12,h*.03,h*.12,0,INK);R(x+h*.42,y-h*.02,h*.42,h*.022,h*.01,INK);L(x+h*.62,y-h*.3,x+h*.7,y-h*.62,h*.02,'#8791a0');R(x+h*.6,y-h*.72,h*.17,h*.12,h*.02,INK);R(x+h*.615,y-h*.705,h*.14,h*.085,h*.012,'#9fe0c0');O(x+h*.66,y-h*.24,h*.17,INK);O(x+h*.66,y-h*.24,h*.145,BLUE);c.save();c.translate(x+h*.66,y-h*.24);c.rotate(r.ph*1.5);for(let i=0;i<5;i++){c.rotate(TAU/5);R(-h*.012,-h*.13,h*.024,h*.12,h*.01,'#ffffff')}c.restore();O(x+h*.66,y-h*.24,h*.03,INK);if(hand)L(hand[0],hand[1],x+h*.53,y-h*.32,h*.008,INK);L(x+h*.33,y-h*.06,x+h*.43,y-h*.24,h*.035,INK)};
 const wall=x=>{const wx=x+h*.98;R(wx,gy-h*2.0,h*.12,h*2.0,[h*.03,h*.03,0,0],'#ffffff');R(wx+h*.12,gy-h*1.96,h*.07,h*1.96,0,'#c4d7e6');L(wx+h*.19,gy-h*1.3,wx+h*.52,gy-h*.02,h*.035,'#8791a0');L(wx+h*.19,gy-h*.02,wx+h*.56,gy-h*.02,h*.035,'#0c2c5a');R(wx,gy-h*2.0,h*.12,h*.05,h*.02,SEA);c.save();c.translate(wx-h*.01,gy-h*TG);c.scale(.36,1);O(0,0,h*.23,PINK);O(0,0,h*.155,'#fff');O(0,0,h*.08,PINK);c.restore()};
 const ballD=(x,y,s,a=0)=>{O(x,y,s,'#16181d');O(x+s*.1,y-s*.1,s*.86,'#2c3038');c.save();c.translate(x,y);c.rotate(a);c.strokeStyle=PINK;c.lineWidth=s*.13;c.beginPath();c.ellipse(0,0,s*.38,s*.9,0,0,TAU);c.stroke();c.restore()};
 // точка хвата: где окажется кулак при таких углах
 const grip=(hxp,hip,le,a)=>[hxp+(Math.sin(le)*.262+Math.sin(a[0])*.142+Math.sin(a[1])*.152)*h,gy-hip*h+(-Math.cos(le)*.262+Math.cos(a[0])*.142+Math.cos(a[1])*.152)*h];
 const foot=(x,hip,lift=0,f=0)=>[...SP.legTo(x,hip-.036-lift),f];
 const erg=(x,hands)=>{const y=gy,tx=x+h*.62;R(x+h*.3,y-h*.03,h*.6,h*.03,h*.012,INK);R(tx,y-h*1.2,h*.075,h*1.18,h*.02,'#c3ccd7');R(tx,y-h*1.2,h*.026,h*1.18,h*.012,'#ffffff');R(tx-h*.09,y-h*1.3,h*.26,h*.17,h*.05,INK);O(tx+h*.06,y-h*1.215,h*.06,BLUE);O(tx+h*.06,y-h*1.215,h*.022,INK);R(tx-h*.13,y-h*.82,h*.13,h*.12,h*.02,INK);R(tx-h*.118,y-h*.805,h*.1,h*.085,h*.012,'#9fe0c0');const px=tx-h*.075,py=y-h*1.17;(hands||[[tx-h*.1,y-h*.98],[tx-h*.05,y-h*.98]]).forEach(q=>{L(px,py,q[0],q[1],h*.009,INK);if(!hands)L(q[0]-h*.03,q[1],q[0]+h*.03,q[1],h*.024,PINK)})};
 const rope=(x1,y1,x2,y2,sag)=>{for(const[w,col]of[[h*.026,'#b98a4a'],[h*.012,'#e6c388']]){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+sag,x2,y2);c.stroke()}};
 const coil=(x,n)=>{for(let i=0;i<n;i++)for(const[w,col]of[[h*.024,'#b98a4a'],[h*.011,'#e6c388']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,gy-h*(.012+i*.018),h*.1,h*.026,0,0,TAU);c.stroke()}};
 const bag=(x,y,a=0)=>{c.save();c.translate(x,y);c.rotate(a);R(-h*.13,-h*.075,h*.26,h*.15,h*.07,'#2f3642');R(-h*.13,-h*.075,h*.26,h*.075,[h*.07,h*.07,0,0],'#3c4553');R(-h*.05,-h*.077,h*.1,h*.154,h*.01,PINK);c.restore()};
 const me=(x,y,pose,o={})=>SP.person(c,x,y,h,r.ph,SP.me,{t:r.t,pose,...o});
 const sh=(x,w)=>{c0.fillStyle='#0d0f1230';c0.beginPath();c0.ellipse(x,gy+h*.012,h*w,h*.03,0,0,TAU);c0.fill()};
 function hero(){const i=r.i,on=r.on&&!r.end;
  // реквизит станций
  const seen=(x,a=2,b=1.2)=>x>-h*a&&x<W+h*b,kx=X(at[0]);if(seen(kx)&&!(on&&is('ski')))erg(kx);
  const px=i<1?at[1]:i===1&&r.on?r.x:i===1?at[1]:at[1]+LEN[1];if(seen(X(px)))sled(X(px)+h*.43);
  const LX=.95,lp=i<2?0:i===2?r.pp*(r.on?1:0):1,lx=X(at[2])+h*(.78+LX*(1-lp)),pullOn=on&&is('pull');if(seen(lx,1.5)){sled(lx);if(!pullOn&&i<=2)rope(X(at[2])+h*.2,gy-h*.02,lx+h*.04,gy-h*.3,h*.1)}if(i<=2&&seen(X(at[2]))&&!pullOn)coil(X(at[2])+h*.1,3);
  const rx=X(at[4]);const bx=i<5?at[5]:i===5&&r.on?r.x:i===5?at[5]:at[5]+LEN[5];const wx=X(at[7]);if(seen(wx,2.5,1))wall(wx);
  if(!(is('farm')&&r.on&&!r.drop)&&seen(X(bx),1,1))for(const k of[-.12,.12])bell(X(bx)+k*h,gy-h*.205,h*.12);
  if(!(on&&is('lunge'))&&seen(X(i<=6?at[6]:at[6]+LEN[6]),1,1))bag(X(i<=6?at[6]:at[6]+LEN[6]),gy-h*.075);
  const fx=X(at[N]);if(fx<W+h*2){for(const k of[-.75,.75])R(fx+k*h-h*.03,gy-h*1.62,h*.06,h*1.62,h*.02,'#fff');R(fx-h*.82,gy-h*1.74,h*1.64,h*.3,h*.06,PINK);c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';c.font=`italic 900 ${h*.26}px Sofia,Impact,sans-serif`;c.fillText(T.fin,fx,gy-h*1.575)}
  if(!on||!is('row'))if(rx<W+h&&rx>-h*2)rower(rx,0,null);
  if(!on&&i<=7&&X(at[7])<W+h&&!r.end)ballD(X(at[7])+h*.3,gy-h*.1,h*.1);
  if(r.end){sh(hx,.2);SP.person(c,hx,gy,h,0,SP.me,{cheer:1,t:r.t});return}
  if(!on){sh(hx,.2);SP.person(c,hx,gy,h,r.ph,SP.me,{t:r.t});return}
  if(is('ski')){const d=ez(cl(r.pl,0,1)),hip=mix(.452,.405,d),le=mix(.06,.72,d),x=hx-h*.02*d,bow=Math.sin(d*Math.PI)*.09,sw=still?0:Math.sin(r.t*2.4)*.006*(1-d),a=arms(le,mix(.215,.13,d)+bow,mix(-.45,.0,d)+sw),b=arms(le,mix(.235,.155,d)+bow,mix(-.44,.0,d)+sw);sh(hx,.24);erg(hx,[grip(x,hip,le,b),grip(x,hip,le,a)]);me(x,gy,{hip,A:foot(.05,hip),B:foot(-.05,hip,.01*d,-8*d),lean:le,near:a,far:b})}
  else if(is('pull')){const q=cl(r.str/.34,0,1),e=ez(q),od=r.n%2,hip=.4,le=mix(.16,-.2,Math.sin(Math.min(1,q*1.1)*Math.PI*.5)*(r.str<.6?1:cl(1-(r.str-.6)*2,0,1))),fr=[.34,-.2],bk=[.1,-.12],mv=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-Math.sin(t*Math.PI)*.03],P1=mv(fr,bk,e),P2=mv(bk,fr,e),near=arms(le,...(od?P1:P2)),far=arms(le,...(od?P2:P1)),x=hx-h*.02,ga=grip(x,hip,le,near),gb=grip(x,hip,le,far),f=ga[0]>gb[0]?ga:gb,g=ga[0]>gb[0]?gb:ga;coil(hx+h*.02,1+Math.round(r.pp*5));sh(hx,.28);rope(lx+h*.04,gy-h*.32,f[0],f[1],h*.03*(1-r.pp));rope(f[0],f[1],g[0],g[1],h*.02);rope(g[0],g[1],hx+h*.08,gy-h*.03,-h*.02);me(x,gy,{hip,A:foot(.2,hip,0,8),B:foot(-.17,hip,.01,-8),lean:le,near,far})}
  else if(is('burp')){ // стойка → присед с руками в пол → упор → грудь к полу; прыжок обратно и вперёд
   const S0={x:0,hp:.458,le:.05,fx:.0,fl:0,ft:0,hx:.06,hy:.46},S1={x:-.05,hp:.27,le:.98,fx:0,fl:.02,ft:-14,hx:.31,hy:.06},S2={x:.02,hp:.235,le:1.27,fx:-.41,fl:.045,ft:-62,hx:.31,hy:.05},S3={x:-.01,hp:.125,le:1.4,fx:-.44,fl:.045,ft:-70,hx:.28,hy:.05},F0={x:0,hp:.44,le:.42,fx:-.14,fl:.05,ft:-34,hx:.3,hy:.62},F1={x:0,hp:.4,le:.3,fx:.2,fl:.03,ft:12,hx:.34,hy:.42};
   const lp=(a,b,t)=>{const o={};for(const z in a)o[z]=mix(a[z],b[z],ez(cl(t,0,1)));return o};let P,up=0;if(r.j){const j=r.j;up=j>.2&&j<.88?Math.sin((j-.2)/.68*Math.PI)*(.1+.12*r.jd):0;P=j<.2?lp(S1,F0,j/.2):j<.55?lp(F0,F0,0):j<.88?lp(F0,F1,(j-.55)/.33):lp({...F1,fx:.12},S1,(j-.88)/.17*.55)}else{const d=r.bd;P=d<.35?lp(S0,S1,d/.35):d<.62?lp(S1,S2,(d-.35)/.27):lp(S2,S3,(d-.62)/.3)}
   const x=hx+P.x*h,y=gy-up*h,a=arms(P.le,P.hx-P.x,P.hp-P.hy),ff=o=>foot(P.fx-P.x+o,P.hp,P.fl,P.ft),flat=r.bd>.4&&!r.j;sh(hx-(flat?h*.08:0),flat?.42:.24*(1-up*1.2));SP.person(c,x,y,h,r.ph,SP.me,{t:r.t,pose:{hip:P.hp,A:ff(.03),B:ff(-.03),lean:P.le,near:a,far:a,open:flat?1:0}})}
  else if(is('lunge')){const u=ez(r.lu),hip=.285+.12*Math.sin(u*Math.PI),W1=(x,l,back)=>foot(x,hip,l+(back?.055:0),back?-46:0),pl=mix(.28,-.28,u),sw=mix(-.28,.28,u),bk=cl((u-.55)/.3,0,1),plant=foot(pl,hip,.055*bk,-46*bk),b2=cl(1-u/.4,0,1),swing=foot(sw,hip,.055*b2+.07*Math.sin(u*Math.PI),-46*b2),sd=r.side,stn=r.stun>0?Math.sin(r.stun*50)*.03:0,le=.06+stn,rest=r.n===0,A0=rest?foot(.04,.45):sd?swing:plant,B0=rest?foot(-.04,.45):sd?plant:swing,hp=rest?.45:hip,bxx=hx+(Math.sin(le)*.29-.075)*h,by=gy-(hp+Math.cos(le)*.3)*h;sh(hx,rest?.22:.32);bag(bxx,by,-.12+stn);me(hx,gy,{hip:hp,A:A0,B:B0,lean:le,near:[.62,2.75],far:[.8,2.6]})}
  else if(is('push')){const k=r.ph/(Math.PI*2),le=.86-(r.tap>0?.05:0),hip=.405;r.tap=Math.max(0,(r.tap||0)-.016);const f=u=>{u=((u%1)+1)%1;let a,l,t;if(u<.6){const q=u/.6,z=ez(Math.max(0,q*2-1));a=.12-.46*q;l=z*.05;t=-36*z}else{const q=(u-.6)/.4;a=-.34+.46*ez(q);l=.05*(1-q)+.07*Math.sin(q*Math.PI);t=-36*(1-q)}return[...SP.legTo(a,hip-.036-l),t]};sh(hx,.3);me(hx-h*.02,gy,{hip,A:f(k),B:f(k+.5),lean:le,near:arms(le,.452,-.09),far:arms(le,.46,-.135)})}
  else if(is('row')){const d=ez(cl(r.rd,0,1));r.ph+=.05+(r.pl>r.rd?.2:0);const hip=mix(.12,-.09,d),le=mix(.42,-.3,ez(cl(d*1.2-.1,0,1))),ft=[.38-hip,.06,32],hd=[mix(.47,.42,d)-hip-(d>.5?(d-.5)*.62:0),mix(-.2,-.2,d)],a=arms(le,hd[0],hd[1]),hpx=rx+hip*h,hand=grip(hpx,.2,le,a);sh(rx,.55);rower(rx,d,hand);R(hpx-h*.1,gy-h*.16,h*.19,h*.035,h*.015,INK);me(hpx,gy,{A:legs(...ft),B:legs(ft[0]+.01,ft[1],32),lean:le,near:a,far:a,hip:.2});R(hand[0]-h*.012,hand[1]-h*.045,h*.028,h*.09,h*.012,INK)}
  else if(is('farm')){if(r.drop>0){sh(hx,.24);const a=arms(.55,.2,-.02);me(hx,gy,{A:[14,22,0],B:[-4,16,0],lean:.55,near:a,far:a})}else{const m=down,f=q=>[25*Math.sin(q),8+38*Math.max(0,Math.cos(q)),m?-8*Math.sin(q):0],g=m?r.ph:0,sw=m?Math.sin(r.ph)*.05:0,le=.06+(1-r.grip)*.12,A=m?f(g):[4,6,0],B=m?f(g+Math.PI):[-7,6,0],S=Math.sin(le)*.262,C=Math.cos(le)*.262,a=[sw,sw],y0=hy=>hy;sh(hx,.24);const hipY=.5,bxn=hx+(S+Math.sin(sw)*.275)*h,by=gy-h*(hipY-(-C+.275));bell(bxn+h*.07,by-h*.0,h*.12);me(hx,gy,{A,B,lean:le,near:a,far:[sw+.12,sw+.12]});bell(bxn-h*.01,by+h*.01,h*.13)}}
  else{const u=r.ball,q=r.squat,rise=u<.28?ez(u/.28):u<.9?1:u<1.15?1-ez((u-.9)/.25):0,le=.08+.42*q,hd=[mix(.17,.225,rise)+.05*q,mix(-.27,-.42,rise)+.02*q],a=arms(le,hd[0],hd[1]),drop=.455-.21*q,F=legs(.02,drop,0),F2=legs(-.03,drop,0);sh(hx,.24);const hipy=gy-h*(drop+.036);
   const X0=hx+hd[0]*h+h*.05,Y0=hipy+hd[1]*h-h*.06,tx=wx+h*.86,ty=gy-h*(r.hy||TG);let bxx=X0,byy=Y0;if(u<.95&&u>.1){const X1=hx+.17*h,Y1=gy-h*1.06;if(u<.42){const k=(u-.1)/.32;bxx=mix(X1,tx,k);byy=mix(Y1,ty,k)-Math.sin(k*Math.PI)*h*.1}else{const k=(u-.42)/.53;bxx=mix(tx,X1,k);byy=mix(ty,Y1,k*k)}}
   if(r.chg){const a=aim(),good=Math.abs(a-TG)<.21,X1=hx+.17*h,Y1=gy-h*1.06,Y2=gy-h*a;for(let i=0;i<9;i++){const k=(i+(still?.5:r.t*2.2%1))/9;O(mix(X1,tx,k),mix(Y1,Y2,k)-Math.sin(k*Math.PI)*h*.1,h*(.016+.012*k),good?SUN:'#ffffffb3')}O(tx,Y2,h*.055,good?SUN:'#ffffff');O(tx,Y2,h*.025,INK)}
   if(r.ok&&u>.42&&u<.6){c.strokeStyle=`rgba(255,210,63,${1-(u-.42)/.18})`;c.lineWidth=h*.03;c.beginPath();c.ellipse(tx+h*.1,gy-h*TG,h*(.1+(u-.42)),h*(.26+(u-.42)*1.6),0,0,TAU);c.stroke()}
   me(hx,gy,{A:F,B:F2,lean:le,near:a,far:[a[0]+.1,a[1]+.06],open:1});ballD(bxx,byy,h*.1,u*6)}}
 // нижняя панель: у каждой станции свой цвет и своя штука, которую трогаешь пальцем
 const PC=[['#8fd3ff','#62bdf7'],['#ff9a76','#ff7a4f'],[PINK,'#ff6fa8'],['#bfa8ff','#a184fb'],['#7fdcc6','#4fcbae'],['#ffc163','#ffa62b'],['#b6e07c','#97cf4e'],['#8fd3ff','#62bdf7']];
 const chev=(x,y,a,s,al,col='13,15,18')=>{c.save();c.translate(x,y);c.rotate(a);c.strokeStyle=`rgba(${col},${al})`;c.lineWidth=s*.46;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-s,-s*.5);c.lineTo(0,s*.5);c.lineTo(s,-s*.5);c.stroke();c.restore()};
 const flow=(x,y,a,len,n=3)=>{const f=still?0:(r.t*.9)%1;for(let i=0;i<n;i++){const k=(i+f)/n,d=(k-.5)*len;chev(x-Math.sin(a)*d,y+Math.cos(a)*d,a,15,.6*Math.sin(k*Math.PI))}};
 function panel(){if(!r.pan)return;const kd=K[r.pk],lv=r.pk===r.i&&!r.end,on=lv&&r.on,e=ez(r.pan),pt=gy+h*.2,ph=H-pt,y0=pt+ph*(1-e),x=W/2,m=y0+ph*.54,[c1,c2]=PC[r.pk],D=DIST[r.pk];
  const pr=!lv?1:!on?0:kd==='pull'?r.pp:kd==='ski'?r.n/SKI:kd==='row'?r.n/ROW:kd==='wall'?r.n/REPS:cl((r.x-at[r.pk])/LEN[r.pk],0,1);
  r.pf=(r.pf||0)+(pr-(r.pf||0))*(pr<(r.pf||0)?1:.2);
  c.save();c.beginPath();c.roundRect(0,y0,W,ph+40,[30,30,0,0]);c.fillStyle=c1;c.fill();c.clip();if(r.pf>0){c.fillStyle=c2;c.fillRect(0,y0+ph*(1-r.pf),W,ph*r.pf+40)}
  // показ движения, пока игрок не трогает
  const demo=lv&&!down&&(!r.on||r.idle>.7),q=still?.5:(r.t%1.4)/1.4,go=ez(cl((q-.12)/.56,0,1)),al=still?1:cl(q/.1,0,1)*cl((1-q)/.16,0,1),rad=cl(ph*.27,30,74);
  const dot=(X0,Y0,a,al2,R0=cl(ph*.16,19,34))=>{c.globalAlpha=al2;O(X0,Y0,R0,'#ffffff');if(a!==null)chev(X0,Y0,a,R0*.38,1);c.globalAlpha=1};
  if(kd==='ski'){ // кольцо сжимается к кругу
   const k=on?r.mark:still?.4:(r.t*.9)%1.05,R0=rad*.72,near=Math.abs(k-.8)<.1,hot=r.hit<.18&&on?1-r.hit/.18:0;O(x,m,R0*(1+hot*.12),near||hot?SUN:'#ffffff');chev(x,m,0,R0*.36,1);if(k>0&&!(on&&r.fin)){const rr=R0+(.8-k)*ph*.62;if(rr>R0*.5){c.strokeStyle=near?'#ffffff':INK;c.lineWidth=near?9:6;c.globalAlpha=cl(k*4,0,1);c.beginPath();c.arc(x,m,Math.max(1,rr),0,TAU);c.stroke();c.globalAlpha=1}}}
  else if(kd==='push'){ // большая кнопка, которую колотят
   const t=on&&r.idle<.7?r.hit:(r.t*3.2%1)*.3,p=still?0:Math.max(0,1-t/.13);c.fillStyle='#0d0f1233';c.beginPath();c.ellipse(x,m+rad*.2,rad*1.25,rad*.94,0,0,TAU);c.fill();c.fillStyle='#e9eef4';c.beginPath();c.ellipse(x,m+rad*.1,rad*1.25,rad*.94,0,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.ellipse(x,m-rad*.12*(1-p),rad*1.25,rad*.94,0,0,TAU);c.fill();for(let i=0;i<3;i++)chev(x-rad*.42+i*rad*.42,m-rad*.12*(1-p),-Math.PI/2,rad*.2,on?.35+.65*cl(r.v*1.3-i*.8,0,1):.6);
   if(p>0)for(const z of[-1,1])for(let i=0;i<3;i++){const a=(-.5+i*.5),d1=rad*1.45,d2=d1+rad*.3*p;L(x+z*Math.cos(a)*d1,m+Math.sin(a)*d1*.8,x+z*Math.cos(a)*d2,m+Math.sin(a)*d2*.8,6,'#ffffff')}}
  else if(kd==='pull'){const rw=cl(ph*.25,28,58),a=ph*.24,b=ph*.8,dy=(b-a)*go,off=r.ro+(demo&&!still?dy:0),cx=Math.min(W*.29,140);for(const z of[-1,1])flow(x+z*cx,m,0,ph*.6);
   c.save();c.beginPath();c.rect(x-rw/2,y0,rw,ph+40);c.clip();c.fillStyle='#e2ad62';c.fillRect(x-rw/2,y0,rw,ph+40);const sp=rw*.62;c.lineCap='butt';for(let yy=y0-sp*3+((off%sp)+sp)%sp;yy<H+sp*2;yy+=sp){c.strokeStyle='#b9803a';c.lineWidth=rw*.12;c.beginPath();c.moveTo(x-rw/2-2,yy+rw*.62);c.quadraticCurveTo(x,yy+rw*.42,x+rw/2+2,yy-rw*.1);c.stroke()}c.fillStyle='#ffffff3d';c.fillRect(x-rw*.3,y0,rw*.16,ph+40);c.fillStyle='#7a4a1626';c.fillRect(x+rw*.26,y0,rw*.24,ph+40);c.restore();
   if(demo)dot(x,y0+a+dy,0,al,rw*.62);else if(down&&on)dot(x,cl(r.fy,y0+rw*.7,H-rw*.7),0,1,rw*.62)}
  else if(kd==='burp'){ // вниз — упал, вверх — прыгнул
   const R0=cl(ph*.16,19,34),a=y0+ph*.26,b=y0+ph*.82,up=on&&r.dn,cx=Math.min(W*.29,140);R(x-R0*1.25,a-R0*1.25,R0*2.5,b-a+R0*2.5,R0*1.25,'#ffffff66');
   let k=on?r.dn?1-cl((r.ey-r.fy)/(RB*.7),0,1)*(down?1:0):r.bt:0,dir=up?Math.PI:0;if(demo){const w=still?0:(r.t%1.8)/1.8;if(up){k=1-ez(cl((w*2%1-.15)/.6,0,1));dir=Math.PI}else{k=w<.5?ez(cl(w/.36,0,1)):1-ez(cl((w-.5)/.2,0,1));dir=w<.45?0:Math.PI}}if(on&&r.j){k=0;dir=0}
   for(const z of[-1,1])flow(x+z*cx,m,dir,ph*.6);dot(x,mix(a,b,k),dir,1,R0)}
  else if(kd==='row'){ // рукоять на тросе: на себя и обратно
   const w=Math.min(W*.8,470),l=x-w/2,rr=x+w/2,wr=cl(ph*.24,26,52),a=rr-wr*2.2,b=l+18,k=demo?(still?0:q<.55?ez(q/.55):1-ez((q-.55)/.45)):on?r.pl:0,hx1=mix(a,b,k),bk=demo?q>.55:on&&r.used,hh=cl(ph*.4,42,92);R(l,m+hh*.62,w,8,4,'#0d0f1240');L(hx1,m,rr-wr,m,5,INK);O(rr-wr*.9,m,wr,INK);O(rr-wr*.9,m,wr*.8,'#ffffff');for(let i=0;i<5;i++){const g=i*TAU/5-k*5-r.n*5;L(rr-wr*.9,m,rr-wr*.9+Math.cos(g)*wr*.66,m+Math.sin(g)*wr*.66,5,c2)}O(rr-wr*.9,m,wr*.16,INK);R(hx1-13,m-hh/2,26,hh,13,INK);R(hx1-6,m-hh/2+8,5,hh-16,3,'#ffffff55');flow(mix(b,a,.5),y0+ph*.24,bk?-Math.PI/2:Math.PI/2,w*.36);if(demo||down)dot(hx1,m,bk?-Math.PI/2:Math.PI/2,1,cl(ph*.13,16,26))}
  else if(kd==='farm'){ // держишь гирю, по кругу тают силы
   const g=on?r.grip:1,hold=on&&down&&!r.drop,bad=g<.28,sc=hold?.94:1+(demo&&!still?.03*Math.sin(r.t*6):0),R0=rad*sc;O(x,m,R0*1.2,'#ffffff');c.strokeStyle='#dbe5ee';c.lineWidth=R0*.2;c.lineCap='round';c.beginPath();c.arc(x,m,R0*1.03,0,TAU);c.stroke();if(g>.01){c.strokeStyle=bad?'#ff4d6d':c2;c.beginPath();c.arc(x,m,R0*1.03,-Math.PI/2,-Math.PI/2+TAU*Math.min(.9999,g));c.stroke()}bell(x,m-R0*.38+(r.drop>0&&on?R0*.2:0),R0*.74)}
  else if(kd==='lunge'){ // две подошвы, шагаешь по очереди
   const w=Math.min(W-32,520),pw=(w-12)/2,Y=y0+ph*.2,hh=ph*.8-Math.max(14,H<480?8:16);for(const z of[0,1]){const xx=x-w/2+z*(pw+12),act=lv&&(r.side?1:0)===z,pr2=act&&demo&&!still?Math.sin(r.t*7)*.03:0,no=act&&r.stun>0;c.globalAlpha=act?1:.45;R(xx,Y,pw,hh,24,no?'#ff4d6d':'#ffffff');c.save();c.translate(xx+pw/2,Y+hh/2);c.rotate(z?.14:-.14);const f=Math.min(hh*.36,pw*.4)*(1+pr2*2);c.scale(z?1:-1,1);c.fillStyle=INK;c.beginPath();c.ellipse(0,-f*.36,f*.36,f*.56,.12,0,TAU);c.fill();c.beginPath();c.ellipse(-f*.04,f*.56,f*.27,f*.3,0,0,TAU);c.fill();c.strokeStyle=no?'#ff4d6d':'#ffffff';c.lineWidth=f*.07;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-f*.2,-f*(.62-i*.22));c.lineTo(f*.22,-f*(.66-i*.22));c.stroke()}c.restore();c.globalAlpha=1}}
  else{ // мяч на резинке: оттянул и отпустил
   const R0=cl(ph*.17,20,38),px=Math.min(W*.27,130),py=y0+ph*.3,b=ph*.5,k=demo?(still?.6:q<.7?ez(q/.7)*.62:.62*(1-ez(cl((q-.7)/.08,0,1)))):on&&r.chg?r.pow:0,by=py+b*k,fly=on&&r.ball<.95;for(const z of[-1,1]){R(x+z*px-8,py-14,16,ph+20,8,INK);O(x+z*px,py-6,11,'#ffffff')}
   c.strokeStyle=INK;c.lineWidth=7;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-px,py-6);if(!fly||demo)c.quadraticCurveTo(x-R0*1.3,mix(py,by,.7)+R0*.5,x,by+R0*.95);c.lineTo(fly&&!demo?x+px:x,fly&&!demo?py-6:by+R0*.95);if(!fly||demo)c.quadraticCurveTo(x+R0*1.3,mix(py,by,.7)+R0*.5,x+px,py-6);c.stroke();if(!fly)ballD(x,by,R0,0);if(demo&&q<.72)dot(x,by,0,.92,R0*.62)}
  c.restore();
  if(lv){const t=kd==='wall'?r.n+' / '+REPS:kd==='farm'&&on&&r.drop>0?T.dropd:Math.round(pr*D)+' / '+D+' '+T.m+(kd==='farm'&&on&&r.grip<.28&&down?' · '+T.let:'');c.font='700 17px Onest,sans-serif';c.textAlign='center';c.textBaseline='middle';const tw=c.measureText(t).width+28;c.globalAlpha=e;R(x-tw/2,y0-16,tw,32,99,INK);c.fillStyle='#fff';c.fillText(t,x,y0+.5);c.globalAlpha=1}}
 // глянцевый пол: отражение зала и героя, пятна света, вспышки камер
 let mir=null;
 function shine(){if(SP.lite)return;const y0=gy+h*.02,rh=Math.min(h*.8,H-y0),dp=cv.width/W;const mw=Math.ceil(W*.75),mh=Math.ceil(rh*.75);if(!mir||mir.width!==mw||mir.height!==mh){mir=document.createElement('canvas');mir.width=mw;mir.height=mh}const k=mir.getContext('2d');k.globalCompositeOperation='copy';k.setTransform(1,0,0,-1,0,mh);k.drawImage(cv,0,Math.round((y0-rh)*dp),cv.width,Math.round(rh*dp),0,0,mw,mh);k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='destination-in';const g=k.createLinearGradient(0,0,0,mh);g.addColorStop(0,'#000000');g.addColorStop(1,'#00000000');k.fillStyle=g;k.fillRect(0,0,mw,mh);c.globalAlpha=.24;c.drawImage(mir,0,y0,W,rh);c.globalAlpha=1;
  for(let i=0;i<3;i++){const x=W*(.18+i*.34)+Math.sin(r.t*.5+i*2)*W*.07;SP.glow(c,x,gy+h*.12,h*.75,'#fff3c0',.15,h*.12)}
  if(!still)for(let i=0;i<5;i++){const z=r.t*1.15+i*.37,k=z%1,n=(z|0)*7+i;if(k<.22)SP.glint(c,rn(n)*W,gy-h*(.5+rn(n+3)*.42),h*(.07+rn(n+5)*.07),Math.sin(k/.22*Math.PI))}}
 function draw(){c.save();if(r.shake>0&&!still)c.translate(Math.sin(r.t*70)*r.shake*5,0);hall();SP.cut('hx',c0,W,gy-h*2.1,gy+h*.16,cv.width/W,z=>{c=z;hero();c=c0},Math.max(1.6,h*.011),'#ffffff',.95,0,gy-h*(r.i>=7||r.end||X(at[7])<W+h?2.1:1.14));shine();c.restore();
  r.pop.forEach((p,i)=>{const e=Math.min(1,p.t*5),tg=!r.end&&(!r.on||!r.off);let px=hx+h*.08;c.globalAlpha=1-Math.max(0,p.t-.6)/.4;c.font=`italic 900 ${h*.2*e}px Sofia,Impact,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=h*.045;c.strokeStyle='#fff';{const m=c.measureText(p.s).width/2+h*.05;px=Math.max(m,Math.min(W-m,px))}const y=gy-h*(tg?1.06:1.18)-p.t*h*(tg?0:.32);c.strokeText(p.s,px,y);c.fillStyle=p.bad?'#e5304f':INK;c.fillText(p.s,px,y);c.globalAlpha=1});
  r.fx.forEach(f=>{const x=f.x+f.vx*f.t,y=f.y+f.vy*f.t+190*f.t*f.t;c.save();c.translate(x,y);c.rotate(f.t*6+f.s);c.fillStyle=f.c;c.fillRect(-f.s/2,-f.s/3,f.s,f.s*.66*Math.abs(Math.cos(f.t*8)));c.restore()});panel()}
 const loop=n=>{if(!open)return;const dt=Math.min(.05,(n-last)/1000);SP.tick(n-last);last=n;if(!document.hidden){step(dt);draw()}raf=requestAnimationFrame(loop)};
 function start(){const A=window.AudioContext||window.webkitAudioContext;if(A)try{ac=ac||new A();ac.resume()}catch(e){}mute=get('mute')===1;sup();root.hidden=false;HTML.classList.add('gaming','g-hx');res.hidden=true;open=true;down=false;size();r=fresh();elP.textContent=0;show(0);last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 function exit(){open=false;cancelAnimationFrame(raf);root.hidden=true;HTML.classList.remove('gaming','g-hx')}
 let sx=0,sy=0,did=0;cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}sx=e.clientX;sy=e.clientY;did=0;if(r)r.fy=sy;press(e.clientX<W/2?-1:1,true)});cv.addEventListener('pointermove',e=>{if(!down||!open||!r)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=e.clientX;sy=r.fy=e.clientY;did+=Math.abs(dx)+Math.abs(dy);drag(dx,dy)});cv.addEventListener('pointerup',()=>{const tip=r&&T.tip[r.i];if(open&&r&&r.on&&!r.fin&&tip&&down&&did<12){r.idle=9;if(!r.pop.length)say(tip,{bad:1})}release()});cv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});cv.addEventListener('pointercancel',release);cv.addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('keydown',e=>{if(!open||document.querySelector('.brd.on'))return;if(e.code==='Escape'){back();return}const ks={Space:0,ArrowLeft:-1,ArrowRight:1,ArrowDown:0}[e.code];if(ks!==undefined&&res.hidden){e.preventDefault();if(!e.repeat)press(ks)}});addEventListener('keyup',e=>{if(open&&/^(Space|Arrow(Left|Right|Down))$/.test(e.code))release()});addEventListener('blur',()=>{if(open)release()});addEventListener('resize',()=>{if(open)size()});
 const back=()=>{exit();const g=(root.closest('.view')||document).querySelector('.game');g&&window.SPKopen&&window.SPKopen(g)};
 q('.hy-x').onclick=back;q('.hy-games').onclick=back;q('.hy-again').onclick=start;
 root.hyrox={start,exit,step,draw,press,release,pull,at,K,LEN,get r(){return r}}})})();

// Падел: матч до 3. Герой сам бежит к мячу, тап нужен точно в момент удара. Вместо мяча иногда летит обманка: её не бить. Пропустил: второй шанс от стекла. Точные удары копят суперудар.
(()=>{'use strict';const SP=window.SPK;if(!SP)return;
const TAU=Math.PI*2,INK='#0d0f12',PINK='#ff9cc2',BLUE='#60a9dc',SUN='#ffd23f',cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,HTML=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const get=k=>{try{return+localStorage.getItem('sportiki-'+k)||0}catch(e){return 0}},put=(k,v)=>{try{localStorage.setItem('sportiki-'+k,v)}catch(e){}};
const LC=4.4,NET=2.2,ME=.72,OP=LC-ME,CM=ME+.45,CO=LC-CM,HY=.62,WIN=3;
document.querySelectorAll('.hyx.px').forEach(root=>{
 const q=s=>root.querySelector(s),cv=q('canvas'),c0=cv.getContext('2d'),T=JSON.parse(root.dataset.t),en=root.dataset.l==='en',rows=[...root.querySelectorAll('.px-sb>div')],elP=q('.hy-pts'),hint=q('.hy-hint'),hb=q('.hy-hint b'),hs=q('.hy-hint span'),res=q('.hy-res'),snd=q('.snd');
 let c=c0,DP=1,LA=null,LB=null,fan6=[],fi=0,W=0,H=0,h=0,gy=0,bgc=null,r=null,raf=0,last=0,open=false,ac=null,mute=get('mute')===1;
 const size=()=>{W=root.clientWidth;H=root.clientHeight;const d=DP=Math.min(2,devicePixelRatio||1);LA=LB=null;fan6=[];cv.width=Math.round(W*d);cv.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0);h=Math.min(H*(H<480?.42:.29),W*.375,300);gy=H*(H<480?.8:.68)};
 const tone=(f,at,d,type='square',v=.05,f2)=>{if(!ac||mute)return;try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}};
 let nb=null;const noise=()=>{if(!nb){const n=ac.sampleRate*1.2|0;nb=ac.createBuffer(1,n,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1}return nb};
 const ding=()=>{tone(988,0,.08);tone(1319,.08,.28)},pock=(f=420)=>tone(f,0,.07,'triangle',.16,f*.5),roar=(v=.09,d=1)=>{if(!ac||mute)return;try{const B=noise(),t=ac.currentTime;const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=B;f.type='bandpass';f.frequency.value=900;f.Q.value=.7;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(f).connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}},whoosh=()=>tone(900,0,.16,'sawtooth',.035,140),bump=()=>tone(170,0,.06,'triangle',.1,90),glassS=()=>tone(1500,0,.1,'triangle',.07,900),fan=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.2)),sad=()=>[392,330,262].forEach((f,i)=>tone(f,i*.14,.18));
 const sup=()=>{snd.classList.toggle('off',mute);snd.setAttribute('aria-pressed',mute?'false':'true')};snd.onclick=e=>{e.stopPropagation();mute=!mute;put('mute',mute?1:0);sup();if(!mute)ding()};sup();
 const DC=['','#7a4b2a','#ff6a4d','#f0b429','#f0593a'];
 const say=(s,o={})=>{r.pop=[{s,t:0,...o}];if(!hint.hidden)tip()},add=(n,txt,o)=>{r.pts+=n;elP.textContent=r.pts;say((txt?txt+' ':'')+'+'+n,o)};
 const tip=(a,b)=>{hint.hidden=!a;if(a){hb.textContent=a;hs.textContent=b||'';hint.classList.remove('pop');void hint.offsetWidth;hint.classList.add('pop')}};
 const fresh=()=>{const L=SP.TEAMK.filter(z=>z[0]!==SP.name&&z[1]!==SP.name),z=L[Math.random()*L.length|0],k={mark:INK,shoe:'#ffffff',acc:BLUE,cap:INK,...z[2]};if(['#1d2129','#22252c'].includes(k.top))k.mark='#fff';
  return{t:0,me:0,op:0,pts:0,ph:'wait',w:2.2,srv:1,b:0,D:1.3,rally:0,sm:9,so:9,cool:0,miss:false,cam:null,pop:[],fx:[],end:0,who:z[en?1:0],kit:k,flash:0,q:0,mx:ME,ox:ME,mv:0,ov:0,mk:'n',ok:'n',cm:CM,hy:HY,kind:'n',x0:CO,na:false,old:null,cv:0,mr:0,or:0,pow:0,buf:false,atk:false,hits:0,weak:false,dec:0,dt:-9,splat:false,cx:0,srvd:false}};
 const score=()=>{[r.me,r.op].forEach((v,i)=>[...rows[i].querySelectorAll('i')].forEach((d,k)=>d.className=k<v?'on':''))};
 // полёт: dir 1 — от меня к сопернику, -1 — ко мне; координаты считаем для «ко мне» и отражаем
 function path(b,D,o=r){const x0=o.x0,cm=o.cm,hy=o.hy,y0=o.y0,pk=o.pk;
  if(o.kind==='high'){if(b<D){const s=b/D;return[mix(x0,cm,s),mix(y0,hy,s)+4*pk*s*(1-s)]}}
  else{const xb=Math.min(cm+.52,NET-.12),tb=D*.68;if(b<tb){const s=b/tb;return[mix(x0,xb,s),y0*(1-s)+4*pk*s*(1-s)]}
   if(b<D){const s=(b-tb)/(D-tb);return[mix(xb,cm,s),hy*(2*s-s*s)]}}
  const u=b-D;if(u<.3){const s=u/.3;return[mix(cm,.07,s),mix(hy,.52,s*s)]}if(u<1.1){const s=(u-.3)/.4;return[.07+s*(cm-.07),Math.max(.045,.52+.14*s-.24*s*s)]}const s=(u-1.1);return[.07+2*(cm-.07)+s*.5,.045]}
 const ball=()=>{if(r.ph==='in')return path(r.b,r.D);if(r.ph==='out'){const p=path(r.b,r.D);return[LC-p[0],p[1]]}if(r.ph==='dead')return r.last;if(r.ph==='again')return[LC-r.ox-.45,HY];return r.srv?[CO-.02,HY+.1+Math.abs(Math.sin(r.t*5))*.06]:[CM+.02,HY+.1+Math.abs(Math.sin(r.t*5))*.06]};
 function shoot(dir,x0,y0,pk,D,cm,kind){r.dec=0;r.ph=dir>0?'out':'in';r.b=0;r.x0=x0;r.y0=y0;r.pk=pk;r.D=D;r.cm=cm;r.kind=kind;r.hy=kind==='high'?1.16:HY;r.bn=r.gl=false;const to=cm-(kind==='high'?.2:.45);if(dir>0){r.ot=to;r.mt=ME+.12}else{r.mt=to;r.ot=ME+.12}}
 // удар: 1 обычный, 2 идеальный, 3 от стекла, 4 смэш, 5 идеальный смэш
 function mine(ql){const sm=ql>3,[bx,y]=ball();r.sm=0;r.mk=sm?'s':'n';r.q=ql;r.rally++;pock(sm?760:ql===2?620:460);if(sm)whoosh();
  r.hits++;r.buf=false;const p=[0,r.weak?r.rally*.022:.03+r.rally*.035,.08+r.rally*.045,.08+r.rally*.03,.5,.96][ql]+(r.rally>9?.25:0);r.miss=Math.random()<p;{const o=r.pow;r.pow=ql===5&&r.sup?0:Math.min(1,Math.round(r.pow*5+[0,r.weak?0:1,2,1,1,2][ql])/5);if(r.pow>o){r.pt=r.t;if(r.pow>=1){tone(660,.12,.1);tone(990,.22,.22)}}}
  r.na=Math.random()<(r.weak?.62:ql===1?.34:ql===3?.4:.2);const fast=[0,.95,.7,.95,.5,.42][ql];shoot(1,LC-bx,y,sm?.02:ql===2?.4:.72,fast,1+Math.random()*(sm?.2:.75),'n');if(r.na)r.hy=1.02;
  const n=sm?10:6;for(let i=0;i<n;i++)r.fx.push({t:0,l:.28,x:bx,y,a:i/n*TAU,c:sm?SUN:'#fff',z:sm?1.3:.9});r.fx.push({t:0,l:.32,x:bx,y,rg:1,c:sm?SUN:'#fff',z:sm?1.3:.8})}
 function press(){if(!open||!r||r.end)return;
  if(r.ph==='wait'){if(!r.srv&&r.w<.55){tip();mine(1);r.rally=1}return}
  if(r.ph!=='in')return;if(r.cool>0){r.cool=.38;return}const d=r.b-r.D,g=d-.7;
  if(r.dec){if(Math.abs(d)<=.2){r.sm=0;const[jx,jy]=ball();tone(120,0,.3,'sawtooth',.08,50);for(let i=0;i<10;i++)r.fx.push({t:0,l:.4,x:jx,y:jy,a:i/10*TAU,c:DC[r.dec],z:1.3});r.splat=true;point(false,T.trap)}else if(d<0)whiff();return}
  if(Math.abs(d)<=.145)hit(Math.abs(d)<.045?2:Math.abs(d)<.1?1:0);
  else if(Math.abs(g)<=.12){const x=r.cm;r.weak=false;r.sup=false;mine(3);add(150,T.glass,{x});ding()}
  else whiff(d)}
 const whiff=d=>{r.sm=0;r.cool=.38;tone(260,0,.09,'sine',.05,160);if(d!=null)say(d<0||(d>.145&&d<.55)?T.early:T.late,{bad:1})};
 // k: 0 рано (удар слабый, но мяч в игре), 1 хорошо, 2 идеально
 function hit(k){const hi=r.kind==='high',x=r.cm,b=(r.rally>>1)*10;r.weak=k===0;r.sup=r.pow>=1&&k>0;const sup=r.sup;mine(sup?5:hi&&k?(k===2?5:4):k===2?2:1);
  sup?add(300,T.sup,{x}):add((hi&&k?(k===2?250:150):[30,60,100][k])+b,hi&&k?T.smash:k===2?T.perf:k?'':T.weak,{x});if(k)ding()}
 function oppHit(again){r.so=0;pock(360);if(!again)r.rally++;const hard=r.q===1?.1:r.q===3?.05:0,hx=again?LC-r.ox-.45:LC-r.cm,z=Math.random(),hi=r.rally>1&&z<(r.q===2?.36:.2),sh=!hi&&z>.62;r.ok='n';r.fx.push({t:0,l:.35,x:hx,y:again?HY:r.hy,rg:1,c:'#fff',z:.7});if(r.rally>5&&r.rally%4===2&&!r.na){say(T.rl+' '+r.rally,{x:NET});roar(.05,.7)}
    const D=Math.max(.6,1.04-r.rally*.045-r.me*.07+(Math.random()-.5)*.12),at=!again&&r.na;r.atk=false;const dec=!again&&!at&&r.rally>1&&r.t-r.dt>3&&Math.random()<.34;
    if(dec){r.dt=r.t;shoot(-1,hx,HY,.8,D+.06,1+Math.random()*.4,'n');r.dec=1+(Math.random()*4|0);return}
    if(at){r.atk=true;r.ok='s';whoosh();say(T.atk,{bad:1,x:hx});shoot(-1,hx,1.02,.03,.62-r.me*.04,1.02+Math.random()*.3,'n')}
    else hi?shoot(-1,hx,HY,.85,Math.max(1,D+.15),1+Math.random()*.5,'high'):shoot(-1,hx,HY,.75,sh?D*.95:D,sh?1.5+Math.random()*.3:.98+Math.random()*.25,'n')}
 function point(m,txt){r.last=ball();r.ph='dead';r.w=1.05;r.mt=r.ot=ME;roar(m?.13:.07,1.1);r.win=m;m?r.me++:r.op++;score();if(m){add(500,T.point,{x:r.mx+.3});fan()}else{say(txt||T.lost.replace('{n}',r.who),{bad:1,x:CO-.35});sad()}
  if(r.me>=WIN||r.op>=WIN){r.end=.01;tip();if(r.me>r.op){add(1500+(WIN-r.op)*400,T.match,{x:CM});if(!still)for(let i=0;i<70;i++)r.fx.push({t:0,l:1.6+Math.random()*1.2,cf:1,X:Math.random()*W,Y:H*.2,vx:(Math.random()-.5)*120,vy:-Math.random()*120,s:5+Math.random()*6,c:[PINK,SUN,'#fff',BLUE][i%4]})}}}
 const go=(k,v,t,dt)=>{const o=r[k];r[k]=o+cl((r[t]==null?ME:r[t])-o,-2.9*dt,2.9*dt);const w=(r[k]-o)/Math.max(dt,.001);r[v]+=(w-r[v])*Math.min(1,dt*14);const p=k==='mx'?'mr':'or';r[p]+=r[v]*dt*8.5;if(Math.abs(r[v])>1.6&&!still&&Math.random()<dt*22)r.fx.push({t:0,l:.35,x:k==='mx'?r[k]-.05:LC-r[k]+.05,y:.03,ds:1,c:'#ffffff'})};
 function step(dt){if(r.old&&(r.old.b+=dt)>r.old.D+1.3)r.old=null;go('mx','mv','mt',dt);go('ox','ov','ot',dt);r.t+=dt;r.sm+=dt;r.so+=dt;r.cool=Math.max(0,r.cool-dt);r.pop=r.pop.filter(p=>(p.t+=dt)<1.05);r.fx=r.fx.filter(f=>(f.t+=dt)<f.l);
  if(r.end){r.end+=dt;if(r.end>2&&res.hidden)result();cam(dt);return}
  if(r.ph==='wait'){r.w-=dt;if(r.srv){if(r.w<=0){r.so=0;r.ok='n';r.atk=r.buf=false;pock(380);r.rally=0;shoot(-1,...ball(),.8,1.3,CM,'n')}}else if(r.w<.55&&!r.srvd){r.srvd=true;tip(T.srv,T.srvh)}}
  else if(r.ph==='dead'){r.w-=dt;if(r.w<=0){r.ph='wait';r.srv=r.win?0:1;r.w=r.srv?.75:.6;r.rally=0;r.splat=false;r.dec=0;if(r.me===WIN-1||r.op===WIN-1)say(T.mb,{x:r.srv?LC-r.ox-.3:r.mx+.3})}}
  else if(r.ph==='again'){r.w-=dt;if(r.w<=0)oppHit(true)}
  else{r.b+=dt;if(r.ph==='in'&&r.dec&&r.b>=r.D+.2){r.old={k:r.dec,b:r.b,D:r.D,x0:r.x0,cm:r.cm,hy:r.hy,y0:r.y0,pk:r.pk,kind:r.kind};r.dec=0;r.ph='again';r.w=.7;r.mt=r.ot=ME;add(150,T.dodge);ding();cam(dt);return}const tb=r.D*.68;if(!r.bn&&r.kind!=='high'&&r.b>=tb){r.bn=true;bump();{const p=ball();r.fx.push({t:0,l:.3,x:p[0],y:.02,fl:1,c:'#fff'})}if(r.ph==='in'&&r.me+r.op>0||r.rally>1)tip()}if(!r.gl&&r.b>=r.D+.3){r.gl=true;glassS()}
   if(r.ph==='out'){if(!r.miss&&r.b>=r.D){const ov=r.b-r.D;oppHit(false);r.b=ov}else if(r.miss){if(r.so>.6&&r.b>=r.D-.02&&r.b<r.D+.1){r.so=0;r.ok='n'}if(r.b>=r.D+1.05)point(true)}}
   else if(r.b>=r.D+1.05)point(false);
   if(r.ph==='in'&&!r.dec&&!r.tg&&r.b>r.D+.17){r.tg=true;tip(T.gl,T.glh)}}
  cam(dt)}
 function cam(dt){const vw=W/h;if(vw>LC+.3){r.cam=(LC-vw)/2;return}let bx=r.ph==='again'&&r.w>.42?r.mx+.3:ball()[0];if(r.ph==='in'||r.ph==='out'){const p=path(Math.min(r.D,r.b+.3),r.D);bx=r.ph==='in'?p[0]:LC-p[0]}if(r.end||r.ph==='dead')bx=r.win?r.mx+.3:LC-r.ox-.3;const t=cl(bx-vw/2,-.18,LC+.18-vw);if(r.cam==null){r.cam=t;r.cv=0}else{r.cv+=(100*(t-r.cam)-20*r.cv)*dt;r.cv=cl(r.cv,-5.5,5.5);r.cam+=r.cv*dt}}
 function result(){const w=r.me>r.op;if(r.pts>get('px-p')){put('px-p',r.pts);r.nb=1}SP.board&&SP.board.add('padel',r.pts);q('.px-ttl').textContent=(w?T.w:T.l)+' '+T.vs+': '+r.who;q('.hy-big').textContent=r.me+':'+r.op;q('.hy-sub').textContent=T.pts.replace('{p}',r.pts)+' '+(r.nb?T.rec:T.best.replace('{b}',get('px-p')));root.querySelectorAll('.shr').forEach(e=>e.dataset.x=T.share.replace('{p}',r.pts));res.hidden=false;q('.hy-res .btn').focus({preventScroll:true})}
 // ---------- рисунок
 const R=(x,y,w,H2,rad,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,H2,rad);c.fill()},L=(x1,y1,x2,y2,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()},O=(x,y,a,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,a),0,TAU);c.fill()},P=(p,col)=>{c.fillStyle=col;c.beginPath();p.forEach((a,i)=>i?c.lineTo(...a):c.moveTo(...a));c.closePath();c.fill()},G=(y1,y2,...s)=>{const g=c.createLinearGradient(0,y1,0,y2);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
 const X=x=>(x-r.cx)*h,Y=y=>gy-y*h,bgi=(root.closest('.view')||document).querySelector('.g-bg');
 const FANS=[[.55,SP.KITS[1],1],[1.15,SP.KITS[2],2],[1.62,SP.KITS[3],3],[2.75,SP.KITS[4],4],[3.2,SP.KITS[5],5],[3.85,SP.KITS[0],6]].filter(f=>f[1]);
 const dep=()=>Math.max(h*.34,Math.min(h*.72,(H-gy)*.52));
 // неподвижное рисуем один раз: корт и клетка едут готовой картинкой
 const PAD=1.5,bake=fn=>{const o=c,x=r.cx,k=document.createElement('canvas');k.width=Math.ceil((LC+PAD*2)*h*DP);const y0=Math.max(0,Math.floor(gy-h*2.6)),y1=Math.min(H,Math.ceil(gy+dep()+4));k.Y=y0;k.height=Math.ceil((y1-y0)*DP);c=k.getContext('2d');c.scale(DP,DP);c.translate(0,-y0);r.cx=-PAD;fn();c=o;r.cx=x;return k},lay=k=>{const x=X(-PAD),sx=Math.max(0,-x),w=Math.min(W,k.width/DP-sx);c.drawImage(k,Math.round(sx*DP),0,Math.round(w*DP),k.height,x+sx,k.Y,Math.round(w*DP)/DP,k.height/DP)};
 function court(){c.fillStyle=G(0,gy,'#60a9dc','#a5b6de','#f3d7de');c.fillRect(0,0,W,H);const hi=Math.max(h*3.1,W/2.6),wi=hi*2.32;if(bgi&&bgi.complete&&bgi.naturalWidth){const y=gy-h*.2-hi*.86,x=W/2-wi*.5-(r.cx+W/h/2-NET)*h*.35;if(!bgc||bgc._h!==hi){bgc=document.createElement('canvas');const d=Math.min(2,devicePixelRatio||1);bgc.width=Math.min(4000,wi*d);bgc.height=bgc.width*hi/wi;bgc.getContext('2d').drawImage(bgi,0,0,bgc.width,bgc.height);bgc._h=hi}c.drawImage(bgc,x,y,wi,hi);c.fillStyle=G(y-1,y+hi*.3,'#7fa9d8','#7fa9d8','#7fa9d880','#7fa9d800');c.fillRect(0,y-1,W,hi*.3);c.fillStyle=G(0,y+1,'#60a9dc','#7fa9d8');c.fillRect(0,0,W,Math.max(0,y+1))}
  const bk=gy-h*.2,fr=gy+dep(),sk=.24*dep()/(h*.34),F=x=>X(x)+(X(x)-X(NET))*sk;
  c.fillStyle=G(bk,H,'#1f5cae','#184a92','#123c7c');c.fillRect(0,bk,W,H-bk);lay(LA=LA||bake(()=>{P([[X(0),bk],[X(LC),bk],[F(LC),fr],[F(0),fr]],'#3f8fe0');P([[X(0),bk],[X(LC),bk],[X(LC)+(F(LC)-X(LC))*.3,bk+(fr-bk)*.3],[X(0)+(F(0)-X(0))*.3,bk+(fr-bk)*.3]],'#3a84d2');
  const ln=(x)=>L(X(x),bk,F(x),fr,h*.02,'#ffffff');ln(NET-1.45);ln(NET+1.45);L(X(NET-1.45)+(F(NET-1.45)-X(NET-1.45))*.45,mix(bk,fr,.45),X(NET+1.45)+(F(NET+1.45)-X(NET+1.45))*.45,mix(bk,fr,.45),h*.014,'#ffffff')}));
  const hot=r.ph==='dead'||r.end||r.rally>5;const fh=h*.8,fw=fh*1.1,ft=fh*1.4,one=i=>{const[,k,n]=FANS[i];let s=fan6[i];if(!s){s=fan6[i]=document.createElement('canvas');s.width=Math.ceil(fw*DP);s.height=Math.ceil((ft+6)*DP)}const o=c;c=s.getContext('2d');c.setTransform(DP,0,0,DP,0,0);c.clearRect(0,0,fw+2,ft+8);c.translate(fw/2,ft);if(i%2)c.scale(-1,1);SP.person(c,0,0,fh,0,k,hot?{cheer:1,t:r.t+n}:n%2?{wave:1,t:r.t+n}:{t:r.t+n,pose:{A:[4,6,0],B:[-5,6,0],lean:0,near:[.3,1.9],far:[.4,2]}});c=o};
  if(fan6.length<FANS.length)FANS.forEach((f,i)=>one(i));else if(!still)one(fi=(fi+1)%FANS.length);
  FANS.forEach(([fx,,n],i)=>{const x=X(fx),s=fan6[i];if(x<-h||x>W+h)return;c.drawImage(s,x-fw/2,bk+h*.05-(hot&&!still?Math.abs(Math.sin(r.t*8+n))*h*.07:0)-ft,s.width/DP,s.height/DP)});
  lay(LB=LB||bake(()=>{
  {const g=c.createRadialGradient(X(.6),gy-h*1.35,0,X(.6),gy-h*1.35,h*1.5);g.addColorStop(0,'#ffd9a266');g.addColorStop(1,'#ffd9a200');c.fillStyle=g;c.fillRect(X(-.9),gy-h*2.6,h*3,h*2.4)}
  // воздух за стеклом
  c.fillStyle=G(gy-h*2.2,gy-h*.2,'#dcecfa00','#dcecfa60','#dcecfa70');c.fillRect(X(-PAD),gy-h*2.2,(LC+PAD*2)*h,h*2);
  // задняя стенка: стекло и сетка
  const gh=1.25*h,mh=.42*h;c.fillStyle='#bcdcf394';c.fillRect(X(0),bk-gh,LC*h,gh);for(let i=0;i<6;i++){const x=X(i*LC/6);P([[x+h*.12,bk-gh],[x+h*.3,bk-gh],[x+h*.08,bk],[x-h*.02+h*.02,bk],[x,bk-gh*.5]],'#ffffff20')}
  c.strokeStyle='#ffffff55';c.lineWidth=1;c.beginPath();for(let x=X(0);x<=X(LC)+1;x+=h*.075){c.moveTo(x,bk-gh-mh);c.lineTo(x,bk-gh)}for(let y=bk-gh-mh;y<bk-gh;y+=h*.075){c.moveTo(X(0),y);c.lineTo(X(LC),y)}c.stroke();
  for(let i=0;i<=6;i++)R(X(i*LC/6)-h*.018,bk-gh-mh,h*.036,gh+mh,h*.01,'#123c7c');R(X(0)-h*.018,bk-gh-mh,LC*h+h*.036,h*.035,h*.01,'#123c7c');R(X(0)-h*.018,bk-gh-h*.017,LC*h+h*.036,h*.034,h*.01,'#123c7c');
  R(X(NET)-h*.62,bk-gh-mh*.88,h*1.24,h*.32,h*.05,PINK);c.fillStyle=INK;c.font=`italic 900 ${h*.27}px Sofia,Impact,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('SPORTIKI',X(NET),bk-gh-mh*.88+h*.168);
  // торцевые стёкла
  for(const e of[0,LC]){P([[X(e),bk-gh],[F(e),fr-gh*1.12],[F(e),fr],[X(e),bk]],'#dff1fb55');L(F(e),fr,F(e),fr-gh*1.12-mh,h*.036,'#123c7c');L(X(e),bk-gh-mh,F(e),fr-gh*1.12-mh,h*.03,'#123c7c');L(X(e),bk-gh,F(e),fr-gh*1.12,h*.024,'#123c7c');P([[mix(X(e),F(e),.2),bk-gh*.9],[mix(X(e),F(e),.45),bk-gh*.88],[mix(X(e),F(e),.75),fr-gh*.35],[mix(X(e),F(e),.5),fr-gh*.35]],'#ffffff38')}}))}
 // низкое солнце: тёплый свет над горизонтом и блик, который ползёт по стеклу
 function sunny(){if(still)return;const bk=gy-h*.2,gh=1.25*h,z=(r.t*.09)%1,x=mix(-h*1.6,W+h*.6,z);if(x<X(0)||x+h*1.08>X(LC))return;P([[x+h*.5,bk-gh],[x+h*.86,bk-gh],[x+h*.36,bk],[x,bk]],'#ffffff20');P([[x+h*.98,bk-gh],[x+h*1.08,bk-gh],[x+h*.58,bk],[x+h*.48,bk]],'#ffffff1c')}
 function net(){const x=X(NET),bk=gy-h*.2,fr=gy+dep(),n=h*.46,w=h*.05*dep()/(h*.34);P([[x-w,bk-n],[x+w,fr-n*1.08],[x+w,fr],[x-w,bk]],'#0d2f6455');c.strokeStyle='#ffffff66';c.lineWidth=1;c.beginPath();for(let i=1;i<6;i++){const k=i/6;c.moveTo(x-w,bk-n*k);c.lineTo(x+w,fr-n*1.08*k)}for(let i=0;i<=4;i++){const k=i/4;c.moveTo(mix(x-w,x+w,k),mix(bk,fr,k));c.lineTo(mix(x-w,x+w,k),mix(bk-n,fr-n*1.08,k))}c.stroke();L(x-w,bk-n,x+w,fr-n*1.08,h*.045,'#ffffff');L(x-w,bk,x-w,bk-n,h*.03,INK);L(x+w,fr,x+w,fr-n*1.08,h*.036,INK)}
 const racket=col=>(k,s)=>{k.save();k.translate(0,.018*s);k.rotate(-.28);k.lineCap='round';k.strokeStyle='#ffffff';k.lineWidth=.026*s;k.beginPath();k.moveTo(0,-.012*s);k.lineTo(0,.055*s);k.stroke();k.strokeStyle=INK;k.lineWidth=.016*s;k.beginPath();k.moveTo(-.006*s,.05*s);k.lineTo(-.03*s,.092*s);k.moveTo(.006*s,.05*s);k.lineTo(.03*s,.092*s);k.stroke();k.fillStyle=INK;k.beginPath();k.ellipse(0,.158*s,.074*s,.086*s,0,0,TAU);k.fill();k.fillStyle=col;k.beginPath();k.ellipse(0,.158*s,.06*s,.072*s,0,0,TAU);k.fill();k.fillStyle='#0d0f1240';for(const[x,y]of[[0,-.03],[-.025,-.012],[.025,-.012],[0,.004],[-.025,.024],[.025,.024],[0,.036]]){k.beginPath();k.arc(x*s,(.158+y)*s,.0065*s,0,TAU);k.fill()}k.restore()};
 const junk=(k,x,y,a)=>{const s=h*.1;c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';
  if(k===1){O(0,0,s*1.05,INK);O(0,0,s*.94,'#7a4b2a');O(s*.2,-s*.2,s*.6,'#94603a');for(const[u,v]of[[-.3,-.35],[.05,-.5],[-.05,-.1]])O(u*s,v*s,s*.12,'#2f1a0d');for(let i=0;i<5;i++)L(-s*.6+i*s*.26,s*.35,-s*.5+i*s*.26,s*.62,s*.07,'#5c371d')}
  else if(k===2){c.fillStyle=INK;c.beginPath();c.ellipse(0,0,s*1.45,s*.68,0,0,TAU);c.fill();c.fillStyle='#ff6a4d';c.beginPath();c.ellipse(0,0,s*1.33,s*.56,0,0,TAU);c.fill();c.fillStyle='#ff8d74';c.beginPath();c.ellipse(-s*.1,-s*.06,s*1.0,s*.36,0,0,TAU);c.fill();L(s*.75,0,-s*.05,-s*.42,s*.17,'#ffffff');L(s*.75,0,-s*.05,s*.42,s*.17,'#ffffff')}
  else if(k===3){for(let i=-2;i<=2;i++){c.save();c.translate(0,-s*.75);c.rotate(i*.42);c.fillStyle=i%2?'#1f7a63':'#2d9a6c';c.beginPath();c.moveTo(-s*.2,0);c.quadraticCurveTo(-s*.1,-s*.8,0,-s*1.05);c.quadraticCurveTo(s*.1,-s*.8,s*.2,0);c.fill();c.restore()}c.fillStyle=INK;c.beginPath();c.ellipse(0,s*.15,s*.8,s*1.02,0,0,TAU);c.fill();c.fillStyle='#f0b429';c.beginPath();c.ellipse(0,s*.15,s*.7,s*.92,0,0,TAU);c.fill();c.save();c.clip();for(let i=-4;i<5;i++){L(-s+i*s*.36,-s,s+i*s*.36,s*1.3,s*.06,'#c98512');L(s+i*s*.36,-s,-s+i*s*.36,s*1.3,s*.06,'#c98512')}c.restore()}
  else{for(const e of[-1,1]){for(let i=0;i<3;i++)L(e*s*.6,s*(.05+i*.2),e*s*1.25,s*(.3+i*.28),s*.13,'#b52f18');L(e*s*.7,-s*.2,e*s*1.05,-s*.65,s*.18,'#d63f22');O(e*s*1.12,-s*.82,s*.36,'#f0593a');P([[e*s*1.12,-s*.8],[e*s*1.0,-s*1.25],[e*s*1.35,-s*1.2]],'#dcecf8');L(e*s*.28,-s*.4,e*s*.3,-s*.8,s*.1,'#d63f22')}c.fillStyle=INK;c.beginPath();c.ellipse(0,0,s*.98,s*.68,0,0,TAU);c.fill();c.fillStyle='#f0593a';c.beginPath();c.ellipse(0,0,s*.87,s*.57,0,0,TAU);c.fill();for(const e of[-1,1]){O(e*s*.3,-s*.85,s*.2,'#fff');O(e*s*.33,-s*.85,s*.1,INK)}c.strokeStyle='#8c2410';c.lineWidth=s*.09;c.beginPath();c.arc(0,s*.02,s*.3,.3,Math.PI-.3);c.stroke()}
  c.restore()};
 const RM=racket(SUN),RO=racket(PINK),A0=[.55,1.75],A1=[-1.1,-.3],A2=[1.15,1.5],A3=[2.1,2.75],m2=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
 const S1=[3.2,4.3],S2=[2.55,2.75],S3=[.9,.55];
 const swing=(s,k,m,hi)=>{const B=m==='s'?[S1,S2,S3]:[A1,A2,A3];return s<.05?m2(B[0],B[1],s/.05):s<.2?m2(B[1],B[2],(s-.05)/.15):s<.5?m2(B[2],A0,(s-.2)/.3):m2(A0,hi?S1:A1,k)};
 // силуэты для теней: за кадр обновляем один из двух
 const SH=[null,null];let sq=0;const shd=(i,fn)=>{if(!i)sq^=1;return!SH[i]||sq===i||SH[i].h0!==h?SH[i]=SP.sil('p'+i,h,.35,fn):SH[i]};
 function pl(x,kit,s,k,rk,mir,o,v,ph,m,hi){const b=Math.sin(r.t*8+(mir?2:0))*4,lu=s<.3?1-s/.3:0,run=cl(Math.abs(v)/1.5,0,1),jump=(m==='s'&&s<.42?Math.sin(cl((s+.12)/.54,0,1)*Math.PI)*.2:0)+(hi&&s>.5?Math.max(0,k-.55)/.45*.13:0),q=ph,g=u=>[mix(27,30*Math.sin(u)+14,run),mix(38,18+62*Math.max(0,Math.cos(u)),run),-20*run*Math.max(0,-Math.sin(u))];
  c0.fillStyle='#0d0f1240';c0.beginPath();c0.ellipse(X(x),gy+h*.012,h*.23*(1-jump),h*.032,0,0,TAU);c0.fill();c.save();c.translate(X(x),gy-jump*h);if(mir)c.scale(-1,1);
  if(o==='win'){c.translate(0,still?0:-Math.abs(Math.sin(r.t*7))*h*.09);SP.person(c,0,0,h,0,kit,{cheer:1,t:r.t})}else{const A=g(q),B=g(q+Math.PI);if(run<1){B[0]=mix(-13-b,B[0],run);B[1]=mix(24+b*2,B[1],run)}A[0]+=lu*14+b*(1-run);A[1]+=lu*10;B[0]-=lu*10;if(jump>.03){A[0]=52;A[1]=88;B[0]=-22;B[1]=58}
   const po={t:r.t,pose:{A,B,lean:o==='sad'?.36:.13+lu*.16+cl(v,-2,2)*.07-(hi&&s>.5?k*.2:0),near:o==='sad'?[.25,.4]:swing(s,k,m,hi),far:o==='sad'?[.2,.35]:hi&&s>.5?m2([.3,2.3],[2.2,2.75],k):[.3-lu*.9+Math.sin(r.t*8)*.05,2.3-lu*1.3-k*.25],hold:rk,open:1}};c0.save();c0.translate(X(x),gy-jump*h);if(mir)c0.scale(-1,1);SP.lay(c0,shd(mir?1:0,z=>SP.person(z,0,0,h,0,kit,po)),0,jump*h+h*.012,h,mir?.42:-.42,.3,.3*(1-jump*1.5));c0.restore();SP.person(c,0,0,h,0,kit,po)}c.restore()}
 const plc=(key,x,...a)=>X(x)>-h&&X(x)<W+h&&SP.cut(key,c0,Math.ceil(h*2),gy-h*1.75,gy+h*.12,DP,z=>{c=z;pl(x,...a);c=c0},Math.max(1.5,h*.013),'#ffffff',.95,X(x)-h);
 function draw(){c.save();r.cx=Math.round(r.cam*h*DP)/(h*DP);court();sunny();const on=r.ph==='in'||r.ph==='out',ap=(r.ph==='in')?cl(1-(r.D-r.b)/.6,0,1):0,ao=r.ph==='out'?cl(1-(r.D-r.b)/.5,0,1):0,dead=r.ph==='dead'||r.end;
  if(!dead&&r.t<3||r.ph==='wait'){for(const[x,n]of[[r.mx,SP.name],[LC-r.ox,r.who]]){if(!n)continue;c.font=`700 ${Math.max(13,h*.085)}px Onest,sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(n).width+18;R(X(x)-w/2,gy-h*1.24,w,h*.16+6,99,'#fff');c.fillStyle=INK;c.fillText(n,X(x),gy-h*1.24+h*.08+3.5)}}
  plc('po',LC-r.ox,r.kit,r.so,r.srv&&r.ph==='wait'?.6:ao,RO,true,dead?(r.win?'sad':'win'):0,r.ov,r.or,r.ok,false);net();
  const[bx,by]=ball(),br=h*.066,sq=(r.ph==='in'||r.ph==='out')&&r.kind!=='high'?cl(1-Math.abs(r.b-r.D*.68)/.055,0,1):0;c.fillStyle='#0d0f1240';c.beginPath();c.ellipse(X(bx),gy+h*.012,br*(1.25-by*.4),br*.4,0,0,TAU);c.fill();
  // куда упадёт мяч и как долетит до ракетки
  if(r.ph==='in'&&r.b<r.D){const tb=r.D*.68,col=r.atk?'255,59,92':'255,255,255';if(r.kind!=='high'){const lx=X(Math.min(r.cm+.52,NET-.12)),k=cl(r.b/tb,0,1);if(k<1){c.strokeStyle=`rgba(${col},.95)`;c.lineWidth=h*.022;c.beginPath();c.ellipse(lx,gy+h*.012,h*.1,h*.034,0,0,TAU);c.stroke();c.lineWidth=h*.014;c.beginPath();c.ellipse(lx,gy+h*.012,h*(.1+(1-k)*.22),h*(.034+(1-k)*.075),0,0,TAU);c.stroke()}}
   for(let q=Math.ceil(r.b/.032)*.032;q<r.D-.03;q+=.032){const p=path(q,r.D);c.fillStyle=`rgba(${col},${.95-(q-r.b)*.35})`;c.beginPath();c.arc(X(p[0]),Y(p[1]),h*.019,0,TAU);c.fill()}}
  // кольцо тайминга
  if(r.ph==='in'){const u=r.D-r.b,g=r.D+.7-r.b;let fade=1;const ring=(d,y,col)=>{const w=h*(.105+Math.max(0,d)*.62);c.globalAlpha=cl(1.5-d*1.8,0,1)*fade;c.strokeStyle='#ffffff';c.lineWidth=h*.034;c.beginPath();c.arc(X(r.cm),Y(y),h*.105,0,TAU);c.stroke();c.strokeStyle=col;c.lineWidth=h*.026;c.beginPath();c.arc(X(r.cm),Y(y),w,0,TAU);c.stroke();c.globalAlpha=1};if(r.dec?u>0:u>-.17)ring(u,r.hy,r.atk?'#ff3b5c':u<.2?PINK:INK);else if(!r.dec&&g>-.17){fade=cl((-.17-u)/.12,0,1);ring(g,.42,SUN)}}
  plc('pm',r.mx,SP.me,r.sm,!r.srv&&r.ph==='wait'?.6:ap,RM,false,dead?(r.win?'win':'sad'):0,r.mv,r.mr,r.mk,r.ph==='in'&&r.kind==='high'&&r.b<r.D+.17);
  if(on){const fast=r.ph==='out'?r.q>1&&r.q!==3:r.atk,col=r.ph==='in'&&r.atk?'255,59,92':fast?(r.sup?'255,120,30':r.q>3?'255,190,40':'255,120,175'):'255,255,255',len=Math.min(r.b,fast?.17:.13),N=9,pt=i=>{const p=path(r.b-len*(1-i/N),r.D);return[X(r.ph==='out'?LC-p[0]:p[0]),Y(p[1])]};c.fillStyle=`rgba(${col},${fast?.75:.45})`;c.beginPath();let a=pt(0);for(let i=1;i<=N;i++){const p=pt(i),dx=p[0]-a[0],dy=p[1]-a[1],l=Math.hypot(dx,dy)||1,w0=br*.92*(i-1)/N,w1=br*.92*i/N,nx=-dy/l,ny=dx/l;c.moveTo(a[0]+nx*w0,a[1]+ny*w0);c.lineTo(a[0]-nx*w0,a[1]-ny*w0);c.lineTo(p[0]-nx*w1,p[1]-ny*w1);c.lineTo(p[0]+nx*w1,p[1]+ny*w1);c.closePath();c.moveTo(p[0]+w1,p[1]);c.arc(p[0],p[1],w1,0,TAU);a=p}c.fill()}
  if(r.old){const o=r.old,p=path(o.b,o.D,o);c.globalAlpha=cl((o.D+1.3-o.b)/.35,0,1);junk(o.k,X(p[0]),Y(Math.max(p[1],.09)),o.k===4?Math.sin(o.b*9)*.35:-Math.min(o.b,o.D+.7)*7);c.globalAlpha=1}
  if(r.dec)junk(r.dec,X(bx),Y(by),r.dec===4?Math.sin(r.b*9)*.35:-r.b*7);else if(!r.splat||r.ph!=='dead'){c.save();c.translate(X(bx),Y(by)+br*.3*sq);c.scale(1+.3*sq,1-.34*sq);O(0,0,br*1.16,INK);O(0,0,br,'#e4f03c');c.translate(-X(bx),-Y(by));c.strokeStyle='#ffffff';c.lineWidth=br*.2;c.beginPath();c.arc(X(bx)-br*.9,Y(by),br*.95,-.75,.75);c.stroke();c.restore()}
  r.fx.forEach(f=>{const k=f.t/f.l;if(f.cf){c.save();c.translate(f.X+f.vx*f.t,f.Y+f.vy*f.t+190*f.t*f.t);c.rotate(f.t*6+f.s);c.fillStyle=f.c;c.fillRect(-f.s/2,-f.s/3,f.s,f.s*.66*Math.abs(Math.cos(f.t*8)));c.restore()}else if(f.ds){c.globalAlpha=(1-k)*.55;O(X(f.x)-h*.05*k,Y(f.y+k*.05),h*(.018+k*.04),'#fff');c.globalAlpha=1}else if(f.fl){c.globalAlpha=1-k;c.strokeStyle='#fff';c.lineWidth=h*.022*(1-k)+1;c.beginPath();c.ellipse(X(f.x),gy+h*.012,h*(.09+k*.22),h*(.03+k*.075),0,0,TAU);c.stroke();c.globalAlpha=1}else if(f.rg){c.globalAlpha=1-k;c.strokeStyle=f.c;c.lineWidth=h*.03*(1-k)+1;c.beginPath();c.arc(X(f.x),Y(f.y),h*(.06+k*.3*f.z),0,TAU);c.stroke();c.globalAlpha=1}else{const d=h*(.1+k*.16)*(f.z||1),e=h*(.13+k*.24)*(f.z||1);c.globalAlpha=1-k;L(X(f.x)+Math.cos(f.a)*d,Y(f.y)+Math.sin(f.a)*d,X(f.x)+Math.cos(f.a)*e,Y(f.y)+Math.sin(f.a)*e,h*.022,f.c);c.globalAlpha=1}});
  c.restore();if(!r.end){const w=Math.min(W*.76,400),k=24,x=(W-w)/2,y=H-(H<480?38:84),full=r.pow>=1,n=Math.round(r.pow*5),pu=full&&!still?.5+.5*Math.sin(r.t*9):0,gp=6,cw=(w-gp*4)/5,jb=cl(1-(r.t-(r.pt||-9))/.3,0,1);
   R(x-8-pu*3,y-8-pu*3,w+16+pu*6,k+16+pu*6,18,full?SUN:'#ffffff');for(let i=0;i<5;i++){const on=i<n,z=on&&i>=n-2?jb*3:0;R(x+i*(cw+gp)-z,y-z,cw+z*2,k+z*2,9,on?(full?'#ff7a1a':PINK):'#d5e0ec');if(on){const bx=x+i*(cw+gp)+cw/2,by=y+k/2;P([[bx+3,by-9],[bx-6,by+2],[bx-1,by+2],[bx-3,by+9],[bx+6,by-2],[bx+1,by-2]],full?'#fff':INK)}}
   if(H>=480){c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='italic 900 25px Sofia,Impact,sans-serif';c.fillText(full?T.supr:T.supn,W/2,y-27);c.font='600 13px Onest,sans-serif';c.fillText(full?T.supg:T.supl,W/2,y+k+23)}
   if(full){const fx=X(r.mx)+h*.0;c.globalAlpha=.35+.25*pu;c.strokeStyle='#ff7a1a';c.lineWidth=h*.02;c.beginPath();c.ellipse(fx,gy+h*.012,h*(.27+pu*.04),h*(.05+pu*.01),0,0,TAU);c.stroke();c.globalAlpha=1}}
  const p=r.pop[0];if(p){let fs=Math.min(h*.2,W*.085)*(.7+.3*Math.min(1,p.t*8));c.globalAlpha=Math.min(1,p.t*10+.2)*(1-Math.max(0,p.t-.7)/.35);c.font=`italic 900 ${fs}px Sofia,Impact,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=fs*.24;c.strokeStyle='#fff';const y=H<480?82:Math.max(gy-h*2.06,112);c.strokeText(p.s,W/2,y);c.fillStyle=p.bad?'#e5304f':INK;c.fillText(p.s,W/2,y);c.globalAlpha=1}}
 const loop=n=>{if(!open)return;const dt=Math.min(.05,(n-last)/1000);SP.tick(n-last);last=n;if(!document.hidden){step(dt);draw()}raf=requestAnimationFrame(loop)};
 function start(){const A=window.AudioContext||window.webkitAudioContext;if(A)try{ac=ac||new A();ac.resume()}catch(e){}mute=get('mute')===1;sup();root.hidden=false;HTML.classList.add('gaming','g-px');res.hidden=true;open=true;size();r=fresh();cam(0);r.cx=r.cam;score();elP.textContent=0;rows[0].firstChild.textContent=SP.name;rows[1].firstChild.textContent=r.who;tip(T.how,T.howh);last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 function exit(){open=false;cancelAnimationFrame(raf);root.hidden=true;HTML.classList.remove('gaming','g-px')}
 cv.addEventListener('pointerdown',e=>{e.preventDefault();press()});cv.addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('keydown',e=>{if(!open||document.querySelector('.brd.on'))return;if(e.code==='Escape'){back();return}if(e.code==='Space'&&res.hidden){e.preventDefault();if(!e.repeat)press()}});addEventListener('resize',()=>{if(open)size()});
 const back=()=>{exit();const g=(root.closest('.view')||document).querySelector('.game');g&&window.SPKopen&&window.SPKopen(g)};
 q('.hy-x').onclick=back;q('.hy-games').onclick=back;q('.hy-again').onclick=start;
 root.padel={start,exit,step,draw,press,ball,get r(){return r}}})})();

// Йога: пять поз на рассвете. Держишь палец слева или справа и ловишь баланс. Пока стоишь ровно, поднимается солнце.
(()=>{'use strict';const SP=window.SPK;if(!SP)return;
const TAU=Math.PI*2,INK='#0d0f12',PINK='#ff9cc2',BLUE='#60a9dc',SUN='#ffd23f',cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),HTML=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const get=k=>{try{return+localStorage.getItem('sportiki-'+k)||0}catch(e){return 0}},put=(k,v)=>{try{localStorage.setItem('sportiki-'+k,v)}catch(e){}};
const hex=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),mc=(a,b,t)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],t))).join()})`};
// A, B: бедро, колено, стопа; near, far: руки; top: куда садится чайка
const N={A:[2,4,0],B:[-3,2,0],lean:0,near:[.12,.25],far:[-.05,.1],hip:.5,flip:0};
const POSES=[
 {A:[76,152,-20],B:[0,0,0],lean:0,near:[2.95,3.3],far:[2.75,3.2],top:[.03,1.06],s:1,k:1.3,need:4},
 {A:[66,78,0],B:[62,74,0],lean:.5,near:[2.55,2.55],far:[2.4,2.4],top:[.3,.9],s:1,k:2.5,need:4.5},
 {A:[-88,2,-60],B:[0,0,0],lean:1.36,near:[1.16,1.2],far:[1.05,1.12],top:[-.3,.56],s:-1,k:3.5,need:5},
 {A:[-78,115,-150],B:[0,0,0],lean:.36,near:[-1.32,-1.32],far:[2.0,2.0],top:[.31,.9],s:1,k:4.4,need:5},
 {A:[186,6,-160],B:[176,0,-160],lean:3.14,near:[0,0],far:[.08,.05],hip:.565,flip:1,top:[.02,1.08],s:1,k:5.4,need:5.5}];
const blend=(p,t)=>{const m=(a,b)=>a.map((v,i)=>mix(v,b[i],t)),o={A:m(N.A,p.A),B:m(N.B,p.B),lean:mix(0,p.lean,t),near:m(N.near,p.near),far:m(N.far,p.far),bare:1,open:1};if(p.hip){o.hip=mix(.5,p.hip,t);o.flip=t}return o};
const D=180/Math.PI,ik=(x,y,a,b,s)=>{const d=cl(Math.hypot(x,y),.02,a+b-.0005),g=Math.atan2(x,y),k=Math.acos(cl((a*a+d*d-b*b)/(2*a*d),-1,1)),u=g+s*k;return[u,Math.atan2(x-Math.sin(u)*a,y-Math.cos(u)*a)]};
const sm=(t,a,b)=>ease(cl((t-a)/(b-a),0,1));
function kick(t){const L0=2.15,q=sm(t,.04,.36),z=sm(t,.44,.9),lean=mix(L0*q,Math.PI,z),sh=[mix(.01,0,z),mix(.297,.303,z)],h2=q<1?[-.21*sm(t,0,.16),mix(.5,sh[1]-Math.cos(L0)*.262,q)]:[sh[0]-Math.sin(lean)*.262,sh[1]-Math.cos(lean)*.262];
 const sx=h2[0]+Math.sin(lean)*.262,sy=h2[1]+Math.cos(lean)*.262,arm=dx=>ik(dx-sx,sy-.031,.142,.13,-1),rest=N.near,go=sm(t,.06,.34),[n1,n2]=arm(0),[f1,f2]=arm(.03),near=[mix(rest[0],n1,go),mix(rest[1],n2,go)],far=[mix(N.far[0],f1,go),mix(N.far[1],f2,go)];
 const st=dx=>{const[u,v]=ik(dx-h2[0],h2[1]-.036,.232,.232,1);return[u*D,(u-v)*D,0]},fx=-.21*sm(t,0,.16),gA=st(fx+.03),gB=st(fx-.03),a=sm(t,.4,.8),b=sm(t,.52,.97),lift=Math.sin(sm(t,0,.16)*Math.PI)*8;
 const A=[mix(gA[0]+lift,-174,a),mix(gA[1]+lift,6,a)+Math.sin(a*Math.PI)*18,mix(0,-160,a)],B=[mix(gB[0],-184,b),mix(gB[1],0,b)+Math.sin(b*Math.PI)*46,mix(0,-160,b)];
 return{A,B,lean,near,far,hip:h2[1],dx:h2[0],flip:sm(lean,.7,2.5),bare:1,open:1}}
const at=(i,t)=>i===4?kick(cl(t,0,1)):blend(POSES[i],ease(cl(t,0,1)));
document.querySelectorAll('.hyx.yg').forEach(root=>{
 const q=s=>root.querySelector(s),cv=q('canvas'),c0=cv.getContext('2d'),T=JSON.parse(root.dataset.t),pips=[...root.querySelectorAll('.hy-pips li')],lives=[...root.querySelectorAll('.yg-h svg')],elP=q('.hy-pts'),hint=q('.hy-hint'),hb=q('.hy-hint b'),hs=q('.hy-hint span'),res=q('.hy-res'),snd=q('.snd');
 let c=c0,DP=1,W=0,H=0,h=0,gy=0,hz=0,S={},r=null,raf=0,last=0,open=false,ac=null,mute=get('mute')===1,u=0;const held=new Map(),keys=new Set();
 const size=()=>{W=root.clientWidth;H=root.clientHeight;const d=DP=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0);const low=H<480;h=Math.min(H*(low?.5:.35),W*.64,330);gy=H*(low?.77:.7);hz=gy-h*(low?.34:.4);
  const a=SP.art();S={palm:a.sprite(h*1.7,h*1.75,d,a.palm,0),palm2:a.sprite(h*1.5,h*1.55,d,a.palm,1),hills:a.sprite(h*3.6,h*.55,d,a.hills,0),c1:a.sprite(h*1.1,h*.4,d,a.cloud,1),c2:a.sprite(h*.8,h*.3,d,a.cloud,2),boat:a.sprite(h*.34,h*.24,d,a.trawler,0),sc:a.sprite(h*.8,h*.5,d,a.scooter,0),non:a.nonla,bask:a.sprite(h*.26,h*.22,d,a.basket,0),umb:a.sprite(h*.85,h*.75,d,a.umbrella,0),crab:a.crab}};
 const tone=(f,at,d,type='sine',v=.07,f2)=>{if(!ac||mute)return;try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}};
 let nb=null;const wind=(v=.07,d=1.2)=>{if(!ac||mute)return;try{if(!nb){const n=ac.sampleRate*1.6|0;nb=ac.createBuffer(1,n,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1}const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;o.buffer=nb;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(350,t);f.frequency.linearRampToValueAtTime(900,t+d*.4);f.frequency.linearRampToValueAtTime(300,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(f).connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}};
 const bowl=(f=396)=>{tone(f,0,1.8,'sine',.12);tone(f*2.01,0,1.2,'sine',.05);tone(f*3.02,0,.7,'sine',.025)},squawk=()=>{tone(1250,0,.13,'sawtooth',.03,820);tone(1150,.17,.16,'sawtooth',.03,700)},thud=()=>{tone(140,0,.22,'triangle',.2,50)},ding=()=>{tone(988,0,.1);tone(1319,.08,.3)},fan=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.13,.7,'sine',.09));
 const VS=window.speechSynthesis;const shout=()=>{if(mute)return;const v=VS&&VS.getVoices().find(z=>/^vi/i.test(z.lang));if(v){try{VS.cancel();const m=new SpeechSynthesisUtterance('Bánh bao! Bánh bao! Bánh bao nóng đây!');m.voice=v;m.lang=v.lang;m.pitch=1.15;m.rate=.95;m.volume=.9;VS.speak(m);return}catch(e){}}for(const q of[.3,1.15,2.0]){tone(420,q,.2,'sawtooth',.045,640);tone(560,q+.24,.42,'sawtooth',.045,470);tone(840,q+.24,.3,'sine',.03,700)}};
 const sup=()=>{snd.classList.toggle('off',mute);snd.setAttribute('aria-pressed',mute?'false':'true')};snd.onclick=e=>{e.stopPropagation();mute=!mute;put('mute',mute?1:0);sup();if(mute&&VS)VS.cancel();if(!mute)ding()};sup();
 const tip=(a,b)=>{hint.hidden=!a;if(a){hb.textContent=a;hs.textContent=b||'';hint.classList.remove('pop');void hint.offsetWidth;hint.classList.add('pop')}};
 const say=(s,bad)=>r.pop={s,t:0,bad},add=(n,s)=>{r.pts+=n;elP.textContent=Math.round(r.pts);if(s)say(s+' +'+n)};
 const hud=()=>{pips.forEach((p,i)=>p.className=i<r.i?'was':i===r.i?'on':'');lives.forEach((e,i)=>e.classList.toggle('off',i>=r.life))};
 const fresh=()=>{const L=SP.TEAMK.filter(z=>z[0]!==SP.name&&z[1]!==SP.name).sort(()=>Math.random()-.5).slice(0,4);return{t:0,i:0,ph:'in',w:0,th:0,v:0,p:0,pts:0,life:3,pop:null,ev:null,next:2.4,fx:[],end:0,sun:0,glow:0,ctr:0,falls:0,side:1,wd:0,bao:0,sc:null,ns:3+Math.random()*3,bw:0,bwt:0,gift:null,fr:L.map((z,j)=>({k:{mark:INK,shoe:'#fff',acc:BLUE,cap:INK,...z[2],...(['#1d2129','#22252c'].includes(z[2].top)?{mark:'#fff'}:{})},o:j*1.7,d:0}))}};
 const pose=()=>POSES[Math.min(r.i,4)];
 const input=()=>{let L=keys.has('ArrowLeft')||keys.has('KeyA'),R=keys.has('ArrowRight')||keys.has('KeyD');held.forEach(x=>x<W/2?L=true:R=true);return(R?1:0)-(L?1:0)};
 // помехи: ветер, чайка, краб
 const KIND=[['w'],['w','g','b'],['w','g','c','b'],['w','g','c','b'],['w','g','c','b']];
 function event(){const K=KIND[Math.min(r.i,4)].filter(k=>k!==r.lk||r.i<1||Math.random()<.4);let k=K[Math.random()*K.length|0]||'w';const s=Math.random()<.5?-1:1;if(r.i===1&&!r.bao||r.i===3&&r.bao<2)k='b';if(k==='b'&&r.sc&&r.sc.x<W+h)k='w';r.lk=k;r.ev={k,s,t:0};if(k==='b'){r.bao++;r.sc={x:-h*.9,v:(W+h*1.8)/5,b:1,d:1,s:0};shout();r.bw=1;r.bwt=0;return}if(k==='w'){say(T.wind);wind(.09,1.9)}else if(k==='g'){r.ev.s=pose().s;squawk();say(T.gull)}else say(T.crab)}
 function force(dt){const e=r.ev;if(!e)return 0;e.t+=dt;if(e.k==='w'){if(e.t>1.9){r.ev=null;r.next=mix(2.2,1.3,r.i/4)+Math.random()}return e.s*(1.4+r.i*.34)*Math.sin(cl((e.t-.35)/1.5,0,1)*Math.PI)}
  if(e.k==='b'){const o=r.sc;if(!o||!o.b||e.t>5){r.ev=null;r.next=1.2+Math.random();return 0}const z=(o.x-W/2)/(W*.5+h*.4);return Math.sign(z)*Math.sin(cl(Math.abs(z),0,1)*Math.PI)*(.75+r.i*.16)}
  if(e.k==='g'){if(e.t>4){r.ev=null;r.next=1.2+Math.random()}return e.t>.9&&e.t<3.1?e.s*(.8+r.i*.24):0}
  if(!e.hit&&e.t>=1.5){e.hit=1;r.v+=-e.s*(.9+r.i*.11);tone(700,0,.12,'square',.05,1100);say(T.ouch,1)}if(e.t>3){r.ev=null;r.next=1.4+Math.random()}return 0}
 function fall(){r.side=r.th>0?1:-1;r.ph='fall';r.w=0;r.life--;r.bw=0;r.falls++;r.ev=null;r.next=2;r.p*=.5;thud();say(SP.me.fem?T.fellf:T.fell,1);for(let i=0;i<14;i++)r.fx.push({t:0,l:.7,x:W/2+r.side*h*.2,y:gy,vx:(Math.random()-.5)*h*1.3,vy:-Math.random()*h*.7,c:'#e9c48f',s:h*.018});hud()}
 function step(dt){r.t+=dt;if(r.pop&&(r.pop.t+=dt)>1.15)r.pop=null;r.fx=r.fx.filter(f=>(f.t+=dt)<f.l);const P=pose();u+=(input()-u)*Math.min(1,dt*18);
  const goal=(Math.min(5,r.i)+(r.ph==='hold'||r.ph==='fall'||r.ph==='up'?r.p/P.need:0))/5;r.sun+=(goal-r.sun)*Math.min(1,dt*3);r.fr.forEach((f,j)=>{f.d=Math.max(0,f.d-dt);if(r.ph==='hold'&&!f.d&&Math.random()<dt*.05)f.d=1.6});
  const o=r.sc;if(o){o.x+=o.v*o.d*dt;o.s+=dt;if(o.b&&r.bw&&!r.end&&!r.gift&&o.x>W*.66){r.gift={t:0,x:o.x-h*.25,y:gy-h*.62}}if(o.x>W+h||o.x<-h)r.sc=null}else if(!r.end&&!r.ev&&(r.ns-=dt)<=0&&r.next>.9){r.ns=6+Math.random()*5;const d=Math.random()<.5?-1:1,z=SP.TEAMK[Math.random()*SP.TEAMK.length|0];r.sc={x:d>0?-h*.9:W+h*.9,v:(W+h*1.8)/3.2,b:0,d,s:0,k:{mark:INK,shoe:'#fff',acc:BLUE,...z[2],st:'cap',cap:[PINK,SUN,'#fff'][Math.random()*3|0]}};tone(430,.5,.09,'square',.03);tone(430,.66,.14,'square',.03)}
  if(r.bw)r.bwt+=dt;if(r.gift){const g=r.gift;const b=g.t;g.t+=dt;if(b<.7&&g.t>=.7&&!r.end){r.bw=0;add(300,'Bánh bao');ding()}if(g.t>1.2)r.gift=null}
  const wf=r.ev&&r.ev.k==='w'?r.ev.s*Math.sin(cl(r.ev.t/1.9,0,1)*Math.PI):0;r.wd+=(wf-r.wd)*Math.min(1,dt*6);
  if(r.end){r.end+=dt;r.glow=Math.min(1,r.glow+dt);if(r.end>2.3&&res.hidden)result();return}
  if(r.ph==='in'){r.w+=dt/(r.i===4?1.7:.75);r.th*=1-Math.min(1,dt*6);r.v=0;if(r.w>=1){r.ph='hold';r.v=(Math.random()<.5?-1:1)*.22;if(r.i>0)tip()}}
  else if(r.ph==='hold'){const f=force(dt),k=P.k;r.v+=(k*r.th+u*(4.6+r.i*.55)+f+Math.sin(r.t*1.7+r.i)*.28+Math.sin(r.t*2.9)*.18-1.5*r.v)*dt;r.th+=r.v*dt;const a=Math.abs(r.th),ok=a<.32;r.glow+=((ok?1:0)-r.glow)*Math.min(1,dt*7);
   if(u&&!r.touch){r.touch=1;setTimeout(()=>{r&&r.i===0&&tip()},900)}
   if(ok){r.p+=dt;r.pts+=dt*(a<.12?160:80);elP.textContent=Math.round(r.pts);if(a<.12){r.ctr+=dt;if(r.ctr>1.6){r.ctr=0;add(100,T.perf);ding()}}else r.ctr=Math.max(0,r.ctr-dt)}else r.ctr=0;
   if(!r.ev&&(r.next-=dt)<=0&&r.p<P.need-.8)event();
   if(a>=1)fall();else if(r.p>=P.need){r.ev=null;r.next=1.8;add(500,T.done);bowl([396,440,495,528,594][r.i]);for(let i=0;i<16;i++)r.fx.push({t:0,l:.8,ray:1,a:i/16*TAU,c:SUN});r.i++;r.p=0;r.ctr=0;if(r.i>=5){r.i=5;win(true)}else{r.ph='out';r.w=0}hud()}}
  else if(r.ph==='out'){r.w+=dt/.45;r.th*=1-Math.min(1,dt*7);if(r.w>=1)enter()}
  else if(r.ph==='fall'){r.w+=dt;if(r.w>1.15){if(r.life<=0)win(false);else{r.ph='up';r.w=0}}}
  else if(r.ph==='up'){r.w+=dt/.5;if(r.w>=1){r.th=r.v=0;r.ph='in';r.w=0}}}
 function enter(){r.ph='in';r.w=0;r.v=0;tip(T.poses[r.i],r.i?'':T.how)}
 function win(ok){r.end=.01;r.ok=ok;tip();if(ok){add(r.life*400,T.sun);fan();if(!still)for(let i=0;i<70;i++)r.fx.push({t:0,l:1.6+Math.random()*1.2,cf:1,x:Math.random()*W,y:H*.15,vx:(Math.random()-.5)*120,vy:-Math.random()*120,s:5+Math.random()*6,c:[PINK,SUN,'#fff',BLUE][i%4]})}}
 function result(){const p=Math.round(r.pts),b=get('yg-p'),nr=p>b;if(nr)put('yg-p',p);q('.px-ttl').textContent=r.ok?T.w:T.l;q('.hy-big').textContent=p;q('.hy-sub').textContent=T.cnt.replace('{n}',r.i)+' '+(nr?T.rec:T.best.replace('{b}',b));root.querySelectorAll('.shr').forEach(e=>e.dataset.x=T.share.replace('{p}',p));res.hidden=false;SP.board&&SP.board.add('yoga',p);q('.hy-res .btn').focus({preventScroll:true})}
 // ---------- рисунок
 const R=(x,y,w,H2,rad,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,H2,rad);c.fill()},O=(x,y,a,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,a),0,TAU);c.fill()},E=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},P=(p,col)=>{c.fillStyle=col;c.beginPath();p.forEach((a,i)=>i?c.lineTo(...a):c.moveTo(...a));c.closePath();c.fill()},G=(y1,y2,...s)=>{const g=c.createLinearGradient(0,y1,0,y2);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g},im=(s,x,y)=>c.drawImage(s,x,y,s.w,s.h);
 const swayed=(s,x,y,a)=>{c.save();c.translate(x+s.w/2,y+s.h);c.transform(1,0,a,1,0,0);c.drawImage(s,-s.w/2,-s.h,s.w,s.h);c.restore()};
 function mat(x,y,s,col){const w=s*.62,d=s*.075;c.fillStyle='#0d0f1226';c.beginPath();c.moveTo(x-w+d,y-d+4);c.lineTo(x+w-d*.4+3,y-d+4);c.lineTo(x+w+d*.6+3,y+d+5);c.lineTo(x-w-d*.6,y+d+5);c.fill();P([[x-w+d*.6,y-d],[x+w-d*.6,y-d],[x+w+d*.6,y+d],[x-w-d*.6,y+d]],col);c.strokeStyle='#ffffff90';c.lineWidth=Math.max(1,s*.008);c.beginPath();c.moveTo(x-w+d*1.2,y-d*.62);c.lineTo(x+w-d*1.2,y-d*.62);c.moveTo(x-w+d*.35,y+d*.62);c.lineTo(x+w-d*.35,y+d*.62);c.stroke()}
 function gull(x,y,s,fly,dir){c.save();c.translate(x,y);c.scale(dir*s,s);const f=fly?Math.sin(r.t*16):0;
  if(!fly){c.strokeStyle='#ff8a2b';c.lineWidth=.07;c.lineCap='round';for(const e of[-.09,.1]){c.beginPath();c.moveTo(e,-.2);c.lineTo(e,0);c.stroke()}}
  c.translate(0,-.42);if(fly){c.fillStyle='#b9c6d6';c.beginPath();c.moveTo(-.18,-.08);c.quadraticCurveTo(-.3,-.75*f-.1,-1.0,-.95*f);c.quadraticCurveTo(-.5,-.1*f+.05,.2,.02);c.fill()}
  c.fillStyle='#fff';c.beginPath();c.moveTo(-.75,-.06);c.quadraticCurveTo(-.3,-.34,.16,-.26);c.quadraticCurveTo(.2,-.62,.46,-.6);c.quadraticCurveTo(.72,-.56,.66,-.3);c.quadraticCurveTo(.6,.16,.12,.24);c.quadraticCurveTo(-.32,.26,-.75,-.06);c.fill();
  c.fillStyle='#9fb0c4';c.beginPath();if(fly){c.moveTo(-.12,-.12);c.quadraticCurveTo(-.05,-.85*f-.12,-.62,-1.15*f);c.quadraticCurveTo(-.1,-.1*f+.05,.3,.0)}else{c.moveTo(-.72,-.02);c.quadraticCurveTo(-.2,-.3,.2,-.1);c.quadraticCurveTo(.1,.14,-.3,.1)}c.fill();
  P([[.64,-.5],[1.0,-.38],[.64,-.32]],'#ff8a2b');O(.52,-.44,.055,INK);O(.54,-.46,.018,'#fff');c.restore()}
 function scene(){const s=ease(cl(r.sun,0,1)),top=G(0,hz,mc('#2c3f7d','#5aa8e2',s),mc('#8a6fae','#a9cdee',s),mc('#ff9f8d','#ffe3c8',s));c.fillStyle=top;c.fillRect(0,0,W,hz+2);
  const R0=h*.21,sx=W*.5+h*.02,sy=mix(hz+R0*.55,Math.max(hz-h*1.12,H<480?70:190),s),gl=.45+.55*r.glow,rg=c.createRadialGradient(sx,sy,R0*.6,sx,sy,R0*(3.6+gl*1.6));
  if(s<.75){c.globalAlpha=cl(.8-s*1.2,0,1);for(let i=0;i<26;i++){const a=(i*137.5)%360/360,b=(i*61.8)%100/100;O(a*W,b*hz*.62,.8+(i%3)*.5+.4*Math.sin(r.t*2+i),'#ffffffc0')}c.globalAlpha=1}
  im(S.c1,(W*.1+r.t*4)%(W+S.c1.w*2)-S.c1.w,hz-h*1.35);im(S.c2,(W*.95+r.t*6)%(W+S.c2.w*2)-S.c2.w,hz-h*.92);
  c.save();c.beginPath();c.rect(0,0,W,hz);c.clip();rg.addColorStop(0,`rgba(255,226,140,${.75*gl})`);rg.addColorStop(1,'rgba(255,200,130,0)');c.fillStyle=rg;c.fillRect(0,0,W,hz);SP.rays(c,sx,sy,R0,h*2.3,r.t,(.2+.26*r.glow),'255,238,190');O(sx,sy,R0,mc('#ff8a5c','#ffd23f',s));O(sx-R0*.12,sy-R0*.14,R0*.78,mc('#ffa06f','#ffe27a',s));
  // сколько осталось держать позу: дуга вокруг солнца
  c.restore();im(S.hills,W>700?W*.62:W*.7-S.hills.w*.56,hz-S.hills.h+2);
  c.fillStyle=G(hz,gy,mc('#e58f98','#8fd0ee',s),mc('#4a68ad','#3a9bd8',s),mc('#5f8fc4','#7fd0e2',s));c.fillRect(0,hz,W,gy-hz);
  c.fillStyle=`rgba(255,226,150,${.35+.4*r.glow})`;for(let i=0;i<9;i++){const y=hz+3+i*(gy-hz)*.075,w=R0*(.5+i*.16)*(1+.18*Math.sin(r.t*2.3+i*1.9));c.beginPath();c.roundRect(sx-w+Math.sin(r.t*1.4+i)*5,y,w*2,2.4,2);c.fill()}
  if(!still)for(let i=0;i<22;i++){const z=r.t*.95+((i*53.7)%7),k=z%1,n=(z|0)*22+i,q=m=>{const v=Math.sin(m*127.1)*43758.5;return v-Math.floor(v)},d=q(n+7);SP.glint(c,sx+(q(n)-.5)*(i%3?R0*(1.4+d*3):W),hz+3+d*(gy-hz)*.45,h*(.016+q(n+3)*.03),Math.sin(k*Math.PI)*(i%3?.6+.4*r.glow:.55),'#fffbe6')}
  const va=(p,q,k)=>mc(p,q,s).replace(')',','+k+')').replace('rgb','rgba');c.fillStyle=G(hz-h*.55,gy-h*.12,va('#ffd9c8','#eaf6ff',0),va('#ffd9c8','#eaf6ff',.38),va('#ffd9c8','#fff3dc',.32));im(S.boat,W*.1+Math.sin(r.t*.2)*6,hz-S.boat.h*.62+Math.sin(r.t*1.3)*1.2);im(S.bask,W*.8,hz+(gy-hz)*.12-S.bask.h*.5+Math.sin(r.t*1.6)*1.5);
  c.fillRect(0,hz-h*.55,W,gy-hz+h*.55);
  const sh=gy-h*.2,wv=(dy,col,k)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,sh+dy+Math.sin(x*.018+r.t*k)*h*.012+Math.sin(r.t*.8)*h*.012);c.lineTo(W,H);c.fill()};wv(-h*.035,'#ffffffb0',.9);wv(-h*.012,mc('#c99784','#e8c79a',s),.9);wv(h*.02,mc('#d9a58c','#f6dcae',s),.9);
  c.fillStyle=G(gy-h*.1,H,mc('#d9a58c','#f6dcae',s),mc('#b97f78','#ecc58c',s));c.fillRect(0,gy-h*.12,W,H);c.fillStyle='#8a5a3a1c';for(let i=0;i<46;i++){const x=(i*97.3)%W,y=gy+h*.02+((i*53.7)%100)/100*(H-gy);c.beginPath();c.ellipse(x,y,3+(i%4),1.4,0,0,TAU);c.fill()}}
 function ride(){const o=r.sc;if(!o)return;const s=h*.6,y=gy-h*.175,bo=still?0:Math.sin(r.t*17)*s*.006,SW=s*1.12,SH=s*.7;E(o.x,y+s*.01,s*.56,s*.035,'#0d0f1230');for(let i=0;i<4;i++){const z=(r.t*2.2+i*.25)%1;c.globalAlpha=(1-z)*.5;O(o.x-o.d*s*(.5+z*.5),y-s*(.03+z*.09),s*(.03+z*.05),'#fff3dc')}c.globalAlpha=1;
  c.save();c.translate(o.x,y+bo);c.scale(o.d,1);
  if(o.b){c.fillStyle='#8a96a6';c.fillRect(-s*.6,-s*.43,s*.4,s*.04);c.fillStyle=G(-s*.84,-s*.43,'#f4f8fb','#cbd6e0');c.beginPath();c.roundRect(-s*.62,-s*.85,s*.44,s*.43,s*.03);c.fill();R(-s*.585,-s*.815,s*.37,s*.25,s*.02,'#bfe3f2');for(let q=0;q<2;q++)for(let i=0;i<4;i++){const x=-s*.54+i*s*.093,yy=-s*.7+q*s*.115;E(x,yy,s*.047,s*.036,'#ffffff');c.strokeStyle='#d8c7a8';c.lineWidth=s*.006;c.beginPath();c.moveTo(x-s*.014,yy-s*.032);c.lineTo(x,yy-s*.012);c.lineTo(x+s*.014,yy-s*.032);c.stroke();R(-s*.585,yy+s*.032,s*.37,s*.01,1,'#8a96a6')}
   R(-s*.62,-s*.545,s*.44,s*.11,s*.02,'#e0321f');c.fillStyle='#ffe14d';c.font=`900 ${s*.075}px Onest,Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('BÁNH BAO',-s*.4,-s*.487)}
  c.drawImage(S.sc,-SW*.5,-SH*.985,SW,SH);
  const k=o.b?{skin:'#c98f63',hair:'#1b1512',top:'#ff6a4d',sh:'#2c3a5c',leg:1,shoe:'#5b6b86',acc:'#ffffff',mark:'',st:'short'}:o.k;SP.person(c,-s*.1,0,s,0,k,{t:r.t,pose:{A:[74,78,0],B:[70,72,0],lean:.1,near:[.95,1.72],far:[1.0,1.7],hip:.46}});
  if(o.b){S.non(c,-s*.045,-s*.945,s*.17);c.fillStyle='#5b6b86';c.beginPath();c.moveTo(-s*.36,-s*.9);c.lineTo(-s*.14,-s*1.0);c.lineTo(-s*.14,-s*.8);c.fill();E(-s*.14,-s*.9,s*.03,s*.1,'#c4ced9');for(let i=0;i<5;i++){const z=(r.t*.55+i*.2)%1;c.globalAlpha=Math.sin(z*Math.PI)*.75;O(-s*(.5-i*.05)-z*s*.16,-s*(.88+z*.36),s*(.03+z*.05),'#ffffff')}c.globalAlpha=1}
  c.restore();
  if(o.b&&o.s%1.5<1.1&&o.x>-s*.1&&o.x<W+s*.1){const p=Math.min(1,o.s%1.5*7),fs=h*.115*(.8+.2*p),x=cl(o.x+s*.1,W*.02+fs*2.6,W*.98-fs*2.6),yy=y-s*1.27;c.font=`italic 900 ${fs}px Sofia,Impact,sans-serif`;c.textAlign='center';c.textBaseline='middle';const t='Bánh bao!',w=c.measureText(t).width;P([[o.x-s*.02,yy+fs*1.35],[x-fs*.35,yy+fs*.5],[x+fs*.35,yy+fs*.5]],'#fff');R(x-w/2-fs*.45,yy-fs*.72,w+fs*.9,fs*1.44,fs*.6,'#fff');c.fillStyle='#e0321f';c.fillText(t,x,yy+fs*.04)}}
 // тень тем длиннее, чем ниже солнце
 const SF={};let sfn=0;const cast=(key,x,y,s,a,fn)=>{const q=ease(cl(r.sun,0,1));SP.lay(c,(key==='yh'||!SF[key]||(++sfn%3)===0||SF[key].h0!==s?SF[key]=SP.sil(key,s,key==='yh'?.5:.4,fn):SF[key]),x,y,s,.1,mix(.82,.42,q),a)};
 const bun=(x,y,s)=>{E(x,y,s,s*.8,'#d9c6a5');E(x,y-s*.06,s*.96,s*.74,'#fffaf0');c.strokeStyle='#dcc8a4';c.lineWidth=s*.09;c.lineCap='round';c.beginPath();for(const k of[-.34,0,.34]){c.moveTo(x+k*s*.5,y-s*.7);c.quadraticCurveTo(x+k*s*1.1,y-s*.5,x+k*s*1.5,y-s*.18)}c.stroke();O(x,y-s*.68,s*.1,'#dcc8a4')};
 // герой мечтает о булочке, пока продавец едет мимо; устоял, и булочка летит к нему
 function dream(){const g=r.gift,hx=W/2+h*.1,hy=gy-h*.72;if(r.bw&&!g){const x=Math.min(W-h*.2,W/2+h*.55),y=gy-h*1.16+Math.sin(r.t*3)*h*.012,k=ease(cl(r.bwt*4,0,1)),R1=h*.165*k;c.fillStyle='#fff';for(const[u,v,q]of[[-.42,.62,.05],[-.3,.38,.075]])O(x+u*h*.42,y+v*h*.42,q*h*k*.7,'#fff');E(x,y,R1*1.12,R1*.92,'#fff');bun(x,y+R1*.1,R1*.56)}
  if(g){const z=g.t/.7;if(z<1){const x=mix(g.x,hx,z),y=mix(g.y,hy,z)-Math.sin(z*Math.PI)*h*.55;c.save();c.translate(x,y);c.rotate(z*7);bun(0,0,h*.085);c.restore()}else{const q=cl((g.t-.7)/.5,0,1),y=hy-q*h*.12;c.globalAlpha=1-q*q;bun(hx,y,h*.1*(1+q*.5));for(let i=0;i<8;i++){const a=i*TAU/8;SP.glint(c,hx+Math.cos(a)*h*(.12+q*.2),y+Math.sin(a)*h*(.12+q*.2),h*.045*(1-q),1-q,SUN)}c.globalAlpha=1}}}
 function friend(f,x,y,s,j){const wob=f.d>0?Math.sin(cl(f.d/1.6,0,1)*Math.PI)*.42*(j%2?1:-1):Math.sin(r.t*1.8+f.o)*.035,k=r.ph==='in'?cl(r.w*1.12-j*.05,0,1):r.ph==='out'?1-cl(r.w,0,1):1,un=r.end&&r.ok&&r.end<.8;mat(x,y,s,[BLUE,'#ffffff',SUN,PINK][j%4]);c.save();c.translate(x-s*.02,y);c.rotate(wob);if(r.end&&r.ok&&!un)SP.person(c,0,0,s,0,f.k,{cheer:1,t:r.t+f.o,pose:{...N,hip:0,bare:1}});else{const pp=at(r.ph==='out'?r.i-1:Math.min(r.i,4),un?1-r.end/.8:r.end?0:k);const fn=k=>{k.rotate(wob);SP.person(k,(pp.dx||0)*s,0,s,0,f.k,{t:r.t+f.o,pose:pp})};c.save();c.rotate(-wob);cast('yf'+j,0,s*.012,s,.26,fn);c.restore();SP.person(c,(pp.dx||0)*s,0,s,0,f.k,{t:r.t+f.o,pose:pp})}c.restore()}
 function hero(){const x=W/2,P1=r.ph==='out'?POSES[r.i-1]:pose(),out=r.ph==='out';let k=1,a=r.th*.44,dy=0;if(r.ph==='in')k=cl(r.w,0,1);else if(out)k=1-cl(r.w,0,1);const I=out?r.i-1:Math.min(r.i,4),hs=I===4;
  const lc=c;c=c0;E(x+Math.sin(a)*h*.3,gy+h*.012,h*.26,h*.03,'#0d0f1230');c=lc;c.save();c.translate(x,gy);
  if(r.end&&r.ok&&r.end<.8){const pp=kick(1-r.end/.8);c.rotate(r.th*.44*(1-r.end/.8));SP.person(c,pp.dx*h,0,h,0,SP.me,{t:r.t,pose:pp});c.restore();return}
  if(r.end&&r.ok){c.translate(0,still?0:-Math.abs(Math.sin(r.t*6))*h*.07);SP.person(c,0,0,h,0,SP.me,{cheer:1,t:r.t,pose:{...N,hip:0,bare:1}});c.restore();return}
  if(r.ph==='fall'||r.ph==='up'||r.end){const w=r.ph==='fall'||r.end?cl(r.w/.32,0,1):1,b=r.ph==='up'?1-ease(cl(r.w,0,1)):Math.min(1,w*w),bo=r.ph==='fall'&&r.w>.32?Math.abs(Math.sin((r.w-.32)*9))*Math.exp(-(r.w-.32)*5)*.18:0;const sd=hs&&r.ph==='up'?-r.side:r.side;a=sd*mix(.44,1.5,b)*(r.ph==='up'?b:1);const lie=r.ph==='up'?b:w;c.translate(-sd*h*.46*lie,-h*.055*lie);c.rotate(a-sd*bo);const pp=hs&&r.ph!=='up'?kick(1):blend(P1,r.ph==='up'?0:1-w*.9);if(hs&&r.ph!=='up'){pp.A[1]+=30*w;pp.B[1]+=12*w+Math.sin(r.t*9)*8*w}if(lie>.5&&!pp.hip){pp.near=[mix(pp.near[0],2.2+Math.sin(r.t*9)*.2,lie),2.6];pp.A=[pp.A[0]+20*Math.sin(r.t*8)*lie,pp.A[1],0]}SP.person(c,0,0,h,0,SP.me,{t:r.t,pose:pp});c.restore();
   if(r.ph==='fall'&&r.w>.3)for(let i=0;i<3;i++){const z=r.t*4+i*2.1;star(x+r.side*(hs?-1:1)*h*.36+Math.cos(z)*h*.14,gy-h*.3+Math.sin(z)*h*.04,h*.035)}return}
  c.rotate(a);const pp=at(I,k),fl=cl(Math.abs(r.th)-.25,0,1)*k,wv=Math.sin(r.t*22)*fl*.5;if(!hs){pp.far=[pp.far[0]+wv,pp.far[1]+wv*1.5];pp.near=[pp.near[0]-wv*(r.i===3?0:1),pp.near[1]-wv*(r.i===3?0:1.4)];pp.lean+=-r.th*.12}else{pp.A=[pp.A[0]+wv*26-r.th*14,pp.A[1]+fl*20,pp.A[2]];pp.B=[pp.B[0]-wv*26-r.th*14,pp.B[1]+fl*14,pp.B[2]]}
  c=c0;c.save();c.translate(x,gy);cast('yh',0,h*.012,h,.32,k=>{k.rotate(a);SP.person(k,(pp.dx||0)*h,0,h,0,SP.me,{t:r.t,pose:pp})});c.restore();c=lc;SP.person(c,(pp.dx||0)*h,0,h,0,SP.me,{t:r.t,pose:pp});
  if(r.ev&&r.ev.k==='g'){const e=r.ev,[tx,ty]=P1.top;let gx=tx*h,gy2=-ty*h,f=false;if(e.t<.9){const z=1-e.t/.9;gx+=z*z*W*.7;gy2-=z*h*.55;f=true}else if(e.t>3.1){const z=(e.t-3.1)/.9;gx-=z*z*W*.8;gy2-=z*h*.7;f=true}gull(gx,gy2,h*.15,f,-1)}
  c.restore()}
 const star=(x,y,s)=>{c.fillStyle=SUN;c.strokeStyle=INK;c.lineWidth=s*.22;c.lineJoin='round';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?s*.45:s;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.stroke();c.fill()};
 function flops(x,y){for(const[d,a]of[[0,-.15],[h*.085,.12]]){c.save();c.translate(x+d,y);c.rotate(a);E(0,2,h*.03,h*.052,'#0d0f1226');E(0,0,h*.03,h*.052,'#ff6a4d');E(0,0,h*.022,h*.043,'#ff8d74');c.strokeStyle='#fff';c.lineWidth=h*.009;c.lineCap='round';c.beginPath();c.moveTo(-h*.02,h*.005);c.quadraticCurveTo(-h*.008,-h*.022,0,-h*.024);c.quadraticCurveTo(h*.008,-h*.022,h*.02,h*.005);c.stroke();c.restore()}}
 function pad(x,y,w,H2,dir,on){R(x,y,w,H2,24,on?PINK:'#ffffffd9');const cx=x+w/2,cy=y+H2/2,s=13;c.strokeStyle=INK;c.lineWidth=6;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(cx-dir*s*.45,cy-s);c.lineTo(cx+dir*s*.55,cy);c.lineTo(cx-dir*s*.45,cy+s);c.stroke()}
 const heroC=()=>{const big=r.ph==='fall'||r.ph==='up'||r.end||r.ev&&r.ev.k==='g',w=Math.min(W,Math.ceil(h*(big?3.2:1.9)));SP.cut(big?'yb':'yh',c0,w,gy-h*(big?1.75:1.5),gy+h*.3,DP,z=>{c=z;hero();c=c0},Math.max(1.6,h*.011),'#ffffff',.95,(W-w)/2)};
 function draw(){scene();const low=H<480,wd=r.wd*.09+Math.sin(r.t*1.1)*.012;if(W>620)im(S.umb,W*.8-S.umb.w/2,gy-S.umb.h+h*.02);
  swayed(S.palm,-S.palm.w*(W>700?.1:.52),gy+h*.02-S.palm.h,wd);if(W>620)swayed(S.palm2,W-S.palm2.w*.72,gy+h*.04-S.palm2.h,wd);
  ride();const fs=h*.5,xs=W>900?[.2,.33,.67,.8]:W>620?[.24,.76]:[.13,.87];xs.forEach((x,j)=>r.fr[j]&&friend(r.fr[j],W*x,gy-h*.085,fs,j));
  mat(W/2,gy+h*.03,h,PINK);if(H-gy>h*.8+40&&H>=700)flops(W/2-h*.52,gy+h*.19);
  if(r.ev&&r.ev.k==='c'){const e=r.ev,d=e.t<1.5?ease(e.t/1.5):e.t<1.9?1:1-ease(cl((e.t-1.9)/1.1,0,1)),x=W/2+e.s*mix(W*.5+h*.3,h*.13,d);heroC();E(x,gy+h*.07,h*.13,h*.02,'#0d0f1226');c.save();c.translate(x,gy+h*.065);S.crab.d(c,h*1.05,r.t);c.restore()}else heroC();dream();
  if(Math.abs(r.wd)>.06&&!still){const s=Math.sign(r.wd);c.lineCap='round';for(let i=0;i<12;i++){const y=gy-h*1.15+(i*71%100)/100*h*1.1,z=((r.t*1.5+i*.37)%1),x=(s>0?z:1-z)*(W+240)-120,l=60+i%4*26;c.strokeStyle=`rgba(255,255,255,${.75*Math.abs(r.wd)*Math.sin(z*Math.PI)})`;c.lineWidth=2.5+i%3;c.beginPath();c.moveTo(x-l*s,y);c.quadraticCurveTo(x-l*.4*s,y-7,x,y);c.stroke()}}
  r.fx.forEach(f=>{const k=f.t/f.l;c.save();c.globalAlpha=1-k;if(f.ray){c.strokeStyle=f.c;c.lineWidth=h*.022;c.lineCap='round';const x=W/2,y=gy-h*.55,a=h*(.6+k*.25),b=h*(.66+k*.42);c.beginPath();c.moveTo(x+Math.cos(f.a)*a,y+Math.sin(f.a)*a);c.lineTo(x+Math.cos(f.a)*b,y+Math.sin(f.a)*b);c.stroke()}else{const x=f.x+f.vx*f.t,y=f.y+f.vy*f.t+(f.cf?190:h*1.4)*f.t*f.t;if(f.cf){c.translate(x,y);c.rotate(f.t*6+f.s);c.fillStyle=f.c;c.fillRect(-f.s/2,-f.s/3,f.s,f.s*.66*Math.abs(Math.cos(f.t*8)))}else O(x,y,f.s*(1+k),f.c)}c.restore()});
  if(!r.end){// шкала баланса и кнопки
   const pw=low?92:Math.min(W*.42,210),ph=low?64:74,py=H-ph-(low?14:22),g=low?16:Math.max(16,(W-pw*2-12)/2),d=input();if(low){pad(16,py,pw,ph,-1,d<0);pad(W-16-pw,py,pw,ph,1,d>0)}else{pad(W/2-pw-6,py,pw,ph,-1,d<0);pad(W/2+6,py,pw,ph,1,d>0)}
   const w=Math.min(W*.8,420)*(low?.75:1),bh=22,x=(W-w)/2,y=low?H-48:py-54,mx=W/2+cl(r.th,-1,1)*(w/2-14);R(x-7,y-7,w+14,bh+14,18,'#ffffff');R(x,y,w,bh,11,'#ffd0c4');R(W/2-w*.16-8,y,w*.32+16,bh,11,SUN);const n=pose().need;c.save();c.beginPath();c.roundRect(W/2-w*.16-8,y,w*.32+16,bh,11);c.clip();c.fillStyle='#ff9a2b';c.fillRect(W/2-w*.16-8,y,(w*.32+16)*cl(r.p/n,0,1),bh);c.restore();O(mx,y+bh/2,17,'#fff');O(mx,y+bh/2,13.5,Math.abs(r.th)<.32?INK:'#e5304f')}
  const p=r.pop;if(p&&hint.hidden){const fs=Math.min(h*.17,W*.088)*(.7+.3*Math.min(1,p.t*8));c.globalAlpha=Math.min(1,p.t*10+.2)*(1-Math.max(0,p.t-.8)/.35);c.font=`italic 900 ${fs}px Sofia,Impact,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=fs*.24;c.strokeStyle='#fff';const y=low?84:Math.max(112,gy-h*1.38);c.strokeText(p.s,W/2,y);c.fillStyle=p.bad?'#e5304f':INK;c.fillText(p.s,W/2,y);c.globalAlpha=1}}
 const loop=n=>{if(!open)return;const dt=Math.min(.05,(n-last)/1000);SP.tick(n-last);last=n;if(!document.hidden){step(dt);draw()}raf=requestAnimationFrame(loop)};
 function start(){const A=window.AudioContext||window.webkitAudioContext;if(A)try{ac=ac||new A();ac.resume()}catch(e){}mute=get('mute')===1;sup();if(VS&&!mute)try{const m=new SpeechSynthesisUtterance(' ');m.volume=0;VS.speak(m)}catch(e){}root.hidden=false;HTML.classList.add('gaming','g-yg');res.hidden=true;open=true;held.clear();keys.clear();u=0;size();r=fresh();elP.textContent=0;hud();enter();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 function exit(){open=false;if(VS)VS.cancel();cancelAnimationFrame(raf);root.hidden=true;HTML.classList.remove('gaming','g-yg')}
 const X=e=>e.clientX-cv.getBoundingClientRect().left;
 cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}held.set(e.pointerId,X(e))});cv.addEventListener('pointermove',e=>{if(held.has(e.pointerId))held.set(e.pointerId,X(e))});for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>held.delete(e.pointerId));cv.addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('blur',()=>{held.clear();keys.clear()});addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('keydown',e=>{if(!open||document.querySelector('.brd.on'))return;if(e.code==='Escape'){back();return}if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)&&res.hidden){e.preventDefault();keys.add(e.code)}});addEventListener('resize',()=>{if(open)size()});
 const back=()=>{exit();const g=(root.closest('.view')||document).querySelector('.game');g&&window.SPKopen&&window.SPKopen(g)};
 q('.hy-x').onclick=back;q('.hy-games').onclick=back;q('.hy-again').onclick=start;
 root.yoga={start,exit,step,draw,press:d=>{keys.clear();if(d)keys.add(d<0?'ArrowLeft':'ArrowRight')},get r(){return r}}})})();

// Первый экран: плакат. Цвет и слово = игра, герой уже в деле, одна кнопка.
(()=>{const S=window.SPK;if(!S)return;const INK='#0d0f12',PINK='#ff9cc2',BLUE='#60a9dc',SUN='#ffd23f',TAU=Math.PI*2,H=document.documentElement,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ez=t=>t*t*(3-2*t);
const O={skin:['#f7cbb0','#edb48f','#dc9f78','#c98960','#9c6240','#6b4128'],hair:['#1b1210','#4c2c1d','#b5512e','#b98546','#e0ab55','#d9d9de',PINK],top:[PINK,'#ffffff','#1d2129',BLUE,SUN,'#1f7a63','#ff6a4d'],sh:['#1b1f27','#1b5fae','#3b4250',PINK,'#ffffff'],shoe:['#ffffff',PINK,'#1d2129',SUN,BLUE],st:['short','curly','tail','bun','bob','bald','cap'],bd:['slim','reg','ath','str','big']};
const HS=[['short','curly','cap','bald'],['tail','bun','bob','curly','short','cap']];
const fix=k=>{if(!HS[k.fem?1:0].includes(k.st))k.st=HS[k.fem?1:0][0];const dk=['#1d2129','#1f7a63','#ff6a4d','#22252c'].includes(k.top);k.cap=k.cap&&k.cap!==INK&&k.cap!==PINK?k.cap:k.top===INK||k.top==='#1d2129'?PINK:INK;k.mark=dk?'#fff':INK;k.shoe=k.shoe||'#ffffff';k.acc=k.acc||BLUE;if(!k.fem)k.crop=0;else k.beard=0;if(k.crop)k.tank=0;if(k.st!=='cap')k.back=0;return k};
let saved=null;try{saved=JSON.parse(localStorage.getItem('spk-me'))}catch(e){}
const save=()=>{try{localStorage.setItem('spk-me',JSON.stringify({k:S.me,n:S.name}))}catch(e){}};
const pick=a=>a[Math.random()*a.length|0],rnd=()=>{const fem=Math.random()<.5;return fix({skin:pick(O.skin),hair:pick(O.hair.slice(0,6)),top:pick(O.top),sh:pick(O.sh.slice(0,3)),shoe:pick(O.shoe),st:pick(fem?['tail','bun','bob','curly','cap']:['cap','short','curly','bald','short']),fem:fem?1:0,leg:fem&&Math.random()<.6?1:0,crop:fem&&Math.random()<.35?1:0,tank:!fem&&Math.random()<.3?1:0,beard:!fem&&Math.random()<.45?1:0,glass:Math.random()<.25?1:0,bd:pick(['slim','reg','reg','ath','ath','str','big'])})};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let ac=null;const tick=(f=660)=>{try{if(localStorage.getItem('sportiki-mute')==='1')return}catch(e){}try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=ac||new A();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='square';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.03,t);g.gain.exponentialRampToValueAtTime(.0001,t+.07);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.09)}catch(e){}};
// руки тянутся к точке
const arms=(lean,x,y,s=-1)=>{x-=Math.sin(lean)*.262;y+=Math.cos(lean)*.262;const a=.142,b=.13,d=cl(Math.hypot(x,y),.013,a+b-.001),p=Math.atan2(x,y),A=Math.acos(cl((a*a+d*d-b*b)/(2*a*d),-1,1)),B=Math.acos(cl((b*b+d*d-a*a)/(2*b*d),-1,1));return[p+s*A,p-s*B]};
const box=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const racket=(k,s)=>{k.save();k.translate(0,.018*s);k.rotate(-.28);k.lineCap='round';k.strokeStyle='#ffffff';k.lineWidth=.026*s;k.beginPath();k.moveTo(0,-.012*s);k.lineTo(0,.055*s);k.stroke();k.strokeStyle=INK;k.lineWidth=.016*s;k.beginPath();k.moveTo(-.006*s,.05*s);k.lineTo(-.03*s,.092*s);k.moveTo(.006*s,.05*s);k.lineTo(.03*s,.092*s);k.stroke();k.fillStyle=INK;k.beginPath();k.ellipse(0,.158*s,.074*s,.086*s,0,0,TAU);k.fill();k.fillStyle=SUN;k.beginPath();k.ellipse(0,.158*s,.06*s,.072*s,0,0,TAU);k.fill();k.fillStyle='#0d0f1240';for(const[x,y]of[[0,-.03],[-.025,-.012],[.025,-.012],[0,.004],[-.025,.024],[.025,.024],[0,.036]]){k.beginPath();k.arc(x*s,(.158+y)*s,.0065*s,0,TAU);k.fill()}k.restore()};
let field='';const me=(c,x,y,h,ph,t,pose,o)=>S.person(c,x,y,h,ph,S.me.acc===field?{...S.me,acc:'#ffffff'}:S.me,{t,...(pose?{pose}:{}),...o});
const mod=(a,n)=>((a%n)+n)%n,AH=.036,plant=(x,hip,lift=0,f=0)=>[...S.legTo(x,hip-AH-lift),f];
const FIELD={run:BLUE,hyrox:'#ff6a4d',padel:'#1f5cae',yoga:PINK,party:'#8a6fae'};
// кокос с трубочкой: стоит ровно, как бы ни шла рука
const coco=e=>(k,s)=>{k.save();k.translate(0,.024*s);k.rotate(e);k.translate(.012*s,-.05*s);const r=.052*s;k.strokeStyle=PINK;k.lineWidth=.012*s;k.lineCap='round';k.beginPath();k.moveTo(r*.1,-r*.7);k.lineTo(r*.6,-r*2.1);k.lineTo(r*1.05,-r*2.2);k.stroke();k.fillStyle='#3c9450';k.beginPath();k.ellipse(0,0,r,r*1.02,0,0,TAU);k.fill();k.fillStyle='#5fb96b';k.beginPath();k.ellipse(r*.16,-r*.08,r*.78,r*.86,0,0,TAU);k.fill();k.fillStyle='#fff6e2';k.beginPath();k.ellipse(0,-r*.82,r*.56,r*.2,0,0,TAU);k.fill();k.restore()};
// k = рост относительно сцены, w = ширина композиции в ростах, dx = сдвиг таза от центра
const L0=.13,RC=[.95,1.3],HIT=(()=>{const[a,e]=RC,l=L0+.16,X=Math.sin(l)*.262+Math.sin(a)*.142+Math.sin(e)*.13,Y=-Math.cos(l)*.262+Math.cos(a)*.142+Math.cos(e)*.13;return[X+Math.sin(e+.28)*.176,Y+Math.cos(e+.28)*.176]})();
const ACT={
 run:{k:.76,w:1,sh:.2,d(c,x,y,h,t){me(c,x,y,h,t*9,t)}},
 hyrox:{k:.8,w:1.4,dx:-.27,sh:0,d(c,x,y,h,t){const hip=.405+Math.sin(t*11)*.004,le=.84,gx=.45,gy=.49,X=x+h*gx,b=(u)=>{u=mod(u,1);let ax,li,f;if(u<.6){const k=u/.6,z=ez(Math.max(0,k*2-1));ax=.12-.46*k;li=z*.05;f=-36*z}else{const k=(u-.6)/.4;ax=-.34+.46*ez(k);li=.05*(1-k)+.07*Math.sin(k*Math.PI);f=-36*(1-k)}return plant(ax,hip,li,f)};
  c.fillStyle='#0d0f1220';for(const[q,w]of[[-.08,.32],[gx+.24,.33]]){c.beginPath();c.ellipse(x+h*q,y+h*.012,h*w,h*.02,0,0,TAU);c.fill()}
  // сани: дальняя стойка, блины на штыре, рама, ближняя стойка
  box(c,X+h*.4,y-h*.6,h*.034,h*.55,h*.017,'#d9dfe6');box(c,X+h*.2,y-h*.47,h*.026,h*.42,h*.013,'#d9dfe6');
  for(let i=0;i<4;i++){const Y=y-h*(.145+i*.078);box(c,X+h*.075,Y,h*.276,h*.07,h*.022,i%2?'#e6b52c':'#e87fa8');box(c,X+h*.09,Y,h*.261,h*.07,h*.022,i%2?SUN:PINK);box(c,X+h*.12,Y+h*.012,h*.13,h*.012,h*.006,'#ffffff70')}
  box(c,X-h*.05,y-h*.066,h*.54,h*.066,[h*.012,h*.05,h*.014,h*.014],INK);box(c,X-h*.02,y-h*.052,h*.44,h*.012,h*.006,'#3a4150');
  box(c,X,y-h*.6,h*.034,h*.55,h*.017,'#ffffff');
  me(c,x,y,h,0,t,{hip,A:b(t*.85),B:b(t*.85+.5),lean:le,near:arms(le,gx-.012,-(gy+.02-hip)),far:arms(le,gx-.004,-(gy+.075-hip))})}},
 padel:{k:.76,w:1.15,dx:-.1,sh:.25,d(c,x,y,h,t){const P=2.2,u=t%P,HT=1.1,m2=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)],R0=[.6,1.9],R1=[-1.0,-.2],R3=[1.9,2.5],s=u-HT,near=s<-.65?R0:s<-.12?m2(R0,R1,ez((s+.65)/.53)):s<0?m2(R1,RC,Math.pow((s+.12)/.12,1.5)):s<.18?m2(RC,R3,1-Math.pow(1-s/.18,2)):s<.7?m2(R3,R0,ez((s-.18)/.52)):R0,lu=s>-.12&&s<.35?(s<0?(s+.12)/.12:1-s/.35):0,hip=.418+Math.sin(t*8)*.006-lu*.02,le=L0+lu*.16;
  const k=s/.72,bx=x+h*(HIT[0]+Math.abs(k)*.95),by=y-h*(.398-HIT[1]+(k<0?.5:.62)*Math.abs(k)-.36*k*k),ball=()=>{if(Math.abs(k)>1.55)return;c.fillStyle='#dff04a';c.beginPath();c.arc(bx,by,h*.038,0,TAU);c.fill();c.strokeStyle='#ffffffd0';c.lineWidth=h*.007;c.beginPath();c.arc(bx-h*.04,by-h*.02,h*.036,-.5,1);c.stroke()};
  me(c,x,y,h,0,t,{hip,A:plant(.17,hip),B:plant(-.17,hip,.02,-13),lean:le,near,far:[.45-lu*.9,2.1-lu*1.1],hold:racket,open:1});ball()}},
 yoga:{k:.74,w:1.12,dx:.02,sh:0,d(c,x,y,h,t){const w=h*.5,d=h*.02;c.fillStyle='#0d0f1218';c.beginPath();c.ellipse(x-h*.02,y+d*1.7,w*1.04,h*.02,0,0,TAU);c.fill();box(c,x-w,y-d*.3,w*2,d*1.5,d*.75,'#3f86bd');box(c,x-w,y-d*.6,w*2,d*1.25,d*.6,BLUE);c.fillStyle='#3f86bd';c.beginPath();c.arc(x-w+d*.9,y-d*.2,d*1.15,0,TAU);c.fill();c.fillStyle='#8cc3ea';c.beginPath();c.arc(x-w+d*.9,y-d*.2,d*.5,0,TAU);c.fill();
  const v=Math.sin(t*1.4)*.022,A=[-78,115,-150],lean=.36,a=A[0]*Math.PI/180,z=a-A[1]*Math.PI/180;c.save();c.translate(x-h*.03,y-d*.5);c.rotate(v);me(c,0,0,h,0,t,{A,B:[0,0,0],lean,near:arms(lean,(Math.sin(a)+Math.sin(z))*.232-.012,(Math.cos(a)+Math.cos(z))*.232+.012,1),far:[1.95+v,1.8],bare:1,open:'far'});c.restore()}},
 party:{k:.76,w:1.27,dx:-.02,sh:0,d(c,x,y,h,t){const fr=S.TEAMK.filter(z=>z[0]!==S.name&&z[1]!==S.name),A=fr.find(z=>z[1]==='Max')||fr[0],B=fr.find(z=>z[1]==='Valeria')||fr.find(z=>z[1]==='Anastasia')||fr[1],
   one=(X,z,o,k,role)=>{const q=Math.sin(t*4.6+o),b=Math.abs(Math.cos(t*4.6+o)),hip=.462-b*.018,n=q>0?q:0,f=q<0?-q:0,ne=[.12-q*.12,1.75+q*.12],ps={hip,A:plant(.075+q*.01,hip+0,n*.035,-n*24),B:plant(-.075+q*.01,hip,f*.035,-f*24),lean:.03+q*.05,near:role?[-.05-q*.35,2.05+q*.3]:ne,far:role?[.25+q*.35,2.25-q*.3]:[.75+q*.25,2.2+q*.3],open:1};if(!role)ps.hold=coco(ne[1]);c.fillStyle='#0d0f1220';c.beginPath();c.ellipse(X,y+h*.012,z*.19,z*.02,0,0,TAU);c.fill();c.save();c.translate(X+q*z*.012,y);if(role===2)c.scale(-1,1);S.person(c,0,0,z,0,role===2?{...k,mark:0}:k,{t:t+o,pose:ps});c.restore()};
  one(x-h*.41,h*.93,1.1,A[3],1);one(x+h*.45,h*.88,2.3,B[3],2);one(x,h,0,S.me,0)}}};
// тихий рисунок на фоне: тон в тон, у каждой игры свой
const BACK={
 run(c,w,h){c.lineWidth=Math.max(16,w*.052);for(let i=0;i<5;i++){c.strokeStyle='#ffffff'+['26','20','1a','14','0e'][i];c.beginPath();c.ellipse(w*1.05,h*1.02,w*(.42+i*.17),h*(.34+i*.16),0,Math.PI,TAU);c.stroke()}},
 hyrox(c,w,h){c.fillStyle='#ffffff18';const s=Math.max(46,w*.13);for(let i=-3;i<16;i+=2){c.beginPath();c.moveTo(i*s,h);c.lineTo((i+1)*s,h);c.lineTo((i+1)*s+h*.45,0);c.lineTo(i*s+h*.45,0);c.fill()}},
 padel(c,w,h){c.strokeStyle='#ffffff1c';c.lineWidth=2;const g=Math.max(26,Math.min(w,900)*.066),y=h*.5;c.beginPath();for(let x=w/2%g;x<w;x+=g){c.moveTo(x,0);c.lineTo(x,y)}for(let q=y;q>0;q-=g){c.moveTo(0,q);c.lineTo(w,q)}c.stroke();c.fillStyle='#ffffff14';c.fillRect(0,y,w,h);c.fillStyle='#ffffff2e';c.fillRect(0,y,w,6);for(const q of[.17,.83])c.fillRect(w*q-3,y,6,h)},
 yoga(c,w,h){const r=Math.min(w*.5,h*.46);for(const[k,a]of[[1.3,'1c'],[1,'26'],[.7,'30']]){c.fillStyle='#ffffff'+a;c.beginPath();c.arc(w/2,h*.62,r*k,0,TAU);c.fill()}},
 party(c,w,h){for(let i=0;i<7;i++){const a=(i-3)*.34,b=.085;c.fillStyle=i%2?'#ff9cc22e':'#ffffff1a';c.beginPath();c.moveTo(w/2,-h*.12);c.lineTo(w/2+Math.tan(a-b)*h*1.3,h*1.18);c.lineTo(w/2+Math.tan(a+b)*h*1.3,h*1.18);c.fill()}}};
document.querySelectorAll('.hm').forEach(sec=>{const T=JSON.parse(sec.dataset.t),q=s=>sec.querySelector(s),en=!!sec.closest('[lang=en]')||H.lang==='en',cv=q('.h-cv'),bg=q('.h-bg'),c=cv.getContext('2d'),stage=q('.h-stage'),word=q('.h-word'),opts=q('.g-opts'),tabs=q('.g-tabs'),games=[...sec.querySelectorAll('.h-games button')],keys=games.map(b=>b.dataset.g),pty=q('.pty');
 const R=[];if(saved&&saved.k&&saved.k.skin)R.push({k:fix(saved.k),n:String(saved.n||'').slice(0,12)});S.TEAMK.forEach(z=>{z[3]=fix({...z[2]})});S.TEAMK.forEach(z=>R.push({k:fix({...z[2]}),n:z[en?1:0]}));S.KITS.slice(1,6).forEach(k=>R.push({k:fix({...k}),n:''}));
 const nick=()=>pick(T.nicks.filter(n=>n!==S.name));{let i=0;R.forEach(e=>{if(!e.n)e.n=T.nicks[i++]})}let ix=0,sel=0,tab=0,vis=false,game=null,slide=0,dir=1;S.me=R[0].k;S.name=R[0].n;
 const name=()=>{q('.h-name').textContent=S.name||'…'},hero=(k,n,d)=>{S.me=fix({...k});S.name=n;dir=d;slide=still?0:1;name()};
 // слово во всю ширину
 const fit=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w)return;{const d=Math.min(2,devicePixelRatio||1),k=bg.getContext('2d');bg.width=w*d;bg.height=h*d;k.scale(d,d);BACK[keys[sel]](k,w,h-14)}word.style.fontSize='100px';word.classList.toggle('br',/[ЙЁ]/i.test(word.textContent));const k=word.scrollWidth||1;word.style.fontSize=Math.min(w*.93/k*100,h*.56,440)+'px'};
 const choose=(i,d,snd)=>{i=(i+keys.length)%keys.length;sel=i;const b=games[i];sec.dataset.g=keys[i];games.forEach((e,k)=>e.setAttribute('aria-pressed',k===i?'true':'false'));word.textContent=b.textContent;const o=S.vs;q('.h-sub').textContent=o&&o.g===keys[i]?(o.n?(en?o.n+': ':o.n+': '):'')+o.p+(en?'. Can you beat it?':'. Побьёшь?'):en?'Pick a game':'Выбери игру';fit();
  if(d&&!still){dir=d;slide=1;word.classList.remove('in');void word.offsetWidth;word.style.setProperty('--d',d);word.classList.add('in')}if(snd)tick(520+i*60)};
 // сцена: только герой и то, что у него в руках
 const paint=now=>{const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w)return;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);fit()}
  field=FIELD[keys[sel]];c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);if(slide>0)slide=Math.max(0,slide-.07);const ed=sec.dataset.s==='edit',a=ACT[ed?'run':keys[sel]],hd=ed&&tab===1,t=still?.3:now/1000,z=ed?h*(hd?1.55:.88):Math.min(h*a.k,w*.92/a.w,620),gy=hd?z+h*.14:h-16,e=slide*slide,x=w/2+(a.dx||0)*z+dir*e*w*.6;
  c.fillStyle='#ffffff';c.fillRect(0,gy-Math.max(6,z*.02),w,h);if(a.sh&&!hd){c.fillStyle='#0d0f1222';c.beginPath();c.ellipse(x,gy+z*.008,z*a.sh,z*.02,0,0,TAU);c.fill()}a.d(c,x,gy,z,t)};
 const loop=now=>{if(!vis)return;if(!H.classList.contains('gaming'))paint(now);requestAnimationFrame(loop)};
 // смена героя
 const mk=(tagn,cls,txt)=>{const e=document.createElement(tagn);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
 const grp=label=>{const g=mk('div','g-grp'),p=mk('p','',label),r=mk('div','g-r');g.append(p,r);opts.append(g);return r};
 const set=p=>{S.me=fix({...S.me,...p});save();tick();render()};
 const chip=(r,txt,on,act)=>{const b=mk('button','g-chip',txt);b.type='button';b.setAttribute('aria-pressed',on?'true':'false');b.onclick=act;r.append(b)};
 const sw=(r,key,v)=>{const b=mk('button','g-sw');b.type='button';b.style.setProperty('--c',v);b.setAttribute('aria-label',T[key]+' '+v);b.setAttribute('aria-pressed',S.me[key]===v?'true':'false');b.onclick=()=>set({[key]:v});r.append(b)};
 const head=(r,v)=>{const b=mk('button','g-hd');b.type='button';b.setAttribute('aria-pressed',S.me.st===v?'true':'false');const m=mk('canvas');m.width=m.height=132;S.face(m,fix({...S.me,st:v,back:0,beard:0}));b.append(m,mk('span','',T[v]));b.onclick=()=>set({st:v});r.append(b)};
 const render=()=>{name();[...tabs.children].forEach((b,i)=>b.setAttribute('aria-selected',i===tab?'true':'false'));const keep=[...opts.querySelectorAll('.g-r')].map(r=>r.scrollLeft);opts.textContent='';const m=S.me;
  if(tab===0){const a=grp(T.sex);chip(a,T.male,!m.fem,()=>set({fem:0}));chip(a,T.fem,!!m.fem,()=>set({fem:1}));const b=grp(T.bd);O.bd.forEach(v=>chip(b,T[v],(m.bd||'reg')===v,()=>set({bd:v})));const e=grp(T.skin);O.skin.forEach(v=>sw(e,'skin',v))}
  else if(tab===1){const a=grp(T.st);HS[m.fem?1:0].forEach(v=>head(a,v));const b=grp(T.hair);O.hair.forEach(v=>sw(b,'hair',v));const e=grp(T.extra);chip(e,T.glass,!!m.glass,()=>set({glass:m.glass?0:1}));if(!m.fem)chip(e,T.beard,!!m.beard,()=>set({beard:m.beard?0:1}));if(m.st==='cap')chip(e,T.back,!!m.back,()=>set({back:m.back?0:1}))}
  else if(tab===2){const a=grp(T.topk);chip(a,T.tee,!m.tank&&!m.crop,()=>set({tank:0,crop:0}));chip(a,T.tank,!!m.tank,()=>set({tank:1,crop:0}));if(m.fem)chip(a,T.crop,!!m.crop,()=>set({crop:1,tank:0}));const b=grp(T.top);O.top.forEach(v=>sw(b,'top',v))}
  else if(tab===3){const e=grp(T.botk);chip(e,T.shorts,!m.leg,()=>set({leg:0}));chip(e,T.leg,!!m.leg,()=>set({leg:1}));const d=grp(T.sh);O.sh.forEach(v=>sw(d,'sh',v));const f=grp(T.shoe);O.shoe.forEach(v=>sw(f,'shoe',v))}
  else{const a=mk('div','g-grp'),p=mk('p','',T.name),inp=mk('input','g-in');inp.maxLength=12;inp.autocomplete='off';inp.value=S.name;inp.setAttribute('aria-label',T.name);inp.oninput=()=>{S.name=inp.value.trim().slice(0,12);save();name()};a.append(p,inp,mk('p','g-hint',T.nameh));opts.append(a)}
  [...opts.querySelectorAll('.g-r')].forEach((r,i)=>r.scrollLeft=keep[i]||0)};
 T.tabs.forEach((n,i)=>{const b=mk('button','',n);b.type='button';b.setAttribute('role','tab');b.onclick=()=>{tab=i;tick(520);opts.scrollTop=0;render()};tabs.append(b)});
 const go=s=>{if(!S.name)S.name=nick();sec.dataset.s=s;if(sec.getBoundingClientRect().top<-4)sec.scrollIntoView({block:'start'});if(s==='edit')render();fit()};
 const next=d=>{ix=(ix+d+R.length)%R.length;hero(R[ix].k,R[ix].n,d);save();tick(d>0?620:540);render()};
 q('.h-who').onclick=()=>{tick();go('edit')};q('.h-done').onclick=()=>{save();tick(880);go('home')};q('.h-prev').onclick=()=>next(-1);q('.h-next').onclick=()=>next(1);q('.h-rnd').onclick=()=>{hero(rnd(),nick(),1);save();tick(760);render()};
 // тусовка
 let ptT=[];const ptEnd=()=>{ptT.forEach(clearTimeout);ptT=[];pty.hidden=true;pty.classList.remove('no');H.classList.remove('gaming','g-pt')},party=()=>{ptEnd();pty.hidden=false;H.classList.add('gaming','g-pt');const bar=pty.querySelector('.pt-bar i'),pc=pty.querySelector('.pt-pc'),no=()=>{pty.classList.add('no');const k=pty.querySelector('canvas').getContext('2d');k.clearRect(0,0,240,240);S.person(k,112,760,700,0,S.MAX,{t:.4,pose:{A:[4,6,0],B:[-5,6,0],lean:0,near:[.12,.2],far:[.1,.18]}});pty.querySelector('.pt-tx').focus({preventScroll:true})};
  if(still){no();return}const t0=performance.now(),f=()=>{if(pty.hidden||pty.classList.contains('no'))return;const z=Math.min(1,(performance.now()-t0)/1700),v=Math.round(99*(1-Math.pow(1-z,3)));bar.style.width=v+'%';pc.textContent=v+'%';if(z<1)requestAnimationFrame(f);else ptT.push(setTimeout(no,650))};bar.style.width='0';requestAnimationFrame(f)};
 pty.querySelector('.pt-x').onclick=ptEnd;pty.querySelector('.pt-back').onclick=ptEnd;addEventListener('keydown',e=>{if(e.code==='Escape'&&!pty.hidden)ptEnd()});
 const play=()=>{save();const v=sec.closest('.view')||document,k=keys[sel],o={hyrox:['.hyx:not(.px):not(.yg)','hyrox'],padel:['.hyx.px','padel'],yoga:['.hyx.yg','yoga']}[k];if(k==='party')return party();if(o){const x=v.querySelector(o[0]);x&&x[o[1]]&&x[o[1]].start();return}const g=game||v.querySelector('.game');g&&g.game.start()};
 q('.h-play').onclick=play;games.forEach((b,i)=>b.onclick=()=>{if(i!==sel)choose(i,i>sel?1:-1,1)});
 let tx=null;stage.addEventListener('pointerdown',e=>{if(!e.target.closest('button,a'))tx=e.clientX});stage.addEventListener('pointerup',e=>{if(tx==null)return;const dx=e.clientX-tx;tx=null;if(Math.abs(dx)<36)return;const d=dx<0?1:-1;sec.dataset.s==='edit'?next(d):choose(sel+d,d,1)});stage.addEventListener('pointercancel',()=>tx=null);
 sec.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d||e.target.matches('input'))return;sec.dataset.s==='edit'?next(d):choose(sel+d,d,1)});
 q('.h-club').onclick=()=>{const n=sec.nextElementSibling;n&&n.scrollIntoView({behavior:still?'auto':'smooth',block:'start'})};
 sec._open=g=>{game=g;scrollTo(0,0);go('home')};
 name();choose(Math.max(0,S.vs?keys.indexOf(S.vs.g):0));if(document.fonts)document.fonts.ready.then(fit);
 new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v&&!vis){vis=true;let own=0;try{own=localStorage.getItem('spk-me')}catch(e){}if(!own){S.me=fix({...R[ix].k});S.name=R[ix].n}name();requestAnimationFrame(loop)}else if(!v)vis=false}).observe(sec)});
// плакаты на страницах клуба: тот же рисунок, что на экране игр
{const L=[...document.querySelectorAll('.ps')].map(el=>{const cv=el.querySelector('.ps-c'),z=S.TEAMK[+el.dataset.who||0];return{el,cv,c:cv.getContext('2d'),b:el.querySelector('.ps-b'),w:el.querySelector('.ps-w'),s:el.querySelector('.ps-s'),a:el.dataset.a,k:z[3]||fix({...z[2]}),n:z[0],on:false,W:0,o:Math.random()*4}});
 const size=p=>{const w=p.s.clientWidth,h=p.s.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w||w===p.W&&h===p.H&&d===p.D)return w;p.W=w;p.H=h;p.D=d;p.cv.width=Math.round(w*d);p.cv.height=Math.round(h*d);if(p.b){p.b.width=w*d;p.b.height=h*d;const k=p.b.getContext('2d');k.scale(d,d);BACK[p.a](k,w,h)}if(p.w)word(p);return w};
 const word=p=>{p.w.style.fontSize='100px';p.w.style.fontSize=Math.min(p.s.clientWidth*(p.el.classList.contains('mini')?.86:.93)/(p.w.scrollWidth||1)*100,p.s.clientHeight*.56,440)+'px'};
 const draw=(p,now)=>{const w=size(p);if(!w)return;const h=p.H,c=p.c,a=ACT[p.a],m=p.el.classList.contains('mini'),cta=p.el.classList.contains('cta'),z=Math.min(h*(cta?.92:a.k),w*.92/a.w,620),gy=h-(m?w*.09:16),x=w/2+(a.dx||0)*z,t=still?.3:now/1000+p.o,me0=S.me,n0=S.name;S.me=p.k;S.name=p.n;field=FIELD[p.a];c.setTransform(p.D,0,0,p.D,0,0);c.clearRect(0,0,w,h);if(!cta){c.fillStyle=m?'#0d0f1216':'#ffffff';c.fillRect(0,gy-Math.max(4,z*.02),w,h)}if(a.sh){c.fillStyle='#0d0f1222';c.beginPath();c.ellipse(x,gy+z*.008,z*a.sh,z*.02,0,0,TAU);c.fill()}a.d(c,x,gy,z,t);S.me=me0;S.name=n0};
 let run=false,last=0;const loop=now=>{const A=L.filter(p=>p.on);if(!A.length){run=false;return}if(now-last>30&&!document.hidden&&!H.classList.contains('gaming')){last=now;A.forEach(p=>draw(p,now))}if(still){run=false;return}requestAnimationFrame(loop)};
 const io=new IntersectionObserver(es=>{for(const e of es){const p=L.find(q=>q.el===e.target);p.on=e.isIntersecting}if(!run){run=true;last=0;requestAnimationFrame(loop)}},{rootMargin:'60px'});L.forEach(p=>io.observe(p.el));
 const again=()=>{L.forEach(p=>{p.W=0;if(p.on)draw(p,performance.now())})};addEventListener('resize',again);if(document.fonts)document.fonts.ready.then(again)}
window.SPKopen=g=>{const f=(g.closest('.view')||document).querySelector('.hm');f&&f._open?f._open(g):g.game.start()}})();
