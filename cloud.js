// Cloud bridge: explicit account linking, optimistic revision checks.
const cloudURL='https://rhdyosyskzobbgbjstbq.supabase.co', cloudKey='sb_publishable_pD0hkbVgTKGbaAONMYN7qw_43LCFowA';
const authKey='chronicler-auth-v3', linksKey='chronicler-links-v3';
let auth=null, links={}, busy=false, timer, accountReady=false, accountOwner=null, accountClosed=false;
try{auth=JSON.parse(localStorage.getItem(authKey))}catch{}
const panel=document.createElement('section');panel.style.cssText='margin:12px auto;max-width:1000px;padding:12px';panel.innerHTML='<strong>Cloud connection · v4.5.5E.5.22</strong> <button id="cloudLogin">Sign in with Google</button><button id="cloudSwitch">Switch account</button><button id="cloudLogout">Sign out</button><button id="cloudSync">Sync now</button><button id="cloudLink">Link local campaigns</button><div id="cloudStatus" role="status"></div>';const cloudDialog=document.createElement('dialog');cloudDialog.id='cloudDialog';const closeCloud=document.createElement('button');closeCloud.textContent='Close';closeCloud.onclick=()=>cloudDialog.close();cloudDialog.append(closeCloud,panel);document.body.append(cloudDialog);const cloudBadge=document.createElement('button');cloudBadge.id='cloudBadge';cloudBadge.textContent='☁';cloudBadge.setAttribute('aria-label','Cloud status');cloudBadge.onclick=()=>cloudDialog.showModal();document.body.append(cloudBadge);
function cloudStatus(s){cloudBadge.textContent=/paused|issues|not completed|unable/i.test(s)?'☁ !':/offline|local mode|signed out/i.test(s)?'☁ −':/complete/i.test(s)?'☁ ✓':'☁ …';cloudBadge.title=s;cloudBadge.setAttribute('aria-label',s);document.getElementById('cloudStatus').textContent=s;document.getElementById('cloudLogin').hidden=!!auth;for(const id of ['cloudSwitch','cloudLogout','cloudSync','cloudLink'])document.getElementById(id).hidden=!auth;}
function storeAuth(a){localStorage.setItem(authKey,JSON.stringify(a));auth=a;}
function storeLinks(){if(!accountReady||accountClosed)throw Error('Account locked');localStorage.setItem(linksKey+':'+accountOwner,JSON.stringify(links));}
async function request(path,method='GET',body,token=auth?.access_token){if(accountClosed)throw Error('Account locked');if(path.startsWith('/rest/')&&!accountReady)throw Error('Account verification required');const r=await fetch(cloudURL+path,{method,headers:{apikey:cloudKey,Authorization:'Bearer '+(token||cloudKey),'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)})});const t=await r.text();if(accountClosed)throw Error('Account locked');if(!r.ok)throw Error('Server '+r.status+': '+t.slice(0,180));return t?JSON.parse(t):null;}
async function ensureAuth(){if(!auth)throw Error('Sign in first');if(auth.expires_at<Date.now()/1000+90){const a=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:auth.refresh_token},null);storeAuth({...a,expires_at:Date.now()/1000+a.expires_in});}const u=await request('/auth/v1/user');if(!u.id)throw Error('Account unavailable');if(accountOwner&&accountOwner!==u.id)throw Error('Account changed');if(auth.user?.id!==u.id)storeAuth({...auth,user:u});return u.id;}
const redirect=location.origin+location.pathname;
// Always ask Google to choose an account, even when its browser cookies still contain a session.
function googleAccountChooserURL(){
 const url=new URL(cloudURL+'/auth/v1/authorize');
 url.searchParams.set('provider','google');
 url.searchParams.set('redirect_to',redirect);
 url.searchParams.set('prompt','select_account');
 return url.href;
}
function openGoogleAccountChooser(){location.href=googleAccountChooserURL();}
document.getElementById('cloudLogin').onclick=openGoogleAccountChooser;
function lockAccount(){accountClosed=true;accountReady=false;key=null;clearTimeout(timer);document.body.style.visibility='hidden';}
window.addEventListener('storage',e=>{if(e.key===authKey){lockAccount();location.reload();}});
async function leaveAccount(switchAccount=false){
 if(accountClosed)return;
 if(busy){cloudStatus('Sync in progress · please wait before switching or signing out.');return;}
 if(!confirm(switchAccount?'Switch Google account? Your current account’s saved data stays on this device.':'Sign out? Your account-specific data stays on this device.'))return;
 const token=auth?.access_token;
 // Lock this account before any asynchronous work, including other tabs via storage events.
 lockAccount();storeAuth(null);
 // Revoke only this device's Supabase session where possible. Do not sign the other device out.
 // A timeout/network failure must not prevent the user from selecting another account.
 if(token){
  let timeout,controller;
  try{
   controller=new AbortController();
   await Promise.race([
    fetch(cloudURL+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:cloudKey,Authorization:'Bearer '+token},signal:controller.signal}),
    new Promise(resolve=>{timeout=setTimeout(()=>{controller.abort();resolve();},3000);})
   ]);
  }catch{}finally{clearTimeout(timeout);}
 }
 if(switchAccount)openGoogleAccountChooser();else location.reload();
}
document.getElementById('cloudLogout').onclick=()=>leaveAccount(false);
document.getElementById('cloudSwitch').onclick=()=>leaveAccount(true);
function payload(c){return {format:'chronicler-v21',campaign:{id:c.id,name:c.name,genre:c.genre,rules:c.rules,tone:c.tone||'',data:c.data}};}
function canonical(x){if(Array.isArray(x))return x.map(canonical);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));return x;}
function snapshot(c){return JSON.stringify(canonical(payload(c)));}
function eq(a,b){return JSON.stringify(canonical(a))===JSON.stringify(canonical(b));}
function merge(b,l,r,path='',choices=null,issues=[]){
 if(eq(l,r)||eq(b,r))return l;if(eq(b,l))return r;
 if(path==='/campaign/data/notes'&&[b,l,r].every(x=>typeof x==='string')){
  const prefix=b?b+'\n':'';
  if(l.startsWith(prefix)&&r.startsWith(prefix)){
   const x=l.slice(prefix.length),y=r.slice(prefix.length);
   if(x===y||x.startsWith(y+'\n'))return l;if(y.startsWith(x+'\n'))return r;
   return prefix+[x,y].filter(Boolean).join('\n');
  }
 }
 if(path==='/campaign/data/workspace/combat'){if(choices&&choices.has(path))return choices.get(path);issues.push({path,b,l,r});return l;}
 if(b&&l&&r&&[b,l,r].every(x=>typeof x==='object'&&!Array.isArray(x))){const out={};for(const k of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])){const v=merge(b[k],l[k],r[k],path+'/'+k.replace(/~/g,'~0').replace(/\//g,'~1'),choices,issues);if(v!==undefined)Object.defineProperty(out,k,{value:v,enumerable:true,writable:true,configurable:true});}return out;}
 if(choices&&choices.has(path))return choices.get(path);issues.push({path,b,l,r});return l;
}
function reconcile(b,l,r){const issues=[];const next=merge(b,l,r,'',null,issues);return {next,issues};}
function linkFor(c){return links[c.id];}
function saveLink(c,l){links[c.id]=l;storeLinks();}
let pending=false, rendering=false;
let lastUpload='Not yet',lastDownload='Not yet',lastTrigger='Startup',lastSave='Not yet';
const conflicts=new Map();
const diag=document.createElement('details');diag.innerHTML='<summary>Synchronization diagnostics</summary><div id="syncDiag"></div><div id="syncConflicts"></div>';panel.append(diag);
const deferredBox=document.createElement('div');deferredBox.id='cloudDeferred';panel.append(deferredBox);
function showDeferred(rows){deferredBox.replaceChildren();if(!rows.length)return;const heading=document.createElement('strong');heading.textContent='Cloud campaigns awaiting frontend support';deferredBox.append(heading);for(const row of rows){const line=document.createElement('p');line.textContent=(row.name||row.id)+' · '+(row.ruleset||'Unknown ruleset')+' — retained in cloud; not editable in this build.';deferredBox.append(line);}}
function diagnostics(){document.getElementById('syncDiag').textContent='Trigger: '+lastTrigger+' | Local save: '+lastSave+' | Cloud read: '+lastDownload+' | Cloud write: '+lastUpload;}
function stamp(){return new Date().toLocaleTimeString();}
function run(reason){lastTrigger=reason;diagnostics();return sync();}
let conflictEditor=null;
function showConflicts(){const el=document.getElementById('syncConflicts');el.replaceChildren();for(const [id,x] of conflicts){const box=document.createElement('div');const label=document.createElement('p');label.textContent=x.c.name+' — '+x.error;const button=document.createElement('button');button.textContent='Review conflicting fields';button.onclick=()=>openConflict(id);box.append(label,button);el.append(box);}}
function openConflict(id){if(conflictEditor)return;const x=conflicts.get(id);if(!x)return;const d=document.createElement('dialog');conflictEditor=d;d.style.cssText='width:min(850px,90vw);max-height:85vh;overflow:auto;background:#202830;color:#e9dfcb;border:1px solid #d6b476;border-radius:10px;padding:16px';document.body.append(d);
 const add=(tag,text,parent=d)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;};add('h2','Resolve conflicting fields');add('p','Only selected conflicting fields are resolved. Compatible changes are retained.');const choices=new Map();const controls=[];
 for(const issue of x.issues){add('h3',issue.path);const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px';d.append(grid);for(const [label,value] of [['Local',issue.l],['Cloud',issue.r]]){const col=document.createElement('div');grid.append(col);add('strong',label,col);const t=add('textarea','',col);t.value=typeof value==='string'?value:JSON.stringify(value,null,2)??'(deleted)';t.readOnly=true;t.rows=5;}
 const select=add('select','');for(const [v,t] of [['','Choose resolution'],['local','Keep local field'],['cloud','Keep cloud field'],...(issue.path==='/campaign/data/notes'?[['edit','Edit merged journal']]:[])])select.add(new Option(t,v));const edit=add('textarea','');edit.rows=8;edit.hidden=true;edit.value=typeof issue.l==='string'&&typeof issue.r==='string'?issue.l+'\n\n'+issue.r:'';select.onchange=()=>{edit.hidden=select.value!=='edit';};controls.push({issue,select,edit});}
 const msg=add('p','');const backup=add('button','Export both versions');backup.onclick=()=>download({local:{version:21,campaign:x.local.campaign},cloud:{version:21,campaign:x.remote.campaign}},'conflict-versions.json');const cancel=add('button','Cancel');cancel.onclick=()=>d.close();const commit=add('button','Save resolution');d.addEventListener('close',()=>{conflictEditor=null;d.remove();run('Conflict editor closed');});
 commit.onclick=async()=>{if(busy)return;for(const {issue,select,edit} of controls){if(!select.value){msg.textContent='Choose a resolution for every field.';return;}choices.set(issue.path,select.value==='local'?issue.l:select.value==='cloud'?issue.r:edit.value);}if(!eq(payload(x.c),x.local)){msg.textContent='Local data changed. Close and reopen this editor.';return;}busy=true;commit.disabled=true;cancel.disabled=true;try{const owner=await ensureAuth();if(owner!==x.link.owner)throw Error('Account changed');const issues=[];const next=merge(JSON.parse(x.link.base),x.local,x.remote,'',choices,issues);if(issues.length||!validLibrary({version:21,campaigns:[next.campaign]}))throw Error('Invalid resolution');const backupKey='chronicler-conflict-backup-'+accountOwner+'-'+id;localStorage.setItem(backupKey,JSON.stringify({local:x.local,cloud:x.remote}));const result=await request('/rest/v1/rpc/chronicler_save_campaign','POST',{p_campaign_id:x.link.id,p_expected_revision:x.row.revision,p_campaign_data:next,p_world_state:x.row.world_state||{}});if(result.status!=='saved')throw Error('Cloud revision changed. Close and reopen to review latest versions.');saveLink(x.c,{...x.link,revision:result.revision,base:JSON.stringify(canonical(next))});if(eq(payload(x.c),x.local))apply(x.c,next.campaign);conflicts.delete(id);lastUpload=stamp();d.close();}catch(e){msg.textContent='Resolution not completed: '+e.message+' — original versions retained; retry or close and refresh.';}finally{busy=false;commit.disabled=false;cancel.disabled=false;showConflicts();diagnostics();if(!conflictEditor)run('Conflict resolved');}};d.addEventListener('cancel',e=>{if(busy)e.preventDefault();});d.showModal();}
function schedule(){clearTimeout(timer);timer=setTimeout(()=>run("Local save timer"),2000);}
function apply(c,next){const old=payload(c).campaign;const wasActive=active===c;const scroll=window.scrollY;Object.assign(c,next);if(wasActive)state=c.data;if(!originalPersist()){Object.assign(c,old);if(wasActive)state=c.data;throw Error('Local storage full; export backup');}rendering=true;try{if(wasActive){const a=clone(old),b=clone(next);delete a.data.notes;delete b.data.notes;if(eq(a,b)){document.getElementById('notes').value=state.notes;}else{enter(c);window.scrollTo(0,scroll);}}else if(!active)home();}finally{rendering=false;}}
async function sync(linkNew=false){if(!auth||!accountReady||accountClosed)return;if(conflictEditor)return;if(busy){pending=true;return;}if(!navigator.onLine){cloudStatus('Offline · saved locally');return;}busy=true;showDeferred([]);cloudStatus('Synchronizing');let errors=[], deferred=[];try{const owner=await ensureAuth();if(linkNew&&!confirm('Upload unlinked local campaigns to '+(auth.user.email||'this account')+'?'))return;
const rows=await request('/rest/v1/campaigns?select=id,name,ruleset,revision,campaign_data,world_state&archived=eq.false&owner_id=eq.'+owner+'');lastDownload=stamp();diagnostics();
for(const c of [...library.campaigns]){try{let l=linkFor(c);if(!l&&linkNew){const matches=rows.filter(r=>r.campaign_data?.campaign?.id===c.id);if(matches.length){throw Error('Existing cloud copy has no local link; export backup before resolving');}l={owner,id:crypto.randomUUID(),revision:null,base:null};saveLink(c,l);}if(!l||l.owner!==owner)continue;
const sent=payload(c);let row=rows.find(r=>r.id===l.id);if(!row){if(l.revision!==null)throw Error('Cloud copy missing or archived');const result=await request('/rest/v1/campaigns','POST',{id:l.id,owner_id:owner,name:c.name,genre:c.genre,ruleset:c.rules,tone:c.tone||'',campaign_data:sent,world_state:{}});lastUpload=stamp();saveLink(c,{...l,revision:result[0].revision,base:JSON.stringify(canonical(sent))});continue;}
const remote=row.campaign_data;if(!remote?.campaign||remote.campaign.id!==c.id||!validLibrary({version:21,campaigns:[remote.campaign]}))throw Error('Unsupported cloud data');
let next=sent;if(l.base){const result=reconcile(JSON.parse(l.base),sent,remote);if(result.issues.length){const error='Conflicting edits at '+result.issues.map(i=>i.path).join(', ');conflicts.set(c.id,{c,local:clone(sent),remote:clone(remote),link:l,row,error,issues:result.issues});throw Error(error);}next=result.next;}else if(!eq(sent,remote))throw Error('No common baseline; export both copies');
conflicts.delete(c.id);if(!eq(payload(c),sent)){pending=true;continue;}
if(!eq(next,sent))apply(c,next.campaign);
if(!eq(next,remote)){const result=await request('/rest/v1/rpc/chronicler_save_campaign','POST',{p_campaign_id:l.id,p_expected_revision:row.revision,p_campaign_data:next,p_world_state:row.world_state||{}});if(result.status!=='saved')throw Error('Cloud revision changed during upload; retry sync');lastUpload=stamp();saveLink(c,{...l,revision:result.revision,base:JSON.stringify(canonical(next))});}else saveLink(c,{...l,revision:row.revision,base:JSON.stringify(canonical(remote))});
}catch(e){errors.push(c.name+': '+e.message);}}
for(const row of rows){if(Object.values(links).some(l=>l.owner===owner&&l.id===row.id))continue;const c=row.campaign_data?.campaign;if(!c||!validLibrary({version:21,campaigns:[c]})){deferred.push(row);continue;}if(library.campaigns.some(x=>x.id===c.id)){errors.push('Cloud campaign identity collision '+row.id);continue;}library.campaigns.push(c);known.add(c.id);if(!originalPersist()){library.campaigns.pop();throw Error('Local storage full');}saveLink(c,{owner,id:row.id,revision:row.revision,base:snapshot(c)});if(!active){rendering=true;try{home();}finally{rendering=false;}}}
showDeferred(deferred);cloudStatus(errors.length?'Sync issues · '+errors.join(' | ')+' · local data retained; export backup.':'Cloud sync complete · '+(auth.user.email||'signed in')+(deferred.length?' · '+deferred.length+' cloud campaign(s) awaiting frontend support.':'. Existing unlinked campaigns stay local.'));}catch(e){cloudStatus('Sync not completed · '+e.message+' · local data retained');}finally{busy=false;diagnostics();showConflicts();if(pending){pending=false;schedule();}}}
document.getElementById('cloudSync').onclick=()=>run('Manual');document.getElementById('cloudLink').onclick=()=>sync(true);
const originalPersist=persist;let known=new Set(library.campaigns.map(c=>c.id));persist=function(){if(!accountReady||accountClosed)return false;const ok=originalPersist();if(ok&&!rendering){lastSave=stamp();diagnostics();for(const c of library.campaigns){if(!known.has(c.id)&&auth?.user?.id&&!linkFor(c))saveLink(c,{owner:auth.user.id,id:crypto.randomUUID(),revision:null,base:null});known.add(c.id);}if(auth&&accountReady){if(busy)pending=true;else schedule();}}return ok;};
window.addEventListener('online',()=>run('Reconnected'));window.addEventListener('focus',()=>run('Window focus'));window.addEventListener('pageshow',()=>run('Page shown'));document.addEventListener('input',e=>{if(e.target.id==='notes'&&auth){lastSave=stamp();schedule();diagnostics();}});window.addEventListener('offline',()=>cloudStatus('Offline · saved locally'));document.addEventListener('visibilitychange',()=>{if(!document.hidden)run("Visible");});setInterval(()=>{if(!document.hidden&&navigator.onLine)run("Periodic check");},10000);
async function bootAccount(){
 const h=new URLSearchParams(location.hash.slice(1));
 try{
 if(h.has('access_token')){storeAuth({access_token:h.get('access_token'),refresh_token:h.get('refresh_token'),expires_at:Date.now()/1000+Number(h.get('expires_in')||3600)});history.replaceState(null,'',location.pathname+location.search);}
 if(!auth){cloudStatus(window.ChroniclerCampaignJoin?.hasPending()?'Signed out · sign in with Google to join the campaign':'Signed out · sign in to open your campaigns');cloudDialog.showModal();return;}
 const owner=await ensureAuth();if(accountClosed)return;
 accountOwner=owner;key='chronicler-library-v21:'+owner;
 const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&!validLibrary(saved))throw Error('Account cache invalid; retained for recovery');
 library=saved||{version:21,campaigns:[]};links=JSON.parse(localStorage.getItem(linksKey+':'+owner)||'{}');
 // Recover only legacy campaigns with an explicit link to this verified account.
 if(!saved){const legacy=JSON.parse(localStorage.getItem('chronicler-library-v21')||'null');const oldLinks=JSON.parse(localStorage.getItem(linksKey)||'{}');if(validLibrary(legacy)){for(const c of legacy.campaigns){const l=oldLinks[c.id];if(l?.owner===owner){library.campaigns.push(c);links[c.id]=l;}}}}
 known=new Set(library.campaigns.map(c=>c.id));accountReady=true;storeLinks();if(!originalPersist())throw Error('Cannot save account cache');home();document.body.classList.remove('account-locked');cloudStatus('Account verified · '+auth.user.email);await sync();
 if(window.ChroniclerCampaignJoin?.hasPending())window.ChroniclerResumeJoin?.();
 }catch(e){accountReady=false;key=null;document.body.classList.add('account-locked');cloudStatus('Account locked · '+e.message+' · reconnect or sign out');if(!cloudDialog.open)cloudDialog.showModal();}
}
window.ChroniclerResumeJoin=()=>{
 if(!accountReady||accountClosed||!window.ChroniclerCampaignJoin?.hasPending())return;
 if(cloudDialog.open)cloudDialog.close();
 const owner=accountOwner,valid=()=>accountReady&&!accountClosed&&accountOwner===owner;
 const api=async(path,method='GET',body)=>{if(!valid())throw Error('Account changed');await ensureAuth();if(!valid())throw Error('Account changed');const r=await request('/rest/v1/'+path,method,body);if(!valid())throw Error('Account changed');return r;};
 window.ChroniclerCampaignJoin.openPending({owner,email:auth.user?.email,valid,api,onJoined:()=>window.ChroniclerRefreshCampaigns?.(),onCharacters:()=>window.ChroniclerShowCharacters?.(),onSwitch:()=>leaveAccount(true),onLaunch:async r=>{
   try{const instances=await api('rpc/chronicler_get_my_character_instances','POST',{});const instance=instances.find(i=>i.campaign_id===r.campaign_id&&i.character_id===r.character_id&&!i.archived);
   if(!instance||!valid())throw Error('Campaign assignment not available yet.');window.ChroniclerCampaignHub.open({campaign:r.campaign_id,instance,owner,valid});}
   catch(e){if(valid())window.chroniclerOpenPlayerDiscoveries?.(r.campaign_id);}
 }});
};
// Wait until all workspace scripts have installed their handlers.
window.addEventListener('DOMContentLoaded',bootAccount,{once:true});
