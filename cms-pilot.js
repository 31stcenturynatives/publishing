(async function(){
const base=new URL('.',document.currentScript.src);
const start=()=>{const s=document.createElement('script');s.src=new URL('site.js?v=themes-2',base);document.body.append(s)};
const set=(r,q,v)=>{const e=r?.querySelector(q);if(e)e.textContent=v};
const asset=p=>{if(typeof p!=='string'||!/^\/?assets\//.test(p)||p.includes('..')||/[?#\\]/.test(p))throw Error('Invalid asset');return new URL(p.replace(/^\//,''),base).href};
const defaultThemes=[{zh:'活动档案',en:'Event archives'},{zh:'原住民',en:'Indigenous peoples'},{zh:'梦',en:'Dreams'},{zh:'万物有灵',en:'Animism'},{zh:'东南亚',en:'Southeast Asia'}];
const themeKey=t=>String(t.zh||t.en||'').trim().normalize('NFKC').toLowerCase();
const getThemes=d=>{const list=Array.isArray(d.themes)?d.themes:[];const seen=new Set();return list.filter(t=>t&&typeof t==='object'&&themeKey(t)).map(t=>{const zh=String(t.zh||t.en).trim(),en=String(t.en||t.zh).trim();return {zh,en}}).filter(t=>{const k=themeKey(t);if(seen.has(k))return false;seen.add(k);return true})};
const themeUrl=t=>{const u=new URL('zine/index.html',base);u.searchParams.set('theme',themeKey(t));return u.href};
const themeColors=new Map([['活动档案','#d13743'],['原住民','#087a4b'],['梦','#7940c8'],['万物有灵','#007f96'],['东南亚','#c45412']]);
const extraColors=['#b52a83','#245ac3','#a16a00','#087a4b','#7940c8','#007f96','#c45412','#d13743'];
const themeColor=t=>{const key=themeKey(t);if(themeColors.has(key))return themeColors.get(key);let h=0;for(const ch of key)h=(Math.imul(h,31)+ch.codePointAt(0))>>>0;return extraColors[h%extraColors.length]};
const themeTags=(parent,d)=>{const list=getThemes(d);for(const t of list){const a=document.createElement('a');a.className='theme-tag';a.style.setProperty('--theme-color',themeColor(t));a.href=themeUrl(t);for(const lang of ['zh','en']){const s=document.createElement('span');s.className=lang;s.textContent=t[lang];a.append(s)}parent.append(a)}return list};
const extraRecords=new Map();
const ids=["water","dream-school","dream-hospital","dream-home","angel","abolish-numbers","natives","elf"];
const get=async id=>{if(extraRecords.has(id))return extraRecords.get(id);const r=await fetch(new URL('content/zines/'+id+'.json',base),{cache:'no-store'});if(!r.ok)throw Error(r.status);return r.json()};
const card=(c,d)=>{const cover=asset(d.cover);const img=c.querySelector('img');img.src=cover;img.alt=d.title_zh+' / '+d.title_en;c.querySelector('.cover-link').setAttribute('aria-label',d.title_zh);set(c,'h3 .zh',d.short_zh||d.title_zh);set(c,'h3 .en',d.short_en||d.title_en);set(c,'.book-emoji',d.emoji);set(c,'.zh.alt-title',d.short_en||d.title_en);set(c,'.en.alt-title',d.short_zh||d.title_zh);const m=c.querySelector('.metadata');m.replaceChildren();if(d.date){const date=document.createElement('span');date.className='publication-date';date.textContent=d.date;m.append(date)}const tags=document.createElement('span');tags.className='theme-tags';const themes=themeTags(tags,d);if(themes.length)m.append(tags);c.dataset.themes=JSON.stringify(themes.map(themeKey));if(c.dataset.search)c.dataset.search=[d.title_zh,d.title_en,d.date,d.description_zh,d.description_en,...themes.flatMap(t=>[t.zh,t.en])].join(' ')};
try{
const gallery=document.querySelector('main .gallery'),catalog=!!document.getElementById('search'),home=!!document.querySelector('.index-heading'),generic=document.body.dataset.newPublication==='true';
let unified=false;
try{const res=await fetch(new URL('content/publications.json',base),{cache:'no-cache'});if(!res.ok)throw Error(res.status);const data=await res.json();if(!Array.isArray(data.publications))throw Error('Invalid catalog');const records=await Promise.all(data.publications.map(async d=>{if(!d||typeof d.id!=='string'||!/^[a-z0-9-]+$/.test(d.id))return d;try{const r=await fetch(new URL('content/zines/'+d.id+'.json',base),{cache:'no-store'});if(!r.ok)return d;const latest=await r.json();return {...latest,id:d.id}}catch{return d}}));const used=new Set();for(const d of records){if(!d)continue;const id=d.id;if(typeof id!=='string'||!/^[a-z0-9-]+$/.test(id)||used.has(id)||!d.title_zh||!d.title_en||!d.cover)continue;try{asset(d.cover)}catch{continue}used.add(id);extraRecords.set(id,d);if(!ids.includes(id))ids.push(id)}unified=true;
if(gallery){const template=gallery.querySelector('article.publication')?.cloneNode(true);for(const c of gallery.querySelectorAll('article[data-theme]')){const d=extraRecords.get(c.dataset.theme);if(!d)c.remove();else if(catalog)c.dataset.category=d.category==='archive'?'archive':'world'}
if(template&&(catalog||home))for(const [id,d] of extraRecords){if(gallery.querySelector('article[data-theme="'+id+'"]'))continue;const c=template.cloneNode(true);c.dataset.theme=id;if(catalog){c.dataset.id=id;c.dataset.category=d.category==='archive'?'archive':'world';c.dataset.search=' ';c.querySelector('[data-save]').dataset.save=id}const href=new URL('zine/publication.html',base);href.searchParams.set('id',id);c.querySelectorAll('a').forEach(a=>a.href=href.href);gallery.append(c)}}
}catch(e){console.warn('Unified publications unavailable',e)}
if(!generic&&unified){const existing=document.querySelector('.detail-copy [data-save]')?.dataset.save;if(existing&&!extraRecords.has(existing)){const main=document.querySelector('main');main.textContent='此出版物已移除 / Publication removed';}}
if(generic){const id=new URLSearchParams(location.search).get('id');if(!extraRecords.has(id)){const main=document.querySelector('main');main.hidden=false;main.replaceChildren();const p=document.createElement('p');p.textContent='未找到出版物 / Publication not found';main.append(p);const a=document.createElement('a');a.href='index.html';a.textContent='返回目录 / Back to catalog';main.append(a)}else{document.querySelector('.detail-copy [data-save]').dataset.save=id;document.querySelector('main').hidden=false;}}
const cards=[...document.querySelectorAll('article[data-theme]')].filter(c=>ids.includes(c.dataset.theme));await Promise.all(cards.map(async c=>{try{card(c,await get(c.dataset.theme))}catch(e){console.warn(e)}}));
const themeFilter=document.getElementById('category');if(themeFilter){const all=new Map(defaultThemes.map(t=>[themeKey(t),t]));for(const d of extraRecords.values())for(const t of getThemes(d))if(!all.has(themeKey(t)))all.set(themeKey(t),t);themeFilter.replaceChildren();const addOption=(key,zh,en)=>{const opt=document.createElement('option');opt.value=key;opt.dataset.zh=zh;opt.dataset.en=en;opt.textContent=document.documentElement.classList.contains('lang-en')?en:zh;themeFilter.append(opt)};addOption('all','全部主题','All themes');for(const [key,t] of all)addOption(key,t.zh,t.en);const chosen=new URLSearchParams(location.search).get('theme');if(chosen&&all.has(chosen))themeFilter.value=chosen;}
const detail=document.querySelector('.detail-copy'),id=detail?.querySelector('[data-save]')?.dataset.save;
if(detail&&ids.includes(id)){const d=await get(id),cover=asset(d.cover),pages=(d.pages||[]).filter(x=>x?.image).map(x=>asset(x.image));if(!pages.length)pages.push(cover);
document.title=d.title_zh+' / '+d.title_en+' | 三十一世纪原住民 31st Century Natives';
for(const lang of ['zh','en']){set(document.querySelector('.breadcrumb'),':scope > .'+lang,d['title_'+lang]);set(detail,'h1 .'+lang,d['title_'+lang])}
set(detail,'.zh.alt-title',d.title_en);set(detail,'.en.alt-title',d.title_zh);
detail.querySelector('.manifesto')?.remove();
const old=[...detail.querySelectorAll(':scope > p.desc')].filter(p=>!p.querySelector('a'));const zh=(d.description_zh||'').split(/\n\n/),en=(d.description_en||'').split(/\n\n/);if(old.length||d.description_zh||d.description_en){const marker=old[0]||detail.querySelector('dl');for(let i=0;i<Math.max(zh.length,en.length);i++){if(!zh[i]&&!en[i])continue;const p=document.createElement('p');p.className='desc';for(const [lang,value] of [['zh',zh[i]],['en',en[i]]]){const s=document.createElement('span');s.className=lang;s.style.whiteSpace='pre-line';s.textContent=value||'';p.append(s)}marker.before(p)}old.forEach(p=>p.remove())}
const dl=detail.querySelector('dl');
const node=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e};
const bilingual=(el,zh,en)=>{for(const [lang,value] of [['zh',zh],['en',en]]){const s=node('span',value);s.className=lang;el.append(s)}return el};
const row=(zh,en)=>{const r=node('div'),dt=bilingual(node('dt'),zh,en),dd=node('dd');r.append(dt,dd);dl.append(r);return dd};
const clean=v=>typeof v==='string'?v.trim():'';
const missing=(dd)=>{dd.classList.add('metadata-pending');bilingual(dd,'待补充','To be added')};
const value=(dd,zh,en)=>{zh=clean(zh);en=clean(en);if(!zh&&!en)missing(dd);else bilingual(dd,zh||en,en||zh)};
const safeUrl=(raw,localFile=false)=>{const v=clean(raw);if(!v)return null;try{if(/^\/?assets\//.test(v))return asset(v);if(localFile)return null;const u=new URL(v,base);if(!/^https?:$/.test(u.protocol))return null;return u.href}catch{return null}};
const addLink=(dd,url,zh,en,download=false)=>{const a=node('a');a.href=url;bilingual(a,zh,en);if(download&&new URL(url).origin===location.origin)a.download='';else{a.target='_blank';a.rel='noopener noreferrer'}dd.append(a);return a};
dl.replaceChildren();dl.classList.add('publication-information');
value(row('制作人员','Contributors'),d.credits_zh,d.credits_en);
value(row('出版日期','Publication date'),d.date,d.date);
const themeRow=row('相关主题','Related themes');themeRow.classList.add('theme-tags');if(!themeTags(themeRow,d).length)missing(themeRow);
value(row('语言','Language'),d.language_zh,d.language_en);
value(row('版本','Edition'),d.edition_zh,d.edition_en);
value(row('印刷规格','Print specifications'),d.print_specs_zh,d.print_specs_en);
const downloads=row('下载文件','Downloads');const files=Array.isArray(d.downloads)?d.downloads.slice():[];
if(d.reading_file||d.reading_url)files.push({label_zh:'阅读版',label_en:'Reading version',file:d.reading_file,url:d.reading_url});
if(d.print_file||d.print_url)files.push({label_zh:'印刷版',label_en:'Print version',file:d.print_file,url:d.print_url});
let fileCount=0;const seenFiles=new Set();for(const file of files){if(!file||typeof file!=='object')continue;const url=safeUrl(file.url)||safeUrl(file.file,true)||safeUrl(file.file);if(!url||seenFiles.has(url))continue;seenFiles.add(url);fileCount++;const item=node('div');item.className='publication-download';addLink(item,url,clean(file.label_zh)||clean(file.label_en)||'下载文件 '+fileCount,clean(file.label_en)||clean(file.label_zh)||'Download '+fileCount,true);downloads.append(item)}if(!fileCount){downloads.classList.add('metadata-pending');bilingual(downloads,'暂未提供','Not yet available')}
const license=row('开放授权','Open license');const licenseUrl=safeUrl(d.license_url);const licenseZh=clean(d.license_zh),licenseEn=clean(d.license_en);
if(licenseUrl)addLink(license,licenseUrl,licenseZh||licenseEn||'查看授权协议',licenseEn||licenseZh||'View license');else bilingual(license,licenseZh||licenseEn||'待各册确认',licenseEn||licenseZh||'To be confirmed per title');
const availability=row('实体获取方式','Physical availability');
if(clean(d.availability_zh)||clean(d.availability_en))value(availability,d.availability_zh,d.availability_en);
else{const note=[...detail.querySelectorAll(':scope > p.desc')].find(p=>p.querySelector('a[href*="#spaces"]'));if(note){availability.append(...Array.from(note.childNodes).map(x=>x.cloneNode(true)));note.remove()}else{missing(availability);availability.append(node('br'));addLink(availability,new URL('contact/index.html#spaces',base).href,'查看流通空间','Where to find copies')}}
value(row('流通记录','Circulation history'),d.circulation_zh,d.circulation_en);
const reader=document.querySelector('.reader');if(reader){const img=reader.querySelector('.reader-image img');img.src=pages[0]||cover;img.alt=d.title_zh;
let thumbs=reader.querySelector('.thumbs');if(!thumbs&&pages.length>1){reader.id='reader';img.id='preview-image';const n=document.createElement('div');n.className='reader-nav';n.innerHTML='<button id="previous" disabled><span class="zh">上一页</span><span class="en">Previous</span></button><span id="page-num"></span><button id="next"><span class="zh">下一页</span><span class="en">Next</span></button>';reader.querySelector('.reader-image').after(n);thumbs=document.createElement('div');thumbs.className='thumbs';n.after(thumbs)}
if(thumbs){thumbs.replaceChildren();pages.forEach((src,i)=>{const b=document.createElement('button');b.dataset.src=src;b.dataset.alt=d.title_zh+' — '+(i+1);b.setAttribute('aria-label','Page '+(i+1));b.setAttribute('aria-pressed',String(i===0));const im=document.createElement('img');im.src=src;im.alt='';im.loading='lazy';b.append(im);thumbs.append(b)})}
}
}
}catch(e){console.warn('CMS content fallback',e)}finally{start()}
})();