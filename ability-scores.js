(function(root){'use strict';
const keys=['str','dex','con','int','wis','cha'],array=[8,10,12,13,14,15],costs=[0,1,2,3,4,5,7,9];
const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
function validate(method,values,complete=false){if(!['manual','array','point','rolled'].includes(method)||values.length!==6)return 'Invalid generation method or scores.';const set=values.filter(v=>v!==null);if(complete&&set.length!==6)return 'Assign all six scores.';if(set.some(v=>!integer(v,1,30)))return 'Scores must be whole numbers from 1 to 30.';if(method==='array'&&(set.some(v=>!array.includes(v))||new Set(set).size!==set.length))return 'Use each standard array value once.';if(method==='point'&&(set.some(v=>!integer(v,8,15))||set.reduce((s,v)=>s+costs[v-8],0)>27))return 'Point buy requires scores 8–15 and at most 27 points.';return '';}
function remaining(values){return 27-values.reduce((s,v)=>s+(integer(v,8,15)?costs[v-8]:0),0)}
function roll(){return Array.from({length:6},()=>{const dice=Array.from({length:4},()=>{const b=new Uint32Array(1);do{root.crypto.getRandomValues(b)}while(b[0]>=4294967292);return b[0]%6+1});return {dice,total:[...dice].sort((a,b)=>b-a).slice(0,3).reduce((a,b)=>a+b,0)}})}
const api={keys,array,costs,validate,remaining,roll,modifier:n=>integer(n,1,30)?Math.floor((n-10)/2):null};if(typeof module!=='undefined')module.exports=api;else root.ChroniclerScores=api;
})(typeof window==='undefined'?globalThis:window);
