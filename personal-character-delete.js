/* 050X.05A: destructive action is explicit, owner-scoped and server-confirmed. */
(()=>{
'use strict';
const linked=(requests,id)=>Array.isArray(requests)&&requests.some(q=>q.master_character_id===id);
const state=(requests,id)=>{const refs=(requests||[]).filter(q=>q.master_character_id===id);return !refs.length?'none':refs.every(q=>['pending','rejected','withdrawn'].includes(q.status)&&Object.prototype.hasOwnProperty.call(q,'campaign_character_id')&&q.campaign_character_id===null)?'cleanup':'blocked';};
async function remove({api,row,owner,requests,typed,cleanup=false}){
 if(!row||!row.id||!owner||row.owner_id!==owner||row.custom_data?.cml_original_draft_v1)throw Error('This character cannot be deleted here.');
 const relation=state(requests,row.id);if(relation==='blocked'||(relation==='cleanup'&&!cleanup))throw Error('This character has a campaign submission or link. Keep it until the campaign relationship is resolved.');
 if(typed!==row.name)throw Error('Type the exact character name to confirm.');
 if(row.revision==null)throw Error('Refresh your character library before deleting.');
 const result=await api('rpc/chronicler_delete_personal_character','POST',{p_character:row.id,p_expected_revision:row.revision,p_confirmation:relation==='cleanup'?'DELETE_UNAPPROVED_REQUESTS':'DELETE'});
 if(result?.success!==true||result?.deleted!==true||result?.character_id!==row.id)throw Error(result?.message||'Deletion was not confirmed. Refresh before trying again.');
 return result;
}
function clearDevice(storage,owner,id){
 try{storage.removeItem('ch-session-notebook-v1:'+owner+':'+id);storage.removeItem('ch-hub-layout-'+owner+'-'+id);if(window.ChroniclerDraft){storage.removeItem(window.ChroniclerDraft.key(owner,id));storage.removeItem(window.ChroniclerDraft.hubKey(owner,id));}
 const key='ch-access-'+owner,accessed=JSON.parse(storage.getItem(key)||'{}');delete accessed[id];storage.setItem(key,JSON.stringify(accessed));}catch{}
}
window.ChroniclerPersonalDelete=Object.freeze({linked,state,remove,clearDevice});
})();
