// Business logic is shared with the export's visual demonstration.
import {initial,unpack,view,mutate} from './business.js';
export const json=(d,status=200,headers={})=>Response.json(d,{status,headers:{"Cache-Control":"no-store",...headers}});
export async function readStore(user,env) {
  let row=await env.DB.prepare("SELECT revision,data FROM shop_state WHERE id=1").first();
  if(!row){
    if(!user?.isAdmin)throw Error("La boutique doit d’abord être configurée par son administrateur.");
    await env.DB.prepare("INSERT OR IGNORE INTO shop_state (id,revision,data) VALUES (1,0,?)").bind(JSON.stringify(initial(user.id))).run();
    row=await env.DB.prepare("SELECT revision,data FROM shop_state WHERE id=1").first();
  }
  if(!row)throw Error("Impossible de charger les données.");
  return {revision:row.revision,state:unpack(JSON.parse(row.data))};
}
export async function getStore(request,user,env){
  const row=await readStore(user,env);
  return json(view(row.state,user,new URL(request.url).searchParams.get("shopId")));
}
export async function postStore(body,user,env){
  if(!body||typeof body!=="object")return json({error:"Requête invalide."},400);
  for(let i=0;i<5;i++){
    const row=await readStore(user,env),s=row.state;
    const result=mutate(s,user,body);
    if(user.isAdmin)s.ownerId=user.id;
    const written=await env.DB.prepare("UPDATE shop_state SET data=?,revision=revision+1 WHERE id=1 AND revision=?").bind(JSON.stringify(s),row.revision).run();
    if(written.meta.changes===1)return json({...view(s,user,result.shopId),saleId:result.saleId});
  }
  return json({error:"Une autre opération est en cours. Réessayez."},409);
}
