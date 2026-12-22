/* 050X.05J C.1 — campaign initiative and persistent creature controls. */
(function(root){
'use strict';
const COND=['Blinded','Charmed','Deafened','Exhaustion','Frightened','Grappled','Incapacitated','Invisible','Paralyzed','Petrified','Poisoned','Prone','Restrained','Stunned','Unconscious'];
const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
const button=(t,fn,disabled=false)=>{const b=el('button',t);b.type='button';b.onclick=fn;b.disabled=disabled;return b;};
const row=(...items)=>{const n=el('div');n.className='ci-row';n.append(...items);return n;};
const label=(t,n)=>{const l=el('label',t);l.append(n);return l;};
const number=(v,min,max)=>{const n=el('input');n.type='number';n.min=min;n.max=max;n.step=1;n.value=v;return n;};
const select=(items)=>{const n=el('select');for(const [key,t] of items){const o=el('option',t);o.value=key;n.append(o);}return n;};
const amount=n=>{if(n.value==='')throw Error('Enter an amount.');const v=Number(n.value);if(!Number.isSafeInteger(v)||v<Number(n.min)||v>Number(n.max))throw Error('Enter a valid whole number.');return v;};
const call=async(api,campaign,action='read',revision=null,data={})=>{const r=await api('rpc/chronicler_initiative_c1','POST',{p_campaign:campaign,p_action:action,p_revision:revision,p_data:data});if(!r?.success)throw Error(r?.message||'Initiative unavailable. Verify the C.1 database migration.');return r;};
const ref=(c)=>'creature:'+c.id;
function draftOptions(state){return [...state.people.map(c=>({id:'pc:'+c.id,name:c.name})),...state.creatures.filter(c=>!c.owner_character_id&&c.status==='deployed').map(c=>({id:ref(c),name:c.name}))];}
function renderCreature(v,{mutate,compact=false,open,dm=false}){
 const card=el('section');card.className='ci-creature';const p=v.profile||{},deployed=v.status==='deployed';
 const title=row(el('strong',v.name),el('small',deployed?'Deployed':v.status==='disabled'?'0 HP · disabled':'Dismissed'));title.className+=' ci-creature-head';card.append(title);
 const health=el('details'),conditions=el('details'),stats=row();stats.className+=' ci-vitals';
 const hp=button('HP '+v.hp+' / '+v.max_hp+(v.temp_hp?' (+'+v.temp_hp+')':''),()=>{health.open=!health.open;});hp.disabled=compact||!v.editable||!deployed;
 stats.append(hp,el('span','AC '+p.ac),el('span',p.speed+' ft'));card.append(stats);
 const meter=el('meter');meter.min=0;meter.max=v.max_hp;meter.value=v.hp;meter.setAttribute('aria-label','Hit points');card.append(meter);
 if(compact){if(v.conditions?.length)card.append(el('small',v.conditions.join(' · ')));if(open)card.append(button('Open',open));return card;}
 if(v.editable&&deployed){
  health.append(el('summary','Hit points'),label('Amount',number('',0,100000)));const n=health.children[1].lastElementChild||health.children[1].children[0];
  health.append(row(...[['damage','Damage'],['heal','Heal'],['temp','Set temporary HP']].map(([op,t])=>button(t,()=>mutate('health',v.revision,()=>({id:v.id,op,amount:amount(n)}))))));card.append(health);
 }
 conditions.append(el('summary','Conditions · '+(v.conditions?.length||'None')),el('p',(v.conditions||[]).join(' · ')||'No conditions.'));
 if(v.editable&&deployed){const picker=select(COND.filter(c=>v.kind!=='sentinel'||!['Charmed','Frightened','Poisoned'].includes(c)).map(c=>[c,c]));conditions.append(row(picker,button('Toggle',()=>mutate('condition',v.revision,{id:v.id,condition:picker.value}))));}card.append(conditions);
 if(p.abilities||p.traits){const rules=el('details');rules.append(el('summary','Abilities & traits'));if(p.abilities){const abilityRow=row();for(const [k,val] of Object.entries(p.abilities))abilityRow.append(el('span',k+' '+val+' ('+(Math.floor((val-10)/2)>=0?'+':'')+Math.floor((val-10)/2)+')'));rules.append(abilityRow);}if(p.traits)rules.append(el('p',p.traits));if(p.modules?.length)rules.append(el('small',p.modules.join(' · ')));card.append(rules);}
 if(deployed){card.append(el('h4','Actions'));for(const a of p.actions||[]){const detail=el('details'),summary=el('summary');summary.append(row(el('strong',a.name),el('span',a.timing||''),...(Number.isInteger(a.hit)?[el('span',(a.hit>=0?'+':'')+a.hit+' to hit')]:[]),...(a.damage?[el('span',a.damage)]:[])));detail.append(summary,el('p',a.details||''));if(Number.isInteger(a.hit)){const roll=number('',1,20),out=el('output');detail.append(row(label('Physical d20',roll),button('Calculate',()=>{try{out.textContent='Hit total '+(amount(roll)+a.hit);}catch(e){out.textContent=e.message;}}),out));}card.append(detail);}}
 const controls=el('details');controls.append(el('summary','Manage creature'));if(v.editable&&deployed)controls.append(button('Dismiss',()=>{if(root.confirm('Dismiss this creature from future and current initiative?'))mutate('dismiss',v.revision,{id:v.id});}));
 if(dm)controls.append(button(v.visible?'Hide from players':'Reveal to players',()=>mutate('reveal',v.revision,{id:v.id})));
 if(dm&&!deployed){const restored=number(v.status==='dismissed'?v.hp:v.max_hp,1,v.max_hp);controls.append(label('Table-confirmed HP',restored),button('Return to play',()=>{if(root.confirm('Confirm any required summoning, repair, or resource cost at the table.'))mutate('return',v.revision,()=>({id:v.id,amount:amount(restored)}));}));}
 if(v.editable||dm)card.append(controls);return card;
}
function open({api,campaign,valid=()=>true,characterId=null,initialTab='initiative'}){
 if(!campaign||!valid())return;
 const dialog=el('dialog');dialog.className='ci-dialog';dialog.setAttribute('aria-label','Campaign initiative');const heading=el('h2','Initiative & creatures'),status=el('p');status.className='ci-status';status.setAttribute('role','status');
 let state=null,tab=initialTab,busy=false,closed=false,seq=0,editing=false,selectedCreature=null;
 const top=row(heading,button('Refresh',()=>{editing=false;load();}),button('Close',()=>dialog.close()));top.className+=' ci-top';const tabs=row(),body=el('div');body.className='ci-body';dialog.append(top,tabs,status,body);document.body.append(dialog);dialog.showModal();
 function alive(){return !closed&&valid();}
 const report=t=>{status.textContent=t;};
 async function load(action='read',revision=null,data={}){
  if(busy||!alive())return;
  busy=true;const n=++seq;if(action!=='read')report('Saving…');
  try{const payload=typeof data==='function'?data():data;const fresh=await call(api,campaign,action,revision,payload);if(!alive()||n!==seq)return;const unchanged=state&&JSON.stringify(fresh)===JSON.stringify(state);state=fresh;if(!unchanged||action!=='read'||!body.children.length){if(!editing||action!=='read')render();}report('');}
  catch(e){if(alive())report(e.message||'Initiative unavailable.');}finally{busy=false;}
 }
 function mutate(a,r,d){editing=false;load(a,r,d);}
 function render(){
  tabs.replaceChildren();for(const [key,t] of [['initiative','Initiative'],['creatures','Creatures']]){const b=button(t,()=>{tab=key;editing=false;render();});b.setAttribute('aria-pressed',String(tab===key));tabs.append(b);}
  body.replaceChildren();if(!state)return;
  if(tab==='creatures'){
   const people=characterId?state.people.filter(c=>c.id===characterId):state.people;
   for(const c of people.filter(c=>c.can_bring&&!state.creatures.some(v=>v.owner_character_id===c.id&&v.kind==='sentinel'))){body.append(button('Bring deployed Sentinel · '+c.name,()=>{if(root.confirm('Import this deployed personal Sentinel into this campaign once? Its campaign HP and conditions will be managed separately from your personal practice sheet.'))mutate('bring',null,{character_id:c.id});}));}
   const creatures=characterId&&!state.dm?state.creatures.filter(c=>c.owner_character_id===characterId):state.creatures;
   if(!creatures.length)body.append(el('p','No tracked creatures yet.'));
   for(const v of creatures){const card=renderCreature(v,{mutate,dm:state.dm});if(selectedCreature===v.id)card.dataset.selected='true';body.append(card);}
   if(state.dm){
    const form=el('details');form.append(el('summary','Add a creature'));const name=el('input');name.maxLength=80;name.placeholder='Name';const kind=select([['creature','Creature / monster'],['familiar','Familiar'],['summon','Summon'],['npc','NPC']]),owner=select([['','Independent'],...state.people.map(c=>[c.id,c.name])]),hp=number(10,1,100000),ac=number(10,0,100),speed=number(30,0,1000),traits=el('textarea');traits.maxLength=3000;const visible=el('input');visible.type='checkbox';
    const abilities={};const abilityRow=row();for(const k of ['STR','DEX','CON','INT','WIS','CHA']){abilities[k]=number(10,1,30);abilityRow.append(label(k,abilities[k]));}
    const actionRows=el('div'),actionFields=[];function addAction(){if(actionFields.length>=20)return;const title=el('input');title.maxLength=80;const timing=select(['Action','Bonus Action','Reaction','Other','Limited use'].map(k=>[k,k]));const hit=number('',-100,100),damage=el('input'),rules=el('textarea');damage.maxLength=80;rules.maxLength=1000;const fields={title,timing,hit,damage,rules};const box=el('section');box.className='ci-action-edit';box.append(row(label('Ability name',title),label('Timing',timing),label('Hit modifier (optional)',hit),label('Damage',damage)),label('Details',rules),button('Remove',()=>{actionFields.splice(actionFields.indexOf(fields),1);box.remove();}));actionRows.append(box);actionFields.push(fields);}
    form.append(row(label('Name',name),label('Type',kind),label('Owner',owner)),row(label('Max HP',hp),label('AC',ac),label('Speed (ft)',speed)),abilityRow,label('Traits',traits),actionRows,button('+ Action / ability',addAction),label('Reveal independent creature',visible),button('Add creature',()=>mutate('create',null,()=>({name:name.value.trim(),kind:kind.value,owner_character_id:owner.value,hp:amount(hp),ac:amount(ac),speed:amount(speed),abilities:Object.fromEntries(Object.entries(abilities).map(([k,v])=>[k,amount(v)])),traits:traits.value,actions:actionFields.map(a=>({name:a.title.value.trim(),timing:a.timing.value,hit:a.hit.value===''?null:amount(a.hit),damage:a.damage.value,details:a.rules.value})),visible:visible.checked}))));body.append(form);
   }return;
  }
  const flags=row(el('strong',state.status==='draft'?'Ready to prepare':state.status[0].toUpperCase()+state.status.slice(1)),...(state.round?[el('span','Round '+state.round)]:[]));body.append(flags);
  if(state.dm){
   if(['draft','ended'].includes(state.status)){
    const form=el('section');form.className='ci-roster-form';form.append(el('h3','Prepare initiative'),el('small','Select combatants and enter physical initiative totals. Active companions follow their owners automatically.'));
    const rows=draftOptions(state).map(c=>{const prior=state.entries.find(e=>e.id===c.id),check=el('input');check.type='checkbox';check.checked=!!prior;const roll=number(prior?.initiative??'',-100,100);form.append(row(label(c.name,check),label('Initiative',roll)));return {c,check,roll};});
    form.append(button('Save order',()=>mutate('roster',state.revision,()=>({entries:rows.filter(r=>r.check.checked).map(r=>({id:r.c.id,initiative:amount(r.roll)}))}))));body.append(form);
    if(state.status==='draft')body.append(button('Start encounter',()=>mutate('start',state.revision,{}),!state.roster.length));
   }else{
    body.append(row(...(state.status==='active'?[button('Next turn',()=>mutate('advance',state.revision,{})),button('Pause',()=>mutate('pause',state.revision,{}))]:[button('Resume',()=>mutate('resume',state.revision,{}))]),button('End encounter',()=>{if(root.confirm('End initiative? Creature HP and conditions remain saved.'))mutate('end',state.revision,{});})));
    const available=draftOptions(state).filter(c=>!state.entries.some(e=>e.id===c.id));if(available.length){const join=el('details'),pick=select(available.map(c=>[c.id,c.name])),roll=number('',-100,100);join.append(el('summary','Add combatant mid-encounter'),row(pick,label('Initiative',roll),button('Add',()=>mutate('join',state.revision,()=>({id:pick.value,initiative:amount(roll)})))));body.append(join);}
   }
  }
  const list=el('section');list.className='ci-order';list.append(el('h3','Turn order'));if(!state.roster.length)list.append(el('p','No combatants in initiative.'));
  for(const r of state.roster){const line=row(el('strong',String(r.initiative)),el('span',(r.creature&&r.owner_character_id?'↳ ':'')+r.name),...(r.id===state.current_id?[el('small','Current turn')]:[]));line.className+=' ci-order-row';line.dataset.current=String(r.id===state.current_id);const v=state.creatures.find(c=>ref(c)===r.id);if(v)line.append(button('Stat block',()=>{selectedCreature=v.id;tab='creatures';editing=false;render();}));list.append(line);}body.append(list);
 }
 body.addEventListener('input',()=>editing=true);body.addEventListener('change',()=>editing=true);
 const timer=setInterval(()=>{if(!alive()){dialog.close();return;}if(!editing)load();},3500);
 dialog.addEventListener('close',()=>{closed=true;clearInterval(timer);dialog.remove();});load();return dialog;
}
function mountCompanions({panel,api,campaign,characterId,valid,compact,open:op}){
 const target=el('div');panel.append(target);const status=el('small');let busy=false;
 const launch=()=>open({api,campaign,characterId,valid,initialTab:'creatures'});
 target.append(button('Manage campaign companions',launch));
 const alive=()=>valid()&&target.isConnected;
 function draw(s){if(!alive())return;target.replaceChildren();const list=s.creatures.filter(c=>c.owner_character_id===characterId);
  for(const c of list.filter(c=>c.status==='deployed'||!compact))target.append(renderCreature(c,{compact,open:launch,dm:s.dm,mutate}));
  if(!list.some(c=>c.status==='deployed'))target.append(el('small','No active campaign companions.'));
  target.append(button(compact?'Open companions':'Find / manage companions',launch),status);
 }
 async function mutate(action,revision,data){if(busy||!alive())return;busy=true;try{status.textContent='Saving…';const fresh=await call(api,campaign,action,revision,typeof data==='function'?data():data);status.textContent='';draw(fresh);}catch(e){status.textContent=e.message;}finally{busy=false;}}
 call(api,campaign).then(draw).catch(e=>{if(alive())target.append(el('small',e.message));});return true;
}
const api={open,call,draftOptions,renderCreature,mountCompanions};root.ChroniclerInitiative=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
