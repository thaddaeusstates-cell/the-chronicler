/* 050X.04 personal action ledger; no campaign/target authority. */
(()=>{
'use strict';
const ed24='a1ce80e7-adfb-453e-87d4-4a786a77582b',ed14='22334a25-51bb-4c58-9d0e-e50c57320c3f';
const E=(tag,t)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;return n;};
const title=s=>String(s).replaceAll('_',' ').replace(/\b\w/g,m=>m.toUpperCase());
const clone=x=>JSON.parse(JSON.stringify(x));
const supported=r=>[ed24,ed14].includes(r.system_version_id);
const blank=()=>({version:1,round:0,phase:'outside',used:{action:false,bonus:false,reaction:false},casts:[],log:[],configured:[],energy:null,omens:[],generationRound:null});
function state(r){const p=r.custom_data?.playtest_050x04;return p?.version===1?{...blank(),...clone(p)}:blank();}
function start(r){const s=state(r);if(r.status==='archived'||!supported(r)||s.phase==='own')throw Error('End your current turn before starting another.');s.round++;s.phase='own';s.used={action:false,bonus:false,reaction:false};s.casts=[];return patch(r,s);}
function end(r){const s=state(r);if(r.status==='archived'||s.phase!=='own')throw Error('Start your turn first.');s.phase='between';s.casts=[];s.omens=(s.omens||[]).filter(x=>x.expires>s.round);return patch(r,s);}
function patch(r,s,resources){return {custom_data:{...r.custom_data,playtest_050x04:s},...(resources?{resources}:{})};}
const base=['Attack','Dash','Disengage','Dodge','Help','Hide','Ready','Search'].map(name=>({name,action:{kind:'basic',timing:'action',resolution:'table_manual'}}));
function basics(r){return [...base,...(r.system_version_id===ed24?['Study','Influence','Utilize']:['Use an Object']).map(name=>({name,action:{kind:'basic',timing:'action'}})),{name:'Opportunity Attack',action:{kind:'basic',timing:'reaction',resolution:'table_manual'}}];}
function timing(t){const a=String(t||'').trim();return /^(BA\b|Bonus Action\b)/i.test(a)?'bonus':/^(R\b|Reaction\b)/i.test(a)?'reaction':/^(A\b|Action\b|1 Action\b)/i.test(a)?'action':'manual';}
function srdSpell(item){const d=item.data||{};if(!Number.isInteger(d.spell_level)||d.spell_level<0||d.spell_level>9||!Array.isArray(d.class_keys))return null;return {id:'srd2024:'+item.key,legacy_id:item.key,name:item.name,category:'spells',name_status:'srd_registry',pages:[],action:{kind:'spell',spell_level:d.spell_level,classes:d.class_keys.map(x=>x.replace(/^class-/,'').toLowerCase()),timing:timing(d.casting_time_text),casting_time:d.casting_time_text,concentration:/concentration/i.test(d.duration_line||''),source:'SRD 5.2.1 · '+item.key,resolution:'table_manual'},rule_text:[d.casting_time_text,d.range_text,d.duration_line].filter(Boolean).join(' · '),review_state:'srd_reference'};}
async function catalog(api){const out=[];for(let i=0;i<12;i++){const r=await api('chronicler_original_catalog_v1?select=record&order=entry_key.asc&limit=100&offset='+i*100);if(!Array.isArray(r))throw Error('Catalog unavailable');out.push(...r.map(x=>x.record));if(r.length<100)break;}if(out.length&&out.length!==990)throw Error('Original catalog incomplete');return out;}
async function srdCatalog(api){const out=[];let cursor=null;for(let i=0;i<12;i++){const r=await api('rpc/chronicler_dnd2024_beta_catalog','POST',{p_type:'spell',p_after:cursor,p_limit:100});if(!r?.success||!Array.isArray(r.items))throw Error('SRD catalog unavailable');out.push(...r.items.map(srdSpell).filter(Boolean));if(!r.next_after)return out;if(cursor===r.next_after)throw Error('Catalog pagination repeated');cursor=r.next_after;}throw Error('Catalog limit');}
function slots(r,a){if(a.spell_level===0)return ['none'];const res=r.resources||{};const ret=[];for(let l=a.spell_level;l<=9;l++){const k='spell_slot_'+l;if(res[k]?.current>0)ret.push(k);}const pact=r.custom_data?.integrated_050x04?.pactSlotLevel;if(res.pact_magic?.current>0&&Number.isInteger(pact)&&pact>=a.spell_level)ret.push('pact_magic');return ret;}
function command(r,item,slot='none',note='',ack=false){
 if(!supported(r)||r.status==='archived')throw Error('This personal sheet cannot record actions.');
 const s=state(r),a=item.action,resources=clone(r.resources||{});if(!a||!['action','bonus','reaction'].includes(a.timing))throw Error('Resolve this action manually at the table.');
 if(s.phase==='outside')throw Error('Start your turn before recording combat actions.');
 if(a.timing!=='reaction'&&s.phase!=='own')throw Error('Action or Bonus Action requires your turn.');
 if(s.used[a.timing])throw Error(title(a.timing)+' already used. Additional actions from features must be resolved manually.');
 if(!ack)throw Error('Confirm the trigger, target and other rule requirements at the table.');
 const def=r.custom_data?.integrated_050x03||{},l=r.progression?.level||1;
 const tracks=Array.isArray(def.classes)&&def.classes.length?def.classes:[{cls:def.cls,level:l}];if(a.classes&&!tracks.some(t=>a.classes.includes(t.cls)&&(!item.class_key||item.class_key===t.cls)&&t.level>=(a.min_level||1)))throw Error('Class or class level does not qualify.');
 if(a.capacity&&(!s.configured.includes(item.key)||(r.abilities||[]).filter(x=>s.configured.includes(x.key)).reduce((total,x)=>total+(x.action?.capacity||0),0)>(r.custom_data?.integrated_050x04?.runeCapacity??0)))throw Error('Confirm this Schematic is configured first.');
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
function configure(r,keys){if(r.status==='archived')throw Error('Archived character is read-only.');const s=state(r),max=r.custom_data?.integrated_050x04?.runeCapacity;if(!Number.isInteger(max)||!Array.isArray(keys)||new Set(keys).size!==keys.length)throw Error('Configuration unavailable. Save character selections first.');let total=0;for(const key of keys){const a=(r.abilities||[]).find(x=>x.key===key)?.action;if(!a?.capacity)throw Error('Unknown Schematic');total+=a.capacity;}if(total>max)throw Error('Rune Capacity exceeded.');s.configured=keys;return patch(r,s);}
function allocate(r,energy){if(r.status==='archived')throw Error('Archived character is read-only.');const s=state(r),keys=['physical','elemental','essence'];if(keys.some(k=>!Number.isInteger(energy[k])||energy[k]<0)||keys.reduce((n,k)=>n+energy[k],0)!==r.resources?.energy_capacity?.current)throw Error('Energy types must add up to your recorded current Energy.');s.energy=Object.fromEntries(keys.map(k=>[k,energy[k]]));return patch(r,s);}
function rest(r,type){if(!['short_rest','long_rest'].includes(type)||r.status==='archived')throw Error('Invalid rest.');const res=clone(r.resources||{}),s=state(r);for(const [k,p] of Object.entries(res)){if(k==='hit_points'||!Number.isInteger(p?.current)||!Number.isInteger(p?.max))continue;let recover=p.recovery_profiles?.[type];if(recover===undefined&&(p.recovery===type||p.recovery==='short_or_long_rest'))recover='full';if(type==='long_rest'&&['runic_charges','fate','channeling_reserve','energy_capacity','foretell'].includes(k))recover='full';if(recover==='full')p.current=p.max;else if(Number.isInteger(recover)&&recover>0)p.current=Math.min(p.max,p.current+recover);}if(type==='long_rest'&&res.energy_capacity)s.energy=null;s.phase='outside';s.omens=[];s.used={action:false,bonus:false,reaction:false};s.casts=[];s.log=[{name:type==='long_rest'?'Long Rest':'Short Rest',round:s.round,note:'Recorded resource recovery only; health and special recovery resolved manually.'},...s.log].slice(0,30);return patch(r,s,res);}
function mount({panel,r,button,save}){
 if(!supported(r))return false;const s=state(r),go=(fn)=>{try{save(fn());}catch(e){out.textContent=e.message;}},out=E('p');out.setAttribute('role','status');
 const toolbar=E('div');toolbar.className='pa-turn';toolbar.append(E('strong',s.phase==='outside'?'Combat not started':s.phase==='own'?'Turn '+s.round:'Between turns'),button('Start my turn',()=>go(()=>start(r))),button('End my turn',()=>go(()=>end(r))));panel.append(toolbar);
 const counters=E('div');counters.className='pa-turn';for(const k of ['action','bonus','reaction']){const n=E('span',title(k)+' · '+(s.used[k]?'Used':'Available'));n.className=s.used[k]?'pa-used':'pa-ready';counters.append(n);}panel.append(counters,out);
 if((s.omens||[]).length){const box=E('section');box.append(E('h4','Active Omens'));s.omens.forEach((x,i)=>{box.append(E('p',x.name+' · '+x.subject+' · expires end of turn '+x.expires),button('Confirm fulfilled',()=>go(()=>resolveOmen(r,i,true))),button('Dismiss',()=>go(()=>resolveOmen(r,i,false))));});panel.append(box);}
 const items=[...basics(r),...(r.abilities||[]).filter(x=>x?.action),...(r.spells||[]).filter(x=>x?.action)];
 const configured=(r.abilities||[]).filter(x=>x.action?.capacity);if(configured.length){const box=E('details');box.append(E('summary','Configured Schematics · confirm at rest'));const checks=[];for(const item of configured){const lab=E('label'),inp=E('input');inp.type='checkbox';inp.checked=s.configured.includes(item.key);checks.push([item.key,inp]);lab.append(inp,document.createTextNode(' '+item.name+' · '+item.action.capacity+' capacity'));box.append(lab);}box.append(button('Confirm configuration',()=>go(()=>configure(r,checks.filter(x=>x[1].checked).map(x=>x[0])))));panel.append(box);}
 if(r.resources?.energy_capacity){const box=E('details');box.append(E('summary','Allocate stored Energy types'));const vals={};for(const k of ['physical','elemental','essence']){const lab=E('label',title(k)),i=E('input');i.type='number';i.min=0;i.max=r.resources.energy_capacity.max;i.value=s.energy?.[k]??0;vals[k]=i;lab.append(i);box.append(lab);}box.append(button('Confirm allocation',()=>go(()=>allocate(r,Object.fromEntries(Object.entries(vals).map(([k,i])=>[k,i.valueAsNumber]))))));panel.append(box);}
 if(r.resources?.energy_capacity&&window.ChroniclerIntegrated?.classLevel(r.custom_data?.integrated_050x03,'conduit')){
  const box=E('details');box.append(E('summary','Generate or convert Energy'),E('small','Confirm a genuine unarmed hit; no more than once per turn. Alternative Magic action, absorption, expanded conversion and excess Energy require manual resolution.'));
  const tools=['physical','elemental','essence'];const picker=(label)=>{const l=E('label',label),sel=E('select');for(const k of tools){const o=E('option',title(k));o.value=k;sel.append(o);}l.append(sel);box.append(l);return sel;};
  const to=picker('Energy type to gain'),from=picker('Source type (for conversion or second point at level 7+)'),ack=E('input');ack.type='checkbox';const l=E('label','Confirm eligible event at table');l.append(ack);box.append(l,button('Record internal generation',()=>go(()=>conduitChange(r,'hit',from.value,to.value,ack.checked))));if(window.ChroniclerIntegrated.classLevel(r.custom_data?.integrated_050x03,'conduit')>=2)box.append(button('Convert 2 to 1 (Bonus Action)',()=>go(()=>conduitChange(r,'convert',from.value,to.value,ack.checked))));panel.append(box);
 }
 const list=E('div');list.className='pa-list';const q=E('input');q.placeholder='Find an action or spell';q.setAttribute('aria-label','Find an action or spell');panel.append(q,list);
 function draw(){list.replaceChildren();for(const item of items.filter(i=>i.name.toLowerCase().includes(q.value.toLowerCase()))){const a=item.action,box=E('details');box.append(E('summary',item.name+' · '+title(a.timing)+(a.kind==='spell'?' · '+(a.spell_level===0?'Cantrip':'Level '+a.spell_level):'')));if(item.description)box.append(E('p',item.description));if(a.source)box.append(E('small',a.source));if(a.kind==='spell'&&a.concentration)box.append(E('small','Concentration — track manually.'));const cost=Object.entries(a.costs||{}).map(([k,v])=>v+' '+title(k)).join(', ');if(cost||a.reserve)box.append(E('p',[cost,a.reserve?a.reserve+' Channeling Reserve':''].filter(Boolean).join(' · ')));if(!['action','bonus','reaction'].includes(a.timing)){box.append(E('p','Resolve longer casting or special timing at the table.'));list.append(box);continue;}const slot=E('select');if(a.kind==='spell'){for(const k of slots(r,a)){const o=E('option',k==='none'?'No slot (cantrip)':title(k));o.value=k;slot.append(o);}box.append(slot);}
 const note=E('input');note.placeholder=a.omen?'Designated subject (required)':'Target / physical roll / note (optional)';const label=E('label'),ack=E('input');ack.type='checkbox';label.append(ack,document.createTextNode(' Requirements and trigger confirmed at table'));box.append(note,label,button('Record use',()=>go(()=>command(r,item,a.kind==='spell'?slot.value:'none',note.value,ack.checked))));list.append(box);}}
 q.oninput=draw;draw();
 const manualSpells=(r.spells||[]).filter(x=>!x?.action);if(manualSpells.length){const box=E('details');box.append(E('summary','Record a manually listed spell'),E('small','Confirm spell level, casting time and eligibility from the selected edition. The ledger checks available slots, not spell legality.'));const pick=E('select');for(const x of manualSpells){const o=E('option',typeof x==='string'?x:x.name);o.value=o.textContent;pick.append(o);}const lv=E('select');for(let i=0;i<=9;i++){const o=E('option',i?'Level '+i:'Cantrip');o.value=i;lv.append(o);}const ti=E('select');for(const k of ['action','bonus','reaction']){const o=E('option',title(k));o.value=k;ti.append(o);}const sl=E('select'),ack=E('input');ack.type='checkbox';const l=E('label');l.append(ack,document.createTextNode(' Spell legality, trigger and requirements confirmed at table'));function fill(){sl.replaceChildren();for(const k of slots(r,{spell_level:Number(lv.value)})){const o=E('option',k==='none'?'No slot (cantrip)':title(k));o.value=k;sl.append(o);}}lv.onchange=fill;fill();box.append(pick,lv,ti,sl,l,button('Record manual spell use',()=>go(()=>command(r,{name:pick.value,action:{kind:'spell',spell_level:Number(lv.value),timing:ti.value}},sl.value,'Manually confirmed spell metadata',ack.checked))));panel.append(box);}
 const rests=E('div');rests.className='pa-turn';for(const t of ['short_rest','long_rest'])rests.append(button(title(t),()=>{if(confirm('Record '+title(t)+' and recover supported pools? HP and special recovery remain manual.'))go(()=>rest(r,t));}));panel.append(rests);
 const log=E('details');log.append(E('summary','Recent actions ('+s.log.length+')'));for(const x of s.log)log.append(E('p',x.name+(x.note?' — '+x.note:'')));panel.append(log);return true;
}
window.ChroniclerPlaytest=Object.freeze({state,start,end,command,conduitChange,resolveOmen,configure,allocate,rest,slots,basics,srdSpell,catalog,srdCatalog,mount,timing});
})();
