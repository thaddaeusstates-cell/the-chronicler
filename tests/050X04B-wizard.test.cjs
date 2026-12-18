const assert=require('node:assert/strict');
class N{
 constructor(tag){this.tag=tag;this.children=[];this.parentElement=null;this.dataset={};this.attrs={};this.hidden=false;this.disabled=false;this.checked=false;this._value='';this._text='';this.listeners={};}
 append(...nodes){for(let n of nodes){if(typeof n==='string'){const t=new N('#text');t.textContent=n;n=t;}if(n.parentElement)n.remove();n.parentElement=this;this.children.push(n);}}
 replaceChildren(...nodes){for(const n of this.children)n.parentElement=null;this.children=[];this.append(...nodes);}
 insertBefore(n,ref){if(!ref){this.append(n);return;}if(n.parentElement)n.remove();const i=this.children.indexOf(ref);assert(i>=0);n.parentElement=this;this.children.splice(i,0,n);}
 remove(){if(this.parentElement){const p=this.parentElement;p.children.splice(p.children.indexOf(this),1);this.parentElement=null;}}
 contains(n){return this===n||this.children.some(x=>x.contains(n));}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(k,fn){this.listeners[k]=fn;}
 querySelector(tag){return this.children.find(x=>x.tag===tag)||this.children.map(x=>x.querySelector(tag)).find(Boolean)||null;}
 get options(){return this.children.filter(x=>x.tag==='option');}
 get value(){if(this.tag==='select')return this.options.some(o=>o.value===this._value)?this._value:this.options[0]?.value||'';return this._value;}
 set value(v){this._value=String(v??'');}
 get selectedOptions(){return this.options.filter(o=>o.value===this.value);}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
 set textContent(t){this._text=String(t??'');}
 scrollIntoView(){}
 showModal(){this.open=true;} close(){this.open=false;}
}
global.window=global;global.document={createElement:t=>new N(t)};global.confirm=()=>true;
require('../cml.js');global.ChroniclerScores=require('../ability-scores.js');require('../portrait-presets.js');require('../creator-portrait.js');require('../integrated-builder.js');
const prog=require('../integrated-progression.json'), ref=require('../integrated-srd-reference.json');
const rec=[{id:'originals:CLS-013',category:'classes',name:'Runeforger',pages:[]},{id:'originals:species',category:'species',name:'Original species',pages:[]},{id:'originals:background',category:'backgrounds',name:'Original background',pages:[]},{id:'originals:schematic',category:'schematics',name:'Medical Injector',pages:[],action:{kind:'ability',classes:['runeforger'],min_level:1,timing:'action',costs:{runic_charges:1}}},{id:'srd2024:spell',category:'spells',name:'SRD cantrip',pages:[],action:{kind:'spell',classes:['wizard'],spell_level:0,timing:'action'}}];
global.fetch=async url=>({ok:true,json:async()=>url.includes('progression')?prog:ref});
global.ChroniclerPlaytest={catalog:async()=>rec.slice(0,4),srdCatalog:async()=>rec.slice(4)};
const id24='a1ce80e7-adfb-453e-87d4-4a786a77582b',id14='22334a25-51bb-4c58-9d0e-e50c57320c3f';
const root=new N('root');let saved,opened;const api=async(path,method,body)=>{if(method==='POST'||method==='PATCH'){saved=body;return[{id:'test'}];}return[]};
const walk=(n)=>[n,...n.children.flatMap(walk)];const find=(fn)=>{const n=walk(root).find(fn);assert(n,'Expected control');return n;};
const lab=(name)=>find(n=>n.tag==='label'&&n._text===name).children[0];
const button=(name)=>find(n=>n.tag==='button'&&n.textContent===name);
const change=(n,v)=>{n.value=v;n.onchange?.();};
async function run(){
 await ChroniclerIntegrated.open({root,api,valid:()=>true,owner:'owner',rows:[],systems:[{id:id24},{id:id14}],back:()=>{},opened:async id=>{opened=id},initialEdition:'2024'});
 assert.deepEqual(walk(root).filter(n=>n.dataset.page).map(n=>n.dataset.page),['Settings','Class','Origin','Ability scores','Background & appearance','Spells & abilities','Equipment','Review']);
 assert.equal(walk(root).filter(n=>n.dataset.page&&!n.hidden).length,1);
 assert(!root.textContent.includes('Originals catalog ·'));
 assert(!root.textContent.includes('Import into my account'));
 const checks=walk(root).filter(n=>n.tag==='input'&&n.type==='checkbox');const original=checks[1],srd=checks[0];
 assert(original.checked&&srd.checked);original.checked=false;original.onchange();assert(!lab('Class').options.some(o=>o.value==='runeforger'));original.checked=true;original.onchange();assert(lab('Class').options.some(o=>o.value==='runeforger'));srd.checked=false;srd.onchange();assert(!lab('Class').options.some(o=>o.value==='wizard'));assert(lab('Class').options.some(o=>o.value==='runeforger'));
 change(lab('Game system'),'2014');assert(original.disabled);assert(srd.checked);assert(!lab('Class').options.some(o=>o.value==='runeforger'));change(lab('Game system'),'2024');
 change(lab('Class'),'runeforger');change(lab('Species / race'),'originals:species');change(lab('Background'),'originals:background');lab('Character name').value='Test Runeforger';
 button('Spells & abilities').onclick();assert.equal(walk(root).filter(n=>n.dataset.page&&!n.hidden)[0].dataset.page,'Spells & abilities');assert.equal(lab('Choose options').value,'schematics');button('Add to character').onclick();
 button('Review').onclick();assert.equal(walk(root).filter(n=>n.dataset.page&&!n.hidden)[0].dataset.page,'Review');
 const form=find(n=>n.tag==='form');await form.onsubmit({preventDefault(){}});assert.equal(opened,'test');assert.equal(saved.custom_data.integrated_050x03.cls,'runeforger');assert(saved.custom_data.integrated_050x03.selected.includes('originals:schematic'));assert(saved.abilities.some(a=>a.key==='originals:schematic'));assert(saved.resources.runic_charges.max>0);assert.equal(saved.custom_data.creator_portrait_v1,null);assert(saved.custom_data.integrated_050x03.books.includes('originals'));
 const draft={...saved,id:'existing',revision:7,resources:{...saved.resources,runic_charges:{...saved.resources.runic_charges,current:0}},custom_data:{...saved.custom_data,creator_portrait_v1:'data:image/jpeg;base64,AAAA'}};
 await ChroniclerIntegrated.open({root,api,valid:()=>true,owner:'owner',row:draft,rows:[draft],systems:[{id:id24},{id:id14}],back:()=>{},opened:async id=>{opened=id}});
 assert.equal(lab('Class').value,'runeforger');assert(lab('Class').disabled);assert(walk(root).some(n=>n.tag==='img'&&n.src==='data:image/jpeg;base64,AAAA'));
 button('Review').onclick();await find(n=>n.tag==='form').onsubmit({preventDefault(){}});assert.equal(saved.resources.runic_charges.current,0);assert.equal(saved.custom_data.creator_portrait_v1,'data:image/jpeg;base64,AAAA');assert(saved.custom_data.integrated_050x03.selected.includes('originals:schematic'));
 assert(ChroniclerPortrait.safe('data:image/jpeg;base64,AAAA'));assert(!ChroniclerPortrait.safe('https://example.com/x'));assert(!ChroniclerPortrait.safe('data:image/svg+xml;base64,AAAA'));
 // Multiclass UI: level is in Class, secondary row only created on click.
 await ChroniclerIntegrated.open({root,api,valid:()=>true,owner:'owner',rows:[],systems:[{id:id24},{id:id14}],back:()=>{},opened:async id=>{opened=id},initialEdition:'2024'});
 const classPage=find(n=>n.dataset.page==='Class'),settingsPage=find(n=>n.dataset.page==='Settings');
 assert(classPage.contains(lab('Class level')));assert(!settingsPage.contains(lab('Class level')));
 assert(!walk(root).some(n=>n.tag==='label'&&n._text==='Multiclass'));
 change(lab('Class'),'fighter');button('+ Multiclass').onclick();change(lab('Multiclass'),'wizard');
 const levels=()=>walk(root).filter(n=>n.tag==='label'&&n._text==='Class level').map(n=>n.children[0]);
 change(levels()[0],'2');change(levels()[1],'1');assert(root.textContent.includes('Total character level 3 / 20'));
 change(levels()[1],'20');assert.equal(levels()[1].value,'1');
 lab('Character name').value='Fighter Wizard';change(lab('Species / race'),'Human');change(lab('Background'),'Sage');
 const scores=walk(root).filter(n=>n.tag==='label'&&n._text==='Score').map(n=>n.children[0]);change(scores[0],'13');change(scores[3],'13');
 button('Spells & abilities').onclick();change(lab('Learn through class'),'wizard');assert.equal(lab('Choose options').value,'spells');button('Add to character').onclick();
 const portraitButton=find(n=>n.className==='cw-portrait-button');portraitButton.onclick();assert(find(n=>n.tag==='dialog').open);button('Wizard').onclick();assert(!find(n=>n.tag==='dialog').open);
 button('Review').onclick();await find(n=>n.tag==='form').onsubmit({preventDefault(){}});
 assert.equal(saved.name,'Fighter Wizard');assert.equal(saved.progression.level,3);assert.deepEqual(saved.custom_data.integrated_050x03.classes,[{cls:'fighter',level:2,sub:''},{cls:'wizard',level:1,sub:''}]);assert.equal(saved.resources.hit_points.max,20);assert.equal(saved.resources.spell_slot_1.max,2);assert.equal(saved.spells[0].class_key,'wizard');assert.equal(saved.custom_data.creator_portrait_v1,ChroniclerPortraitPresets.find(t=>t.name==='Wizard').src);
 const multi={...saved,id:'multiclass',revision:8};
 await ChroniclerIntegrated.open({root,api,valid:()=>true,owner:'owner',row:multi,rows:[multi],systems:[{id:id24},{id:id14}],back:()=>{},opened:async id=>{opened=id}});
 assert.equal(lab('Class').value,'fighter');assert.equal(lab('Multiclass').value,'wizard');assert.equal(levels()[0].value,'2');assert.equal(levels()[1].value,'1');
 button('Review').onclick();await find(n=>n.tag==='form').onsubmit({preventDefault(){}});assert.equal(saved.progression.level,3);assert.equal(saved.spells[0].class_key,'wizard');
 console.log('050X.04B multiclass wizard creation, persisted levels, class-linked spell and preset token PASS');
 console.log('050X.04A wizard page order, sourcebook filters, edition switch, action selection and save payload PASS');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
