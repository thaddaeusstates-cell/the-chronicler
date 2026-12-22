/* 050X.05C: only transport and presentation for recorded server-side counters. */
(()=>{
'use strict';
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
function dice(row){const max=row.custom_data?.integrated_050x04?.hitDice||{},saved=row.custom_data?.hub_hit_dice_v1||{};return Object.entries(max).filter(([k,n])=>/^[1-9]\d?$/.test(k)&&int(n,1,20)).sort((a,b)=>Number(a[0])-Number(b[0])).map(([key,max])=>({key,max,current:Object.hasOwn(saved,key)?int(saved[key],0,20)?Math.min(saved[key],max):0:max}));}
function validate(row,op,key,amount,allowOwn=false){
 if(!row?.id||row.revision==null||row.status==='archived'||!row.custom_data?.integrated_050x03)throw Error('Current character and revision required.');
 if(!['damage','heal','temp','adjust_pool','spend_hit_die','restore_hit_die','rest'].includes(op)||typeof key!=='string'||!int(amount,-1,1000000000))throw Error('Invalid counter change.');
 if(op==='rest'){
  if(!allowOwn&&row.custom_data?.playtest_050x04?.phase==='own')throw Error('End your current local turn before resting.');
  if(!['2014','2024'].includes(row.custom_data?.integrated_050x03?.edition))throw Error('Rest requires a saved supported rules edition. Review the character in the creator.');
  if(!['short_rest','long_rest'].includes(key)||amount!==0)throw Error('Invalid rest request.');
  for(const [name,pool] of Object.entries(row.resources||{})){if(name!=='hit_points'&&int(pool?.max,0,1000000000)&&int(pool?.current,0,1000000000)&&pool.current>pool.max)throw Error('Review '+name.replaceAll('_',' ')+' before resting: current uses exceed maximum.');}
  const turn=row.custom_data?.playtest_050x04; if(turn!=null&&(typeof turn!=='object'||Array.isArray(turn)||('log' in turn&&!Array.isArray(turn.log))))throw Error('Saved turn history is invalid. Refresh your character before resting.');
  if(key==='long_rest'){
   const hp=row.resources?.hit_points;
   if(!int(hp?.max,1,1000000000)||!int(hp?.current,0,hp.max))throw Error('Long Rest requires valid maximum and current HP. Review your character.');
   if(hp.current===0)throw Error('Long Rest requires at least 1 HP when you begin. Resolve recovery at the table first.');
   const hd=row.custom_data?.integrated_050x04?.hitDice;
   if(!hd||!Object.keys(hd).length||!Object.entries(hd).every(([k,v])=>/^[1-9][0-9]?$/.test(k)&&int(v,1,20))||!int(Object.values(hd).reduce((a,b)=>a+b,0),1,20))throw Error('Long Rest requires valid recorded hit dice. Reopen and save your character in the creator.');
   const spent=row.custom_data?.hub_hit_dice_v1;if(spent!=null&&(typeof spent!=='object'||Array.isArray(spent)||Object.keys(hd).some(k=>Object.hasOwn(spent,k)&&!int(spent[k],0,20))))throw Error('Saved hit dice counts are invalid. Refresh the character before resting.');
  }
 }
}
async function apply({api,row,op,key,amount}){
 validate(row,op,key,amount);
 const r=await api('rpc/chronicler_personal_hub_counter','POST',{p_character:row.id,p_expected_revision:row.revision,p_operation:op,p_key:key,p_amount:amount});
 if(r?.success!==true||r.character_id!==row.id||r.revision==null)throw Error(r?.message||'Session update not confirmed. Check that 050X.05G SQL is applied, then reopen the character.');
 return r;
}
async function completeRest({api,row,key}){
 validate(row,'rest',key,0,true);
 let r;try{r=await api('rpc/chronicler_personal_hub_rest_b5','POST',{p_character:row.id,p_expected_revision:row.revision,p_key:key});}catch(e){if(/PGRST202|could not find the function|chronicler_personal_hub_rest_b5|404/i.test(String(e.message)))throw Error('Install the Stage B.5 rest SQL first. No rest was confirmed.');throw e;}
 if(r?.success!==true||r.character_id!==row.id||!Number.isSafeInteger(Number(r.revision))||Number(r.revision)<=Number(row.revision))throw Error(r?.message||'Rest was not confirmed. Refresh before trying again.');
 return r;
}
function receipt(previous,next,key){
 const items=[],label=k=>k==='hit_points'?'Hit points':/^spell_slot_\d+$/.test(k)?'Level '+k.split('_').pop()+' spell slots':k.replaceAll('_',' ').replace(/^./,c=>c.toUpperCase());
 for(const [k,p] of Object.entries(next.resources||{})){const before=previous.resources?.[k]?.current;if(int(before,0,1000000000)&&int(p?.current,0,1000000000)&&p.current>before)items.push(label(k)+' '+before+' → '+p.current);}
 const prior=new Map(dice(previous).map(d=>[d.key,d.current]));for(const d of dice(next))if(prior.has(d.key)&&d.current>prior.get(d.key))items.push('d'+d.key+' hit dice '+prior.get(d.key)+' → '+d.current);
 return {key,items};
}
function reconcile(previous,next){const old=previous?.integrated_050x04?.hitDice||{},state=previous?.hub_hit_dice_v1;if(!state)return undefined;return Object.fromEntries(Object.entries(next).map(([k,max])=>[k,Math.max(0,Math.min(max,(int(state[k],0,20)?state[k]:old[k]||0)+Math.max(0,max-(old[k]||0))))]));}
window.ChroniclerHubCounters=Object.freeze({dice,apply,completeRest,receipt,reconcile});
})();
