/* 050X.05H: device-local recoverable wizard and ordinary Hub edit checkpoints.
   No mechanical changes, resource spending, or remote publication. */
(()=>{
'use strict';
const prefix='ch-creator-draft-v1:';
const editPrefix='ch-hub-edit-v1:';
const limit=450000;
const part=x=>encodeURIComponent(String(x));
const key=(owner,id)=>prefix+part(owner)+':'+part(id||'new');
const hubKey=(owner,id,campaign)=>editPrefix+part(owner)+':'+part(campaign||'personal')+':'+part(id);
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const base=row=>row?String(row._campaignUpdatedAt??row.revision??'unknown'):'new';
function read(storage,k){const raw=storage.getItem(k);if(raw==null)return null;if(raw.length>limit)throw Error('Local recovery exceeds size limit.');const x=JSON.parse(raw);if(!obj(x)||x.version!==1||typeof x.base!=='string'||!obj(x.data)||!Number.isFinite(x.savedAt))throw Error('Local recovery record is invalid.');return x;}
function write(storage,k,revision,data){const record={version:1,base:revision,savedAt:Date.now(),data},raw=JSON.stringify(record);if(raw.length>limit)throw Error('Local recovery exceeds size limit.');storage.setItem(k,raw);return record;}
function remove(storage,k){storage.removeItem(k);}
const string=(x,n)=>typeof x==='string'&&x.length<=n;
function validCreator(x){
 return obj(x)&&['2014','2024'].includes(x.edition)&&Array.isArray(x.classes)&&x.classes.length>=1&&x.classes.length<=20&&x.classes.every(t=>obj(t)&&string(t.cls,80)&&Number.isInteger(t.level)&&t.level>=1&&t.level<=20&&string(t.sub,200))&&x.classes.reduce((n,t)=>n+t.level,0)<=20&&string(x.race,200)&&string(x.bg,200)&&Array.isArray(x.books)&&x.books.every(k=>['srd','originals'].includes(k))&&Array.isArray(x.selected)&&x.selected.length<=300&&x.selected.every(k=>string(k,200))&&obj(x.selectedClasses)&&Object.entries(x.selectedClasses).every(([k,v])=>string(k,200)&&string(v,80))&&obj(x.decisions)&&obj(x.bonus)&&Object.entries(x.bonus).every(([k,v])=>['str','dex','con','int','wis','cha'].includes(k)&&Number.isFinite(v)&&Math.abs(v)<=1000)&&['manual','array','point','rolled'].includes(x.scoreMethod)&&Array.isArray(x.values)&&x.values.length===6&&x.values.every(v=>v===null||Number.isFinite(v)&&Math.abs(v)<=1000)&&Array.isArray(x.rolls)&&x.rolls.length<=6&&Array.isArray(x.assignment)&&x.assignment.length===6&&x.assignment.every(v=>v===null||Number.isInteger(v)&&v>=0&&v<=5)&&obj(x.fields)&&Object.values(x.fields).every(v=>string(v,50000))&&['auto','custom'].includes(x.portraitMode)&&(x.portrait===null||window.ChroniclerPortrait?.safe(x.portrait))&&typeof x.page==='string';
}
function validHub(x){return obj(x)&&Object.keys(x).length>0&&Object.entries(x).every(([k,v])=>['armor','shield','rune'].includes(k)?string(v,200):k==='shieldTrained'?v===null||typeof v==='boolean':k==='concentration'?string(v,200):k==='weapons'?Array.isArray(v)&&v.length<=200&&new Set(v).size===v.length&&v.every(s=>string(s,200)):false);}
function download(record,name='chronicler-recovery.json'){const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
window.ChroniclerDraft=Object.freeze({key,hubKey,base,read,write,remove,validCreator,validHub,download});
})();
