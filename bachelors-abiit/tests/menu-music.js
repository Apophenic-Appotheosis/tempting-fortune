// Aush's theme on the menus: starts at the first tap, stops in the game, comes back on the way out.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--autoplay-policy=document-user-activation-required']});const p=await b.newPage({viewport:{width:390,height:844}});let bad=0;const say=(t,v)=>{console.log(v?'ok ':'BAD',t);if(!v)bad++},at=()=>p.evaluate(()=>TFSound.musicAt()),scr=()=>p.evaluate(()=>document.body.dataset.currentScreen),on=()=>p.waitForFunction(()=>TFSound.musicAt()>0,null,{timeout:25000}).then(()=>true,()=>false);
p.on('pageerror',e=>say('no error: '+e.message,false));const url='file://'+require('path').resolve(process.env.PAGE||__dirname+'/../out/tempting-fortune-prototype.html');
await p.goto(url);await p.click('[data-slot="splash.skip"]');await p.waitForSelector('[data-slot="welcome.continue"]');await p.evaluate(()=>{NAKED.save.firstRunDone=true;NAKED.setTocens(20)});await p.reload();
await p.waitForTimeout(2500);say('opening screen stays until a tap, silent',await scr()=='splash'&&await at()===null);await p.mouse.click(200,700);say('tap: the theme starts',await on());say('on the main menu',await scr()=='mainMenu');
await p.click('[data-slot="main.play"]');await p.waitForTimeout(2800);say('off in the game',await at()===null&&await scr()=='cabinet');
await p.click('[data-slot="cabinet.menu"]');await p.click('[data-slot="pause.mainMenu"]');say('back on the main menu: the theme starts again',await on()&&await scr()=='mainMenu');
console.log(bad?bad+' BAD':'all right');await b.close();process.exit(bad?1:0)})()
