(()=>{
const ROOT=document.documentElement.dataset.root,SITE="شرح المعلقات التفاعلي",META=[{"id":"imru","title":"معلقة امرئ القيس"},{"id":"tarafa","title":"معلقة طرفة بن العبد"},{"id":"zuhayr","title":"معلقة زهير بن أبي سلمى"},{"id":"antara","title":"معلقة عنترة بن شداد"},{"id":"amr","title":"معلقة عمرو بن كلثوم"},{"id":"labid","title":"معلقة لبيد بن ربيعة"},{"id":"harith","title":"معلقة الحارث بن حلّزة"},{"id":"nabigha","title":"معلقة النابغة الذبياني"},{"id":"aasha","title":"معلقة الأعشى"},{"id":"abid","title":"معلقة عبيد بن الأبرص"}];
const metaOf=id=>META.find(m=>m.id===id)||null;const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);const strip=s=>s.replace(/[ً-ْٰـ]/g,'').replace(/[أإآ]/g,'ا');const cnt=n=>n%100>10?ar(n)+' بيتًا':n%100>2?ar(n)+' أبيات':ar(n)+' بيت';
const app=document.getElementById('dyn'),header=()=>'',FOOT='';
const TY={"b":"البيت","m":"المعنى","g":"الغريب","i":"الإعراب","n":"النحو","l":"البلاغة والنقد","r":"الروايات","p":"المواضع"};
const GS={q:'',pid:'',t:'',any:false,max:30,y:0,recs:[],part:{},state:''};
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));const hits=(re,s)=>{re.lastIndex=0;return re.test(s)};
function norm(s,map){let o='';for(let i=0;i<s.length;i++){const c=s[i],x=s.charCodeAt(i);
 if(x>=0x64B&&x<=0x65F||x===0x670||x===0x640||x>=0x6D6&&x<=0x6ED||x>=0x200B&&x<=0x200F)continue;
 o+='أإآٱ'.includes(c)?'ا':c==='ى'||c==='ئ'?'ي':c==='ؤ'?'و':c==='ة'?'ه':c;if(map)map.push(i)}return o}
function terms(q,any){return q.trim().split(/\s+/).map(w=>{let t=norm(w).replace(/[^ء-يa-z0-9٠-٩]/gi,'');if(!t)return null;
 const ta=/ة[ً-ْ]*$/.test(w);if(!any&&/^ال.{3,}/.test(t))t=t.slice(2);
 const body=ta?t.slice(0,-1)+'[هت]':t;
 return {len:t.length,re:new RegExp(any?'()('+body+')':'(^|[^ء-ي])(?:[وف]?(?:لل|[بلكس]?(?:ال)?))('+body+')','g')}}).filter(Boolean)}
function spans(s,T){const map=[],h=norm(s,map),out=[];T.forEach(t=>{t.re.lastIndex=0;let m;while((m=t.re.exec(h))){const e=m.index+m[0].length;out.push([map[e-m[2].length],e<map.length?map[e]:s.length]);t.re.lastIndex=e}});
 return out.sort((a,b)=>a[0]-b[0])}
function hl(s,T,lim){let sp=spans(s,T),a=0,b=s.length;
 if(lim&&b>lim){const at=sp.length?sp[0][0]:0;if(at>lim*.6){a=s.lastIndexOf(' ',at-lim*.35)+1}b=Math.min(s.length,a+lim);if(b<s.length){const k=s.lastIndexOf(' ',b);if(k>a)b=k}}
 let o=a?'… ':'',i=a;for(const [x,y] of sp){if(x<i||y>b)continue;const end=s.slice(x,y).replace(/\s+$/,'').length+x;o+=esc(s.slice(i,x))+'<mark>'+esc(s.slice(x,end))+'</mark>';i=end}
 return o+esc(s.slice(i,b))+(b<s.length?' …':'')}
async function loadSearch(tick){
 for(const k of ['core','more']){if(GS.part[k])continue;
  const r=await fetch(ROOT+'search/'+k+'.json');if(!r.ok)throw new Error(k);
  (await r.json()).forEach(([p,n,t,x,h,c])=>GS.recs.push({p,n,t,x,h:h||'',c,z:norm((h||'')+' | '+x)}));GS.part[k]=1;tick()}
}
function searchAll(){
 document.title='البحث في المعلقات · '+SITE;
 const EX=['ظعن','الناقة','الاستعارة','واو رب','يعقوب بن السكيت','تيماء'];
 app.innerHTML=header('search')+`
 <section class="hero"><h1 class="ph">البحث في المعلقات العشر</h1>
 <p>في نصوص الأبيات ومعانيها وغريبها وإعرابها وشواهدها ورواياتها ومواضعها. لا أثر للحركات ولا لصورة الهمزة في البحث.</p>
 <div class="sbar"><label class="hint" for="sq">اللفظة أو الكلمات</label><input id="sq" class="gsearch" type="search" placeholder="مثلًا: ظعن" autocomplete="off" enterkeyhint="search">
 <label class="hint" for="sp">المعلقة</label><select id="sp" class="gsearch"><option value="">الكل</option>${META.map(m=>`<option value="${m.id}">${m.title.replace('معلقة ','')}</option>`).join('')}</select></div>
 <div class="seg gaf" id="st" role="group" aria-label="نوع النتيجة"></div>
 <p class="hint" id="sn" role="status"></p><div id="sl"></div></section>${FOOT}`;
 const inp=document.getElementById('sq'),sel=document.getElementById('sp'),L=document.getElementById('sl');
 inp.value=GS.q;sel.value=GS.pid;
 const order='bmginlrp';
 const run=any=>{const T=terms(GS.q,any);if(!T.length)return {T,a:[]};const pi=GS.pid?META.findIndex(m=>m.id===GS.pid):-1;
  return {T,a:GS.recs.filter(r=>(pi<0||r.p===pi)&&T.every(t=>hits(t.re,r.z)))}};
 const draw=()=>{if(!L.isConnected)return;
  const st=document.getElementById('st'),sn=document.getElementById('sn');
  const ready=GS.part.core&&GS.part.more,load=GS.state==='err'?'':ready?'':GS.part.core?' يجري تحميل الإعراب والنحو والنقد والروايات…':'يجري تحميل الفهرس…';
  const again=GS.state==='err'?'<p><button class="btn" id="sretry">تعذّر تحميل الفهرس كاملًا. أعد المحاولة</button></p>':'';
  const T0=terms(GS.q,true);const tot=T0.reduce((s,t)=>s+t.len,0);
  if(tot<2){st.innerHTML='';sn.textContent=load;L.innerHTML=again+`<p class="hint">${tot?'اكتب حرفين على الأقل.':'جرّب:'}</p><div class="seg">${EX.map(e=>`<button class="btn" data-ex="${e}">${e}</button>`).join('')}</div>`;return}
  const {T,a}=run(GS.any);const c={};a.forEach(r=>c[r.t]=(c[r.t]||0)+1);if(GS.t&&!c[GS.t]&&ready)GS.t='';
  const inner=GS.any||!ready?0:run(true).a.length-a.length;
  st.innerHTML=a.length?`<button class="btn" data-t="" aria-pressed="${!GS.t}">الكل ${ar(a.length)}</button>`+[...order].filter(k=>c[k]||k===GS.t).map(k=>`<button class="btn" data-t="${k}" aria-pressed="${GS.t===k}">${TY[k]} ${ar(c[k]||0)}</button>`).join(''):'';
  const by=new Map();a.forEach(r=>{if(GS.t&&r.t!==GS.t)return;const k=r.p*1000+r.n;if(!by.has(k))by.set(k,[]);by.get(k).push(r)});
  const vs=[...by.entries()].sort((x,y)=>x[0]-y[0]);const pn=new Set(vs.map(([k])=>Math.floor(k/1000))).size;
  sn.textContent=(vs.length?`في ${vs.length===1?'بيت واحد':vs.length===2?'بيتين':cnt(vs.length)}${pn>1?' من '+(pn===2?'معلقتين':pn>10?ar(pn)+' معلقة':ar(pn)+' معلقات'):''}.`:ready?'لا نتيجة.':'')+load;
  L.innerHTML=again+vs.slice(0,GS.max).map(([k,rs])=>{const m=META[Math.floor(k/1000)],n=k%1000,href=`${ROOT}${m.id}/${n}/`;
   const v=GS.verse[k]||'';rs.sort((x,y)=>order.indexOf(x.t)-order.indexOf(y.t));const show=rs.filter(r=>r.t!=='b'),cut=GS.t?show.length:4;
   const row=r=>`<a class="sr" href="${href}${r.c?'#c-'+r.c:'#s-'+r.t}" data-goto="${n}"><span class="sy">${TY[r.t]}</span><span class="sx">${r.h?`<b>${hl(r.h,T)}</b>: `:''}${hl(r.x,T,190)}</span></a>`;
   return `<article class="sv"><a class="svh" href="${href}" data-goto="${n}" data-pid="${m.id}"><span class="hint">${m.title.replace('معلقة ','')} · البيت ${ar(n)}</span><span class="svt">${hl(v,T)}</span></a>${show.slice(0,cut).map(row).join('')}${show.length>cut?`<details class="smore"><summary>${ar(show.length-cut)} أخرى في هذا البيت</summary>${show.slice(cut).map(row).join('')}</details>`:''}</article>`}).join('')
   +`<div class="seg" style="margin-top:1rem">${vs.length>GS.max?`<button class="btn" id="smore">أظهر المزيد (${ar(vs.length-GS.max)})</button>`:''}${inner>0?`<button class="btn" id="sany">ابحث داخل الكلمات أيضًا (${ar(inner)})</button>`:''}${GS.any?'<button class="btn" id="sone">اقتصر على أوائل الكلمات</button>':''}</div>`
   +(vs.length||!ready?'':`<p class="hint">${T.length>1?'يُشترط أن تجتمع الكلمات كلها في موضع واحد، فجرّب أقل منها.':'جرّب الجذر الثلاثي أو صورة أخرى للكلمة.'}</p>`);
 };
 const start=()=>{GS.state='';loadSearch(()=>{GS.verse={};GS.recs.forEach(r=>{if(r.t==='b')GS.verse[r.p*1000+r.n]=r.x});draw()}).catch(()=>{GS.state='err';draw()});draw()};
 let tm;const fresh=()=>{GS.max=30;GS.any=false;draw()};
 inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{GS.q=inp.value;fresh()},140)});
 sel.addEventListener('change',()=>{GS.pid=sel.value;GS.max=30;draw()});
 app.querySelector('.hero').addEventListener('click',e=>{if(e.target.closest('a[data-goto]')){GS.y=scrollY;return}const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ex){inp.value=GS.q=b.dataset.ex;GS.t='';fresh()}else if(b.dataset.t!==undefined){GS.t=b.dataset.t;GS.max=30;draw()}
  else if(b.id==='smore'){GS.max+=60;draw()}else if(b.id==='sany'){GS.any=true;draw()}else if(b.id==='sone'){GS.any=false;draw()}else if(b.id==='sretry')start()});
 GS.verse=GS.verse||{};start();
 if(GS.y){const y=GS.y;GS.y=0;setTimeout(()=>window.scrollTo(0,y),0)}
}
/* يبقى البحث في العنوان وفي الجلسة، فيعود القارئ إلى موضعه */
const K='muallaqat-search';let y=0;
try{const o=JSON.parse(sessionStorage.getItem(K)||'null');if(o){['q','pid','t','any','max'].forEach(k=>{if(o[k]!==undefined)GS[k]=o[k]});y=o.y||0}}catch(e){}
const q=new URLSearchParams(location.search).get('q');if(q&&q!==GS.q){Object.assign(GS,{q,t:'',any:false,max:30});y=0}
const ls0=loadSearch;loadSearch=tick=>ls0(()=>{tick();if(y&&GS.part.more){const z=y;y=0;requestAnimationFrame(()=>window.scrollTo(0,z))}});
addEventListener('pagehide',()=>{try{sessionStorage.setItem(K,JSON.stringify({q:GS.q,pid:GS.pid,t:GS.t,any:GS.any,max:GS.max,y:scrollY}))}catch(e){}});
searchAll();
})();
