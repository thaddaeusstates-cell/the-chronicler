/* 050X.02: isolated mathematical sandbox using the existing CML interpreter.
 * No character, campaign, registry or database writes. */
(function(root){
'use strict';
const bounded=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const requireInt=(n,a,b,label)=>{if(!bounded(n,a,b))throw Error(label+' must be a whole number from '+a+' to '+b);return n};
const expr=(op,a,b)=>({op,args:[a,b]});
function attack(x){
 const ac=requireInt(x.ac,1,40,'AC'),bonus=requireInt(x.bonus,-10,30,'Attack bonus'),dice=requireInt(x.dice,1,30,'Dice'),sides=requireInt(x.sides,2,100,'Die size'),flat=requireInt(x.flat,-30,100,'Flat damage'),attacks=requireInt(x.attacks,1,20,'Attacks');
 if(!['normal','advantage','disadvantage'].includes(x.mode))throw Error('Unknown roll mode');
 let hit=0,crit=0,total=0;
 for(let a=1;a<=20;a++)for(let b=1;b<=(x.mode==='normal'?1:20);b++){
  const d=x.mode==='normal'?a:x.mode==='advantage'?Math.max(a,b):Math.min(a,b);total++;
  if(d===20)crit++;else if(d!==1&&d+bonus>=ac)hit++;
 }
 // Exact mean after minimum-zero damage, including negative modifiers.
 function mean(count){let dist=[1];for(let d=0;d<count;d++){const next=Array(dist.length+sides).fill(0);for(let i=0;i<dist.length;i++)if(dist[i])for(let j=1;j<=sides;j++)next[i+j]+=dist[i]/sides;dist=next;}return dist.reduce((sum,p,i)=>sum+p*Math.max(0,i+flat),0);}
 const normal=mean(dice),critical=mean(dice*2),expected=(hit*normal+crit*critical)/total;
 return {hitChance:(hit+crit)/total,critChance:crit/total,normalMean:normal,criticalMean:critical,perAttack:expected,perRound:expected*attacks};
}
function chord({level,targets,casts,recurring=0}){
 requireInt(level,0,9,'Spell level');requireInt(targets,1,100,'Targets');requireInt(casts,0,3,'Amplified casts per Long Rest');requireInt(recurring,0,100,'Recurring ticks');
 const inputs={level,targets,casts},rules=[{id:'dice',target:'bonus.dice',op:'set',value:expr('max',1,{ref:'level'})},{id:'per_target',target:'bonus.target',op:'set',value:expr('mul',{ref:'bonus.dice'},2.5)},{id:'burst',target:'bonus.cast',op:'set',value:expr('mul',{ref:'bonus.target'},{ref:'targets'})},{id:'daily',target:'bonus.total',op:'set',value:expr('mul',{ref:'bonus.cast'},{ref:'casts'})}];
 const result=root.ChroniclerCML.evaluate({inputs,rules});if(result.diagnostics.length)throw Error('CML evaluation failed');
 return {perTarget:result.values['bonus.target'],perCast:result.values['bonus.cast'],perRest:result.values['bonus.total'],recurringBonus:0,trace:result.trace};
}
const api={attack,chord};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ChroniclerRulesLab=api;
const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n};
const btn=(t,fn)=>{const b=el('button',t);b.type='button';b.onclick=fn;return b};
const num=(p,t,v,min,max)=>{const l=el('label',t),n=el('input');n.type='number';n.value=v;n.min=min;n.max=max;n.step=1;n.required=true;l.append(n);p.append(l);return n};
const sel=(p,t,items)=>{const l=el('label',t),n=el('select');for(const [v,s] of items){const o=el('option',s);o.value=v;n.append(o)}l.append(n);p.append(l);return n};
const metric=(p,t,v)=>{const d=el('div');d.append(el('small',t),el('strong',String(v)));p.append(d)};
const fmt=n=>Number(n.toFixed(2)).toString();
function open({root:area,valid,api:request}){
 const a=el('div');a.className='rl-workspace';area.append(a);a.append(el('p','Compare mechanics without changing a character or campaign. Results are conditional on the inputs, not balance certification.'));
 const nav=el('nav');nav.className='rl-nav';const body=el('div');a.append(nav,body);
 const alive=()=>valid()&&a.isConnected;
 function tab(name){if(!alive())return;body.replaceChildren();for(const b of nav.children)b.setAttribute('aria-pressed',String(b.textContent===name));
 if(name==='Attack comparison'){
  const ac=num(body,'Target AC',15,1,40),rounds=num(body,'Rounds',3,1,100);
  const grid=el('div');grid.className='rl-compare';body.append(grid);
  function side(title){const p=el('section');p.append(el('h3',title));grid.append(p);return {bonus:num(p,'Attack bonus',5,-10,30),dice:num(p,'Damage dice',1,1,30),sides:num(p,'Die size',8,2,100),flat:num(p,'Flat damage',3,-30,100),attacks:num(p,'Attacks per round',1,1,20),mode:sel(p,'Roll mode',[['normal','Normal'],['advantage','Advantage'],['disadvantage','Disadvantage']])}}
  const left=side('Reference • SRD-style attack'),right=side('Candidate • Original / homebrew');const out=el('div');out.setAttribute('role','status');const read=x=>Object.fromEntries(Object.entries(x).map(([k,n])=>[k,k==='mode'?n.value:n.valueAsNumber]));
  body.append(btn('Compare attacks',()=>{if(!alive())return;out.replaceChildren();try{const n=requireInt(rounds.valueAsNumber,1,100,'Rounds'),l=attack({...read(left),ac:ac.valueAsNumber}),r=attack({...read(right),ac:ac.valueAsNumber});const g=el('div');g.className='rl-compare';for(const [label,x] of [['Reference',l],['Candidate',r]]){const p=el('section');p.append(el('h3',label));const m=el('div');m.className='rl-metrics';metric(m,'Hit probability',fmt(x.hitChance*100)+'%');metric(m,'Critical probability',fmt(x.critChance*100)+'%');metric(m,'Expected damage / round',fmt(x.perRound));metric(m,'Expected encounter damage',fmt(x.perRound*n));p.append(m);g.append(p)}out.append(g,el('p','Candidate difference: '+fmt(r.perRound-l.perRound)+' damage per round. '+(l.perRound?'Relative: '+fmt((r.perRound/l.perRound-1)*100)+'%.':'Relative change undefined for zero baseline.')));}catch(e){out.append(el('p',e.message))}}),out,el('small','Exact d20 probabilities; natural 1 misses, natural 20 crits, damage dice doubled on a crit. No resistance, riders, saves, resource exhaustion, reactions, or target death. Inputs are user-supplied, not populated from character grants.'));
 }else if(name==='Originals benchmark'){
  body.append(el('h3','Resonant Chord · MAG-031 / A01'),el('p','Approved overlay: three uses per Long Rest, every initially damaged target of a Thunder spell, 1d4 per spell level (cantrip 1d4), no recurring amplification.'));
  const level=num(body,'Spell level (0 for cantrip)',1,0,9),targets=num(body,'Initially affected targets',3,1,100),casts=num(body,'Amplified casts per Long Rest',3,0,3),ticks=num(body,'Later recurring damage ticks',0,0,100),out=el('div');out.setAttribute('role','status');
  body.append(btn('Run benchmark',()=>{if(!alive())return;out.replaceChildren();try{const r=chord({level:level.valueAsNumber,targets:targets.valueAsNumber,casts:casts.valueAsNumber,recurring:ticks.valueAsNumber});const m=el('div');m.className='rl-metrics';metric(m,'Added mean / target',fmt(r.perTarget));metric(m,'Added mean / cast',fmt(r.perCast));metric(m,'Added mean / Long Rest',fmt(r.perRest));metric(m,'Recurring bonus',r.recurringBonus);out.append(m,el('p','Reference is the same spell without this artifact bonus (0 added damage). Assumes all listed targets receive full bonus on initial damage; save/resistance interactions are not modeled.'));const d=el('details');d.append(el('summary','CML trace'),el('pre',JSON.stringify(r.trace,null,2)));out.append(d);}catch(e){out.append(el('p',e.message))}}),out);
 }else if(name==='CML sandbox'){
  body.append(el('p','Evaluate two bounded CML 0.2.0 numeric definitions on the same interpreter. Change inputs and rules in JSON; no state operations.'));
  const sample={inputs:{level:5},rules:[{id:'base',target:'result',op:'set',value:{op:'add',args:[2,{op:'floor_div',args:[{op:'sub',args:[{ref:'level'},1]},4]}]}}]};
  for(const label of ['Reference definition','Candidate definition']){const l=el('label',label),t=el('textarea');t.rows=9;t.maxLength=50000;t.value=JSON.stringify(sample,null,2);l.append(t);body.append(l);}
  const out=el('div');out.setAttribute('role','status');body.append(btn('Evaluate both',()=>{if(!alive())return;out.replaceChildren();for(const [i,t] of [...body.querySelectorAll('textarea')].entries()){const d=el('section');d.append(el('h3',i?'Candidate':'Reference'));try{if(t.value.length>50000)throw Error('Definition limit');const result=root.ChroniclerCML.evaluate(JSON.parse(t.value));d.append(el('p',result.diagnostics.length||result.pending.length?'Incomplete / invalid results':'Numeric preview complete'),el('pre',JSON.stringify(result,null,2)));}catch(e){d.append(el('p',e.message))}out.append(d);}}),out);
 }else if(name==='Originals index'){
  const message=el('p','Select the separate 050X.02 staging index JSON. It stays in this browser session.');const file=el('input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','Originals staging index');body.append(message,file);const search=el('input');search.type='search';search.placeholder='Find by name, ID or category';search.setAttribute('aria-label','Search Originals');const results=el('div');body.append(search,results);
  file.onchange=async()=>{try{const f=file.files[0];if(!f||f.size>2000000)throw Error('Choose an index JSON under 2 MB');const data=JSON.parse(await f.text());if(data.version!=='0.1.13'||!Array.isArray(data.records)||data.records.length>2000||!Array.isArray(data.approvals)||data.approvals.length>50||!data.records.every(r=>typeof r.id==='string'&&typeof r.name==='string'&&typeof r.category==='string'&&typeof r.status==='string'&&Array.isArray(r.pages)&&Array.isArray(r.rulings))||!data.approvals.every(r=>typeof r.id==='string'&&typeof r.proposal==='string'&&typeof r.status==='string'))throw Error('Invalid staging index');if(!alive()||!message.isConnected)return;message.textContent=data.records.length+' staged records · '+data.approvals.length+' review decisions · not selectable or published';function draw(){if(!alive())return;results.replaceChildren();const q=search.value.trim().toLowerCase();const found=data.records.filter(r=>(r.id+' '+r.name+' '+r.category).toLowerCase().includes(q));results.append(el('p',found.length+' matches; showing up to 50.'));for(const r of found.slice(0,50)){const d=el('details');d.append(el('summary',r.name+' · '+r.id),el('p',r.category+' · '+r.status),el('p','Source pages: '+r.pages.join(', ')));for(const v of data.approvals.filter(v=>r.rulings.includes(v.id)))d.append(el('p',v.status+' — '+v.proposal));results.append(d)}}search.oninput=draw;draw();}catch(e){if(alive()&&message.isConnected){message.textContent=e.message;results.replaceChildren();search.oninput=null;}}};
 }else if(name==='SRD reference'){
  body.append(el('p','Search the existing authorized SRD 2024 registry. Access depends on your account and existing backend.'));
  const type=sel(body,'Category',['class','species','background','subclass','class_feature','spell','weapon','armor','feat','equipment','tool'].map(k=>[k,k.replaceAll('_',' ')])),query=el('input');query.placeholder='Filter loaded entries';query.setAttribute('aria-label','Search SRD');const result=el('div');let items=[],seq=0;body.append(query,btn('Load category',load),result);
  async function load(){if(!alive())return;const s=++seq,k=type.value;result.textContent='Loading…';items=[];try{let cursor=null;for(let i=0;i<12;i++){const r=await request('rpc/chronicler_dnd2024_beta_catalog','POST',{p_type:k,p_after:cursor,p_limit:100});if(!alive()||s!==seq||!result.isConnected)return;if(!r?.success||!Array.isArray(r.items))throw Error(r?.error_code||'Catalog unavailable');items.push(...r.items);if(!r.next_after){draw();return}if(cursor===r.next_after)throw Error('Pagination stalled');cursor=r.next_after;}throw Error('Page limit reached');}catch(e){if(alive()&&s===seq&&result.isConnected)result.textContent=e.message}}
  function draw(){if(!alive()||!result.isConnected)return;result.replaceChildren();const found=items.filter(r=>String(r.name).toLowerCase().includes(query.value.toLowerCase()));result.append(el('p',found.length+' matches; showing up to 80.'));for(const r of found.slice(0,80)){const d=el('details'),p=el('div');d.append(el('summary',r.name),p);d.ontoggle=async()=>{if(!d.open||p.dataset.loaded)return;p.textContent='Loading…';try{const x=await request('rpc/chronicler_dnd2024_entry_read','POST',{p_key:r.key});if(!alive()||!d.isConnected)return;if(!x?.success)throw Error(x?.error_code||'Source unavailable');p.replaceChildren(el('p',x.summary||''),el('p',x.content||''));for(const z of x.pages||[]){const page=el('details');page.append(el('summary',z.name||'Source page'),el('pre',z.content||''));p.append(page)}p.append(el('small',x.attribution||''));p.dataset.loaded='1'}catch(e){if(d.isConnected)p.textContent=e.message}};result.append(d)}}query.oninput=draw;type.onchange=()=>{seq++;items=[];result.replaceChildren()};load();
 }
 }
 for(const name of ['Attack comparison','Originals benchmark','CML sandbox','Originals index','SRD reference'])nav.append(btn(name,()=>tab(name)));tab('Attack comparison');
}
api.open=open;
})(typeof window!=='undefined'?window:globalThis);
