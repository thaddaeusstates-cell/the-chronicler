/* C.1b: player invitation and owner link controls. No campaign writes outside scoped RPCs. */
(()=>{
'use strict';
const KEY='chronicler-invite-pending-v1';
const tokenPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const E=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
const btn=(t,fn)=>{const b=E('button',t);b.type='button';b.onclick=fn;return b;};
let pending=null;
function capture(){
 const h=new URLSearchParams(location.hash.slice(1));
 if(h.has('join')&&!h.has('access_token')){
  const token=h.get('join');if(tokenPattern.test(token)){pending=token;try{sessionStorage.setItem(KEY,token);}catch{}}
  // Invite tokens live in a fragment and are removed before any external navigation.
  history.replaceState(null,'',location.pathname+location.search);
 }else{try{const token=sessionStorage.getItem(KEY);if(tokenPattern.test(token||''))pending=token;}catch{}}
 return pending;
}
function forget(){pending=null;try{sessionStorage.removeItem(KEY);}catch{}window.dispatchEvent(new Event('chronicler-invite-change'));}
function joinLink(token){if(!tokenPattern.test(token||''))throw Error('Invalid invitation token');return location.origin+location.pathname+'#join='+encodeURIComponent(token);}
function usable(row,system){return ['draft','ready'].includes(row?.status)&&!row?.custom_data?.cml_original_draft_v1&&(!system||row.system_version_id===system);}
function shell(title,valid){
 const d=E('dialog');d.className='ch-campaign-picker ch-join-dialog';d.setAttribute('aria-label',title);const header=E('header'),h=E('h2',title),close=btn('Close',()=>{if(!busy)d.close();});header.append(h,close);
 const status=E('p');status.setAttribute('role','status');const content=E('div');d.append(header,status,content);let busy=false;
 d.addEventListener('cancel',e=>{if(busy)e.preventDefault();});document.body.append(d);d.showModal();
 const active=()=>d.open&&d.isConnected&&valid();const watch=setInterval(()=>{if(!active()&&d.open)d.close();},300);
 d.addEventListener('close',()=>{clearInterval(watch);d.remove();});
 return {d,h,status,content,close,active,busy:b=>{busy=b;close.disabled=b;}};
}
async function submit(api,campaign,master,token=null){
 const r=await api('rpc/chronicler_join_character_c1b','POST',{p_token:token,p_campaign:token?null:campaign,p_master:master});
 if(!r||!['pending','approved'].includes(r.status)||!r.request_id||!r.campaign_id||(r.status==='approved'&&!r.character_id))throw Error('Join not confirmed. Open the link again to check.');
 return r;
}
function openInvite({campaign,valid,api}){
 if(!campaign||!valid())return;
 const {d,status,content,active,busy}=shell('Invite players',valid);let running=false;
 const manage=async action=>{if(!active()||running)return;running=true;busy(true);status.textContent='Loading invitation…';for(const n of content.querySelectorAll('button'))n.disabled=true;
 try{
 const r=await api('rpc/chronicler_campaign_invite_c1b','POST',{p_campaign:campaign,p_action:action});if(!active())return;if(!r||typeof r.enabled!=='boolean')throw Error('Invitation not confirmed.');
 content.replaceChildren();status.textContent=r.enabled?'Anyone with this link can join as a player. Share it only with your group.':'No active join link.';
 if(r.enabled){
  const value=joinLink(r.token),link=E('input');link.type='text';link.readOnly=true;link.value=value;link.setAttribute('aria-label','Campaign join link');link.onclick=()=>{link.focus();link.select();};content.append(link);
  const controls=E('div');controls.className='ch-join-controls';const copy=btn('Copy link',async()=>{try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(value);if(active())status.textContent='Link copied.';}catch{link.focus();link.select();status.textContent='Link selected. Use Copy on your device.';}});controls.append(copy);
  if(typeof navigator.share==='function')controls.append(btn('Share',async()=>{try{await navigator.share({title:'Join my Chronicler campaign',url:value});}catch(e){if(e.name!=='AbortError'&&active())status.textContent='Share unavailable; copy the link instead.';}}));
  controls.append(btn('Replace link',()=>{if(confirm('Replace the join link? Old links will stop working. Current players keep their access.'))manage('rotate');}),btn('Disable link',()=>{if(confirm('Disable the join link? Current players keep their access.'))manage('disable');}));content.append(controls);
 }else content.append(btn('Create join link',()=>manage('enable')),E('small','Creating a link enables player access for this campaign. You can replace or disable the link at any time.'));
 }catch(e){if(active()){status.textContent=e.message||'Could not manage the invite.';for(const n of content.querySelectorAll('button'))n.disabled=false;if(!content.children.length)content.append(btn('Retry',()=>manage('get')));}}
 finally{running=false;busy(false);}
 };manage('get');
}
let openJoinDialog=null;
function openPending({api,valid,owner,email,onJoined,onCharacters,onSwitch,onLaunch}){
 const token=pending||capture();if(!token||!owner||!valid()||openJoinDialog?.open)return;
 const {d,h,status,content,active,busy,close}=shell('Join campaign',valid);openJoinDialog=d;
 if(email||onSwitch){const account=E('div');account.className='ch-join-controls';if(email)account.append(E('small','Signed in as '+email));if(onSwitch)account.append(btn('Switch account',()=>{if(active()&&!running)onSwitch();}));d.insertBefore(account,status);}
 // Explicit dismissal consumes the local pending link; creating a character retains it.
 close.textContent='Not now';close.onclick=()=>{if(!running){forget();d.close();}};
 d.addEventListener('cancel',()=>{if(!running)forget();});
 let running=false;
 async function load(){
  if(!active()||running)return;running=true;busy(true);status.textContent='Finding your campaign and characters…';
  try{
   const c=await api('rpc/chronicler_campaign_join_preview_c1b','POST',{p_token:token});
   if(!active())return;if(!c?.campaign_id||!c?.campaign_name)throw Error('Invitation unavailable.');
   const rows=await api('character_library?select=id,name,status,system_version_id,identity_data,progression,custom_data&owner_id=eq.'+encodeURIComponent(owner)+'&order=name.asc');
   if(!active())return;if(!Array.isArray(rows))throw Error('Your character library could not be loaded.');
   h.textContent='Join '+c.campaign_name;content.replaceChildren();status.textContent='Choose the character you want to play.';
   const choices=rows.filter(r=>['draft','ready'].includes(r.status)&&!r.custom_data?.cml_original_draft_v1);
   for(const row of choices){
    const box=E('article');box.className='ch-campaign-choice';const okay=usable(row,c.system_version_id);
    box.append(E('strong',row.name),E('small',[row.identity_data?.ancestry,row.identity_data?.class,'Level '+(row.progression?.level||1)].filter(Boolean).join(' · ')));
    const b=btn(okay?'Join with this character':'Different game system',async()=>{
      if(!active()||running)return;running=true;busy(true);for(const x of content.querySelectorAll('button'))x.disabled=true;status.textContent='Joining campaign…';
      try{
       const r=await submit(api,null,row.id,token);if(!active())return;
       forget();content.replaceChildren();status.textContent=r.status==='approved'?'You’re in! '+row.name+' has joined '+c.campaign_name+'.':'You’ve joined '+c.campaign_name+'. Your character awaits DM review because it contains custom or unverified rules.';
       close.textContent='Done';close.onclick=()=>{if(!running)d.close();};
       if(r.status==='approved')content.append(btn('Open campaign Player Hub',()=>{if(!active()||running)return;d.close();onLaunch?.(r);}));
       onJoined?.(r);
      }catch(e){if(active()){status.textContent=e.message||'Join not confirmed. Retry to check.';for(const x of content.querySelectorAll('button[data-eligible="true"]'))x.disabled=false;}}
      finally{running=false;busy(false);}
    });b.disabled=!okay;b.dataset.eligible=String(okay);box.append(b);content.append(box);
   }
   if(!choices.some(r=>usable(r,c.system_version_id)))content.append(E('p',choices.length?'None of your saved characters use this campaign’s game system.':'You don’t have a saved character yet.'),btn('My Characters',()=>{if(!active())return;d.close();onCharacters?.();}));
  }catch(e){if(active()){content.replaceChildren(btn('Retry',load));status.textContent=e.message||'Invitation unavailable. Ask your DM for a current link.';}}
  finally{running=false;busy(false);}
 }
 load();
}
function hasPending(){return !!pending;}
capture();
window.ChroniclerCampaignJoin=Object.freeze({capture,hasPending,joinLink,usable,submit,openInvite,openPending});
})();
