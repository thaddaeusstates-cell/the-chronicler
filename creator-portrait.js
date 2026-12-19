/* Private bounded character thumbnail, stored in existing character custom_data. */
(()=>{
'use strict';
const E=(t)=>document.createElement(t);
const MAX=100000;const safe=v=>typeof v==='string'&&v.length<=MAX&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
function value(row){const p=row?.custom_data?.creator_portrait_v1;return safe(p)?p:null;}
const presets=()=>window.ChroniclerPortraitPresets||[];
function token(cls){return presets().find(t=>t.group==='Classes'&&t.name.toLowerCase()===String(cls||'').toLowerCase());}
function classIcon(cls){const t=token(cls);if(!t)return null;return plate({name:t.name,custom_data:{creator_portrait_v1:t.src}});}
function tracksOf(row){const stored=row?.custom_data?.integrated_050x03?.classes;return (Array.isArray(stored)&&stored.length?stored:String(row?.identity_data?.class||'').split(' / ').map(x=>({cls:x.replace(/ \d+$/,'').toLowerCase(),level:Number(x.match(/(\d+)$/)?.[1]||1)}))).filter(x=>x.cls).map(x=>({...x,cls:String(x.cls).toLowerCase()})).sort((a,b)=>(Number(b.level)||1)-(Number(a.level)||1));}
function classesOf(row){return tracksOf(row).map(t=>t.cls);}
function modeOf(row){const src=value(row);return row?.custom_data?.creator_portrait_mode_v1||(src&&!presets().some(t=>t.src===src)?'custom':'auto');}
function hubPlate(row){const tracks=tracksOf(row),custom=modeOf(row)==='custom'&&!!value(row);const stack=E('span');stack.className='ph-portrait-stack';const main=custom?row:{...row,custom_data:{...row.custom_data,creator_portrait_v1:token(tracks[0]?.cls)?.src||(!tracks.length?value(row):null)}};stack.append(plate(main));const others=custom?tracks:tracks.slice(1);if(others.length){const badge=E('span');badge.className='ph-class-badge';badge.title=others.map(t=>t.cls+' '+t.level).join(' / ');badge.setAttribute('aria-label',badge.title);for(const t of others){const cell=E('span'),preset=token(t.cls);if(preset){const img=E('img');img.src=preset.src;img.alt=t.cls;cell.append(img);}else cell.textContent=t.cls.slice(0,2).toUpperCase();badge.append(cell);}stack.append(badge);}return stack;}
function plate(row){const n=E('span');n.className='cw-portrait';const src=value(row)||token(classesOf(row)[0])?.src;if(src){const img=E('img');img.alt='Character portrait';img.src=src;n.append(img);}else{n.textContent=(String(row?.name||'?').trim()[0]||'?').toUpperCase();n.setAttribute('aria-label','No character portrait');}return n;}
// Pan is a normalized position in the available crop travel; zoom 1 fits the square.
function cropRect(width,height,zoom=1,x=.5,y=.5){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<1||height<1)throw Error('Invalid image dimensions.');
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 const len=Math.min(width,height)/clamp(Number(zoom)||1,1,5);
 return {x:(width-len)*clamp(Number.isFinite(x)?x:.5,0,1),y:(height-len)*clamp(Number.isFinite(y)?y:.5,0,1),len};
}
async function decodeUpload(file){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12000000)throw Error('Choose a JPEG, PNG or WebP image under 12 MB.');
 const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>40000000)throw Error('Choose an image under 40 megapixels.');return {img,release:()=>URL.revokeObjectURL(url)};}catch(e){URL.revokeObjectURL(url);throw e;}
}
function paintCrop(canvas,img,z,x,y){
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Portrait processing unavailable.');
 const a=cropRect(img.naturalWidth,img.naturalHeight,z,x,y);ctx.fillStyle='#171d23';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,a.x,a.y,a.len,a.len,0,0,canvas.width,canvas.height);
}
function encodeCrop(img,z,x,y){const c=E('canvas');c.width=c.height=256;paintCrop(c,img,z,x,y);for(const quality of [.82,.72,.6,.45]){const src=c.toDataURL('image/jpeg',quality);if(safe(src))return src;}throw Error('Portrait exceeds size limit.');}
function editor(row,onChange){
 let src=value(row),name=row?.name,busy=false,seq=0,keys=tracksOf(row),signature=null;
 let mode=modeOf(row),crop=null;
 function setClasses(list,force=false){
  const seen=new Set();keys=list.map((t,i)=>typeof t==='string'?{cls:t,level:1}:t).filter(t=>t?.cls&&!seen.has(t.cls)&&seen.add(t.cls)).sort((a,b)=>Number(b.level||1)-Number(a.level||1));const sig=keys.map(t=>t.cls+':'+t.level).join('|');
  if(mode==='custom'){draw();return;}if(!force&&sig===signature)return;signature=sig;if(!crop&&!busy)seq++;
  src=token(keys[0]?.cls)?.src||null;draw();

 }

 const wrap=E('div');wrap.className='cw-portrait-editor';
 const b=E('button');b.type='button';b.className='cw-portrait-button';b.setAttribute('aria-label','Edit character portrait');b.setAttribute('aria-haspopup','dialog');b.title='Edit character portrait';
 const input=E('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.hidden=true;
 const clear=E('button');clear.type='button';clear.textContent='Remove portrait';clear.className='cw-remove-portrait';
 const msg=E('p');msg.className='cw-portrait-feedback';msg.setAttribute('role','status');msg.hidden=true;
 const menu=E('dialog');menu.className='cw-portrait-gallery';menu.setAttribute('aria-label','Edit character portrait');
 const title=E('h3');title.textContent='Edit portrait';
 const tools=E('div');tools.className='cw-portrait-tools';
 const close=E('button');close.type='button';close.textContent='Close';close.onclick=()=>{cancelCrop();menu.close();};
 const upload=E('button');upload.type='button';upload.textContent='Upload your own picture';upload.onclick=()=>input.click();
 const tabs=E('div'),grid=E('div');grid.className='cw-token-grid';const galleryPresets=presets();
 const cropBox=E('section');cropBox.className='cw-crop-box';cropBox.hidden=true;
 const canvas=E('canvas');canvas.width=canvas.height=320;canvas.className='cw-crop-preview';canvas.setAttribute('aria-label','Square token crop preview; drag or use the sliders');
 const controls=E('div');controls.className='cw-crop-controls';
 function slider(label,min,max,step,value){const lab=E('label');lab.textContent=label;const i=E('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=value;lab.append(i);controls.append(lab);return i;}
 const zoom=slider('Zoom',1,5,.01,1),x=slider('Horizontal position',0,1,.005,.5),y=slider('Vertical position',0,1,.005,.5);
 function refreshCrop(){if(crop)paintCrop(canvas,crop.img,Number(zoom.value),Number(x.value),Number(y.value));}
 for(const i of [zoom,x,y])i.oninput=refreshCrop;
 function cancelCrop(){seq++;if(crop)crop.release();crop=null;busy=false;cropBox.hidden=true;grid.hidden=false;tabs.hidden=false;input.value='';notify();}
 function resetCrop(){zoom.value='1';x.value=y.value='0.5';refreshCrop();}
 let drag=null;
 canvas.onpointerdown=e=>{if(!crop)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:Number(x.value),py:Number(y.value)};canvas.setPointerCapture(e.pointerId);};
 canvas.onpointermove=e=>{if(!crop||drag?.id!==e.pointerId)return;const rect=canvas.getBoundingClientRect(),a=cropRect(crop.img.naturalWidth,crop.img.naturalHeight,Number(zoom.value),.5,.5),bound=v=>Math.min(1,Math.max(0,v));x.value=String(bound(drag.px-(e.clientX-drag.x)/Math.max(1,rect.width)*a.len/Math.max(1,crop.img.naturalWidth-a.len)));y.value=String(bound(drag.py-(e.clientY-drag.y)/Math.max(1,rect.height)*a.len/Math.max(1,crop.img.naturalHeight-a.len)));refreshCrop();};
 canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
 const cropBtn=(label,fn)=>{const b=E('button');b.type='button';b.textContent=label;b.onclick=fn;return b;};
 const cropActions=E('div');cropActions.className='cw-portrait-tools';cropActions.append(cropBtn('Reset crop',resetCrop),cropBtn('Cancel crop',cancelCrop),cropBtn('Use this crop',()=>{if(!crop)return;try{const data=encodeCrop(crop.img,Number(zoom.value),Number(x.value),Number(y.value));cancelCrop();src=data;mode='custom';draw();onChange();if(menu.open)menu.close();}catch(e){notify(e.message);}}));
 cropBox.append(canvas,controls,cropActions);
 menu.addEventListener?.('cancel',()=>cancelCrop());menu.addEventListener?.('close',()=>{if(crop||busy)cancelCrop();});
 const notify=(text='')=>{msg.textContent=text;msg.hidden=!text;};
 function draw(){b.replaceChildren(hubPlate({name,custom_data:{creator_portrait_v1:src,creator_portrait_mode_v1:mode,integrated_050x03:{classes:keys}}}));clear.hidden=!src;}
 function gallery(group){grid.replaceChildren();for(const t of galleryPresets.filter(t=>t.group===group)){const pick=E('button');pick.type='button';const img=E('img');img.src=t.src;img.alt=t.name;const label=E('span');label.textContent=t.name;pick.append(img,label);pick.onclick=()=>{if(!safe(t.src))return;cancelCrop();src=t.src;mode='custom';draw();onChange();notify();menu.close();};grid.append(pick);}}
 for(const group of ['Classes','Species','Original species']){const tab=E('button');tab.type='button';tab.textContent=group;tab.onclick=()=>gallery(group);tabs.append(tab);}
 clear.onclick=()=>{cancelCrop();src=null;mode='auto';signature=null;setClasses(keys,true);notify();draw();onChange();menu.close();};
 input.onchange=async()=>{const f=input.files?.[0];if(!f)return;cancelCrop();const id=++seq;busy=true;notify('Preparing crop…');try{const next=await decodeUpload(f);if(id!==seq){next.release();return;}crop=next;cropBox.hidden=false;grid.hidden=true;tabs.hidden=true;resetCrop();notify('Drag the image or use the position and zoom sliders. Confirm to keep the crop.');}catch(e){if(id===seq){busy=false;notify(e.message);}}finally{input.value='';}};
 tools.append(upload,clear,close);menu.append(title,tools,msg,cropBox,tabs,grid,input);gallery('Classes');draw();
 b.onclick=()=>{if(typeof menu.showModal==='function'){if(!menu.open)menu.showModal();}else input.click();};
 wrap.append(b,menu);return {element:wrap,value:()=>src,pending:()=>busy,mode:()=>mode,setClasses,setName:n=>{name=n;draw();}};
}
window.ChroniclerPortrait=Object.freeze({editor,plate,hubPlate,tracksOf,safe,value,classIcon,cropRect});
})();
