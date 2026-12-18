/* Same-device spotlight consumer; no authentication, storage, network requests or sheet data. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),nonce=location.hash.slice(1);
let last=0,previous='',channel;
function draw(card){const safe=typeof card?.portrait==='string'&&card.portrait.length<=100000&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(card.portrait),name=typeof card?.name==='string'?card.name.trim().slice(0,200):'';
 if(!name){$('idle').hidden=false;$('spotlight').hidden=true;$('portrait').removeAttribute('src');$('name').textContent='';previous='';return;}
 const key=name+'|'+(safe?card.portrait:'');if(key===previous)return;previous=key;$('idle').hidden=true;$('spotlight').hidden=false;$('name').textContent=name;$('portrait').hidden=!safe;$('initial').hidden=safe;if(safe)$('portrait').src=card.portrait;else{$('portrait').removeAttribute('src');$('initial').textContent=name[0].toUpperCase();}
}
if(/^[0-9a-f-]{36}$/i.test(nonce)&&typeof BroadcastChannel==='function'){
 channel=new BroadcastChannel('chronicler-spotlight:'+nonce);channel.onmessage=e=>{if(e.data?.type==='spotlight'){last=Date.now();draw(e.data.card);}};channel.postMessage({type:'ready'});
 setInterval(()=>{if(Date.now()-last>5000)draw(null);},1000);window.addEventListener('pagehide',()=>channel.close());
}
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}};
})();
