// Random play over random Coffin cards. node tests/fuzz.js SEED0 CARDS     Every run: any five rules or fewer, inversions on or off, every guess switch both ways.
// Checks: never stuck, never endless, 66 different cards, the Pot adds up from scratch, afterGallows() = what then happens, no leftovers on cards, pays never below 0.
const A=require('../../src/abiit.js'),ok=require('node:assert/strict').ok,eq=require('node:assert/strict').deepEqual;
const K=['lowPage','orthodox','pagan','bleedingHands','crosswife','blindBitch','peasants','bedfellows','hangSort','ogre','paragon'];
let q=+process.argv[2]||1;const N=+process.argv[3]||3000,rnd=n=>{q=(q+0x6D2B79F5)|0;let t=Math.imul(q^(q>>>15),1|q);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)%n};
const v=x=>x.down?7:x.inv?-x.size:x.size,sum=x=>x.reduce((t,k)=>t+v(k),0),ends={},used={},ate={n:0,busy:0,flips:0,discard:0};
for(let i=0;i<N;i++){
  const rules={invertedShare:rnd(2)?.5:0,flipsPerDraw:rnd(2)?4:1,peasantsReturn:1+rnd(2),ogreName:rnd(4)?'Beast':''};for(let k=0;k<5;k++)rules[K[rnd(K.length)]]=true;
  for(const k of K)if(rules[k])used[k]=(used[k]||0)+1;
  let s=A.newRun({coins:1+rnd(4),seed:q,rules}),steps=0,log=[];const greedy=rnd(3),lucky=rnd(3);   // lucky: the Pot is set back before a round's end, so late rounds get played too
  try{while(s.phase!=='over'){
    if(lucky&&s.phase==='draw'&&s.draw===4)s.pot=Math.max(1,Math.min(s.pot,A.lot(s)-25));
    let ms=A.moves(s);ok(ms.length,'stuck');ok(++steps<400,'endless');
    if(rnd(5)&&ms.some(m=>m.type==='next'||m.type==='draw'))ms=ms.filter(m=>m.type!=='settle');
    if(greedy){const safe=ms.filter(m=>A.apply(s,m).phase!=='over');if(safe.length)ms=safe;const og=ms.filter(m=>m.type==='claim'&&s.table[m.card].name==='Beast');if(og.length)ms=og;const cl=ms.filter(m=>m.type==='claim'||m.type==='flip');if(cl.length&&rnd(3))ms=cl}
    const m={...ms[rnd(ms.length)]};if(m.type==='draw')m.nudge=rnd(3);if(m.type==='hang')m.hook=rnd(4);log.push(m);
    const was=JSON.stringify(s),n=A.apply(s,m);eq(JSON.stringify(s),was);
    const hung=x=>x.gallows.flatMap(A.onHook),gone=hung(n).filter(a=>!hung(s).some(b=>b.id===a.id)),back=hung(s).filter(a=>!hung(n).some(b=>b.id===a.id));
    let want=s.pot;if(m.type==='pass')want+=sum(s.table.filter(Boolean));if(rules.peasants)want-=sum(gone);want+=sum(back)*(rules.peasants?rules.peasantsReturn:1);eq(n.pot,want,'pot');
    if(m.type==='next'){const f=A.afterGallows(s);eq([n.pot,A.lot(n),n.pot<=0],[f.pot,f.lot,f.bankrupt],'afterGallows');eq(back.length,s.gallows.length)}
    if(m.type==='draw'&&gone.length){ate.n+=gone.length;ok(rules.ogre)}
    if(m.type==='flip')ate.flips++;if(m.type==='next'&&n.gallows.length)ate.busy++;ate.discard=Math.max(ate.discard,n.discard.length);
    const hooks=n.gallows.map(x=>x.hook);eq(new Set(hooks).size,hooks.length);ok(hooks.every(h=>h>=0&&h<4));
    const all=[...A.onReels(n),...hung(n),...n.lot.flat(),...n.discard];eq([all.length,new Set(all.map(x=>x.id)).size],[66,66]);
    ok([...A.onReels(n),...n.lot.flat(),...n.discard].every(x=>!('under'in x)&&!('hook'in x)&&!x.down),'leftovers');
    ok(n.reels.every((r,a)=>r.places.every((x,b)=>!x||x.reel===a&&x.place===b)),'places');
    if(rules.pagan)ok(n.lot.every(x=>x[0].name==='Page'),'page hung');if(!rules.invertedShare&&!rules.crosswife)ok(all.every(x=>!x.inv));
    if(n.result)ok(n.result.coins>=0&&(n.result.how!=='settled'||A.lot(n)>n.pot&&n.pot>0));
    s=n}}catch(e){console.log('FAILED',JSON.stringify(rules),JSON.stringify(log.slice(-4)),JSON.stringify(s.lot.map(names)),e.message);process.exit(1)}
  ends[s.result.how]=(ends[s.result.how]||0)+1}
function names(x){return x.map(k=>(k.inv?'-':'')+k.name)}
console.log('ok',N,JSON.stringify(ends),JSON.stringify(ate),JSON.stringify(used));
