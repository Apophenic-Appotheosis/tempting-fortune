// Run: node --test tests/     Expected numbers come from Aush's words and worked example, or are added up by hand.
const test=require('node:test'),eq=require('node:assert/strict').deepEqual,ok=require('node:assert/strict').ok;
const A=require('../../src/abiit.js');
const assert={equal:eq,ok};
const c=(suit,size,inv=0)=>({id:suit+size+(inv?'-':''),suit,name:String(size),size,inv:!!inv,reel:0,place:0});
const arc=(size,inv=0)=>c('arcana',size,inv);
const D=(n,i)=>c('daggers',n,i),R=(n,i)=>c('rods',n,i),C=(n,i)=>c('cups',n,i),P=(n,i)=>c('coins',n,i);
// a hand set up by hand: cards on the table, waiting for a claim
const hand=o=>Object.assign(A.newRun({coins:2,seed:1}),{phase:'claim',round:1,draw:1,pot:20,lot:[[],[],[],[]],gallows:[],table:[]},o);
const pl=s=>[A.pot(s),A.lot(s)];
const take=(s,card,space)=>A.apply(s,{type:'claim',card,space}),done=s=>A.apply(s,{type:'pass'});
const claim=(s,card,space)=>done(take(s,card,space)); // one card, then done
const legal=(s,card)=>A.moves(s).filter(m=>m.type==='claim'&&m.card===card).map(m=>m.space);

test('deck: 66 cards, 4 suits of 11 (0, the Page at 1, 2 to 10), 22 Arcana',()=>{
  const d=A.deck();eq(d.length,66);eq(new Set(d.map(x=>x.id)).size,66);
  for(const s of ['daggers','rods','cups','coins'])eq(d.filter(x=>x.suit===s).map(x=>x.size).sort((a,b)=>a-b),[0,1,2,3,4,5,6,7,8,9,10]);
  eq(d.filter(x=>x.name==='Page').map(x=>[x.id,x.size]),[['daggers-1',1],['rods-1',1],['cups-1',1],['coins-1',1]]);
  eq(d.filter(x=>x.suit==='arcana').length,22);
});
test('coins fill the Pot 10 each, Lot starts empty, 1 to 4 coins',()=>{
  eq([1,2,3,4].map(n=>pl(A.newRun({coins:n,seed:3}))),[[10,0],[20,0],[30,0],[40,0]]);
  for(const n of [0,5,1.5])assertThrows(()=>A.newRun({coins:n}));
});
function assertThrows(f){let t=0;try{f()}catch{t=1}ok(t,'should refuse')}
test("Aush's worked example",()=>{
  const start=hand({pot:8,draw:2,lot:[[D(7)],[C(11)],[],[]],table:[D(10,1),D(5),D(6),C(3)]});
  const six=claim(start,2,2);eq(pl(six),[6,24]);
  const second=s=>Object.assign(A.clone(s),{phase:'claim',table:[D(3,1),D(6,1),arc(10),C(1)]});
  const a=second(six);
  eq(pl(claim(a,1,3)),[14,18]);           // the -6
  eq(pl(claim(a,3,3)),[7,25]);            // 7/25
  eq(legal(a,2),[1]);                     // Seer fits only on the 11
  const bust=claim(a,2,1);eq([A.pot(bust),bust.phase,bust.result.how],[-2,'over','bankrupt']);
  const ten=claim(start,0,2);eq(pl(ten),[22,8]);
  eq(pl(claim(second(ten),2,2)),[14,28]); // Seer over the -10
});
test('ignored cards go to the Pot, a claimed one does not',()=>{
  eq(pl(claim(hand({table:[D(2),D(3),C(4),C(5)]}),3,0)),[29,5]);
});
test('sorts: down only, Groom on Groom, Bride on Bride, by size, worth the top card',()=>{
  const s=hand({lot:[[C(10),P(6)],[D(9)],[arc(5)],[R(4,1)]],table:[C(3),R(7),P(8),D(5)]});
  eq(legal(s,0),[0]);eq(legal(s,1),[1]);eq(legal(s,2),[]);eq(legal(s,3),[1]);
  eq(A.worth(claim(s,0,0).lot[0]),3);
  eq(legal(hand({lot:[[D(6)],[],[],[]],table:[R(6),D(2),D(3),D(4)]}),0),[0,1,2,3]); // equal size is not higher
});
test('Arcana: occupied space only, sizes must add up to its value, 10>6>3 takes up to 19',()=>{
  const s=hand({lot:[[C(10),P(6),C(3)],[D(9,1)],[],[]],table:[arc(20),arc(15),arc(6),D(2)]});
  eq(legal(s,0),[]);eq(legal(s,1),[0]);eq(legal(s,2),[0,1]);
  eq(A.worth(claim(s,1,0).lot[0]),15);eq(A.worth(claim(s,2,1).lot[1]),6);
});
test('nothing fits: only being done is left; claiming none is allowed even if something fits',()=>{
  const s=hand({table:[arc(1),arc(2),arc(3),arc(4)]});
  eq(A.moves(s),[{type:'pass'}]);eq(pl(A.apply(s,{type:'pass'})),[30,0]);
  const t=hand({table:[arc(1),arc(2),arc(3),C(4)]});
  eq(pl(done(t)),[30,0]);
});
test('claim as many as fit, one after another; only what is left goes to the Pot',()=>{
  let s=hand({pot:20,table:[C(10),P(6),arc(15),D(9)]});
  eq(legal(s,2),[]);                                       // the Arcana fits nowhere yet
  s=take(s,0,0);eq([...pl(s),s.phase,s.draw],[20,10,'claim',1]); // nothing in the Pot until done
  eq(legal(s,0),[]);eq(legal(s,1),[0,1,2,3]);              // the claimed one is gone, the 6 fits on the 10 just placed
  assertThrows(()=>take(s,0,1));
  s=take(s,1,0);eq(legal(s,2),[0]);                        // 10+6 now carries a 15
  s=take(s,2,0);eq(pl(s),[20,15]);
  const d=done(s);eq([...pl(d),d.phase,d.draw],[29,15,'draw',2]);
  const all=done(take(s,3,1));eq(pl(all),[20,24]);  // all four claimed: the Pot stays
});
test('a space freed by hanging can be claimed into in the same draw',()=>{
  let s=hand({pot:20,lot:[[D(2)],[D(2)],[D(2)],[D(2)]],table:[C(9),C(8),C(7),C(6)]});eq(A.moves(s).filter(m=>m.type==='claim'),[]);
  s=take(A.apply(s,{type:'hang',space:0}),0,0);s=take(s,1,0);s=take(A.apply(s,{type:'hang',space:3}),2,3);
  eq(pl(done(s)),[26,8+2+2+7+2+2]);
});
test('Bankrupt, Soft and the end of the round wait until the player is done',()=>{
  let s=hand({pot:5,table:[C(9),D(8,1),R(4,1),C(2)]});     // stopping after the 9: 5-8-4+2 = -5
  s=take(s,0,0);eq(s.phase,'claim');eq(done(s).result.how,'bankrupt');
  s=take(s,1,1);eq([s.phase,...pl(done(s))],['claim',3,1]); // one more claim saves it
  let e=hand({draw:4,pot:12,table:[C(9),D(8),R(4),C(2)]});
  e=take(e,0,0);eq(done(e).result.how,'soft');e=take(e,1,1);eq(e.phase,'claim');
  e=take(e,2,1);eq(done(take(e,3,2)).phase,'roundEnd');    // 9+4+2 = 15 against 12
});
test('hanging: room now, still in the Lot, goes to the Pot at the top of the next round',()=>{
  let s=hand({draw:4,pot:5,lot:[[D(9)],[C(4,1)],[C(11)],[R(10)]],table:[D(2),D(3),C(2),C(7)]});
  s=A.apply(s,{type:'hang',space:0});eq(pl(s),[5,26]);
  s=A.apply(s,{type:'hang',space:1});eq(pl(s),[5,26]);
  s=claim(s,3,1);eq([...pl(s),s.phase],[12,33,'roundEnd']);
  eq(A.afterGallows(s),{pot:17,lot:28,bankrupt:false});   // +9 -4 to the Pot, out of the Lot
  s=A.apply(s,{type:'next'});eq([...pl(s),s.round,s.phase,s.gallows.length],[17,28,2,'draw',0]);
});
test('only the top card of a sort hangs, and there are four Gallows',()=>{
  const s=hand({lot:[[C(10),C(6)],[],[],[]],table:[D(2),D(3),D(4),D(5)]});
  const h=A.apply(s,{type:'hang',space:0});eq(h.lot[0].map(x=>x.size),[10]);eq(A.lot(h),16);
  ok(!A.moves(hand({lot:s.lot,gallows:[D(2),D(3),D(4),D(5)],table:s.table})).some(m=>m.type==='hang'));
});
test('hung inverted cards can bankrupt the Pot',()=>{
  const s=Object.assign(hand({pot:6,lot:[[D(9)],[],[],[]],gallows:[C(8,1)]}),{phase:'roundEnd',draw:4});
  eq(A.afterGallows(s).bankrupt,true);eq(A.apply(s,{type:'next'}).result.how,'bankrupt');
});
test('end of round: Soft loses, Hitched plays on but cannot settle, Made may do either',()=>{
  const t=[D(2),D(2,1),C(3),C(3,1)];           // whatever is claimed, the numbers below are by hand
  const at=(pot,lot,round=1)=>claim(hand({draw:4,round,pot,lot:[[D(lot)],[],[],[]],table:t}),2,1); // Pot -3, Lot +3
  eq(at(20,5).result.how,'soft');
  const h=at(11,5);eq([...pl(h),h.phase,A.moves(h).map(m=>m.type)],[8,8,'roundEnd',['next']]);
  eq(A.moves(at(10,5)).map(m=>m.type).sort(),['next','settle']);
  eq(A.moves(at(10,5,5)).map(m=>m.type),['settle']);
  const h5=at(11,5,5);eq([h5.result.how,h5.result.coins],['hitched',2]);
});
test('settle: only while Made, between draws, pays 1 coin per full 10 in the Pot',()=>{
  const s=Object.assign(hand({pot:47,lot:[[D(11)],[C(11)],[R(11)],[arc(20)]]}),{phase:'draw',draw:2});
  const w=A.apply(s,{type:'settle'});eq([w.result.how,w.result.coins],['settled',4]);
  ok(!A.moves({...s,pot:53}).some(m=>m.type==='settle'));
  ok(!A.moves({...s,phase:'claim',table:[D(2),D(3),D(4),D(5)]}).some(m=>m.type==='settle'));
});
test('Soft in the middle of a round is not a loss; it is five rounds of four',()=>{
  const s=claim(hand({draw:3,pot:50,table:[D(2),D(3),D(4),D(5)]}),0,0);eq(s.phase,'draw');
  eq([s.rules.rounds,s.rules.draws,s.rules.gallows],[5,4,4]);
});
test('same seed, same run; apply never changes the state it was given',()=>{
  const a=A.newRun({coins:2,seed:9}),before=JSON.stringify(a),b=A.apply(a,{type:'draw'});
  eq(JSON.stringify(a),before);eq(b,A.apply(A.newRun({coins:2,seed:9}),{type:'draw'}));
});
test('about half the cards start inverted',()=>{
  let n=0;for(let i=0;i<300;i++)n+=A.onReels(A.newRun({coins:2,seed:i})).filter(x=>x.inv).length;
  ok(Math.abs(n/19800-.5)<.02,String(n/19800));
});
test('3,000 random runs: 66 different cards always, sums right, every run ends',()=>{
  const ends={};let rnd=7;const pick=n=>(rnd=(rnd*48271)%2147483647)%n;
  for(let i=0;i<3000;i++){
    let s=A.newRun({coins:1+i%4,seed:i}),steps=0;
    while(s.phase!=='over'){
      let ms=A.moves(s);ok(ms.length>0,'stuck');ok(++steps<200,'endless');
      if(ms.some(m=>m.type==='next')&&i%3)ms=ms.filter(m=>m.type!=='settle');
      if(i%2){const safe=ms.filter(m=>{const n=A.apply(s,m);return A.pot(n)>0});if(safe.length)ms=safe;} 
      const m=ms[pick(ms.length)],n=A.apply(s,m),val=x=>x.reduce((t,k)=>t+(k.inv?-k.size:k.size),0);
      let want=s.pot;
      if(m.type==='pass')want+=val(s.table.filter(Boolean));
      if(m.type==='next')want+=val(s.gallows);
      eq(n.pot,want);
      const all=[...A.onReels(n),...n.gallows,...n.lot.flat()];
      n.table.forEach((t,r)=>eq(t,n.reels[r].places[n.reels[r].at]));  // the table shows what the reels stand on
      eq(all.length,66);eq(new Set(all.map(x=>x.id)).size,66);
      ok(n.gallows.length<=4);if(n.phase==='claim')eq(n.table.length,4);
      s=n;
    }
    ends[s.result.how]=(ends[s.result.how]||0)+1;
  }
  console.log('random-play endings',ends);for(const e of ['settled','soft','bankrupt'])ok(ends[e]);
});
test('inversions off: every card upright, same 66 cards',()=>{
  const s=A.newRun({coins:2,seed:4,rules:{invertedShare:0}});eq(A.onReels(s).length,66);ok(A.onReels(s).every(c=>!c.inv));
});

test('variant: the Page is 1 or 11, and is 1 again back on the reels', () => {
  const page = (inv) => ({id: 'cups-1', suit: 'cups', name: 'Page', size: 1, inv, reel: 0, place: 0});
  const five = {id: 'coins-5', suit: 'coins', name: '5', size: 5, inv: false, reel: 0, place: 1};
  const put = (card, space, rules) => {
    const s = A.newRun({coins: 4, seed: 1, rules});
    s.phase = 'claim'; s.lot[0] = space; s.table = [card, ...A.onReels(s).filter(c => c.suit !== 'cups' && c.id !== 'coins-5').slice(0, 3)];
    s.table.slice(1).forEach(c => { c.inv = false; });
    return A.moves(s).some(m => m.type === 'claim' && m.card === 0 && m.space === 0) && A.apply(s, {type: 'claim', card: 0, space: 0});
  };
  assert.equal(A.lot(put(page(false), [five], {})), 1);
  assert.equal(A.lot(put(page(false), [], {})), 1);
  assert.equal(A.lot(put(page(false), [five], {lowPage: true})), 1);
  assert.equal(A.lot(put(page(false), [], {lowPage: true})), 11);
  assert.equal(A.lot(put(page(true), [], {lowPage: true})), -1);
  let s = put(page(false), [], {lowPage: true});
  assert.equal(A.apply(A.newRun({coins: 1, seed: 1, rules: {lowPage: true, pagan: true}}), {type: 'draw'}).lot[0][0].size, 1);
  s = A.apply(s, {type: 'hang', space: 0});
  s.phase = 'roundEnd';
  s = A.apply(s, {type: 'next'});
  assert.equal(A.onReels(s).find(c => c.id === 'cups-1').size, 1);
});

// ---- the mechanical reels, Aush 2026-12-25. Expected steps are worked out by hand from Aush's words ----
const ring=(n,gaps=[])=>Array.from({length:n},(_,i)=>gaps.includes(i)?null:c('cups',2));
const go=(n,lane,flips,gaps,at=0,nudge=0)=>{const s=A.newRun({coins:2,seed:1});s.reels[lane]={at,flips:flips.map(Boolean),places:ring(n,gaps)};return A.travel(s,lane,nudge)};
test('reels: 17, 16, 16, 17 places; Bard on reel 1, Lass on reel 4, anywhere on it; flips fair',()=>{
  const at=new Set();let f=0;for(let i=0;i<500;i++){const s=A.newRun({coins:2,seed:i}),r=s.reels;eq(r.map(x=>x.places.length),[17,16,16,17]);
    ok(r[0].places.some(x=>x.id==='arcana-bard')&&r[3].places.some(x=>x.id==='arcana-lass'));at.add(r[0].places.findIndex(x=>x.id==='arcana-bard'));f+=r.flatMap(x=>x.flips).filter(Boolean).length;
    r.forEach((x,a)=>x.places.forEach((k,b)=>eq([k.reel,k.place],[a,b])))}
  eq(at.size,17);ok(Math.abs(f/6000-.5)<.03,String(f/6000));
});
test('travel: one turn + 3 on every reel, plus the nudge, half and half again to 3 or 1, the three flips',()=>{
  const t=(...a)=>{const r=go(...a);return[r.parts,r.at]};
  eq(t(17,0,[0,0,0]),[[20,10,5,3],4]);          // 38 steps, two turns and 4
  eq(t(17,1,[1,0,0]),[[22,11,6,3],8]);          // flip one: 2 more
  eq(t(16,2,[0,1,0]),[[19,10,5,3,1],6]);        // flip two: 3 rolls over
  eq(t(17,3,[0,0,1]),[[20,10,5,3,1],5]);        // flip three: the far side of the bar
  eq(t(17,0,[0,0,0],[],0,1),[[21,11,6,3],7]);   // the lever: 1 more step at speed
  eq(t(17,0,[0,0,0],[],0,2),[[22,11,6,3],8]);
  eq(t(17,0,[0,0,0],[],0,92),t(17,0,[0,0,0],[],0,2)); // 92 thousandths of a second = 2 left over after threes
  eq(t(5,0,[0,1,0]),[[8,4,2,1],0]);             // ends on 1: flip two isn't asked. Any size still makes a full turn first
});
test('travel: empty places are stepped over but not counted, and never caught',()=>{
  const r=go(17,0,[0,0,0],[1,2,3]);             // 20 steps from 0 pass 1,2,3 twice: 14 cards. 7 more (4-10): 7. 4 (11-14): 4. 2: 2. 1 (17=0): 1, stop
  eq([r.parts,r.at],[[20,7,4,2,1],0]);
  const e=go(17,0,[0,0,0],[8,9]);               // 18 cards, 9 steps to 29=12 pass 8,9: 7 cards, 4 to 16, 2 to 1, 1 to 2
  eq([e.parts,e.at],[[20,9,4,2,1],2]);
  const lone=go(17,0,[0,0,0],[...Array(17).keys()].filter(x=>x!==6));eq(lone.at,6);
  eq(go(3,0,[0,0,0],[0,1,2]).at,-1);
});
test('dropUnderHook off: left cards stay where they fell, claimed ones leave a gap, hung ones go back to that gap; flips and order never change',()=>{
  let s=A.newRun({coins:4,seed:12,rules:{dropUnderHook:false}});const order=JSON.stringify(s.reels.map(r=>r.places.map(x=>x.id))),flips=JSON.stringify(s.reels.map(r=>r.flips));
  const want=s.reels.map((_,i)=>A.travel(s,i).at);s=A.apply(s,{type:'draw'});eq(s.reels.map(r=>r.at),want);
  const m=A.moves(s).find(x=>x.type==='claim'),id=s.table[m.card].id;s=A.apply(s,m);eq(s.reels[m.card].places[s.reels[m.card].at],null);
  s=A.apply(s,{type:'pass'});if(s.phase==='over')throw Error('pick another seed');eq(A.onReels(s).length,65);
  s=A.apply(s,{type:'hang',space:m.space});s.phase='roundEnd';s.pot=99;s=A.apply(s,{type:'next'});
  eq(JSON.stringify(s.reels.map(r=>r.places.map(x=>x.id))),order);eq(JSON.stringify(s.reels.map(r=>r.flips)),flips);
});

test('even flips: exactly 33 inverted, 8 or 9 a reel, every card as likely as any other; off = each card its own coin',()=>{
  const count={},nine=[0,0,0,0];for(let i=0;i<4000;i++){const r=A.newRun({coins:2,seed:i}).reels.map(x=>x.places.filter(c=>c.inv));const n=r.map(x=>x.length);
    eq([...n].sort(),[8,8,8,9]);nine[n.indexOf(9)]++;r.flat().forEach(c=>count[c.id]=(count[c.id]||0)+1)}
  eq(nine.slice(1,3),[0,0]);ok(Math.abs(nine[0]-2000)<150,String(nine));eq(Object.keys(count).length,66);for(const k in count)ok(Math.abs(count[k]/4000-.5)<.04,k+count[k]);
  const loose=new Set();for(let i=0;i<200;i++)loose.add(A.onReels(A.newRun({coins:2,seed:i,rules:{evenFlips:false}})).filter(c=>c.inv).length);ok(loose.size>8);
});
test('the nudge is part of the draw: same nudge same cards, no nudge = 0, only whole numbers from 0',()=>{
  const s=A.newRun({coins:2,seed:3}),d=n=>A.apply(s,{type:'draw',nudge:n}).reels.map(r=>r.at);
  eq(d(undefined),d(0));eq(d(0),d(3));eq(d(1),d(100));ok(String(d(0))!==String(d(1))&&String(d(1))!==String(d(2)));
  for(const n of [-1,1.5,'2']){let no=0;try{d(n)}catch(e){no=1}ok(no,'took '+n)}
  eq(d(2),s.reels.map((_,i)=>A.travel(s,i,2).at));
});
test('a hung card drops into the reel under its hook: the first empty place from where the reel stands, or an extra place',()=>{
  const run=(hook,edit)=>{let s=A.newRun({coins:4,seed:12});const id='cups-9',c=A.onReels(s).find(x=>x.id===id);s.reels[c.reel].places[c.place]=null;c.inv=false;s.lot[0]=[c];s.reels[2].at=5;if(edit)edit(s);
    s=A.apply(s,{type:'hang',space:0,hook});eq(s.gallows[0].hook,hook??0);s.phase='roundEnd';s=A.apply(s,{type:'next'});return[s,A.onReels(s).find(x=>x.id===id)]};
  const gap=k=>s=>{const c=s.reels[2].places[k];s.reels[2].places[k]=null;s.lot[1]=[c]};
  let [s,c]=run(2,gap(5));eq([c.reel,c.place,s.reels[2].places.length],[2,5,16]);   // it falls where you took a card
  [s,c]=run(2,gap(4));eq([c.reel,c.place],[2,4]);                                    // the only gap is a full turn away
  [s,c]=run(2,s=>{gap(4)(s);const q=s.reels[2].places[8];s.reels[2].places[8]=null;s.lot[2]=[q]});eq([c.reel,c.place],[2,8]);
  if(A.newRun({coins:4,seed:12}).reels[2].places.every(x=>x.id!=='cups-9')){[s,c]=run(2);eq([c.reel,c.place,s.reels[2].places.length],[2,16,17])}else throw Error('pick another seed');
  ok(!('hook' in c)&&c.reel===2);eq(s.reels[c.reel].places[c.place].id,'cups-9');
  [s,c]=run(undefined);eq(c.reel,0);
});

// ---- the Groom and Bride, Aush 2026-12-25 22:01. Expected numbers are added up by hand ----
const N=(name,size,inv=0)=>({id:'arcana-'+name.toLowerCase(),suit:'arcana',name,size,inv:!!inv,reel:0,place:0}),bard=i=>N('Bard',0,i),lass=i=>N('Lass',22,i);
test('Bard is worth 0 and the Lass 22, on every reel at the start',()=>{
  const d=A.deck();eq(d.find(x=>x.name==='Bard').size,0);eq(d.find(x=>x.name==='Lass').size,22);
});
test('Bard: an empty space or any male sort, whatever it adds up to; not on female cards or on Arcana',()=>{
  const lot=[[],[D(2)],[C(10),P(9)],[R(10),D(9),arc(15)]];
  eq(legal(hand({lot,table:[bard(),D(11),C(11),arc(20)]}),0),[0,1]);
  eq(legal(hand({lot:[[D(10),R(3,1)],[C(2,1)],[arc(5)],[lass()]],table:[bard(1),D(2),D(3),D(4)]}),0),[0]);
});
test('the Bard makes his space worth 0, inverted or not, and only the Lass goes on him',()=>{
  for(const i of [0,1]){let s=take(hand({lot:[[D(9)],[],[],[]],table:[bard(i),R(2),arc(0),C(0)]}),0,0);
    eq(A.lot(s),0);eq([1,2,3].map(k=>legal(s,k).includes(0)),[false,false,false]);eq(A.lot(A.apply(s,{type:'hang',space:0})),9)}
  eq(A.lot(take(hand({lot:[[D(9,1)],[],[],[]],table:[bard(),R(2),R(3),C(2)]}),0,0)),0);   // he covers a minus
  eq(pl(done(hand({table:[bard(1),C(2),C(3),C(4)]}))),[29,0]);                             // left: adds nothing
});
test('Lass: on the Bard whatever is under him, or on a female sort of 22 or more; nowhere else',()=>{
  const lot=[[bard()],[D(2),bard(1)],[C(11),P(11)],[C(11),P(10)]];
  eq(legal(hand({lot,table:[lass(),D(2),D(3),D(4)]}),0),[0,1,2]);          // 11+10 is only 21
  eq(legal(hand({lot:[[],[D(11),R(11)],[C(10),P(8,1),C(4,1)],[C(11),P(11),arc(20)]],table:[lass(1),D(2),D(3),D(4)]}),0),[2]);  // sizes count, not the minus
});
test('the space is then worth 22, or -22 for the Cross Wife, and closed',()=>{
  const s=hand({lot:[[D(5),bard()],[],[],[]],table:[lass(),C(2),bard(),arc(1)]}),w=take(s,0,0);eq(A.lot(w),22);
  eq([1,2,3].map(k=>legal(w,k).includes(0)),[false,false,false]);
  eq(A.lot(take({...s,table:[lass(1),C(2),D(3),D(4)]},0,0)),-22);
});
test('left on the reel: Lass 22 onto the Pot, Cross Wife 22 off it, which can end a run on the first pull',()=>{
  eq(pl(done(hand({table:[lass(),C(2),C(3),C(4)]}))),[51,0]);
  const x=done(hand({table:[lass(1),D(0),C(0),C(2)]}));eq([x.pot,x.result.how],[0,'bankrupt']);
  eq(done(hand({table:[lass(1),D(0),C(0),C(3)]})).pot,1);
});
test('hanging one of the pair takes only the top one, and both move the Pot by their value',()=>{
  let s=hand({draw:4,pot:10,lot:[[D(5),bard()],[C(11)],[],[]],table:[lass(),C(0),D(0),R(0)]});s=take(s,0,0);
  s=A.apply(s,{type:'hang',space:0});eq([A.lot(s),s.lot[0].length],[33,2]);           // she hangs, he is on top again
  s=A.apply(s,{type:'hang',space:0});eq(A.lot(s),38);                                    // he hangs, the 5 counts again
  s=done(s);eq(s.phase,'roundEnd');s=A.apply(s,{type:'next'});eq(pl(s),[32,16]);
});
test('names: Lass, Spinster, Bride and Groom, Cross Wife',()=>{
  const n=(c,sp)=>A.called(c,sp&&[...sp,c]);
  eq([n(lass()),n(lass(),[C(11),P(11)]),n(lass(),[D(3),bard()]),n(lass(),[bard(1)])],['Lass','Spinster','Bride and Groom','Bride and Groom']);
  eq([n(lass(1)),n(lass(1),[C(11),P(11)]),n(lass(1),[bard()]),n(bard())],['Cross Wife','Cross Wife','Cross Wife','Bard']);
});
