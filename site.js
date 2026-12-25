// Навигация, переходы, закреплённые экраны
{const D=document,H=D.documentElement,$=(s,r=D)=>[...r.querySelectorAll(s)],cl=(v,a,b)=>Math.min(b,Math.max(a,v)),still=matchMedia('(prefers-reduced-motion:reduce)');
H.classList.add('js');const wipe=D.getElementById('wipe'),COL={run:'blue',hyrox:'ink',padel:'pink',acts:'blue',events:'ink',team:'pink',igor:'ink',maxim:'ink',home:'blue'};
let busy=false;const wait=ms=>new Promise(r=>setTimeout(r,ms));
// переход: косая плашка закрывает экран, страница меняется, плашка уходит
async function go(url,swap,key){if(busy)return;busy=true;for(const d of $('dialog[open]'))d.close();if(still.matches){swap();busy=false;return}
 wipe.className='in '+(COL[key]||'blue');await wait(430);swap();await wait(90);wipe.classList.replace('in','out');await wait(520);wipe.className='';busy=false}
const views=$('.view');
// «Назад» на телефоне закрывает игру, а не уводит с сайта
{const C=H.classList;let on=C.contains('gaming'),skip=false;
 const shut=()=>{const v=$('.view:not([hidden])')[0]||D;for(const q of['.pty:not([hidden]) .pt-x','.hyx:not([hidden]) .hy-x','.game.play .stop','.game.over .x']){const b=v.querySelector(q);if(b){b.click();return}}};
 try{if(history.state&&history.state.spk)history.replaceState(null,'')}catch(e){}
 new MutationObserver(()=>{const g=C.contains('gaming');if(g===on)return;on=g;try{if(g)history.pushState({spk:1},'');else if(history.state&&history.state.spk){skip=true;history.back()}}catch(e){}}).observe(H,{attributes:true,attributeFilter:['class']});
 addEventListener('popstate',()=>{if(skip){skip=false;return}if(C.contains('gaming'))shut()})}
if(views.length){const show=()=>{const k=location.hash.slice(1),v=D.getElementById('v-'+k)||D.getElementById('v-home');views.forEach(e=>e.hidden=e!==v);H.lang=v.lang;scrollTo(0,0);tick();dispatchEvent(new Event('s3kick'))};
 D.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();const k=a.getAttribute('href').slice(1);if(k===location.hash.slice(1)||(!location.hash&&k==='home')){for(const d of $('dialog[open]'))d.close();scrollTo({top:0,behavior:'smooth'});return}go('',()=>{try{history.pushState(null,'','#'+k)}catch{location.hash=k}show()},k.replace('en-',''))});
 addEventListener('popstate',show);addEventListener('hashchange',show);if(location.hash)setTimeout(show)}
else{D.addEventListener('click',e=>{const a=e.target.closest('a[href^="/"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();go('',()=>{try{sessionStorage.w=a.dataset.k||'blue'}catch{}location.href=a.href},a.dataset.k)});
 let w;try{w=sessionStorage.w;sessionStorage.removeItem('w')}catch{}if(w&&!still.matches){wipe.className='out '+(COL[w]||'blue');setTimeout(()=>wipe.className='',540)}addEventListener('pageshow',e=>{if(e.persisted){wipe.className='';busy=false}})}
// меню
D.addEventListener('click',e=>{const b=e.target.closest('.burger');if(b){(b.closest('.view')||D).querySelector('dialog').showModal();return}if(e.target.closest('.shut'))e.target.closest('dialog').close()});
// закреплённые экраны
const steps=$('.steps').map(el=>({el,n:$('.pn',el).length,pn:$('.pn',el),tx:$('.tx',el),nb:$('.nb button',el),e:0}));
for(const s of steps)s.nb.forEach((b,i)=>b.addEventListener('click',()=>{const r=s.el.getBoundingClientRect(),run=r.height-innerHeight;scrollTo({top:scrollY+r.top+run*i/(s.n-1)+1,behavior:still.matches?'auto':'smooth'})}));
const pans=$('.pan').map(el=>({el,im:el.querySelector('img,video'),v:!!el.querySelector('video'),b:el.querySelector('.big')}));let raf=0;
function tick(){raf=0;let more=false;const vh=innerHeight,vw=H.clientWidth;
 for(const s of steps){if(!s.el.offsetParent)continue;const r=s.el.getBoundingClientRect();if(r.bottom<-50||r.top>vh+50){if(s.on!=null)continue}const x=cl(-r.top/Math.max(r.height-vh,vh*.6),0,1)*(s.n-1),i=Math.min(s.n-2,Math.floor(x)),f=cl((x-i-.24)/.52,0,1),T=i+f*f*(3-2*f);
  s.e=still.matches?Math.round(T):s.e+(T-s.e)*.22;if(Math.abs(T-s.e)>.002)more=true;else s.e=T;s.el._e=s.e;
  s.pn.forEach((p,k)=>{const v=cl(s.e-k+1,0,1);if(k)p.style.clipPath=v>=1?'none':`polygon(${120-v*140}% 0,120% 0,120% 100%,${100-v*140}% 100%)`;p.style.visibility=v>0&&s.e-k<1.02?'visible':'hidden';p.firstElementChild.style.transform=`translateX(${(k-s.e)*46}%)`});
  const on=Math.round(s.e);s.tx.forEach((t,k)=>{const a=cl(1-Math.abs(s.e-k)*2.6,0,1);t.style.opacity=a;t.style.visibility=a>.02?'visible':'hidden';t.style.transform=`translateY(${(k-s.e)*60}px)`});
  if(on!==s.on){s.on=on;s.nb.forEach((b,k)=>b.setAttribute('aria-current',k===on));s.el.dataset.tone=s.pn[on].dataset.tone}}
 for(const p of pans){if(!p.el.offsetParent)continue;const r=p.el.getBoundingClientRect();if(r.bottom<0||r.top>vh)continue;const v=still.matches?.5:cl(-r.top/Math.max(r.height-vh,vh*.6),0,1),w=p.im.offsetWidth;(p.im._alt||p.im).style.transform=p.v?`scale(${1.12-.12*v})`:w>vw*1.12?`translateX(${-(w-vw)*v}px)`:`scale(${1.22-.22*v})`;if(p.b)p.b.style.transform=`translateX(${(1-v)*7}%)`}
 for(const v of(views.length?views.filter(v=>!v.hidden):[D])){const d=v.querySelector('.dock');const e=(v.querySelector?v:D).querySelector('.cta');d&&d.classList.toggle('on',scrollY>vh*.7&&!(e&&e.getBoundingClientRect().top<vh*.55))}
 if(more)ask()}
const ask=()=>{if(!raf)raf=requestAnimationFrame(tick)};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);tick();
// видео: без звука, играет только на экране. Нет автозапуска (экономия заряда) - остаётся кадр, запуск по касанию
{const vs=$('video[data-v]'),urls={},load=window.loadV=v=>{if(v._l)return;v._l=1;const k=v.dataset.v,d=window.VID&&VID[k];if(d){const u=urls[k]||(urls[k]=URL.createObjectURL(new Blob([Uint8Array.from(atob(d),c=>c.charCodeAt(0))],{type:'video/mp4'})));v.src=u}else v.src=k;v.addEventListener('error',()=>alt(v));setTimeout(()=>{if(v.paused||v.readyState<2)alt(v)},2600)};
 // видео не пошло (экономия заряда, запреты браузера): показываем тот же ролик анимированной картинкой
 const alt=v=>{if(v._alt)return;const k=v.dataset.v,a=window.VIDA&&VIDA[k.replace(/.*\//,'').replace('.mp4','')],i=new Image();i.className='vf';i.alt=v.getAttribute('aria-label')||'';i.src=a?'data:image/webp;base64,'+a:k.replace('.mp4','-anim.webp');v._alt=i;i.onload=()=>{v.before(i);v.style.display='none';i.style.transform=v.style.transform}};
 const io=new IntersectionObserver(es=>{for(const{target:v,isIntersecting:on}of es){v._on=on;if(on&&!still.matches){load(v);v.muted=true;v.play().then(()=>{v._ok=1}).catch(()=>{})}else v.pause()}},{rootMargin:'30% 0px'});vs.forEach(v=>io.observe(v));
 D.addEventListener('touchend',()=>{for(const v of vs)if(v._on&&v.paused&&!still.matches)v.play().catch(()=>{})},{passive:true})}
// карусели: стрелки и перетаскивание мышью
for(const r of $('.rail')){const l=r.querySelector('ul'),st=()=>l.firstElementChild.offsetWidth+14;r.addEventListener('click',e=>{const b=e.target.closest('.ar');if(b)l.scrollBy({left:st()*(b.dataset.d),behavior:'smooth'})});
 let x=null,s0,mv=0;l.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;x=e.clientX;s0=l.scrollLeft;mv=0});addEventListener('pointermove',e=>{if(x==null)return;mv=Math.max(mv,Math.abs(e.clientX-x));if(mv>5){l.classList.add('drag');l.scrollLeft=s0-(e.clientX-x)}});addEventListener('pointerup',()=>{x=null;l.classList.remove('drag')});l.addEventListener('click',e=>{if(mv>5){e.preventDefault();e.stopPropagation();mv=0}},true);l.addEventListener('dragstart',e=>e.preventDefault())}
// игра из нижней кнопки; с внутренних страниц сначала переход на главную
try{if(sessionStorage.play){sessionStorage.removeItem('play');addEventListener('load',()=>$('.game')[0]?.game.start())}}catch{}
D.addEventListener('click',e=>{const b=e.target.closest('.play1');if(!b)return;const g=(b.closest('.view')||D).querySelector('.game');if(g){e.preventDefault();e.stopImmediatePropagation();(window.SPKopen||(q=>q.game.start()))(g)}else if(!views.length)try{sessionStorage.play=1}catch{}else setTimeout(()=>{const q=$('.view:not([hidden]) .game')[0];q&&(window.SPKopen||(z=>z.game.start()))(q)},1100)},true)
// заставка уходит, когда всё готово
{const s=D.getElementById('splash'),go=()=>s&&s.classList.add('go');if(s){D.readyState==='complete'?setTimeout(go,350):addEventListener('load',()=>setTimeout(go,350));setTimeout(go,6000)}}}

// меню игры: герой → настройка → выбор игры
(()=>{const S=window.SPK;if(!S)return;const INK='#0d0f12',PINK='#ff9cc2',BLUE='#60a9dc',H=document.documentElement;
const O={skin:['#f7cbb0','#edb48f','#dc9f78','#c98960','#9c6240','#6b4128'],hair:['#1b1210','#4c2c1d','#b5512e','#b98546','#e0ab55','#d9d9de',PINK],top:[PINK,'#ffffff','#1d2129',BLUE,'#ffd23f','#1f7a63','#ff6a4d'],sh:['#1b1f27','#1b5fae','#3b4250',PINK,'#ffffff'],shoe:['#ffffff',PINK,'#1d2129','#ffd23f',BLUE],st:['short','curly','tail','bun','bob','bald','cap'],bd:['slim','reg','ath','str','big']};
const HS=[['short','curly','cap','bald'],['tail','bun','bob','curly','short','cap']];
const fix=k=>{if(!HS[k.fem?1:0].includes(k.st))k.st=HS[k.fem?1:0][0];const dk=['#1d2129','#1f7a63','#ff6a4d','#22252c'].includes(k.top);k.cap=k.cap&&k.cap!==INK&&k.cap!==PINK?k.cap:k.top===INK||k.top==='#1d2129'?PINK:INK;k.mark=dk?'#fff':INK;k.shoe=k.shoe||'#ffffff';k.acc=k.acc||BLUE;if(!k.fem)k.crop=0;else k.beard=0;if(k.crop)k.tank=0;if(k.st!=='cap')k.back=0;return k};
const same=(a,b)=>JSON.stringify(fix({...a}))===JSON.stringify(fix({...b}));
let saved=null;try{saved=JSON.parse(localStorage.getItem('spk-me'))}catch(e){}
let chosen=!!(saved&&saved.k);const save=()=>{chosen=true;try{localStorage.setItem('spk-me',JSON.stringify({k:S.me,n:S.name}))}catch(e){}};
const pick=a=>a[Math.random()*a.length|0],rnd=()=>{const fem=Math.random()<.5;return fix({skin:pick(O.skin),hair:pick(O.hair.slice(0,6)),top:pick(O.top),sh:pick(O.sh.slice(0,3)),shoe:pick(O.shoe),st:pick(fem?['tail','bun','bob','curly','cap']:['cap','short','curly','bald','short']),fem:fem?1:0,leg:fem&&Math.random()<.6?1:0,crop:fem&&Math.random()<.35?1:0,tank:!fem&&Math.random()<.3?1:0,beard:!fem&&Math.random()<.45?1:0,glass:Math.random()<.25?1:0,bd:pick(['slim','reg','reg','ath','ath','str','big'])})};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let ac=null;const tick=(f=660)=>{try{if(localStorage.getItem('sportiki-mute')==='1')return}catch(e){}try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=ac||new A();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='square';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.03,t);g.gain.exponentialRampToValueAtTime(.0001,t+.07);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.09)}catch(e){}};
document.querySelectorAll('.fun.g').forEach(sec=>{const T=JSON.parse(sec.dataset.t),q=s=>sec.querySelector(s),en=!!sec.closest('[lang=en]')||H.lang==='en',cv=q('.g-cv'),bg=q('.g-bg'),stage=q('.g-stage'),opts=q('.g-opts'),tabs=q('.g-tabs');
 // ростер: свой (если есть), команда, готовые
 const R=[];if(saved&&saved.k&&saved.k.skin)R.push({k:fix(saved.k),n:String(saved.n||'').slice(0,12),tag:'own'});S.TEAMK.forEach(z=>R.push({k:fix({...z[2]}),n:z[en?1:0],tag:'team'}));S.KITS.slice(1,6).forEach(k=>R.push({k:fix({...k}),n:'',tag:'ready'}));
 const nick=()=>{const f=T.nicks.filter(n=>n!==S.name);return pick(f)};{let i=0;R.forEach(e=>{if(!e.n)e.n=e.tag==='own'?nick():T.nicks[i++]})}let ix=0,scr='hero',tab=0,vis=false,game=null,slide=0,dir=1,tag=R[0].tag;S.me=R[0].k;S.name=R[0].n;
 const setHero=(e,d)=>{S.me=fix({...e.k});S.name=e.n;tag=e.tag;dir=d||1;slide=still?0:1;label()};
 const label=()=>{q('.g-name').textContent=S.name||'…'};
 // сцена
 const paint=now=>{const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w)return;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  const Hc=Math.min(h*.6,w*.92),pad=Math.max(40,Hc*.2),ih=Hc*2.25;bg.style.height=ih+'px';bg.style.bottom=(pad-ih*.071)+'px';
  const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);const gy=h-pad,t=now/1000;if(slide>0)slide=Math.max(0,slide-.05);const pr=q('.g-panel').getBoundingClientRect(),sr=stage.getBoundingClientRect(),vw=pr.top<sr.top+sr.height*.5&&pr.left>sr.left+120?pr.left-sr.left:w,e=slide*slide,x=vw/2+dir*e*vw*.7;bg.style.left=vw/2+'px';
  const g0=gy-Hc*.045,sp=still?0:t*Hc*1.5,gap=Hc*.62;c.fillStyle='#f3e4dc';c.fillRect(0,g0,w,h-g0);c.fillStyle='#ffffff';c.fillRect(0,g0,w,Hc*.018);c.fillStyle='#e3cfc6';for(let i=-1;i<w/gap+2;i++){const lx=i*gap-(sp%gap);c.beginPath();c.moveTo(lx,g0+Hc*.018);c.lineTo(lx-Hc*.1,h);c.lineTo(lx-Hc*.1+2.5,h);c.lineTo(lx+2.5,g0+Hc*.018);c.fill()}
  c.fillStyle='#0d0f1226';c.beginPath();c.ellipse(x,gy+Hc*.012,Hc*.2,Hc*.03,0,0,7);c.fill();S.person(c,x,gy,Hc,still?2.2:t*9,S.me,{t})};
 const loop=now=>{if(!vis)return;paint(now);requestAnimationFrame(loop)};
 // настройка
 const mk=(tagn,cls,txt)=>{const e=document.createElement(tagn);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
 const grp=label=>{const g=mk('div','g-grp'),p=mk('p','',label),r=mk('div','g-r');g.append(p,r);opts.append(g);return r};
 const set=p=>{S.me=fix({...S.me,...p});tag='own';save();tick();render()};
 const chip=(r,txt,on,act)=>{const b=mk('button','g-chip',txt);b.type='button';b.setAttribute('aria-pressed',on?'true':'false');b.onclick=act;r.append(b);return b};
 const sw=(r,key,v)=>{const b=mk('button','g-sw');b.type='button';b.style.setProperty('--c',v);b.setAttribute('aria-label',T[key]+' '+v);b.setAttribute('aria-pressed',S.me[key]===v?'true':'false');b.onclick=()=>set({[key]:v});r.append(b)};
 const headBtn=(r,v)=>{const b=mk('button','g-hd');b.type='button';b.setAttribute('aria-pressed',S.me.st===v?'true':'false');const m=mk('canvas');m.width=m.height=132;S.face(m,fix({...S.me,st:v,back:0,beard:0}));b.append(m,mk('span','',T[v]));b.onclick=()=>set({st:v});r.append(b)};
 const render=()=>{label();[...tabs.children].forEach((b,i)=>b.setAttribute('aria-selected',i===tab?'true':'false'));const keep=[...opts.querySelectorAll('.g-r')].map(r=>r.scrollLeft);opts.textContent='';const m=S.me;
  if(tab===0){const a=grp(T.sex);chip(a,T.male,!m.fem,()=>set({fem:0}));chip(a,T.fem,!!m.fem,()=>set({fem:1}));const b=grp(T.bd);O.bd.forEach(v=>chip(b,T[v],(m.bd||'reg')===v,()=>set({bd:v})));const c=grp(T.skin);O.skin.forEach(v=>sw(c,'skin',v))}
  else if(tab===1){const a=grp(T.st);HS[m.fem?1:0].forEach(v=>headBtn(a,v));const b=grp(T.hair);O.hair.forEach(v=>sw(b,'hair',v));const c=grp(T.extra);chip(c,T.glass,!!m.glass,()=>set({glass:m.glass?0:1}));if(!m.fem)chip(c,T.beard,!!m.beard,()=>set({beard:m.beard?0:1}));if(m.st==='cap')chip(c,T.back,!!m.back,()=>set({back:m.back?0:1}))}
  else if(tab===2){const a=grp(T.topk);chip(a,T.tee,!m.tank&&!m.crop,()=>set({tank:0,crop:0}));chip(a,T.tank,!!m.tank,()=>set({tank:1,crop:0}));if(m.fem)chip(a,T.crop,!!m.crop,()=>set({crop:1,tank:0}));const b=grp(T.top);O.top.forEach(v=>sw(b,'top',v))}
  else if(tab===3){const c=grp(T.botk);chip(c,T.shorts,!m.leg,()=>set({leg:0}));chip(c,T.leg,!!m.leg,()=>set({leg:1}));const d=grp(T.sh);O.sh.forEach(v=>sw(d,'sh',v));const e=grp(T.shoe);O.shoe.forEach(v=>sw(e,'shoe',v))}
  else{const a=mk('div','g-grp'),p=mk('p','',T.name),inp=mk('input','g-in');inp.maxLength=12;inp.autocomplete='off';inp.value=S.name;inp.setAttribute('aria-label',T.name);inp.oninput=()=>{S.name=inp.value.trim().slice(0,12);tag='own';save();label()};a.append(p,inp,mk('p','g-hint',T.nameh));opts.append(a)}
  [...opts.querySelectorAll('.g-r')].forEach((r,i)=>r.scrollLeft=keep[i]||0)};
 T.tabs.forEach((n,i)=>{const b=mk('button','',n);b.type='button';b.setAttribute('role','tab');b.onclick=()=>{tab=i;tick(520);render()};tabs.append(b)});
 // шаги
 const go=(s,keep)=>{if(!S.name){S.name=nick();if(chosen)save()}scr=s;sec.dataset.s=s;q('.fbk').hidden=s==='hero';[...q('.g-dots').children].forEach((d,i)=>{const on=i===(s==='pick'?1:0);d.className=on?'on':'';d.firstChild.toggleAttribute('aria-current',on)});if(!keep&&sec.getBoundingClientRect().top<-4)sec.scrollIntoView({block:'start'});q('.g-panel').scrollTop=0;if(s==='edit')render();else label();if(s==='pick'){const i=last>=0?last:vs();pickc(i);gl.scrollLeft=i?cards[i].offsetLeft-(gl.clientWidth-cards[i].offsetWidth)/2:0}};
 [...q('.g-dots').children].forEach((d,i)=>d.firstChild.onclick=()=>{if(i&&scr!=='pick')save();tick(i?880:440);go(i?'pick':'hero')});
 const step=d=>{ix=(ix+d+R.length)%R.length;setHero(R[ix],d);tick(d>0?620:540)};
 q('.g-prev').onclick=()=>step(-1);q('.g-next').onclick=()=>step(1);
 let tx=null;stage.addEventListener('pointerdown',e=>{if(scr==='hero'&&!e.target.closest('button'))tx=e.clientX});stage.addEventListener('pointerup',e=>{if(tx!=null){const dx=e.clientX-tx;tx=null;if(Math.abs(dx)>36)step(dx<0?1:-1)}});stage.addEventListener('pointercancel',()=>tx=null);
 sec.addEventListener('keydown',e=>{if(scr!=='hero'||e.target.matches('input'))return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
 q('.g-rnd').onclick=()=>{S.me=rnd();S.name=nick();tag='rnd';dir=1;slide=still?0:1;tick(760);label()};
 q('.g-edit').onclick=()=>{tick();go('edit')};q('.g-ok').onclick=()=>{save();tick(880);go('pick')};q('.g-done').onclick=()=>{save();tick(880);go('pick')};
 q('.fbk').onclick=()=>{tick(440);go(scr==='edit'?'hero':'hero')};
 const gl=q('.gl'),cards=[...gl.children],play=q('.g-play');let sel=0,last=-1,ptT=[];const pty=q('.pty'),ptEnd=()=>{ptT.forEach(clearTimeout);ptT=[];pty.hidden=true;pty.classList.remove('no');H.classList.remove('gaming','g-pt')},party=()=>{ptEnd();pty.hidden=false;H.classList.add('gaming','g-pt');const bar=pty.querySelector('.pt-bar i'),pc=pty.querySelector('.pt-pc'),no=()=>{pty.classList.add('no');const k=pty.querySelector('canvas').getContext('2d');k.clearRect(0,0,240,240);window.SPK&&SPK.maxHead&&SPK.person(k,112,760,700,0,SPK.MAX,{t:.4,pose:{A:[4,6,0],B:[-5,6,0],lean:0,near:[.12,.2],far:[.1,.18]}});pty.querySelector('.pt-tx').focus({preventScroll:true})};
  if(still){no();return}const t0=performance.now(),f=()=>{if(pty.hidden||pty.classList.contains('no'))return;const z=Math.min(1,(performance.now()-t0)/1700),v=Math.round(99*(1-Math.pow(1-z,3)));bar.style.width=v+'%';pc.textContent=v+'%';if(z<1)requestAnimationFrame(f);else ptT.push(setTimeout(no,650))};bar.style.width='0';requestAnimationFrame(f)};
 pty.querySelector('.pt-x').onclick=ptEnd;pty.querySelector('.pt-back').onclick=ptEnd;addEventListener('keydown',e=>{if(e.code==='Escape'&&!pty.hidden)ptEnd()});
 const run=()=>{save();last=sel;const v=sec.closest('.view')||document;if(cards[sel].classList.contains('go-pt')){party();return}if(cards[sel].classList.contains('go-hx')){const x=v.querySelector('.hyx:not(.px):not(.yg)');x&&x.hyrox&&x.hyrox.start();return}if(cards[sel].classList.contains('go-yg')){const x=v.querySelector('.hyx.yg');x&&x.yoga&&x.yoga.start();return}if(cards[sel].classList.contains('go-px')){const x=v.querySelector('.hyx.px');x&&x.padel&&x.padel.start();return}const g=game||(sec.closest('.view')||document).querySelector('.game');g&&g.game.start()};
 const vs=()=>{const o=window.SPK&&SPK.vs;return o?Math.max(0,['run','hyrox','padel','yoga'].indexOf(o.g)):0};{const o=window.SPK&&SPK.vs;if(o){const en=(sec.closest('[lang]')||H).lang==='en',e=document.createElement('p'),b=document.createElement('b'),s=document.createElement('span');e.className='g-vs';b.textContent=o.n?(en?`${o.n} challenges you`:`${o.n} бросает тебе вызов`):en?'You are challenged':'Тебе бросили вызов';s.textContent=cards[vs()].dataset.n+': '+o.p+(en?' points to beat':' очков. Побьёшь?');e.append(b,s);sec.querySelector('.g-stage').append(e)}}
 const pickc=(i,scroll)=>{sel=i;cards.forEach((c,k)=>c.setAttribute('aria-pressed',k===i?'true':'false'));const ok=cards[i].classList.contains('go1');play.disabled=!ok;play.textContent=ok?play.dataset.go+': '+cards[i].dataset.n:cards[i].dataset.n+' · '+play.dataset.soon;if(scroll)gl.scrollTo({left:cards[i].offsetLeft-(gl.clientWidth-cards[i].offsetWidth)/2,behavior:still?'auto':'smooth'})};
 cards.forEach((c,i)=>c.onclick=()=>{if(sel===i&&c.classList.contains('go1'))return run();tick(600);go2=i;pickc(i,1)});play.onclick=()=>{if(!play.disabled)run()};
 let st=0,go2=-1;const near=()=>{st=0;const m=gl.scrollLeft+gl.clientWidth/2;let b=0,bd=1e9;cards.forEach((c,i)=>{const d=Math.abs(c.offsetLeft+c.offsetWidth/2-m);if(d<bd){bd=d;b=i}});if(go2>=0){if(b!==go2)return;go2=-1}if(b!==sel)pickc(b)};gl.addEventListener('scroll',()=>{if(!st)st=requestAnimationFrame(near)},{passive:true});for(const e of['pointerdown','wheel'])gl.addEventListener(e,()=>go2=-1,{passive:true});pickc(0);
 q('.abc').onclick=()=>{const n=sec.nextElementSibling;n&&n.scrollIntoView({behavior:still?'auto':'smooth',block:'start'})};
 sec._open=g=>{game=g;scrollTo(0,0);go(chosen?'pick':'hero')};label();go('hero',1);
 new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v&&!vis){vis=true;if(!chosen&&scr==='hero'&&tag!=='rnd'){setHero(R[ix]);slide=0}requestAnimationFrame(loop)}else if(!v)vis=false}).observe(sec)});
window.SPKopen=g=>{const f=(g.closest('.view')||document).querySelector('.fun');f&&f._open?f._open(g):g.game.start()}})();
document.addEventListener('click',e=>{const b=e.target.closest('.shr');if(!b)return;const web=/^https?:/.test(location.href)&&window===window.top,base=location.href.split(/[?#]/)[0],u=web?base+(b.dataset.v?'?vs='+encodeURIComponent(b.dataset.v+'.'+((window.SPK&&SPK.name)||'')):''):'',d={title:'Sportiki',text:b.dataset.x,url:u},ok=()=>{const sp=b.querySelector('span')||b;if(sp._t)return;sp._t=sp.textContent;sp.textContent=b.dataset.ok;setTimeout(()=>{sp.textContent=sp._t;sp._t=null},1800)},copy=()=>{const t=(b.dataset.x+' '+u).trim(),old=()=>{try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const r=document.execCommand('copy');a.remove();r&&ok()}catch(e){}};try{navigator.clipboard.writeText(t).then(ok,old)}catch(e){old()}};if(navigator.share&&web)navigator.share(d).catch(e=>{if(!e||e.name!=='AbortError')copy()});else copy()});

