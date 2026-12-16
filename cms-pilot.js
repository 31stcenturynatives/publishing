(async function(){
const script=document.currentScript, base=new URL('.',script.src);
const start=()=>{const s=document.createElement('script');s.src=new URL('site.js',base);document.body.append(s)};
const set=(root,selector,value)=>{const el=root.querySelector(selector);if(el)el.textContent=value};
const asset=p=>{if(typeof p!=='string'||!/^\/?assets\/[\w. /\-]+$/u.test(p)||p.includes('..'))throw Error('Invalid asset path');return new URL(p.replace(/^\//,''),base).href};
try{
 const r=await fetch(new URL('content/elf.json',base),{cache:'no-cache'});if(!r.ok)throw Error(r.status);const d=await r.json();
 const cover=asset(d.cover),pages=d.pages.map(x=>asset(x.image));if(!pages.length)throw Error('No pages');
 for(const card of document.querySelectorAll('article[data-theme="elf"]')){
 const img=card.querySelector('img');img.src=cover;img.alt=d.title_zh+' / '+d.title_en;
 card.querySelector('.cover-link').setAttribute('aria-label',d.title_zh);
 set(card,'h3 .zh',d.title_zh);set(card,'h3 .en',d.title_en);set(card,'.book-emoji',d.emoji);set(card,'.zh.alt-title',d.title_en);set(card,'.en.alt-title',d.title_zh);
 const m=card.querySelector('.metadata');m.replaceChildren(document.createTextNode(d.date?d.date+' · ':''));
 for(const lang of ['zh','en']){const s=document.createElement('span');s.className=lang;s.textContent=d['format_'+lang];m.append(s)}
 if(card.dataset.search)card.dataset.search=[d.title_zh,d.title_en,d.date,d.format_zh,d.format_en,d.description_zh,d.description_en].join(' ');
 }
 const detail=document.querySelector('.detail-copy');if(detail){
 document.title=d.title_zh+' / '+d.title_en+' | 三十一世纪原住民 31st Century Natives';
 const crumb=document.querySelector('.breadcrumb');for(const lang of ['zh','en']){set(crumb,':scope > .'+lang,d['title_'+lang]);set(detail,'h1 .'+lang,d['title_'+lang]);set(detail,'.desc .'+lang,d['description_'+lang]);set(detail,'dl > div:nth-child(2) dd .'+lang,d['format_'+lang]);}
 set(detail,'.zh.alt-title',d.title_en);set(detail,'.en.alt-title',d.title_zh);set(detail,'dl > div:first-child dd',d.date);
 const thumbs=document.querySelector('.thumbs');thumbs.replaceChildren();pages.forEach((src,i)=>{const b=document.createElement('button');b.dataset.src=src;b.dataset.alt=d.title_zh+' — '+(i+1);b.setAttribute('aria-label','Page '+(i+1));b.setAttribute('aria-pressed',String(i===0));const img=document.createElement('img');img.src=src;img.alt='';img.loading='lazy';b.append(img);thumbs.append(b)});
 }
}catch(e){console.warn('CMS pilot: using original static content',e)}finally{start()}
})();