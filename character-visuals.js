/* Token-only projection from existing authenticated character records.
   No rule logic, privileged RPC, new persistence, or private-master access for other players. */
(()=>{
'use strict';
const uid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const safe=v=>typeof v==='string'&&v.length<=100000&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
const cleanName=v=>String(v||'Unnamed character').trim().slice(0,200)||'Unnamed character';
function token(row,source){if(!uid(row?.id)||!['campaign','personal'].includes(source))return null;return {source,id:row.id,name:cleanName(row.name),portrait:safe(row.portrait)?row.portrait:null};}
const key=r=>r&&uid(r.id)&&['personal','campaign'].includes(r.source)?r.source+':'+r.id:null;
function projection(name,portrait){return {name:cleanName(name),portrait:safe(portrait)?portrait:null};}
function plate(name,portrait){const n=document.createElement('span');n.className='cw-portrait cw-combat-portrait';if(safe(portrait)){const i=document.createElement('img');i.src=portrait;i.alt='';n.append(i);}else{n.textContent=cleanName(name)[0].toUpperCase();n.setAttribute('aria-hidden','true');}return n;}
function create({context,request,ensureAuth,changed=()=>{}}){
 let cache=[],loadedFor=null,generation=0,loading=null,warning='';
 const ctxKey=c=>c?.owner&&c.local?JSON.stringify([c.owner,c.local,c.campaign||null]):null;
 const current=()=>ctxKey(context());
 function reset(){if(loadedFor!==current()){cache=[];warning='';loading=null;loadedFor=null;generation++;}}
 function lookup(ref){reset();return cache.find(x=>key(x)===key(ref))||null;}
 function list(){reset();return [...cache];}
 async function refresh(force=false){
  reset();const c=context(),k=ctxKey(c);if(!k)return [];
  if(!force&&loadedFor===k)return loading||list();
  if(loading&&loadedFor===k)return loading;
  cache=[];warning='';loadedFor=k;const seq=++generation;
  const alive=()=>generation===seq&&current()===k;
  const result=(async()=>{
   const rows=[],notes=[];
   try{
    const verified=await ensureAuth();if(!alive()||verified!==c.owner)throw Error('Account changed');
    // Scope private MASTER reads to the signed-in account only.
    try{
     const p=await request('/rest/v1/character_library?select='+encodeURIComponent('id,name,portrait:custom_data->>creator_portrait_v1')+'&owner_id=eq.'+encodeURIComponent(c.owner)+'&status=neq.archived&identity_data->>class=not.is.null&order=name.asc');
     if(!Array.isArray(p))throw Error('Personal token list unavailable');
     rows.push(...p.map(x=>token(x,'personal')).filter(Boolean));
    }catch{notes.push('Your personal tokens could not be loaded.');}
    if(c.campaign&&uid(c.campaign)){
     try{
      if(!alive())return [];
      if(await request('/rest/v1/rpc/chronicler_has_dm_access','POST',{p_campaign:c.campaign})!==true)throw Error('DM access required');
      if(!alive())return [];
      // Existing RLS-protected CAMPAIGN copies, never query a different player's master.
      const suffix='&campaign_id=eq.'+encodeURIComponent(c.campaign);
      const pcs=await request('/rest/v1/characters?select=id,name&character_type=eq.pc&archived=eq.false'+suffix+'&order=name.asc');
      if(!Array.isArray(pcs))throw Error('Campaign token list unavailable');
      if(!alive())return [];
      const approved=pcs.filter(x=>uid(x.id));
      const sheets=approved.length?await request('/rest/v1/character_sheets?select='+encodeURIComponent('character_id,portrait:custom_data->>creator_portrait_v1')+suffix+'&character_id=in.('+approved.map(x=>x.id).join(',')+')'):[];
      if(!Array.isArray(sheets))throw Error('Campaign token list unavailable');
      const images=new Map(sheets.filter(x=>uid(x.character_id)).map(x=>[x.character_id,x.portrait]));
      rows.push(...approved.map(x=>token({id:x.id,name:x.name,portrait:images.get(x.id)},'campaign')).filter(Boolean));
     }catch{notes.push('Approved campaign tokens could not be loaded. Verify campaign and DM access.');}
    }
   }catch{notes.push('Sign in to load character tokens.');}
   if(alive()){cache=rows;warning=notes.join(' ');changed();}
   return alive()?list():[];
  })();
  loading=result;try{return await result;}finally{if(alive())loading=null;}
 }
 return {lookup,list,refresh,status:()=>{reset();return warning;},contextKey:current};
}
function audience({contextKey,status=()=>{}}){
 let channel=null,session=null,shown=null,timer=null,ready=false;
 const post=()=>{if(channel)channel.postMessage({type:'spotlight',card:shown});};
 function clear(){shown=null;post();}
 function stop(){clear();if(channel)channel.close();channel=null;session=null;ready=false;clearInterval(timer);timer=null;}
 function open(){
  const ctx=contextKey();if(!ctx){status('Open a signed-in campaign first.');return false;}
  if(typeof BroadcastChannel!=='function'){status('Audience display requires a browser with BroadcastChannel.');return false;}
  stop();const nonce=crypto.randomUUID();session=ctx;channel=new BroadcastChannel('chronicler-spotlight:'+nonce);
  channel.onmessage=e=>{if(e.data?.type==='ready'){ready=true;status('Audience display connected.');post();}};
  window.open('audience.html#'+nonce,'_blank','popup,width=1100,height=760,noopener,noreferrer');
  status('Opening audience display… If blocked, allow pop-ups and try again.');
  timer=setInterval(()=>{if(contextKey()!==session){stop();return;}post();},1200);
  const openedChannel=channel;setTimeout(()=>{if(channel===openedChannel&&session===ctx&&!ready)status('Audience window not connected. Check pop-up permissions or reopen.');},5000);
  return true;
 }
 function show(name,portrait){if(!channel||session!==contextKey()){if(!open())return false;}shown=projection(name,portrait);post();return true;}
 return {open,show,clear,stop};
}
const api=Object.freeze({safe,token,key,projection,plate,create,audience});
window.ChroniclerVisuals=api;
})();
