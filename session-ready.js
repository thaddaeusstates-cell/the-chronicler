/* 050X.05 — source-backed personal sheet math. No campaign mutation or target resolution.
   Core gear: SRD 5.1 pp.63–66 / SRD 5.2.1 pp.91–92 (CC BY 4.0). */
(()=>{
'use strict';
const E=(t,s)=>{const n=document.createElement(t);if(s!=null)n.textContent=s;return n};
const signed=n=>n==null?'—':(n>=0?'+':'')+n;
const ed=r=>r.system_version_id==='22334a25-51bb-4c58-9d0e-e50c57320c3f'?'2014':r.system_version_id==='a1ce80e7-adfb-453e-87d4-4a786a77582b'?'2024':null;
const mod=(r,k)=>{const v=r.attributes?.[k],n=typeof v==='number'?v:v?.score;return Number.isInteger(n)?Math.floor((n-10)/2):null};
const tracks=r=>window.ChroniclerIntegrated.classTracks(r.custom_data?.integrated_050x03);
const level=(r,k)=>tracks(r).find(t=>t.cls===k)?.level||0;
const pb=r=>Number.isInteger(r.progression?.level)&&r.progression.level>=1&&r.progression.level<=20?2+Math.floor((r.progression.level-1)/4):null;
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
const weapons=[
 ['Club','1d4','Bludgeoning','simple','str','Light'],['Dagger','1d4','Piercing','simple','finesse','Light, thrown 20/60'],['Greatclub','1d8','Bludgeoning','simple','str','Two-handed'],['Handaxe','1d6','Slashing','simple','str','Light, thrown 20/60'],['Javelin','1d6','Piercing','simple','str','Thrown 30/120'],['Light Hammer','1d4','Bludgeoning','simple','str','Light, thrown 20/60'],['Mace','1d6','Bludgeoning','simple','str',''],['Quarterstaff','1d6','Bludgeoning','simple','str','Versatile','1d8'],['Sickle','1d4','Slashing','simple','str','Light'],['Spear','1d6','Piercing','simple','str','Thrown 20/60, versatile','1d8'],['Dart','1d4','Piercing','simple','finesse','Thrown 20/60'],['Light Crossbow','1d8','Piercing','simple','dex','Loading, two-handed, range 80/320'],['Shortbow','1d6','Piercing','simple','dex','Two-handed, range 80/320'],['Sling','1d4','Bludgeoning','simple','dex','Range 30/120'],
 ['Battleaxe','1d8','Slashing','martial','str','Versatile','1d10'],['Flail','1d8','Bludgeoning','martial','str',''],['Glaive','1d10','Slashing','martial','str','Heavy, reach, two-handed'],['Greataxe','1d12','Slashing','martial','str','Heavy, two-handed'],['Greatsword','2d6','Slashing','martial','str','Heavy, two-handed'],['Halberd','1d10','Slashing','martial','str','Heavy, reach, two-handed'],['Lance','1d10','Piercing','martial','str','Reach; special handling'],['Longsword','1d8','Slashing','martial','str','Versatile','1d10'],['Maul','2d6','Bludgeoning','martial','str','Heavy, two-handed'],['Morningstar','1d8','Piercing','martial','str',''],['Pike','1d10','Piercing','martial','str','Heavy, reach, two-handed'],['Rapier','1d8','Piercing','martial','finesse',''],['Scimitar','1d6','Slashing','martial','finesse','Light'],['Shortsword','1d6','Piercing','martial','finesse','Light'],['Trident','1d8','Piercing','martial','str','Thrown 20/60, versatile','1d10'],['War Pick','1d8','Piercing','martial','str','Versatile','1d10'],['Warhammer','1d8','Bludgeoning','martial','str','Versatile','1d10'],['Whip','1d4','Slashing','martial','finesse','Reach'],['Blowgun','1','Piercing','martial','dex','Loading, range 25/100'],['Hand Crossbow','1d6','Piercing','martial','dex','Light, loading, range 30/120'],['Heavy Crossbow','1d10','Piercing','martial','dex','Heavy, loading, two-handed, range 100/400'],['Longbow','1d8','Piercing','martial','dex','Heavy, two-handed, range 150/600']
];
const armor=[['Padded Armor','light',11,0,true],['Leather Armor','light',11],['Studded Leather Armor','light',12],['Hide Armor','medium',12],['Chain Shirt','medium',13],['Scale Mail','medium',14,0,true],['Breastplate','medium',14],['Half Plate Armor','medium',15,0,true],['Ring Mail','heavy',14,0,true],['Chain Mail','heavy',16,13,true],['Splint Armor','heavy',17,15,true],['Plate Armor','heavy',18,15,true]];
const records=[];
for(const edition of ['2014','2024']){
 const add=(name,gear,summary)=>records.push({id:'srd'+edition+':gear-'+slug(name),legacy_id:'gear-'+slug(name),name,category:'equipment',pages:[],creator_summary:summary,gear,review_state:'srd_reference'});
 for(const [name,die,type,group,ability,properties,versatile] of weapons){
  let d=die,v=versatile,p=properties;
  if(edition==='2014'){if(name==='Lance')d='1d12';if(name==='Trident'){d='1d6';v='1d8'}if(name==='War Pick'){v=null;p=''}}
  add(name,{kind:'weapon',die:d,type,group,ability,properties:p,versatile:v},group+' weapon · '+d+' '+type+(v?' · '+v+' two-handed':'')+(p?' · '+p:''));
 }
 for(const [name,group,base,strength,stealth] of armor)add(name,{kind:'armor',group,base,strength:strength||0,stealth:!!stealth},group+' armor · AC '+base+(group==='light'?' + DEX':group==='medium'?' + DEX (max +2)':'')+(strength?' · STR '+strength:'')+(stealth?' · Stealth disadvantage':''));
 add('Shield',{kind:'shield'},'+2 AC with shield training; one shield at a time.');
}
const catalog=()=>records.map(x=>({...x,gear:{...x.gear}}));
const gearByKey=key=>records.find(x=>x.id===key);
const gearItems=r=>[...new Map((r.inventory||[]).filter(x=>x?.quantity===undefined||x.quantity>0).map(x=>gearByKey(x?.key)).filter(x=>x&&x.id.startsWith('srd'+ed(r)+':')).map(x=>[x.id,x])).values()];
const armorTraining={barbarian:'light medium shield',bard:'light',cleric:'light medium shield',druid:'light medium shield',fighter:'light medium heavy shield',monk:'',paladin:'light medium heavy shield',ranger:'light medium shield',rogue:'light',sorcerer:'',warlock:'light',wizard:'',runeforger:'light medium shield',conduit:'light medium',harbinger:'light'};
const martial=new Set(['barbarian','fighter','paladin','ranger']);
// The first class keeps its recorded starting training. Later SRD classes
// contribute only their published multiclass grants; unknown Original grants
// are never inferred from a starting-class table.
const multiArmor={barbarian:'shield',bard:'light',cleric:'light medium shield',druid:'light medium shield',fighter:'light medium shield',monk:'',paladin:'light medium shield',ranger:'light medium shield',rogue:'light',sorcerer:'',warlock:'light',wizard:''};
function proficiency(r,g){
 const ts=tracks(r),t=ts[0];if(!t)return null;
 if(g.kind==='armor'||g.kind==='shield'){
  const kind=g.kind==='shield'?'shield':g.group;if((armorTraining[t.cls]||'').split(' ').includes(kind))return true;
  if(ts.slice(1).some(x=>(multiArmor[x.cls]||'').split(' ').includes(kind)))return true;
  return ts.length===1&&Object.hasOwn(armorTraining,t.cls)?false:null;
 }
 if(ts.length>1&&ts.slice(1).some(x=>martial.has(x.cls)))return true;
 if(martial.has(t.cls)||t.sub==='originals:SUB-050')return true;
 if(g.group==='simple'){
  if(ed(r)==='2014'&&['wizard','sorcerer'].includes(t.cls))return null; // specific named weapons handled below
  if(t.cls==='druid'&&ed(r)==='2014')return null;
  return true;
 }
 return null; // species, subclass, extra weapon trainings and specific proficiency need confirmation
}
function weaponProf(r,item){
 const ts=tracks(r),t=ts[0];if(!t)return null;
 const n=item.name,g=item.gear;if(ts.slice(1).some(x=>martial.has(x.cls)))return proficiency(r,g);
 if(ed(r)==='2014'){
  if(['wizard','sorcerer'].includes(t.cls))return ['Dagger','Dart','Sling','Quarterstaff','Light Crossbow'].includes(n)?true:ts.length===1?false:null;
  if(t.cls==='druid')return ['Club','Dagger','Dart','Javelin','Mace','Quarterstaff','Scimitar','Sickle','Sling','Spear'].includes(n)?true:ts.length===1?false:null;
  if(['bard','rogue'].includes(t.cls)&&['Hand Crossbow','Longsword','Rapier','Shortsword'].includes(n))return true;
  if(t.cls==='monk'&&n==='Shortsword')return true;
 }else if(t.cls==='rogue'&&g.group==='martial'&&(g.ability==='finesse'||g.properties.includes('Light')))return true;
 return proficiency(r,g);
}
function loadout(r){const s=r.custom_data?.session_ready_050x05||{};const owned=gearItems(r);const weapons=owned.filter(x=>x.gear.kind==='weapon'&&(!Array.isArray(s.weapons)||s.weapons.includes(x.id))).map(x=>x.id);return {weapons,armor:owned.some(x=>x.id===s.armor&&x.gear.kind==='armor')?s.armor:'',shield:owned.some(x=>x.id===s.shield&&x.gear.kind==='shield')?s.shield:'',shieldTrained:typeof s.shieldTrained==='boolean'?s.shieldTrained:null,concentration:typeof s.concentration==='string'?s.concentration:'',rune:owned.some(x=>x.id===s.rune&&x.gear.kind==='weapon')?s.rune:''};}
const equippedWeapons=r=>gearItems(r).filter(x=>x.gear.kind==='weapon'&&loadout(r).weapons.includes(x.id));
const shieldTraining=r=>loadout(r).shieldTrained??proficiency(r,{kind:'shield'});
function ac(r){
 const dex=mod(r,'dex'),s=loadout(r),a=gearByKey(s.armor)?.gear;if(dex==null)return {value:null,notes:[]};
 const notes=[];let value=a?a.base+(a.group==='light'?dex:a.group==='medium'?Math.min(2,dex):0):10+dex;
 if(a){if(proficiency(r,a)!==true)notes.push('Confirm armor training; untrained armor restricts attacks, checks and spellcasting.');if(a.stealth)notes.push('Stealth disadvantage.');if(a.strength&&((typeof r.attributes?.str==='number'?r.attributes.str:r.attributes?.str?.score??10)<a.strength))notes.push('Check STR '+a.strength+' requirement; speed penalty may apply.');}
 if(!a){const ts=tracks(r),candidates=ts.filter(t=>['conduit','barbarian','monk'].includes(t.cls)&&t.level>=1);if(ts.length>1&&candidates.some(t=>t.cls==='conduit'))notes.push('Review Original multiclass Unarmored Defense at the table.');else if(candidates.length){const cls=candidates[0].cls,k=cls==='monk'?'wis':'con';if(mod(r,k)!=null&&(!s.shield||cls==='barbarian')){value=Math.max(value,10+dex+mod(r,k));notes.push('Unarmored Defense ('+cls+'); verify applicable class feature.');}}}
 if(s.shield){const trained=shieldTraining(r);if(trained===true||ed(r)==='2014')value+=2;if(trained!==true)notes.push(trained===false?(ed(r)==='2014'?'Shield equipped without training; apply edition restrictions at the table.':'Shield equipped without training: no +2 AC. Confirm training if another feature grants it.'):(ed(r)==='2014'?'Shield training unconfirmed; review edition restrictions.':'Shield training unconfirmed: no +2 AC until confirmed.'));}
 if(Number.isInteger(r.attributes?.ac))return {value:r.attributes.ac,computed:value,notes:['Manual AC override takes precedence.',...notes]};
 return {value,notes};
}
function attack(r,item,{ability,trained,twoHanded=false}={}){
 const g=item.gear;if(loadout(r).shield&&(twoHanded||/two-handed/i.test(g.properties)))throw Error('Doff the shield before making this two-handed attack.');const allowed=g.ability==='finesse'?['str','dex']:[g.ability];if(level(r,'runeforger')&&loadout(r).rune===item.id&&(g.group==='simple'||weaponProf(r,item)===true))allowed.push('int');
 const a=ability||allowed.reduce((x,y)=>(mod(r,y)??-99)>(mod(r,x)??-99)?y:x);if(!allowed.includes(a))throw Error('Ability not permitted for this attack.');
 const p=trained??weaponProf(r,item),m=mod(r,a),b=pb(r);if(m==null||b==null)throw Error('Ability and proficiency values unavailable.');
 return {ability:a,allowed,trained:p,bonus:p===null?null:m+(p?b:0),damage:twoHanded&&g.versatile?g.versatile:g.die,damageMod:m,type:g.type,notes:g.properties};
}
function unarmed(r,a){
 const l=level(r,'conduit'),equipment=loadout(r),m=equipment.armor||equipment.shield?0:level(r,'monk');const eligible=l||m?['str','dex']:['str'];a=a||eligible.reduce((x,y)=>(mod(r,y)??-99)>(mod(r,x)??-99)?y:x);if(!eligible.includes(a))throw Error('Invalid unarmed ability');
 let die='1';if(l)die='1d'+(l>=17?12:l>=11?10:l>=5?8:6);else if(m)die='1d'+(ed(r)==='2024'?(m>=17?12:m>=11?10:m>=5?8:6):(m>=17?10:m>=11?8:m>=5?6:4));
 const n=mod(r,a),b=pb(r);return {ability:a,allowed:eligible,trained:true,bonus:n==null||b==null?null:n+b,damage:die,damageMod:n,type:'Bludgeoning',notes:l?'Impact Combat; generate energy once on a qualifying hit (manual confirmation).':m?'Martial Arts eligibility requires table confirmation.':'Unarmed strike'};
}
const casting={bard:'cha',cleric:'wis',druid:'wis',paladin:'cha',ranger:'wis',sorcerer:'cha',warlock:'cha',wizard:'int',runeforger:'int',conduit:'con',harbinger:'wis'};
function stats(r){const b=pb(r);return tracks(r).filter(t=>casting[t.cls]&&mod(r,casting[t.cls])!=null&&b!=null&&!(ed(r)==='2014'&&['ranger','paladin'].includes(t.cls)&&t.level<2)).map(t=>({cls:t.cls,ability:casting[t.cls],attack:b+mod(r,casting[t.cls]),dc:8+b+mod(r,casting[t.cls]),kind:['runeforger','conduit','harbinger'].includes(t.cls)?'Ability':'Spell'}));}

function update(r,changes){if(r.status==='archived'||r._campaignReadOnly)throw Error('Character is read-only.');const owned=gearItems(r),next={...loadout(r),...changes};for(const [k,type] of [['armor','armor'],['shield','shield'],['rune','weapon']])if(next[k]!==''&&!owned.some(x=>x.id===next[k]&&x.gear.kind===type))throw Error('Select owned '+type+'.');if(!Array.isArray(next.weapons)||next.weapons.length>200||new Set(next.weapons).size!==next.weapons.length||next.weapons.some(k=>!owned.some(x=>x.id===k&&x.gear.kind==='weapon')))throw Error('Select only owned weapons.');if(typeof next.concentration!=='string'||next.concentration.length>200||!(next.shieldTrained===null||typeof next.shieldTrained==='boolean'))throw Error('Invalid loadout.');return {custom_data:{...r.custom_data,session_ready_050x05:next}};}
function equipDelta(r,key,equip){
 const gear=gearItems(r).find(x=>x.id===key);if(!gear||r._campaignReadOnly||r.status==='archived')throw Error('Equipment unavailable or character read-only.');
 const s=loadout(r),kind=gear.gear.kind;
 if(kind==='weapon'){const ws=new Set(s.weapons);if(equip)ws.add(key);else ws.delete(key);return {weapons:[...ws]};}
 if(kind==='armor'||kind==='shield')return {[kind]:equip?key:s[kind]===key?'':s[kind]};
 throw Error('Item does not support equipment selection.');
}
function select(panel,text,options,value){const l=E('label',text),s=E('select');for(const [k,n] of options){const o=E('option',n);o.value=k;s.append(o);}s.value=value;l.append(s);panel.append(l);return s;}
function mount({panel,r,button,save,autoSave,stage,openCheck,openRoll,kind,attackKind,compact=false}){
 if(!ed(r)||!r.custom_data?.integrated_050x03)return false;
 const readonly=r.status==='archived'||r._campaignReadOnly,s=loadout(r),owned=gearItems(r),status=E('p');status.setAttribute('role','status');
 const commit=changes=>{try{save(update(r,changes))}catch(e){status.textContent=e.message}};
 if(kind==='Loadout'||kind==='Defenses'){
  const a=ac(r);panel.append(E('strong','Equipped gear · AC '+(a.value??'—')));for(const n of a.notes)panel.append(E('small',n));
  const auto=changes=>autoSave?autoSave(changes):commit(changes);
  const settings=E('details');settings.className='ph-equipment-rules';settings.append(E('summary','Equipment training and timing'),E('small','Equip and unequip owned gear in the inventory list. Confirm don/doff timing and armor training at the table.'));
  const training=shieldTraining(r);settings.append(E('small','Shield training: '+(training===true?'Trained · +2 AC when equipped':training===false?'Not trained · '+(ed(r)==='2014'?'edition restrictions apply':'no AC bonus'):'Unconfirmed · review class or other grants')));const st=select(settings,'Shield training',[['','Class baseline'],['yes','Confirmed trained'],['no','Not trained']],s.shieldTrained==null?'':s.shieldTrained?'yes':'no');st.onchange=()=>auto({shieldTrained:st.value===''?null:st.value==='yes'});st.disabled=readonly;panel.append(settings);
  if(level(r,'runeforger')){const rune=select(settings,'Combat rune weapon',[['','None'],...owned.filter(x=>x.gear.kind==='weapon'&&(x.gear.group==='simple'||weaponProf(r,x)===true)).map(x=>[x.id,x.name])],s.rune);rune.disabled=readonly;const b=button('Confirm rune (at rest)',()=>auto({rune:rune.value}));b.disabled=readonly;settings.append(b);}
  panel.append(status);return true;
 }
 if(kind==='Effects'){
  const l=E('label','Concentration / ongoing effect'),i=E('input');i.value=s.concentration;i.maxLength=200;i.disabled=readonly;l.append(i);panel.append(l,status);if(stage)i.oninput=()=>stage({concentration:i.value.trim()});else i.onchange=()=>{const concentration=i.value.trim();if(concentration!==s.concentration)(autoSave?autoSave({concentration}):commit({concentration}));};return true;
 }
 if(kind==='Attacks'){
  const extra=tracks(r).some(t=>['conduit','runeforger','barbarian','monk','paladin','ranger','fighter'].includes(t.cls)&&t.level>=5);if(extra&&!compact)panel.append(E('small','Extra Attack: take your permitted attacks within one Attack action. Check class-specific increases at the table.'));
  if(!compact)panel.append(E('small','Use an equipped weapon or an unarmed strike. Resolve physical dice and damage at the table.'));if(attackKind!=='opportunity'&&tracks(r).some(t=>t.cls==='runeforger'&&t.sub==='originals:SUB-049'&&t.level>=6))panel.append(E('small','Coordinated Operation: if eligible, forgo one of these attacks to command a construct attack using its Reaction. Resolve manually; no extra player action.'));
  const meleeOnly=attackKind==='opportunity',ranged=new Set(['Dart','Light Crossbow','Shortbow','Sling','Blowgun','Hand Crossbow','Heavy Crossbow','Longbow']);
  if(compact){const head=E('div');head.className='pa-weapon-head';for(const t of ['Weapon','Range','Hit','Damage','Properties'])head.append(E('small',t));panel.append(head);}
  for(const item of [null,...equippedWeapons(r).filter(x=>!meleeOnly||!ranged.has(x.name))]){
   const box=E('details');box.className='pa-action-row';const sum=E('summary'),labelName=E('span',item?.name||'Unarmed strike'),hit=E('small','—'),damageSummary=E('small','—');labelName.className='pa-action-name';let hitButton=null,damageButton=null,properties=null; if(compact){const line=E('div');line.className='pa-weapon-line';box.className='pa-weapon-settings';box.hidden=true;box.open=true;box.append(E('summary','Weapon details'));const name=button(item?.name||'Unarmed strike',()=>{box.hidden=!box.hidden;box.open=true});name.title='Attack options';name.className='pa-action-link';const props=item?.gear.properties||'',range=props.match(/(?:thrown|range|ammunition)[^0-9]*(\d+\s*\/\s*\d+)/i)?.[1]||(/reach/i.test(props)?'10 ft':'—');hitButton=button('—',()=>{});damageButton=button('—',()=>{});hitButton.className=damageButton.className='pa-roll-chip';properties=E('small',props||'—');properties.className='pa-weapon-properties';line.append(name,E('small',range),hitButton,damageButton,properties);panel.append(line,box);}else{sum.append(labelName,hit,damageSummary);box.append(sum);panel.append(box);}
   try{
    const base=item?attack(r,item):unarmed(r);const a=select(box,'Attack ability',base.allowed.map(k=>[k,k.toUpperCase()]),base.ability);if(compact&&base.allowed.length===1)a.parentElement.hidden=true;
    const training=compact&&item?E('details'):box;if(training!==box){training.className='pa-training-override';training.append(E('summary','Training override'));box.append(training);}const prof=item?select(training,'Weapon proficiency',[['','Use class training'],['yes','Confirmed proficient'],['no','Not proficient']],''):null;
    const hands=item?.gear.versatile?select(box,'Grip',s.shield?[['one','One-handed (shield equipped)']]:[['one','One-handed'],['two','Two-handed']],'one'):null;
    const output=E('p');const result=()=>item?attack(r,item,{ability:a.value,trained:prof.value===''?undefined:prof.value==='yes',twoHanded:hands?.value==='two'}):unarmed(r,a.value);
    const roll=button('Physical attack roll',()=>{const x=result();if(x.bonus!=null)openCheck(item?.name||'Unarmed strike',x.bonus)});
    const damage=E('input');damage.type='number';damage.min=0;damage.step=1;const label=E('label','Physical damage dice total');label.append(damage);const calc=E('p');const dmg=button('Add damage modifier',()=>{const x=result(),n=Number(damage.value);if(damage.value===''||!Number.isInteger(n)||n<0){calc.textContent='Enter the total on your physical damage dice.';return;}calc.textContent='Damage: '+Math.max(0,n+x.damageMod)+' '+x.type+' (before resistance and modifiers).'});
    function draw(){const x=result();hit.textContent='HIT '+signed(x.bonus);damageSummary.textContent=x.damage+signed(x.damageMod)+' '+x.type;output.textContent=compact?x.ability.toUpperCase()+' · '+(x.trained===null?'Training unconfirmed':x.trained?'Proficient':'Not proficient')+' · '+x.type:'Attack '+signed(x.bonus)+' · Damage '+x.damage+signed(x.damageMod)+' '+x.type+(x.notes?' · '+x.notes:'')+(x.trained===null?' · Confirm proficiency first.':'');roll.disabled=x.bonus==null;if(compact){hitButton.textContent=signed(x.bonus);hitButton.disabled=x.bonus==null;hitButton.onclick=()=>{if(x.bonus!=null)openCheck(item?.name||'Unarmed strike',x.bonus,hitButton);};damageButton.textContent=x.damage+signed(x.damageMod);damageButton.title=x.type;if(properties)properties.textContent=x.type+(item?.gear.properties?' · '+item.gear.properties:'');damageButton.onclick=()=>{const d=/^(\d+)d(\d+)$/.exec(x.damage);if(openRoll&&(d||x.damage==='1'))openRoll((item?.name||'Unarmed strike')+' · '+x.type,d?Number(d[2]):4,d?Number(d[1]):1,x.damageMod,damageButton,d?null:1);else{box.hidden=false;box.open=true;}};}damage.value=x.damage==='1'?'1':'';calc.textContent='';}
    a.onchange=draw;if(prof)prof.onchange=draw;if(hands)hands.onchange=draw;box.append(output);const direct=compact&&openRoll&&(/^(\d+)d(\d+)$/.test(base.damage)||base.damage==='1');if(!direct)box.append(roll,label,dmg,calc);if(item?.id===s.rune)box.append(E('small','Runic Strike: add 1d4 Force once on your turn on a hit (2d4 at Runeforger 11; table confirmation).'));draw();
   }catch(e){box.append(E('p',e.message));if(hitButton){hitButton.disabled=true;damageButton.disabled=true;hitButton.title=e.message;damageButton.title=e.message;}}
  }
  panel.append(status);return true;
 }
 if(kind==='Magic'){
  for(const x of stats(r))panel.append(E('p',x.cls[0].toUpperCase()+x.cls.slice(1)+' '+x.kind+' · attack '+signed(x.attack)+' · save DC '+x.dc+' ('+x.ability.toUpperCase()+')'));
  if(!stats(r).length)panel.append(E('p','No class spellcasting or original class ability statistic.'));
  if((r.spells||[]).some(x=>x.class_key==='origin'))panel.append(E('small','Origin magic: confirm the chosen Magic Initiate casting ability.'));
  return true;
 }
 return false;
}
const autoGrantMap={
 'SUB-049':[[3,'SCH-012']], 'SUB-050':[[3,'SCH-001','SCH-015']], 'SUB-051':[[3,'SCH-014','SCH-005'],[10,'SCH-025']], 'SUB-052':[[3,'SCH-011','SCH-016'],[10,'SCH-024']],
 'SUB-053':[[3,'MAN-002','MAN-028']], 'SUB-054':[[3,'MAN-001','MAN-013']], 'SUB-055':[[3,'MAN-037','MAN-038','MAN-039']], 'SUB-056':[[3,'MAN-026','MAN-029']],
 'SUB-057':[[3,'OMN-001','OMN-004']], 'SUB-058':[[3,'OMN-002','SGN-005','INT-003']], 'SUB-059':[[3,'OMN-001','OMN-003']], 'SUB-060':[[3,'INT-001','INT-002','INT-005']]
};
function autoGrants(tracks,records){const grants=[];for(const t of tracks){if(!t.sub?.startsWith('originals:'))continue;for(const [at,...ids] of autoGrantMap[t.sub.slice(10)]||[])if(t.level>=at)for(const id of ids){const key='originals:'+id,r=records.find(r=>r.id===key);if(r&&r.review_state!=='conflicting_source'&&Number.isInteger(r.creator_min_level)&&t.level>=r.creator_min_level)grants.push({id:key,cls:t.cls,sub:t.sub});}}return grants;}
function schematicAction(r,granted){if(r.category==='omens'&&/^originals:OMN-0(?:0[1-9]|10)$/.test(r.id)&&Number.isInteger(r.creator_min_level)){const i=Number(r.id.slice(-3)),cost=[0,1,1,1,1,2,2,2,3,2,3][i];return {kind:'ability',classes:['harbinger'],min_level:r.creator_min_level,timing:'bonus',costs:{fate:cost},omen:true,source:'Original sourcebook pp. 1524–1526',resolution:'table_manual'};}if(r.category!=='schematics'||!Number.isInteger(r.creator_tier))return r.action;let capacity=r.action?.capacity??r.creator_tier;const sub=granted?.sub;if(sub==='originals:SUB-049'&&r.id==='originals:SCH-012')capacity=Math.max(1,capacity-1);if(sub==='originals:SUB-051'&&r.id==='originals:SCH-025'||sub==='originals:SUB-052'&&r.id==='originals:SCH-024')capacity=Math.max(1,capacity-1);return {kind:'ability',timing:'manual',...r.action,capacity};}
window.ChroniclerSessionReady=Object.freeze({autoGrants,schematicAction,catalog,gearItems,gearByKey,loadout,equippedWeapons,equipDelta,shieldTraining,ac,attack,unarmed,stats,proficiency,update,mount});
})();
