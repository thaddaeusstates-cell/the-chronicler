/* 050X.05D. Scoped transport for reviewed personal builds and assigned campaign sheets. */
(()=>{
'use strict';
const E=(t,s)=>{const n=document.createElement(t);if(s!==undefined)n.textContent=s;return n};
async function finalize(api,row,action,confirmed=false){
 if(!row?.id||row.revision==null||!row.custom_data?.integrated_050x03)throw Error('Save the current character in the creator first.');
 const r=await api('rpc/chronicler_personal_playtest_finalize','POST',{p_character:row.id,p_expected_revision:row.revision,p_action:action,p_confirmation:confirmed?'PLAYTEST_REVIEWED':null});
 if(!r||typeof r.success!=='boolean')throw Error('Backend review not confirmed.');
 if(action==='finalize'&&r.success&&(r.finalized!==true||r.character_id!==row.id||r.revision==null))throw Error('Finalization not confirmed. Refresh your library.');
 return r;
}
function sessionPatch(row,patch){
 const out={};
 if(patch.resources){out.currents={};for(const [key,v] of Object.entries(patch.resources)){
  if(key==='hit_points'){if(JSON.stringify(v)!==JSON.stringify(row.resources?.hit_points))throw Error('Use the HP controls for campaign health changes.');continue;}
  if(!Object.hasOwn(row.resources||{},key)||v?.max!==row.resources[key]?.max)throw Error('Only recorded resource counters can change during campaign play.');
  if(v.current!==row.resources[key].current)out.currents[key]=v.current;
 }}
 if(patch.custom_data){
  if(Object.hasOwn(patch.custom_data,'playtest_050x04')&&JSON.stringify(patch.custom_data.playtest_050x04)!==JSON.stringify(row.custom_data?.playtest_050x04))out.playtest=patch.custom_data.playtest_050x04;
  if(Object.hasOwn(patch.custom_data,'session_ready_050x05')&&JSON.stringify(patch.custom_data.session_ready_050x05)!==JSON.stringify(row.custom_data?.session_ready_050x05))out.loadout=patch.custom_data.session_ready_050x05;
 }
 return out;
}
async function exchange({api,campaign,character,action='read',row=null,changes=null}){
 if(!campaign||!character||(action!=='read'&&!row?._campaignUpdatedAt))throw Error('Refresh the assigned campaign character.');
 const r=await api('rpc/chronicler_campaign_character_hub','POST',{p_campaign:campaign,p_character:character,p_action:action,p_expected_updated_at:row?._campaignUpdatedAt||null,p_changes:changes});
 if(r?.success!==true||r.campaign_id!==campaign||r.character_id!==character||r.sheet?.id!==character||!r.updated_at)throw Error(r?.message||'Assigned sheet unavailable. Verify your campaign access.');
 return {...r.sheet,_campaignUpdatedAt:r.updated_at,_campaignReadOnly:r.read_only===true};
}
function open({campaign,instance,owner,valid}){
 if(!valid()||!owner||!instance?.character_id||instance.campaign_id!==campaign||instance.archived)return;
 const d=E('dialog');d.className='ch-campaign-session';d.setAttribute('aria-label','Campaign character Player Hub');
 const root=E('div');d.append(root);document.body.append(d);d.showModal();
 const close=()=>{if(d.open)d.close();};
 const active=()=>valid()&&d.open&&d.isConnected;
 const watch=setInterval(()=>{if(!active())close();},300);
 d.addEventListener('close',()=>{clearInterval(watch);d.remove();});
 window.chroniclerCharacters(root,active,'campaign',{campaign,character:instance.character_id,campaignName:instance.campaign_name||'Campaign',close});
}
window.ChroniclerCampaignHub=Object.freeze({finalize,sessionPatch,exchange,open});
})();
