// Opens every screen a player can reach by links from the main menu and looks for unfinished-work labels.  ALPHA=/path/alpha.html node alpha-words.js
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:664},reducedMotion:'reduce'});let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
await p.goto('file://'+path.resolve(process.env.ALPHA||__dirname+'/../tempting-fortune-alpha.html'));for(const s of ['splash.skip','welcome.continue','starter.claim','howto.skip'])await p.click(`[data-slot="${s}"]`);
const r=await p.evaluate(async()=>{const seen={},hits=[],texts=[];let told=0;const W=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>[...document.querySelectorAll(s)];
const look=()=>{const t=document.querySelector('#stage').innerText+' '+q('.overlay').map(o=>o.innerText).join(' ');const m=t.match(/.{0,30}(placeholder|pending|draft|prototype|wireframe|to ?do\b|write the).{0,30}/i);if(m)hits.push(m[0]);if(/hasn't been told yet/.test(t))told++};
NAKED.save.booth.wallet=true;NAKED.setTocens(90);
const go=async d=>{look();if(d>5)return;const acts=q('#stage [data-action="push"],#stage [data-action="card"],#stage [data-action="detailTab"]').map(e=>[e.dataset.action,e.dataset.arg]);
for(const [a,g] of acts){const here=q('#stage h1').map(e=>e.textContent).join(),k=a+g+(a=='detailTab'?here:'');if(seen[k]||g=='cabinet')continue;seen[k]=1;const e=q(`#stage [data-action="${a}"]`).find(e=>e.dataset.arg==g);if(!e)continue;e.click();await W(8);if(a=='detailTab'){look();continue}await go(d+1);const n=q('#stage [data-action="back"]')[0];if(n){n.click();await W(8)}}};
await go(0);return{opened:Object.keys(seen).length,cards:Object.keys(seen).filter(k=>/^card/.test(k)).length,told,hits:[...new Set(hits)]}});
if(r.hits.length||r.cards<26||r.told<26)bad++;console.log(JSON.stringify(r),bad?'WRONG':'no unfinished labels');await b.close();process.exit(bad?1:0)})();
