// The Coffin rules of 2026-12-25 23:03. Run: node --test tests/coffin-rules.test.js     Expected numbers are added up by hand.
const test=require('node:test'),eq=require('node:assert/strict').deepEqual,ok=require('node:assert/strict').ok,no=require('node:assert/strict').throws;
const A=require('../../src/abiit.js');
const c=(suit,size,inv=0)=>({id:suit+'-'+size,suit,name:size===1?'Page':String(size),size,inv:!!inv,reel:0,place:0});
// Some hands below use an 11, which is not in the deck: only a big card that keeps the sums simple.
const OGRE={ogre:true,ogreName:'Beast'};   // the Beast stands in: which card the Ogre is isn't settled
const D=(n,i)=>c('daggers',n,i),R=(n,i)=>c('rods',n,i),C=(n,i)=>c('cups',n,i),P=(n,i)=>c('coins',n,i);
const N=(name,inv=0)=>({...A.deck().find(x=>x.name===name),inv:!!inv,reel:0,place:0});
const L=(...a)=>[...a,[],[],[],[]].slice(0,4);
const hand=(rules,o)=>{const s=A.newRun({coins:2,seed:1,rules});return Object.assign(s,{phase:'claim',pot:20,lot:L(),table:[]},o)};
const pl=s=>[A.pot(s),A.lot(s)];
const take=(s,card,space)=>A.apply(s,{type:'claim',card,space}),done=s=>A.apply(s,{type:'pass'}),hang=(s,space,o)=>A.apply(s,{type:'hang',space,...o});
const legal=(s,card)=>A.moves(s).filter(m=>m.type==='claim'&&m.card===card).map(m=>m.space);
const next=s=>A.apply({...A.clone(s),phase:'roundEnd'},{type:'next'});
const names=x=>x.map(k=>k.name);

test('all ten are off in a normal run',()=>{for(const k of ['orthodox','pagan','bleedingHands','crosswife','blindBitch','peasants','bedfellows','hangSort','ogre','paragon'])eq(A.RULES[k],false)});

test('Orthodox: on an Arcana, a lower card of the same side, or a lower Arcana; off, nothing',()=>{
  const o={lot:L([D(10),R(9),N('Muse')]),table:[R(10),C(10),N('Seer'),N('Judge')]};
  eq([0,1,2,3].map(k=>legal(hand({},o),k).includes(0)),[false,false,false,false]);
  const s=hand({orthodox:true},o);eq([0,1,2,3].map(k=>legal(s,k).includes(0)),[true,false,true,false]);
  const t=take(s,0,0);eq(A.lot(t),10);                                   // worth the new top card
  eq(legal(t,2).includes(0),false);                                      // a 10 is not lower than a 10
  eq(legal(hand({orthodox:true},{lot:t.lot,table:[D(10),D(9),N('Army'),N('Festival')]}),0),[1,2,3]);
});
test('Orthodox: an inverted card goes on by its size and counts as minus',()=>{
  const s=hand({orthodox:true},{lot:L([C(11),N('Seer',1)]),table:[P(9,1),P(10),null,null]});
  eq([legal(s,0)[0],legal(s,1).includes(0)],[0,false]);eq(A.lot(take(s,0,0)),-9);
});
test('Orthodox: a Spinster or a Cross Wife on Cups can be covered; the Bard and the pair stay closed',()=>{
  const s=hand({orthodox:true},{lot:[[C(11),P(11),N('Lass',1)],[D(5),N('Bard')],[D(5),N('Bard'),N('Lass')],[R(9),N('Festival')]],table:[C(10),D(0),N('Mother'),N('Bard')]});
  eq([0,1,2,3].map(k=>legal(s,k)),[[0],[3],[0,3],[3]]);eq(A.lot(s),-22+0+22+5);eq(A.lot(take(s,0,0)),10+0+22+5);
});

test('Pagan: four upright Pages, off the reels, Lot 4, half of the other 62 inverted',()=>{
  for(let i=0;i<200;i++){const s=A.newRun({coins:2,seed:i,rules:{pagan:true}});eq(pl(s),[20,4]);eq(s.lot.map(x=>x[0].id),['daggers-1','rods-1','cups-1','coins-1']);
    const r=A.onReels(s);eq([r.length,r.filter(x=>x.inv).length,r.some(x=>x.name==='Page')],[62,31,false])}
});
test('Pagan: only the suit of the Page, plus Arcana, the Bard and the Lass as always; the Page never hangs',()=>{
  const s=hand({pagan:true},{lot:[[D(1)],[R(1)],[C(1)],[P(1),P(10),P(10),P(2)]],table:[R(9),C(3,1),N('Bard'),N('Lass')]});
  eq([0,1,2,3].map(k=>legal(s,k)),[[1],[2],[0,1],[3]]);
  eq(legal({...s,table:[N('Seer'),N('Father'),null,null]},0),[3]);eq(legal({...s,table:[N('Seer'),N('Father'),null,null]},1),[0,1,2,3]);   // Arcana as always: a bare Page adds up to 1
  eq(A.moves(s).filter(m=>m.type==='hang').map(m=>m.space),[3]);
  let t=take(s,0,1);eq(A.lot(t),13);t=hang(t,1);eq([names(t.lot[1]),A.lot(t)],[['Page'],14]);
});
test('Pagan: any card of the suit seeds the bare Page, then it sorts down as always',()=>{
  const s=hand({pagan:true},{lot:[[D(1)],[R(1)],[C(1)],[P(1)]],table:[D(10),D(9),D(10,1),D(0)]});
  eq([0,1,2,3].map(k=>legal(s,k)),[[0],[0],[0],[0]]);
  const t=take(s,1,0);eq([legal(t,0),legal(t,2),legal(t,3)],[[],[],[0]]);eq(A.lot(t),12);eq(A.lot(take(s,2,0)),-7);
  eq(legal(hand({},{lot:L([D(1)]),table:[D(10),D(0),null,null]}),0),[1,2,3]);   // without Pagan a claimed Page is just a 1
});
test('Pagan with Hanging the Sort: everything above the Page hangs',()=>{
  const s=hang(hand({pagan:true,hangSort:true},{lot:[[D(1),D(9),D(4)],[R(1)],[C(1)],[P(1)]]}),0);
  eq([names(s.lot[0]),names(A.onHook(s.gallows[0])),A.lot(s)],[['Page'],['9','4'],8]);
});

test('Bleeding Hands: a dropped card counts in the Pot and is out of the run',()=>{
  let s=hand({bleedingHands:true},{lot:L([C(9)])});const n=A.onReels(s).length;s=next(hang(s,0));
  eq([pl(s),names(s.discard),A.onReels(s).length,s.gallows.length],[[29,0],['9'],n,0]);
  const off=next(hang(hand({},{lot:L([C(9)])}),0));eq([off.discard.length,A.onReels(off).length],[0,n+1]);
});

test('Crosswife: she is righted on the Bard, or by the Bard joining her, not on Cups',()=>{
  const s=hand({crosswife:true},{lot:L([D(5),N('Bard')],[C(11),P(11)]),table:[N('Lass',1),null,null,null]});
  eq(A.lot(take(s,0,0)),33);eq(A.lot(take(s,0,1)),-22);
  eq(A.lot(take({...s,rules:{...s.rules,crosswife:false}},0,0)),-11);
  const h=hand({crosswife:true},{lot:[[C(11),P(11),N('Lass',1)],[],[C(4)],[D(6)]],table:[N('Bard'),null,null,null]});
  eq(legal(h,0),[0,1,3]);const j=take(h,0,0);eq([names(j.lot[0]),A.lot(j)],[['11','11','Bard','Lass'],32]);
  eq(legal({...h,rules:{...h.rules,crosswife:false}},0),[1,3]);
  eq(legal({...h,lot:[[C(11),P(11),N('Lass')],[C(1)],[C(4)],[C(6)]]},0),[]);   // upright, she doesn't need him
});
test('Crosswife: hanging the Groom inverts her, hanging her does not; with Hanging the Sort both go and she turns',()=>{
  const o={lot:L([D(5),N('Bard'),N('Lass')],[C(9)])},s=hand({crosswife:true},o);
  eq(A.moves(hand({},o)).filter(m=>m.groom),[]);
  let t=hang(s,0,{groom:true});eq([A.lot(t),names(t.gallows),names(t.lot[0]),A.called(t.lot[0][1],t.lot[0])],[-13,['Bard'],['5','Lass'],'Cross Wife']);
  t=hang(s,0);eq([A.lot(t),t.gallows[0].inv],[31,false]);
  t=hang(hand({crosswife:true,hangSort:true},o),0);eq([A.lot(t),t.lot[0].length,t.gallows[0].under.length],[-13,0,2]);
  eq(A.lot(hang(hand({hangSort:true},o),0)),31);
});

test('Blind Bitch: face down, worth 7, not claimable; turned over it is itself',()=>{
  let s=A.newRun({coins:2,seed:5,rules:{blindBitch:true}});s=A.apply(s,{type:'draw'});ok(s.table.every(x=>x.down));
  eq(A.moves(s).map(m=>m.type),['pass','flip','flip','flip','flip']);eq(pl(done(s)),[48,0]);
  const f=A.apply(s,{type:'flip',card:2}),v=A.value(f.table[2]);eq(f.table[2],s.reels[2].places[s.reels[2].at]);
  eq(done(f).pot,41+v);no(()=>A.apply(f,{type:'flip',card:2}));
  ok(A.onReels(done(f)).every(x=>!('down' in x)));
  const again=A.apply(done(f),{type:'draw'});ok(again.table.every(x=>x.down));
});
test('Blind Bitch: one flip a pull is one number',()=>{
  let s=A.newRun({coins:2,seed:5,rules:{blindBitch:true,flipsPerDraw:1}});s=A.apply(s,{type:'draw'});s=A.apply(s,{type:'flip',card:0});
  eq(A.moves(s).filter(m=>m.type==='flip'),[]);s=A.apply(done(s),{type:'draw'});eq(A.moves(s).filter(m=>m.type==='flip').length,4);
});

test('Peasants: out of the Pot while it hangs, and back when it drops',()=>{
  const s=hand({peasants:true},{lot:L([C(10)],[D(4,1)])});let t=hang(s,0);eq(pl(t),[10,6]);
  eq(A.afterGallows(t),{pot:20,lot:-4,bankrupt:false});eq(pl(next(t)),[20,-4]);
  t=hang(s,1);eq(pl(t),[24,6]);eq(pl(next(t)),[20,10]);                     // an inverted one works the other way
  const two=hang(hand({peasants:true,peasantsReturn:2},{lot:L([C(10)])}),0);eq([A.afterGallows(two).pot,next(two).pot],[30,30]);
});
test('Peasants: a hanging that would leave nothing in the Pot is not allowed',()=>{
  const m=p=>A.moves(hand({peasants:true},{pot:p,lot:L([C(10)])})).filter(m=>m.type==='hang').length;eq([m(9),m(10),m(11)],[0,0,1]);
});

test('Strange Bedfellows: Mistress, Ferryman, Mercenary add the card they sit on, minus included',()=>{
  const b={bedfellows:true};
  for(const n of ['Mistress','Ferryman','Mercenary']){const s=hand(b,{lot:L([D(10)],[C(8,1)]),table:[N(n),null,null,null]});eq(A.lot(take(s,0,0)),16-8);eq(A.lot(take(s,0,1)),10-2)}
  const s=hand(b,{lot:L([D(10)]),table:[N('Mistress',1),N('Beast'),null,null]});eq(A.lot(take(s,0,0)),4);eq(A.lot(take(s,1,0)),6);
  eq(A.lot(take({...s,rules:{...s.rules,bedfellows:false}},0,0)),-6);
  const h=hang(hand(b,{lot:L([D(10),N('Mistress')])}),0);eq(A.lot(h),16);eq(next(h).pot,26);        // hung alone she is 6, the 10 counts again
});
test('Strange Bedfellows with Orthodox: she adds the Arcana under her',()=>{
  const s=hand({bedfellows:true,orthodox:true},{lot:L([D(11),R(9),N('Judge')]),table:[N('Mistress'),D(5),null,null]});
  const t=take(s,0,0);eq(A.lot(t),26);eq(A.lot(take(t,1,0)),5);
});

test('Hanging the Sort: one hook, still worth its top card, the bottom card drops each round, the hook is free after the last',()=>{
  let s=hand({hangSort:true},{lot:L([C(10),P(6),C(3)],[D(9)])});s=hang(s,0,{hook:2});eq([pl(s),s.lot[0].length],[[20,12],0]);
  eq(A.afterGallows(s),{pot:30,lot:12,bankrupt:false});
  s=next(s);eq([pl(s),s.gallows[0].hook,names(A.onHook(s.gallows[0]))],[[30,12],2,['6','3']]);
  const k=A.onReels(s).find(x=>x.id==='cups-10');eq(k.reel,2);
  s=hang(s,1,{hook:2});eq(s.gallows[1].hook,0);                             // hook 2 is busy
  s=next(s);eq(pl(s),[45,3]);s=next(s);eq([pl(s),s.gallows.length],[[48,0],0]);
  ok(A.onReels(s).every(x=>!('under' in x)&&!('hook' in x)));
});
test('Hanging the Sort: Mistress and Ogre lose what drops from under them',()=>{
  let s=hang(hand({hangSort:true,bedfellows:true},{lot:L([D(10),N('Mistress')])}),0);eq(A.lot(s),16);eq(A.afterGallows(s).lot,6);s=next(s);eq(pl(s),[30,6]);
  s=hang(hand({hangSort:true,...OGRE},{lot:L([D(10),R(8),N('Beast')])}),0);eq(A.lot(s),10);s=next(s);eq(pl(s),[30,8]);s=next(s);eq(pl(s),[38,6]);
});
test('Hanging the Sort with Peasants: every hanging card is out of the Pot until it drops',()=>{
  let s=hand({hangSort:true,peasants:true},{pot:30,lot:L([C(10),P(6),C(3)])});s=hang(s,0);eq(pl(s),[11,3]);
  s=next(s);eq(pl(s),[21,3]);s=next(s);eq(s.pot,27);s=next(s);eq(pl(s),[30,0]);
});
test('Hanging the Sort with Bleeding Hands: only what has dropped is out',()=>{
  let s=next(hang(hand({hangSort:true,bleedingHands:true},{lot:L([C(10),P(6)])}),0));eq([names(s.discard),names(s.gallows)],[['10'],['6']]);s=next(s);eq(names(s.discard),['10','6']);
});

test('Ogre: the highest value in his sort, and each spin the card under him hangs',()=>{
  const s=hand(OGRE,{pot:40,lot:L([D(10),R(8)]),table:[N('Beast'),N('Beast',1),null,null]});
  eq(A.lot(take(s,1,0)),-10);let t=take(s,0,0);eq(A.lot(t),10);
  t={...t,phase:'draw',draw:1,table:[]};t=A.apply(t,{type:'draw'});eq([names(t.lot[0]),names(t.gallows),A.lot(t),t.pot],[['10','Beast'],['8'],18,40]);
  t={...t,phase:'draw',table:[]};t=A.apply(t,{type:'draw'});eq([names(t.lot[0]),t.gallows.map(x=>x.hook),A.lot(t)],[['Beast'],[0,1],24]);   // 6 + 10 + 8
  t={...t,phase:'draw',table:[]};eq(A.apply(t,{type:'draw'}).gallows.length,2);                                                                // nothing left under him
  eq(A.worth([D(9,1),N('Beast')],s.rules),6);eq(A.worth([D(9,1),N('Beast')]),6);
});
test('Ogre: a full Gallows, a Pagan Page, or an empty Pot under Peasants stop him; covered, he sleeps',()=>{
  const go=(rules,o)=>{const s=A.apply(hand({...OGRE,...rules},{phase:'draw',...o}),{type:'draw'});return[names(s.lot[0]),s.gallows.length]};
  eq(go({},{lot:L([D(10),N('Beast')]),gallows:[0,1,2,3].map(hook=>({...C(2),hook}))}),[['10','Beast'],4]);
  eq(go({pagan:true},{lot:L([D(1),N('Beast')])}),[['Page','Beast'],0]);
  eq(go({peasants:true},{pot:10,lot:L([D(10),N('Beast')])}),[['10','Beast'],0]);
  eq(go({orthodox:true},{lot:L([D(10),N('Beast'),D(4)])}),[['10','Beast','4'],0]);
});
test('The Beast is not the Ogre: a plain 6, and the Ogre rule does nothing until he is named',()=>{
  eq(A.RULES.ogreName,'');const s=hand({ogre:true},{pot:40,lot:L([D(10),R(8)]),table:[N('Beast'),N('Beast',1),null,null]});
  eq(A.lot(take(s,1,0)),-6);let t=take(s,0,0);eq(A.lot(t),6);t=A.apply({...t,phase:'draw',table:[]},{type:'draw'});eq([names(t.lot[0]),t.gallows.length],[['10','8','Beast'],0]);
});

test('Paragon: the four go in an empty space; other Arcana do not',()=>{
  const four=['Muse','Witch','Warlock','Judge'].map(n=>N(n)),s=hand({paragon:true},{table:four,lot:L([D(5)])});
  for(const k of [0,1,2,3])eq(legal(s,k),[1,2,3]);eq(legal({...s,rules:A.RULES},0),[]);
  eq(legal({...s,table:[N('Seer'),null,null,null]},0),[]);const t=take(s,3,1);eq(A.lot(t),25);
  eq(legal({...t,table:[R(9),C(9),null,null]},0),[2,3]);                    // closed without Orthodox
});
test('Paragon with Orthodox: she starts a sort of her side; with Pagan: her own bare Page will do',()=>{
  const s=hand({paragon:true,orthodox:true},{table:[C(9),P(9),D(9),null],lot:[[N('Muse')],[N('Judge')],[D(2)],[D(2)]]});eq([0,1,2].map(k=>legal(s,k)),[[0],[0],[1]]);
  const p=hand({paragon:true,pagan:true},{lot:[[D(1)],[R(1)],[C(1)],[P(1)]],table:['Muse','Witch','Warlock','Judge'].map(n=>N(n))});eq([0,1,2,3].map(k=>legal(p,k)),[[2],[3],[0],[1]]);
});
