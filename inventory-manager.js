/* 050X.05F: recorded inventory & wallet. Rules remain in catalog/engine; custom stats are table notes. */
(()=>{
'use strict';
const E=(t,s)=>{const e=document.createElement(t);if(s!=null)e.textContent=s;return e;};
const MAX=1000000000;
const copy=x=>JSON.parse(JSON.stringify(x));
const label=x=>typeof x==='string'?x:x?.name||'Unnamed item';
const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
function currency(row){
 const saved=row.custom_data?.inventory_wallet_v1;
 if(int(saved?.cp,0,MAX))return {cp:saved.cp,cashIndexes:[]};
 const cashIndexes=[];let cp=0;
 (row.inventory||[]).forEach((x,i)=>{const match=label(x).match(/^(\d+) GP$/i);if(match&&typeof x==='object'&&/starting funds/i.test(x.description||'')&&int(Number(match[1])*100,0,MAX)){cp+=Number(match[1])*100;cashIndexes.push(i);}});
 if(!int(cp,0,MAX))throw Error('Starting funds exceed wallet bounds.');
 return {cp,cashIndexes};
}
function transition(row,op){
 const wallet=currency(row),inventory=copy(row.inventory||[]).filter((_,i)=>!wallet.cashIndexes.includes(i)),templates=copy(row.custom_data?.inventory_homebrew_v1||[]);let cp=wallet.cp;
 if(op.kind==='wallet'){if(!int(op.cp,0,MAX))throw Error('Enter a valid nonnegative copper amount.');cp=op.cp;}
 else if(op.kind==='remove'||op.kind==='edit'){const index=op.index-wallet.cashIndexes.filter(i=>i<op.index).length;if(!int(index,0,inventory.length-1)||wallet.cashIndexes.includes(op.index))throw Error('Item no longer available.');if(op.kind==='remove')inventory.splice(index,1);else inventory[index]=sanitize(op.item,inventory[index]);}
 else if(op.kind==='add'||op.kind==='buy'){const item=sanitize(op.item);if(inventory.length>=200)throw Error('Inventory limit reached.');if(op.kind==='buy'){if(!int(op.price,0,MAX)||op.price*item.quantity>cp)throw Error('Insufficient funds or invalid confirmed unit price.');cp-=op.price*item.quantity;}inventory.push(item);if(op.template){if(templates.length>=100)throw Error('Homebrew draft limit reached.');templates.push({id:item.homebrew_id,name:item.name,description:item.description,stats_note:item.stats_note||''});}}
 else throw Error('Unknown inventory operation.');
 if(JSON.stringify(inventory).length>150000)throw Error('Inventory is too large.');
 const custom_data={...row.custom_data,inventory_wallet_v1:{cp},...(op.template?{inventory_homebrew_v1:templates}:{})};if(row.custom_data?.session_ready_050x05&&window.ChroniclerSessionReady&&['remove','edit'].includes(op.kind)){const next=window.ChroniclerSessionReady.loadout({...row,inventory});if(!Array.isArray(row.custom_data.session_ready_050x05.weapons))delete next.weapons;custom_data.session_ready_050x05=next;}return {inventory,custom_data};
}
function sanitize(x,old){
 const name=String(x.name||'').trim(),description=String(x.description||''),stats=String(x.stats_note||''),quantity=Number(x.quantity??1);
 if(!name||name.length>200||description.length>6000||stats.length>2000||!int(quantity,1,999))throw Error('Enter a name, quantity 1–999, and bounded item notes.');
 const key=old&&typeof old==='object'?old.key:x.key;
 const h=old&&typeof old==='object'?old.homebrew_id:x.homebrew_id;
 return {...(old&&typeof old==='object'?old:{}),name,quantity,description,...(typeof key==='string'&&key.length<=200?{key}:{}),stats_note:stats,...(x.custom_item||old?.custom_item?{custom_item:true}:{}),...(typeof h==='string'&&h.length<=100?{homebrew_id:h}:{})};
}
function format(cp){return [Math.floor(cp/100)+' gp',Math.floor(cp%100/10)+' sp',cp%10+' cp'].join(' · ');}
function priceCP(value){const m=String(value||'').trim().match(/^(\d+)\s*(CP|SP|EP|GP|PP)$/i);if(!m)return null;const n=Number(m[1])*({cp:1,sp:10,ep:50,gp:100,pp:1000})[m[2].toLowerCase()];return int(n,0,MAX)?n:null;}
const categories=['Weapons','Armor & shields','Tools','Adventuring gear','Consumables','Magic items','Other equipment','Custom items'];
function equipmentCategory(x){if(x.custom_item||x.homebrew_id)return 'Custom items';if(categories.includes(x.category))return x.category;const kind=String(x.gear?.kind||x.kind||x.item_type||x.equipment_category||x.category||'').toLowerCase();if(/weapon/.test(kind))return 'Weapons';if(/armor|armour|shield/.test(kind))return 'Armor & shields';if(/tool|kit|instrument/.test(kind))return 'Tools';if(/potion|consumable|food|ammunition/.test(kind))return 'Consumables';if(/magic|wondrous/.test(kind))return 'Magic items';const name=String(x.name||'');if(/\b(?:rations?|arrows?|bolts?|potions?|torches?)\b/i.test(name))return 'Consumables';if(/adventuring|gear/.test(kind))return 'Adventuring gear';return 'Other equipment';}
function coinAmount(gp,sp,cp){const v=[gp,sp,cp].map(x=>String(x).trim()===''?0:Number(x));if(!v.every(n=>int(n,0,MAX)))throw Error('Enter whole, nonnegative coin amounts.');const total=v[0]*100+v[1]*10+v[2];if(!int(total,0,MAX))throw Error('Coin amount is too large.');return total;}
async function catalog(api,row){
 const edition=row.system_version_id==='22334a25-51bb-4c58-9d0e-e50c57320c3f'?'2014':row.system_version_id==='a1ce80e7-adfb-453e-87d4-4a786a77582b'?'2024':null;
 if(!edition)return [];
 const books=row.custom_data?.integrated_050x03?.books||['srd'];
 const list=books.includes('srd')?(window.ChroniclerSessionReady?.catalog()||[]).filter(x=>x.id.startsWith('srd'+edition+':')):[];
 if(edition==='2024'&&books.includes('srd')){const reply=await api('rpc/chronicler_inventory_catalog','POST',{});if(reply?.success&&Array.isArray(reply.items))for(const x of reply.items){const d=x.data||{},same=list.find(y=>y.name.toLowerCase()===x.name.toLowerCase());const cost=priceCP(d.cost_text||d.cost_line||d.price_text||d.cost);if(same){same.price_cp=cost;continue;}list.push({id:'srd2024:'+x.key,name:x.name,creator_summary:d.description_text||d.summary||d.description||'',price_cp:cost,equipment_category:d.equipment_category||d.category||d.item_type||x.subcategory||''});}else throw Error('Equipment registry unavailable.');}
 if(edition==='2024'&&books.includes('originals')){const records=await window.ChroniclerPlaytest.catalog(api);list.push(...records.filter(x=>x.category==='equipment'&&x.review_state!=='conflicting_source'&&x.name_status!=='unresolved_name'));}
 return list.map(x=>({key:x.id,name:x.name,description:x.creator_rule_text||x.rule_text||x.creator_summary||'',summary:x.creator_summary||'',category:equipmentCategory(x),price_cp:x.price_cp??priceCP(x.cost_text||x.price_text||x.cost)}));
}
function mount({panel,row,api,save,readonly,personal,templates=[],autoSave,uiState={}}){
 const root=E('div');root.className='ph-inventory';panel.append(root);
 let view=uiState.view||'owned',records=uiState.records||[],loaded=!!uiState.records,loading=false,query=uiState.query||'';const wallet=currency(row),gearAPI=window.ChroniclerSessionReady,loadout=autoSave&&gearAPI?gearAPI.loadout(row):null,ownedGear=loadout?new Map(gearAPI.gearItems(row).map(x=>[x.id,x])):new Map();
 function money(cp){if(!int(cp,0,MAX))return '';const pieces=[];if(cp>=100)pieces.push(Math.floor(cp/100)+' gp');if(Math.floor(cp%100/10))pieces.push(Math.floor(cp%100/10)+' sp');if(cp%10||!pieces.length)pieces.push(cp%10+' cp');return pieces.join(' ');}

 const status=E('small');status.setAttribute('role','status');
 const btn=(name,fn)=>{const x=E('button',name);x.type='button';x.onclick=fn;return x;};
 const input=(box,name,val='',type='text')=>{const l=E('label',name),i=E(type==='textarea'?'textarea':'input');if(type!=='textarea')i.type=type;i.value=val;l.append(i);box.append(l);return i;};
 const commit=op=>{try{if(readonly)return;save(transition(row,op));}catch(e){status.textContent=e.message;}};
 const head=E('div');head.className='ph-wallet';const coinRow=E('div');coinRow.className='ph-coins';coinRow.setAttribute('aria-label','Wallet balance');for(const [n,v] of [['Gold',Math.floor(wallet.cp/100)],['Silver',Math.floor(wallet.cp%100/10)],['Copper',wallet.cp%10]]){const c=E('span');c.className='ph-coin';c.dataset.coin=n.toLowerCase();c.append(E('strong',String(v)),E('small',n));coinRow.append(c);}head.append(coinRow);
 if(!readonly){const d=E('details');d.className='ph-money-controls';d.append(E('summary','Manage coins'));const fields=E('div');fields.className='ph-coin-inputs';const g=input(fields,'Gold',0,'number'),si=input(fields,'Silver',0,'number'),c=input(fields,'Copper',0,'number');for(const f of [g,si,c]){f.min=0;f.step=1;f.max=MAX;}const operation=mode=>{try{const amt=coinAmount(g.value,si.value,c.value),next=mode==='add'?wallet.cp+amt:mode==='spend'?wallet.cp-amt:amt;if(!int(next,0,MAX))throw Error(next<0?'Not enough coins.':'Balance is too large.');commit({kind:'wallet',cp:next});}catch(e){status.textContent=e.message;}};d.append(fields,btn('Receive coins',()=>operation('add')),btn('Spend coins',()=>operation('spend')),btn('Set balance',()=>{if(confirm('Replace your current coin balance with these amounts?'))operation('set')}));head.append(d);}root.append(head,status);
 async function loadCatalog(){if(loaded||loading)return;loading=true;status.textContent='Loading catalog details…';try{if(!uiState.catalogPromise)uiState.catalogPromise=catalog(api,row);records=await uiState.catalogPromise;uiState.records=records;loaded=true;status.textContent='';}catch(e){delete uiState.catalogPromise;status.textContent='Catalog details unavailable · owned items remain usable.';}finally{loading=false;draw();}}
 const tabs=E('div');tabs.className='cw-action-filter-group';const stash=btn('Your stash',()=>{view='owned';uiState.view=view;draw();}),shop=btn('Find equipment',()=>{view='available';uiState.view=view;draw();loadCatalog();});tabs.append(stash,shop);root.append(tabs);
 const search=E('input');search.type='search';search.placeholder='Search equipment';search.setAttribute('aria-label','Search equipment');search.value=query;search.oninput=()=>{query=search.value.toLowerCase();uiState.query=query;draw();};root.append(search);const filter=E('select');filter.setAttribute('aria-label','Equipment category');for(const cat of ['All categories',...categories]){const o=E('option',cat);o.value=cat;filter.append(o);}filter.value=uiState.category||'All categories';filter.onchange=()=>{uiState.category=filter.value;draw();};root.append(filter);
 const editor=E('div'),list=E('div');list.className='cw-action-list';root.append(editor,list);
 const edit=(base,index=null,buy=false,custom=false)=>{
  editor.replaceChildren();const title=E('h4',index!=null?'Edit item':buy?'Buy equipment':'Add equipment');editor.append(title);
  const name=input(editor,'Name',label(base)),q=input(editor,'Quantity',base.quantity||1,'number'),desc=input(editor,'Description',base.description||'','textarea'),notes=input(editor,'Quick stats / notes (table use)',base.stats_note||'','textarea');
  if(base.key)editor.append(E('small','Catalog key retained; changing notes does not change automated combat rules.'));
  const price=buy?input(editor,'Confirmed unit price (copper)',base.price_cp??'', 'number'):null;
  let template=null;if(custom&&personal&&index==null){const l=E('label','Keep a reusable draft in My Homebrew');template=E('input');template.type='checkbox';template.checked=true;l.append(template);editor.append(l);}
  editor.append(btn(buy?'Confirm purchase':index!=null?'Save changes':'Add to stash',()=>{if(buy&&price.value.trim()===''){status.textContent='Enter the confirmed unit price.';return;}const id=template?.checked?'item-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)):null;commit({kind:index!=null?'edit':buy?'buy':'add',index,item:{...base,name:name.value,quantity:Number(q.value),description:desc.value,stats_note:notes.value,custom_item:custom||base.custom_item,...(id?{homebrew_id:id}:{})},price:price?Number(price.value):undefined,template:!!id});}),btn('Cancel',()=>editor.replaceChildren()));
 };
 if(!readonly)tabs.append(btn('+ Custom item',()=>edit({name:'',custom_item:true},null,false,true)));
 function draw(){
  stash.setAttribute('aria-pressed',String(view==='owned'));shop.setAttribute('aria-pressed',String(view==='available'));list.replaceChildren();
  const arr=view==='owned'?(row.inventory||[]).map((x,i)=>({x:typeof x==='string'?{name:x}:x,i})).filter(({i})=>!wallet.cashIndexes.includes(i)):[...records,...templates.map(x=>({...x,homebrew_id:x.id,custom_item:true}))].map(x=>({x}));
  const categoryOf=x=>equipmentCategory(ownedGear.get(x.key)||records.find(y=>y.key===x.key)||x);const matches=arr.filter(({x})=>(label(x)+' '+(x.description||'')).toLowerCase().includes(query)&&(filter.value==='All categories'||categoryOf(x)===filter.value));if(view==='available')matches.sort((a,b)=>categories.indexOf(categoryOf(a.x))-categories.indexOf(categoryOf(b.x))||label(a.x).localeCompare(label(b.x)));let last=null;for(const {x,i} of matches){if(view==='available'&&categoryOf(x)!==last){last=categoryOf(x);const h=E('h4',last);h.className='ph-equipment-category';list.append(h);}

   if(view==='owned'){
    const entry=E('div');entry.className='ph-item-row';const gear=ownedGear.get(x.key),catalogRecord=records.find(y=>y.key===x.key),price=Number.isInteger(catalogRecord?.price_cp)?catalogRecord.price_cp:null;
    if(gear){
     const kind=gear.gear.kind,equipped=kind==='weapon'?loadout.weapons.includes(x.key):loadout[kind]===x.key;
     const lab=E('label'),check=E('input');lab.className='ph-equip-check';check.type='checkbox';check.checked=equipped;check.disabled=!!readonly;check.setAttribute('aria-label',(equipped?'Unequip ':'Equip ')+label(x));lab.append(check,E('span',equipped?'Equipped':'Equip'));entry.append(lab);
     check.onchange=()=>{const requested=check.checked;check.checked=equipped;if(readonly)return;try{autoSave(gearAPI.equipDelta(row,x.key,requested));}catch(e){status.textContent=e.message;}};
    }else{const kind=E('small','In stash');kind.className='ph-item-stash';entry.append(kind);}
    const d=E('details');d.className='ph-item-details';const sum=E('summary'),info=E('div');info.className='ph-item-info';info.append(E('strong',label(x)));const summary=gear?.creator_summary||catalogRecord?.summary||x.stats_note||x.description||'';if(summary)info.append(E('small',String(summary).replace(/\s+/g,' ').slice(0,180)));if(gear?.gear.kind==='shield'){const t=gearAPI.shieldTraining(row),training=E('small',t===true?'Trained · +2 AC when equipped':t===false?'Not trained · review equipment training above':'Training unconfirmed · review equipment training above');training.className='hw-shield-training';info.append(training);}sum.append(info);d.append(sum);
    if(x.description)d.append(E('p',x.description));if(x.stats_note)d.append(E('p',x.stats_note));if(catalogRecord?.description&&catalogRecord.description!==x.description)d.append(E('p',catalogRecord.description));if(!gear&&x.key)d.append(E('small','Recorded item. Resolve usage and special effects at the table; no automatic use pool.'));
    if(!readonly)d.append(btn('Edit',()=>edit(x,i,false,!!x.custom_item)),btn('Remove',()=>{if(confirm('Remove '+label(x)+' from your stash?'))commit({kind:'remove',index:i});}));
    const qty=E('div');qty.className='ph-item-quantity';qty.append(E('strong','×'+(x.quantity||1)));if(price!=null)qty.append(E('small',money(price)+' each'));entry.append(d,qty);list.append(entry);
   }else{
    const d=E('details');d.className='cw-action-row cw-compact-choice';const sum=E('summary'),info=E('span');info.className='cw-action-label';info.append(E('strong',label(x)));if(x.summary)info.append(E('small',x.summary));sum.append(E('span','◆'),info,E('small',x.custom_item?'Homebrew':x.price_cp!=null?money(x.price_cp):''));d.append(sum);if(x.description)d.append(E('p',x.description));if(x.stats_note)d.append(E('p',x.stats_note));if(!readonly)d.append(btn('Add',()=>edit(x)),btn('Buy',()=>edit(x,null,true)));list.append(d);
   }
  }if(!list.children.length)list.append(E('small',view==='available'&&!loaded?'Load the equipment catalog to browse.':'No matching equipment.'));
 }draw();if(view==='available'||(row.inventory||[]).some(x=>x?.key))loadCatalog();if(readonly)root.append(E('small','Read-only character.'));
}
window.ChroniclerInventory=Object.freeze({currency,transition,format,catalog,mount,priceCP,coinAmount,equipmentCategory});
})();
