const assert=require('node:assert/strict');global.window=global;require('../cml.js');require('../integrated-builder.js');require('../playtest-actions.js');require('../portrait-presets.js');require('../creator-portrait.js');
const I=ChroniclerIntegrated,P=ChroniclerPlaytest,d=require('../integrated-progression.json'),scores={str:14,dex:14,con:14,int:14,wis:14,cha:14};
const t=(cls,level,sub='')=>({cls,level,sub});
let v=I.evaluateTracks(d,'2024',[t('fighter',5),t('wizard',1)],scores);
assert.equal(v.total,6);assert.equal(v.values.proficiency_bonus,3);assert.equal(v.hp,50); // 12 + four 8 + six from wizard
assert.equal(v.pools.spell_slot_1.max,2);assert(!v.pools.spell_slot_2);assert.equal(v.byClass.wizard.values.cantrips,3);assert.deepEqual(v.hitDice,{10:5,6:1});
v=I.evaluateTracks(d,'2024',[t('wizard',3),t('cleric',2)],scores);assert.equal(v.pools.spell_slot_3.max,2);assert(!v.byClass.wizard.pools.spell_slot_3);
v=I.evaluateTracks(d,'2024',[t('wizard',2),t('paladin',3)],scores);assert.equal(v.pools.spell_slot_2.max,3);
v=I.evaluateTracks(d,'2014',[t('wizard',2),t('paladin',3)],scores);assert.equal(v.pools.spell_slot_2.max,2);
v=I.evaluateTracks(d,'2024',[t('runeforger',3),t('warlock',2)],scores);assert.equal(v.pools.runic_charges.max,I.evaluate(d,'2024','runeforger',3,scores).pools.runic_charges.max);assert.equal(v.pools.pact_magic.max,2);assert(!v.pools.spell_slot_1);
assert.throws(()=>I.evaluateTracks(d,'2024',[t('fighter',20),t('wizard',1)],scores));assert.throws(()=>I.evaluateTracks(d,'2024',[t('fighter',1),t('fighter',1)],scores));
assert(I.multiclassError([t('fighter',1),t('runeforger',1)],{...scores,int:12}).includes('Runeforger'));
assert(I.multiclassError([t('fighter',1),t('conduit',1)],{...scores,con:12}).includes('Conduit'));assert.equal(I.multiclassError([t('fighter',1),t('conduit',1)],scores),'');
assert.equal(ChroniclerPortraitPresets.length,38);assert(ChroniclerPortraitPresets.every(t=>ChroniclerPortrait.safe(t.src)));
let r={system_version_id:'a1ce80e7-adfb-453e-87d4-4a786a77582b',status:'draft',progression:{level:6},custom_data:{integrated_050x03:{cls:'fighter',level:6,classes:[t('fighter',5),t('wizard',1)]}},resources:{}};
r={...r,...P.start(r)};const ability={class_key:'wizard',name:'Test',action:{kind:'ability',classes:['wizard'],min_level:3,timing:'action'}};assert.throws(()=>P.command(r,ability,'none','',true),/class level/);assert.doesNotThrow(()=>P.command(r,{...ability,action:{...ability.action,min_level:1}},'none','',true));
console.log('050X.04B class-specific progression, caster slots, prerequisites, action gate and 38 token assets PASS');
