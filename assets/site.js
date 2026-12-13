/* تفاعل الصفحات الثابتة: الإضاءة والبطاقات والسحب والنسخ والطباعة ووضع القراءة */
(()=>{
const root=document.documentElement.dataset.root,kind=document.documentElement.dataset.page;
const app=document.getElementById('app'),peek=document.getElementById('peek'),$=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';

/* روابط النسخة القديمة: #labid-bayt-5 و#imru-gharib */
if(kind==='home'){const m=decodeURIComponent(location.hash).match(/^#([a-z]+)[-\/](?:bayt-(\d+)|(gharib|faras))$/);
 if(m&&m[1]!=='gharib')location.replace(root+m[1]+'/'+(m[2]||m[3])+'/');
 else if(location.hash==='#search'||location.hash==='#gharib-all')location.replace(root+(location.hash==='#search'?'search/':'gharib/'))}

app.addEventListener('click',e=>{const g=e.target.closest('[data-href]');if(g&&!e.target.closest('a')){location.href=g.dataset.href}});

/* جدول الأبيات ووضع القراءة */
if(kind==='poem'){
 const show=v=>{app.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v));$('v-list').hidden=v!=='list';$('v-read').hidden=v!=='read'};
 try{if(localStorage.getItem('fv')==='read')show('read')}catch(e){}
 app.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b){show(b.dataset.view);try{localStorage.setItem('fv',b.dataset.view)}catch(x){}}});
 $('tov').onclick=()=>$('abyat').scrollIntoView({behavior:calm,block:'start'});
}

/* فهرس غريب المعلقة */
if(kind==='gharib1'){
 const strip=s=>s.replace(/[ً-ْٰـ]/g,'').replace(/[أإآ]/g,'ا'),L=$('glist');
 const rows=[...L.children].map(el=>({el,h:el.classList.contains('gh'),t:strip([...el.querySelectorAll('.rt,.gw,.gm')].map(x=>x.textContent).join(' '))}));
 const none=document.createElement('p');none.className='hint';none.hidden=true;none.textContent='لا نتيجة. جرّب جذرًا ثلاثيًا أو كلمة من المعنى.';L.after(none);
 const draw=()=>{const q=strip($('gq').value.trim());let head=null,n=0;rows.forEach(r=>{if(r.h){head=r.el;head.hidden=!!q;return}const ok=!q||r.t.includes(q);r.el.hidden=!ok;if(ok){n++;if(head)head.hidden=false}});none.hidden=n>0};
 $('gq').addEventListener('input',draw);if($('gq').value)draw();
}

/* صفحة البيت */
if(kind==='verse'){
 const CM={};app.querySelectorAll('.card').forEach(c=>{const m=c.querySelector('.mn').cloneNode(true);m.querySelectorAll('.src').forEach(x=>x.remove());CM[c.dataset.k]={w:c.querySelector('.hw').innerHTML,m:m.textContent.replace(/\s+/g,' ').replace(/ ([.،؛:])/g,'$1').trim()}});
 let cur=null;
 const activate=(k,from)=>{
  app.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));
  if(!k||cur===k&&from!=='card'){cur=null;peek.hidden=true;return}
  cur=k;app.querySelectorAll(`[data-k="${k}"]`).forEach(e=>e.classList.add('on'));
  if(from==='card'){peek.hidden=true;const m=app.querySelector('.mainsvg'),r=m&&m.getBoundingClientRect();if(r&&from!=='link'&&(r.bottom<0||r.top>innerHeight))m.scrollIntoView({behavior:calm,block:'center'});return}
  if(from==='link'){peek.hidden=true;return}
  const c=CM[k];if(!c)return;
  peek.innerHTML=`<div class="pw">${c.w}</div><div class="pm"></div><div class="pa"><button class="btn" id="pgo">البطاقة</button><button class="btn" id="px" aria-label="إغلاق">✕</button></div>`;
  peek.querySelector('.pm').textContent=c.m.length>150?c.m.slice(0,148)+'…':c.m;peek.hidden=false;
  $('pgo').onclick=()=>{const el=$('c-'+k);el&&el.scrollIntoView({behavior:calm,block:'center'});peek.hidden=true};
  $('px').onclick=()=>activate(null);
 };
 const hit=e=>{if(e.target.closest('a,button,input'))return null;return e.target.closest('[data-k]')};
 app.addEventListener('click',e=>{const el=hit(e);if(el)activate(el.dataset.k,el.classList.contains('card')?'card':'x')});
 app.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=hit(e);if(el){e.preventDefault();activate(el.dataset.k,el.classList.contains('card')?'card':'x')}});
 /* الوصول من البحث أو الفهرس إلى بطاقة بعينها */
 const land=()=>{const m=location.hash.match(/^#c-(.+)$/);if(m){const k=decodeURIComponent(m[1]),el=$('c-'+k);if(el){cur=null;activate(k,'link');el.scrollIntoView({block:'center'})}}};
 land();addEventListener('hashchange',land);

 const sh=app.querySelectorAll('#hero .sh'),stick=document.createElement('div');stick.id='stick';stick.hidden=true;
 const num=document.createElement('span');num.className='sn';num.textContent=app.querySelector('.subnav [aria-current]').textContent.replace('البيت','').trim();
 const st=document.createElement('span');st.className='st';st.textContent=sh[0].textContent+' ✻ '+sh[1].textContent;stick.append(num,st);document.body.appendChild(stick);
 stick.addEventListener('click',()=>scrollTo({top:0,behavior:calm}));
 if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(x=>{stick.hidden=x.isIntersecting})).observe($('hero'));

 $('cplink').onclick=async()=>{const link=location.origin+location.pathname,msg=$('cpmsg');
  try{await navigator.clipboard.writeText(link);msg.textContent='نُسخ الرابط.'}
  catch(e){msg.textContent='تعذّر النسخ التلقائي، فانسخه من هنا: ';const i=document.createElement('input');i.className='gsearch cpbox';i.readOnly=true;i.dir='ltr';i.value=link;i.setAttribute('aria-label','رابط البيت');msg.append(i);i.focus();i.select()}};
 $('prt').onclick=()=>print();

 let tx=null,ty=0,tt=0;
 document.addEventListener('touchstart',e=>{if(e.touches.length!==1){tx=null;return}tx=e.touches[0].clientX;ty=e.touches[0].clientY;tt=Date.now()},{passive:true});
 document.addEventListener('touchend',e=>{if(tx===null)return;const t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;tx=null;
  if(Date.now()-tt>700||Math.abs(dx)<70||Math.abs(dy)>45||e.target.closest&&e.target.closest('input'))return;
  const a=app.querySelector(`.subnav a[rel="${dx>0?'next':'prev'}"]`);if(a)location.href=a.href},{passive:true});
}

/* الطباعة تُظهر المطويّ، ثم يعود كما كان */
let shut=[];
addEventListener('beforeprint',()=>{shut=[...document.querySelectorAll('details:not([open])')];shut.forEach(d=>d.open=true)});
addEventListener('afterprint',()=>{shut.forEach(d=>d.open=false);shut=[]});
})();
