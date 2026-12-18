/* Private bounded character thumbnail, stored in existing character custom_data. */
(()=>{
'use strict';
const E=(t)=>document.createElement(t);
const MAX=100000;const safe=v=>typeof v==='string'&&v.length<=MAX&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
function value(row){const p=row?.custom_data?.creator_portrait_v1;return safe(p)?p:null;}
function plate(row){const n=E('span');n.className='cw-portrait';const src=value(row);if(src){const img=E('img');img.alt='Character portrait';img.src=src;n.append(img);}else{n.textContent=(String(row?.name||'?').trim()[0]||'?').toUpperCase();n.setAttribute('aria-label','No character portrait');}return n;}
async function thumbnail(file){if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12000000)throw Error('Choose a JPEG, PNG or WebP image under 12 MB.');const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();if(img.naturalWidth*img.naturalHeight>40000000)throw Error('Image is too large. Choose a smaller portrait.');const c=E('canvas');c.width=c.height=256;const ctx=c.getContext('2d');if(!ctx)throw Error('Portrait processing unavailable.');const len=Math.min(img.naturalWidth,img.naturalHeight);ctx.fillStyle='#171d23';ctx.fillRect(0,0,256,256);ctx.drawImage(img,(img.naturalWidth-len)/2,(img.naturalHeight-len)/2,len,len,0,0,256,256);const src=c.toDataURL('image/jpeg',0.78);if(!safe(src))throw Error('Portrait exceeds size limit.');return src;}finally{URL.revokeObjectURL(url);}}
function editor(row,onChange){
 let src=value(row),name=row?.name,busy=false,seq=0;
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
 const tabs=E('div'),grid=E('div');grid.className='cw-token-grid';const presets=window.ChroniclerPortraitPresets||[];
 const notify=(text='')=>{msg.textContent=text;msg.hidden=!text;};
 function draw(){b.replaceChildren(plate({name,custom_data:{creator_portrait_v1:src}}));clear.hidden=!src;}
 function gallery(group){grid.replaceChildren();for(const t of presets.filter(t=>t.group===group)){const pick=E('button');pick.type='button';const img=E('img');img.src=t.src;img.alt=t.name;const label=E('span');label.textContent=t.name;pick.append(img,label);pick.onclick=()=>{if(!safe(t.src))return;seq++;busy=false;src=t.src;draw();onChange();notify();menu.close();};grid.append(pick);}}
 for(const group of ['Classes','Species','Original species']){const tab=E('button');tab.type='button';tab.textContent=group;tab.onclick=()=>gallery(group);tabs.append(tab);}
 clear.onclick=()=>{seq++;busy=false;src=null;notify();draw();onChange();menu.close();};
 input.onchange=async()=>{const f=input.files?.[0];if(!f)return;const id=++seq;busy=true;notify('Processing picture…');try{const data=await thumbnail(f);if(id!==seq)return;src=data;draw();onChange();notify();if(menu.open)menu.close();}catch(e){if(id===seq)notify(e.message);}finally{if(id===seq){busy=false;input.value='';}}};
 tools.append(upload,clear,close);menu.append(title,tools,msg,tabs,grid,input);gallery('Classes');draw();
 b.onclick=()=>{if(typeof menu.showModal==='function'){if(!menu.open)menu.showModal();}else input.click();};
 wrap.append(b,menu);return {element:wrap,value:()=>src,pending:()=>busy,setName:n=>{name=n;draw();}};
}
window.ChroniclerPortrait=Object.freeze({editor,plate,safe,value});
})();
