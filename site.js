(function(){
  const root=document.documentElement;
  const getLang=()=>root.classList.contains('lang-en')?'en':'zh';
  const langButton=document.getElementById('language');
  function changeLanguage(lang){
    root.classList.toggle('lang-en',lang==='en');root.classList.toggle('lang-zh',lang!=='en');root.lang=lang==='en'?'en':'zh-Hans';
    try{localStorage.setItem('natives-language',lang)}catch{}
    if(langButton)langButton.textContent=lang==='en'?'中文 / EN':'EN / 中';
    for(const el of document.querySelectorAll('[data-zh-placeholder]'))el.placeholder=lang==='en'?el.dataset.enPlaceholder:el.dataset.zhPlaceholder;
    for(const opt of document.querySelectorAll('#category option[data-zh]'))opt.textContent=lang==='en'?opt.dataset.en:opt.dataset.zh;
    updateSave();
    if(typeof updateFilter==='function')updateFilter();
  }
  if(langButton)langButton.addEventListener('click',()=>changeLanguage(getLang()==='en'?'zh':'en'));
  let saved=[];
  try{saved=JSON.parse(localStorage.getItem('natives-saved')||'[]');if(!Array.isArray(saved))saved=[]}catch{}
  function updateSave(){
    for(const b of document.querySelectorAll('[data-save]')){let s=saved.includes(b.dataset.save);b.setAttribute('aria-pressed',s);b.textContent=getLang()==='en'?(s?'★ Saved':'☆ Save'):(s?'★ 已收藏':'☆ 收藏')}
    const c=document.getElementById('saved-count');if(c)c.textContent=String(saved.length)
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-save]');if(b){const id=b.dataset.save;saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];try{localStorage.setItem('natives-saved',JSON.stringify(saved))}catch{}updateSave();updateFilter()}});
  const query=document.getElementById('search'),category=document.getElementById('category'),onlySaved=document.getElementById('only-saved'),items=[...document.querySelectorAll('.catalog-entry')],count=document.getElementById('catalog-count'),empty=document.getElementById('empty');
  function updateFilter(){
    if(!query)return;const q=query.value.trim().toLowerCase();let total=0;
    for(const item of items){const visible=(!q||item.dataset.search.toLowerCase().includes(q))&&(!category||category.value==='all'||(JSON.parse(item.dataset.themes||'[]').includes(category.value)))&&(!onlySaved?.checked||saved.includes(item.dataset.id));item.hidden=!visible;if(visible)total++}
    if(count)count.textContent=getLang()==='en'?total+' publication'+(total===1?'':'s'):total+' 项出版记录';
    if(empty)empty.hidden=total>0;
  }
  for(const element of [query,category,onlySaved])if(element)element.addEventListener(element===query?'input':'change',updateFilter);
  const random=document.getElementById('random');
  if(random)random.addEventListener('click',()=>{const pages=items.map(item=>item.dataset.id);if(pages.length){const id=pages[Math.floor(Math.random()*pages.length)];location.href=id.startsWith('new-')?'./publication.html?id='+encodeURIComponent(id):'./'+id+'.html'}});
  const reader=document.getElementById('reader'),image=document.getElementById('preview-image');
  if(reader&&image){
    const thumbs=[...reader.querySelectorAll('[data-src]')],prev=document.getElementById('previous'),next=document.getElementById('next'),num=document.getElementById('page-num');let i=0;
    function page(n){i=Math.max(0,Math.min(n,thumbs.length-1));image.src=thumbs[i].dataset.src;image.alt=thumbs[i].dataset.alt||'';thumbs.forEach((x,j)=>x.setAttribute('aria-pressed',j===i?'true':'false'));num.textContent=(i+1)+' / '+thumbs.length;prev.disabled=i===0;next.disabled=i===thumbs.length-1}
    thumbs.forEach((t,j)=>t.addEventListener('click',()=>page(j)));prev.addEventListener('click',()=>page(i-1));next.addEventListener('click',()=>page(i+1));
    reader.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')page(i-1);if(e.key==='ArrowRight')page(i+1)});page(0)
  }
  changeLanguage(getLang())
})();
