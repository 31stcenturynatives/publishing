(async()=>{
const base=new URL('.',document.currentScript.src);
const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt||'';return e};
const rich=(node,txt)=>{for(const [i,s] of String(txt||'').split(/\*\*([^*]+)\*\*/g).entries()){node.append(i%2?el('strong',s):document.createTextNode(s))}return node};
const pair=(node,zh,en)=>{node.append(rich(el('span','','zh'),zh),rich(el('span','','en'),en||zh));return node};
try{
const r=await fetch(new URL('content/handbook.json',base),{cache:'no-cache'});if(!r.ok)throw Error(r.status);
const d=await r.json(),doc=document.querySelector('.handbook-document'),frag=document.createDocumentFragment(),used=new Set();
for(const [i,c] of d.chapters.entries()){
let id=typeof c.id==='string'&&/^[a-z0-9-]+$/.test(c.id)?c.id:'chapter-extra-'+i;while(used.has(id))id+='-2';used.add(id);
const sec=el('section','','handbook-chapter');sec.id=id;sec.append(pair(el('h2'),c.title,c.title_en));
for(const b of c.blocks){
let e;if(b.type==='ul'){e=el('ul');for(const [j,item] of (b.items||[]).entries())e.append(pair(el('li'),item,b.items_en?.[j]))}
else {e=el(['h3','h4'].includes(b.type)?b.type:'p','',b.type==='formula'?'handbook-formula':'');for(const lang of ['zh','en']){const suffix=lang==='en'?'_en':'';const span=rich(el('span','',lang),b['text'+suffix]||b.text);
if(b.url){try{const u=new URL(b.url,location.href);if(['http:','https:'].includes(u.protocol)){const a=el('a',b.link_label||b.url);a.href=u.href;a.target='_blank';a.rel='noopener';span.append(a)}}catch{}}
span.append(document.createTextNode(b['suffix'+suffix]||''));e.append(span)}}
sec.append(e)}
frag.append(sec)}
doc.replaceChildren(frag);if(location.hash)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
}catch(e){console.warn('Organization page fallback',e)}
})();
