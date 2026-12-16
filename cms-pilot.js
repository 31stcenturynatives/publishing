(async function(){
const base=new URL('.',document.currentScript.src);
const start=()=>{const s=document.createElement('script');s.src=new URL('site.js',base);document.body.append(s)};
const set=(r,q,v)=>{const e=r?.querySelector(q);if(e)e.textContent=v};
const asset=p=>{if(typeof p!=='string'||!/^\/?assets\//.test(p)||p.includes('..')||/[?#\\]/.test(p))throw Error('Invalid asset');return new URL(p.replace(/^\//,''),base).href};
const ids=["water","dream-school","dream-hospital","dream-home","angel","abolish-numbers","natives","elf"];
const get=async id=>{const r=await fetch(new URL('content/'+id+'.json',base),{cache:'no-cache'});if(!r.ok)throw Error(r.status);return r.json()};
const card=(c,d)=>{const cover=asset(d.cover);const img=c.querySelector('img');img.src=cover;img.alt=d.title_zh+' / '+d.title_en;c.querySelector('.cover-link').setAttribute('aria-label',d.title_zh);set(c,'h3 .zh',d.short_zh||d.title_zh);set(c,'h3 .en',d.short_en||d.title_en);set(c,'.book-emoji',d.emoji);set(c,'.zh.alt-title',d.short_en||d.title_en);set(c,'.en.alt-title',d.short_zh||d.title_zh);const m=c.querySelector('.metadata');m.replaceChildren(document.createTextNode(d.date?d.date+' · ':''));for(const lang of ['zh','en']){const s=document.createElement('span');s.className=lang;s.textContent=d['format_'+lang];m.append(s)}if(c.dataset.search)c.dataset.search=[d.title_zh,d.title_en,d.date,d.format_zh,d.format_en,d.description_zh,d.description_en].join(' ')};
try{
const cards=[...document.querySelectorAll('article[data-theme]')].filter(c=>ids.includes(c.dataset.theme));await Promise.all(cards.map(async c=>{try{card(c,await get(c.dataset.theme))}catch(e){console.warn(e)}}));
const detail=document.querySelector('.detail-copy'),id=detail?.querySelector('[data-save]')?.dataset.save;
if(detail&&ids.includes(id)){const d=await get(id),cover=asset(d.cover),pages=d.pages.map(x=>asset(x.image));if(!pages.length)throw Error('No pages');
document.title=d.title_zh+' / '+d.title_en+' | 三十一世纪原住民 31st Century Natives';
for(const lang of ['zh','en']){set(document.querySelector('.breadcrumb'),':scope > .'+lang,d['title_'+lang]);set(detail,'h1 .'+lang,d['title_'+lang])}
set(detail,'.zh.alt-title',d.title_en);set(detail,'.en.alt-title',d.title_zh);
detail.querySelector('.manifesto')?.remove();
const old=[...detail.querySelectorAll(':scope > p.desc')].filter(p=>!p.querySelector('a'));const zh=(d.description_zh||'').split(/\n\n/),en=(d.description_en||'').split(/\n\n/);if(old.length||d.description_zh||d.description_en){const marker=old[0]||detail.querySelector('dl');for(let i=0;i<Math.max(zh.length,en.length);i++){if(!zh[i]&&!en[i])continue;const p=document.createElement('p');p.className='desc';for(const [lang,value] of [['zh',zh[i]],['en',en[i]]]){const s=document.createElement('span');s.className=lang;s.style.whiteSpace='pre-line';s.textContent=value||'';p.append(s)}marker.before(p)}old.forEach(p=>p.remove())}
for(const row of detail.querySelectorAll('dl > div')){const label=row.querySelector('dt .en')?.textContent;if(label==='Date')set(row,'dd',d.date);if(label==='Format')for(const lang of ['zh','en'])set(row,'dd .'+lang,d['format_'+lang])}
if(d.date&&!Array.from(detail.querySelectorAll('dt .en')).some(e=>e.textContent==='Date')){const row=document.createElement('div');row.innerHTML='<dt><span class="zh">时间</span><span class="en">Date</span></dt><dd></dd>';set(row,'dd',d.date);detail.querySelector('dl').prepend(row)}
const reader=document.querySelector('.reader');if(reader){const img=reader.querySelector('.reader-image img');img.src=pages[0]||cover;img.alt=d.title_zh;
let thumbs=reader.querySelector('.thumbs');if(!thumbs&&pages.length>1){reader.id='reader';img.id='preview-image';const n=document.createElement('div');n.className='reader-nav';n.innerHTML='<button id="previous" disabled><span class="zh">上一页</span><span class="en">Previous</span></button><span id="page-num"></span><button id="next"><span class="zh">下一页</span><span class="en">Next</span></button>';reader.querySelector('.reader-image').after(n);thumbs=document.createElement('div');thumbs.className='thumbs';n.after(thumbs)}
if(thumbs){thumbs.replaceChildren();pages.forEach((src,i)=>{const b=document.createElement('button');b.dataset.src=src;b.dataset.alt=d.title_zh+' — '+(i+1);b.setAttribute('aria-label','Page '+(i+1));b.setAttribute('aria-pressed',String(i===0));const im=document.createElement('img');im.src=src;im.alt='';im.loading='lazy';b.append(im);thumbs.append(b)})}
}
}
}catch(e){console.warn('CMS content fallback',e)}finally{start()}
})();