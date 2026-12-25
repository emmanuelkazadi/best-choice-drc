import {initial,view,mutate} from './demo-business.js';
// No persistence, external requests or authentication in the GitHub Pages demonstration.
const user={id:'demo-admin',email:'demo@example.test',isAdmin:true};
let store=initial(user.id);
store.shops[0].name='Boutique démo';
for(const [name,category,sku,price,stock] of [
 ['Chargeur USB-C (démo)','Accessoires','DEMO-01',15000,25],
 ['Écouteurs (démo)','Accessoires','DEMO-02',5000,20],
 ['Câble HDMI (démo)','Divers','DEMO-03',10000,12]
])mutate(store,user,{action:'product',shopId:'shop-main',name,category,sku,currency:'CDF',price,cost:null,stock,alert:3,track:true});
export async function demoRequest(path,options={}){
 const url=new URL(path,'https://demo.invalid');
 try{
  if(url.pathname!=='/api/store')return Response.json({error:'Connexion et codes d’accès disponibles uniquement dans l’application de production.'},{status:403});
  if(options.method==='POST'){
   const next=structuredClone(store),result=mutate(next,user,JSON.parse(options.body));
   const data={...view(next,user,result.shopId),saleId:result.saleId};store=next;return Response.json(data);
  }
  return Response.json(view(store,user,url.searchParams.get('shopId')));
 }catch(e){return Response.json({error:e.message},{status:400})}
}
