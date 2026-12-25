import {readFileSync,writeFileSync} from 'node:fs';
const id=process.argv[2];
if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)){console.error('Utilisation : npm run configure:db -- <UUID affiché par wrangler d1 create>');process.exit(1)}
const p=new URL('../wrangler.jsonc',import.meta.url);
const c=JSON.parse(readFileSync(p,'utf8'));c.d1_databases[0].database_id=id;writeFileSync(p,JSON.stringify(c,null,2)+'\n');console.log('Identifiant D1 enregistré.');
