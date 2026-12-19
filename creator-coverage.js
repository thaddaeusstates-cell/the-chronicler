/* 050X.05A: source-backed origin preview cards. SRD 5.1 pp. 3–7, 61; SRD 5.2.1 pp. 83–87. CC BY 4.0.
   Original backgrounds remain in the authorized catalog. These previews do not grant new mechanics. */
(()=>{
'use strict';
const bg2024={
 Acolyte:{summary:'Served in a religious community and studied its traditions.',abilities:['int','wis','cha'],skills:['insight','religion'],tool:"Calligrapher’s Supplies",feat:'Magic Initiate (Cleric)',feat_summary:'Choose two Cleric cantrips and one level 1 Cleric spell. The level 1 spell has one free cast per Long Rest.',equipment:'Calligrapher’s Supplies, prayer book, holy symbol, 10 sheets of parchment, robe, 8 GP.'},
 Criminal:{summary:'Learned stealth, discretion and practical skills outside the law.',abilities:['dex','con','int'],skills:['sleight_of_hand','stealth'],tool:"Thieves’ Tools",feat:'Alert',feat_summary:'Add proficiency to initiative and optionally exchange initiative with a willing ally.',equipment:'Two daggers, Thieves’ Tools, crowbar, two pouches, traveler’s clothes, 16 GP.'},
 Sage:{summary:'Pursued knowledge and developed scholarly expertise.',abilities:['con','int','wis'],skills:['arcana','history'],tool:"Calligrapher’s Supplies",feat:'Magic Initiate (Wizard)',feat_summary:'Choose two Wizard cantrips and one level 1 Wizard spell. The level 1 spell has one free cast per Long Rest.',equipment:'Quarterstaff, Calligrapher’s Supplies, history book, eight sheets of parchment, robe, 8 GP.'},
 Soldier:{summary:'Trained for military service and developed physical and tactical discipline.',abilities:['str','dex','con'],skills:['athletics','intimidation'],tool:'One gaming set of your choice',feat:'Savage Attacker',feat_summary:'Once per turn on a weapon hit, roll its damage dice twice and choose either result.',equipment:'Spear, shortbow, 20 arrows, gaming set, Healer’s Kit, quiver, traveler’s clothes, 14 GP.'}
};
const bg2014={Acolyte:{summary:'Served a deity or religious institution before adventuring.',skills:['insight','religion'],languages:'Two languages of your choice',feat:'Shelter of the Faithful',feat_summary:'Seek aid and care from friendly religious institutions, subject to the trait’s conditions.',equipment:'Holy symbol, prayer book or wheel, five sticks of incense, vestments, common clothes and 15 GP.',source:'SRD 5.1 p. 61'}};
const species24={
 Dragonborn:{summary:'Draconic heritage grants a breath weapon and damage resistance.',traits:['Medium · 30 ft walking speed · darkvision 60 ft','Choose draconic ancestry (breath and resistance damage type)','Breath weapon uses scale with proficiency bonus; temporary flight from level 5']},
 Dwarf:{summary:'Hardy people with stone sense and exceptional resilience.',traits:['Medium · 30 ft walking speed · darkvision 120 ft','Poison resistance; advantage against Poisoned','+1 maximum HP per character level; Stonecunning grants temporary tremorsense']},
 Elf:{summary:'Fey heritage and a supernatural lineage.',traits:['Medium · 30 ft walking speed (Wood Elf 35 ft) · darkvision 60 ft (Drow 120 ft)','Choose a lineage and its casting ability; lineage spells at later levels','Keen Senses skill choice; advantage against Charmed; Trance']},
 Gnome:{summary:'Small people with magical mental resilience.',traits:['Small · 30 ft walking speed · darkvision 60 ft','Advantage on Intelligence, Wisdom and Charisma saving throws','Choose Forest or Rock lineage and the spellcasting ability']},
 Goliath:{summary:'Giant ancestry grants physical and supernatural gifts.',traits:['Medium · 35 ft walking speed','Choose a giant ancestry boon','Powerful Build; temporary Large Form from level 5']},
 Halfling:{summary:'Small, brave and unusually lucky.',traits:['Small · 30 ft walking speed','Lucky: reroll a natural 1 on a D20 Test and use the new result','Brave; Halfling Nimbleness; Naturally Stealthy']},
 Human:{summary:'Adaptable people with versatile training.',traits:['Small or Medium · 30 ft walking speed','Resourceful: gain Heroic Inspiration after a Long Rest','Skillful: one skill proficiency; Versatile: one Origin Feat']},
 Orc:{summary:'Endurance and explosive movement distinguish orc heritage.',traits:['Medium · 30 ft walking speed · darkvision 120 ft','Adrenaline Rush: bonus-action Dash and temporary HP','Relentless Endurance once per Long Rest']},
 Tiefling:{summary:'A fiendish legacy provides innate magic.',traits:['Small or Medium · 30 ft walking speed · darkvision 60 ft','Choose Abyssal, Chthonic or Infernal legacy and spellcasting ability','Legacy resistance and spells; Otherworldly Presence']}
};
const species14={
 Dragonborn:{traits:['Medium · 30 ft walking speed','Strength +2; Charisma +1','Draconic ancestry determines breath weapon and damage resistance']},
 Dwarf:{traits:['25 ft walking speed; darkvision 60 ft','Constitution +2; poison resilience; stonecunning and training','Hill Dwarf adds Wisdom +1 and extra HP per level; select Hill Dwarf where available']},
 'Hill Dwarf':{traits:['Medium · 25 ft walking speed · darkvision 60 ft','Constitution +2; Wisdom +1','Dwarven resilience, training, stonecunning and +1 maximum HP per level']},
 Elf:{traits:['Medium · 30 ft walking speed · darkvision 60 ft','Dexterity +2; Perception proficiency; Fey Ancestry and Trance','High Elf adds Intelligence +1, weapon training, a cantrip and a language']},
 Gnome:{traits:['Small · 25 ft walking speed · darkvision 60 ft','Intelligence +2; Gnome Cunning against magical effects','Rock Gnome adds Constitution +1, Artificer’s Lore and Tinker']},
 'Half-Elf':{traits:['Medium · 30 ft walking speed · darkvision 60 ft','Charisma +2; two other abilities +1 each','Fey ancestry, two chosen skill proficiencies and a chosen language']},
 'Half-Orc':{traits:['Medium · 30 ft walking speed · darkvision 60 ft','Strength +2; Constitution +1','Intimidation proficiency, Relentless Endurance and Savage Attacks']},
 Halfling:{traits:['Small · 25 ft walking speed','Dexterity +2; Lucky, Brave and Halfling Nimbleness','Lightfoot adds Charisma +1 and Naturally Stealthy']},
 Human:{traits:['Medium · 30 ft walking speed','All six ability scores +1','Common and one additional language']},
 Tiefling:{traits:['Medium · 30 ft walking speed · darkvision 60 ft','Intelligence +1; Charisma +2','Fire resistance and Infernal Legacy spells']}
};
const E=(t,s)=>{const n=document.createElement(t);if(s!=null)n.textContent=s;return n};
const pretty=x=>String(x).replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
const displayName=r=>r?.category==='species'?String(r.name).replace(/\s*—\s*(?:v\d+.*|approved framework)$/i,'').replace(/\s+v\d+\.\d+.*$/i,''):r?.name;
function model(kind,edition,key,record){
 if(!key)return null;
 if(kind==='background'){
  if(record){const a=record.creator_origin||{},skills=a.skills||record.creator_skills||[];return {title:displayName(record),source:a.source||'Original sourcebook',summary:record.creator_summary||'',abilities:a.abilities||[],skills,tool:a.tool,feat:a.feat,featSummary:a.feat_summary,equipment:a.equipment,alternative:a.alternative,status:a.status||'partial',pages:record.pages||[]};}
  const data=(edition==='2014'?bg2014:bg2024)[key];return data?{title:key,...data,featSummary:data.feat_summary,alternative:edition==='2024'?'50 GP instead':null,source:data.source||'SRD 5.2.1 p. 83',status:'reference'}:null;
 }
 if(record)return {title:displayName(record),summary:record.creator_summary||'',traits:record.creator_traits||[],source:'Original sourcebook',pages:record.pages||[],status:'reference'};
 const s=(edition==='2014'?species14:species24)[key];return s?{title:key,...s,source:edition==='2014'?'SRD 5.1 pp. 3–7':'SRD 5.2.1 pp. 84–87',status:'reference'}:null;
}
function render(container,data,kind){
 container.replaceChildren();container._choiceSections={};container.hidden=!data;if(!data)return;
 container.className='cw-origin-card';const top=E('div');top.className='cw-origin-heading';top.append(E('small',kind==='species'?'Species traits':'Background benefits'),E('h4',data.title));container.append(top);
 if(data.summary)container.append(E('p',data.summary));
 const list=E('ul');list.className='cw-origin-benefits';
 const item=(label,value)=>{if(!value)return;const n=E('li');const detail=E('details');detail.className='cw-trait';detail.append(E('summary',label),E('p',value));n.append(detail);container._choiceSections[label]=detail;list.append(n);};
 if(data.abilities?.length)item('Ability scores',data.abilities.map(k=>k.toUpperCase()).join(' · ')+' — +2/+1 or +1/+1/+1');
 if(data.skills?.length)item('Skill proficiencies',data.skills.map(pretty).join(' · '));
 item('Tool proficiency',data.tool);item('Languages',data.languages);item(kind==='background'&&data.source?.includes('5.1')?'Background feature':'Origin feat',data.feat);
 if(data.featSummary){const section=container._choiceSections['Origin feat']||container._choiceSections['Background feature'];if(section)section.append(E('p',data.featSummary));else item('Benefit',data.featSummary);}
 for(const [i,t] of (data.traits||[]).entries()){const at=t.indexOf(':');const title=i===0?'Basic attributes':at>0&&at<65?t.slice(0,at):t.split(';')[0].split(' · ')[0];const detail=E('details');detail.className='cw-trait';detail.append(E('summary',title),E('p',i!==0&&at>0&&at<65?t.slice(at+1).trim():t));const n=E('li');n.append(detail);container._choiceSections[title]=detail;list.append(n);}
 if(list.children.length)container.append(list);

 if(kind==='background'&&data.status==='partial')container.append(E('small','Additional source-backed background benefits require the latest creator metadata.'));

 const src=E('small',data.source+(data.pages?.length?' · pp. '+data.pages.join(', '):''));src.className='cw-origin-source';container.append(src);
}
window.ChroniclerCreatorCoverage=Object.freeze({model,render,displayName});
})();
