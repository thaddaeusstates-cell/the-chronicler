const assert=require('node:assert/strict');
global.window=global;
require('../cml.js');require('../integrated-builder.js');require('../session-ready.js');require('../playtest-actions.js');
const S=ChroniclerSessionReady,I=ChroniclerIntegrated,P=ChroniclerPlaytest,d=require('../integrated-progression.json');
const ids={2014:'22334a25-51bb-4c58-9d0e-e50c57320c3f',2024:'a1ce80e7-adfb-453e-87d4-4a786a77582b'};
const scores={str:16,dex:14,con:16,int:16,wis:14,cha:12};
function row(edition,cls,l,sub=''){const t={cls,level:l,sub},v=I.evaluateTracks(d,String(edition),[t],scores);return {system_version_id:ids[edition],status:'draft',progression:{level:l},attributes:scores,custom_data:{integrated_050x03:{cls,level:l,classes:[t]}},resources:Object.fromEntries(Object.entries(v.pools).map(([k,x])=>[k,{...x,current:x.max}]))};}
function equip(r,...names){const list=S.catalog().filter(x=>x.id.startsWith('srd'+(r.system_version_id===ids[2014]?2014:2024)+':'));return {...r,inventory:names.map(n=>({key:list.find(x=>x.name===n).id,name:n}))};}
for(const ed of [2014,2024])for(const cls of ['fighter','wizard'])for(const l of [1,5]){let r=equip(row(ed,cls,l),'Dagger','Chain Mail','Shield');const [w,a,s]=S.gearItems(r);assert.equal(S.attack(r,w).bonus,3+(l===5?3:2));assert.equal(S.unarmed(r).bonus,3+(l===5?3:2));if(cls==='fighter'){r={...r,...S.update(r,{armor:a.id,shield:s.id})};assert.equal(S.ac(r).value,18);}else assert.equal(S.stats(r)[0].dc,8+3+(l===5?3:2));}
for(const cls of ['runeforger','conduit','harbinger'])for(const lev of [1,5]){
 let r=equip(row(2024,cls,lev),'Quarterstaff','Leather Armor','Shield');
 assert.equal(S.stats(r)[0].kind,'Ability');assert(!Object.keys(r.resources).some(x=>x.startsWith('spell_slot')));
 if(cls==='conduit'){assert.equal(S.ac(r).value,15);assert.equal(S.unarmed(r).damage,lev===1?'1d6':'1d8');}
 if(cls==='runeforger'){const item=S.gearItems(r)[0];r={...r,...S.update(r,{rune:item.id})};assert(S.attack(r,item).allowed.includes('int'));}
}
let r=equip(row(2024,'fighter',1),'Chain Mail','Shield','Longsword');let [armor,shield,w]=S.gearItems(r);r={...r,...S.update(r,{armor:armor.id,shield:shield.id})};assert.equal(S.ac(r).value,18);assert.throws(()=>S.attack(r,w,{twoHanded:true}),/shield/);const unshielded={...r,...S.update(r,{shield:''})};assert.equal(S.attack(unshielded,w,{twoHanded:true}).damage,'1d10');assert.equal(S.attack(r,w,{trained:false}).bonus,3);assert.throws(()=>S.attack(r,w,{ability:'int'}));assert.equal(S.ac({...r,attributes:{...scores,ac:21}}).value,21);assert.equal(S.ac({...r,inventory:[]}).value,12);assert.throws(()=>S.update({...r,status:'archived'},{shield:''}));
const grants=[{id:'originals:SCH-012',creator_tier:2,creator_min_level:3,category:'schematics'},{id:'originals:MAN-028',creator_min_level:3},{id:'originals:MAN-002',creator_min_level:1},{id:'originals:OMN-001',creator_min_level:1},{id:'originals:OMN-004',creator_min_level:1}];
let g=S.autoGrants([{cls:'runeforger',level:3,sub:'originals:SUB-049'}],grants);assert.equal(g.length,1);assert.equal(g[0].id,'originals:SCH-012');assert.equal(S.schematicAction(grants[0],g[0]).capacity,1);assert.equal(S.schematicAction(grants[0],g[0]).timing,'manual');assert.equal(S.autoGrants([{cls:'conduit',level:2,sub:'originals:SUB-053'}],grants).length,0);assert.equal(S.autoGrants([{cls:'conduit',level:3,sub:'originals:SUB-053'}],grants).length,2);assert.equal(S.autoGrants([{cls:'harbinger',level:5,sub:'originals:SUB-057'}],grants).length,2);
assert.equal(S.catalog().length,98);assert.equal(S.catalog().find(x=>x.id==='srd2014:gear-trident').gear.die,'1d6');assert.equal(S.catalog().find(x=>x.id==='srd2024:gear-trident').gear.die,'1d8');
console.log('050X.05 source gear, attack/AC, class DCs, 14 build fixtures, loadout/archival gates and automatic grants PASS');
let hr=row(2024,'harbinger',1);hr={...hr,...P.start(hr)};
const omen={key:'originals:OMN-001',name:'The Coming Blow',class_key:'harbinger',action:S.schematicAction({id:'originals:OMN-001',category:'omens',creator_min_level:1})};
assert.throws(()=>P.command(hr,omen,'none','',true),/subject/);
hr={...hr,...P.command(hr,omen,'none','Enemy A',true)};assert.equal(hr.resources.fate.current,3);assert.equal(P.state(hr).omens.length,1);
assert.throws(()=>P.command(hr,omen,'none','Enemy B',true));
const done={...hr,...P.resolveOmen(hr,0,true)};assert.equal(P.state(done).omens.length,0);assert.equal(done.resources.fate.current,3);
hr={...hr,...P.end(hr)};assert.equal(P.state(hr).omens.length,1);hr={...hr,...P.start(hr)};assert.throws(()=>P.command(hr,omen,'none','Enemy B',true),/capacity/);hr={...hr,...P.end(hr)};assert.equal(P.state(hr).omens.length,0);
console.log('Omen target, payment, fulfillment, cap and expiry PASS');
let cr=row(2024,'conduit',5);cr.resources.energy_capacity.current=2;cr={...cr,...P.allocate(cr,{physical:2,elemental:0,essence:0})};cr={...cr,...P.start(cr)};
cr={...cr,...P.conduitChange(cr,'hit','physical','elemental',true)};assert.equal(cr.resources.energy_capacity.current,3);assert.equal(P.state(cr).energy.elemental,1);assert.throws(()=>P.conduitChange(cr,'hit','physical','physical',true),/already used/);
cr={...cr,...P.conduitChange(cr,'convert','physical','essence',true)};assert.equal(cr.resources.energy_capacity.current,2);assert.deepEqual(P.state(cr).energy,{physical:0,elemental:1,essence:1});assert(P.state(cr).used.bonus);assert.throws(()=>P.conduitChange(cr,'convert','elemental','physical',true));
console.log('Conduit shared typed capacity, confirmed hit generation and base conversion PASS');
