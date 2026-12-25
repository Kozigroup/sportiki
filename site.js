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

document.addEventListener('click',e=>{const b=e.target.closest('.shr');if(!b)return;const web=/^https?:/.test(location.href)&&window===window.top,base=location.href.split(/[?#]/)[0],u=web?base+(b.dataset.v?'?vs='+encodeURIComponent(b.dataset.v+'.'+((window.SPK&&SPK.name)||'')):''):'',d={title:'Sportiki',text:b.dataset.x,url:u},ok=()=>{const sp=b.querySelector('span')||b;if(sp._t)return;sp._t=sp.textContent;sp.textContent=b.dataset.ok;setTimeout(()=>{sp.textContent=sp._t;sp._t=null},1800)},copy=()=>{const t=(b.dataset.x+' '+u).trim(),old=()=>{try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const r=document.execCommand('copy');a.remove();r&&ok()}catch(e){}};try{navigator.clipboard.writeText(t).then(ok,old)}catch(e){old()}};if(navigator.share&&web)navigator.share(d).catch(e=>{if(!e||e.name!=='AbortError')copy()});else copy()});

