// Pictures of the main moments, for looking at. args: width height cab|flat [out folder]
const {chromium,devices}=require('playwright');const [w,h]=process.argv.slice(2,4).map(Number),flat=process.argv[4]=='flat',out=process.argv[5]||'.';process.env.SEED=process.env.SEED||5;
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 14'],viewport:{width:w,height:h},deviceScaleFactor:2,reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.stack));await p.addInitScript(require('./seed.js'));
await p.goto('file://'+require('path').resolve(process.env.PAGE||__dirname+'/../out/tempting-fortune-prototype.html'));const T=s=>p.click(`[data-slot="${s}"]`,{timeout:3000}),shot=n=>p.screenshot({path:`${out}/look-${n}-${w}${flat?'t':''}.png`});
for(const s of ['splash.skip','welcome.continue','starter.claim','howto.skip','main.play'])await T(s);if(flat)await p.evaluate(()=>{NAKED.save.settings.tableView=true;NAKED.render()});
await p.waitForFunction(()=>NAKED.steady).then(()=>T('cabinet.spin'));await shot('1-drawn');
await p.evaluate(()=>{const C=(suit,size,inv,name)=>({id:suit+'-'+(suit=='arcana'?name.toLowerCase():size),suit,size,inv:!!inv,name:name||String(size)}),s=g.s;
 s.lot=[[C('daggers',10),C('rods',9)],[C('cups',11,0,'Page')],[C('coins',7,1)],[]];s.gallows=[C('rods',4,1)];g.hooks=[null,'rods-4',null,null];s.round=2;s.draw=2;s.pot=24;s.phase='claim';s.table=[C('daggers',6,1),C('arcana',10,0,'Seer'),C('cups',8),C('arcana',6,0,'Mercenary')];g.reels=s.table.map(c=>({c,went:''}));g.spin=6;NAKED.render()});
await shot('2-table');await T('cabinet.card.reel-2-1');await shot('3-touched');await T('cabinet.card.reel-2-2');await shot('4-arcana');await T('cabinet.place.spread-1');await shot('5-claimed');
await p.evaluate(()=>{g.s.phase='draw';g.s.table=[];NAKED.render()});await T('cabinet.card.spread-2');await shot('6-hang');await T('cabinet.wallet');await T('wallet.coffin');await shot('7-coffin');await b.close()})()
