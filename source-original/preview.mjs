import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import './build.mjs';
const {default:worker}=await import('./dist/server/index.js');
const db=new DatabaseSync(':memory:');db.exec(readFileSync('drizzle/0000_shop_state.sql','utf8'));
const env={ADMIN_EMAIL:"local-preview@example.test",DB:{prepare(sql){const stmt=db.prepare(sql);return {first:async()=>stmt.get()??null,bind(...args){return {run:async()=>({meta:{changes:stmt.run(...args).changes}})}}}}}};
let port=Number(process.env.PORT||3000);const ix=process.argv.indexOf('--port');if(ix!==-1)port=Number(process.argv[ix+1]);if(!port)port=3000;
createServer(async(req,res)=>{try{const chunks=[];for await(const c of req)chunks.push(c);const h=new Headers();for(const [k,v] of Object.entries(req.headers))if(v!==undefined)h.set(k,Array.isArray(v)?v.join(', '):v);h.set('oai-authenticated-user-id','local-preview-owner');h.set('oai-authenticated-user-email','local-preview@example.test');const request=new Request('http://localhost:'+port+req.url,{method:req.method,headers:h,...(chunks.length?{body:Buffer.concat(chunks)}:{})});const response=await worker.fetch(request,env);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch(e){console.error(e);res.writeHead(500);res.end('Preview error')}}).listen(port,'0.0.0.0',()=>console.log('Preview listening',port));
