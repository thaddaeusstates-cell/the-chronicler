/* 050X.05C: only transport and presentation for recorded server-side counters. */
(()=>{
'use strict';
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
function dice(row){const max=row.custom_data?.integrated_050x04?.hitDice||{},saved=row.custom_data?.hub_hit_dice_v1||{};return Object.entries(max).filter(([k,n])=>/^[1-9]\d?$/.test(k)&&int(n,1,20)).sort((a,b)=>Number(a[0])-Number(b[0])).map(([key,max])=>({key,max,current:Object.hasOwn(saved,key)?int(saved[key],0,20)?Math.min(saved[key],max):0:max}));}
async function apply({api,row,op,key,amount}){
 if(!row?.id||row.revision==null||row.status==='archived'||!row.custom_data?.integrated_050x03)throw Error('Current character and revision required.');
 if(!['damage','heal','temp','adjust_pool','spend_hit_die','restore_hit_die','rest'].includes(op)||typeof key!=='string'||!int(amount,-1,1000000000))throw Error('Invalid counter change.');
 const r=await api('rpc/chronicler_personal_hub_counter','POST',{p_character:row.id,p_expected_revision:row.revision,p_operation:op,p_key:key,p_amount:amount});
 if(r?.success!==true||r.character_id!==row.id||r.revision==null)throw Error(r?.message||'Session update not confirmed. Check that 050X.05G SQL is applied, then reopen the character.');
 return r;
}
function reconcile(previous,next){const old=previous?.integrated_050x04?.hitDice||{},state=previous?.hub_hit_dice_v1;if(!state)return undefined;return Object.fromEntries(Object.entries(next).map(([k,max])=>[k,Math.max(0,Math.min(max,(int(state[k],0,20)?state[k]:old[k]||0)+Math.max(0,max-(old[k]||0))))]));}
window.ChroniclerHubCounters=Object.freeze({dice,apply,reconcile});
})();
