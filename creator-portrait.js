/* Private bounded character thumbnail, stored in existing character custom_data. */
(()=>{
'use strict';
const E=(t)=>document.createElement(t);
const MAX=100000;const safe=v=>typeof v==='string'&&v.length<=MAX&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
function value(row){const p=row?.custom_data?.creator_portrait_v1;return safe(p)?p:null;}
const presets=()=>window.ChroniclerPortraitPresets||[];
function token(cls){return presets().find(t=>t.group==='Classes'&&t.name.toLowerCase()===String(cls||'').toLowerCase());}
function classIcon(cls){const t=token(cls);if(!t)return null;return plate({name:t.name,custom_data:{creator_portrait_v1:t.src}});}
function classesOf(row){return row?.custom_data?.integrated_050x03?.classes?.map(t=>t.cls)||String(row?.identity_data?.class||'').split(' / ').map(t=>t.replace(/ \d+$/,'').toLowerCase()).filter(Boolean);}
function plate(row){const n=E('span');n.className='cw-portrait';const src=value(row)||token(classesOf(row)[0])?.src;if(src){const img=E('img');img.alt='Character portrait';img.src=src;n.append(img);}else{n.textContent=(String(row?.name||'?').trim()[0]||'?').toUpperCase();n.setAttribute('aria-label','No character portrait');}return n;}
async function thumbnail(file){if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12000000)throw Error('Choose a JPEG, PNG or WebP image under 12 MB.');const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();if(img.naturalWidth*img.naturalHeight>40000000)throw Error('Image is too large. Choose a smaller portrait.');const c=E('canvas');c.width=c.height=256;const ctx=c.getContext('2d');if(!ctx)throw Error('Portrait processing unavailable.');const len=Math.min(img.naturalWidth,img.naturalHeight);ctx.fillStyle='#171d23';ctx.fillRect(0,0,256,256);ctx.drawImage(img,(img.naturalWidth-len)/2,(img.naturalHeight-len)/2,len,len,0,0,256,256);const src=c.toDataURL('image/jpeg',0.78);if(!safe(src))throw Error('Portrait exceeds size limit.');return src;}finally{URL.revokeObjectURL(url);}}
function editor(row,onChange){
 let src=value(row),name=row?.name,busy=false,seq=0,keys=classesOf(row),signature=null;
 let mode=row?.custom_data?.creator_portrait_mode_v1||(src&&!presets().some(t=>t.src===src)?'custom':'auto');
 function setClasses(list,force=false){
  keys=[...new Set(list.filter(Boolean))];const sig=keys.join('|');
  if(mode==='custom'||(!force&&sig===signature))return;signature=sig;
  const ts=keys.map(token).filter(Boolean),id=++seq;busy=false;
  if(!ts.length){src=null;draw();return;}
  src=ts[0].src;draw();if(ts.length===1)return;
  const c=E('canvas');c.width=c.height=256;const ctx=c.getContext?.('2d');if(!ctx)return;
  busy=true;Promise.all(ts.map(t=>{const img=new Image();img.src=t.src;return img.decode().then(()=>img);})).then(images=>{
   if(id!==seq||mode==='custom')return;ctx.fillStyle='#171d23';ctx.fillRect(0,0,256,256);
   const w=256/images.length;
   for(let i=0;i<images.length;i++){ctx.save();ctx.beginPath();ctx.rect(i*w,0,w,256);ctx.clip();ctx.drawImage(images[i],i*w,(256-w)/2,w,w);ctx.restore();}
   ctx.strokeStyle='#d4ad73';ctx.lineWidth=2;for(let i=1;i<images.length;i++){ctx.beginPath();ctx.moveTo(i*w,0);ctx.lineTo(i*w,256);ctx.stroke();}
   const result=c.toDataURL('image/jpeg',.85);if(safe(result)){src=result;draw();onChange();}
  }).catch(()=>{}).finally(()=>{if(id===seq)busy=false;});
 }

 const wrap=E('div');wrap.className='cw-portrait-editor';
 const b=E('button');b.type='button';b.className='cw-portrait-button';b.setAttribute('aria-label','Edit character portrait');b.setAttribute('aria-haspopup','dialog');b.title='Edit character portrait';
 const input=E('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.hidden=true;
 const clear=E('button');clear.type='button';clear.textContent='Remove portrait';clear.className='cw-remove-portrait';
 const msg=E('p');msg.className='cw-portrait-feedback';msg.setAttribute('role','status');msg.hidden=true;
 const menu=E('dialog');menu.className='cw-portrait-gallery';menu.setAttribute('aria-label','Edit character portrait');
 const title=E('h3');title.textContent='Edit portrait';
 const tools=E('div');tools.className='cw-portrait-tools';
 const close=E('button');close.type='button';close.textContent='Close';close.onclick=()=>menu.close();
 const upload=E('button');upload.type='button';upload.textContent='Upload your own picture';upload.onclick=()=>input.click();
 const tabs=E('div'),grid=E('div');grid.className='cw-token-grid';const galleryPresets=presets();
 const notify=(text='')=>{msg.textContent=text;msg.hidden=!text;};
 function draw(){b.replaceChildren(plate({name,custom_data:{creator_portrait_v1:src}}));clear.hidden=!src;}
 function gallery(group){grid.replaceChildren();for(const t of galleryPresets.filter(t=>t.group===group)){const pick=E('button');pick.type='button';const img=E('img');img.src=t.src;img.alt=t.name;const label=E('span');label.textContent=t.name;pick.append(img,label);pick.onclick=()=>{if(!safe(t.src))return;seq++;busy=false;src=t.src;mode='custom';draw();onChange();notify();menu.close();};grid.append(pick);}}
 for(const group of ['Classes','Species','Original species']){const tab=E('button');tab.type='button';tab.textContent=group;tab.onclick=()=>gallery(group);tabs.append(tab);}
 clear.onclick=()=>{seq++;busy=false;src=null;mode='auto';signature=null;setClasses(keys,true);notify();draw();onChange();menu.close();};
 input.onchange=async()=>{const f=input.files?.[0];if(!f)return;const id=++seq;busy=true;notify('Processing picture…');try{const data=await thumbnail(f);if(id!==seq)return;src=data;mode='custom';draw();onChange();notify();if(menu.open)menu.close();}catch(e){if(id===seq)notify(e.message);}finally{if(id===seq){busy=false;input.value='';}}};
 tools.append(upload,clear,close);menu.append(title,tools,msg,tabs,grid,input);gallery('Classes');draw();
 b.onclick=()=>{if(typeof menu.showModal==='function'){if(!menu.open)menu.showModal();}else input.click();};
 wrap.append(b,menu);return {element:wrap,value:()=>src,pending:()=>busy,mode:()=>mode,setClasses,setName:n=>{name=n;draw();}};
}
window.ChroniclerPortrait=Object.freeze({editor,plate,safe,value,classIcon});
})();
