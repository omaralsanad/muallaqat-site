(()=>{
const ROOT=document.documentElement.dataset.root,SITE="شرح المعلقات التفاعلي",META=[{"id":"imru","title":"معلقة امرئ القيس"},{"id":"tarafa","title":"معلقة طرفة بن العبد"},{"id":"zuhayr","title":"معلقة زهير بن أبي سلمى"},{"id":"antara","title":"معلقة عنترة بن شداد"},{"id":"amr","title":"معلقة عمرو بن كلثوم"},{"id":"labid","title":"معلقة لبيد بن ربيعة"},{"id":"harith","title":"معلقة الحارث بن حلّزة"},{"id":"nabigha","title":"معلقة النابغة الذبياني"},{"id":"aasha","title":"معلقة الأعشى"},{"id":"abid","title":"معلقة عبيد بن الأبرص"}];
const metaOf=id=>META.find(m=>m.id===id)||null;const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);const strip=s=>s.replace(/[ً-ْٰـ]/g,'').replace(/[أإآ]/g,'ا');const cnt=n=>n%100>10?ar(n)+' بيتًا':n%100>2?ar(n)+' أبيات':ar(n)+' بيت';
const app=document.getElementById('dyn'),header=()=>'',FOOT='';
const GA={q:'',pid:'',let:'',max:150};
const short=s=>s;let all=null;
const loadPoem=async id=>{all=all||fetch(ROOT+'gharib/data.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
 const p={id,NUMS:[],V:{},ROOT:{}};(await all)[id].forEach(([n,c])=>{p.NUMS.push(n);p.V[n]={cards:c.map(([k,w,r,m])=>{p.ROOT[k]=r;return {k,w,m}})}});return p};
function gharibAll(){
 document.title='غريب المعلقات العشر · '+SITE;
 app.innerHTML=header('all')+`
 <section class="hero"><div class="eyebrow" id="gaN" role="status"></div><h1 class="ph">غريب المعلقات العشر</h1>
 <p>مرتّب على الجذور، ومع كل لفظة شاعرها وبيتها. المسّ على رقم البيت يفتح بطاقة اللفظة في صفحته.</p>
 <label for="gaq" class="hint">ابحث بالجذر أو اللفظة أو المعنى</label><br><input id="gaq" class="gsearch" type="search" placeholder="مثلًا: ظعن، ناقة، سيف" autocomplete="off">
 <div class="seg gaf"><button class="btn" data-ga="">كل المعلقات</button>${META.map(m=>`<button class="btn" data-ga="${m.id}">${m.title.replace('معلقة ','')}</button>`).join('')}</div>
 <div class="seg gal" id="gal" aria-label="الحرف الأول من الجذر"></div>
 <div id="galist"></div></section>${FOOT}`;
 const items=[],have=new Set();let failed=0;const alive=()=>document.getElementById('galist');
 const add=p=>{if(have.has(p.id))return;have.add(p.id);p.NUMS.forEach(n=>p.V[n].cards.forEach(c=>{const r=p.ROOT[c.k]||'';const m=short(c.m,130);const rs=strip(r);items.push({pid:p.id,n,k:c.k,w:c.w,r,rs,m,h:strip(r+' '+c.w+' '+m)})}));
  items.sort((a,b)=>a.rs.localeCompare(b.rs,'ar'))};
 const draw=()=>{const L=alive();if(!L)return;const qs=strip(GA.q.trim());
  const pool=items.filter(it=>(!GA.pid||it.pid===GA.pid)&&(!qs||it.h.includes(qs)));
  const letters=[...new Set(pool.map(it=>it.rs[0]||''))].filter(Boolean);
  if(GA.let&&!letters.includes(GA.let))GA.let='';
  const cur=qs?GA.let:(GA.let||letters[0]||'');
  const hit=cur?pool.filter(it=>it.rs[0]===cur):pool;
  document.getElementById('gal').innerHTML=(qs?`<button class="btn" data-let="" aria-pressed="${!cur}">الكل</button>`:'')+letters.map(x=>`<button class="btn" data-let="${x}" aria-pressed="${x===cur}">${x}</button>`).join('');
  app.querySelectorAll('[data-ga]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ga===GA.pid));
  document.getElementById('gaN').textContent=have.size+failed<META.length?`جارٍ تحميل المعلقات: ${ar(have.size)} من ${ar(META.length)}`:`${ar(pool.length)} لفظة`+(failed?` · تعذّر تحميل ${ar(failed)} من المعلقات`:'');
  const groups=[];let g=null;for(const it of hit.slice(0,GA.max)){if(!g||g.rs!==it.rs){g={r:it.r,rs:it.rs,a:[]};groups.push(g)}g.a.push(it)}
  const order=META.map(m=>m.id);
  L.innerHTML=groups.map(g=>{g.a.sort((a,b)=>order.indexOf(a.pid)-order.indexOf(b.pid)||a.n-b.n);const np=new Set(g.a.map(x=>x.pid)).size;
   return `<div class="gh">${g.r} ${np>1?`<span class="hint">في ${np===2?'معلقتين':ar(np)+' معلقات'}</span>`:''}</div>`+g.a.map(it=>`<div class="gr ga"><span class="gw">${it.w}</span><span class="gm">${it.m}</span><a class="btn" href="${ROOT}${it.pid}/${it.n}/#c-${it.k}">${metaOf(it.pid).title.replace('معلقة ','')} ${ar(it.n)}</a></div>`).join('')}).join('')
   +(hit.length>GA.max?`<p><button class="btn" id="gamore">أظهر المزيد (${ar(hit.length-GA.max)})</button></p>`:'')
   ||(have.size+failed<META.length?'<p class="hint" style="margin-top:1rem">جارٍ التحميل…</p>':'<p class="hint" style="margin-top:1rem">لا نتيجة. جرّب جذرًا ثلاثيًا أو كلمة من المعنى.</p>')};
 const inp=document.getElementById('gaq');inp.value=GA.q;
 inp.addEventListener('input',()=>{GA.q=inp.value;GA.let='';GA.max=150;draw()});
 app.querySelector('.hero').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ga!==undefined){GA.pid=b.dataset.ga;GA.let='';GA.max=150;draw()}else if(b.dataset.let!==undefined){GA.let=b.dataset.let;GA.max=150;draw()}else if(b.id==='gamore'){GA.max+=300;draw()}});
 draw();
 (async()=>{for(const m of META){if(!alive())return;try{add(await loadPoem(m.id))}catch(e){failed++}draw()}})();
}
gharibAll();
})();
