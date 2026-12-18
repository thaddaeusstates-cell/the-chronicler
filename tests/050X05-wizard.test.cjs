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
require('../cml.js');global.ChroniclerScores=require('../ability-scores.js');require('../portrait-presets.js');require('../creator-portrait.js');require('../integrated-builder.js');require('../session-ready.js');
const prog=require('../integrated-progression.json'), ref=require('../integrated-srd-reference.json');
const rec=[
{id:'originals:CLS-014',category:'classes',name:'Conduit',pages:[],creator_summary:'Non-spell energy class'},
{id:'originals:SUB-053',parent:'CLS-014',category:'subclasses',name:'Devourer',pages:[]},
{id:'originals:MAN-001',category:'manifestations',name:'Kinetic Strike',pages:[],creator_tier:1,creator_min_level:1,creator_summary:'Empower a hit'},
{id:'originals:MAN-004',category:'manifestations',name:'Crushing Grip',pages:[],creator_tier:2,creator_min_level:3},
{id:'originals:MAN-002',category:'manifestations',name:'Impact Guard',pages:[],creator_tier:1,creator_min_level:1},{id:'originals:MAN-028',category:'manifestations',name:'Spirit Guard',pages:[],creator_tier:2,creator_min_level:3},{id:'originals:MAN-999',category:'manifestations',name:'Unverified unlock',pages:[]},
{id:'srd2024:spell-firebolt',category:'spells',name:'Fire Bolt',pages:[],action:{kind:'spell',classes:['wizard'],spell_level:0,timing:'action'}},
{id:'srd2024:spell-fireball',category:'spells',name:'Fireball',pages:[],action:{kind:'spell',classes:['wizard'],spell_level:3,timing:'action'}},
{id:'srd2024:spell-bless',category:'spells',name:'Bless',pages:[],action:{kind:'spell',classes:['cleric'],spell_level:1,timing:'action'}}
];
global.fetch=async url=>({ok:true,json:async()=>url.includes('progression')?prog:url.includes('2014-spells')?require('../creator-srd2014-spells.json'):url.includes('2024-summaries')?require('../creator-srd2024-summaries.json'):ref});
global.ChroniclerPlaytest={catalog:async()=>rec.filter(x=>x.id.startsWith('originals:')),srdCatalog:async()=>rec.filter(x=>x.id.startsWith('srd2024:'))};
const id24='a1ce80e7-adfb-453e-87d4-4a786a77582b',id14='22334a25-51bb-4c58-9d0e-e50c57320c3f';
const root=new N('root');let saved,opened;const api=async(path,method,body)=>{if(method==='POST'||method==='PATCH'){saved=body;return[{id:'test'}];}return[]};
const walk=(n)=>[n,...n.children.flatMap(walk)];const find=(fn)=>{const n=walk(root).find(fn);assert(n,'Expected control');return n;};
const lab=(name)=>find(n=>n.tag==='label'&&n._text===name).children[0];
const button=(name)=>find(n=>n.tag==='button'&&n.textContent===name);
const change=(n,v)=>{n.value=v;n.onchange?.();};

async function run(){
 const setup=async(row)=>ChroniclerIntegrated.open({root,api,valid:()=>true,owner:'owner',row,rows:[],systems:[{id:id24},{id:id14}],back:()=>{},opened:async id=>{opened=id},initialEdition:'2024'});
 await setup();
 lab('Character name').value='Kira';lab('Character name').oninput();assert(walk(root).some(n=>n.tag==='h2'&&n.textContent==='Kira'));
 change(lab('Class'),'conduit');change(lab('Species / race'),'Dwarf');change(lab('Background'),'Soldier');button('Spells & abilities').onclick();assert.equal(lab('Choose options').value,'manifestations');assert(root.textContent.includes('Kinetic Strike'));assert(!root.textContent.includes('Crushing Grip'));assert(!root.textContent.includes('Unverified unlock'));assert(!lab('Choose options').options.some(x=>x.value==='spells'));
 find(n=>n.tag==='article'&&n.textContent.includes('Kinetic Strike')).children.find(n=>n.tag==='button').onclick();
 button('Class').onclick();change(lab('Class level'),'4');change(lab('Subclass'),'originals:SUB-053');change(lab('Skill training 1'),'acrobatics');change(lab('Skill training 2'),'arcana');change(lab('Advancement'),'score');change(lab('Increase ability'),'con');
 button('Spells & abilities').onclick();assert(root.textContent.includes('Crushing Grip'));assert(root.textContent.includes('automatically granted by subclass'));button('Equipment').onclick();change(lab('Choose options'),'equipment');lab('Search choices').value='Quarterstaff';lab('Search choices').oninput();find(n=>n.tag==='article'&&n.textContent.includes('Quarterstaff')).children.find(n=>n.tag==='button').onclick();button('Review').onclick();await find(n=>n.tag==='form').onsubmit({preventDefault(){}});
 assert.equal(saved.attributes.con,12);assert.equal(saved.custom_data.sheet_preview_v1.skills.acrobatics,1);assert.equal(saved.custom_data.sheet_preview_v1.skills.athletics,1);assert.equal(saved.custom_data.integrated_050x03.decisions['conduit:4:asi'].a,'con');assert.equal(saved.spells.length,0);assert(saved.inventory.some(x=>x.key==='srd2024:gear-quarterstaff'));assert(saved.abilities.some(x=>x.key==='originals:MAN-002'&&x.automatic_grant));assert(saved.abilities.some(x=>x.key==='originals:MAN-028'&&x.automatic_grant));
 await setup({...saved,id:'saved',revision:1});button('Review').onclick();await find(n=>n.tag==='form').onsubmit({preventDefault(){}});assert.equal(saved.attributes.con,12);
 await setup();change(lab('Class'),'wizard');button('Spells & abilities').onclick();assert(root.textContent.includes('Fire Bolt'));assert(!root.textContent.includes('Fireball'));assert(!root.textContent.includes('Bless'));
 button('Class').onclick();change(lab('Class level'),'5');button('Spells & abilities').onclick();assert(root.textContent.includes('Fireball'));
 await setup();change(lab('Game system'),'2014');change(lab('Class'),'wizard');button('Spells & abilities').onclick();assert(lab('Choose options').value==='spells');assert(lab('Level / tier').options.some(o=>o.value==='1'));assert(!lab('Level / tier').options.some(o=>o.value==='3'));assert.equal(require('../creator-srd2014-spells.json').length,319);
 await setup();change(lab('Class'),'fighter');change(lab('Background'),'Acolyte');button('Spells & abilities').onclick();assert.equal(lab('Learn through class').value,'origin');assert(root.textContent.includes('Bless'));assert(!root.textContent.includes('Fire Bolt'));
 console.log('050X.05 wizard SRD gear selection, free subclass grants, identity, guided choices and save/reopen PASS');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
