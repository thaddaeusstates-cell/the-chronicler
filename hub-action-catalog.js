/* 050X.05H: explicit, source-backed action discovery. This adapter is a bounded
   registry; it does not infer executable mechanics from arbitrary feature prose. */
(()=>{
'use strict';
const id24='a1ce80e7-adfb-453e-87d4-4a786a77582b',id14='22334a25-51bb-4c58-9d0e-e50c57320c3f';
const tracks=r=>window.ChroniclerIntegrated?.classTracks(r.custom_data?.integrated_050x03)||[];
const slug=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const pool=(r,k)=>Number.isInteger(r.resources?.[k]?.max)&&r.resources[k].max>=0;
const ref=(edition,cls)=>'SRD '+(edition==='2024'?'5.2.1':'5.1')+' · '+cls+' class feature';
const definitions=[
 // cls, minimum class level, editions, id, name, timing, fixed recorded cost or null,
 // concise source-supported description. null cost + manual flag below = reference only.
 ['barbarian',1,'both','rage','Rage','bonus',{rage:1},'Enter Rage. Confirm armor restrictions and the applicable Rage state at the table. Record the use; damage, resistance, duration and later extension are table-resolved.'],
 ['barbarian',2,'both','reckless','Reckless Attack','manual',null,'Choose Reckless Attack when making your first eligible attack on your turn. Apply the advantage rules at the table; it does not consume another action.'],
 ['bard',1,'both','inspiration','Bardic Inspiration','bonus',{bardic_inspiration:1},'Grant an eligible creature a Bardic Inspiration die. Confirm the target, range and trigger at the table.'],
 ['bard',7,'2024','countercharm','Countercharm','reaction',null,'Use the reaction when an eligible nearby creature fails a saving throw against being Charmed or Frightened. Resolve the reroll at the table.'],
 ['bard',6,'2014','countercharm','Countercharm','action',null,'Start a performance to provide the source-defined protections against charm and fright. Resolve duration and eligibility at the table.'],
 ['cleric',2,'both','turn-undead','Turn Undead','action',{channel_divinity:1},'Use Channel Divinity to turn eligible Undead. Confirm targets, saving throws, range and effects at the table.'],
 ['cleric',2,'2024','divine-spark','Divine Spark','action',{channel_divinity:1},'Use Channel Divinity to heal or harm an eligible creature. Resolve dice, save and effect at the table.'],
 ['cleric',10,'both','divine-intervention','Divine Intervention','action',null,'Check the edition-specific Divine Intervention requirements and recovery; confirm the effect at the table.',true],
 ['druid',2,'2024','wild-shape','Wild Shape','bonus',{wild_shape:1},'Assume an eligible Beast form. The transformation and separate creature statistics are table-resolved.'],
 ['druid',2,'2014','wild-shape','Wild Shape','action',{wild_shape:1},'Assume an eligible Beast form. Subclass-specific timing and transformation statistics remain table-resolved.'],
 ['druid',2,'2024','wild-companion','Wild Companion','action',null,'Cast Find Familiar by spending the eligible spell slot or Wild Shape use. Confirm the chosen payment and familiar at the table.',true],
 ['fighter',1,'both','second-wind','Second Wind','bonus',{second_wind:1},'Regain HP equal to the physical d10 roll plus Fighter level. Confirm the healing separately through HP controls.'],
 ['fighter',2,'both','action-surge','Action Surge','manual',null,'An additional action on your turn; apply edition restrictions. The current single-action ledger cannot represent this extra action; adjust the recorded pool and resolve it at the table.',true],
 ['fighter',9,'both','indomitable','Indomitable','manual',null,'Reroll an eligible failed saving throw under the edition-specific rules. It has no ordinary action cost; adjust the use and resolve the result at the table.',true],
 ['monk',1,'both','martial-arts','Martial Arts — Unarmed Strike','bonus',{},'Confirm Martial Arts eligibility and the edition-specific trigger; resolve the physical unarmed attack.'],
 ['monk',2,'2014','flurry','Flurry of Blows','bonus',{ki:1},'After the eligible Attack action, make the granted unarmed strikes. Resolve attacks and damage at the table.'],
 ['monk',2,'2024','flurry','Flurry of Blows','bonus',{focus_points:1},'Spend Focus to make the granted unarmed strikes. Resolve the number of attacks from your class level.'],
 ['monk',2,'2014','patient-defense','Patient Defense','bonus',{ki:1},'Spend Ki to take the Dodge action as a Bonus Action.'],
 ['monk',2,'2024','patient-defense','Patient Defense','bonus',null,'Disengage as a Bonus Action, or spend Focus for the additional source-defined benefits. Confirm free or paid version at the table.',true],
 ['monk',2,'2014','step-of-wind','Step of the Wind','bonus',{ki:1},'Spend Ki to Disengage or Dash under the feature rules; apply jump benefits at the table.'],
 ['monk',2,'2024','step-of-wind','Step of the Wind','bonus',null,'Dash as a Bonus Action, or spend Focus for the enhanced option. Confirm the version and movement at the table.',true],
 ['monk',3,'2014','deflect','Deflect Missiles','reaction',{},'When hit by an eligible ranged weapon attack, use your Reaction to reduce damage. A return attack has additional requirements and cost.'],
 ['monk',3,'2024','deflect','Deflect Attacks','reaction',{},'When hit by an eligible attack, use your Reaction to reduce damage. A redirected attack has additional requirements and cost.'],
 ['monk',4,'both','slow-fall','Slow Fall','reaction',{},'When falling, use your Reaction to reduce falling damage by the eligible amount.'],
 ['monk',5,'both','stunning-strike','Stunning Strike','manual',null,'Apply on a qualifying hit; confirm the Focus/Ki cost and edition-specific save, frequency and duration at the table.',true],
 ['paladin',1,'2014','lay-hands','Lay on Hands','action',null,'Spend a chosen amount of the recorded healing pool on an eligible target. Confirm healing or other permitted use at the table.',true],
 ['paladin',1,'2024','lay-hands','Lay on Hands','bonus',null,'Spend a chosen amount of the recorded healing pool on an eligible target. Confirm healing or other permitted use at the table.',true],
 ['paladin',2,'2024','smite','Paladin’s Smite','bonus',null,'Cast Divine Smite after a qualifying hit; confirm the free cast or slot payment and the spell rules at the table.',true],
 ['paladin',3,'2024','divine-sense','Divine Sense','bonus',{channel_divinity:1},'Expend Channel Divinity for the feature’s detection effect. Confirm duration and nearby creatures at the table.'],
 ['paladin',1,'2014','divine-sense','Divine Sense','action',null,'Detect eligible creatures and consecrated/desecrated places. Uses are table-tracked unless a pool is recorded.',true],
 ['paladin',9,'2024','abjure-foes','Abjure Foes','action',{channel_divinity:1},'Use Channel Divinity against eligible creatures, with the source-defined saving throw and effects.'],
 ['ranger',1,'2024','favored-enemy','Favored Enemy — Hunter’s Mark','bonus',null,'Cast Hunter’s Mark with a recorded free use or a spell slot, or transfer it when eligible. Confirm the version and cost at the table.',true],
 ['ranger',10,'2024','tireless','Tireless','action',null,'Gain temporary HP under the feature’s rules. Confirm remaining uses and the total at the table.',true],
 ['ranger',14,'2024','natures-veil','Nature’s Veil','bonus',null,'Become Invisible using the feature’s recorded or table-tracked uses; confirm duration and requirements.',true],
 ['ranger',14,'2014','vanish','Vanish — Hide','bonus',{},'Use Hide as a Bonus Action; resolve the check at the table.'],
 ['rogue',2,'both','cunning-action','Cunning Action — Dash, Disengage or Hide','bonus',{},'Choose one of Dash, Disengage or Hide as a Bonus Action.'],
 ['rogue',3,'2024','steady-aim','Steady Aim','bonus',{},'If eligible, use a Bonus Action to gain Advantage on the next attack; movement restrictions are table-resolved.'],
 ['rogue',5,'both','uncanny-dodge','Uncanny Dodge','reaction',{},'When an attacker you can see hits you, use your Reaction to halve the eligible attack damage. Apply damage through HP controls.'],
 ['sorcerer',1,'2024','innate-sorcery','Innate Sorcery','bonus',{innate_sorcery:1},'Activate the source-defined sorcerous state, with bonuses and duration resolved at the table.'],
 ['sorcerer',2,'2014','font-of-magic','Font of Magic — Convert spell slots / Sorcery Points','bonus',null,'Choose an eligible conversion and confirm the edition-specific slot and point exchange. Resolve the transaction at the table.',true],
 ['sorcerer',2,'2024','font-create','Font of Magic — Create spell slot','bonus',null,'Spend the eligible Sorcery Points to create a spell slot. Confirm the conversion at the table.',true],
 ['sorcerer',2,'2024','font-convert','Font of Magic — Convert spell slot','manual',null,'Expend an eligible spell slot to gain Sorcery Points; no action is required. Confirm the transfer at the table.',true],
 ['warlock',2,'2024','magical-cunning','Magical Cunning','manual',null,'Perform the source-defined one-minute rite; confirm eligible Pact Magic slot recovery at the table.',true],
 ['wizard',1,'both','arcane-recovery','Arcane Recovery','manual',null,'After a qualifying Short Rest, recover eligible spell slots up to the source-defined limit; table-resolve the slot selection.',true],
];
function fromDefinition(r,t,d,edition){
 const [cls,min,eds,key,name,timing,cost,description,referenceOnly]=d;
 if(t.cls!==cls||t.level<min||(eds!=='both'&&eds!==edition))return null;
 const missing=cost&&Object.keys(cost).some(k=>!pool(r,k));
 const manual=referenceOnly||cost===null||missing;
 return {key:'core:'+cls+':'+key,name,description:description+(missing?' Required resource pool is not recorded; resolve manually.':''),class_key:cls,category:'features',action:{kind:'ability',classes:[cls],min_level:min,timing,...(cost&&!manual?{costs:cost}:{}),source:ref(edition,cls),resolution:'table_manual',...(manual?{referenceOnly:true}:{})}};
}
function original(r,t){
 const out=[],add=(name,key,timing,min,description,cost=null,referenceOnly=true)=>{
  if(t.level<min)return;const missing=cost&&Object.keys(cost).some(k=>!pool(r,k));out.push({key:'core:'+t.cls+':'+key,name,class_key:t.cls,category:'features',description,action:{kind:'ability',classes:[t.cls],min_level:min,timing,source:'Chronicler Originals · approved draft class rules',resolution:'table_manual',...(referenceOnly||missing?{referenceOnly:true}:{}),...(cost&&!referenceOnly&&!missing?{costs:cost}:{})}});
 };
 if(t.cls==='runeforger'){
  add('Field Technician — Emergency Repair','repair','action',2,'Magic Action: restore 1d8 + INT modifier HP to a willing Construct or unattended object within reach. Cannot restore destroyed objects or missing components.',{runic_charges:1},false);
  add('Runic Strike','runic-strike','manual',1,'Apply the engraved weapon’s source-defined ability and once-per-turn Force damage when eligible. Configure the weapon at a Short or Long Rest.');
  if(t.sub==='originals:SUB-049'){
   add('Modular Companion','modular-companion','manual',3,'At configuration choose the available module(s); review the Sentinel Construct Schematic and the class rules. A live shared construct instance is not yet automated.');
   add('Coordinated Operation','coordinated-operation','manual',6,'When you take the Attack action, forgo one of your attacks to command your construct to make one attack immediately using its Reaction. It cannot make another attack before the beginning of your next turn. This does not use your Bonus Action or Reaction.');
   add('Advanced Architecture — Damage Reduction','advanced-architecture','reaction',10,'When your construct within 60 feet takes damage, spend one Runic Charge and your Reaction to reduce damage by 2d8 + INT modifier.',{runic_charges:1},false);
  }
 }
 if(t.cls==='harbinger')add('Foretell','foretell','action',1,'Magic Action: ask the DM about an observable creature, object, location or situation. Interpretation may be uncertain.',{foretell:1},false);
 if(t.cls==='conduit'){
  add('Absorption','absorption','reaction',1,'Confirm the qualifying incoming damage and source-defined Energy absorption limits. Apply the typed Energy change manually; do not spend a second Reaction.',null,true);
  add('Energy Conversion','energy-conversion','bonus',2,'Use the Generate or convert Energy control in Manifestations to apply the supported conversion and shared Bonus Action ledger.',null,true);
 }
 return out;
}
// SCH tier boundaries are the approved p. 1443–1446 table. Complex hit riders,
// sustained effects, companion instances, and tier V/VI usage remain table-resolved.
const schTiming={2:['bonus',0],8:['action',0],10:['action',1],11:['manual',1],12:['action',1],13:['reaction',1],14:['action',1],15:['manual',1],16:['action',1],17:['action',1],18:['manual',1],19:['action',2],20:['action',2],21:['action',2],22:['bonus',2],24:['action',2],25:['bonus',3],26:['reaction',3],27:['action',3],28:['action',3],29:['action',3],30:['action',4],31:['action',4],32:['action',4],33:['manual',0],34:['action',6],35:['action',6],36:['action',6]};
const schNames={1:'Reinforced Plating',12:'Sentinel Construct',33:'Advanced Construct Frame',36:'Autonomous Colossus'};
const schTier=n=>n<=10?1:n<=18?2:n<=24?3:n<=29?4:n<=33?5:6;
const minTier=t=>[0,1,3,5,9,13,17][t];
// Exact timing from the approved 48 Manifestation source rows (1485–1490).
// New timing-only rows remain references until their typed costs and special prerequisites
// have complete engine support; existing action/cost records retain their approved behavior.
const manTiming=['manual','manual','reaction','bonus','manual','action','action','bonus','action','action','manual','action','action','manual','action','bonus','action','action','action','bonus','bonus','action','action','action','action','manual','action','action','reaction','action','action','action','action','action','action','action','action','manual','bonus','bonus','manual','reaction','action','action','bonus','action','action','action','action'];
const signTiming=['manual','action','action','action','action','bonus','bonus','action','bonus','action','action','action','action','action','action','action','action'];
function normalize(r,item){
 if(!item||typeof item!=='object')return item;
 const match=String(item.key||'').match(/^originals:(SCH|MAN|SGN|OMN|INT)-(\d{3})$/);if(!match)return item;
 const [,kind,num]=match,n=Number(num),cls=kind==='SCH'?'runeforger':kind==='MAN'?'conduit':'harbinger',t=tracks(r).find(t=>t.cls===cls);if(!t||r.system_version_id!==id24)return {...item,action:{...item.action,referenceOnly:true,timing:item.action?.timing||'manual'}};
 if(kind==='SCH'&&n>=1&&n<=36){
  const tier=schTier(n),[timing,cost]=schTiming[n]||['manual',0],min=minTier(tier);
  const base=item.action||{},capacity=Number.isInteger(base.capacity)&&base.capacity>0?base.capacity:Math.max(1,tier-(t.sub==='originals:SUB-049'&&n===12||t.sub==='originals:SUB-051'&&n===25||t.sub==='originals:SUB-052'&&n===24?1:0));
  const manual=t.level<min||timing==='manual'||tier>=5||n===12||[25,29].includes(n)||cost>0&&!pool(r,'runic_charges');
  return {...item,name:schNames[n]||item.name,class_key:cls,tier,description:(item.description||'')+(n===12?' Deploy the inactive configured Sentinel using one Runic Charge and a Magic Action; command an active construct through the command entry. Shared initiative and persistent creature statistics remain table-resolved.':''),action:{...base,kind:'ability',classes:[cls],min_level:min,capacity,timing:n===12?'manual':timing,costs:cost?{runic_charges:cost}:{},source:'Original sourcebook pp. 1443–1446; construct rules pp. 1447–1450',resolution:'table_manual',...(manual?{referenceOnly:true}:{referenceOnly:false})}};
 }
 const base=item.action||{},timing=kind==='MAN'?manTiming[n]:kind==='SGN'?signTiming[n]:kind==='OMN'?'bonus':'reaction';
 if(!timing)return item;
 // No guessed cost or target mechanics: classify newly discovered timing, but retain
 // manually confirmed source effects and existing structured ledger entries.
 return {...item,class_key:cls,action:{...base,kind:base.kind||'ability',classes:[cls],timing,referenceOnly:base.referenceOnly===true||!['action','bonus','reaction'].includes(base.timing)||base.timing!==timing}};
}
function constructCommands(r,abilities){
 const t=tracks(r).find(t=>t.cls==='runeforger');if(!t)return [];
 const active=abilities.filter(x=>/^originals:SCH-(012|033|036)$/.test(x.key)&&x.action?.capacity&&t.level>=(x.action.min_level||1));
 const out=active.length?[{key:'core:runeforger:command-construct',name:'Command Construct',class_key:'runeforger',description:'Confirm a currently deployed and functional configured combat construct. Use your Bonus Action to command an action other than Dodge; it acts immediately after you. No automatically spawned or synchronized construct instance.',action:{kind:'ability',classes:['runeforger'],timing:'bonus',requiresConfigured:active.map(x=>x.key),source:'Original sourcebook · Construct operation',resolution:'table_manual'}},...active.filter(x=>x.key==='originals:SCH-012').map(x=>({key:'core:runeforger:deploy-sentinel',name:'Deploy Sentinel Construct',class_key:'runeforger',description:'Record a Magic Action and one Runic Charge only after confirming the configured inactive Sentinel is actually deployed at the table, no other combat construct is active, and all prerequisites hold. This does not create a separate creature instance.',action:{kind:'ability',classes:['runeforger'],min_level:3,timing:'action',costs:{runic_charges:1},requiresConfigured:[x.key],source:'Original sourcebook · Sentinel Construct',resolution:'table_manual'}}))]:[];
 if(active.length)out.push({key:'core:runeforger:restore-construct',name:'Restore disabled construct',class_key:'runeforger',description:'One hour of work and two Runic Charges for the disabled Sentinel. Colossus cannot be redeployed until the next Long Rest if disabled. Table-resolved maintenance; no automatic spending or instance creation.',action:{kind:'ability',timing:'manual',referenceOnly:true,classes:['runeforger'],source:'Original sourcebook · Construct operation'}});
 if(abilities.some(x=>x.key==='originals:SCH-018'&&x.action?.capacity&&t.level>=(x.action.min_level||3)))for(const [key,name,timing,description] of [['direct-sensor','Direct Surveyor’s Eye','bonus','Direct the movement of a deployed Surveyor’s Eye.'],['perceive-sensor','Perceive through Surveyor’s Eye','action','Magic Action: perceive through the deployed device until the beginning of your next turn. You cannot see through your own eyes during this time.']])out.push({key:'core:runeforger:'+key,name,class_key:'runeforger',description:description+' Confirm the configured device is deployed; location and actual sensor vision remain table-resolved.',action:{kind:'ability',timing,classes:['runeforger'],min_level:3,requiresConfigured:['originals:SCH-018'],source:'Original sourcebook · Surveyor’s Eye',resolution:'table_manual'}});
 return out;
}
// Source-reviewed feat timing, not an inference from arbitrary player text.
// Variable costs and unrecorded per-rest uses are deliberately table-resolved.
const featTiming={26:'reaction',30:'reaction',31:'bonus',32:'reaction',34:'bonus',35:'reaction',36:'reaction',38:'reaction',45:'reaction',47:'reaction',48:'reaction',57:'bonus',62:'bonus',64:'bonus',65:'reaction',68:'reaction',69:'bonus',71:'bonus',72:'reaction'};
function discover(r){
 const edition=r.system_version_id===id24?'2024':r.system_version_id===id14?'2014':null;if(!edition)return [];
 const ts=tracks(r),explicit=ts.flatMap(t=>[...definitions.map(d=>fromDefinition(r,t,d,edition)).filter(Boolean),...(edition==='2024'?original(r,t):[])]);
 // Saved feat/class/source records without action metadata remain reference-only. Do not
 // expose another executable copy of a curated feature or infer timing from its prose.
 const norm=s=>slug(String(s||'').replace(/^(?:\w+ \d+|\w+)\s+—\s+/,'').replace(/\s*\([^)]*\)\s*/g,''));
 const covered=new Set(explicit.map(x=>norm(x.name)));
 const seen=new Set();
 const chosen=Object.entries(r.custom_data?.integrated_050x03?.decisions||{}).filter(([k,a])=>{const [cls,l,grant]=k.split(':');return grant==='asi'&&a?.mode==='feat'&&ts.some(t=>t.cls===cls&&t.level>=Number(l));}).map(([,a])=>a);
 const manual=(r.features||[]).filter(f=>typeof f==='object'&&f?.name&&f.description).map(f=>{const feat=chosen.find(a=>f.name===a.feat+' — feat grants'),id=Number(String(feat?.featId||'').match(/^originals:FET-(\d{3})$/)?.[1]);const timing=edition==='2024'&&featTiming[id]||'manual';return {key:'reference:'+slug(f.name),name:f.name,description:f.description,category:'features',action:{kind:'reference',timing,referenceOnly:true,...(timing!=='manual'?{source:'Chronicler Originals · selected feat rules'}:{})}};}).filter(f=>{const n=norm(f.name);if(!n||covered.has(n)||seen.has(f.key))return false;seen.add(f.key);return true;});
 return [...explicit,...manual];
}
window.ChroniclerHubActions=Object.freeze({discover,definitions,normalize,constructCommands});
})();
