// Generate the public catalog from individual CMS entries at deployment time.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, 'content', 'zines');
const legacy = ['water','dream-school','dream-hospital','dream-home','angel','abolish-numbers','natives','elf'];
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
const entries = files.map(file => {
  const id = file.slice(0,-5);
  if (!/^[a-z0-9-]+$/.test(id)) throw Error('Invalid publication filename: '+file);
  const data = JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));
  for (const k of ['title_zh','title_en','cover']) if(typeof data[k]!=='string'||!data[k].trim()) throw Error(file+': missing '+k);
  return {...data,id};
});
const rank = id => legacy.includes(id)?legacy.indexOf(id):legacy.length;
entries.sort((a,b)=>rank(a.id)-rank(b.id)||String(b.date||'').localeCompare(String(a.date||''))||a.id.localeCompare(b.id));
fs.writeFileSync(path.join(__dirname,'content','publications.json'),JSON.stringify({publications:entries},null,2)+'\n');
console.log('Generated catalog: '+entries.length+' publications');
