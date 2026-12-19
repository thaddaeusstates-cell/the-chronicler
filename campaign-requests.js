/* DM review is an explicit, scoped operation using the existing approval RPC. */
(()=>{
'use strict';
const E=(type,text)=>{const n=document.createElement(type);if(text!==undefined)n.textContent=text;return n};
function reviewText(snapshot){
 const s=snapshot||{},a=s.attributes||{},h=s.resources?.hit_points,manual=s.custom_data?.campaign_playtest_finalization_v1;
 return {identity:[s.identity_data?.ancestry,s.identity_data?.class,'Level '+(s.progression?.level||'?')].filter(Boolean).join(' · '),scores:['str','dex','con','int','wis','cha'].map(k=>k.toUpperCase()+' '+(a[k]?.score??a[k]??'—')).join(' · '),hp:h? h.current+' / '+h.max+' HP':'HP not recorded',coverage:manual?.coverage==='server_checked_manual_playtest'?'Backend checked · manual DM review required':'Older ready snapshot · mechanics not certified'};
}
function open({campaign,valid,api}){
 if(!campaign||!valid())return;
 const d=E('dialog');d.className='ch-campaign-picker ch-request-review';d.setAttribute('aria-label','Character requests');let busy=false;
 const close=E('button','Close'),status=E('p','Loading character requests…'),list=E('div');status.setAttribute('role','status');close.onclick=()=>{if(!busy)d.close()};d.append(E('h2','Character requests'),close,status,list);
 d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});document.body.append(d);d.showModal();const active=()=>valid()&&d.open&&d.isConnected;
 const watch=setInterval(()=>{if(!valid()&&d.open)d.close()},300);d.addEventListener('close',()=>{clearInterval(watch);d.remove()});
 async function load(){
  try{const rows=await api('character_campaign_requests?select=id,character_name,status,master_revision,submitted_snapshot,review_notes&campaign_id=eq.'+encodeURIComponent(campaign)+'&status=eq.pending&order=created_at.asc');if(!active())return;if(!Array.isArray(rows))throw Error('Request list unavailable.');
   list.replaceChildren();status.textContent=rows.length?rows.length+' pending request'+(rows.length===1?'':'s'):'No pending requests.';
   for(const r of rows){
    const box=E('article');box.className='ch-request-card';const snap=r.submitted_snapshot||{},t=reviewText(snap);box.append(E('h3',r.character_name),E('p',t.identity),E('p',t.scores+' · '+t.hp),E('small',t.coverage));
    const details=E('details');details.append(E('summary','Review submitted build'));
    for(const [name,arr] of [['Features',snap.features],['Abilities',snap.abilities],['Spells',snap.spells],['Equipment',snap.inventory]]){details.append(E('h4',name));if(!Array.isArray(arr)||!arr.length)details.append(E('p','None recorded'));else for(const item of arr){const x=E('details');x.append(E('summary',typeof item==='string'?item:item?.name||'Unnamed'),E('p',item?.description||''));details.append(x);}}
    const manual=snap.custom_data?.integrated_050x03?.manual;if(manual)details.append(E('h4','Manual rules and choices'),E('p',manual));
    const warnings=snap.custom_data?.campaign_playtest_finalization_v1?.warnings;if(Array.isArray(warnings))for(const msg of warnings)details.append(E('p',msg));
    box.append(details);const l=E('label','Review notes (optional)'),notes=E('textarea');notes.maxLength=20000;l.append(notes);box.append(l);
    for(const [label,approve] of [['Approve character',true],['Reject',false]]){const b=E('button',label);b.type='button';b.onclick=async()=>{if(!active()||busy||!confirm(approve?'Approve this exact submitted build for your campaign? Manual rules have been reviewed.':'Reject this character request?'))return;busy=true;close.disabled=true;for(const x of list.querySelectorAll('button'))x.disabled=true;status.textContent='Recording review…';try{const result=await api('rpc/chronicler_review_character_request','POST',{p_request_id:r.id,p_approve:approve,p_review_notes:notes.value||null});if(!active())return;if(result?.request_id!==r.id||result.status!==(approve?'approved':'rejected')||(approve&&!result.character_id))throw Error('Review was not confirmed. Refresh before retrying.');await load();if(active())status.textContent=approve?'Character approved. The player can now launch their assigned campaign sheet.':'Request rejected.';}catch(e){if(active()){await load();status.textContent=e.message;}}finally{busy=false;close.disabled=false;}};box.append(b);}
    list.append(box);
   }
  }catch(e){if(active())status.textContent=e.message;}
 }
 load();
}
window.ChroniclerCampaignRequests=Object.freeze({reviewText,open});
})();
