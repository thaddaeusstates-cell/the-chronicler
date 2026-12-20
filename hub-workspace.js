/* 050X.05J-A — scoped, device-local presentation preferences. No rule or server writes. */
((root)=>{
'use strict';
const copy=v=>JSON.parse(JSON.stringify(v));
const sizes=['small','normal','wide'];
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-');
const defaults=(integrated,edition,special=[])=>{
 const companion=special.includes('Schematics')?'Companions':'Defenses', combat=edition?['Actions','Abilities',companion,'Skills']:['Actions','Abilities','Defenses','Skills'];
 const result={Combat:[{id:'field',name:'1',modules:combat,medallions:['hp','ac','initiative','proficiency','speed','rest','conditions']},{id:'attacks',name:'2',modules:['Actions','Defenses','Abilities'],medallions:['hp','ac','initiative','proficiency','speed','rest','conditions']},{id:'allies',name:'3',modules:['Actions','Companions','Abilities'],medallions:['hp','ac','initiative','speed','conditions','rest']}],Exploration:[{id:'field',name:'1',modules:['Skills','Senses','Inventory'],medallions:['hp','speed','skill:perception','skill:survival','conditions','rest']}],Roleplay:[{id:'social',name:'1',modules:['Background','Relationships','Notes'],medallions:['hp','ability:cha','skill:insight','skill:persuasion','skill:deception','conditions']}],Character:[{id:'overview',name:'1',modules:['Features','Abilities','Inventory'],medallions:['hp','ac','proficiency','ability:str','ability:dex','ability:con']},{id:'gear',name:'Inventory',modules:['Inventory','Defenses','Abilities'],medallions:['hp','ac','speed','proficiency','rest','conditions']}]};
 result.Exploration.push({id:'atlas',name:'Maps',modules:['Map','Senses','Skills'],medallions:result.Exploration[0].medallions.slice()},{id:'travel',name:'Travel',modules:['Inventory','Skills','Map'],medallions:result.Exploration[0].medallions.slice()});
 result.Roleplay.push({id:'people',name:'People',modules:['Relationships','Background','Notes'],medallions:result.Roleplay[0].medallions.slice()},{id:'journal',name:'Notes',modules:['Notes','Skills','Background'],medallions:result.Roleplay[0].medallions.slice()});
 result.Character.push({id:'reference',name:'Reference',modules:['Features','Skills','Abilities'],medallions:result.Character[0].medallions.slice()});
 return result;
};
const catalog=(integrated,edition,special=[])=>[
 ['Actions','Combat','wide'],['Abilities','Character','small'],['Skills','Character','wide'],['Inventory','Equipment','wide'],['Companions','Combat','small'],['Defenses','Combat','small'],['Resources','Combat','small'],['Senses','Exploration','small'],['Map','Exploration','wide'],['Background','Story','wide'],['Relationships','Story','small'],['Notes','Story','small'],['Features','Character','wide'],['Health','Character','small'],['Prepare','Combat','small'],...(integrated?[['Effects','Combat','small'],['Hit dice & rests','Character','normal'],['Magic','Character','small']]:[]),...special.map(v=>[v,'Combat','wide']),...(!integrated?[['Spells','Character','wide']]:[])
].filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i);
function initialLegacy(config,allowed){const byMode={};for(const [mode,ps] of Object.entries(config))byMode[mode]=ps.map(p=>({id:p.id,name:p.name,modules:p.modules.map((id,i)=>({id,size:i===0?'wide':'small'})),medallions:p.medallions.filter(id=>allowed.includes(id)).map(id=>({id,size:'normal'}))}));return {version:3,active:'Combat',selected:Object.fromEntries(Object.entries(byMode).map(([m,ps])=>[m,ps[0].id])),byMode};}
function normalizeLegacy(raw,config,allowed,legalModules){const d=initialLegacy(config,allowed);if(!raw||typeof raw!=='object')return d;const legal=legalModules||[...new Set([...Object.values(config).flatMap(ps=>ps.flatMap(p=>p.modules)),'Resources','Prepare','Skills','Senses','Background','Relationships','Notes','Features','Health','Effects','Hit dice & rests','Magic','Spells','Schematics','Manifestations','Omens'])];const clean=(input,legal,fallback)=>{if(!Array.isArray(input))return copy(fallback);const seen=new Set(),out=[];for(const x of input){if(!x||!legal.includes(x.id)||seen.has(x.id))continue;seen.add(x.id);out.push({id:x.id,size:sizes.includes(x.size)?x.size:'normal'});}return out.length?out.slice(0,16):copy(fallback);};
 if(![2,3].includes(raw.version)){if(Object.hasOwn(d.byMode,raw.active))d.active=raw.active;for(const [m,ps] of Object.entries(d.byMode)){const p=ps[0],order=raw.order?.[m];if(Array.isArray(order)){const ids=[...new Set([...order.filter(x=>legal.includes(x)),...p.modules.map(x=>x.id)])];p.modules=ids.map((id,i)=>p.modules.find(x=>x.id===id)||{id,size:i?'small':'wide'});}}return d;}
 if(Object.hasOwn(d.byMode,raw.active))d.active=raw.active;else if(raw.active==='Inventory')d.active='Character';
 const oldDefaults={Combat:{field:['Field',['Actions','Resources','Abilities']]},Exploration:{field:['Field',['Skills','Senses','Resources']]},Roleplay:{social:['Social',['Background','Relationships','Notes']]},Character:{overview:['Overview',['Abilities','Features']]},Inventory:{gear:['Gear',['Inventory']]}};
 const pristine=(s,mode)=>{const old=oldDefaults[mode]?.[s.id]||(mode==='Combat'&&['spells','schematics','manifestations','omens'].includes(s.id)?[s.id[0].toUpperCase()+s.id.slice(1),[s.id[0].toUpperCase()+s.id.slice(1),'Resources','Abilities']]:null);return raw.version===2&&old&&s.name===old[0]&&JSON.stringify(s.modules)===JSON.stringify(old[1].map((id,i)=>({id,size:i?'small':'wide'})));};
 for(const [mode,ps] of Object.entries(d.byMode)){let saved=Array.isArray(raw.byMode?.[mode])?raw.byMode[mode].map(x=>({...x})):[];if(mode==='Character'&&raw.version===2&&Array.isArray(raw.byMode?.Inventory))saved=saved.concat(raw.byMode.Inventory.map(x=>({...x,_inventory:true})));for(const p of ps){const s=saved.find(x=>x?.id===p.id);if(!s)continue;const unchanged=pristine(s,s._inventory?'Inventory':mode);if(!unchanged){p.name=typeof s.name==='string'&&s.name.trim()?s.name.trim().slice(0,48):p.name;p.modules=clean(s.modules,legal,p.modules);}p.medallions=clean(s.medallions,allowed,p.medallions).slice(0,10);}
 for(const s of saved){if(!s||typeof s.id!=='string'||!(/^(custom-[a-z0-9-]{1,64}|spells|schematics|manifestations|omens)$/.test(s.id))||ps.some(p=>p.id===s.id)||ps.length>=12)continue;if(pristine(s,mode)){// Preserve old system-specific view as an extra preset only if medallions were customized or selected.
 const v=s.id[0].toUpperCase()+s.id.slice(1),oldMed=['hp','ac','initiative',v==='Schematics'?'ability:int':v==='Manifestations'?'ability:con':v==='Omens'?'ability:wis':'proficiency','rest','conditions'].filter(id=>allowed.includes(id)).map(id=>({id,size:'normal'}));if(raw.selected?.[mode]!==s.id&&JSON.stringify(s.medallions)===JSON.stringify(oldMed))continue;
 }const name=typeof s.name==='string'&&s.name.trim()?s.name.trim().slice(0,48):'Custom';ps.push({id:s.id,name,modules:clean(s.modules,legal,ps[0].modules),medallions:clean(s.medallions,allowed,ps[0].medallions).slice(0,10)});}
 const selected=mode==='Character'&&raw.active==='Inventory'?(raw.selected?.Inventory||'gear'):raw.selected?.[mode];if(ps.some(p=>p.id===selected))d.selected[mode]=selected;}
 return d;}
// v4: fixed 8 by 6 logical cells. Coordinates are zero based, integer, and independent of CSS.
const COLS=8,ROWS=6,clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const validRect=r=>!!r&&[r.x,r.y,r.w,r.h].every(Number.isInteger)&&r.x>=0&&r.y>=0&&r.w>=1&&r.h>=1&&r.x+r.w<=COLS&&r.y+r.h<=ROWS;
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const validGrid=items=>Array.isArray(items)&&items.length<=16&&items.every((a,i)=>validRect(a)&&items.every((b,j)=>i===j||a.id!==b.id&&!overlap(a,b)));
const shape=(id,size)=>size==='wide'?{w:4,h:6}:size==='normal'?{w:4,h:3}:id==='Abilities'?{w:4,h:3}:{w:2,h:2};
const box=(id,size,x,y,w,h)=>({id,size,x,y,w,h});
const spaces=(r,blocked=[])=>{const arr=[];for(let y=0;y<=ROWS-r.h;y++)for(let x=0;x<=COLS-r.w;x++){const n={...r,x,y};if(!blocked.some(b=>overlap(n,b)))arr.push(n);}return arr;};
function recommended(p){return p.modules.map((m,i)=>p.id==='field'&&p.modules.length===4?i===0?box(m.id,m.size,4,0,4,6):i===1?box(m.id,m.size,0,0,2,3):i===2?box(m.id,m.size,0,3,2,3):box(m.id,m.size,2,0,2,6):i===0?box(m.id,m.size,4,0,4,6):i===1?box(m.id,m.size,0,0,4,3):box(m.id,m.size,0,3,2,2));}
// Pack saved modules without dropping a module: overflow is retained in the preset's drawer.
function pack(modules,old=[]){const placed=[],parked=[];for(const [i,m] of modules.entries()){const prior=old.find(n=>n?.id===m.id),sh=prior&&Number.isInteger(prior.w)&&Number.isInteger(prior.h)&&prior.w>=1&&prior.w<=COLS&&prior.h>=1&&prior.h<=ROWS?{w:prior.w,h:prior.h}:shape(m.id,m.size);
 const orig={...m,...sh,x:prior?.x??(m.size==='wide'?4:0),y:prior?.y??(i===2?3:0)};const candidates=spaces(orig,placed);const chosen=validRect(orig)&&!placed.some(x=>overlap(x,orig))?orig:candidates.find(x=>x.x===orig.x&&x.y>=orig.y)||candidates[0];
 if(chosen)placed.push(chosen);else parked.push({...m,...sh});}return {modules:placed,parked};}
function initial(config,allowed){const d=initialLegacy(config,allowed);d.version=5;d.archived=Object.fromEntries(Object.keys(config).map(k=>[k,[]]));for(const ps of Object.values(d.byMode))for(const p of ps){p.modules=recommended(p);p.parked=[];}return d;}
function normalize(raw,config,allowed,legalModules){const d=normalizeLegacy([4,5].includes(raw?.version)?{...raw,version:3}:raw,config,allowed,legalModules);const defaults=initialLegacy(config,allowed);d.version=5;d.archived={};
 for(const [mode,ps] of Object.entries(d.byMode))for(const p of ps){const old=raw?.byMode?.[mode]?.find(x=>x.id===p.id)||(mode==='Character'?raw?.byMode?.Inventory?.find(x=>x.id===p.id):null);const def=defaults.byMode[mode].find(x=>x.id===p.id),pristine=def&&JSON.stringify(p.modules)===JSON.stringify(def.modules);
 const permitted=legalModules||[...new Set([...Object.values(config).flatMap(ps=>ps.flatMap(p=>p.modules)),...catalog(true,true,['Schematics','Manifestations','Omens','Spells']).map(x=>x[0])])];const retired=Array.isArray(old?.parked)?old.parked.filter((m,i,a)=>m&&typeof m.id==='string'&&permitted.includes(m.id)&&!p.modules.some(n=>n.id===m.id)&&a.findIndex(n=>n?.id===m.id)===i).slice(0,16).map(m=>{const size=sizes.includes(m.size)?m.size:'normal',fallback=shape(m.id,size);return {id:m.id,size,w:Number.isInteger(m.w)&&m.w>=1&&m.w<=COLS?m.w:fallback.w,h:Number.isInteger(m.h)&&m.h>=1&&m.h<=ROWS?m.h:fallback.h};}):[];
 if([4,5].includes(raw?.version)&&old){const source=Array.isArray(old.modules)?old.modules:[];if(raw.version===4&&mode==='Combat'&&p.id==='field'&&source.length===3&&def?.modules.length===4&&source.every((m,i)=>m.id===def.modules[i].id)&&source.every((m,i)=>[m.x,m.y,m.w,m.h].join()===['4,0,4,6','0,0,4,3','0,3,2,2'][i])){p.modules=recommended(def);p.parked=retired;continue;}if(source.length===p.modules.length&&source.every((m,i)=>m.id===p.modules[i].id)&&validGrid(source)){p.modules=p.modules.map((m,i)=>({...m,x:source[i].x,y:source[i].y,w:source[i].w,h:source[i].h}));p.parked=retired;continue;}}
 if(pristine&&![4,5].includes(raw?.version)){p.modules=recommended(p);p.parked=retired;continue;}
 if(!old&&pristine){p.modules=recommended(p);p.parked=retired;continue;}
 const packed=pack(p.modules,[4,5].includes(raw?.version)?old?.modules||[]:[]);p.modules=packed.modules;p.parked=[...retired,...packed.parked].filter((m,i,a)=>a.findIndex(n=>n.id===m.id)===i);
 }
 for(const [mode,ps] of Object.entries(d.byMode)){const extra=ps.slice(3),previous=Array.isArray(raw?.archived?.[mode])?raw.archived[mode]:[];const permitted=legalModules||catalog(true,true,['Schematics','Manifestations','Omens','Spells']).map(x=>x[0]);d.archived[mode]=[...previous.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&validGrid(p.modules)&&p.modules.every(m=>permitted.includes(m.id))&&Array.isArray(p.medallions)&&p.medallions.every(m=>allowed.includes(m.id))),...extra].filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i).slice(0,24);if(extra.some(p=>p.id===d.selected[mode])){const chosen=extra.find(p=>p.id===d.selected[mode]);d.archived[mode]=d.archived[mode].filter(p=>p.id!==chosen.id);d.archived[mode].push(ps[2]);ps[2]={...chosen,id:config[mode][2].id};d.selected[mode]=ps[2].id;}d.byMode[mode]=ps.slice(0,3);}
 return d;}
 // Atomic placement. Reserve the requested footprint, first keep unaffected modules fixed,
// then allow a bounded deterministic cascade if necessary. Never shrink existing modules.
function place(items,requested,{insert=false}={}){if(!validGrid(items)||!validRect(requested)||typeof requested.id!=='string')return null;const index=items.findIndex(x=>x.id===requested.id);if(insert?index!==-1||items.length>=16:index<0)return null;const target={...(index>=0?items[index]:{}),...requested};const others=items.filter(x=>x.id!==target.id);if(others.reduce((n,x)=>n+x.w*x.h,0)+target.w*target.h>COLS*ROWS)return null;
 const impacted=others.filter(x=>overlap(x,target)),stable=others.filter(x=>!overlap(x,target));
 const ordered=a=>a.slice().sort((x,y)=>x.y-y.y||x.x-y.x||y.w*y.h-x.w*x.h||x.id.localeCompare(y.id));
 function tryPack(queue,fixed,budget){const visit=(i,placed)=>{if(--budget<0)return null;if(i===queue.length)return placed;const r=queue[i],blockers=placed.filter(b=>overlap(r,b)),bottom=Math.max(r.y,...blockers.map(b=>b.y+b.h));const opts=spaces(r,placed).sort((a,b)=>{
 const cost=n=>n.x===r.x&&n.y===r.y?-1:n.y>=bottom?10+(n.y-bottom)*COLS+Math.abs(n.x-r.x):100+Math.abs(n.y-r.y)*COLS+Math.abs(n.x-r.x);return cost(a)-cost(b)||a.y-b.y||a.x-b.x;});
 for(const n of opts){const solved=visit(i+1,[...placed,n]);if(solved)return solved;}return null;};return visit(0,fixed);}
 const result=tryPack(ordered(impacted),[target,...stable],1000)||tryPack(ordered(others),[target],8000);if(!result)return null;const list=items.map(x=>result.find(y=>y.id===x.id)).concat(insert?[target]:[]);return validGrid(list)?list:null;
}
function addModule(items,id,size='normal',point=null,specified=null){if(items.some(x=>x.id===id)||items.length>=16)return null;const sh=specified||shape(id,size);if(!Number.isInteger(sh.w)||!Number.isInteger(sh.h)||sh.w<1||sh.h<1||sh.w>COLS||sh.h>ROWS)return null;const r={id,size,...sh,x:0,y:0};if(point){return place(items,{...r,x:clamp(point.x,0,COLS-r.w),y:clamp(point.y,0,ROWS-r.h)},{insert:true});}const first=spaces(r,items)[0];return first?[...items,first]:null;}
// Temporary focus: keep the origin inside the expanded rectangle. Every other module
// becomes an edge launcher, allocated to the edge nearest its original direction.
// Never mutate a preset or enlarge the logical grid.
function focusLayout(items,id){
 if(!validGrid(items)||!items.some(x=>x.id===id))return items;
 const origin=items.find(x=>x.id===id),others=items.filter(x=>x.id!==id);
 const cx=r=>r.x+r.w/2,cy=r=>r.y+r.h/2;
 const sides=['top','bottom','left','right'];
 const available={top:origin.y>0,bottom:origin.y+origin.h<ROWS,left:origin.x>0,right:origin.x+origin.w<COLS};
 const preferences=new Map(others.map(o=>{const dx=(cx(o)-cx(origin))/COLS,dy=(cy(o)-cy(origin))/ROWS;
  const v={top:-dy,bottom:dy,left:-dx,right:dx};
  return [o.id,sides.filter(k=>available[k]).sort((a,b)=>v[b]-v[a]||sides.indexOf(a)-sides.indexOf(b))];}));
 const regions=r=>({left:{x:0,y:0,w:r.x,h:ROWS},right:{x:r.x+r.w,y:0,w:COLS-r.x-r.w,h:ROWS},top:{x:r.x,y:0,w:r.w,h:r.y},bottom:{x:r.x,y:r.y+r.h,w:r.w,h:ROWS-r.y-r.h}});
 let best=null;
 for(let x=0;x<=origin.x;x++)for(let y=0;y<=origin.y;y++)for(let rt=origin.x+origin.w;rt<=COLS;rt++)for(let bt=origin.y+origin.h;bt<=ROWS;bt++){
  const r={...origin,x,y,w:rt-x,h:bt-y},area=r.w*r.h;if(COLS*ROWS-area<others.length)continue;
  const reg=regions(r),cap=Object.fromEntries(sides.map(k=>[k,reg[k].w*reg[k].h])),groups=Object.fromEntries(sides.map(k=>[k,[]]));
  const pending=[];for(const o of others){const first=preferences.get(o.id)[0];if(cap[first]>0){groups[first].push(o);cap[first]--;}else pending.push(o);}
  let penalty=0;for(const o of pending){const pref=preferences.get(o.id),k=pref.find(k=>cap[k]>0);if(!k){penalty=Infinity;break;}groups[k].push(o);cap[k]--;penalty+=pref.indexOf(k);}
  if(!Number.isFinite(penalty))continue;
  const edges=sides.filter(k=>reg[k].w*reg[k].h>0).length;
  if(!best||pending.length<best.misses||pending.length===best.misses&&(area>best.area||area===best.area&&(penalty<best.penalty||penalty===best.penalty&&edges<best.edges)))best={r,reg,groups,misses:pending.length,area,penalty,edges};
 }
 if(!best)return items; // valid input always has at least the original rectangle as a candidate.
 const placed=[best.r];
 for(const side of sides){const region=best.reg[side],group=best.groups[side],vertical=side==='left'||side==='right';if(!group.length)continue;
  const length=vertical?region.h:region.w,depth=vertical?region.w:region.h;
  const along=vertical?cy:cx,base=vertical?region.y:region.x;
  group.sort((a,b)=>along(a)-along(b)||a.id.localeCompare(b.id));
  const lanes=Math.min(depth,Math.ceil(group.length/length));
  let offset=0;for(let lane=0;lane<lanes;lane++){
   const count=Math.ceil((group.length-offset)/(lanes-lane)),chunk=group.slice(offset,offset+count);offset+=count;
   let start=0;for(let i=0;i<chunk.length;i++){
    const o=chunk[i],end=i===chunk.length-1?length:clamp(Math.round((along(o)+along(chunk[i+1]))/2-base),start+1,length-(chunk.length-i-1));
    const line=(side==='left'||side==='top')?lane:depth-1-lane;
    placed.push({...o,launcher:true,rail:side,x:region.x+(vertical?line:start),y:region.y+(vertical?start:line),w:vertical?1:end-start,h:vertical?end-start:1});start=end;
   }
  }
 }
 const result=items.map(m=>placed.find(n=>n.id===m.id));return validGrid(result)?result:items;
}
// Three-position carousel: changing an inactive mode's preset does not activate that page.
function cyclePreset(state,mode,delta){const ps=state.byMode[mode];if(!ps?.length)return null;const i=Math.max(0,ps.findIndex(p=>p.id===state.selected[mode]));const next=ps[(i+(delta<0?-1:1)+ps.length)%ps.length];state.selected[mode]=next.id;return next;}
function presetSwipe(node,onCycle){let start=null,consumed=false;node.addEventListener('pointerdown',e=>{consumed=false;if(e.button!==0||e.isPrimary===false||e.target.closest?.('.hw-preset-arrow,input'))return;start={x:e.clientX,y:e.clientY,id:e.pointerId};});
 node.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>=32&&Math.abs(dx)>Math.abs(dy)*1.4){consumed=true;e.preventDefault();onCycle(dx<0?1:-1);}});
 node.addEventListener('click',e=>{if(consumed){consumed=false;e.preventDefault();e.stopImmediatePropagation();}},true);
 for(const name of ['pointercancel','pointerleave','lostpointercapture'])node.addEventListener(name,()=>{start=null;});
}
function resizeRect(r,edge,dx,dy){let l=r.x,t=r.y,rt=r.x+r.w,b=r.y+r.h;if(edge.includes('w'))l=clamp(l+dx,0,rt-1);if(edge.includes('e'))rt=clamp(rt+dx,l+1,COLS);if(edge.includes('n'))t=clamp(t+dy,0,b-1);if(edge.includes('s'))b=clamp(b+dy,t+1,ROWS);return {...r,x:l,y:t,w:rt-l,h:b-t};}
const dragRect=(r,dx,dy)=>({...r,x:clamp(r.x+dx,0,COLS-r.w),y:clamp(r.y+dy,0,ROWS-r.h)});
function cellPoint(grid,x,y){const b=grid.getBoundingClientRect(),w=b.width??b.right-b.left,h=b.height??b.bottom-b.top;return {x:clamp(Math.floor((x-b.left)/Math.max(1,w)*COLS),0,COLS-1),y:clamp(Math.floor((y-b.top)/Math.max(1,h)*ROWS),0,ROWS-1)};}
// Pointer dragging, 8 independent resize edges/corners, two-finger resize. Preview does not mutate.
function gridGesture(node,grid,rect,items,preview,commit,cancel,readEdge){let start=null,points=new Map(),pinch=null,candidate=null,attempted=false;const clear=()=>{points.clear();start=null;pinch=null;candidate=null;attempted=false;cancel();};const units=()=>{const b=grid.getBoundingClientRect();return [(b.width??b.right-b.left)/COLS,(b.height??b.bottom-b.top)/ROWS].map(n=>Math.max(1,n));};const distance=()=>{const [a,b]=points.values();return [Math.max(1,Math.abs(a.x-b.x)),Math.max(1,Math.abs(a.y-b.y))];};
 node.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest?.('[data-hw-control]'))return;e.preventDefault();node.setPointerCapture?.(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===1){start={x:e.clientX,y:e.clientY,edge:readEdge(e)};candidate=null;}else if(points.size===2){pinch=distance();candidate=null;}});
 node.addEventListener('pointermove',e=>{if(!start||!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});const [uw,uh]=units();let r;if(pinch&&points.size===2){const d=distance();r=resizeRect(rect,'se',Math.round((d[0]-pinch[0])/uw),Math.round((d[1]-pinch[1])/uh));}else if(!pinch){const dx=Math.round((e.clientX-start.x)/uw),dy=Math.round((e.clientY-start.y)/uh);r=start.edge?resizeRect(rect,start.edge,dx,dy):dragRect(rect,dx,dy);}else return;attempted=true;candidate=place(items,r);preview(candidate,r);});
 node.addEventListener('pointerup',e=>{if(!points.has(e.pointerId))return;points.delete(e.pointerId);if(points.size)return;const result=candidate,tried=attempted;clear();if(tried)commit(result);});node.addEventListener('pointercancel',()=>{if(points.size)clear();});node.addEventListener('lostpointercapture',e=>{if(points.has(e.pointerId))clear();});
}
function insert(items,id,size='normal',index=items.length){if(items.length>=16||items.some(x=>x.id===id)||!sizes.includes(size))return false;items.splice(Math.max(0,Math.min(items.length,index)),0,{id,size});return true;}
const skillAbbr={acrobatics:'ACR',animal_handling:'ANI',arcana:'ARC',athletics:'ATH',deception:'DEC',history:'HIS',insight:'INS',intimidation:'INTM',investigation:'INV',medicine:'MED',nature:'NAT',perception:'PER',performance:'PRF',persuasion:'PRS',religion:'REL',sleight_of_hand:'SLT',stealth:'STL',survival:'SUR'};
const current=s=>s.byMode[s.active].find(p=>p.id===s.selected[s.active])||s.byMode[s.active][0];
function move(items,from,to){if(from===to||from<0||to<0||from>=items.length||to>=items.length)return false;items.splice(to,0,items.splice(from,1)[0]);return true;}
function resize(item,delta){const i=Math.max(0,sizes.indexOf(item.size));item.size=sizes[Math.max(0,Math.min(sizes.length-1,i+Math.sign(delta)))];return item.size;}
function replace(items,index,id){if(index===items.length){if(items.length>=10||items.some(x=>x.id===id))return false;items.push({id,size:'normal'});return true;}if(!items[index])return false;const existing=items.findIndex(x=>x.id===id);if(existing>=0&&existing!==index)[items[index].id,items[existing].id]=[items[existing].id,items[index].id];else items[index].id=id;return true;}
const key=(owner,character,campaign,version=5)=>'ch-hub-workspace-v'+version+':'+encodeURIComponent(owner)+':'+encodeURIComponent(campaign||'personal')+':'+encodeURIComponent(character);
const skillMark=(rank,half=false)=>rank===2?{symbol:'★',label:'Expertise'}:rank===1?{symbol:'●',label:'Proficient'}:rank===0&&half?{symbol:'◐',label:'Half proficiency'}:rank===0?{symbol:'○',label:'Not proficient'}:{symbol:'?',label:'Training not recorded'};
// Pointer hold is cancellable and never blocks ordinary scrolling or taps. Interactive
// descendants of modules are excluded so hold doesn't hijack inputs or game controls.
function hold(node,activate,{module=false}={}){let timer=null,start=null,held=false;const clear=()=>{clearTimeout(timer);timer=null;start=null;};node.addEventListener('pointerdown',e=>{if(e.button!==0||e.isPrimary===false||module&&e.target.closest?.('button,input,select,textarea,a,summary,label,[contenteditable]'))return;held=false;start={x:e.clientX,y:e.clientY,id:e.pointerId};timer=setTimeout(()=>{if(node.isConnected!==false&&start){held=true;activate();}clear();},550);});node.addEventListener('pointermove',e=>{if(start&&e.pointerId===start.id&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>10)clear();});for(const ev of ['pointerup','pointercancel','pointerleave','lostpointercapture'])node.addEventListener(ev,clear);node.addEventListener('click',e=>{if(held){held=false;e.preventDefault();e.stopImmediatePropagation();}},true);node.addEventListener('contextmenu',e=>{if(start||held)e.preventDefault();});}
// Each edit card supports drag and two-pointer resize; rerender only after the gesture.
function gesture(node,group,index,items,onChange,onTap){const pts=new Map();let start=null,pinch=null,moved=false,scaled=false;const dist=()=>{const [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y);};const clear=()=>{pts.clear();start=null;pinch=null;moved=false;scaled=false;node.classList?.remove?.('hw-dragging');if(node.style){node.style.transform='';node.style.zIndex='';}for(const other of group.children)delete other.dataset.hwDrop;};
 node.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest?.('[data-hw-control]'))return;e.preventDefault();node.setPointerCapture?.(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===1){start={x:e.clientX,y:e.clientY};moved=false;scaled=false;}else if(pts.size===2){pinch=Math.max(1,dist());moved=true;if(node.style)node.style.transform='';} });
 node.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2&&pinch){if(Math.abs(dist()/pinch-1)>.24){node.dataset.previewSize=dist()>pinch?'larger':'smaller';scaled=true;}else{delete node.dataset.previewSize;scaled=false;}return;}if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>9){moved=true;node.classList?.add('hw-dragging');if(node.style){node.style.transform='translate('+(e.clientX-start.x)+'px,'+(e.clientY-start.y)+'px)';node.style.zIndex='8';}for(const other of group.children){delete other.dataset.hwDrop;if(other===node||!other.getBoundingClientRect)continue;const b=other.getBoundingClientRect();if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)other.dataset.hwDrop='true';}}});
 node.addEventListener('pointerup',e=>{if(!pts.has(e.pointerId))return;const wasPinch=pinch!==null;if(wasPinch&&pts.size===2&&scaled)resize(items[index],dist()>pinch?1:-1);pts.delete(e.pointerId);if(pts.size)return;let changed=wasPinch&&scaled;if(!wasPinch&&moved){const targets=Array.from(group.children);const to=targets.findIndex(n=>{if(n===node)return false;const b=n.getBoundingClientRect();return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom;});changed=move(items,index,to);}const tapped=!moved&&!wasPinch;delete node.dataset.previewSize;clear();if(changed)onChange();else if(tapped&&onTap)onTap();});node.addEventListener('pointercancel',()=>{delete node.dataset.previewSize;clear();});}
const api={defaults,catalog,initial,normalize,current,move,resize,replace,insert,key,skillMark,skillAbbr,copy,hold,gesture,COLS,ROWS,validRect,validGrid,overlap,place,addModule,focusLayout,cyclePreset,presetSwipe,resizeRect,dragRect,cellPoint,gridGesture,shape};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.ChroniclerHubWorkspace=api;
})(typeof window!=='undefined'?window:globalThis);
