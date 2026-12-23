/* Choose an existing account character inside a joined campaign. Supported sourcebooks auto-join; custom or unverified builds are reviewed. */
(()=>{
'use strict';
const E=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
function eligible(row,requests){return ['draft','ready'].includes(row.status)&&!row.custom_data?.cml_original_draft_v1&&!requests.some(q=>q.master_character_id===row.id&&!['rejected','withdrawn'].includes(q.status));}
function open({campaign,valid,api,owner,onLaunch}){
 if(!campaign||!owner||!valid())return;
 const d=E('dialog');d.className='ch-campaign-picker';d.setAttribute('aria-label','Choose campaign character');let busy=false;
 const close=E('button','Close'),status=E('p','Loading your characters…'),list=E('div');status.setAttribute('role','status');close.onclick=()=>{if(!busy)d.close();};d.append(E('h2','Choose a character'),close,status,list);
 d.addEventListener('cancel',e=>{if(busy)e.preventDefault();});const watchdog=setInterval(()=>{if(!valid()){clearInterval(watchdog);if(d.open)d.close();else d.remove();}},300);d.addEventListener('close',()=>{clearInterval(watchdog);d.remove();});document.body.append(d);d.showModal();
 const active=()=>valid()&&d.open&&d.isConnected;
 async function load(){try{const [rows,requests,instances]=await Promise.all([api('character_library?select=id,name,status,system_version_id,identity_data,progression,custom_data&owner_id=eq.'+encodeURIComponent(owner)+'&order=name.asc'),api('character_campaign_requests?select=master_character_id,status&requested_by=eq.'+encodeURIComponent(owner)+'&campaign_id=eq.'+encodeURIComponent(campaign)),api('rpc/chronicler_get_my_character_instances','POST',{})]);if(!active())return;
 if(!Array.isArray(rows)||!Array.isArray(requests)||!Array.isArray(instances))throw Error('Could not verify the available characters.');
 list.replaceChildren();status.textContent='Select a campaign character or join with a personal character.';
 const approved=instances.filter(i=>i.campaign_id===campaign&&!i.archived);if(approved.length){list.append(E('h3','Approved campaign characters'));for(const i of approved){const a=E('article');a.className='ch-campaign-choice';a.append(E('strong',i.character_name),E('small',i.assignment_type==='viewer'?'Read-only assignment':'Assigned campaign character'));const launch=E('button','Launch Player Hub');launch.type='button';launch.onclick=()=>{if(active()&&!busy&&onLaunch){d.close();onLaunch(i);}};a.append(launch);list.append(a);}}
 list.append(E('h3','Choose from My Characters'));
 for(const r of rows.filter(x=>!x.custom_data?.cml_original_draft_v1)){
 const box=E('article');box.className='ch-campaign-choice';const qs=requests.filter(q=>q.master_character_id===r.id);box.append(E('strong',r.name),E('small',[r.identity_data?.class,'Level '+(r.progression?.level||1),qs[0]?.status||r.status,(['22334a25-51bb-4c58-9d0e-e50c57320c3f','a1ce80e7-adfb-453e-87d4-4a786a77582b'].includes(r.system_version_id)&&!r.custom_data?.integrated_050x03)?'Older creator — review recommended':null].filter(Boolean).join(' · ')));
 const b=E('button',qs.some(q=>q.status==='approved')?'Approved':qs.some(q=>q.status==='pending')?'Pending approval':'Join with character');b.disabled=!eligible(r,requests);b.onclick=async()=>{if(!active()||busy)return;busy=true;close.disabled=true;for(const n of list.querySelectorAll('button'))n.disabled=true;status.textContent='Joining campaign…';try{const result=await window.ChroniclerCampaignJoin.submit(api,campaign,r.id);if(!active())return;if(result?.success===false)throw Error(result.message||'Campaign request rejected.');const updated=await load();if(active())status.textContent=updated?.some(q=>q.master_character_id===r.id&&['pending','approved'].includes(q.status))?result.status==='approved'?'Character joined. Launch its campaign Player Hub above.':'Character submitted for DM review.':'Request not confirmed. Refresh before retrying.';}catch(e){if(active()){await load();status.textContent=e.message||'Request not confirmed.';}}finally{busy=false;close.disabled=false;}};
 box.append(b);list.append(box);}
 if(!approved.length&&!rows.some(x=>!x.custom_data?.cml_original_draft_v1))status.textContent='No personal characters yet. Create one in My Characters, then return here.';return requests;
 }catch(e){if(active())status.textContent=e.message;}}
 load();
}
window.ChroniclerCharacterCampaignPicker=Object.freeze({eligible,open});
})();
