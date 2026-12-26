// The new rules with the animation on: face-down reels while they turn, the Ogre's message, a hung sort dropping one card. node coffin-spin.js [page.html]
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 14'],viewport:{width:390,height:664},deviceScaleFactor:1}),p=await c.newPage();let bad=0;const ok=(t,v,x)=>{if(!v){bad++;console.log('WRONG',t,JSON.stringify(x))}};p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
await p.goto('file://'+require('path').resolve(process.argv[2]||__dirname+'/../out/tempting-fortune-prototype.html'));const T=s=>p.tap(`[data-slot="${s}"]`,{timeout:4000}),E=(f,x)=>p.evaluate(f,x),rest=()=>p.waitForFunction(()=>!document.querySelector('.rolling'),null,{timeout:12000});
for(const s of ['splash.skip','welcome.continue','starter.claim','howto.skip','main.play'])await T(s);
await E(()=>{NAKED.save.settings.machineTalk=false;NAKED.save.booth.have=['blindBitch','ogre','hangSort'];NAKED.save.coffin.slots=['blindBitch','ogre','hangSort',null,null];NAKED.render()});
await T('cabinet.spin');await p.waitForTimeout(4800);await p.screenshot({path:'spin-blind-slow.png'});await rest();await p.waitForTimeout(100);await p.screenshot({path:'spin-blind-stop.png'});
ok('stops face down',await E(()=>g.s.table.every(c=>c.down)&&!document.querySelector('.tf-lane.mj')));
await E(()=>{const D=Abiit.deck(),C=id=>({...D.find(x=>x.id==id),reel:0,place:0,inv:false}),s=g.s;s.lot=[['daggers-10','rods-8','arcana-beast'].map(C),[C('cups-10'),C('coins-6')],[C('rods-11')],[C('cups-11')]];s.pot=20;NAKED.render()});
await T('cabinet.spin');await p.waitForTimeout(400);if(await E(()=>g.spin==1))await T('cabinet.spin');await p.waitForTimeout(300);await rest();
const seen=new Set();for(let i=0;i<40;i++){seen.add(await p.textContent('.tf-msg'));await p.waitForTimeout(100)}
ok('the Ogre is announced',[...seen].some(x=>/Ogre/i.test(x)),[...seen]);ok('and hung the 8',await E(()=>g.s.gallows.map(c=>c.id).join()=='rods-8'));
await T('cabinet.card.spread-2');await p.locator('.tf-hook.target').first().tap();await E(()=>{g.s.phase='roundEnd';g.s.table=[];g.reels.forEach(r=>{r.went='pot'});g.s.draw=4;g.s.pot=20;NAKED.render()});await p.waitForTimeout(400);await T('cabinet.spin');await p.waitForTimeout(900);
ok('one card of the sort dropped, its hook stays',await E(()=>g.s.round==2&&g.s.gallows.length==1&&g.s.gallows[0].id=='coins-6'&&g.s.pot==38&&document.querySelectorAll('.tf-hook .face').length==1),await E(()=>[g.s.round,g.s.pot,g.s.gallows]));
await b.close();console.log(bad?'FAILED':'spin with the new rules all right');process.exit(bad?1:0)})().catch(e=>{console.log('STOPPED',e.message.slice(0,500));process.exit(1)});
