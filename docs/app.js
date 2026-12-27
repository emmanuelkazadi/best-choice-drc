import {demoRequest} from './demo.js';
const isDemo=window.BC_CONFIG?.mode!=='production';
const apiRequest=(path,opts={})=>isDemo?demoRequest(path,opts):fetch(path,{...opts,credentials:'same-origin'});
// Bypass browser caches and release a stalled refresh after 15 seconds.
const freshStore=(shopId='')=>apiRequest('/api/store'+(shopId?'?shopId='+encodeURIComponent(shopId):''),{cache:'no-store',signal:AbortSignal.timeout(15000)});
const refreshError=e=>e.name==='TimeoutError'||e.name==='AbortError'?'Le serveur ne répond pas. Réessayez.':e instanceof TypeError?'Connexion indisponible. Vérifiez votre connexion.':e.message;

function demoBanner(){
 if(!isDemo)return '';
 let link='';try{const u=new URL(window.BC_CONFIG.productionUrl);if(u.protocol==='https:')link=' <a href="'+esc(u.href)+'">Ouvrir l’application de production</a>';}catch{}
 return '<div class="demo-banner"><strong>DÉMONSTRATION</strong> — Données fictives, effacées au rechargement. Ne saisissez aucune donnée réelle ni aucun identifiant.'+link+'</div>';
}
const iconShapes = {"layout-dashboard":[["rect",{"width":"7","height":"9","x":"3","y":"3","rx":"1"}],["rect",{"width":"7","height":"5","x":"14","y":"3","rx":"1"}],["rect",{"width":"7","height":"9","x":"14","y":"12","rx":"1"}],["rect",{"width":"7","height":"5","x":"3","y":"16","rx":"1"}]],"shopping-cart":[["circle",{"cx":"8","cy":"21","r":"1"}],["circle",{"cx":"19","cy":"21","r":"1"}],["path",{"d":"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"}]],"package":[["path",{"d":"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"}],["path",{"d":"M12 22V12"}],["polyline",{"points":"3.29 7 12 12 20.71 7"}],["path",{"d":"m7.5 4.27 9 5.15"}]],"users":[["path",{"d":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["path",{"d":"M16 3.128a4 4 0 0 1 0 7.744"}],["path",{"d":"M22 21v-2a4 4 0 0 0-3-3.87"}],["circle",{"cx":"9","cy":"7","r":"4"}]],"receipt":[["path",{"d":"M12 17V7"}],["path",{"d":"M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8"}],["path",{"d":"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"}]],"chart-no-axes-combined":[["path",{"d":"M12 16v5"}],["path",{"d":"M16 14v7"}],["path",{"d":"M20 10v11"}],["path",{"d":"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"}],["path",{"d":"M4 18v3"}],["path",{"d":"M8 14v7"}]],"settings":[["path",{"d":"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{"cx":"12","cy":"12","r":"3"}]],"menu":[["path",{"d":"M4 5h16"}],["path",{"d":"M4 12h16"}],["path",{"d":"M4 19h16"}]],"plus":[["path",{"d":"M5 12h14"}],["path",{"d":"M12 5v14"}]],"search":[["path",{"d":"m21 21-4.34-4.34"}],["circle",{"cx":"11","cy":"11","r":"8"}]],"chevron-down":[["path",{"d":"m6 9 6 6 6-6"}]],"banknote":[["rect",{"width":"20","height":"12","x":"2","y":"6","rx":"2"}],["circle",{"cx":"12","cy":"12","r":"2"}],["path",{"d":"M6 12h.01M18 12h.01"}]],"calendar-days":[["path",{"d":"M8 2v4"}],["path",{"d":"M16 2v4"}],["rect",{"width":"18","height":"18","x":"3","y":"4","rx":"2"}],["path",{"d":"M3 10h18"}],["path",{"d":"M8 14h.01"}],["path",{"d":"M12 14h.01"}],["path",{"d":"M16 14h.01"}],["path",{"d":"M8 18h.01"}],["path",{"d":"M12 18h.01"}],["path",{"d":"M16 18h.01"}]],"triangle-alert":[["path",{"d":"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{"d":"M12 9v4"}],["path",{"d":"M12 17h.01"}]],"box":[["path",{"d":"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"}],["path",{"d":"m3.3 7 8.7 5 8.7-5"}],["path",{"d":"M12 22V12"}]],"shopping-bag":[["path",{"d":"M16 10a4 4 0 0 1-8 0"}],["path",{"d":"M3.103 6.034h17.794"}],["path",{"d":"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"}]],"x":[["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],"minus":[["path",{"d":"M5 12h14"}]],"download":[["path",{"d":"M12 15V3"}],["path",{"d":"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{"d":"m7 10 5 5 5-5"}]],"circle-check":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"m9 12 2 2 4-4"}]],"credit-card":[["rect",{"width":"20","height":"14","x":"2","y":"5","rx":"2"}],["line",{"x1":"2","x2":"22","y1":"10","y2":"10"}]],"smartphone":[["rect",{"width":"14","height":"20","x":"5","y":"2","rx":"2","ry":"2"}],["path",{"d":"M12 18h.01"}]],"printer":[["path",{"d":"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{"d":"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"}],["rect",{"x":"6","y":"14","width":"12","height":"8","rx":"1"}]],"pencil":[["path",{"d":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],["path",{"d":"m15 5 4 4"}]],"refresh-cw":[["path",{"d":"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{"d":"M21 3v5h-5"}],["path",{"d":"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{"d":"M8 16H3v5"}]],"headphones":[["path",{"d":"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"}]],"cable":[["path",{"d":"M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z"}],["path",{"d":"M17 21v-2"}],["path",{"d":"M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10"}],["path",{"d":"M21 21v-2"}],["path",{"d":"M3 5V3"}],["path",{"d":"M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z"}],["path",{"d":"M7 5V3"}]],"plug":[["path",{"d":"M12 22v-5"}],["path",{"d":"M15 8V2"}],["path",{"d":"M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z"}],["path",{"d":"M9 8V2"}]],"wallet":[["path",{"d":"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}],["path",{"d":"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"}]],"check":[["path",{"d":"M20 6 9 17l-5-5"}]],"store":[["path",{"d":"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"}],["path",{"d":"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"}],["path",{"d":"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"}]],"archive":[["rect",{"width":"20","height":"5","x":"2","y":"3","rx":"1"}],["path",{"d":"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"}],["path",{"d":"M10 12h4"}]],"eye":[["path",{"d":"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{"cx":"12","cy":"12","r":"3"}]],"arrow-left":[["path",{"d":"m12 19-7-7 7-7"}],["path",{"d":"M19 12H5"}]],"panel-left":[["rect",{"width":"18","height":"18","x":"3","y":"3","rx":"2"}],["path",{"d":"M9 3v18"}]],"log-out":[["path",{"d":"m16 17 5-5-5-5"}],["path",{"d":"M21 12H9"}],["path",{"d":"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"}]],"sliders-horizontal":[["path",{"d":"M10 5H3"}],["path",{"d":"M12 19H3"}],["path",{"d":"M14 3v4"}],["path",{"d":"M16 17v4"}],["path",{"d":"M21 12h-9"}],["path",{"d":"M21 19h-5"}],["path",{"d":"M21 5h-7"}],["path",{"d":"M8 10v4"}],["path",{"d":"M8 12H3"}]],"tag":[["path",{"d":"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"}],["circle",{"cx":"7.5","cy":"7.5","r":".5","fill":"currentColor"}]],"clock":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 6v6l4 2"}]],"circle-dollar-sign":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"}],["path",{"d":"M12 18V6"}]],"list":[["path",{"d":"M3 5h.01"}],["path",{"d":"M3 12h.01"}],["path",{"d":"M3 19h.01"}],["path",{"d":"M8 5h13"}],["path",{"d":"M8 12h13"}],["path",{"d":"M8 19h13"}]],"shopping-basket":[["path",{"d":"m15 11-1 9"}],["path",{"d":"m19 11-4-7"}],["path",{"d":"M2 11h20"}],["path",{"d":"m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"}],["path",{"d":"M4.5 15.5h15"}],["path",{"d":"m5 11 4-7"}],["path",{"d":"m9 11 1 9"}]]};
'use strict';
const $=(s)=>document.querySelector(s);
const esc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name,size=20)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(iconShapes[name]||iconShapes.box||[]).map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+esc(v)+'"').join(' ')+'/>').join('')+'</svg>';
const fmt=(v,c)=>new Intl.NumberFormat('fr-CD',{maximumFractionDigits:c==='USD'?2:0,minimumFractionDigits:c==='USD'?2:0}).format((Number(v)||0)/(c==='USD'?100:1))+(c==='USD'?' $':' FC');
const localDate=(date=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lubumbashi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(date));
const prettyDate=(date=new Date())=>new Intl.DateTimeFormat('fr-FR',{timeZone:'Africa/Lubumbashi',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(date));
const time=(date)=>new Intl.DateTimeFormat('fr-FR',{timeZone:'Africa/Lubumbashi',hour:'2-digit',minute:'2-digit'}).format(new Date(date));
const dateShort=(date)=>new Intl.DateTimeFormat('fr-FR',{timeZone:'Africa/Lubumbashi',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(date));
let state=null, page='dashboard', cart={}, cashier='admin', category='', query='', stockQuery='', stockFilter='all', stockCategory='', salesQuery='', salesCashier='all', dateFrom=localDate(), dateTo=localDate(), salesStatus='all', requestFilter='all', reportCurrency='all', reportShop='all', reportFrom='', reportTo='', reportCashier='all', chartCurrency='CDF', dashboardPeriod='all', dashboardShop='all', payment='Espèces', received='', note='', busy=false, mobileOpen=false;
const labels={dashboard:'Tableau de bord',pos:'Point de vente',stock:'Articles & stock',models:'Modèles & références',purchases:'Achats de stock',globalStock:'Stock global',transfers:'Transferts de stock',sales:'Historique des ventes',requests:'Demandes',cashiers:'Utilisateurs, rôles et permissions',shops:'Boutiques',reports:'Rapports',settings:'Paramètres'};
const icons={dashboard:'layout-dashboard',pos:'shopping-cart',stock:'package',models:'tag',purchases:'shopping-basket',globalStock:'store',transfers:'package',sales:'receipt',requests:'circle-check',cashiers:'users',shops:'store',reports:'chart-no-axes-combined',settings:'settings'};
const admin=()=>state?.role==='admin';
const delegated=()=>admin()&&state?.isOwner===false;
const owner=()=>admin()&&!delegated();
const can=p=>!delegated()||state.permissions.includes(p);
const roleNames={owner:'Super administrateur',cashier:'Caissier(ère)',manager:'Administrateur de boutique',inventory:'Gestionnaire de stock',finance:'Responsable financier',supervisor:'Superviseur'};
const accountName=()=>delegated()?state.currentAccount.name:admin()?'Super administrateur':state.currentCashier.name;
const pageAllowed=p=>!delegated()||({dashboard:true,pos:can('pos'),stock:can('stock')||can('prices'),models:can('stock')||can('prices'),purchases:can('purchases')&&can('cost'),globalStock:can('stock')||can('transfer'),transfers:can('transfer'),sales:can('sales')||can('reports')||can('voidApproval')||can('pos'),requests:can('expenseApproval')||can('voidApproval'),reports:can('reports'),shops:false,cashiers:false,settings:false}[p]===true);
function allowedAction(btn){
 if(!delegated())return true;
 const act=btn.dataset.action;
 if(act==='navigate')return pageAllowed(btn.dataset.page);
 if(['go-pos','cart-add','cart-minus','cart-remove','cart-clear','cart-jump','checkout','payment','category'].includes(act))return can('pos');
 if(['shop-new','shop-edit','shop-status','transfer-create-destination','categories-manage','history-archive','history-export','register-clear-history','change-password','cashier-new','cashier-edit','cashier-status','seller-password','model-new','model-edit','model-archive','model-restore','model-save','model-copy','model-register','model-edit','model-status','model-save-existing','model-from-article'].includes(act))return false;
 if(['product-new','product-edit','model-use','model-use-product'].includes(act))return can('stock')&&can('prices')&&can('cost');
 if(['product-status','register-reference','register-movement','register-adjust','stock-adjustment','product-reference'].includes(act))return can('stock');
 if(['product-prices','used-product-price'].includes(act))return can('prices');
 if(act.startsWith('purchase-'))return can('purchases')&&can('cost');
 if(act.startsWith('transfer-'))return can('transfer');
 if(act==='global-stock')return pageAllowed('globalStock');
 if(act==='dashboard-reports')return pageAllowed('reports');
 if(act==='void')return can('voidApproval');
 if(['review-request'].includes(act)){const r=(state.requests||[]).find(r=>r.id===btn.dataset.id);return !!r&&can(r.kind==='void'?'voidApproval':'expenseApproval');}
 if(['void-request','expense-request'].includes(act))return false;
 return true;
}
function restrictControls(){
 if(!state||!delegated())return;
 document.querySelectorAll('[data-action]').forEach(b=>{if(!allowedAction(b))b.style.display='none';});
 document.querySelectorAll('input[name="applyNetwork"]').forEach(b=>{b.checked=false;b.disabled=true;b.closest('label').style.display='none';});
}
new MutationObserver(restrictControls).observe(document.documentElement,{childList:true,subtree:true});
function delegatedDashboard(){
 const cards=[['pos','Point de vente','Encaisser avec votre propre compte'],['stock','Articles & stock','Consulter et gérer les articles autorisés'],['models','Modèles & références','Consulter les références et les tarifs'],['purchases','Achats de stock','Réception et correction des achats'],['globalStock','Stock réseau','Quantités des boutiques attribuées'],['transfers','Transferts','Entre boutiques attribuées'],['sales','Ventes','Historique autorisé'],['requests','Demandes','Traiter les demandes autorisées'],['reports','Rapports','Consulter les résultats']].filter(([key])=>pageAllowed(key));
 return heading('Tableau de bord','Bonjour '+esc(accountName())+' · '+esc(roleNames[state.accountRole]||'Administrateur'))+'<section class="panel"><div class="panel-head"><div><h2>Vos accès</h2><p>'+esc(state.shops.map(sh=>sh.name).join(' · '))+'</p></div></div><div class="low-list">'+cards.map(([p,title,description])=>'<div class="setting-detail"><div><strong>'+title+'</strong><small>'+description+'</small></div>'+actionBtn('Ouvrir','navigate',icons[p],'secondary','data-page="'+p+'"')+'</div>').join('')+'</div></section>';
}

const activeProducts=()=>state.products.filter(p=>p.active);
const categoryKey=v=>String(v).normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('fr');
const categoryNames=()=>state.categories||[...new Set(['Accessoires','Divers','Téléphones','Services',...state.products.map(p=>p.category)])].sort((a,b)=>a.localeCompare(b,'fr'));

const paid=(s)=>s.filter(v=>v.status==='paid');
const totals=(s,c)=>paid(s).filter(v=>v.currency===c).reduce((a,b)=>a+b.total,0);
const countItems=(s)=>paid(s).reduce((a,v)=>a+v.items.reduce((n,i)=>n+i.quantity,0),0);
const initials=(s)=>String(s).trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()||'').join('');
const low=()=>activeProducts().filter(p=>p.track&&p.stock<=p.alert);
const productIcon=(p)=>/écoute|airpod|casque/i.test(p.name)?'headphones':/câble|cable|hdmi|otg/i.test(p.name)?'cable':/charge|adapt|prise/i.test(p.name)?'plug':/téléphone|smartphone/i.test(p.category)?'smartphone':/verre|coque|glass/i.test(p.name)?'smartphone':'box';
const actionBtn=(label,act,ico='plus',kind='primary',other='')=>'<button class="btn '+kind+'" data-action="'+act+'" '+other+'>'+icon(ico,18)+'<span>'+label+'</span></button>';
const empty=(iconName,title,desc,button='')=>'<div class="empty"><div class="empty-icon">'+icon(iconName,27)+'</div><h3>'+title+'</h3><p>'+desc+'</p>'+button+'</div>';
const searchBox=(id,value,placeholder)=>'<label class="search">'+icon('search',18)+'<input id="'+id+'" value="'+esc(value)+'" placeholder="'+placeholder+'" autocomplete="off"></label>';
const options=(arr,selected)=>arr.map(([v,l])=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(l)+'</option>').join('');
const select=(id,arr,selected)=>'<select id="'+id+'" class="select">'+options(arr,selected)+'</select>';
function toast(text,error=false){const el=$('#toast');el.innerHTML=icon(error?'triangle-alert':'circle-check',21)+'<span>'+esc(text)+'</span>';el.className='visible '+(error?'error':'');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.className='',4800);}

let resetToken='';
let installPrompt=null;
function installButton(extra=''){return '<button type="button" class="install-app '+extra+'" data-action="install-app" '+(installPrompt?'':'hidden')+'>'+icon('download',20)+'<span>Installer l’application</span></button>';}
function updateInstallButtons(){document.querySelectorAll('[data-action="install-app"]').forEach(el=>{el.hidden=!installPrompt;});}
window.addEventListener('beforeinstallprompt',e=>{if(isDemo)return;e.preventDefault();installPrompt=e;updateInstallButtons();});
window.addEventListener('appinstalled',()=>{installPrompt=null;updateInstallButtons();});

function showLogin(message='',status=401){
  $('#modal-root').innerHTML='';
  $('#app').innerHTML='<main class="auth-screen"><section class="auth-card"><div class="auth-brand"><div class="brand-mark">'+icon('shopping-bag',28)+'</div><strong>BEST CHOICE DRC</strong><small>Gestion commerciale</small></div><h1>Connectez-vous à votre espace</h1><p>'+esc(status===401?(message||'Utilisez votre e-mail et votre mot de passe ou code d’accès personnel.'):message||'Une erreur empêche le chargement de l’application.')+'</p><form id="login-form" class="portable-login"><label class="field">Adresse e-mail<input type="email" name="email" autocomplete="username" required maxlength="160"></label><label class="field">Mot de passe ou code d’accès<input type="password" name="key" autocomplete="current-password" required maxlength="128"></label><button type="submit" class="btn primary auth-button">Se connecter</button></form><button class="btn secondary auth-button" data-action="forgot-password">Mot de passe oublié ?</button>'+installButton('auth-install')+'<div class="auth-note">'+icon('circle-check',18)+' Le rôle administrateur ou caissier(ère) est vérifié par le serveur.</div></section></main>';
}
function passwordFields(){return '<label class="field">Nouveau mot de passe<input type="password" name="password" autocomplete="new-password" required minlength="15" maxlength="128"></label><label class="field">Confirmer le mot de passe<input type="password" name="confirmPassword" autocomplete="new-password" required minlength="15" maxlength="128"></label><p>Utilisez au moins 15 caractères.</p>';}
function passwordScreen(reset){
  $('#modal-root').innerHTML='';
  $('#app').innerHTML='<main class="auth-screen"><section class="auth-card"><div class="auth-brand"><div class="brand-mark">'+icon('shopping-bag',28)+'</div><strong>BEST CHOICE DRC</strong><small>Gestion commerciale</small></div><h1>'+(reset?'Nouveau mot de passe':'Mot de passe oublié ?')+'</h1><p>'+(reset?'Créez un nouveau mot de passe administrateur.':'Saisissez l’adresse e-mail de l’administrateur. Un lien de récupération sera envoyé si elle correspond au compte.')+'</p><form id="'+(reset?'reset-form':'forgot-form')+'" class="portable-login">'+(reset?passwordFields():'<label class="field">E-mail administrateur<input type="email" name="email" autocomplete="username" required maxlength="160"></label>')+'<button type="submit" class="btn primary auth-button">'+(reset?'Réinitialiser le mot de passe':'Envoyer le lien')+'</button></form><button class="btn secondary auth-button" data-action="back-login">Retour à la connexion</button></section></main>';
}
function changePasswordForm(){
  modal('Modifier le mot de passe','Vos anciennes sessions administrateur seront déconnectées.','<form id="change-password-form"><div class="modal-body"><label class="field">Mot de passe ou code d’accès actuel<input type="password" name="currentPassword" required maxlength="128" autocomplete="current-password"></label>'+passwordFields()+'</div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">Modifier</button></div></form>');
}
async function authPost(path,body={}){
 const res=await apiRequest('/api/auth/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const data=await res.json();if(!res.ok)throw Error(data.error||'Action impossible.');return data;
}
async function load(requestedShop,keepPage=false){
  if(busy)return false;
  const shopId=requestedShop||state?.shopId||'';
  busy=true;
  try{
    const res=await freshStore(shopId);const data=await res.json();
    if(!res.ok){const error=new Error(data.error||'Chargement impossible.');error.status=res.status;throw error;}
    const changed=!state||data.shopId!==state.shopId;
    state=data;
    if(changed){cart={};received='';note='';category='';query='';stockQuery='';stockCategory='';salesQuery='';salesCashier='all';cashier=delegated()?state.currentAccount.id:admin()?'admin':state.currentCashier.id;}
    if(delegated())cashier=state.currentAccount.id;
    if(owner()&&cashier!=='admin'&&!state.cashiers.some(c=>c.id===cashier&&c.active))cashier='admin';
    if(!admin()&&!keepPage)page='dashboard';
    render();return true;
  }catch(e){
    if(e.status===401){state=null;cart={};showLogin(e.message,401);}
    else if(state){toast(refreshError(e),true);render();}
    else showLogin(e.message,e.status||500);
    return false;
  }finally{busy=false;}
}
let posSyncPending=false,posSyncLabel='Vérification des prix…';
function setPOSSyncLabel(label){
 posSyncLabel=label;
 const el=$('#pos-sync-status');if(el)el.textContent=label;
}
async function syncPOS({required=false}={}){
 if(!state||page!=='pos'||busy||(!required&&posSyncPending))return {ok:false,changed:false};
 const previous=state,shopId=previous.shopId;
 // Background synchronization must not block typing, navigation or cart buttons.
 // A required check before checkout takes the mutation lock and supersedes a poll.
 if(required)busy=true;else posSyncPending=true;
 const stale=()=>state!==previous||page!=='pos'||(!required&&busy);
 try{
  const res=await freshStore(shopId);
  const data=await res.json();
  if(stale())return {ok:false,changed:false};
  if(!res.ok){
   setPOSSyncLabel('Synchronisation indisponible · prix à vérifier');
   if(res.status===401){state=null;cart={};showLogin(data.error||'Session expirée.');}
   else if(required)toast(data.error||'Impossible de vérifier les prix.',true);
   return {ok:false,changed:false};
  }
  if(data.shopId!==shopId)return {ok:false,changed:false};
  if(data.role!==previous.role||data.currentCashier?.id!==previous.currentCashier?.id||data.currentAccount?.id!==previous.currentAccount?.id||JSON.stringify(data.permissions)!==JSON.stringify(previous.permissions)){
   state=data;cart={};received='';note='';cashier=data.currentAccount?.id||data.currentCashier?.id||'admin';page='dashboard';render();
   toast('Le compte actif a changé. Vérifiez votre connexion.',true);return {ok:false,changed:false};
  }
  let changed=false,cartDisplayChanged=false,cur=null;
  for(const [id,q] of Object.entries(cart)){
   const old=previous.products.find(p=>p.id===id),p=data.products.find(p=>p.id===id&&p.active);
   if(!p||(p.track&&p.stock<=0)||(cur&&p.currency!==cur)){delete cart[id];changed=true;continue;}
   cur=p.currency;
   if(p.track&&q>p.stock){cart[id]=p.stock;changed=true;}
   if(!old||old.price!==p.price||old.currency!==p.currency)changed=true;
   if(old&&(old.name!==p.name||old.category!==p.category||old.brand!==p.brand||old.model!==p.model))cartDisplayChanged=true;
  }
  if(previous.shopActive!==data.shopActive)changed=true;
  const catalogChanged=JSON.stringify(previous.products)!==JSON.stringify(data.products)||JSON.stringify(previous.categories)!==JSON.stringify(data.categories)||previous.shopActive!==data.shopActive;
  state=data;
  setPOSSyncLabel('Prix et stock synchronisés · '+time(new Date()));
  if(catalogChanged&&$('#pos-products')){$('#pos-products').innerHTML=posProducts();const count=$('.catalog .small-count');if(count)count.textContent=activeProducts().length;}
  if(changed){received='';updateCart();toast('Le prix ou le stock du panier a changé. Vérifiez le nouveau total avant d’encaisser.',true);}
  else if(cartDisplayChanged)updateCart();
  return {ok:true,changed};
 }catch(e){if(!stale()){setPOSSyncLabel('Synchronisation indisponible · prix à vérifier');if(required)toast(refreshError(e),true);}return {ok:false,changed:false};}
 finally{if(required)busy=false;else posSyncPending=false;}
}
// All refresh buttons use the same workflow, including the point of sale.
async function refreshData(){
 if(!state)return;
 if(busy){toast('Une opération est déjà en cours. Patientez un instant.');return;}
 const buttons=()=>document.querySelectorAll('button[data-action="refresh"]');
 const loading=on=>buttons().forEach(b=>{b.disabled=on;b.setAttribute('aria-busy',String(on));});
 loading(true);toast('Actualisation des données…');
 try{
  if(page==='pos'){
   const result=await syncPOS({required:true});
   if(result.ok){render();if(!result.changed)toast('Données actualisées.');}
  }else if(await load(state.shopId,true)){toast('Données actualisées.');}
  // A temporary failure must not clear the session or the shopping cart.
 }finally{loading(false);}
}
function refreshCashierPrices(){if(state&&page==='pos'&&!document.hidden&&!$('#modal-root')?.children.length)void syncPOS();}
setInterval(refreshCashierPrices,5000);
window.addEventListener('focus',refreshCashierPrices);
window.addEventListener('online',refreshCashierPrices);
document.addEventListener('visibilitychange',refreshCashierPrices);
async function switchShop(id,openDashboard=false){
  if(id===state.shopId){if(openDashboard)go('dashboard');return;}
  if(Object.keys(cart).length&&!confirm('Changer de boutique ? Le panier actuel sera vidé.')){render();return;}
  if(await load(id,true)){closeModal();if(openDashboard)go('dashboard');else toast('Boutique active : '+state.shopName);}
}

async function send(body,success,onError){if(busy)return null;busy=true;document.body.classList.add('busy');try{const response=await apiRequest('/api/store',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,shopId:state.shopId})});const data=await response.json();if(!response.ok)throw Error(data.error||'Échec de l’enregistrement.');if(data.shopId!==state.shopId){cart={};received='';note='';category='';query='';stockQuery='';stockCategory='';salesQuery='';salesCashier='all';cashier='admin';}state=data;if(admin()&&cashier!=='admin'&&!state.cashiers.some(c=>c.id===cashier&&c.active))cashier='admin';if(success)toast(success);return data;}catch(e){toast(e.message,true);if(onError)onError(e.message);return null;}finally{busy=false;document.body.classList.remove('busy');}}

function sidebar(){const nav=(keys)=>keys.filter(pageAllowed).map(k=>'<button data-action="navigate" data-page="'+k+'" class="nav '+(page===k?'active':'')+'">'+icon(icons[k],20)+'<span>'+esc(labels[k]+(k==='requests'&&pendingRequests().length?' ('+pendingRequests().length+')':''))+'</span></button>').join('');return '<aside class="sidebar '+(mobileOpen?'opened':'')+'"><div class="brand"><div class="brand-mark">'+icon('shopping-bag',23)+'</div><div><strong>'+esc(state.companyName)+'</strong><small>Gestion commerciale</small></div></div><div class="nav-section">ESPACE DE TRAVAIL</div>'+nav(admin()?['dashboard','pos','stock','models','purchases','globalStock','transfers','sales','requests']:['dashboard','pos','sales','requests'])+(admin()?'<div class="nav-section second">ADMINISTRATION</div>'+nav(['shops','cashiers','reports','settings']):'')+'<div class="sidebar-bottom">'+installButton('nav')+'<div class="shop-pill"><div class="shop-icon">'+icon('store',19)+'</div><div><small>BOUTIQUE ACTIVE</small><strong>'+esc(state.shopName)+'</strong><small>'+esc(state.shopCode)+(state.shopLocation?' · '+esc(state.shopLocation):'')+'</small></div></div><div class="profile"><div class="avatar">'+esc(initials(accountName()))+'</div><div><strong>'+esc(accountName())+'</strong><small>'+(esc(roleNames[state.accountRole]||(admin()?'Super administrateur':'Caissier(ère)')))+'</small></div><button class="logout-link" data-action="logout" title="Se déconnecter" aria-label="Se déconnecter">'+icon('log-out',18)+'</button></div></div></aside>'}

function header(){return '<header class="topbar"><div class="breadcrumb"><button class="icon-btn mobile-menu" data-action="menu" aria-label="Menu">'+icon('menu')+'</button><span>Gestion commerciale</span><span class="breadcrumb-sep">/</span><strong>'+labels[page]+'</strong></div><div class="top-actions"><label class="shop-switcher" title="Sélectionner la boutique">'+icon('store',18)+'<select aria-label="Boutique active" id="shop-select">'+options(state.shops.map(sh=>[sh.id,sh.name+(sh.active?'':' (archivée)')]),state.shopId)+'</select></label><span class="today">'+icon('calendar-days',17)+' '+esc(dateShort(new Date()))+'</span><button class="icon-btn refresh" data-action="refresh" title="Actualiser" aria-label="Actualiser">'+icon('refresh-cw',19)+'</button><span class="avatar top-avatar">'+esc(initials(accountName()))+'</span></div></header>'}
function heading(title,desc,actions=''){return '<div class="page-heading"><div><h1>'+title+'</h1><p>'+desc+'</p></div><div class="heading-actions">'+actions+'</div></div>'}

function mobileNavigation(){
 const links=delegated()?[['dashboard','Accueil'],['pos','Caisse'],['stock','Stock'],['sales','Ventes'],['requests','Demandes']].filter(([key])=>pageAllowed(key)).slice(0,4):admin()?[['dashboard','Accueil'],['pos','Caisse'],['stock','Stock'],['sales','Ventes']]:[['dashboard','Accueil'],['pos','Caisse'],['sales','Ventes'],['requests','Demandes']];
 return '<nav class="mobile-nav" aria-label="Navigation principale">'+links.map(([key,label])=>'<button data-action="navigate" data-page="'+key+'" class="'+(page===key?'selected':'')+'" '+(page===key?'aria-current="page"':'')+'>'+icon(icons[key],22)+'<span>'+label+'</span></button>').join('')+'<button data-action="menu" aria-label="Plus de fonctions" aria-expanded="'+String(mobileOpen)+'">'+icon('menu',22)+'<span>Plus</span></button></nav>';
}
function mobileCartShortcut(){return '<button class="mobile-cart-shortcut" data-action="cart-jump" hidden>'+icon('shopping-cart',22)+'<span id="mobile-cart-label">Panier</span><strong id="mobile-cart-total"></strong></button>';}
function render(){if(!state)return;if(page==='register')page='models';if(!pageAllowed(page)||!admin()&&!['dashboard','pos','sales','requests'].includes(page))page='dashboard';const archiveBanner=state.shopActive===false&&!['dashboard','shops','cashiers','settings','transfers','globalStock','reports','models','purchases'].includes(page)?'<div class="archive-banner">'+icon('archive',19)+' Cette boutique est archivée. Vous pouvez consulter l’historique ; les nouveaux encaissements et modifications de stock sont désactivés.</div>':'';$('#app').innerHTML=sidebar()+'<div class="workspace">'+header()+'<main class="main-content">'+demoBanner()+archiveBanner+({dashboard,pos,stock,models,purchases,globalStock,transfers,sales,requests,cashiers,shops,reports,settings}[page]||dashboard)()+'</main></div>'+mobileNavigation()+(page==='pos'?mobileCartShortcut():'')+(mobileOpen?'<div class="mobile-overlay" data-action="menu"></div>':'');if(page==='pos')updateCart();restrictControls();}
function metric(label,main,sub,ico,tone='purple'){return '<article class="metric"><div class="metric-top"><div class="metric-icon '+tone+'">'+icon(ico,21)+'</div><span>'+label+'</span></div><strong class="metric-value">'+main+'</strong><div class="metric-note">'+sub+'</div></article>'}
function salesTable(rows,compact=false){if(!rows.length)return empty('receipt','Aucune vente enregistrée','Les encaissements apparaîtront ici après votre première vente.',compact?actionBtn('Effectuer une vente','go-pos','shopping-cart','secondary'):'');return '<div class="table-wrap"><table><thead><tr><th>Référence</th><th>Caissier(ère)</th><th>Date</th><th>Montant</th><th>Paiement</th><th>Statut</th><th></th></tr></thead><tbody>'+rows.map(v=>'<tr><td><strong>'+esc(v.number)+'</strong><small>'+v.items.reduce((n,i)=>n+i.quantity,0)+' article(s)</small></td><td>'+esc(v.cashierName)+'</td><td>'+dateShort(v.date)+'<small>'+time(v.date)+'</small></td><td class="amount">'+fmt(v.total,v.currency)+'</td><td>'+esc(v.payment)+'</td><td><span class="status '+(v.status==='paid'?'good':'muted')+'">'+(v.status==='paid'?'Encaissée':'Annulée')+'</span></td><td><button class="icon-btn" data-action="receipt" data-id="'+esc(v.id)+'" title="Voir reçu" aria-label="Voir reçu">'+icon('eye',19)+'</button></td></tr>').join('')+'</tbody></table></div>'}
// Personal dashboard: data already scoped to the authenticated cashier and shop by the API.
const requestList=()=>state?.requests||[];
const pendingRequests=()=>requestList().filter(r=>r.status==='pending');
const pendingVoid=v=>requestList().some(r=>r.kind==='void'&&r.status==='pending'&&r.saleId===v.id&&r.shopId===state.shopId);
const requestLabel=r=>r.kind==='void'?'Annulation de vente':'Dépense';
const requestStatus=r=>({pending:'En attente',approved:'Approuvée',rejected:'Refusée'}[r.status]||'Inconnue');
function requests(){
 const all=requestList(),visible=all.filter(r=>requestFilter==='all'||r.status===requestFilter).sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1)||b.createdAt.localeCompare(a.createdAt));
 const approved=all.filter(r=>r.kind==='expense'&&r.status==='approved');
 const sums=cur=>approved.filter(r=>r.currency===cur).reduce((n,r)=>n+r.amount,0);
 const actions=(!admin()?actionBtn('Demander une dépense','expense-request','plus'):'')+'<button class="btn secondary" data-action="refresh">'+icon('refresh-cw',18)+' Actualiser</button>';
 const cards=visible.map(r=>'<section class="panel settings-panel"><div class="panel-head"><div><h2>'+requestLabel(r)+(r.saleNumber?' · '+esc(r.saleNumber):'')+'</h2><p>'+esc(r.cashierName)+' · '+esc(r.shopName)+' · '+esc(dateShort(r.createdAt))+' '+esc(time(r.createdAt))+'</p></div><span class="status '+(r.status==='pending'?'warn':r.status==='approved'?'good':'bad')+'">'+requestStatus(r)+'</span></div><div class="setting-detail"><span>Montant</span><strong>'+fmt(r.amount,r.currency)+'</strong></div><div class="setting-detail"><span>Motif</span><div style="min-width:0;overflow-wrap:anywhere;max-width:72%">'+esc(r.reason)+'</div></div>'+(r.reviewedAt?'<div class="setting-detail"><span>Décision · '+esc(dateShort(r.reviewedAt))+'</span><div style="min-width:0;overflow-wrap:anywhere;max-width:72%">'+esc(r.reviewNote||'—')+'</div></div>':'')+(admin()&&r.status==='pending'?'<div class="modal-footer"><button class="btn danger" data-action="review-request" data-id="'+esc(r.id)+'" data-decision="rejected">Refuser</button><button class="btn primary" data-action="review-request" data-id="'+esc(r.id)+'" data-decision="approved">Approuver</button></div>':'')+'</section>').join('');
 return heading(admin()?'Demandes à traiter':'Mes demandes',admin()?'Demandes des caissiers de toutes les boutiques.':'Suivez vos demandes dans la boutique active.',actions)
 +'<div class="metrics three">'+metric('En attente',String(pendingRequests().length),'Demandes à traiter','receipt','orange')+metric('Dépenses approuvées FC',fmt(sums('CDF'),'CDF'),'Toutes dates','banknote','purple')+metric('Dépenses approuvées USD',fmt(sums('USD'),'USD'),'Toutes dates','circle-dollar-sign','mint')+'</div>'
 +'<section class="panel"><div class="panel-head"><div><h2>Historique des demandes</h2><p>Une dépense approuvée est enregistrée, sans paiement automatique.</p></div>'+select('request-filter',[['all','Tous les statuts'],['pending','En attente'],['approved','Approuvées'],['rejected','Refusées']],requestFilter)+'</div></section>'
 +(cards||empty('receipt','Aucune demande','Les demandes apparaîtront ici.'));
}
function requestForm(kind,v){
 if(admin())return;
 if(kind==='void'&&(!v||v.status!=='paid'||v.cashierId!==state.currentCashier.id||pendingVoid(v)))return toast('Cette vente ne peut pas faire l’objet d’une nouvelle demande.',true);
 const isVoid=kind==='void';
 modal(isVoid?'Demander une annulation':'Demander une dépense',isVoid?'La vente reste encaissée jusqu’à la décision de l’administrateur.':'L’administrateur doit approuver la dépense.','<form id="request-form" data-kind="'+kind+'" data-sale="'+esc(v?.id||'')+'"><div class="modal-body form-grid">'+(isVoid?'<div class="field full"><span>Vente</span><div class="readonly-field">'+esc(v.number)+' · '+fmt(v.total,v.currency)+'</div></div>':'<label class="field">Devise<select name="currency">'+options([['CDF','FC — Franc congolais'],['USD','USD — Dollar américain']],'CDF')+'</select></label><label class="field">Montant<input type="number" name="amount" min="0.01" step="0.01" required placeholder="0"></label>')+'<label class="field full">Motif obligatoire<input name="reason" required maxlength="300" placeholder="'+(isVoid?'Ex. Erreur de saisie ou retour client':'Ex. Transport, fournitures ou entretien')+'"></label></div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">Envoyer la demande</button></div></form>');
}
function requestReviewForm(r,decision){
 if(!admin()||!r||r.status!=='pending'||!['approved','rejected'].includes(decision))return;
 const approve=decision==='approved';
 modal(approve?'Approuver la demande':'Refuser la demande',approve?(r.kind==='void'?'La vente sera annulée et le stock suivi sera rétabli.':'La dépense sera enregistrée comme approuvée, sans paiement automatique.'):'La demande restera dans l’historique.', '<form id="review-form" data-id="'+esc(r.id)+'" data-shop="'+esc(r.shopId)+'" data-decision="'+decision+'"><div class="modal-body form-grid"><div class="field full"><span>Demande</span><div class="readonly-field">'+requestLabel(r)+' · '+fmt(r.amount,r.currency)+' · '+esc(r.shopName)+'</div></div><label class="field full">'+(approve?'Commentaire (facultatif)':'Motif du refus')+'<input name="note" maxlength="300" '+(approve?'':'required')+'></label></div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Retour</button><button type="submit" class="btn '+(approve?'primary':'danger')+'">'+(approve?'Confirmer l’approbation':'Confirmer le refus')+'</button></div></form>');
}
function cashierDashboard(){
 const own=state.sales.filter(v=>v.cashierId===state.currentCashier.id);
 const today=own.filter(v=>localDate(v.date)===localDate());
 const recent=today.slice(0,5);
 const actions=actionBtn('Nouvelle vente','go-pos','shopping-cart')+'<button class="btn secondary" data-action="navigate" data-page="requests">Mes demandes'+(pendingRequests().length?' ('+pendingRequests().length+')':'')+'</button>'+'<button class="btn secondary" data-action="refresh" aria-label="Actualiser mon tableau de bord">'+icon('refresh-cw',18)+'<span>Actualiser</span></button>';
 const recentRows=recent.length?'<div class="low-list">'+recent.map(v=>'<div class="low-row"><div class="product-mini">'+icon('receipt',20)+'</div><div><strong>'+esc(v.number)+'</strong><small>'+esc(time(v.date))+' · '+esc(v.payment)+' · '+(v.status==='paid'?'Encaissée':'Annulée')+'</small></div><strong class="amount">'+fmt(v.total,v.currency)+'</strong><button class="icon-btn" data-action="receipt" data-id="'+esc(v.id)+'" aria-label="Voir reçu '+esc(v.number)+'" title="Voir reçu">'+icon('eye',19)+'</button></div>').join('')+'</div>':empty('receipt','Aucune vente aujourd’hui','Vos encaissements du jour apparaîtront ici.');
 return heading('Bonjour, '+esc(state.currentCashier.name),'Mon tableau de bord · '+esc(state.shopName),actions)
  +'<div class="date-line">'+icon('calendar-days',17)+' '+esc(prettyDate())+'</div>'
  +'<div class="metrics three">'+metric('Mes encaissements FC',fmt(totals(today,'CDF'),'CDF'),'Aujourd’hui','banknote','purple')
  +metric('Mes encaissements USD',fmt(totals(today,'USD'),'USD'),'Aujourd’hui','circle-dollar-sign','mint')
  +metric('Mes transactions',String(paid(today).length),countItems(today)+' article(s) vendu(s) aujourd’hui','receipt','blue')+'</div>'
  +'<section class="panel recent"><div class="panel-head"><div><h2>Mes dernières ventes du jour</h2><p>Dans la boutique active</p></div><button class="btn secondary small" data-action="navigate" data-page="sales">Historique</button></div>'+recentRows+'</section>';
}
function dashboardPeriodMatch(date){
 if(!date)return false;
 if(dashboardPeriod==='all')return true;
 const d=localDate(date),today=localDate();
 if(dashboardPeriod==='today')return d===today;
 if(dashboardPeriod==='month')return d.slice(0,7)===today.slice(0,7)&&d<=today;
 return d>=localDate(new Date(Date.now()-6*86400000))&&d<=today;
}
function dashboardScopeMatch(row){return dashboardShop==='all'||row.shopId===dashboardShop;}
function dashboardSales(){
 return (state.reportSales||state.sales.map(v=>({...v,shopId:state.shopId,shopName:v.shopName||state.shopName,shopCode:v.shopCode||state.shopCode}))).filter(dashboardScopeMatch);
}
// Current physical stock valued at the current recorded unit prices.
function stockValue(products,shopId='all'){
 const result={CDF:{cost:0,sale:0,units:0,missing:0},USD:{cost:0,sale:0,units:0,missing:0}};
 for(const p of products){
  if(!p.track||!Number.isSafeInteger(p.stock)||p.stock<=0||(shopId!=='all'&&p.shopId!==shopId)||!Object.hasOwn(result,p.currency))continue;
  const v=result[p.currency];
  v.units+=p.stock;
  v.sale+=p.stock*p.price;
  if(p.cost==null||!Number.isFinite(p.cost)||p.cost<0)v.missing+=p.stock;
  else v.cost+=p.stock*p.cost;
 }
 return result;
}
function stockCostLabel(v,c){
 return v.units>0&&v.missing===v.units?'Non renseigné':fmt(v.cost,c)+(v.missing?' (partiel)':'');
}
function stockValueDashboard(shopList){
 const register=state.productRegister??state.products.map(p=>({...p,shopId:state.shopId}));
 const value=stockValue(register,dashboardShop);
 const costNote=v=>v.missing?v.missing+' unité(s) sans prix d’achat · montant connu':'Quantité × prix d’achat enregistré';
 const cards=['CDF','USD'].map(c=>metric('Valeur du stock au coût '+(c==='CDF'?'FC':'USD'),stockCostLabel(value[c],c),costNote(value[c]),'package','blue')).join('')+
  ['CDF','USD'].map(c=>metric('Valeur du stock à la vente '+(c==='CDF'?'FC':'USD'),fmt(value[c].sale,c),'Quantité × prix de vente actuel','banknote','mint')).join('');
 const rows=shopList.map(sh=>{
  const x=stockValue(register,sh.id);
  return ['<strong>'+esc(sh.name)+'</strong>'+(sh.active?'':' <small>(archivée)</small>'),stockCostLabel(x.CDF,'CDF'),stockCostLabel(x.USD,'USD'),fmt(x.CDF.sale,'CDF'),fmt(x.USD.sale,'USD'),x.CDF.missing+x.USD.missing];
 });
 return '<section class="panel recent"><div class="panel-head"><div><h2>Valeur du stock actuel</h2><p>Stock physique suivi, y compris le stock conservé des articles et boutiques archivés. Indépendant de la période des ventes.</p></div></div><div class="metrics" style="padding:0 16px;margin-bottom:16px">'+cards+'</div></section>'+
  reportSection('Valeur du stock par boutique','Montants séparés par devise, sans conversion. Le coût d’achat est partiel si des prix manquent.',['Boutique','Coût d’achat FC','Coût d’achat USD','Valeur de vente FC','Valeur de vente USD','Unités sans coût'],rows,'Aucune boutique');
}
function dashboard(){
 if(delegated())return delegatedDashboard();
 if(!admin())return cashierDashboard();
 const full=dashboardSales(),rows=full.filter(v=>dashboardPeriodMatch(v.date)).sort((a,b)=>b.date.localeCompare(a.date)),valid=paid(rows),voided=rows.filter(v=>v.status==='void');
 const expenses=requestList().filter(r=>r.kind==='expense'&&r.status==='approved'&&dashboardScopeMatch(r)&&dashboardPeriodMatch(r.reviewedAt||r.createdAt));
 const shopList=state.shops.filter(sh=>dashboardShop==='all'||sh.id===dashboardShop);
 const filteredNetwork=network().filter(sh=>sh.active&&(dashboardShop==='all'||sh.id===dashboardShop)),stockWarnings=filteredNetwork.reduce((n,sh)=>{const l=inventoryLevel(sh);return n+l.low+l.out;},0);
 const scope=dashboardShop==='all'?'Toutes les boutiques':(shopList[0]?.name||'Boutique');
 const periodLabel={all:'Toutes les dates',today:'Aujourd’hui',week:'7 derniers jours',month:'Ce mois-ci'}[dashboardPeriod];
 const financeRows=['CDF','USD'].map(c=>{const m=marginInfo(rows,c);return [currencyName(c),fmt(totals(valid,c),c),fmt(m.cost,c)+(m.unknown?' (partiel)':''),fmt(m.known,c)+(m.unknown?' (partielle)':''),fmt(expenseTotal(expenses,c),c)];});
 const branchRows=shopList.map(sh=>{const v=valid.filter(x=>x.shopId===sh.id),e=expenses.filter(x=>x.shopId===sh.id);return ['<strong>'+esc(sh.name)+'</strong>',v.length,countItems(v),fmt(totals(v,'CDF'),'CDF'),fmt(totals(v,'USD'),'USD'),fmt(expenseTotal(e,'CDF'),'CDF'),fmt(expenseTotal(e,'USD'),'USD')];});
 const chartDays=[];for(let i=6;i>=0;i--){const d=new Date(Date.now()-i*86400000);chartDays.push({label:new Intl.DateTimeFormat('fr-FR',{weekday:'short',timeZone:'Africa/Lubumbashi'}).format(d),d:localDate(d),v:totals(full.filter(s=>localDate(s.date)===localDate(d)),chartCurrency)});}const max=Math.max(1,...chartDays.map(d=>d.v));
 const recentRows=rows.slice(0,8).map(v=>[esc(dateShort(v.date))+' '+esc(time(v.date)),esc(v.shopName),esc(v.number),esc(v.cashierName),fmt(v.total,v.currency),'<span class="status '+(v.status==='paid'?'good':'muted')+'">'+(v.status==='paid'?'Encaissée':'Annulée')+'</span>',actionBtn('Reçu','receipt','eye','secondary small','data-id="'+esc(v.id)+'"')]);
 return heading('Bonjour, Administrateur','Vue d’ensemble · '+esc(scope)+' · '+periodLabel,actionBtn('Actualiser','refresh','refresh-cw','secondary')+actionBtn('Nouvelle vente','go-pos','plus')+'<button class="btn secondary" data-action="dashboard-reports">Rapports détaillés</button>')+
 '<section class="panel report-filters"><div class="filters"><label>Boutique'+select('dashboard-shop',[['all','Toutes les boutiques'],...state.shops.map(sh=>[sh.id,sh.name+(sh.active?'':' (archivée)')])],dashboardShop)+'</label><label>Période'+select('dashboard-period',[['all','Toutes les dates'],['today','Aujourd’hui'],['week','7 derniers jours'],['month','Ce mois-ci']],dashboardPeriod)+'</label><button class="btn secondary" data-action="navigate" data-page="requests">Demandes'+(pendingRequests().length?' ('+pendingRequests().length+')':'')+'</button></div></section>'+
 '<div class="metrics">'+metric('Chiffre d’affaires FC',fmt(totals(valid,'CDF'),'CDF'),'Ventes encaissées','banknote','purple')+metric('Chiffre d’affaires USD',fmt(totals(valid,'USD'),'USD'),'Ventes encaissées','circle-dollar-sign','mint')+metric('Transactions',String(valid.length),countItems(valid)+' articles vendus','receipt','blue')+metric('Ventes annulées',String(voided.length),'Exclues du chiffre d’affaires','receipt','orange')+'</div>'+
 '<div class="metrics three">'+metric('Dépenses approuvées FC',fmt(expenseTotal(expenses,'CDF'),'CDF'),'Validées, pas nécessairement payées','wallet','orange')+metric('Dépenses approuvées USD',fmt(expenseTotal(expenses,'USD'),'USD'),'Validées, pas nécessairement payées','wallet','orange')+metric('Alertes de stock',String(stockWarnings),'Stock faible ou épuisé · état actuel','triangle-alert','orange')+'</div>'+
 stockValueDashboard(shopList)+
 reportSection('Synthèse financière','Marge brute calculée uniquement avec les prix d’achat connus des ventes enregistrées.',['Devise','Chiffre d’affaires','Coût des articles vendu connu','Marge brute connue','Dépenses approuvées'],financeRows)+
 reportSection('Performances par boutique','Ventes et dépenses de la période sélectionnée.',['Boutique','Transactions','Articles vendus','Ventes FC','Ventes USD','Dépenses FC','Dépenses USD'],branchRows)+
 stockOverview(true)+
 '<section class="panel chart-panel recent"><div class="panel-head"><div><h2>Évolution des ventes</h2><p>'+esc(scope)+' · 7 derniers jours (indépendant du filtre de période)</p></div>'+select('chart-currency',[['CDF','FC'],['USD','USD']],chartCurrency)+'</div><div class="chart-total">'+fmt(chartDays.reduce((a,d)=>a+d.v,0),chartCurrency)+'<small> Total sur 7 jours</small></div><div class="chart"><div class="grid-lines"><i></i><i></i><i></i><i></i></div>'+chartDays.map(d=>'<div class="bar-group"><span class="bar-value">'+(d.v?fmt(d.v,chartCurrency):'')+'</span><div class="bar-slot"><div class="bar" style="height:'+Math.max(2,d.v/max*100)+'%" title="'+esc(d.d+': '+fmt(d.v,chartCurrency))+'"></div></div><span>'+esc(d.label)+'</span></div>').join('')+'</div></section>'+
 reportSection('Dernières transactions','Ventes encaissées et annulées de la période sélectionnée.',['Date','Boutique','Référence','Caissier(ère)','Total','Statut','Reçu'],recentRows,'Aucune transaction sur cette période');
}
function posProducts(){const list=activeProducts().filter(p=>(!category||categoryKey(category)===categoryKey(p.category))&&[p.name,p.sku,p.category,p.brand,p.model].some(x=>String(x??"").toLowerCase().includes(query.toLowerCase())));const cats=['',...categoryNames()];return '<div class="tabs-scroll">'+cats.map(c=>'<button class="chip '+(category===c?'selected':'')+'" data-action="category" data-category="'+esc(c)+'">'+esc(c||'Toutes')+'</button>').join('')+'</div><div class="product-list-label"><span>'+list.length+' article(s) disponible(s)</span></div>'+(list.length?'<div class="products-grid">'+list.map(p=>'<button class="product-card" data-action="cart-add" data-id="'+esc(p.id)+'" '+(!state.shopActive||(p.track&&p.stock===0)?'disabled':'')+'><div class="product-art '+(/divers/i.test(p.category)?'cyan':'')+'">'+icon(productIcon(p),37)+'<span class="product-stock '+(p.track&&p.stock<=p.alert?'warn':'')+'">'+(p.track?p.stock+' en stock':'Service')+'</span></div><div class="product-info"><small>'+esc([p.category,p.brand].filter(Boolean).join(' · '))+'</small><strong>'+esc(p.name)+'</strong><div><b>'+fmt(p.price,p.currency)+'</b><span class="add-circle">'+icon('plus',19)+'</span></div></div></button>').join('')+'</div>':empty('package',activeProducts().length?'Aucun article trouvé':'Votre catalogue est vide',activeProducts().length?'Essayez une autre recherche.':'Ajoutez vos accessoires et articles divers pour effectuer une vente.',!activeProducts().length&&admin()?actionBtn('Ajouter mon premier article','product-new','plus','primary'):''));}
function pos(){const who=[['admin','Administrateur'],...state.cashiers.filter(c=>c.active).map(c=>[c.id,c.name])];return heading('Point de vente','Sélectionnez les articles et enregistrez un encaissement.',admin()?actionBtn('Nouvel article','product-new','plus','secondary'):'')+'<div class="pos-layout"><section class="catalog panel"><div class="panel-head"><div><h2>Catalogue</h2><p>Accessoires et articles divers</p><small id="pos-sync-status">'+esc(posSyncLabel)+'</small></div><span class="small-count">'+activeProducts().length+'</span></div><div class="catalog-body">'+searchBox('product-search',query,'Rechercher un article, une marque…')+'<div id="pos-products">'+posProducts()+'</div></div></section><section class="cart panel"><div class="panel-head cart-header"><div class="cart-title">'+icon('shopping-cart',23)+'<div><h2>Panier</h2><p id="cart-count">0 article</p></div></div><button class="text-btn subtle" data-action="cart-clear">Vider</button></div><div class="cart-body"><label class="field-label">Caissier(ère)</label>'+(owner()?select('cashier-select',who,cashier):'<div class="readonly-field">'+esc(accountName())+'</div>')+'<div id="cart-items"></div><div id="cart-summary"></div></div></section></div>';}
function currentCart(){return Object.entries(cart).map(([id,quantity])=>({p:state.products.find(p=>p.id===id&&p.active),quantity})).filter(x=>x.p);}
function updateCart(){if(page!=='pos'||!$('#cart-items'))return;const items=currentCart();const total=items.reduce((n,i)=>n+i.p.price*i.quantity,0),cur=items[0]?.p.currency||'CDF';$('#cart-count').textContent=items.reduce((n,i)=>n+i.quantity,0)+' article(s)';const quick=$('.mobile-cart-shortcut');if(quick){quick.hidden=!items.length;$('#mobile-cart-label').textContent='Panier · '+items.reduce((n,i)=>n+i.quantity,0);$('#mobile-cart-total').textContent=fmt(total,cur);}$('#cart-items').innerHTML=items.length?'<div class="cart-lines">'+items.map(({p,quantity})=>'<div class="cart-line"><div class="product-mini">'+icon(productIcon(p),22)+'</div><div class="cart-line-info"><strong>'+esc(p.name)+'</strong><small>'+fmt(p.price,cur)+' / unité</small><div class="qty"><button data-action="cart-minus" data-id="'+esc(p.id)+'" aria-label="Diminuer">'+icon('minus',15)+'</button><span>'+quantity+'</span><button data-action="cart-add" data-id="'+esc(p.id)+'" aria-label="Augmenter">'+icon('plus',15)+'</button></div></div><div class="line-price"><strong>'+fmt(p.price*quantity,cur)+'</strong><button class="icon-btn" data-action="cart-remove" data-id="'+esc(p.id)+'" aria-label="Retirer">'+icon('x',16)+'</button></div></div>').join('')+'</div>':empty('shopping-basket','Panier vide','Ajoutez un article depuis le catalogue.');const paymentIcons={'Espèces':'banknote','Mobile Money':'smartphone','Carte / Banque':'credit-card'};$('#cart-summary').innerHTML='<div class="cart-totals"><div><span>Sous-total</span><b>'+fmt(total,cur)+'</b></div><div class="grand-total"><span>Total à payer</span><strong>'+fmt(total,cur)+'</strong></div></div><label class="field-label">Mode de paiement</label><div class="payment-options">'+Object.keys(paymentIcons).map(p=>'<button class="payment '+(payment===p?'selected':'')+'" data-action="payment" data-mode="'+p+'">'+icon(paymentIcons[p],20)+'<span>'+p+'</span></button>').join('')+'</div>'+(payment==='Espèces'?'<label class="field-label" for="received">Montant reçu ('+cur+')</label><input type="number" min="0" step="'+(cur==='USD'?'0.01':'1')+'" class="input" id="received" value="'+esc(received)+'" placeholder="'+(items.length?String(total/(cur==='USD'?100:1)):'0')+'"><div class="change-line"><span>Monnaie à rendre</span><strong id="change">'+fmt(Math.max(0,(received===''?total:Math.round(Number(received)*(cur==='USD'?100:1)))-total),cur)+'</strong></div>':'')+'<button class="btn primary checkout" data-action="checkout" '+(!items.length||!state.shopActive?'disabled':'')+'>'+icon('check',20)+' Encaisser '+fmt(total,cur)+'</button><small class="secure-note">'+icon('circle-check',15)+' Mise à jour automatique du stock</small>';}
function stockRows(){const list=state.products.filter(p=>(!stockCategory||categoryKey(stockCategory)===categoryKey(p.category))&&(stockFilter==='all'||(stockFilter==='low'&&p.active&&p.track&&p.stock<=p.alert)||(stockFilter==='active'&&p.active)||(stockFilter==='inactive'&&!p.active))&&[p.name,p.sku,p.category,p.brand,p.model].some(x=>String(x??"").toLowerCase().includes(stockQuery.toLowerCase())));return list.length?'<div class="table-wrap"><table><thead><tr><th>Article</th><th>Catégorie</th><th>Prix de vente</th><th>Prix d’achat</th><th>Stock</th><th>Statut</th><th>Actions</th></tr></thead><tbody>'+list.map(p=>'<tr><td><div class="table-product"><div class="product-mini">'+icon(productIcon(p),23)+'</div><div><strong>'+esc(p.name)+'</strong><small>'+esc([p.brand,p.sku].filter(Boolean).join(' · ')||'Sans référence')+'</small></div></div></td><td>'+esc(p.category)+'</td><td class="amount">'+fmt(p.price,p.currency)+'</td><td>'+(p.cost===null?'—':fmt(p.cost,p.currency))+'</td><td><span class="status '+(p.track&&p.stock<=p.alert?(p.stock===0?'bad':'warn'):'good')+'">'+(p.track?p.stock+' unité(s)':'Non suivi')+'</span></td><td><span class="status '+(p.active?'good':'muted')+'">'+(p.active?'Actif':'Archivé')+'</span></td><td><div class="table-actions"><button class="icon-btn" title="Modifier" data-action="product-edit" data-id="'+esc(p.id)+'" aria-label="Modifier">'+icon('pencil',18)+'</button>'+(state.shopActive?actionBtn('Modifier les prix','product-prices','tag','secondary small','data-id="'+esc(p.id)+'"'):'')+(p.active&&p.track&&p.stock>0&&state.shopActive?'<button class="icon-btn" title="Transférer '+esc(p.name)+'" aria-label="Transférer '+esc(p.name)+'" data-action="transfer-product" data-id="'+esc(p.id)+'">'+icon('package',18)+'</button>':'')+'<button class="icon-btn" title="'+(p.active?'Archiver':'Réactiver')+'" data-action="product-status" data-id="'+esc(p.id)+'" aria-label="'+(p.active?'Archiver':'Réactiver')+'">'+icon(p.active?'archive':'refresh-cw',18)+'</button></div></td></tr>').join('')+'</tbody></table></div>':empty('package',state.products.length?'Aucun résultat':'Aucun article enregistré',state.products.length?'Modifiez vos filtres.':'Créez un article pour gérer son prix et sa quantité en stock.',!state.products.length?actionBtn('Ajouter un article','product-new'):'');}
function stock(){return heading('Articles & stock','Gérez les accessoires, les articles divers et leur disponibilité.',actionBtn('Catégories','categories-manage','tag','secondary')+actionBtn('Modèles & références','navigate','tag','secondary','data-page="models"')+actionBtn('Achat de stock','purchase-new','shopping-basket','secondary')+actionBtn('Stock global','global-stock','store','secondary')+actionBtn('Répartir / transférer','transfer-new','package','secondary')+actionBtn('Ajouter un article','product-new'))+'<div class="metrics three">'+metric('Articles actifs',activeProducts().length,'Dans le catalogue','package','purple')+metric('Unités en stock',activeProducts().filter(p=>p.track).reduce((n,p)=>n+p.stock,0),'Quantité totale disponible','box','mint')+metric('Stock faible',low().length,'À réapprovisionner','triangle-alert','orange')+'</div><section class="panel"><div class="panel-head"><div><h2>Inventaire</h2><p>Liste de vos produits et services</p></div></div><div class="toolbar">'+searchBox('stock-search',stockQuery,'Rechercher par nom, marque ou référence…')+select('stock-filter',[['all','Tous les articles'],['active','Actifs'],['low','Stock faible'],['inactive','Archivés']],stockFilter)+select('stock-category',[['','Toutes les catégories'],...categoryNames().map(c=>[c,c])],stockCategory)+'</div><div id="stock-rows">'+stockRows()+'</div></section>';}

let modelQuery='',modelStatus='active';
const savedModels=()=>state.productModels||[];
const activeModels=()=>savedModels().filter(m=>m.active!==false);
function modelChoices(){
 const saved=activeModels().map(x=>({...x,source:'saved',key:'model:'+x.id}));
 const archivedRefs=new Set(savedModels().filter(x=>x.active===false).map(x=>categoryKey(x.sku)));
 const keys=new Set(saved.map(x=>JSON.stringify([categoryKey(x.sku),x.name,x.brand||'',x.model||x.name,x.category,x.currency,x.price,x.cost??null])));
 const existing=[];
 for(const p of (state.productRegister||[]).filter(x=>x.sku&&x.active&&x.shopActive&&!archivedRefs.has(categoryKey(x.sku)))){
  const m={...p,model:p.model||p.name,source:'existing',key:'article:'+p.id};
  const signature=JSON.stringify([categoryKey(m.sku),m.name,m.brand||'',m.model,m.category,m.currency,m.price,m.cost??null]);
  if(!keys.has(signature)){keys.add(signature);existing.push(m);}
 }
 return [...saved,...existing];
}
function filteredModels(){
 const q=modelQuery.trim().toLowerCase(),archived=savedModels().filter(x=>x.active===false).map(x=>({...x,source:'saved',key:'model:'+x.id}));
 const choices=modelStatus==='archived'?archived:modelStatus==='all'?[...modelChoices(),...archived]:modelChoices();
 return choices.filter(m=>[m.sku,m.name,m.model,m.brand,m.category].some(x=>String(x||'').toLowerCase().includes(q)));
}
function usedModelProduct(m){
 if(!m?.sku)return null;
 return (state.productRegister||[]).find(p=>p.shopId===state.shopId&&p.active&&p.shopActive&&p.sku&&categoryKey(p.sku)===categoryKey(m.sku));
}
function modelTable(){
 const rows=filteredModels().filter(m=>m.source==='saved'||!savedModels().some(x=>categoryKey(x.sku)===categoryKey(m.sku))).map(m=>{
  const used=usedModelProduct(m),key='data-id="'+esc(m.key)+'"',statusKey='data-id="'+esc(m.id)+'"',archived=m.source==='saved'&&m.active===false;
  const actions=archived?actionBtn('Réactiver','model-restore','refresh-cw','secondary small',statusKey):
   (m.source==='saved'?actionBtn('Modifier','model-edit','pencil','secondary small',key)+actionBtn('Annuler','model-archive','x','secondary small',statusKey):actionBtn('Enregistrer modèle','model-copy','plus','secondary small',key))+
   (used?actionBtn('Modifier le prix de vente','used-product-price','pencil','secondary small','data-id="'+esc(used.id)+'"'):actionBtn('Utiliser','model-use','plus','secondary small',key));
  return ['<strong>'+esc(m.sku)+'</strong>',esc(m.model||m.name),esc(m.name),esc(m.brand||'—'),esc(m.category),m.cost==null?'—':fmt(m.cost,m.currency),fmt(m.price,m.currency),archived?'<span class="status warn">Annulé</span>':m.source==='saved'?'<span class="status good">Enregistré</span>':esc('Article existant · '+m.shopName),'<div class="table-actions">'+actions+'</div>'];
 });
 return reportSection('Liste des modèles et références','Tarifs de référence pour les nouveaux articles.',['Référence','Modèle','Désignation','Marque','Catégorie','Prix d’achat','Prix de vente','Origine','Actions'],rows,'Aucun modèle ou référence correspondant')+usedProductPricesTable();
}
let usedProductShop='all';
function usedProductPricesTable(){
 const q=modelQuery.trim().toLowerCase();
 const products=(state.productRegister||[]).filter(p=>p.active&&p.shopActive&&(usedProductShop==='all'||p.shopId===usedProductShop)&&[p.sku,p.name,p.model,p.brand,p.category,p.shopName].some(x=>String(x||'').toLowerCase().includes(q)));
 const rows=products.map(p=>['<strong>'+esc(p.sku||'Sans référence')+'</strong>',esc(p.name)+'<small>'+esc([p.brand,p.model].filter(Boolean).join(' · '))+'</small>',esc(p.shopName),p.track?p.stock:'Non suivi','<strong>'+fmt(p.price,p.currency)+'</strong>',actionBtn('Modifier le prix de vente','used-product-price','pencil','secondary small','data-id="'+esc(p.id)+'"')]);
 return '<section class="panel report-filters"><div class="filters"><label>Boutique des produits utilisés'+select('used-product-shop',[['all','Toutes les boutiques'],...state.shops.filter(sh=>sh.active).map(sh=>[sh.id,sh.name])],usedProductShop)+'</label></div></section>'+
 reportSection('Produits déjà utilisés en boutique','Modifiez directement les tarifs réellement appliqués en caisse, même si le produit a déjà été vendu ou acheté.',['Référence','Article','Boutique','Stock','Prix de vente','Actions'],rows,'Aucun produit utilisé correspondant');
}
function usedProductPriceForm(p){
 if(!p||!p.active||!p.shopActive)return toast('Article ou boutique indisponible.',true);
 const usd=p.currency==='USD',factor=usd?100:1,step=usd?'0.01':'1';
 modal('Modifier le prix de vente',esc(p.name)+' · '+esc(p.shopName),
 '<form id="used-price-form" novalidate data-id="'+esc(p.id)+'" data-shop="'+esc(p.shopId)+'" data-currency="'+esc(p.currency)+'" data-price="'+p.price+'"><div class="modal-body form-grid">'+
 '<div class="info-box full"><div><strong>Prix de vente actuel : '+fmt(p.price,p.currency)+'</strong><p>Référence : '+esc(p.sku||'Sans référence')+' · Stock : '+(p.track?p.stock:'Non suivi')+'</p></div></div>'+
 '<label class="field full">Nouveau prix de vente ('+(usd?'USD':'FC')+')<input type="number" name="price" min="'+step+'" step="'+step+'" required value="'+p.price/factor+'"></label>'+
 '<label class="check-field field full"><input type="checkbox" name="applyNetwork"> Appliquer également aux articles de même référence ou liés par transfert dans les autres boutiques actives (même devise).</label>'+
 '<div class="info-box full"><div><strong>Application automatique en caisse</strong><p>Les quantités, les prix d’achat et les ventes déjà enregistrées ne changent pas.</p></div></div>'+
 '<p id="used-price-error" role="alert" class="full" style="color:#a83e4d;font-weight:600" hidden></p></div>'+
 '<div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">Enregistrer le prix de vente</button></div></form>');
}
function models(){
 return heading('Modèles & références','Référentiel des produits et tarifs de référence pour toutes les boutiques.',actionBtn('Nouveau modèle','model-new','plus')+actionBtn('Actualiser','refresh','refresh-cw','secondary'))+
 '<section class="panel report-filters"><div class="toolbar">'+searchBox('model-search',modelQuery,'Rechercher une référence, un modèle ou une marque…')+select('model-status-filter',[['active','Modèles actifs'],['archived','Modèles annulés'],['all','Tous les modèles']],modelStatus)+'</div></section>'+
 '<div id="model-table">'+modelTable()+'</div><div class="info-box"><div><strong>Les tarifs du référentiel servent de valeurs par défaut</strong><p>En choisissant un modèle lors de l’ajout d’un article, sa fiche est préremplie. Pour actualiser la désignation, la marque, le modèle, la catégorie et le prix de vente en caisse, modifiez le modèle en gardant la synchronisation cochée.</p><p>L’annulation retire le modèle des listes de sélection sans supprimer les articles existants, leurs stocks ni leurs ventes. Vous pouvez le réactiver depuis les modèles annulés.</p></div></div>';
}
function modelForm(m){
 const currency=m?.currency||'CDF',factor=currency==='USD'?100:1,v=n=>n==null?'':n/factor;
 modal(m?.source==='saved'?'Modifier le modèle':'Nouveau modèle','Enregistrez une référence réutilisable dans toutes les boutiques.',
 '<form id="model-form" data-id="'+esc(m?.source==='saved'?m.id:'')+'"><div class="modal-body form-grid">'+
 '<label class="field full">Référence / Code article<input name="sku" required maxlength="45" value="'+esc(m?.sku||'')+'" placeholder="Ex. CHG-25W"></label>'+
 '<label class="field full">Modèle<input name="model" required maxlength="100" value="'+esc(m?.model||'')+'" placeholder="Ex. EP-TA800"></label>'+
 '<label class="field full">Désignation du produit<input name="name" required maxlength="100" value="'+esc(m?.name||'')+'" placeholder="Ex. Chargeur USB-C 25 W"></label>'+
 '<label class="field full">Marque (facultatif)<input name="brand" maxlength="60" value="'+esc(m?.brand||'')+'"></label>'+
 '<label class="field full">Catégorie<select name="category" required>'+options([['','Sélectionner une catégorie'],...categoryNames().map(c=>[c,c])],m?.category||'')+'</select></label>'+
 '<label class="field full">Devise<select name="currency" id="model-currency">'+options([['CDF','FC'],['USD','USD']],currency)+'</select></label>'+
 '<label class="field">Prix d’achat (facultatif)<input type="number" name="cost" min="0" step="'+(currency==='USD'?'0.01':'1')+'" value="'+v(m?.cost)+'"></label>'+
 '<label class="field">Prix de vente<input type="number" name="price" min="'+(currency==='USD'?'0.01':'1')+'" step="'+(currency==='USD'?'0.01':'1')+'" required value="'+v(m?.price)+'"></label>'+
 (m?.source==='saved'?'<label class="check-field field full"><input type="checkbox" name="applyCatalog" checked> Synchroniser les articles de même référence dans toutes les boutiques actives : désignation, modèle, marque, catégorie et prix de vente (même devise). Les stocks, coûts d’achat locaux et ventes passées restent inchangés.</label>':'')+'</div>'+
 '<div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">Enregistrer le modèle</button></div></form>');
}
let purchaseShop='all',purchaseStatus='all';
function purchases(){
 const all=(state.purchases||[]).filter(p=>purchaseShop==='all'||p.shopId===purchaseShop);
 const active=all.filter(p=>p.status!=='cancelled'),rows=all.filter(p=>purchaseStatus==='all'||(purchaseStatus==='cancelled'?p.status==='cancelled':p.status!=='cancelled'));
 const sum=c=>active.filter(p=>p.currency===c).reduce((n,p)=>n+p.total,0);
 return heading('Achats de stock','Réceptions de marchandises et historique des approvisionnements.',actionBtn('Nouvel achat','purchase-new','plus')+actionBtn('Actualiser','refresh','refresh-cw','secondary'))+
 '<section class="panel report-filters"><div class="filters"><label>Boutique'+select('purchase-shop-filter',[['all','Toutes les boutiques'],...state.shops.map(sh=>[sh.id,sh.name])],purchaseShop)+'</label><label>Statut'+select('purchase-status-filter',[['all','Tous les achats'],['active','Valides'],['cancelled','Annulés']],purchaseStatus)+'</label></div></section>'+
 '<div class="metrics three">'+metric('Achats en FC',fmt(sum('CDF'),'CDF'),'Achats valides','banknote','blue')+metric('Achats en USD',fmt(sum('USD'),'USD'),'Achats valides','banknote','mint')+metric('Unités achetées',active.reduce((n,p)=>n+p.quantity,0),active.length+' réception(s) valide(s)','package','purple')+'</div>'+
 reportSection('Historique des achats','Les achats annulés restent dans l’historique, mais sont exclus des totaux.',['Date','Boutique','Article / Référence','Fournisseur / Facture','Quantité','Prix d’achat unitaire','Total','Statut','Actions'],rows.map(p=>{
 const cancelled=p.status==='cancelled',key='data-id="'+esc(p.id)+'"';
 return [esc(dateShort(p.date))+' '+esc(time(p.date)),esc(p.shopName),'<strong>'+esc(p.productName)+'</strong><small>'+esc(p.sku||'—')+'</small>',esc(p.supplier||'—')+'<small>'+esc(p.invoice||'')+'</small>',p.quantity,fmt(p.unitCost,p.currency),'<strong>'+fmt(p.total,p.currency)+'</strong>','<span class="status '+(cancelled?'warn':'good')+'">'+(cancelled?'Annulé':p.revision?'Modifié':'Enregistré')+'</span>'+(cancelled?'<small>'+esc(p.cancelReason||'')+'</small>':''),'<div class="row-actions">'+(!cancelled?actionBtn('Modifier','purchase-edit','pencil','secondary small',key)+actionBtn('Annuler','purchase-cancel','x','secondary small',key):'')+((p.history||[]).length?actionBtn('Historique','purchase-history','clock','secondary small',key):'')+'</div>'];
 }),'Aucun achat de stock correspondant');
}
function purchaseCorrectionForm(p,cancel){
 if(!p||p.status==='cancelled')return toast('Cet achat est déjà annulé ou introuvable.',true);
 const article=(state.productRegister||[]).find(x=>x.id===p.productId&&x.shopId===p.shopId),stock=article?.stock,usd=p.currency==='USD',factor=usd?100:1;
 const unitLabel=usd?'USD':'FC',step=usd?'0.01':'1';
 modal(cancel?'Annuler l’achat de stock':'Modifier l’achat de stock',esc(p.shopName)+' · '+esc(p.productName),
 '<form id="purchase-correction-form" novalidate data-id="'+esc(p.id)+'" data-revision="'+(p.revision||0)+'" data-cancel="'+(cancel?'yes':'no')+'"><div class="modal-body form-grid">'+
 '<div class="info-box full"><div><strong>Quantité achetée : '+p.quantity+' · Total : '+fmt(p.total,p.currency)+'</strong><p>Stock actuel : '+(stock??'—')+' unité(s)</p></div></div>'+
 (cancel?'<div class="info-box full"><div><strong>'+p.quantity+' unité(s) seront retirées du stock.</strong><p>L’achat restera dans l’historique et sera exclu des totaux. Les prix de la fiche article restent inchangés.</p></div></div>':
 '<label class="field">Quantité reçue<input name="quantity" type="number" min="1" max="1000000" step="1" required value="'+p.quantity+'"></label>'+
 '<label class="field">Prix d’achat unitaire ('+unitLabel+')<input name="unitCost" type="number" min="'+step+'" step="'+step+'" required value="'+p.unitCost/factor+'"></label>'+
 '<label class="field full">Fournisseur (facultatif)<input name="supplier" maxlength="120" value="'+esc(p.supplier||'')+'"></label>'+
 '<label class="field full">N° facture (facultatif)<input name="invoice" maxlength="100" value="'+esc(p.invoice||'')+'"></label>'+
 '<label class="field full">Note (facultatif)<input name="note" maxlength="300" value="'+esc(p.note||'')+'"></label>'+
 '<label class="field full"><span><input type="checkbox" name="updateCost" '+(article?.currency!==p.currency?'disabled':'')+'> Mettre à jour aussi le prix d’achat de la fiche article</span></label>'+
 '<div class="info-box full"><div><strong id="purchase-correction-total"></strong><p id="purchase-correction-stock"></p></div></div>')+
 '<label class="field full">Motif '+(cancel?'de l’annulation':'de la modification')+' (obligatoire)<textarea name="reason" maxlength="300" required></textarea></label>'+
 '<p class="full" id="purchase-error" role="alert" hidden style="color:#a83e4d;font-weight:600"></p></div>'+
 '<div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Retour</button><button type="submit" class="btn primary">'+(cancel?'Confirmer l’annulation':'Enregistrer les modifications')+'</button></div></form>');
 if(!cancel)purchaseCorrectionPreview();
}
function purchaseCorrectionPreview(){
 const f=$('#purchase-correction-form');if(!f||f.dataset.cancel==='yes')return;
 const p=(state.purchases||[]).find(x=>x.id===f.dataset.id);if(!p)return;
 const q=Number(f.elements.quantity.value),cost=Number(f.elements.unitCost.value)*(p.currency==='USD'?100:1);
 const product=(state.productRegister||[]).find(x=>x.id===p.productId&&x.shopId===p.shopId);
 $('#purchase-correction-total').textContent='Nouveau total : '+(q>0&&cost>0?fmt(q*Math.round(cost),p.currency):'—');
 const next=product&&Number.isInteger(q)&&q>0?product.stock+q-p.quantity:null;
 $('#purchase-correction-stock').textContent='Stock après correction : '+(next===null?'—':next+' unité(s)')+(next!==null&&next<0?' · Stock insuffisant.':'');
}
function purchaseHistory(p){
 if(!p)return;
 modal('Historique des corrections',esc(p.productName)+' · '+esc(p.shopName),
 '<div class="modal-body">'+(p.history||[]).map(h=>'<div class="info-box"><div><strong>'+esc(h.action==='cancel'?'Annulation':'Modification')+' · '+esc(dateShort(h.date))+' '+esc(time(h.date))+'</strong><p>'+esc(h.reason)+'</p><p>Avant : '+h.previous.quantity+' unité(s) · '+fmt(h.previous.total,p.currency)+' · Stock : '+h.stockBefore+' → '+h.stockAfter+'</p></div></div>').join('')+'</div><div class="modal-footer"><button class="btn secondary" data-action="modal-close">Fermer</button></div>');
}
function purchaseChoices(shopId){
 const articles=(state.productRegister||[]).filter(p=>p.shopId===shopId);
 const existing=articles.filter(p=>p.active&&p.track).map(p=>({...p,key:'article:'+p.id,kind:'article'}));
 const models=activeModels().filter(m=>!articles.some(p=>p.sku&&categoryKey(p.sku)===categoryKey(m.sku))).map(m=>({...m,key:'model:'+m.id,kind:'model'}));
 return [...existing,...models];
}
function purchaseOptions(shopId){
 return options([['','Sélectionner un article ou modèle'],...purchaseChoices(shopId).map(p=>[p.key,(p.sku?p.sku+' · ':'')+p.name+(p.kind==='model'?' · Nouveau stock (modèle)':' · Stock : '+p.stock)])],'');
}
// Check the server session before showing or submitting an administrative purchase.
async function verifyPurchaseSession(){
 if(busy){toast('Une opération est déjà en cours. Patientez.');return false;}
 busy=true;
 try{
  const res=await freshStore(),data=await res.json();
  if(res.status===401){state=null;cart={};page='dashboard';showLogin('Votre session a expiré. Reconnectez-vous comme administrateur.');return false;}
  if(!res.ok)throw Error(data.error||'Vérification de la session impossible.');
  if(data.role!=='admin'){
   state=data;cart={};received='';note='';cashier=data.currentAccount?.id||data.currentCashier?.id||'admin';category='';query='';page='dashboard';closeModal();render();
   toast('Le compte actif est un compte de caisse. Reconnectez-vous comme administrateur pour enregistrer un achat.',true);return false;
  }
  return true;
 }catch(e){const message=refreshError(e);toast(message,true);purchaseError(message);return false;}
 finally{busy=false;}
}
function purchaseError(message=''){
 const el=$('#purchase-error');if(el){el.textContent=message;el.hidden=!message;}
}
function purchaseForm(){
 const shops=state.shops.filter(s=>s.active),destination=shops.find(s=>s.id===state.shopId)?.id||shops[0]?.id;
 if(!destination)return toast('Aucune boutique active.',true);
 modal('Nouvel achat de stock','Enregistrez une réception réelle de marchandise.',
 '<form id="purchase-form" novalidate data-operation="'+esc(crypto.randomUUID())+'"><div class="modal-body form-grid">'+
 '<label class="field full">Boutique de réception<select id="purchase-destination" name="targetShopId" required>'+options(shops.map(s=>[s.id,s.name]),destination)+'</select></label>'+
 '<label class="field full">Article ou modèle<select id="purchase-article" name="article" required>'+purchaseOptions(destination)+'</select></label>'+
 '<label class="field">Quantité reçue<input name="quantity" type="number" min="1" max="1000000" step="1" required value="1"></label>'+
 '<label class="field">Prix d’achat unitaire <span id="purchase-currency"></span><input name="unitCost" type="number" min="1" step="1" required></label>'+
 '<label class="field full">Fournisseur (facultatif)<input name="supplier" maxlength="120"></label>'+
 '<label class="field full">N° facture (facultatif)<input name="invoice" maxlength="100"></label>'+
 '<label class="field full">Note (facultatif)<input name="note" maxlength="300"></label>'+
 '<label class="field full" id="purchase-cost-choice"><span><input type="checkbox" name="updateCost"> Mettre à jour le prix d’achat de la fiche article</span></label>'+
 '<div class="info-box full"><div><strong>Total de l’achat : <span id="purchase-total">—</span></strong><p id="purchase-stock-info">Sélectionnez un article. Le prix de vente reste inchangé.</p></div></div></div>'+
 '<div id="purchase-error" role="alert" hidden style="color:#a83e4d;padding:0 20px 12px;font-weight:600"></div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">Enregistrer l’achat</button></div></form>');
 syncPurchaseArticle();
}
function syncPurchaseArticle(){
 const f=$('#purchase-form');if(!f)return;
 const p=purchaseChoices(f.elements.targetShopId.value).find(x=>x.key===f.elements.article.value);
 const cost=f.elements.unitCost,usd=p?.currency==='USD';cost.step=usd?'0.01':'1';cost.min=cost.step;cost.value=p?.cost==null?'':p.cost/(usd?100:1);
 $('#purchase-currency').textContent=p?'('+ (usd?'USD':'FC') +')':'';
 const choice=f.elements.updateCost;choice.checked=false;choice.disabled=!p||p.kind==='model';$('#purchase-cost-choice').hidden=!p||p.kind==='model';
 purchasePreview();
}
function purchasePreview(){
 purchaseError();
 const f=$('#purchase-form');if(!f)return;
 const p=purchaseChoices(f.elements.targetShopId.value).find(x=>x.key===f.elements.article.value),q=Number(f.elements.quantity.value),n=Number(f.elements.unitCost.value)*(p?.currency==='USD'?100:1);
 $('#purchase-total').textContent=p&&f.elements.unitCost.value&&q>0&&n>0?fmt(Math.round(n)*q,p.currency):'—';
 $('#purchase-stock-info').textContent=p?(p.kind==='model'?'Un article sera créé à partir du modèle. Prix de vente : '+fmt(p.price,p.currency):'Stock actuel : '+p.stock+' · Après réception : '+(p.stock+(Number.isInteger(q)&&q>0?q:0))+' · Prix de vente inchangé.'):'Sélectionnez un article. Le prix de vente reste inchangé.';
}
function modelSelector(selected=''){
 const choices=modelChoices();
 return '<label class="field full">Modèle déjà enregistré (facultatif)<select id="product-model-select" name="modelChoice">'+options([['','Saisie manuelle'],...choices.map(m=>[m.key,m.sku+' · '+m.model+' · '+fmt(m.price,m.currency)+(m.source==='existing'?' · '+m.shopName:'')])],selected)+'</select></label>';
}
function fillProductModel(key){
 const m=modelChoices().find(x=>x.key===key),f=$('#product-form');if(!m||!f)return;
 f.elements.name.value=m.name;f.elements.model.value=m.model||m.name;f.elements.brand.value=m.brand||'';f.elements.sku.value=m.sku;f.elements.currency.value=m.currency;
 const factor=m.currency==='USD'?100:1;f.elements.price.value=m.price/factor;f.elements.cost.value=m.cost==null?'':m.cost/factor;
 const select=f.elements.categoryChoice,choice='cat:'+m.category;
 if([...select.options].some(o=>o.value===choice)){select.value=choice;$('#product-new-category').hidden=true;$('#product-new-category input').disabled=true;}
}
let registerQuery='',registerShop='all',registerCategory='',registerReference='all',registerProduct='',journalKind='all',journalFrom='',journalTo='';
const registerData=()=>state.productRegister||state.products.map(p=>({...p,shopId:state.shopId,shopName:state.shopName,shopActive:state.shopActive}));
const journalData=()=>state.stockJournal||[];
const journalLabels={purchase:'Achat de stock',purchaseEdit:'Correction achat',purchaseCancel:'Annulation achat',initial:'Stock initial',adjustment:'Modification du stock',manualIn:'Entrée manuelle',manualOut:'Sortie manuelle',sale:'Vente',return:'Retour après annulation',legacyReturn:'Annulation ancienne',transferIn:'Transfert entrant',transferOut:'Transfert sortant'};
function filteredRegister(){
 const q=registerQuery.trim().toLowerCase();
 return registerData().filter(p=>(registerShop==='all'||p.shopId===registerShop)&&(!registerCategory||categoryKey(p.category)===categoryKey(registerCategory))&&(registerReference==='all'||(registerReference==='with'?!!p.sku:!p.sku))&&[p.name,p.sku,p.brand,p.category,p.model].some(x=>String(x||'').toLowerCase().includes(q))).sort((a,b)=>String(a.sku||a.name).localeCompare(String(b.sku||b.name),'fr'));
}
function filteredJournal(){
 const q=registerQuery.trim().toLowerCase(),all=registerData(),products=new Map(all.map(p=>[p.id,p]));
 return journalData().filter(m=>{
  const p=products.get(m.productId),d=m.date?localDate(m.date):'';
  return (registerShop==='all'||registerShop===m.shopId)&&(!registerProduct||m.productId===registerProduct)&&(!registerCategory||p&&categoryKey(p.category)===categoryKey(registerCategory))&&(registerReference==='all'||(registerReference==='with'?!!(p?.sku||m.sku):!(p?.sku||m.sku)))&&(journalKind==='all'||m.kind===journalKind)&&(!journalFrom||d>=journalFrom)&&(!journalTo||d<=journalTo)&&[m.productName,m.sku,m.reference,p?.sku,p?.brand,p?.name].some(x=>String(x||'').toLowerCase().includes(q));
 });
}
function registerTable(){
 const rows=filteredRegister().map(p=>[
  '<strong>'+esc(p.sku||'Sans référence')+'</strong>',
  '<strong>'+esc(p.name)+'</strong><br><small>'+esc([p.brand,p.model].filter(Boolean).join(' · '))+'</small>',esc(p.category),esc(p.shopName),
  fmt(p.price,p.currency),p.cost==null?'—':fmt(p.cost,p.currency),p.track?String(p.stock):'Non suivi',
  '<span class="status '+(p.shopActive&&p.active?'good':'muted')+'">'+(p.shopActive&&p.active?'Actif':'Archivé')+'</span>',
  '<div class="table-actions">'+actionBtn('Historique','register-history','eye','secondary small','data-id="'+esc(p.id)+'"')+(p.shopActive?actionBtn('Référence','register-reference','tag','secondary small','data-id="'+esc(p.id)+'"'):'')+(p.shopActive&&p.active&&p.track?actionBtn('Entrée / sortie','register-adjust','package','secondary small','data-id="'+esc(p.id)+'"'):'')+'</div>']);
 return reportSection('Registre des articles','Références et stocks actuels par boutique.',['Référence / Code article','Article / Marque / Modèle','Catégorie','Boutique','Prix de vente','Prix d’achat','Stock','Statut','Actions'],rows,'Aucun article correspondant');
}
function journalTable(){
 const rows=filteredJournal().map(m=>[m.date?esc(dateShort(m.date))+' '+esc(time(m.date)):'—',esc(m.shopName),'<strong>'+esc(m.productName)+'</strong>',esc(m.sku||registerData().find(p=>p.id===m.productId)?.sku||'—'),esc(journalLabels[m.kind]||m.kind),m.quantity===null||m.quantity===undefined?'Non documenté':'<span class="status '+(m.quantity>0?'good':'warn')+'">'+(m.quantity>0?'+':'')+m.quantity+'</span>',esc(m.reason||'—'),esc(m.reference||'—')]);
 return reportSection('Journal des mouvements',registerProduct?'Historique de l’article sélectionné.':'Entrées, sorties, ventes, annulations et transferts enregistrés.',['Date','Boutique','Article','Référence produit','Mouvement','Quantité','Motif','Référence opération'],rows,'Aucun mouvement correspondant');
}
function renderRegisterTables(){if($('#register-content'))$('#register-content').innerHTML=registerTable();if($('#journal-content'))$('#journal-content').innerHTML=journalTable();const items=filteredRegister(),ref=items.filter(p=>p.sku).length;const vals=$('#register-metrics')?.querySelectorAll('.metric-value'),notes=$('#register-metrics')?.querySelectorAll('.metric-note');if(vals?.length===3){vals[0].textContent=items.length;vals[1].textContent=ref;vals[2].textContent=items.filter(p=>p.track&&p.active&&p.shopActive).reduce((n,p)=>n+p.stock,0);notes[1].textContent=(items.length-ref)+' sans référence';}}
function register(){
 const items=filteredRegister(),tracked=items.filter(p=>p.track&&p.active&&p.shopActive),withRef=items.filter(p=>p.sku).length;
 const selected=registerProduct?registerData().find(p=>p.id===registerProduct):null;
 return heading('Registre des produits','Recherchez une référence, consultez les articles et suivez les mouvements de stock.',actionBtn('Actualiser','refresh','refresh-cw','secondary')+actionBtn('Modèles & références','navigate','tag','secondary','data-page="models"')+actionBtn('Exporter les références','register-export','download','secondary'))+
 '<div class="metrics three" id="register-metrics">'+metric('Fiches produits',items.length,'Selon les filtres','package','blue')+metric('Avec référence',withRef,(items.length-withRef)+' sans référence','tag','mint')+metric('Unités disponibles',tracked.reduce((n,p)=>n+p.stock,0),'Articles actifs suivis','box','purple')+'</div>'+
 '<section class="panel report-filters"><div class="filters"><label>Boutique'+select('register-shop',[['all','Toutes les boutiques'],...state.shops.map(sh=>[sh.id,sh.name])],registerShop)+'</label><label>Catégorie'+select('register-category',[['','Toutes les catégories'],...categoryNames().map(c=>[c,c])],registerCategory)+'</label><label>Référence'+select('register-reference-filter',[['all','Toutes'],['with','Avec référence'],['without','Sans référence']],registerReference)+'</label>'+searchBox('register-search',registerQuery,'Rechercher par référence, nom ou marque…')+'</div></section>'+
 '<div id="register-content">'+registerTable()+'</div>'+
 '<section class="panel report-filters"><div class="filters"><label>Mouvement'+select('journal-kind',[['all','Tous les mouvements'],...Object.entries(journalLabels)],journalKind)+'</label><label>Du<input id="journal-from" type="date" value="'+esc(journalFrom)+'"></label><label>Au<input id="journal-to" type="date" value="'+esc(journalTo)+'"></label>'+(selected?'<div><strong>'+esc(selected.name)+'</strong><button class="btn secondary small" data-action="register-clear-history">Tous les articles</button></div>':'')+'</div></section>'+
 '<div id="journal-content">'+journalTable()+'</div><div class="info-box"><div><strong>Historique des stocks</strong><p>Les mouvements manuels sont enregistrés à partir de cette mise à jour. Les ventes et transferts antérieurs sont affichés lorsqu’ils sont documentés. Le stock actuel provient de la fiche article.</p></div></div>';
}
function referenceForm(p){
 if(!p||!p.shopActive)return;
 modal('Modifier la référence',esc(p.name)+' · '+esc(p.shopName),
 '<form id="reference-form" data-id="'+esc(p.id)+'" data-shop="'+esc(p.shopId)+'" data-sku="'+esc(p.sku||'')+'"><div class="modal-body"><label class="field">Référence / Code article<input name="sku" maxlength="45" value="'+esc(p.sku||'')+'" placeholder="Ex. CHG-25W-001"></label><small>La référence doit être unique dans cette boutique. Elle reste facultative.</small><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">Enregistrer la référence</button></div></div></form>');
}
function stockAdjustmentForm(p){
 if(!p||!p.shopActive||!p.active||!p.track)return toast('Article non disponible pour un mouvement.',true);
 modal('Entrée / sortie de stock',esc(p.name)+' · '+esc(p.shopName)+' · '+p.stock+' unité(s) en stock',
 '<form id="stock-adjustment-form" data-id="'+esc(p.id)+'" data-shop="'+esc(p.shopId)+'" data-stock="'+p.stock+'"><div class="modal-body form-grid"><label class="field full">Type de mouvement<select name="direction">'+options([['in','Entrée / réapprovisionnement'],['out','Sortie / correction']], 'in')+'</select></label><label class="field full">Quantité<input name="quantity" type="number" required min="1" max="1000000" step="1"></label><label class="field full">Motif<input name="reason" maxlength="300" required placeholder="Ex. Achat, inventaire, article endommagé"></label><label class="field full">Référence opération (facultatif)<input name="reference" maxlength="100" placeholder="Ex. N° facture fournisseur"></label></div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">Enregistrer le mouvement</button></div></form>');
}
function exportRegister(){
 const cell=x=>'"'+String(x??'').replace(/^[=+\-@]/,"'$&").replaceAll('"','""')+'"';
 const rows=[['Référence','Article','Marque','Catégorie','Boutique','Devise','Prix vente','Prix achat','Stock','Statut'],...filteredRegister().map(p=>[p.sku||'',p.name,p.brand||'',p.category,p.shopName,p.currency,p.price/(p.currency==='USD'?100:1),p.cost==null?'':p.cost/(p.currency==='USD'?100:1),p.track?p.stock:'Non suivi',p.active&&p.shopActive?'Actif':'Archivé'])];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Registre_produits_'+localDate()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Registre exporté.');
}
let networkQuery='',networkShop='',networkLevel='all';
const network=()=>state.stockNetwork||[];
function inventoryLevel(sh){
 const products=(sh?.products||[]).filter(p=>p.active),units=products.reduce((n,p)=>n+p.stock,0);
 return {refs:products.length,units,low:products.filter(p=>p.stock>0&&p.stock<=(p.alert??0)).length,out:products.filter(p=>p.stock===0).length};
}
function levelStatus(sh,p){
 if(!sh.active||!p.active)return ['muted','Archivé'];
 if(p.stock===0)return ['bad','Rupture'];
 if(p.stock<=(p.alert??0))return ['warn','Stock faible'];
 return ['good','En stock'];
}
function shopLevel(sh,level){
 if(!sh.active)return ['muted','Archivée'];
 if(!level.refs)return ['muted','Aucun article'];
 if(!level.units)return ['bad','Stock épuisé'];
 if(level.out||level.low)return ['warn','À réapprovisionner'];
 return ['good','Stock disponible'];
}
function stockOverview(compact=false){
 const all=network(),levels=all.map(sh=>({sh,level:inventoryLevel(sh)}));
 return '<section class="panel recent"><div class="panel-head"><div><h2>Niveau de stock par boutique</h2><p>Quantités des articles actifs avec suivi de stock</p></div>'+(compact?actionBtn('Voir le stock global','global-stock','store','secondary small'):'')+'</div><div class="table-wrap"><table><thead><tr><th>Boutique</th><th>Unités en stock</th><th>Références suivies</th><th>Stock faible</th><th>Ruptures</th><th>État du stock</th><th></th></tr></thead><tbody>'+levels.map(({sh,level})=>{const [tone,label]=shopLevel(sh,level);return '<tr><td><strong>'+esc(sh.name)+'</strong><br><small>'+esc(sh.code)+'</small></td><td class="amount"><strong>'+level.units+'</strong></td><td>'+level.refs+'</td><td><span class="status '+(level.low?'warn':'good')+'">'+level.low+'</span></td><td><span class="status '+(level.out?'bad':'good')+'">'+level.out+'</span></td><td><span class="status '+tone+'">'+label+'</span></td><td>'+actionBtn('Détails','global-stock-shop','eye','secondary small','data-id="'+esc(sh.id)+'"')+'</td></tr>';}).join('')+'</tbody></table></div></section>';
}
function globalStock(){
 const active=network().filter(sh=>sh.active).map(inventoryLevel),sum=key=>active.reduce((n,x)=>n+x[key],0);
 return heading('Stock global','Consultez la disponibilité des articles dans toutes les boutiques.',actionBtn('Actualiser','refresh','refresh-cw','secondary')+actionBtn('Répartir / transférer','transfer-new','package'))+
 '<div class="metrics three">'+metric('Unités disponibles',sum('units'),'Boutiques actives','package','blue')+metric('Stocks faibles',sum('low'),'Références à réapprovisionner','triangle-alert','orange')+metric('Ruptures',sum('out'),'Références à stock nul','box','orange')+'</div>'+
 stockOverview()+
 '<section class="panel recent"><div class="panel-head"><div><h2>Stock détaillé par article</h2><p>Recherchez par article ou sélectionnez une boutique.</p></div></div><div class="toolbar">'+searchBox('network-search',networkQuery,'Rechercher par article, marque ou référence…')+select('network-shop',[['','Toutes les boutiques'],...network().map(sh=>[sh.id,sh.name+(sh.active?'':' (archivée)')])],networkShop)+select('network-level',[['all','Tous les niveaux'],['good','En stock'],['warn','Stock faible'],['bad','Rupture'],['muted','Archivés']],networkLevel)+'</div><div id="network-rows">'+networkRows()+'</div></section>';
}
function networkRows(){
 const q=networkQuery.trim().toLowerCase();
 const rows=network().filter(sh=>!networkShop||networkShop===sh.id).flatMap(sh=>sh.products.filter(p=>(page!=='globalStock'||networkLevel==='all'||levelStatus(sh,p)[0]===networkLevel)&&[p.name,p.brand,p.category,p.sku,p.model].some(v=>String(v||'').toLowerCase().includes(q))).map(p=>({sh,p})));
 return rows.length?'<div class="table-wrap"><table><thead><tr><th>Boutique</th><th>Article</th><th>Catégorie</th><th>Quantité</th><th>Seuil d’alerte</th><th>Statut</th><th>Action</th></tr></thead><tbody>'+rows.map(({sh,p})=>'<tr><td>'+esc(sh.name)+'</td><td><strong>'+esc(p.name)+'</strong><br><small>'+esc([p.brand,p.sku].filter(Boolean).join(' · '))+'</small></td><td>'+esc(p.category)+'</td><td>'+p.stock+'</td><td>'+(p.alert??0)+'</td><td><span class="status '+levelStatus(sh,p)[0]+'">'+levelStatus(sh,p)[1]+'</span></td><td>'+(sh.active&&p.active&&p.stock>0?actionBtn('Transférer','transfer-network','package','secondary small','data-id="'+esc(p.id)+'" data-source="'+esc(sh.id)+'"'):'—')+'</td></tr>').join('')+'</tbody></table></div>':empty('package','Aucun article trouvé','Les stocks suivis de vos boutiques apparaissent ici.');
}
function transfers(){
 const all=network(),history=state.transfers||[];
 const total=all.reduce((n,sh)=>n+sh.products.reduce((m,p)=>m+p.stock,0),0);
 return heading('Transferts de stock','Répartissez les articles entre vos boutiques et suivez les mouvements.',actionBtn('Nouveau transfert / répartition','transfer-new','package'))+
 '<div class="metrics three">'+metric('Boutiques actives',all.filter(sh=>sh.active).length,'Réseau de distribution','store','blue')+metric('Unités en stock',total,'Toutes boutiques, y compris archivées','package','mint')+metric('Unités transférées',history.reduce((n,r)=>n+r.quantity,0),'Historique complet','box','purple')+'</div>'+
 '<section class="panel"><div class="panel-head"><div><h2>Stock par boutique</h2><p>Disponibilité actuelle dans le réseau</p></div></div><div class="toolbar">'+searchBox('network-search',networkQuery,'Rechercher par article, marque ou référence…')+select('network-shop',[['','Toutes les boutiques'],...all.map(sh=>[sh.id,sh.name+(sh.active?'':' (archivée)')])],networkShop)+'</div><div id="network-rows">'+networkRows()+'</div></section>'+
 '<section class="panel recent"><div class="panel-head"><div><h2>Historique des transferts</h2><p>Mouvements enregistrés entre boutiques</p></div></div>'+(history.length?'<div class="table-wrap"><table><thead><tr><th>Date</th><th>Article</th><th>Départ</th><th>Destination</th><th>Quantité</th><th>Motif</th></tr></thead><tbody>'+history.map(r=>'<tr><td>'+esc(dateShort(r.createdAt))+' '+esc(time(r.createdAt))+'</td><td><strong>'+esc(r.productName)+'</strong><br><small>'+esc([r.brand,r.sku].filter(Boolean).join(' · '))+'</small></td><td>'+esc(r.fromName)+'</td><td>'+esc(r.toName)+'</td><td class="amount">'+r.quantity+'</td><td>'+esc(r.note||'—')+'</td></tr>').join('')+'</tbody></table></div>':empty('package','Aucun transfert enregistré','Les mouvements de stock apparaîtront ici.'))+'</section>';
}
let destinationDraft=null;
function destinationOptions(source){
 return network().filter(sh=>sh.active&&sh.id!==source);
}
function destinationRows(){
 const f=$('#transfer-form');if(!f)return [];
 return [...f.querySelectorAll('[data-destination-row]')].map(row=>({shopId:row.querySelector('select').value,quantity:row.querySelector('input').value}));
}
function renderDestinations(rows){
 const f=$('#transfer-form');if(!f)return;
 const source=f.elements.source.value,product=network().find(sh=>sh.id===source)?.products.find(p=>p.id===f.elements.product.value);
 const available=destinationOptions(source),selected=new Set(rows.map(r=>r.shopId).filter(Boolean));
 $('#transfer-destinations').innerHTML=available.length?rows.map((r,i)=>'<div class="field full" data-destination-row="'+i+'" style="border:1px solid var(--border,#dce3eb);border-radius:10px;padding:12px;margin-bottom:10px"><label class="field">Boutique de destination '+(i+1)+'<select name="destination" required>'+options([['','Sélectionner la boutique destinataire'],...available.filter(sh=>sh.id===r.shopId||!selected.has(sh.id)).map(sh=>[sh.id,sh.name+' · '+sh.code])],r.shopId)+'</select></label><label class="field">Quantité à transférer<input name="allocation" type="number" min="1" max="'+(product?.stock||0)+'" step="1" placeholder="0" value="'+esc(r.quantity??'')+'" required '+(!product?'disabled':'')+'></label>'+(rows.length>1?'<button class="btn secondary small" type="button" data-action="transfer-remove-destination" data-index="'+i+'">Retirer cette destination</button>':'')+'</div>').join(''):'<div class="info-box"><div><strong>Aucune autre boutique active</strong><p>Créez une boutique destinataire pour pouvoir transférer du stock.</p></div></div>';
 $('#transfer-add-destination').hidden=available.length===0||rows.length>=available.length;
 transferPreview();
}
function transferForm(sourceId=state.shopId,productId='',rows=null,note=''){
 const shops=network().filter(sh=>sh.active);
 if(!shops.length)return toast('Créez une boutique active.',true);
 const source=shops.find(sh=>sh.id===sourceId)||shops[0],products=source.products.filter(p=>p.active&&p.stock>0);
 const product=products.find(p=>p.id===productId)||products[0];
 modal('Transfert / répartition du stock','Sélectionnez la boutique de départ, l’article et les boutiques de destination.',
 '<form id="transfer-form" data-operation="'+esc(crypto.randomUUID())+'"><div class="modal-body form-grid">'+
 '<label class="field full">Boutique de départ<select id="transfer-source" name="source" required>'+options(shops.map(sh=>[sh.id,sh.name]),source.id)+'</select></label>'+
 '<label class="field full">Article à transférer<select id="transfer-product" name="product" required>'+options(products.length?products.map(p=>[p.id,p.name+(p.brand?' · '+p.brand:'')+(p.sku?' · '+p.sku:'')+' — '+p.stock+' disponible(s)']):[['','Aucun article disponible']],product?.id||'')+'</select></label>'+
 '<div class="field full"><strong>Destinations du transfert</strong><div id="transfer-destinations"></div><button type="button" id="transfer-add-destination" class="btn secondary" data-action="transfer-add-destination">'+icon('plus',18)+' Ajouter une destination</button><button type="button" class="btn secondary" data-action="transfer-create-destination">'+icon('store',18)+' Créer une boutique destinataire</button></div>'+
 '<div class="info-box field full"><div><strong id="transfer-total">0 unité(s) à transférer</strong><p id="transfer-remaining">Stock restant au départ : '+(product?.stock||0)+'</p></div></div>'+
 '<label class="field full">Motif / note (facultatif)<input name="note" maxlength="300" placeholder="Ex. Réapprovisionnement" value="'+esc(note)+'"></label></div>'+
 '<div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary" id="transfer-submit" disabled>Confirmer le transfert</button></div></form>');
 const available=destinationOptions(source.id);
 const initial=(rows||[{shopId:'',quantity:''}]).filter(r=>!r.shopId||available.some(sh=>sh.id===r.shopId)).slice(0,available.length);
 renderDestinations(initial.length?initial:[{shopId:'',quantity:''}]);
}
function transferPreview(){
 const f=$('#transfer-form');if(!f)return;
 const source=network().find(sh=>sh.id===f.elements.source.value),p=source?.products.find(x=>x.id===f.elements.product.value);
 const rows=destinationRows(),qty=rows.map(r=>Number(r.quantity)),total=qty.reduce((n,x)=>n+x,0);
 const allowed=destinationOptions(source?.id),ids=rows.map(r=>r.shopId),valid=!!p&&rows.length>0&&new Set(ids).size===ids.length&&ids.every(id=>allowed.some(sh=>sh.id===id))&&qty.every(x=>Number.isInteger(x)&&x>0)&&total<=p.stock;
 $('#transfer-total').textContent=total+' unité(s) à transférer';
 $('#transfer-remaining').textContent=p&&total>p.stock?'Stock insuffisant : '+p.stock+' disponible(s)':'Stock restant au départ : '+((p?.stock||0)-total);
 $('#transfer-submit').disabled=!valid;
 return valid;
}
function accountsTable(){const team=state.team||[],active=team.filter(c=>c.active),assigned=(c)=>c.shopIds.map(id=>state.shops.find(sh=>sh.id===id)).filter(Boolean);return heading('Utilisateurs, rôles et permissions','Créez les comptes et personnalisez leurs autorisations par boutique.',actionBtn('Nouvel utilisateur','cashier-new'))+'<div class="metrics three">'+metric('Utilisateurs',String(team.length),'Profils de l’entreprise','users','purple')+metric('Comptes actifs',String(active.length),'Profils autorisés','circle-check','mint')+metric('Boutiques actives',String(state.shops.filter(sh=>sh.active).length),'Points de vente disponibles','store','blue')+'</div><section class="panel"><div class="panel-head"><div><h2>Équipe commerciale</h2><p>Affectations, rôles et statut de chaque utilisateur</p></div></div>'+(team.length?'<div class="table-wrap"><table><thead><tr><th>Utilisateur</th><th>E-mail de connexion</th><th>Boutiques attribuées</th><th>Rôle</th><th>Statut</th><th>Actions</th></tr></thead><tbody>'+team.map(c=>'<tr><td><div class="table-product"><span class="avatar cashier-avatar">'+esc(initials(c.name))+'</span><strong>'+esc(c.name)+'</strong></div></td><td>'+esc(c.email||'Sans connexion individuelle')+'</td><td><div class="assignment-tags">'+assigned(c).map(sh=>'<span class="assignment-tag '+(!sh.active?'archived':'')+'">'+esc(sh.name)+'</span>').join('')+'</div></td><td>'+esc(roleNames[c.accountRole]||roleNames.cashier)+'</td><td><span class="status '+(c.active?'good':'muted')+'">'+(c.active?'Actif':'Inactif')+'</span></td><td><div class="table-actions">'+(!isDemo&&c.active&&c.email?'<button class="btn secondary seller-code" title="Définir le mot de passe" data-action="seller-password" data-id="'+esc(c.id)+'">Mot de passe</button>':'')+'<button class="icon-btn" title="Modifier les accès" data-action="cashier-edit" data-id="'+esc(c.id)+'" aria-label="Modifier les accès de '+esc(c.name)+'">'+icon('pencil',18)+'</button><button class="icon-btn" title="'+(c.active?'Désactiver':'Activer')+'" data-action="cashier-status" data-id="'+esc(c.id)+'" aria-label="'+(c.active?'Désactiver':'Activer')+'">'+icon(c.active?'archive':'refresh-cw',18)+'</button></div></td></tr>').join('')+'</tbody></table></div>':empty('users','Aucun compte de caisse créé','Ajoutez les personnes qui effectueront les ventes dans les boutiques.',actionBtn('Créer un compte de caisse','cashier-new','plus')))+'</section><div class="access-summary"><section class="panel access-card"><div class="metric-icon purple">'+icon('settings',21)+'</div><div><h2>Administrateur</h2><p>Accès à toutes les boutiques, stocks, ventes, rapports, paramètres et gestion des caissiers et caissières.</p></div></section><section class="panel access-card"><div class="metric-icon mint">'+icon('shopping-cart',21)+'</div><div><h2>Caissier(ère)</h2><p>Encaissement et consultation de ses propres ventes, uniquement dans ses boutiques attribuées. Les prix d’achat et rapports globaux restent privés.</p></div></section></div><div class="info-box">'+icon('users',22)+'<div><strong>Activer une connexion individuelle</strong><p>Renseignez l’e-mail du compte de caisse et cochez les boutiques autorisées. Choisissez son mot de passe directement dans le formulaire et transmettez-le en privé. Vous pouvez aussi renouveler son mot de passe depuis la liste.</p></div></div>';}
function shops(){
 const all=state.shops,active=all.filter(sh=>sh.active),sum=(k)=>all.reduce((n,sh)=>n+(sh[k]||0),0);
 return heading('Mes boutiques','Gérez vos points de vente et consultez les performances du réseau.',actionBtn('Créer une boutique','shop-new'))+'<div class="metrics">'+metric('Boutiques actives',String(active.length),all.length+' boutique(s) au total','store','purple')+metric('Ventes du jour',String(sum('salesCount')),'Toutes les boutiques','receipt','blue')+metric('Total FC',fmt(sum('cdf'),'CDF'),'Encaissements du jour','banknote','mint')+metric('Total USD',fmt(sum('usd'),'USD'),'Encaissements du jour','circle-dollar-sign','orange')+'</div><section class="panel"><div class="panel-head"><div><h2>Réseau '+esc(state.companyName)+'</h2><p>Stocks, caissiers et encaissements séparés par point de vente</p></div></div><div class="shop-grid">'+all.map(sh=>'<article class="shop-card '+(sh.id===state.shopId?'current-shop':'')+'"><div class="shop-card-top"><div class="branch-icon">'+icon('store',25)+'</div><div class="shop-card-title"><h2>'+esc(sh.name)+'</h2><p>'+esc(sh.code)+(sh.location?' · '+esc(sh.location):'')+'</p></div><span class="status '+(sh.active?'good':'muted')+'">'+(sh.active?'Active':'Archivée')+'</span></div><div class="branch-sales"><div><small>Ventes en FC</small><strong>'+fmt(sh.cdf,'CDF')+'</strong></div><div><small>Ventes en USD</small><strong>'+fmt(sh.usd,'USD')+'</strong></div></div><div class="branch-summary"><span>'+icon('package',17)+' '+sh.productCount+' articles</span><span>'+icon('box',17)+' '+inventoryLevel(network().find(x=>x.id===sh.id)).units+' unités en stock</span><span>'+icon('users',17)+' '+sh.sellerCount+' caissiers</span><span>'+icon('receipt',17)+' '+sh.salesCount+' ventes</span></div><div class="shop-card-footer"><button class="btn '+(sh.id===state.shopId?'secondary':'primary')+' small" data-action="shop-open" data-id="'+esc(sh.id)+'">'+icon('layout-dashboard',17)+' '+(sh.id===state.shopId?'Boutique sélectionnée':'Ouvrir')+'</button><div class="table-actions"><button class="icon-btn" data-action="shop-edit" data-id="'+esc(sh.id)+'" title="Modifier la boutique" aria-label="Modifier '+esc(sh.name)+'">'+icon('pencil',18)+'</button><button class="icon-btn" data-action="shop-status" data-id="'+esc(sh.id)+'" title="'+(sh.active?'Archiver':'Réactiver')+'" aria-label="'+(sh.active?'Archiver':'Réactiver')+' '+esc(sh.name)+'">'+icon(sh.active?'archive':'refresh-cw',18)+'</button></div></div></article>').join('')+'<button class="new-shop-card" data-action="shop-new">'+icon('plus',28)+'<strong>Nouvelle boutique</strong><small>Ajouter un point de vente</small></button></div></section>';
}
function filteredSales(){return state.sales.filter(v=>{const d=localDate(v.date);return (!dateFrom||d>=dateFrom)&&(!dateTo||d<=dateTo)&&(salesCashier==='all'||v.cashierId===salesCashier)&&(salesStatus==='all'||v.status===salesStatus)&&([v.number,v.cashierName,...v.items.map(i=>i.name)].some(s=>String(s).toLowerCase().includes(salesQuery.toLowerCase())));});}
function cashiers(){
 const log=state.accessAudit||[];
 return accountsTable()+'<section class="panel"><div class="panel-head"><div><h2>Journal des actions</h2><p>Dernières opérations des administrateurs délégués et modifications des comptes.</p></div></div>'+ (log.length?'<div class="table-wrap"><table><thead><tr><th>Date</th><th>Utilisateur</th><th>Action</th><th>Boutique</th></tr></thead><tbody>'+log.map(r=>'<tr><td>'+esc(dateShort(r.date))+' '+esc(time(r.date))+'</td><td>'+esc(r.userName)+'</td><td>'+esc(({cashier:'Compte modifié ou créé',cashierStatus:'Statut du compte',product:'Article',productPrices:'Tarifs',productSalePrice:'Prix de vente',productStatus:'Statut article',stockPurchase:'Achat',stockPurchaseEdit:'Correction achat',stockPurchaseCancel:'Annulation achat',stockTransfer:'Transfert',stockAdjustment:'Ajustement',requestReview:'Demande traitée',sale:'Encaissement',void:'Vente annulée'})[r.action]||r.action)+'</td><td>'+esc(state.shops.find(sh=>sh.id===r.shopId)?.name||'—')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="setting-detail">Aucune action enregistrée pour le moment.</p>')+'</section>';
}
function filters(report=false){const people=[['all','Tous les caissiers'],['admin','Administrateur'],...state.cashiers.map(c=>[c.id,c.name])];return '<div class="filters"><label>Du<input type="date" id="date-from" value="'+esc(dateFrom)+'"></label><label>Au<input type="date" id="date-to" value="'+esc(dateTo)+'"></label>'+(admin()?'<label>Caissier(ère)'+select('sales-cashier',people,salesCashier)+'</label>':'')+(report?'<label>Devise'+select('report-currency',[['CDF','FC'],['USD','USD']],reportCurrency)+'</label>':'<label>Statut'+select('sales-status',[['all','Tous'],['paid','Encaissées'],['void','Annulées']],salesStatus)+'</label>')+'<button class="btn secondary" data-action="show-all-dates">'+icon('calendar-days',17)+' Toutes les dates</button></div>';}
function sales(){const rows=filteredSales();return heading('Historique des ventes','Consultez les transactions et retrouvez les reçus d’encaissement.',actionBtn('Exporter CSV','export','download','secondary')+actionBtn('Nouvelle vente','go-pos','plus'))+'<div class="metrics three">'+metric('Total FC',fmt(totals(rows,'CDF'),'CDF'),'Ventes encaissées','banknote')+metric('Total USD',fmt(totals(rows,'USD'),'USD'),'Ventes encaissées','circle-dollar-sign','mint')+metric('Transactions',paid(rows).length,'Ventes sur la période','receipt','blue')+'</div><section class="panel"><div class="panel-head"><div><h2>Transactions</h2><p>Filtrer les ventes par date, caissier(ère) et statut</p></div></div>'+filters()+'<div class="toolbar">'+searchBox('sales-search',salesQuery,'Rechercher une vente, un article…')+'</div><div id="sales-table">'+salesTable(rows)+'</div></section>';}
function inReportPeriod(date){
 if(!date)return false;
 const d=localDate(date);return (!reportFrom||d>=reportFrom)&&(!reportTo||d<=reportTo);
}
function reportMatch(row,date){
 return (reportShop==='all'||row.shopId===reportShop)&&(reportCashier==='all'||row.cashierId===reportCashier)&&(reportCurrency==='all'||row.currency===reportCurrency)&&inReportPeriod(date);
}
function reportRows(){
 const all=state.reportSales||state.sales.map(v=>({...v,shopId:state.shopId,shopName:v.shopName||state.shopName,shopCode:v.shopCode||state.shopCode}));
 return all.filter(v=>reportMatch(v,v.date)).sort((a,b)=>b.date.localeCompare(a.date));
}
function reportExpenses(){return requestList().filter(r=>r.kind==='expense'&&r.status==='approved'&&reportMatch(r,r.reviewedAt||r.createdAt)).sort((a,b)=>(b.reviewedAt||b.createdAt).localeCompare(a.reviewedAt||a.createdAt));}
const reportCurrencies=()=>reportCurrency==='all'?['CDF','USD']:[reportCurrency];
const currencyName=c=>c==='CDF'?'FC':'USD';
const reportMoney=(fn)=>reportCurrencies().map(c=>'<div>'+fmt(fn(c),c)+'</div>').join('');
const expenseTotal=(rows,c)=>rows.filter(r=>r.currency===c).reduce((n,r)=>n+r.amount,0);
function marginInfo(rows,c){
 const items=paid(rows).filter(v=>v.currency===c).flatMap(v=>v.items),known=items.filter(i=>Number.isFinite(i.cost)),unknown=items.length-known.length;
 return {known:known.reduce((n,i)=>n+(i.price-i.cost)*i.quantity,0),cost:known.reduce((n,i)=>n+i.cost*i.quantity,0),unknown};
}
function reportFilters(){
 const people=[['all','Tous les caissiers'],['admin','Administrateur'],...state.team.map(c=>[c.id,c.name])];
 return '<div class="filters"><label>Boutique'+select('report-shop',[['all','Toutes les boutiques'],...state.shops.map(sh=>[sh.id,sh.name+(sh.active?'':' (archivée)')])],reportShop)+'</label><label>Du<input type="date" id="report-from" value="'+esc(reportFrom)+'"></label><label>Au<input type="date" id="report-to" value="'+esc(reportTo)+'"></label><label>Caissier(ère)'+select('report-cashier',people,reportCashier)+'</label><label>Devise'+select('report-currency',[['all','FC et USD'],['CDF','FC'],['USD','USD']],reportCurrency)+'</label><button class="btn secondary" data-action="report-reset">'+icon('calendar-days',17)+' Toutes les dates / boutiques</button></div>';
}
function reportSection(title,desc,headers,rows,emptyText='Aucune donnée sur la période'){
 return '<section class="panel recent"><div class="panel-head"><div><h2>'+title+'</h2><p>'+desc+'</p></div></div>'+(rows.length?'<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':empty('receipt',emptyText,'Modifiez les filtres ou enregistrez de nouvelles opérations.'))+'</section>';
}
function reports(){
 if(delegated()&&(!can('cost')||!can('expenseApproval'))){
  const rows=reportRows(),valid=paid(rows);
  return heading('Rapports de ventes','Données des boutiques autorisées. Les coûts ou dépenses non autorisés ne sont pas affichés.',actionBtn('Actualiser','refresh','refresh-cw','secondary')+actionBtn('Exporter CSV','export','download','secondary'))+'<section class="panel report-filters">'+reportFilters()+'</section><div class="metrics three">'+metric('Ventes encaissées',valid.length,'Période sélectionnée','receipt')+metric('Chiffre d’affaires FC',fmt(totals(valid,'CDF'),'CDF'),'Période sélectionnée','banknote')+metric('Chiffre d’affaires USD',fmt(totals(valid,'USD'),'USD'),'Période sélectionnée','banknote')+'</div><section class="panel">'+salesTable(rows)+'</section>';
 }
 const rows=reportRows(),valid=paid(rows),voided=rows.filter(v=>v.status==='void'),expenses=reportExpenses(),currencies=reportCurrencies();
 const money=fn=>reportMoney(fn),gross=(r,c)=>totals(r,c),units=countItems(valid);
 const shops=state.shops.filter(sh=>reportShop==='all'||reportShop===sh.id);
 const shopRows=shops.map(sh=>{const v=valid.filter(x=>x.shopId===sh.id),e=expenses.filter(x=>x.shopId===sh.id);return ['<strong>'+esc(sh.name)+'</strong>',v.length,countItems(v),money(c=>gross(v,c)),money(c=>expenseTotal(e,c))];});
 const people=new Map();
 for(const v of rows){const key=v.cashierId;if(!people.has(key))people.set(key,{name:v.cashierName,sales:[]});people.get(key).sales.push(v);}
 const cashierRows=[...people.values()].map(g=>[esc(g.name),paid(g.sales).length,countItems(paid(g.sales)),money(c=>gross(g.sales,c)),g.sales.filter(v=>v.status==='void').length]);
 const categories=new Map();
 for(const v of valid)for(const l of v.items){const key=l.category||'Sans catégorie';if(!categories.has(key))categories.set(key,{count:0,CDF:0,USD:0});const x=categories.get(key);x.count+=l.quantity;x[v.currency]=(x[v.currency]||0)+l.price*l.quantity;}
 const categoryRows=[...categories].map(([name,x])=>[esc(name),x.count,money(c=>x[c]||0)]);
 const paymentRows=['Espèces','Mobile Money','Carte / Banque'].map(mode=>{const v=valid.filter(x=>x.payment===mode);return [mode,v.length,money(c=>gross(v,c))];});
 const saleRows=rows.map(v=>[esc(dateShort(v.date))+' '+esc(time(v.date)),esc(v.shopName),esc(v.number),esc(v.cashierName),v.items.map(i=>esc(i.name)+' × '+i.quantity).join('<br>'),'<strong>'+fmt(v.total,v.currency)+'</strong>',esc(v.payment),'<span class="status '+(v.status==='paid'?'good':'muted')+'">'+(v.status==='paid'?'Encaissée':'Annulée')+'</span>',actionBtn('Reçu','receipt','eye','secondary small','data-id="'+esc(v.id)+'"')]);
 const expenseRows=expenses.map(r=>[esc(dateShort(r.reviewedAt||r.createdAt)),esc(r.shopName),esc(r.cashierName),esc(r.reason),fmt(r.amount,r.currency),'<span class="status good">Approuvée</span>']);
 const currencyRows=currencies.map(c=>{const m=marginInfo(rows,c);return [currencyName(c),fmt(gross(valid,c),c),m.unknown?fmt(m.cost,c)+' (partiel)':fmt(m.cost,c),m.unknown?fmt(m.known,c)+' (partielle)':fmt(m.known,c),fmt(expenseTotal(expenses,c),c),String(m.unknown)];});
 const per=reportFrom||reportTo?(reportFrom?dateShort(reportFrom+'T12:00:00'):'Début')+' — '+(reportTo?dateShort(reportTo+'T12:00:00'):'Aujourd’hui et après'):'Toutes les dates';
 return heading('Rapports de gestion',esc(per)+' · '+(reportShop==='all'?'Toutes les boutiques':esc(state.shops.find(sh=>sh.id===reportShop)?.name||'')),actionBtn('Actualiser','refresh','refresh-cw','secondary')+actionBtn('Exporter les ventes CSV','export','download','secondary'))+
 '<section class="panel report-filters">'+reportFilters()+'</section>'+
 (reportFrom&&reportTo&&reportFrom>reportTo?'<div class="archive-banner">La date de début doit précéder la date de fin.</div>':'')+
 '<div class="metrics">'+currencies.map((c,i)=>metric('Chiffre d’affaires '+currencyName(c),fmt(gross(valid,c),c),'Ventes encaissées','banknote',i?'mint':'blue')).join('')+metric('Transactions encaissées',valid.length,units+' article(s) vendu(s)','receipt','mint')+metric('Ventes annulées',voided.length,'Exclues du chiffre d’affaires','receipt','orange')+'</div>'+
 reportSection('Synthèse financière','Devises séparées, coûts d’achat historiques connus. Les dépenses approuvées ne constituent pas une preuve de paiement.',['Devise','Chiffre d’affaires','Coût des articles vendus connu','Marge brute connue','Dépenses approuvées','Lignes sans coût'],currencyRows)+
 reportSection('Résultats par boutique','Toutes les boutiques sélectionnées, même sans vente.',['Boutique','Ventes encaissées','Articles vendus','Chiffre d’affaires','Dépenses approuvées'],shopRows)+
 reportSection('Ventes par caissier(ère)','Performance individuelle.',['Caissier(ère)','Ventes encaissées','Articles','Chiffre d’affaires','Annulations'],cashierRows)+
 reportSection('Ventes par catégorie','Uniquement les ventes encaissées.',['Catégorie','Quantité','Chiffre d’affaires'],categoryRows)+
 reportSection('Modes de paiement','Montants réellement enregistrés en vente.',['Mode de paiement','Transactions','Montant'],paymentRows)+
 reportSection('Détail des transactions','Ventes encaissées et annulées, y compris les anciennes opérations.',['Date','Boutique','Référence','Caissier(ère)','Articles','Total','Paiement','Statut','Reçu'],saleRows,'Aucune transaction sur cette période')+
 reportSection('Dépenses approuvées','Date de validation par l’administrateur ; pas nécessairement payées.',['Date','Boutique','Caissier(ère)','Motif','Montant','Statut'],expenseRows,'Aucune dépense approuvée');
}
function historyArchivePanel(){
 const archives=state.historyArchives||[],counts=state.historyCounts,stock=(state.productRegister||[]).filter(p=>p.track&&p.stock!==0);
 if(!counts)return '';
 const total=Object.values(counts).reduce((n,v)=>n+v,0);
 return '<section class="panel settings-panel"><div class="panel-head"><div><h2>Clôture et archives des historiques</h2><p>Nouvelle période : conservez les anciennes opérations en archive, sans modifier les articles ni les comptes.</p></div></div>'+
 '<div class="setting-detail"><div><strong>Opérations de la période actuelle</strong><small>'+counts.sales+' vente(s) · '+counts.purchases+' achat(s) · '+counts.transfers+' transfert(s) · '+counts.requests+' demande(s) · '+counts.movements+' mouvement(s)</small></div></div>'+
 '<button class="btn danger" data-action="history-archive" '+(!total||stock.length?'disabled':'')+'>Archiver les historiques et repartir à zéro</button>'+
 (stock.length?'<p>Le stock doit être à zéro dans toutes les boutiques avant la clôture.</p>':!total?'<p>Aucune opération active à archiver.</p>':'')+
 (archives.length?'<div class="low-list">'+archives.map(a=>'<div class="setting-detail"><div><strong>Archive du '+esc(dateShort(a.archivedAt))+' à '+esc(time(a.archivedAt))+'</strong><small>'+a.counts.sales+' vente(s) · '+a.counts.purchases+' achat(s) · '+a.counts.transfers+' transfert(s) · '+a.counts.requests+' demande(s) · '+a.counts.movements+' mouvement(s)</small></div>'+actionBtn('Exporter archive','history-export','download','secondary small','data-id="'+esc(a.id)+'"')+'</div>').join('')+'</div>':'')+'</section>';
}
function historyArchiveForm(){
 if(!admin()||!state.historyCounts)return;
 const c=state.historyCounts;
 modal('Clôturer les historiques','Cette opération archive les anciens enregistrements, sans les supprimer.',
 '<form id="history-archive-form"><div class="modal-body"><div class="info-box"><div><strong>'+c.sales+' vente(s), '+c.purchases+' achat(s), '+c.transfers+' transfert(s), '+c.requests+' demande(s) et '+c.movements+' mouvement(s)</strong><p>Les historiques actifs et rapports repartiront à zéro. Articles, stocks, prix, comptes et numéros des reçus sont conservés. Les archives restent exportables dans Paramètres.</p></div></div><label class="field">Saisissez ARCHIVER pour confirmer<input name="confirmation" required autocomplete="off"></label></div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Retour</button><button type="submit" class="btn danger">Confirmer la clôture</button></div></form>');
}
function historyExport(id){
 const archive=(state.historyArchives||[]).find(a=>a.id===id);if(!archive||!admin())return;
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(archive,null,2)],{type:'application/json'}));link.download='BEST_CHOICE_DRC_archive_'+archive.archivedAt.slice(0,10)+'_'+archive.id.slice(0,8)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);toast('Archive exportée.');
}
function settings(){return heading('Paramètres','Personnalisez les informations de votre entreprise.')+'<section class="panel settings-panel"><div class="panel-head"><div><h2>Informations de l’entreprise</h2><p>Nom affiché sur l’application et les reçus.</p></div></div><form id="settings-form" class="settings-form"><label class="field">Nom de l’entreprise<input required name="name" maxlength="100" value="'+esc(state.companyName)+'"></label><button type="submit" class="btn primary">Enregistrer les paramètres</button></form></section><section class="panel settings-panel"><div class="panel-head"><div><h2>Devises et accès</h2><p>Votre boutique accepte les FC et les dollars américains. Chaque encaissement utilise la devise de l’article sans taux de conversion automatique.</p></div></div><div class="setting-detail"><div>'+icon('banknote',22)+'<strong>Franc congolais (CDF)</strong></div><span class="status good">Disponible</span></div><div class="setting-detail"><div>'+icon('circle-dollar-sign',22)+'<strong>Dollar américain (USD)</strong></div><span class="status good">Disponible</span></div><div class="setting-detail"><div>'+icon('users',22)+'<strong>Accès caissiers</strong></div><button class="btn secondary small" data-action="navigate" data-page="cashiers">Gérer</button></div></section>'+(!isDemo&&admin()?'<section class="panel settings-panel"><div class="panel-head"><div><h2>Sécurité administrateur</h2><p>Modifiez votre mot de passe personnel.</p></div></div><button class="btn secondary" data-action="change-password">Modifier le mot de passe</button></section>':'')+historyArchivePanel();}
function modal(title,desc,content){$('#modal-root').innerHTML='<div class="modal-overlay"><section class="modal" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="modal-head"><div><h2>'+title+'</h2><p>'+desc+'</p></div><button class="icon-btn" data-action="modal-close" aria-label="Fermer">'+icon('x',22)+'</button></div>'+content+'</section></div>';setTimeout(()=>$('#modal-root input')?.focus(),50);}
function closeModal(){if(!busy)$('#modal-root').innerHTML='';}
function categoryManager(){
 const names=categoryNames();
 modal('Catégories d’articles','Disponibles dans toutes vos boutiques.','<div class="modal-body"><form id="category-form"><label class="field">Nouvelle catégorie<input name="name" maxlength="50" required placeholder="Ex. Batteries, Écouteurs, Téléviseurs" autocomplete="off"></label><button type="submit" class="btn primary">'+icon('plus',18)+' Créer la catégorie</button></form><div class="setting-detail"><strong>Catégories disponibles</strong><span class="status good">'+names.length+'</span></div><div class="assignment-tags">'+names.map(c=>'<span class="assignment-tag">'+esc(c)+'</span>').join('')+'</div></div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Fermer</button></div>');
}
function productCategoryField(p){
 const names=categoryNames();
 const current=p?.category?names.find(c=>categoryKey(c)===categoryKey(p.category))||p.category:'';
 const choices=[['','Sélectionner une catégorie'],...names.map(c=>['cat:'+c,c])];
 if(current&&!names.includes(current))choices.push(['cat:'+current,current]);
 choices.push(['new','+ Créer une nouvelle catégorie']);
 return '<div class="field full"><label for="product-category">Catégorie de l’article *</label><select id="product-category" name="categoryChoice" required>'+options(choices,current?'cat:'+current:'')+'</select><div id="product-new-category" hidden><label class="field">Nom de la nouvelle catégorie<input name="newCategory" maxlength="50" placeholder="Ex. Batteries, Coques, Chargeurs" required disabled></label><small>La nouvelle catégorie sera enregistrée avec l’article.</small></div></div>';
}
function priceForm(p){
 if(!p||!state.shopActive)return toast('Article ou boutique indisponible ?',true);
 const factor=p.currency==='USD'?100:1,step=p.currency==='USD'?'0.01':'1';
 modal('Modifier les prix',esc(p.name)+' · '+esc(state.shopName),
 '<form id="price-form" data-id="'+esc(p.id)+'" data-currency="'+esc(p.currency)+'" data-price="'+p.price+'" data-cost="'+esc(p.cost??'')+'"><div class="modal-body form-grid">'+
 '<label class="field full">Prix de vente ('+p.currency+')<input type="number" name="price" min="'+step+'" step="'+step+'" required value="'+p.price/factor+'"></label>'+
 '<label class="field full">Prix d’achat ('+p.currency+', facultatif)<input type="number" name="cost" min="0" step="'+step+'" value="'+(p.cost==null?'':p.cost/factor)+'"></label>'+
 '<label class="check-field field full"><input type="checkbox" name="applyNetwork"> Appliquer aussi le prix de vente aux fiches liées par transfert dans les autres boutiques actives (même devise)</label>'+
 '<div class="info-box field full"><div><strong>Synchronisation automatique des caisses</strong><p>Le nouveau prix de vente est actualisé automatiquement dans les caisses de cette boutique, environ toutes les 5 secondes et avant chaque encaissement. Le prix d’achat reste privé et propre à cette boutique. Les ventes enregistrées restent inchangées.</p></div></div></div>'+
 '<div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">'+icon('check',18)+' Enregistrer les prix</button></div></form>');
}
function productForm(p,preset=''){const currency=p?.currency||'CDF',v=(n)=>n==null?'':n/(currency==='USD'?100:1);modal(p?'Modifier l’article':'Ajouter un article','Renseignez le prix, la catégorie et la quantité disponible.','<form id="product-form" data-id="'+esc(p?.id||'')+'" data-original-stock="'+esc(p?.stock??'')+'" data-original-price="'+esc(p?.price??'')+'" data-original-cost="'+esc(p?.cost??'')+'"><div class="modal-body form-grid">'+(!p?modelSelector(preset):'')+'<label class="field full">Nom de l’article<input name="name" required maxlength="100" placeholder="Ex. Chargeur Type-C" value="'+esc(p?.name||'')+'"></label>'+productCategoryField(p)+'<label class="field full">Marque (facultatif)<input name="brand" maxlength="60" placeholder="Ex. Samsung, Oraimo, Tecno" value="'+esc(p?.brand||'')+'"></label><label class="field full">Modèle (facultatif)<input name="model" maxlength="100" placeholder="Ex. EP-TA800" value="'+esc(p?.model||'')+'"></label><label class="field">Référence / Code article<input name="sku" maxlength="45" placeholder="Facultatif" value="'+esc(p?.sku||'')+'"></label><label class="field">Devise<select name="currency">'+options([['CDF','FC — Franc congolais'],['USD','USD — Dollar américain']],currency)+'</select></label><label class="field">Prix de vente<input type="number" name="price" min="0.01" step="0.01" required placeholder="0" value="'+v(p?.price)+'"></label><label class="field">Prix d’achat (facultatif)<input type="number" name="cost" min="0" step="0.01" placeholder="0" value="'+v(p?.cost)+'"></label><label class="field">Quantité en stock<input name="stock" type="number" min="0" step="1" required value="'+(p?.stock??0)+'"></label><label class="field">Seuil d’alerte<input name="alert" type="number" min="0" step="1" required value="'+(p?.alert??3)+'"></label><label class="check-field field"><input type="checkbox" name="track" '+(p?.track!==false?'checked':'')+'> Suivre le stock</label></div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">'+icon('check',18)+' Enregistrer</button></div></form>');if(preset&&!p)fillProductModel(preset);}

function sellerPasswordForm(c){
  modal('Mot de passe utilisateur','Définissez son mot de passe personnel. Tout ancien mot de passe et toute session du compte de caisse seront révoqués.','<form id="seller-password-form" data-id="'+esc(c.id)+'"><div class="modal-body"><label class="field">E-mail de connexion<input readonly value="'+esc(c.email)+'"></label>'+passwordFields()+'</div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">Enregistrer le mot de passe</button></div></form>');
}
function roleFields(c){
 const catalog=state.roleCatalog||{cashier:{label:'Caissier(ère)',permissions:[]}};
 const role=c?.accountRole||'cashier',selected=c?.permissions||catalog[role]?.permissions||[];
 return '<label class="field full">Rôle<select name="accountRole" id="account-role">'+options(Object.entries(catalog).map(([key,r])=>[key,r.label]),role)+'</select></label><div class="field full" id="permission-fields" '+(role==='cashier'?'hidden':'')+'><span>Permissions personnalisées</span><div class="shop-checkbox-list">'+Object.entries(state.permissionCatalog||{}).map(([key,label])=>'<label class="shop-check"><input type="checkbox" name="permissions" value="'+esc(key)+'" '+(selected.includes(key)?'checked':'')+'><strong>'+esc(label)+'</strong></label>').join('')+'</div><small>La gestion des utilisateurs, des paramètres et du référentiel général reste réservée au super administrateur.</small></div>';
}
document.addEventListener('change',e=>{
 if(e.target.id!=='account-role')return;
 const f=e.target.closest('form'),role=e.target.value,defaults=state.roleCatalog[role]?.permissions||[];
 f.querySelector('#permission-fields').hidden=role==='cashier';
 f.querySelectorAll('[name="permissions"]').forEach(b=>b.checked=defaults.includes(b.value));
});
function cashierForm(c){
 const assigned=c?.shopIds||[state.shopId],withLogin=!isDemo&&(!c||c.active);
 const passwordInputs=withLogin?'<label class="field full">'+(c?'Nouveau mot de passe':'Mot de passe utilisateur')+'<input type="password" name="password" autocomplete="new-password" required minlength="15" maxlength="128" placeholder="Au moins 15 caractères"></label><label class="field full">Confirmer le mot de passe<input type="password" name="confirmPassword" autocomplete="new-password" required minlength="15" maxlength="128" placeholder="Répétez le mot de passe"></label>':'';
 modal(c?'Modifier les accès utilisateur':'Créer un utilisateur','Configurez son rôle et les boutiques autorisées. Modifier un compte actif révoque les anciennes sessions et exige de redéfinir son mot de passe.','<form id="cashier-form" data-id="'+esc(c?.id||'')+'"><div class="modal-body form-grid"><label class="field full">Nom complet<input name="name" required maxlength="100" placeholder="Nom et prénom" value="'+esc(c?.name||'')+'"></label><label class="field full">Adresse e-mail '+(withLogin?'de connexion':'(facultatif)')+'<input type="email" name="email" maxlength="160" '+(withLogin?'required':'')+' placeholder="utilisateur@exemple.com" value="'+esc(c?.email||'')+'"></label>'+passwordInputs+roleFields(c)+'<div class="field full"><span>Boutiques autorisées</span><div class="shop-checkbox-list">'+state.shops.map(sh=>'<label class="shop-check"><input type="checkbox" name="shopIds" value="'+esc(sh.id)+'" '+(assigned.includes(sh.id)?'checked':'')+'><div><strong>'+esc(sh.name)+'</strong><small>'+esc(sh.code)+(sh.location?' · '+esc(sh.location):'')+(sh.active?'':' · Archivée')+'</small></div></label>').join('')+'</div><small>Sélectionnez au moins une boutique. L’utilisateur ne peut pas accéder aux autres.</small></div></div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">'+icon('check',18)+' '+(c?'Enregistrer les accès':'Créer le compte')+'</button></div></form>');
}
function shopForm(sh){modal(sh?'Modifier la boutique':'Créer une boutique','Identifiez le point de vente. Chaque boutique dispose de son propre stock et historique.','<form id="shop-form" data-id="'+esc(sh?.id||'')+'"><div class="modal-body form-grid"><label class="field full">Nom de la boutique<input name="name" required maxlength="100" placeholder="Ex. Best Choice Kipushi" value="'+esc(sh?.name||'')+'"></label><label class="field">Code boutique<input name="code" required maxlength="16" placeholder="Ex. KIP01" value="'+esc(sh?.code||'')+'"><small>Code unique utilisé sur les nouveaux reçus.</small></label><label class="field">Ville / quartier<input name="location" maxlength="120" placeholder="Ex. Kipushi" value="'+esc(sh?.location||'')+'"></label></div><div class="modal-footer"><button type="button" class="btn secondary" data-action="modal-close">Annuler</button><button type="submit" class="btn primary">'+icon('check',18)+' Enregistrer</button></div></form>');}
function showReceipt(v){if(!v)return;modal('Reçu de vente',v.status==='paid'?'Transaction enregistrée avec succès.':'Transaction annulée.','<div class="modal-body receipt-content"><div class="receipt-brand"><div class="brand-mark">'+icon('shopping-bag',24)+'</div><h2>'+esc(state.companyName)+'</h2><strong>'+esc(v.shopName||state.shopName)+'</strong><span>'+esc(v.shopCode||state.shopCode)+' · '+esc(v.number)+' · '+dateShort(v.date)+' '+time(v.date)+'</span><div class="receipt-status">'+(v.status==='paid'?'ENCAISSÉE':'ANNULÉE')+'</div></div><div class="receipt-meta"><span>Caissier(ère)</span><strong>'+esc(v.cashierName)+'</strong></div><div class="receipt-meta"><span>Paiement</span><strong>'+esc(v.payment)+'</strong></div><div class="receipt-lines">'+v.items.map(i=>'<div><span>'+esc(i.name)+' × '+i.quantity+'<small>'+fmt(i.price,v.currency)+' / unité</small></span><strong>'+fmt(i.price*i.quantity,v.currency)+'</strong></div>').join('')+'</div><div class="receipt-total"><span>TOTAL</span><strong>'+fmt(v.total,v.currency)+'</strong></div>'+(v.payment==='Espèces'?'<div class="receipt-meta"><span>Reçu</span><b>'+fmt(v.received,v.currency)+'</b></div><div class="receipt-meta"><span>Monnaie</span><b>'+fmt(v.received-v.total,v.currency)+'</b></div>':'')+'<p class="receipt-thanks">Merci pour votre achat !</p></div><div class="modal-footer receipt-actions">'+(admin()&&v.status==='paid'&&(!v.shopId||v.shopId===state.shopId)?'<button class="btn danger small" data-action="void" data-id="'+esc(v.id)+'">Annuler la vente</button>':'')+(!admin()&&v.status==='paid'?(pendingVoid(v)?'<span class="status warn">Annulation en attente</span>':'<button class="btn danger small" data-action="void-request" data-id="'+esc(v.id)+'">Demander l’annulation</button>'):'')+'<button class="btn secondary" data-action="modal-close">Fermer</button><button class="btn primary" data-action="print">'+icon('printer',18)+' Imprimer</button></div>');}
function exportCSV(){let rows=filteredSales();if(page==='reports')rows=reportRows();const cell=(x)=>'"'+String(x??'').replace(/^[=+\-@]/,"'$&").replaceAll('"','""')+'"';const content=[['Boutique','Code boutique','Référence','Date','Heure','Caissier(ère)','Article','Catégorie','Quantité','Prix unitaire','Total ligne','Devise','Paiement','Statut'],...rows.flatMap(v=>v.items.map(i=>[v.shopName||state.shopName,v.shopCode||state.shopCode,v.number,dateShort(v.date),time(v.date),v.cashierName,i.name,i.category,i.quantity,i.price/(v.currency==='USD'?100:1),i.price*i.quantity/(v.currency==='USD'?100:1),v.currency,v.payment,v.status==='paid'?'Encaissée':'Annulée']))].map(r=>r.map(cell).join(';')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+content],{type:'text/csv;charset=utf-8'}));a.download='Ventes_'+(page==='reports'&&reportShop==='all'?'Toutes_boutiques':page==='reports'?(state.shops.find(sh=>sh.id===reportShop)?.code||state.shopCode):state.shopCode)+'_'+localDate()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Rapport CSV exporté.');}
function go(p){if(p==='register')p='models';if(!pageAllowed(p))return toast('Permission insuffisante.',true);page=p;mobileOpen=false;if(['sales','reports'].includes(p)){salesQuery='';salesStatus='all';}render();window.scrollTo(0,0);if(p==='pos'){setPOSSyncLabel('Vérification des prix…');void syncPOS();}}
document.addEventListener('click',async e=>{const btn=e.target.closest('[data-action]');if(!btn||btn.disabled)return;const act=btn.dataset.action,id=btn.dataset.id;
 if(act==='install-app'&&installPrompt){const prompt=installPrompt;installPrompt=null;updateInstallButtons();try{await prompt.prompt();await prompt.userChoice;}catch{}return;}
 if(act==='reload')return load();
 if(!busy&&!isDemo&&act==='forgot-password')return passwordScreen(false);
 if(!busy&&!isDemo&&act==='back-login'){resetToken='';state=null;return showLogin();}
 if(!busy&&!isDemo&&owner()&&act==='change-password')return changePasswordForm();
 if(act==='logout'&&!busy){if(isDemo){location.reload();return;}try{await authPost('logout');state=null;cart={};page='dashboard';showLogin();}catch(err){toast(err.message,true);}return;}

 if(act==='refresh')return refreshData();
 if(!state||busy)return;
 if(!allowedAction(btn))return toast('Permission insuffisante.',true);
 if(act==='navigate'){if(btn.dataset.page==='globalStock'){networkShop='';networkQuery='';networkLevel='all';}return go(btn.dataset.page);}
 if(act==='go-pos')return go('pos');
 if(act==='history-archive'&&admin())return historyArchiveForm();
 if(act==='history-export'&&admin())return historyExport(id);
 if(act==='purchase-new'&&admin()){if(await verifyPurchaseSession())return purchaseForm();return;}
 if((act==='purchase-edit'||act==='purchase-cancel'||act==='purchase-history')&&admin()){
  if(!await verifyPurchaseSession())return;
  const p=(state.purchases||[]).find(x=>x.id===id);
  return act==='purchase-history'?purchaseHistory(p):purchaseCorrectionForm(p,act==='purchase-cancel');
 }
 if((act==='model-archive'||act==='model-restore')&&admin()){
  const m=savedModels().find(x=>x.id===id);if(!m)return toast('Modèle introuvable.',true);
  const active=act==='model-restore';
  if(!confirm(active?'Réactiver le modèle '+m.sku+' ?':'Annuler le modèle '+m.sku+' ? Il ne sera plus proposé pour les nouveaux articles et achats. Les articles existants, stocks et ventes restent inchangés.'))return;
  if(await send({action:'productModelStatus',id:m.id,active,originalActive:m.active!==false},active?'Modèle réactivé.':'Modèle annulé. Retrouvez-le dans Modèles annulés.'))render();
  return;
 }
 if(act==='model-new'&&admin())return modelForm();
 if(act==='used-product-price'&&admin())return usedProductPriceForm((state.productRegister||[]).find(p=>p.id===id));
 if((act==='model-edit'||act==='model-copy')&&admin())return modelForm(modelChoices().find(m=>m.key===id));
 if(act==='model-use'&&admin()){if(!state.shopActive)return toast('Sélectionnez une boutique active.',true);const used=usedModelProduct(modelChoices().find(m=>m.key===id));return used?usedProductPriceForm(used):productForm(null,id);}
 if(act==='register-reference'&&admin())return referenceForm(registerData().find(p=>p.id===id));
 if(act==='register-adjust'&&admin())return stockAdjustmentForm(registerData().find(p=>p.id===id));
 if(act==='register-history'&&admin()){registerProduct=id;journalKind='all';journalFrom='';journalTo='';render();$('#journal-content')?.scrollIntoView({block:'start'});return;}
 if(act==='register-clear-history'&&admin()){registerProduct='';render();return;}
 if(act==='register-export'&&admin())return exportRegister();
 if(act==='dashboard-reports'&&admin()){reportShop=dashboardShop;reportFrom=dashboardPeriod==='today'?localDate():dashboardPeriod==='week'?localDate(new Date(Date.now()-6*86400000)):dashboardPeriod==='month'?localDate().slice(0,7)+'-01':'';reportTo=dashboardPeriod==='all'?'':localDate();reportCurrency='all';reportCashier='all';return go('reports');}
 if(act==='global-stock'&&admin()){networkShop='';networkQuery='';networkLevel='all';return go('globalStock');}
 if(act==='global-stock-shop'&&admin()){networkShop=id;networkQuery='';networkLevel='all';go('globalStock');$('#network-rows')?.scrollIntoView({block:'start'});return;}
 if(act==='cart-jump'){const target=$('.cart');if(target)target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});return;}
 if(act==='menu'){mobileOpen=!mobileOpen;return render();}
 if(act==='modal-close'){
  if($('#shop-form')?.dataset.transferDestination&&destinationDraft){const d=destinationDraft;destinationDraft=null;return transferForm(d.source,d.product,d.rows,d.note);}
  return closeModal();
 }
 if(act==='shop-new')return shopForm();
 if(act==='shop-edit')return shopForm(state.shops.find(sh=>sh.id===id));
 if(act==='shop-open')return switchShop(id,true);
 if(act==='shop-status'){const sh=state.shops.find(sh=>sh.id===id);if(sh&&confirm(sh.active?'Archiver cette boutique ? Les ventes et le stock restent conservés.':'Réactiver cette boutique ?')){if(await send({action:'shopStatus',id,active:!sh.active},'Boutique mise à jour.'))render();}return;}
 if(act==='transfer-new'&&admin())return transferForm();
 if(act==='transfer-add-destination'&&admin()){
  const rows=destinationRows(),f=$('#transfer-form');
  if(f&&rows.length<destinationOptions(f.elements.source.value).length){rows.push({shopId:'',quantity:''});renderDestinations(rows);}return;
 }
 if(act==='transfer-remove-destination'&&admin()){const rows=destinationRows();rows.splice(Number(btn.dataset.index),1);renderDestinations(rows);return;}
 if(act==='transfer-create-destination'&&admin()){
  const f=$('#transfer-form');if(!f)return;
  destinationDraft={source:f.elements.source.value,product:f.elements.product.value,rows:destinationRows(),note:f.elements.note.value};
  shopForm();$('#shop-form').dataset.transferDestination='true';return;
 }
 if(act==='transfer-product'&&admin())return transferForm(state.shopId,id);
 if(act==='transfer-network'&&admin())return transferForm(btn.dataset.source,id);
 if(act==='categories-manage'&&admin())return categoryManager();
 if(act==='product-prices'&&admin())return delegated()&&!can('cost')?usedProductPriceForm((state.productRegister||[]).find(p=>p.id===id)):priceForm(state.products.find(p=>p.id===id));
 if(act==='product-new'){if(!state.shopActive)return toast('Réactivez la boutique avant de modifier son stock.',true);return productForm();}
 if(act==='product-edit'){if(!state.shopActive)return toast('Réactivez la boutique avant de modifier son stock.',true);return productForm(state.products.find(p=>p.id===id));}
 if(act==='seller-password'&&admin()&&!isDemo){const c=state.team.find(x=>x.id===id);if(c)return sellerPasswordForm(c);return;}
 if(act==='cashier-new')return cashierForm();
 if(act==='cashier-edit')return cashierForm(state.team.find(c=>c.id===id));
 if(act==='product-status'){const p=state.products.find(p=>p.id===id);if(p&&confirm(p.active?'Archiver cet article ? Il ne sera plus disponible à la vente.':'Réactiver cet article ?')){if(await send({action:'productStatus',id,active:!p.active},'Article mis à jour.'))render();}return;}
 if(act==='cashier-status'){const c=state.team.find(c=>c.id===id);if(c&&confirm(c.active?'Désactiver ce compte de caisse ?':'Réactiver ce compte de caisse ?')){if(await send({action:'cashierStatus',id,active:!c.active},'Compte de caisse mis à jour.')){if(cashier===id)cashier='admin';render();}}return;}
 if(act==='category'){category=btn.dataset.category;$('#pos-products').innerHTML=posProducts();return;}
 if(act==='cart-add'){if(!state.shopActive)return toast('Cette boutique est archivée.',true);const p=state.products.find(p=>p.id===id&&p.active);if(!p)return;const items=currentCart();if(items.length&&items[0].p.currency!==p.currency)return toast('Effectuez des encaissements séparés pour chaque devise.',true);if(p.track&&(cart[id]||0)>=p.stock)return toast('Stock disponible atteint.',true);cart[id]=(cart[id]||0)+1;received='';return updateCart();}
 if(act==='cart-minus'){if(cart[id]>1)cart[id]--;else delete cart[id];received='';return updateCart();}
 if(act==='cart-remove'){delete cart[id];received='';return updateCart();}
 if(act==='cart-clear'){cart={};received='';return updateCart();}
 if(act==='payment'){payment=btn.dataset.mode;return updateCart();}
 if(act==='checkout'){const fresh=await syncPOS({required:true});if(!fresh.ok||fresh.changed)return;if(!state.shopActive)return toast('Cette boutique est archivée.',true);const items=currentCart();if(!items.length)return;const total=items.reduce((n,i)=>n+i.p.price*i.quantity,0),cur=items[0].p.currency;const money=payment==='Espèces'?(received===''?total:Math.round(Number(received)*(cur==='USD'?100:1))):total;if(!Number.isFinite(money)||money<total)return toast('Le montant reçu est insuffisant.',true);const data=await send({action:'sale',items:items.map(i=>({id:i.p.id,quantity:i.quantity,expectedPrice:i.p.price,currency:i.p.currency})),cashierId:cashier,expectedTotal:total,payment,received:money,note},'Vente encaissée.');if(data){cart={};received='';note='';render();showReceipt(state.sales.find(v=>v.id===data.saleId));}else await syncPOS({required:true});return;}
 if(act==='receipt')return showReceipt((page==='reports'?reportRows():page==='dashboard'&&admin()?dashboardSales():state.sales).find(v=>v.id===id));
 if(act==='expense-request')return requestForm('expense');
 if(act==='void-request')return requestForm('void',state.sales.find(v=>v.id===id));
 if(act==='review-request')return requestReviewForm(requestList().find(r=>r.id===id),btn.dataset.decision);
 if(act==='void'){if(confirm('Annuler cette vente ? Les articles suivis seront remis en stock.')){if(await send({action:'void',id},'Vente annulée, stock mis à jour.')){closeModal();render();}}return;}
 if(act==='print')return window.print();
 if(act==='export')return exportCSV();
 if(act==='report-reset'){reportFrom='';reportTo='';reportShop='all';reportCashier='all';reportCurrency='all';render();return;}
 if(act==='show-all-dates'){dateFrom='';dateTo='';render();return;}
});
document.addEventListener('input',e=>{const el=e.target;if(el.matches('#purchase-correction-form input[name=quantity],#purchase-correction-form input[name=unitCost]')){purchaseError();return purchaseCorrectionPreview();}if(el.matches('#purchase-form input[name=quantity],#purchase-form input[name=unitCost]'))return purchasePreview();if(el.id==='model-search'){modelQuery=el.value;$('#model-table').innerHTML=modelTable();return;}if(el.id==='register-search'){registerQuery=el.value;renderRegisterTables();return;}if(el.matches('#transfer-form input[name=allocation]'))return transferPreview();if(el.id==='network-search'){networkQuery=el.value;$('#network-rows').innerHTML=networkRows();return;}if(el.id==='product-search'){query=el.value;$('#pos-products').innerHTML=posProducts();}else if(el.id==='stock-search'){stockQuery=el.value;$('#stock-rows').innerHTML=stockRows();}else if(el.id==='sales-search'){salesQuery=el.value;$('#sales-table').innerHTML=salesTable(filteredSales());}else if(el.id==='received'){received=el.value;const items=currentCart();const total=items.reduce((n,i)=>n+i.p.price*i.quantity,0),cur=items[0]?.p.currency||'CDF';$('#change').textContent=fmt(Math.max(0,(received===''?total:Math.round(Number(received)*(cur==='USD'?100:1)))-total),cur);}});
document.addEventListener('change',e=>{const el=e.target;if(el.id==='model-status-filter'){modelStatus=el.value;$('#model-table').innerHTML=modelTable();return;}if(el.id==='used-product-shop'){usedProductShop=el.value;$('#model-table').innerHTML=modelTable();return;}if(el.id==='purchase-status-filter'){purchaseStatus=el.value;return render();}if(el.id==='purchase-shop-filter'){purchaseShop=el.value;return render();}if(el.id==='purchase-destination'){const f=$('#purchase-form');f.elements.article.innerHTML=purchaseOptions(el.value);return syncPurchaseArticle();}if(el.id==='purchase-article')return syncPurchaseArticle();if(el.id==='product-model-select')return fillProductModel(el.value);if(el.id==='model-currency'){const f=$('#model-form'),step=el.value==='USD'?'0.01':'1';f.elements.cost.step=step;f.elements.price.step=step;f.elements.price.min=step;return;}if(el.id==='transfer-source')return transferForm(el.value,'',null,$('#transfer-form').elements.note.value);if(el.id==='transfer-product')return transferForm($('#transfer-source').value,el.value,destinationRows().map(r=>({...r,quantity:''})),$('#transfer-form').elements.note.value);if(el.matches('#transfer-form select[name=destination]'))return renderDestinations(destinationRows());if(el.id==='network-shop'){networkShop=el.value;return render();}if(el.id==='network-level'){networkLevel=el.value;return render();}if(el.id==='product-category'){
 const box=$('#product-new-category'),input=box.querySelector('input'),isNew=el.value==='new';box.hidden=!isNew;input.disabled=!isNew;if(isNew)input.focus();return;
 }switch(el.id){case'shop-select':switchShop(el.value);return;case'register-shop':registerShop=el.value;registerProduct='';break;case'register-category':registerCategory=el.value;registerProduct='';break;case'register-reference-filter':registerReference=el.value;registerProduct='';break;case'journal-kind':journalKind=el.value;break;case'journal-from':journalFrom=el.value;break;case'journal-to':journalTo=el.value;break;case'cashier-select':cashier=el.value;return;case'chart-currency':chartCurrency=el.value;break;case'dashboard-shop':dashboardShop=el.value;break;case'dashboard-period':dashboardPeriod=el.value;break;case'stock-filter':stockFilter=el.value;break;case'stock-category':stockCategory=el.value;break;case'date-from':dateFrom=el.value;break;case'date-to':dateTo=el.value;break;case'sales-cashier':salesCashier=el.value;break;case'sales-status':salesStatus=el.value;break;case'report-shop':reportShop=el.value;break;case'report-from':reportFrom=el.value;break;case'report-to':reportTo=el.value;break;case'report-cashier':reportCashier=el.value;break;case'report-currency':reportCurrency=el.value;break;case'request-filter':requestFilter=el.value;break;default:return;}render();});
document.addEventListener('submit',async e=>{const f=e.target;
if(f.id==='history-archive-form'){e.preventDefault();if(busy||!admin())return;
 const confirmation=f.elements.confirmation.value.trim();
 if(confirmation!=='ARCHIVER')return toast('Saisissez ARCHIVER pour confirmer.',true);
 if(await send({action:'historyArchive',confirmation,originalArchiveCount:(state.historyArchives||[]).length,expectedCounts:state.historyCounts},'Historiques archivés. Nouvelle période ouverte.')){closeModal();cart={};received='';note='';page='dashboard';dashboardPeriod='all';dashboardShop='all';render();}return;}

 if(f.id==='purchase-correction-form'){
  e.preventDefault();if(busy)return purchaseError('Une opération est déjà en cours. Patientez.');
  purchaseError();
  const p=(state.purchases||[]).find(x=>x.id===f.dataset.id),d=Object.fromEntries(new FormData(f).entries()),cancel=f.dataset.cancel==='yes';
  if(!p||p.status==='cancelled')return purchaseError('Achat introuvable ou déjà annulé.');
  if(!d.reason.trim()){f.elements.reason.focus();return purchaseError('Indiquez le motif de la correction.');}
  const quantity=Number(d.quantity),cost=Number(d.unitCost)*(p.currency==='USD'?100:1);
  if(!cancel&&(!Number.isInteger(quantity)||quantity<1||quantity>1000000)){f.elements.quantity.focus();return purchaseError('Saisissez une quantité entière entre 1 et 1 000 000.');}
  if(!cancel&&(!Number.isFinite(cost)||cost<=0||cost>1000000000||Math.abs(cost-Math.round(cost))>0.00001)){f.elements.unitCost.focus();return purchaseError('Saisissez un prix unitaire valide dans la devise de l’achat.');}
  const button=f.querySelector('button[type=submit]'),label=button.textContent;button.disabled=true;button.textContent='Enregistrement…';
  try{
   if(!await verifyPurchaseSession()||!f.isConnected)return;
   const body={action:cancel?'stockPurchaseCancel':'stockPurchaseEdit',id:p.id,originalRevision:Number(f.dataset.revision),reason:d.reason,...(!cancel?{quantity,unitCost:Math.round(cost),supplier:d.supplier,invoice:d.invoice,note:d.note,updateCost:d.updateCost==='on'}:{})};
   if(await send(body,cancel?'Achat annulé et stock corrigé.':'Achat modifié et stock corrigé.',purchaseError)){closeModal();purchaseStatus='all';go('purchases');}
  }finally{button.disabled=false;button.textContent=label;}return;
 }
 if(f.id==='purchase-form'){
  e.preventDefault();if(busy)return purchaseError('Une opération est déjà en cours. Patientez.');
  purchaseError();
  const d=Object.fromEntries(new FormData(f).entries()),m=purchaseChoices(d.targetShopId).find(x=>x.key===d.article);
  if(!m){f.elements.article.focus();return purchaseError('Sélectionnez un article ou un modèle.');}
  const factor=m.currency==='USD'?100:1,unitCost=Number(d.unitCost)*factor,quantity=Number(d.quantity);
  if(!Number.isInteger(quantity)||quantity<1||quantity>1000000){f.elements.quantity.focus();return purchaseError('Saisissez une quantité entière entre 1 et 1 000 000.');}
  if(!Number.isFinite(unitCost)||unitCost<=0||unitCost>1000000000||Math.abs(unitCost-Math.round(unitCost))>0.00001){f.elements.unitCost.focus();return purchaseError('Saisissez un prix d’achat unitaire valide et supérieur à zéro ('+(m.currency==='USD'?'USD, deux décimales au maximum':'FC, nombre entier')+').');}
  const button=f.querySelector('button[type=submit]');button.disabled=true;button.textContent='Vérification et enregistrement…';
  try{
   if(!await verifyPurchaseSession()||!f.isConnected)return;
   if(await send({action:'stockPurchase',operationId:f.dataset.operation,targetShopId:d.targetShopId,productId:m.kind==='article'?m.id:'',modelId:m.kind==='model'?m.id:'',quantity,unitCost:Math.round(unitCost),currency:m.currency,supplier:d.supplier,invoice:d.invoice,note:d.note,updateCost:d.updateCost==='on'},'Achat enregistré et stock augmenté.',purchaseError)){closeModal();purchaseShop='all';go('purchases');}
  }finally{button.disabled=false;button.textContent='Enregistrer l’achat';}return;
 }
 if(f.id==='model-form'){
  e.preventDefault();if(busy||!admin())return;
  const d=Object.fromEntries(new FormData(f).entries()),factor=d.currency==='USD'?100:1,price=Number(d.price)*factor,cost=d.cost===''?null:Number(d.cost)*factor;
  if(!Number.isFinite(price)||price<=0||Math.abs(price-Math.round(price))>0.00001||(cost!==null&&(!Number.isFinite(cost)||cost<0||Math.abs(cost-Math.round(cost))>0.00001)))return toast('Vérifiez les prix et la devise.',true);
  if(await send({...d,id:f.dataset.id,action:'productModel',price:Math.round(price),cost:cost===null?null:Math.round(cost),applyCatalog:d.applyCatalog==='on'},d.applyCatalog==='on'?'Modèle enregistré et articles synchronisés en caisse.':'Modèle enregistré.')){closeModal();render();}return;
 }

 if(f.id==='reference-form'){
  e.preventDefault();if(busy||!admin())return;
  if(await send({action:'productReference',id:f.dataset.id,targetShopId:f.dataset.shop,originalSku:f.dataset.sku,sku:f.elements.sku.value},'Référence enregistrée.')){closeModal();render();}return;
 }
 if(f.id==='stock-adjustment-form'){
  e.preventDefault();if(busy||!admin())return;
  const d=Object.fromEntries(new FormData(f).entries()),q=Number(d.quantity);
  if(!Number.isInteger(q)||q<1)return toast('Quantité invalide.',true);
  if(!confirm('Confirmer ce mouvement de stock ?'))return;
  if(await send({action:'stockAdjustment',id:f.dataset.id,targetShopId:f.dataset.shop,originalStock:Number(f.dataset.stock),direction:d.direction,quantity:q,reason:d.reason,reference:d.reference},'Mouvement enregistré.')){closeModal();render();}return;
 }

 if(f.id==='used-price-form'){
  e.preventDefault();if(busy||!admin())return;
  const error=message=>{const el=$('#used-price-error');if(el){el.textContent=message;el.hidden=!message;}};
  const d=Object.fromEntries(new FormData(f).entries()),factor=f.dataset.currency==='USD'?100:1,price=Number(d.price)*factor;
  if(!Number.isFinite(price)||price<=0||price>1000000000||Math.abs(price-Math.round(price))>0.00001){f.elements.price.focus();return error('Saisissez un prix de vente valide et supérieur à zéro.');}
  error('');
  const button=f.querySelector('button[type=submit]');button.disabled=true;
  try{if(await send({action:'productSalePrice',id:f.dataset.id,targetShopId:f.dataset.shop,currency:f.dataset.currency,originalPrice:Number(f.dataset.price),price:Math.round(price),applyNetwork:d.applyNetwork==='on'},'Prix de vente enregistré. Les caisses sont actualisées automatiquement.',error)){closeModal();render();}}
  finally{button.disabled=false;}return;
 }
 if(f.id==='price-form'){
  e.preventDefault();if(busy||!admin())return;
  const d=Object.fromEntries(new FormData(f).entries()),factor=f.dataset.currency==='USD'?100:1,price=Number(d.price)*factor,cost=d.cost===''?null:Number(d.cost)*factor;
  if(!Number.isFinite(price)||price<=0||Math.abs(price-Math.round(price))>0.00001||(cost!==null&&(!Number.isFinite(cost)||cost<0||Math.abs(cost-Math.round(cost))>0.00001)))return toast('Vérifiez les montants et la devise.',true);
  if(await send({action:'productPrices',id:f.dataset.id,currency:f.dataset.currency,originalPrice:Number(f.dataset.price),originalCost:f.dataset.cost===''?null:Number(f.dataset.cost),price:Math.round(price),cost:cost===null?null:Math.round(cost),applyNetwork:d.applyNetwork==='on'},'Prix enregistrés. Les caisses seront actualisées.')){closeModal();render();}
  return;
 }

 if(f.id==='transfer-form'){
  e.preventDefault();if(busy||!admin())return;
  const allocations=destinationRows().map(r=>({shopId:r.shopId,quantity:Number(r.quantity)}));
  if(!transferPreview())return toast('Sélectionnez les destinations et vérifiez les quantités.',true);
  if(!confirm('Confirmer ce mouvement de stock ? Les quantités seront déduites et ajoutées immédiatement.'))return;
  if(await send({action:'stockTransfer',fromShopId:f.elements.source.value,productId:f.elements.product.value,operationId:f.dataset.operation,allocations,note:f.elements.note.value},'Transfert de stock enregistré.')){closeModal();page='transfers';render();}
  return;
 }

if(f.id==='request-form'){
 e.preventDefault();if(busy||admin())return;
 const fields=Object.fromEntries(new FormData(f).entries()),kind=f.dataset.kind;
 const body={action:'requestCreate',kind,reason:fields.reason};
 if(kind==='void')body.saleId=f.dataset.sale;
 else{const n=Number(fields.amount)*(fields.currency==='USD'?100:1);if(!Number.isFinite(n)||n<=0||Math.abs(n-Math.round(n))>0.00001)return toast('Vérifiez le montant et la devise.',true);body.amount=Math.round(n);body.currency=fields.currency;}
 if(await send(body,'Demande envoyée à l’administrateur.')){closeModal();requestFilter='all';go('requests');}
 return;
}
if(f.id==='review-form'){
 e.preventDefault();if(busy||!admin())return;
 const data=Object.fromEntries(new FormData(f).entries());
 if(await send({action:'requestReview',id:f.dataset.id,requestShopId:f.dataset.shop,decision:f.dataset.decision,note:data.note},f.dataset.decision==='approved'?'Demande approuvée.':'Demande refusée.')){closeModal();render();}
 return;
}
if(f.id==='category-form'){
 e.preventDefault();if(busy||!admin())return;
 const name=new FormData(f).get('name');
 if(await send({action:'category',name},'Catégorie créée.')){render();categoryManager();}
 return;
}
if(f.id==='seller-password-form'){
 e.preventDefault();if(busy||isDemo||!admin())return;
 const data=Object.fromEntries(new FormData(f).entries());
 if(data.password!==data.confirmPassword)return toast('Les mots de passe ne correspondent pas.',true);
 busy=true;
 try{await authPost('seller-password',{sellerId:f.dataset.id,password:data.password});f.reset();busy=false;closeModal();toast('Mot de passe utilisateur enregistré.');}
 catch(err){toast(err.message,true);}finally{busy=false;}return;
}
if(['forgot-form','reset-form','change-password-form'].includes(f.id)){
 e.preventDefault();if(busy||isDemo)return;
 const data=Object.fromEntries(new FormData(f).entries());
 if(f.id!=='forgot-form'&&data.password!==data.confirmPassword)return toast('Les mots de passe ne correspondent pas.',true);
 busy=true;
 try{
  if(f.id==='forgot-form'){
   const r=await authPost('forgot-password',{email:data.email});
   f.reset();toast(r.message);
  }else{
   if(f.id==='reset-form')await authPost('reset-password',{token:resetToken,password:data.password});
   else await authPost('change-password',{currentPassword:data.currentPassword,password:data.password});
   f.reset();resetToken='';state=null;cart={};page='dashboard';showLogin('Mot de passe modifié. Connectez-vous avec le nouveau mot de passe.');toast('Mot de passe modifié.');
  }
 }catch(err){toast(err.message,true);}finally{busy=false;}return;
}
if(f.id==='cashier-form'){
 e.preventDefault();if(busy||!owner())return;
 const fields=new FormData(f),data=Object.fromEntries(fields.entries()),shopIds=fields.getAll('shopIds');
 if(!shopIds.length)return toast('Attribuez au moins une boutique.',true);
 const withLogin=!isDemo&&fields.has('password');
 if(withLogin){
  if(!data.email?.trim())return toast('Renseignez une adresse e-mail de connexion.',true);
  if(typeof data.password!=='string'||data.password.length<15||data.password.length>128)return toast('Choisissez un mot de passe de 15 à 128 caractères.',true);
  if(data.password!==data.confirmPassword)return toast('Les mots de passe ne correspondent pas.',true);
  if(!state.shops.some(sh=>sh.active&&shopIds.includes(sh.id)))return toast('Attribuez une boutique active à ce compte de caisse.',true);
 }
 // Password is sent only to the authentication endpoint, never to the business store.
 const saved=await send({action:'cashier',id:f.dataset.id,name:data.name,email:data.email,shopIds,accountRole:data.accountRole||'cashier',permissions:fields.getAll('permissions')},withLogin?null:'Informations enregistrées.');
 if(!saved)return;
 closeModal();page='cashiers';render();
 if(!withLogin)return;
 const seller=state.team.find(c=>c.active&&c.email.toLowerCase()===data.email.trim().toLowerCase());
 if(!seller)return toast('Profil enregistré. Définissez son mot de passe depuis la liste.',true);
 busy=true;
 try{await authPost('seller-password',{sellerId:seller.id,password:data.password});f.reset();toast('Compte de caisse et mot de passe enregistrés.');}
 catch(err){toast('Profil enregistré, mais mot de passe non enregistré : '+err.message,true);sellerPasswordForm(seller);}
 finally{busy=false;}
 return;
}
if(f.id==='login-form'){e.preventDefault();if(busy||isDemo)return;busy=true;const data=Object.fromEntries(new FormData(f).entries());try{await authPost('login',data);f.reset();state=null;page='dashboard';}catch(err){toast(err.message,true);return;}finally{busy=false;}await load();return;}if(!['product-form','settings-form','shop-form'].includes(f.id))return;e.preventDefault();if(busy)return;const data=Object.fromEntries(new FormData(f).entries());let body;if(f.id==='product-form'){const choice=data.categoryChoice,selected=choice==='new'?(data.newCategory||'').trim():(choice?.startsWith('cat:')?choice.slice(4):'');if(!selected)return toast('Sélectionnez ou créez une catégorie.',true);data.category=selected;delete data.categoryChoice;delete data.newCategory;const factor=data.currency==='USD'?100:1;const price=Number(data.price)*factor;const cost=data.cost===''?null:Number(data.cost)*factor;if(!Number.isFinite(price)||price<=0||Math.abs(price-Math.round(price))>0.00001||(cost!==null&&Math.abs(cost-Math.round(cost))>0.00001))return toast('Vérifiez les montants et la devise.',true);body={...data,id:f.dataset.id,action:'product',...(f.dataset.id?{originalStock:Number(f.dataset.originalStock),originalPrice:Number(f.dataset.originalPrice),originalCost:f.dataset.originalCost===''?null:Number(f.dataset.originalCost)}:{}),price:Math.round(price),cost:cost===null?null:Math.round(cost),stock:Number(data.stock),alert:Number(data.alert),track:data.track==='on'};}else if(f.id==='shop-form'){if(!f.dataset.id&&Object.keys(cart).length&&!confirm('Créer une boutique et vider le panier actuel ?'))return;body={...data,id:f.dataset.id,action:'shop'};}else body={action:'settings',name:data.name};if(await send(body,'Informations enregistrées.')){closeModal();if(f.id==='shop-form'&&f.dataset.transferDestination&&destinationDraft){const d=destinationDraft;destinationDraft=null;const rows=d.rows.filter(r=>r.shopId);rows.push({shopId:state.shopId,quantity:''});page='transfers';render();return transferForm(d.source,d.product,rows,d.note);}if(f.id==='shop-form')page='shops';render();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
if(!isDemo&&/^#reset=[0-9a-f]{64}$/.test(location.hash)){resetToken=location.hash.slice(7);history.replaceState(null,'',location.pathname+location.search);passwordScreen(true);}else load();

