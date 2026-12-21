/* 050X.04 personal action ledger; no campaign/target authority. */
(()=>{
'use strict';
const ed24='a1ce80e7-adfb-453e-87d4-4a786a77582b',ed14='22334a25-51bb-4c58-9d0e-e50c57320c3f';
const E=(tag,t)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;return n;};
const title=s=>String(s).replaceAll('_',' ').replace(/\b\w/g,m=>m.toUpperCase());
const clone=x=>JSON.parse(JSON.stringify(x));
const supported=r=>[ed24,ed14].includes(r.system_version_id);
const classLevel=(r,k)=>{const d=r.custom_data?.integrated_050x03||{};return Array.isArray(d.classes)&&d.classes.length?Number(d.classes.find(t=>t.cls===k)?.level||0):d.cls===k?Number(d.level||r.progression?.level||1):0;};
const blank=()=>({version:1,round:0,phase:'outside',used:{action:false,bonus:false,reaction:false},casts:[],log:[],configured:[],energy:null,omens:[],generationRound:null});
function state(r){const p=r.custom_data?.playtest_050x04;return p?.version===1?{...blank(),...clone(p)}:blank();}
function start(r){const s=state(r);if(r.status==='archived'||!supported(r)||s.phase==='own')throw Error('End your current turn before starting another.');const companion=window.ChroniclerCompanions?.turnStart(r,s);s.round++;s.phase='own';s.used={action:false,bonus:false,reaction:false};s.casts=[];return patch(companion?{...r,custom_data:{...r.custom_data,[window.ChroniclerCompanions.KEY]:companion}}:r,s);}
function end(r){const s=state(r);if(r.status==='archived'||s.phase!=='own')throw Error('Start your turn first.');s.phase='between';s.casts=[];s.omens=(s.omens||[]).filter(x=>x.expires>s.round);return patch(r,s);}
function patch(r,s,resources){return {custom_data:{...r.custom_data,playtest_050x04:s},...(resources?{resources}:{})};}
const basicDescriptions={
 Dash:'Gain additional movement equal to your Speed this turn, subject to movement modifiers.',
 Disengage:'Your movement does not provoke Opportunity Attacks for the rest of this turn.',
 Dodge:'Until your next turn starts, eligible attacks against you have Disadvantage and Dexterity saves have Advantage. Confirm visibility, Speed and incapacitation restrictions.',
 Help:'Assist an eligible ally with an ability check or attack. Confirm range, proficiency and the edition-specific benefit at the table.',
 Hide:'Attempt to hide under the relevant cover, visibility and Stealth rules.',
 Ready:'Choose a perceivable trigger and an eligible action or movement. Record the Ready action now; the later response uses your Reaction if the trigger occurs. Confirm the trigger and any spell restrictions at the table.',
 Search:'Make the appropriate check to notice or find something.',
 Study:'Make an appropriate Intelligence check to recall or examine information.',
 Influence:'Attempt to influence a creature; the DM determines eligibility, check and outcome.',
 Utilize:'Use an object or feature that requires the Utilize action; confirm the item-specific rule.',
 'Use an Object':'Use an object that requires an action; confirm item-specific rules.'
};
const base=['Attack','Dash','Disengage','Dodge','Help','Hide','Ready','Search'].map(name=>({name,description:basicDescriptions[name],action:{kind:'basic',timing:'action',resolution:'table_manual'}}));
function basics(r){return [...base,...(r.system_version_id===ed24?['Study','Influence','Utilize']:['Use an Object']).map(name=>({name,description:basicDescriptions[name],action:{kind:'basic',timing:'action'}})),{name:'Opportunity Attack',action:{kind:'basic',timing:'reaction',resolution:'table_manual'}}];}
function timing(t){const a=String(t||'').trim();return /^(BA\b|Bonus Action\b)/i.test(a)?'bonus':/^(R\b|Reaction\b)/i.test(a)?'reaction':/^(A\b|Action\b|1 Action\b)/i.test(a)?'action':'manual';}
function srdSpell(item){const d=item.data||{};if(!Number.isInteger(d.spell_level)||d.spell_level<0||d.spell_level>9||!Array.isArray(d.class_keys))return null;return {id:'srd2024:'+item.key,legacy_id:item.key,name:item.name,category:'spells',name_status:'srd_registry',pages:[],action:{kind:'spell',spell_level:d.spell_level,classes:d.class_keys.map(x=>x.replace(/^class-/,'').toLowerCase()),timing:timing(d.casting_time_text),casting_time:d.casting_time_text,school:d.school_text||d.school||d.school_key||'',ritual:d.ritual===true||d.is_ritual===true||/ritual/i.test(d.casting_time_text||'')||(Array.isArray(d.tags)&&d.tags.some(x=>String(x).toLowerCase()==='ritual')),concentration:/concentration/i.test(d.duration_line||''),source:'SRD 5.2.1 · '+item.key,resolution:'table_manual'},rule_text:[d.casting_time_text,d.range_text,d.duration_line].filter(Boolean).join(' · '),review_state:'srd_reference'};}
async function catalog(api){const out=[];for(let i=0;i<12;i++){const r=await api('chronicler_original_catalog_v1?select=record&order=entry_key.asc&limit=100&offset='+i*100);if(!Array.isArray(r))throw Error('Catalog unavailable');out.push(...r.map(x=>x.record));if(r.length<100)break;}if(out.length&&out.length!==990)throw Error('Original catalog incomplete');return out;}
async function srdCatalog(api){const out=[];let cursor=null;for(let i=0;i<12;i++){const r=await api('rpc/chronicler_dnd2024_beta_catalog','POST',{p_type:'spell',p_after:cursor,p_limit:100});if(!r?.success||!Array.isArray(r.items))throw Error('SRD catalog unavailable');out.push(...r.items.map(srdSpell).filter(Boolean));if(!r.next_after)return out;if(cursor===r.next_after)throw Error('Catalog pagination repeated');cursor=r.next_after;}throw Error('Catalog limit');}
function slots(r,a){if(a.spell_level===0)return ['none'];const res=r.resources||{};const ret=[];for(let l=a.spell_level;l<=9;l++){const k='spell_slot_'+l;if(res[k]?.current>0)ret.push(k);}const pact=r.custom_data?.integrated_050x04?.pactSlotLevel;if(res.pact_magic?.current>0&&Number.isInteger(pact)&&pact>=a.spell_level)ret.push('pact_magic');return ret;}
function command(r,item,slot='none',note='',ack=false){
 if(window.ChroniclerCompanions?.managed(r,item))throw Error('Use the Companions module to record this creature operation.');
 if(!supported(r)||r.status==='archived'||r._campaignReadOnly)throw Error('This sheet cannot record actions.');
 const s=state(r),a=item.action,resources=clone(r.resources||{});if(!a||a.referenceOnly||!['action','bonus','reaction'].includes(a.timing))throw Error('Resolve this action manually at the table.');
 if(s.phase==='outside')throw Error('Start your turn before recording combat actions.');
 if(a.timing!=='reaction'&&s.phase!=='own')throw Error('Action or Bonus Action requires your turn.');
 if(s.used[a.timing])throw Error(title(a.timing)+' already used. Additional actions from features must be resolved manually.');
 if(!ack)throw Error('Confirm the trigger, target and other rule requirements at the table.');
 const def=r.custom_data?.integrated_050x03||{},l=r.progression?.level||1;
 const tracks=Array.isArray(def.classes)&&def.classes.length?def.classes:[{cls:def.cls,level:l}];if(a.classes&&!tracks.some(t=>a.classes.includes(t.cls)&&(!item.class_key||item.class_key===t.cls)&&t.level>=(a.min_level||1)))throw Error('Class or class level does not qualify.');
 if((a.capacity||a.requiresConfigured)&&((a.capacity&&!s.configured.includes(item.key))||(a.requiresConfigured&&!a.requiresConfigured.some(k=>s.configured.includes(k)))||normalizedAbilities(r).filter(x=>s.configured.includes(x.key)).reduce((total,x)=>total+(x.action?.capacity||0),0)>(r.custom_data?.integrated_050x04?.runeCapacity??0)))throw Error('Confirm this Schematic is configured first.');
 if(a.omen){const n=tracks.find(t=>t.cls==='harbinger')?.level||0,cap=n>=17?4:n>=11?3:n>=5?2:1;if(!String(note).trim())throw Error('Enter the designated subject before declaring the Omen.');if((s.omens||[]).length>=cap)throw Error('Active Omen capacity reached. Resolve or dismiss an existing Omen first.');}
 const cost={...(a.costs||{})};if(a.reserve)cost.channeling_reserve=a.reserve;
 if(a.kind==='spell'){
  if(!Number.isInteger(a.spell_level)||a.spell_level<0||a.spell_level>9)throw Error('Invalid spell level.');
  if(!slots(r,a).includes(slot))throw Error('No eligible recorded spell slot selected.');
  if(a.spell_level>0)cost[slot]=1;
  // Enforce 2024 one slotted spell per own turn; other participants' turns need table adjudication.
  if(s.phase==='own'&&r.system_version_id===ed24&&a.spell_level>0&&s.casts.some(x=>x.level>0))throw Error('Only one spell slot may be expended to cast a spell on your turn.');
  if(s.phase==='own'&&r.system_version_id===ed14){
   const validCantrip=x=>x.level===0&&x.timing==='action';
   if((a.timing==='bonus'&&s.casts.some(x=>!validCantrip(x)))||(s.casts.some(x=>x.timing==='bonus')&&!validCantrip({level:a.spell_level,timing:a.timing})))throw Error('2014 Bonus Action spell restriction.');
  }
  s.casts.push({level:a.spell_level,timing:a.timing});
 }
 if(a.energy){const current=resources.energy_capacity?.current;if(!s.energy||['physical','elemental','essence'].some(k=>!Number.isInteger(s.energy[k]))||Object.values(s.energy).some(n=>!Number.isInteger(n)||n<0)||Object.values(s.energy).reduce((x,y)=>x+y,0)!==current)throw Error('Confirm the typed Energy allocation before using this Manifestation.');for(const [k,v] of Object.entries(a.energy)){if(s.energy[k]<v)throw Error('Insufficient '+k+' Energy.');s.energy[k]-=v;}}
 for(const [k,v] of Object.entries(cost)){const p=resources[k];if(!Number.isInteger(v)||v<0||!p||!Number.isInteger(p.current)||p.current<v||p.current>p.max)throw Error('Insufficient '+title(k));p.current-=v;}
 if(a.omen)s.omens=[...(s.omens||[]),{key:item.key,name:item.name,subject:String(note).slice(0,200),declared:s.round,expires:s.round+1}];
 s.used[a.timing]=true;s.log=[{name:String(item.name).slice(0,200),round:s.round,phase:s.phase,timing:a.timing,cost,note:String(note).slice(0,500),at:new Date().toISOString()},...s.log].slice(0,30);
 return patch(r,s,resources);
}
function conduitChange(r,kind,from,to,ack=false){
 if(r.status==='archived'||!supported(r)||!ack)throw Error('Confirm the eligible event at the table.');
 const t=window.ChroniclerIntegrated?.classTracks(r.custom_data?.integrated_050x03).find(t=>t.cls==='conduit');if(!t)throw Error('Conduit class required.');
 const s=state(r),resources=clone(r.resources||{}),pool=resources.energy_capacity,keys=['physical','elemental','essence'];
 if(!pool||!s.energy||keys.some(k=>!Number.isInteger(s.energy[k])||s.energy[k]<0)||keys.reduce((n,k)=>n+s.energy[k],0)!==pool.current)throw Error('Confirm typed Energy allocation first.');
 if(!keys.includes(to)||s.phase!=='own')throw Error('Choose an energy type during your turn.');
 if(kind==='hit'){
  if(s.generationRound===s.round)throw Error('Internal generation already used this turn.');
  const amount=t.level>=7?2:1;if(pool.current+amount>pool.max)throw Error('Not enough capacity. Resolve any discarded or excess energy manually.');
  if(t.level>=7&&from&&keys.includes(from)&&from!==to){s.energy[from]++;s.energy[to]++;}else s.energy[to]+=amount;
  pool.current+=amount;s.generationRound=s.round;s.log=[{name:'Internal generation',round:s.round,note:'Confirmed hostile unarmed hit; +'+amount+' Energy.'},...s.log].slice(0,30);
 }else if(kind==='convert'){
  if(t.level<2||s.used.bonus||!keys.includes(from)||from===to)throw Error('Conversion needs an available Bonus Action and two distinct types.');
  if(t.level>=18||t.sub==='originals:SUB-055')throw Error('Advanced conversion ratio requires table resolution.');
  if(s.energy[from]<2)throw Error('Need two stored points of the source type.');
  s.energy[from]-=2;s.energy[to]++;pool.current--;s.used.bonus=true;s.log=[{name:'Energy Conversion',round:s.round,note:'2 '+from+' → 1 '+to},...s.log].slice(0,30);
 }else throw Error('Unsupported Energy change.');
 return patch(r,s,resources);
}
function resolveOmen(r,index,fulfilled){if(r.status==='archived')throw Error('Archived character is read-only.');const s=state(r);if(!Number.isInteger(index)||!s.omens?.[index])throw Error('Omen not active.');const [x]=s.omens.splice(index,1);s.log=[{name:x.name,round:s.round,note:fulfilled?'Fulfilled — confirmed at table.':'Dismissed — no Fate refund.'},...s.log].slice(0,30);return patch(r,s);}
function configure(r,keys,options={}){if(Array.isArray(keys))window.ChroniclerCompanions?.configurationGuard(r,keys,options.companion===true);if(r.status==='archived')throw Error('Archived character is read-only.');const s=state(r),max=r.custom_data?.integrated_050x04?.runeCapacity;if(!Number.isInteger(max)||!Array.isArray(keys)||new Set(keys).size!==keys.length)throw Error('Configuration unavailable. Save character selections first.');let total=0;for(const key of keys){const a=normalizedAbilities(r).find(x=>x.key===key)?.action;if(!a?.capacity||a.classes&&!a.classes.some(k=>classLevel(r,k)>=(a.min_level||1)))throw Error('Unknown or ineligible Schematic');total+=a.capacity;}if(total>max)throw Error('Rune Capacity exceeded.');s.configured=keys;return patch(r,s);}
function allocate(r,energy){if(r.status==='archived')throw Error('Archived character is read-only.');const s=state(r),keys=['physical','elemental','essence'];if(keys.some(k=>!Number.isInteger(energy[k])||energy[k]<0)||keys.reduce((n,k)=>n+energy[k],0)!==r.resources?.energy_capacity?.current)throw Error('Energy types must add up to your recorded current Energy.');s.energy=Object.fromEntries(keys.map(k=>[k,energy[k]]));return patch(r,s);}
function rest(r,type){if(!['short_rest','long_rest'].includes(type)||r.status==='archived')throw Error('Invalid rest.');const res=clone(r.resources||{}),s=state(r);for(const [k,p] of Object.entries(res)){if(k==='hit_points'||!Number.isInteger(p?.current)||!Number.isInteger(p?.max))continue;let recover=p.recovery_profiles?.[type];if(recover===undefined&&(p.recovery===type||p.recovery==='short_or_long_rest'))recover='full';if(type==='long_rest'&&['runic_charges','fate','channeling_reserve','energy_capacity','foretell'].includes(k))recover='full';if(recover==='full')p.current=p.max;else if(Number.isInteger(recover)&&recover>0)p.current=Math.min(p.max,p.current+recover);}if(type==='long_rest'&&res.energy_capacity)s.energy=null;s.phase='outside';s.omens=[];s.used={action:false,bonus:false,reaction:false};s.casts=[];s.log=[{name:type==='long_rest'?'Long Rest':'Short Rest',round:s.round,note:'Recorded resource recovery only; health and special recovery resolved manually.'},...s.log].slice(0,30);return patch(r,s,res);}
function normalizedAbilities(r){const saved=(r.abilities||[]).map(x=>{const a=window.ChroniclerHubActions?.normalize(r,x)||x;return window.ChroniclerCompanions?.normalize(r,a)||a;});return [...saved,...(window.ChroniclerCompanions?.grantedFrames(r,saved)||[])];}
function canonicalItems(r){
 const saved=normalizedAbilities(r),extra=window.ChroniclerHubActions?.discover(r)||[],known=new Set(saved.map(x=>x.key).filter(Boolean));
 const commands=window.ChroniclerHubActions?.constructCommands(r,saved)||[];
 const result=[...basics(r),...saved,...extra.filter(x=>!known.has(x.key)),...commands,...(r.spells||[]).filter(x=>!saved.some(y=>y.action?.kind==='spell'&&(x?.key?x.key===y.key:String(x?.name||x)===y.name))).map(x=>typeof x==='string'?{name:x,manualSpell:true}:{...x,manualSpell:true})],seen=new Set();
 return result.filter(x=>{const k=x.key||((x.manualSpell?'spell:':'name:')+String(x.name||x));if(seen.has(k))return false;seen.add(k);return true;}).map(x=>window.ChroniclerCompanions?.route(r,x)||x);
}
function sourceFor(item){
 const v=item.manualSpell?'Spells':viewFor(item);
 if(v!=='Actions')return v;
 if(item.action?.kind==='basic')return ['Attack','Opportunity Attack'].includes(item.name)?'Attacks':'Basic actions';
 if(/^core:runeforger:(?:command-construct|deploy-sentinel|modular-companion|restore-construct|direct-sensor|perceive-sensor|coordinated-operation|advanced-architecture)$/.test(item.key||''))return 'Schematics';
 if(/^core:conduit:(?:absorption|energy-conversion)$/.test(item.key||''))return 'Manifestations';
 return 'Class features';
}
function matches(item,timing,source,query,r){
 const a=item.action||{},text=(String(item.name||item)+(item.name==='Ready'?' hold action':'')+' '+(item.name==='Attack'?(window.ChroniclerSessionReady?.equippedWeapons?.(r)||[]).map(x=>x.name).join(' '):'')).toLowerCase();
 return (source==='All abilities'||source===sourceFor(item)||source==='Class features'&&/^core:runeforger:(coordinated-operation|advanced-architecture)$/.test(item.key||''))&&text.includes(query.toLowerCase())&&(timing==='all'||timing==='limited'&&(a.kind==='spell'&&a.spell_level>0||Object.keys(a.costs||{}).length>0||a.reserve||a.energy)||timing==='other'&&!['action','bonus','reaction'].includes(a.timing)||a.timing===timing);
}
function unavailable(r,item,s=state(r)){
 const a=item.action||{};
 if(r._campaignReadOnly||r.status==='archived')return 'Read-only character';
 if(a.classes&&!a.classes.some(k=>classLevel(r,k)>=(a.min_level||1)))return 'Class or level does not qualify';
 if(a.referenceOnly)return 'Table resolution required';
 if(a.capacity&&!s.configured.includes(item.key)||a.requiresConfigured&&!a.requiresConfigured.some(k=>s.configured.includes(k)))return 'Configure the required Schematic first';
 if(a.capacity||a.requiresConfigured){const max=r.custom_data?.integrated_050x04?.runeCapacity;if(!Number.isInteger(max)||normalizedAbilities(r).filter(x=>s.configured.includes(x.key)).reduce((n,x)=>n+(x.action?.capacity||0),0)>max)return 'Review Rune Capacity';}
 if(s.phase==='outside')return 'Start your turn first';
 if(a.timing!=='reaction'&&s.phase!=='own')return 'Not your turn';
 if(s.used[a.timing])return title(a.timing)+' already used';
 if(a.kind==='spell'&&!slots(r,a).length)return 'No eligible slot';
 const costs={...a.costs,...(a.reserve?{channeling_reserve:a.reserve}:{})};for(const [k,n] of Object.entries(costs))if(!Number.isInteger(r.resources?.[k]?.current)||r.resources[k].current<n)return 'Insufficient '+title(k);
 if(a.energy&&Object.entries(a.energy).some(([k,n])=>!Number.isInteger(s.energy?.[k])||s.energy[k]<n))return 'Insufficient or unallocated Energy';
 return '';
}
function viewFor(item){const k=String(item?.key||item?.id||''),a=item?.action||{};if(a.kind==='spell'||/^srd(?:2014|2024):spell/.test(k))return 'Spells';if(/^originals:SCH-/.test(k)||a.capacity)return 'Schematics';if(/^originals:MAN-/.test(k))return 'Manifestations';if(/^originals:(?:OMN|SGN|INT)-/.test(k)||k==='core:harbinger:foretell'||a.omen)return 'Omens';return 'Actions';}
function views(r){const classes=window.ChroniclerIntegrated?.classTracks(r.custom_data?.integrated_050x03)||r.custom_data?.integrated_050x03?.classes||[],has=k=>classes.some(t=>t.cls===k),out=[];if((r.spells||[]).length||Object.keys(r.resources||{}).some(k=>/^spell_slot_|^pact_magic$/.test(k))||classes.some(t=>['bard','cleric','druid','paladin','ranger','sorcerer','warlock','wizard'].includes(t.cls)))out.push('Spells');for(const [cls,v] of [['runeforger','Schematics'],['conduit','Manifestations'],['harbinger','Omens']])if(has(cls)||(r.abilities||[]).some(x=>viewFor(x)===v))out.push(v);return out;}
function mount({panel,r,button,save,view='Actions',uiState={},openCheck,openRoll,openCompanions}){
 if(!supported(r))return false;const s=state(r),go=(fn)=>{try{if(r._campaignReadOnly||r.status==='archived')throw Error('Character is read-only.');save(fn());}catch(e){out.textContent=e.message;}},out=E('p');out.setAttribute('role','status');
 const unified=view==='Actions',special=views(r),management=[];const managed=(node,source)=>{management.push([node,source]);panel.append(node);};
 const toolbar=E('div');toolbar.className='pa-turn pa-turn-controls';toolbar.append(E('strong',s.phase==='outside'?(window.ChroniclerCompanions?.available(r)?'No local turn tracked':'Combat not started'):s.phase==='own'?'Turn '+s.round:'Between turns'),button('Start my turn',()=>go(()=>start(r))),button('End my turn',()=>go(()=>end(r))));const turnBand=E('div');turnBand.className='pa-turn-band';turnBand.append(toolbar);panel.append(turnBand);
 const counters=E('div');counters.className='pa-turn pa-turn-budget';for(const k of ['action','bonus','reaction']){const n=E('span',title(k)+' '+(s.used[k]?'✓':'○'));n.title=title(k)+' · '+(s.used[k]?'Used':'Available');n.className=s.used[k]?'pa-used':'pa-ready';counters.append(n);}out.className='pa-feedback';turnBand.append(counters);panel.append(out);if((unified&&special.includes('Spells'))||view==='Spells'){const pools=E('div');pools.className='pa-turn';for(const [key,p] of Object.entries(r.resources||{})){if(/^spell_slot_\d+$|^pact_magic$/.test(key)&&Number.isInteger(p?.max))pools.append(E('span',title(key)+' · '+p.current+' / '+p.max));}if(pools.children.length)managed(pools,'Spells');}
 if((view==='Omens'||unified&&special.includes('Omens'))&&(s.omens||[]).length){const box=E('section');box.append(E('h4','Active Omens'));s.omens.forEach((x,i)=>{box.append(E('p',x.name+' · '+x.subject+' · expires end of turn '+x.expires),button('Confirm fulfilled',()=>go(()=>resolveOmen(r,i,true))),button('Dismiss',()=>go(()=>resolveOmen(r,i,false))));});managed(box,'Omens');}
 const items=canonicalItems(r);
 const configured=normalizedAbilities(r).filter(x=>x.action?.capacity);
 if((view==='Schematics'||unified&&special.includes('Schematics'))&&configured.length){
  const box=E('details');box.className='pa-configure';box.open=view==='Schematics';box.append(E('summary','At rest: configure schematics · '+configured.filter(x=>s.configured.includes(x.key)).reduce((n,x)=>n+x.action.capacity,0)+' / '+(r.custom_data?.integrated_050x04?.runeCapacity??'—')+' capacity'));
  const grid=E('div');grid.className='pa-config-grid';const checks=[],meter=E('small'),readonly=r._campaignReadOnly||r.status==='archived',max=r.custom_data?.integrated_050x04?.runeCapacity;
  for(const item of configured){const lab=E('label'),inp=E('input');lab.className='pa-config-option';inp.type='checkbox';inp.checked=s.configured.includes(item.key);inp.disabled=readonly;checks.push([item.key,inp,item.action.capacity]);lab.append(inp,E('span',item.name),E('small',String(item.action.capacity)));grid.append(lab);}
  const confirmConfig=button('Confirm configuration at rest',()=>go(()=>configure(r,checks.filter(x=>x[1].checked).map(x=>x[0]))));function updateCapacity(){const total=checks.filter(x=>x[1].checked).reduce((n,x)=>n+x[2],0);meter.textContent=total+' / '+(max??'—')+' selected'+(Number.isInteger(max)&&total>max?' · Over capacity':'');confirmConfig.disabled=!!readonly||!Number.isInteger(max)||total>max;}
  for(const [,n] of checks)n.onchange=updateCapacity;updateCapacity();box.append(E('small','Choose the schematics you prepare at rest. Only configured schematics can be used in play.'),grid,meter,confirmConfig);managed(box,'Schematics');
 }

 if((view==='Manifestations'||unified&&special.includes('Manifestations'))&&r.resources?.energy_capacity){const box=E('details');box.append(E('summary','Allocate stored Energy types'));const vals={};for(const k of ['physical','elemental','essence']){const lab=E('label',title(k)),i=E('input');i.type='number';i.min=0;i.max=r.resources.energy_capacity.max;i.value=s.energy?.[k]??0;vals[k]=i;lab.append(i);box.append(lab);}box.append(button('Confirm allocation',()=>go(()=>allocate(r,Object.fromEntries(Object.entries(vals).map(([k,i])=>[k,i.valueAsNumber]))))));managed(box,'Manifestations');}
 if((view==='Manifestations'||unified&&special.includes('Manifestations'))&&r.resources?.energy_capacity&&window.ChroniclerIntegrated?.classLevel(r.custom_data?.integrated_050x03,'conduit')){
  const box=E('details');box.append(E('summary','Generate or convert Energy'),E('small','Confirm a genuine unarmed hit; no more than once per turn. Alternative Magic action, absorption, expanded conversion and excess Energy require manual resolution.'));
  const tools=['physical','elemental','essence'];const picker=(label)=>{const l=E('label',label),sel=E('select');for(const k of tools){const o=E('option',title(k));o.value=k;sel.append(o);}l.append(sel);box.append(l);return sel;};
  const to=picker('Energy type to gain'),from=picker('Source type (for conversion or second point at level 7+)'),ack=E('input');ack.type='checkbox';const l=E('label','Confirm eligible event at table');l.append(ack);box.append(l,button('Record internal generation',()=>go(()=>conduitChange(r,'hit',from.value,to.value,ack.checked))));if(window.ChroniclerIntegrated.classLevel(r.custom_data?.integrated_050x03,'conduit')>=2)box.append(button('Convert 2 to 1 (Bonus Action)',()=>go(()=>conduitChange(r,'convert',from.value,to.value,ack.checked))));managed(box,'Manifestations');
 }
 if(unified){for(const v of special){const relevant=(window.ChroniclerSessionReady?.stats(r)||[]).filter(t=>v==='Spells'?t.kind==='Spell':t.cls===({Schematics:'runeforger',Manifestations:'conduit',Omens:'harbinger'})[v]);if(relevant.length){const bar=E('div');bar.className='pa-class-stats';for(const x of relevant)bar.append(E('small',title(x.cls)+' · '+x.ability.toUpperCase()+' · HIT '+(x.attack>=0?'+':'')+x.attack+' · DC '+x.dc));managed(bar,v);}}}
 const filters=E('div');filters.className='pa-filters';let filter=uiState.timing||'all',source=unified?(uiState.source||'All abilities'):view;const fbuttons=[],sources=E('div');sources.className='pa-filters pa-sources';
 const allowedSources=['All abilities','Attacks','Class features',...special,'Basic actions'];if(unified&&!allowedSources.includes(source))source='All abilities';
 const sourceButtons=[];
 if(unified){for(const key of allowedSources){const b=button(key,()=>{source=key;uiState.source=key;draw();});sourceButtons.push([key,b]);sources.append(b);}sources.setAttribute('aria-label','Ability source');}
 for(const [key,label] of [['all','All'],['action','Action'],['bonus','Bonus Action'],['reaction','Reaction'],['other','Other'],['limited','Limited use']]){const b=button(label,()=>{filter=key;uiState.timing=key;draw();});fbuttons.push([key,b]);filters.append(b);}filters.setAttribute('aria-label','Action timing');
 const list=E('div');list.className='pa-list';const basicRow=E('section');basicRow.className='pa-basic-section';const q=E('input');q.placeholder='Search actions';q.setAttribute('aria-label',q.placeholder);q.value=uiState.query||'';const search=E('div');search.className='pa-search';search.append(q);const advanced=E('details');advanced.className='pa-advanced';advanced.open=!!(q.value||source!=='All abilities'&&unified||uiState.advancedOpen);advanced.ontoggle=()=>uiState.advancedOpen=advanced.open;advanced.append(E('summary','Search & filter'));advanced.append(search);if(unified)panel.append(sources);const tools=E('div');tools.className='pa-filter-band';tools.append(filters,advanced);panel.append(tools);for(const [node] of management)panel.append(node);panel.append(list,basicRow);
 
 const isConstruct=i=>/^originals:SCH-(012|033|036)$/.test(i.key||'')||/^core:runeforger:(?:command-construct|deploy-sentinel|modular-companion|restore-construct|coordinated-operation|advanced-architecture)$/.test(i.key||'');
 function unconfigured(i){const a=i.action||{};return !!(a.capacity&&!s.configured.includes(i.key)||a.requiresConfigured&&!a.requiresConfigured.some(k=>s.configured.includes(k)));}
 function actionRow(item){
   const a=item.action,box=E('div'),id=item.key||item.name;box.className='pa-action-row pa-flat-action';box.dataset.actionKey=id;
   const row=E('div');row.className='pa-flat-line';const titleBox=E('div');titleBox.className='pa-action-name';const label=button(item?.name||String(item),()=>toggle());label.className='pa-action-link';label.setAttribute('aria-expanded','false');titleBox.append(label);
   const group=sourceFor(item);if(a?.kind==='spell')titleBox.append(E('small',a.spell_level===0?'Cantrip':'Level '+a.spell_level));else if(item.tier)titleBox.append(E('small','Tier '+item.tier+(a?.capacity&&!s.configured.includes(item.key)?' · Not configured':'')));else if(group!=='Basic actions'&&group!=='Attacks')titleBox.append(E('small',group));
   const pools=Object.entries(a?.costs||{}).map(([k,v])=>v+' '+title(k)+(Number.isInteger(r.resources?.[k]?.current)&&Number.isInteger(r.resources?.[k]?.max)?' · '+r.resources[k].current+'/'+r.resources[k].max:''));
   const cost=[...pools,...Object.entries(a?.energy||{}).map(([k,v])=>v+' '+title(k)+(Number.isInteger(s.energy?.[k])?' · '+s.energy[k]+' stored':'')),...(a?.reserve?[a.reserve+' Reserve'+(r.resources?.channeling_reserve?' · '+r.resources.channeling_reserve.current+'/'+r.resources.channeling_reserve.max:'')]:[])].join(', ');
   const timing=E('small',a?title(a.timing):'Table');timing.className='pa-action-timing';const costText=E('small',cost||(a?.referenceOnly?'Reference':''));costText.className='pa-action-cost';row.append(titleBox,timing,costText);box.append(row);
   const detail=E('div');detail.className='pa-action-popover';detail.hidden=true;detail.setAttribute('role','group');detail.setAttribute('aria-label',item.name+' details');const close=()=>{detail.hidden=true;label.setAttribute('aria-expanded','false');};const toggle=()=>{const was=detail.hidden;for(const x of panel.querySelectorAll?.('.pa-action-popover')||[])x.hidden=true;detail.hidden=!was;label.setAttribute('aria-expanded',String(was));if(was&&detail.style&&label.getBoundingClientRect){const t=label.getBoundingClientRect(),w=Math.min(340,window.innerWidth-20);detail.style.left=Math.max(10,Math.min(t.left,window.innerWidth-w-10))+'px';detail.style.top=Math.max(10,Math.min(t.bottom+5,window.innerHeight-detail.getBoundingClientRect().height-8))+'px';}};const head=E('div');head.className='pa-popover-head';head.append(E('strong',item.name),button('×',close));detail.append(head);detail.onkeydown=e=>{if(e.key==='Escape')close();};box.append(detail);
   if(item.description)detail.append(E('p',item.description));if(a?.source)detail.append(E('small',a.source));
   const attack=item.name==='Attack'||item.name==='Opportunity Attack';
   if(attack&&a?.kind==='basic'&&openCheck){const sub=E('div');sub.className='pa-weapon-options';window.ChroniclerSessionReady?.mount({panel:sub,r,button,save,openCheck,openRoll,kind:'Attacks',attackKind:item.name==='Opportunity Attack'?'opportunity':'attack',compact:true});if(item.name==='Attack')box.append(sub);else detail.append(sub);}
   if(a?.companionManaged&&openCompanions){detail.append(button('Open Companions',openCompanions));return box;}
   if(!a||a.referenceOnly||!['action','bonus','reaction'].includes(a.timing)){detail.append(E('small','Table resolution · no automated use.'));return box;}
   if(a.kind==='spell'&&a.concentration)detail.append(E('small','Concentration — track using Effects.'));
   const slot=E('select');if(a.kind==='spell'){for(const k of slots(r,a)){const o=E('option',k==='none'?'No slot (cantrip)':title(k));o.value=k;slot.append(o);}detail.append(slot);}
   const note=E('input');note.placeholder=a.omen?'Designated subject (required)':'Target / physical roll / note (optional)';const confirm=E('label'),ack=E('input');confirm.className='pa-confirm';ack.type='checkbox';confirm.append(ack,document.createTextNode(' Confirm requirements at table'));
   const deployment=isConstruct(item)&&/deploy/i.test(item.name),record=button(item.name==='Attack'?'Record Attack action once':deployment?'Record use (table only)':'Record use',()=>go(()=>command(r,item,a.kind==='spell'?slot.value:'none',note.value,ack.checked)));const reason=unavailable(r,item,s);record.disabled=!!reason;const inputs=E('div');inputs.className='pa-record-controls';inputs.append(note,confirm,record);if(reason){const why=E('small',reason);why.className='pa-unavailable';inputs.append(why);}if(item.name==='Attack')detail.append(E('small','Record once; make all permitted attacks within it.'));if(deployment)detail.append(E('small','Recording the cost does not create a companion instance.'));detail.append(inputs);return box;
 }
 let basicCleanup=null;
 function draw(){
  basicCleanup?.();basicCleanup=null;list.replaceChildren();basicRow.replaceChildren();for(const [k,b] of fbuttons)b.setAttribute('aria-pressed',String(k===filter));for(const [k,b] of sourceButtons)b.setAttribute('aria-pressed',String(k===source));for(const [n,v] of management)n.hidden=source!==v;
  const filtered=items.filter(i=>matches(i,filter,source,q.value,r)),basic=filtered.filter(i=>sourceFor(i)==='Basic actions'),main=filtered.filter(i=>sourceFor(i)!=='Basic actions');
  // Keep attacks and usable build-specific options prominent. Configuration-only
  // or depleted options stay inspectable, but never crowd the default list.
  const attacks=main.filter(i=>sourceFor(i)==='Attacks'),construct=main.filter(isConstruct),ordinary=main.filter(i=>sourceFor(i)!=='Attacks'&&!isConstruct(i)),ready=[],other=[];
  for(const item of ordinary){const reason=unavailable(r,item,s);if(unconfigured(item)||item.action?.referenceOnly||!item.action||/Insufficient|No eligible slot|Class or level|Review Rune Capacity/.test(reason))other.push(item);else ready.push(item);}
  const section=(label,rows,host=list)=>{if(!rows.length)return;const group=E('section');group.className='pa-group';group.append(E('h4',label));for(const item of rows)group.append(actionRow(item));host.append(group);};
  section('Attacks',attacks);for(const [kind,label] of [['action','Actions'],['bonus','Bonus actions'],['reaction','Reactions'],['other','Other abilities']])section(label,ready.filter(i=>kind==='other'?!['action','bonus','reaction'].includes(i.action?.timing):i.action?.timing===kind));
  if(construct.length){const group=E('details');group.className='pa-construct-group';const known=items.filter(i=>/^originals:SCH-(012|033|036)$/.test(i.key||'')),configuredCount=known.filter(i=>s.configured.includes(i.key)).length;const openKey=source==='Schematics'?'schematicsConstructOpen':'constructOpen';group.open=Object.hasOwn(uiState,openKey)?!!uiState[openKey]:source==='Schematics';group.ontoggle=()=>{uiState[openKey]=!!group.open;};group.append(E('summary','Constructs · '+configuredCount+' / '+known.length+' configured'),E('small',window.ChroniclerCompanions?.available(r)?'Open Companions to deploy or control your Sentinel.':configuredCount?'Record deployment and commands after resolving them at the table.':'Configure a construct at rest before deploying it.'));for(const i of construct.sort((a,b)=>Number(unconfigured(a))-Number(unconfigured(b))||Number(!!a.action?.referenceOnly)-Number(!!b.action?.referenceOnly)))group.append(actionRow(i));list.append(group);}
  if(other.length){const more=E('details');more.className='pa-more-actions';more.open=!!q.value||!!uiState.moreOpen;more.ontoggle=()=>{if(!q.value)uiState.moreOpen=!!more.open;};more.append(E('summary','Reference / unavailable ('+other.length+')'));for(const i of other)more.append(actionRow(i));list.append(more);}
  if(!filtered.length)list.append(E('p','No matching entries. Try another timing or ability source.'));
  basicRow.hidden=!basic.length;
  if(basic.length){basicRow.append(E('h4','Basic actions'));const chips=E('div');chips.className='pa-basic-links';const detail=E('div');detail.className='pa-basic-detail';detail.hidden=true;detail.setAttribute('role','group');let pinned=false,selected=null,closeTimer=null,detach=null;const pairs=[];
   function close(){clearTimeout(closeTimer);detach?.();detach=null;detail.hidden=true;selected=null;pinned=false;for(const [,b] of pairs)b.setAttribute('aria-expanded','false');}
   function schedule(){clearTimeout(closeTimer);if(!pinned)closeTimer=setTimeout(close,160);}
   function position(b){if(!b.getBoundingClientRect||!detail.style)return;const t=b.getBoundingClientRect(),w=Math.min(310,Math.max(160,window.innerWidth-20));detail.style.width=w+'px';detail.style.left=Math.max(10,Math.min(t.left,window.innerWidth-w-10))+'px';const h=detail.getBoundingClientRect().height;detail.style.top=Math.max(10,t.bottom+h+10<=window.innerHeight?t.bottom+6:t.top-h-6)+'px';}
   function openBasic(item,b,pin=false){clearTimeout(closeTimer);if(pin&&pinned&&selected===item){close();return;}if(pinned&&!pin&&selected!==item)return;selected=item;pinned=pin||pinned;detail.replaceChildren();detail.hidden=false;for(const [i,n] of pairs)n.setAttribute('aria-expanded',String(i===item));detail.append(E('strong',item.name+' · Action'),E('p',item.description||'Confirm the rule at the table.'));const reason=unavailable(r,item,s);if(reason)detail.append(E('small',reason));if(pinned){const row=E('div');row.className='pa-basic-buttons';const rec=button('Confirm and record '+item.name,()=>{close();go(()=>command(r,item,'none','Confirmed basic action at table',true));});rec.disabled=!!reason;row.append(rec,button('Close',close));detail.append(row);}position(b);if(!detach&&document.addEventListener){const away=e=>{if(!basicRow.contains(e.target))close();};const scroll=()=>close();document.addEventListener('pointerdown',away,true);document.addEventListener('scroll',scroll,true);window.addEventListener?.('resize',scroll);detach=()=>{document.removeEventListener('pointerdown',away,true);document.removeEventListener('scroll',scroll,true);window.removeEventListener?.('resize',scroll);};}}
   for(const item of basic){const b=button(item.name,()=>openBasic(item,b,true));b.title=item.description||item.name;b.className='pa-basic-link';b.setAttribute('aria-expanded','false');b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')openBasic(item,b);});b.addEventListener('pointerleave',schedule);b.addEventListener('focus',()=>openBasic(item,b));b.addEventListener('blur',schedule);pairs.push([item,b]);chips.append(b);}
   detail.addEventListener('pointerenter',()=>clearTimeout(closeTimer));detail.addEventListener('pointerleave',schedule);detail.addEventListener('keydown',e=>{if(e.key==='Escape'){const b=pairs.find(([i])=>i===selected)?.[1];close();b?.focus();close();}});basicRow.addEventListener('keydown',e=>{if(e.key==='Escape')close();});basicRow.append(chips,detail);
   basicCleanup=close;

  }
 }
 q.oninput=()=>{uiState.query=q.value;draw();};draw();
 const manualSpells=(r.spells||[]).filter(x=>!x?.action&&!['feat','origin'].includes(x?.class_key));if((view==='Spells'||unified&&special.includes('Spells'))&&manualSpells.length){const box=E('details');box.append(E('summary','Record a manually listed spell'),E('small','Confirm spell level, casting time and eligibility from the selected edition. The ledger checks available slots, not spell legality.'));const pick=E('select');for(const x of manualSpells){const o=E('option',typeof x==='string'?x:x.name);o.value=o.textContent;pick.append(o);}const lv=E('select');for(let i=0;i<=9;i++){const o=E('option',i?'Level '+i:'Cantrip');o.value=i;lv.append(o);}const ti=E('select');for(const k of ['action','bonus','reaction']){const o=E('option',title(k));o.value=k;ti.append(o);}const sl=E('select'),ack=E('input');ack.type='checkbox';const l=E('label');l.append(ack,document.createTextNode(' Spell legality, trigger and requirements confirmed at table'));function fill(){sl.replaceChildren();for(const k of slots(r,{spell_level:Number(lv.value)})){const o=E('option',k==='none'?'No slot (cantrip)':title(k));o.value=k;sl.append(o);}}lv.onchange=fill;fill();box.append(pick,lv,ti,sl,l,button('Record manual spell use',()=>go(()=>command(r,{name:pick.value,action:{kind:'spell',spell_level:Number(lv.value),timing:ti.value}},sl.value,'Manually confirmed spell metadata',ack.checked))));managed(box,'Spells');box.hidden=source!=='Spells';}
 const log=E('details');log.append(E('summary','Recent actions ('+s.log.length+')'));for(const x of s.log)log.append(E('p',x.name+(x.note?' — '+x.note:'')));panel.append(log,basicRow);return true;
}
window.ChroniclerPlaytest=Object.freeze({state,start,end,command,conduitChange,resolveOmen,configure,allocate,rest,slots,basics,srdSpell,catalog,srdCatalog,mount,timing,views,viewFor,canonicalItems,sourceFor,matches,unavailable,normalizedAbilities});
})();
