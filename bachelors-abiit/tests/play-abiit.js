// Plays the new rules by touch: random taps and drags. Before every move it reads the preview on screen, then checks the board shows exactly that.
// args: width height cab|flat seed [seconds] [card|cardoff|off|rule,rule,...]   (card: five Coffin rules picked by the seed. cardoff: the same with inversions off)      PAGE=/path/file.html tests another build
const {chromium,devices}=require('playwright');const [w,h]=process.argv.slice(2,4).map(Number),flat=process.argv[4]=='flat',seed=+process.argv[5]||1,secs=+process.argv[6]||35,mode=process.argv[7]||'',ALL=['lowPage','orthodox','pagan','bleedingHands','crosswife','blindBitch','peasants','bedfellows','hangSort','ogre','paragon'];process.env.SEED=seed;
let a=seed*7919;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=x=>x[Math.floor(rnd()*x.length)];
const vars=/^card/.test(mode)?ALL.map(k=>[rnd(),k]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(x=>x[1]):mode&&mode!='off'?mode.split(','):null;
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 14'],viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce'}),p=await c.newPage(),errs=[],bad=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join(' ')));
await p.addInitScript(require('./seed.js'));await p.goto('file://'+require('path').resolve(process.env.PAGE||__dirname+'/../out/tempting-fortune-prototype.html'));
const E=(f,x)=>p.evaluate(f,x),T=s=>p.tap(s[0]!='['?`[data-slot="${s}"]`:s,{timeout:2500}),cdp=await c.newCDPSession(p);
for(const s of ['splash.skip','welcome.continue','starter.claim','howto.skip','main.play'])await T(s);
await E(([f,v,o])=>{NAKED.save.settings.tableView=f;NAKED.save.settings.machineTalk=false;if(v)NAKED.save.booth.have=NAKED.save.coffin.slots=v;if(o)NAKED.save.coffin.inversions=false;NAKED.render()},[flat,vars,/off$/.test(mode)]);
const see=()=>E(()=>{const q=s=>document.querySelector(s),n=s=>+q(s+' b').textContent,off=[];
 for(const e of document.querySelectorAll('.tfc button,.tfc .plate,.tfc .to,.tf-tally > *,.tb-chip span,.tf-msg > :not(.crawl)')){if(e.closest('.sheet')||e.classList.contains('shaft'))continue;const t=e.getBoundingClientRect();if(t.width&&(t.left<-3||t.right>innerWidth+3||t.top<-3||t.bottom>innerHeight+3))off.push((e.dataset.slot||e.className||e.textContent)+Math.round(t.right)+','+Math.round(t.bottom))}
 const ta=q('.tf-tally');if(ta&&ta.scrollWidth>ta.clientWidth+1)off.push('tally '+ta.textContent);
 for(const e of document.querySelectorAll('.tb-chip span'))if(e.offsetWidth>e.parentElement.clientWidth+1)off.push('chip '+e.textContent);
 if(g.s)document.querySelectorAll('.tf-seat').forEach((e,i)=>{const t=e.querySelector('.plate');if(t&&+t.textContent.match(/-?\d+$/)[0]!==Abiit.worth(g.s.lot[i],g.s.rules))off.push('plate '+t.textContent)});
 if(g.s)document.querySelectorAll('.tf-hook').forEach((e,i)=>{const t=e.querySelector('.plate'),c=g.s.gallows.find(c=>c.hook===i);if(!!t!==!!c||c&&+t.textContent!==Abiit.worth(Abiit.onHook(c),g.s.rules))off.push('hook '+i)});
 const pr=NAKED.preview();
 return{live:g.live,how:g.how,pot:n('[data-slot="cabinet.pot"]'),lot:n('[data-slot="cabinet.lot"]'),rp:g.s?g.s.pot:null,rl:g.s?Abiit.lot(g.s):null,pre:pr&&{pot:pr.pot,lot:pr.lot,dead:pr.dead},moves:g.live?Abiit.moves(g.s):[],phase:g.s&&g.s.phase,left:g.s&&g.s.phase=='claim'?g.s.table.filter(Boolean).map(c=>c.down?7:c.inv?-c.size:c.size):[],down:g.s?g.s.table.map(c=>!!(c&&c.down)):[],none:g.s&&g.s.table.every(Boolean),sel:NAKED.sel,hooks:g.hooks.filter(Boolean).length,gal:g.s?g.s.gallows.length:0,round:g.s&&g.s.round,spin:g.spin,paid:g.paid,stake:g.stake,
  tags:[...document.querySelectorAll('.tf-seat')].map(x=>x.querySelector('.to')?x.querySelector('.to').textContent:null),bar:q('.tf-msg').textContent,coins:held(0),off,cash:!q('[data-slot="cabinet.cashOut"]')?.disabled}});
const centre=async s=>{const r=await p.locator(s).first().boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
const drag=async(s1,s2)=>{const[x,y]=await centre(s1),[u,v]=await centre(s2);const t=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type=='touchEnd'?[]:[{x,y}]});await t('touchStart',x,y);for(let i=1;i<=5;i++){await t('touchMove',x+(u-x)*i/5,y+(v-y)*i/5);await p.waitForTimeout(25)}await p.waitForTimeout(80);await t('touchEnd');await p.waitForTimeout(60)};
const n={runs:0,claims:0,most:0,all4:0,drags:0,hangs:0,done:0,cash:0,cashMid:0,warned:0,refused:0,ends:{},far:0};const wrong=(why,x)=>bad.push(why+' '+JSON.stringify(x).slice(0,400));const T0=Date.now();
const reels=i=>`[data-slot="cabinet.card.reel-2-${i+1}"]`,seat=i=>`[data-card-slot="spread-${i+1}"]`;
while(Date.now()-T0<secs*1000&&bad.length<6&&!errs.length){
 let s=await see();if(s.off.length)wrong('off screen',s.off);
 if(s.rp!==null&&!s.pre&&(s.live&&(s.pot!==s.rp||s.lot!==s.rl)))wrong('meters',s);if(s.pre&&(s.pot!==s.pre.pot||s.lot!==s.pre.lot))wrong('preview meters',s);if(s.live&&s.hooks!==s.gal)wrong('gallows',s);
 // still claiming: the numbers shown are the Pot with everything left in it, added up here
 if(s.live&&s.phase=='claim'&&!s.sel&&(s.pot!==s.rp+s.left.reduce((a,b)=>a+b,0)||s.lot!==s.rl))wrong('stop-now numbers',s);
 if(!s.live){if(s.how)n.ends[s.how]=(n.ends[s.how]||0)+1;n.far=Math.max(n.far,s.round||0);await E(()=>{NAKED.setTocens(20);NAKED.save.lossRun=0});await p.waitForTimeout(620);const again=await p.$('[data-slot="cabinet.again"]');await T(again?'cabinet.again':'cabinet.spin');n.runs++;const t=await see();if(!t.live||t.coins!==20-t.stake)wrong('start',t);continue}
 const fl=s.moves.filter(m=>m.type=='flip');if(fl.length&&rnd()<.75){const m=pick(fl);await T(reels(m.card));const t=await see();n.flips=(n.flips||0)+1;if(t.down[m.card]||t.down.filter(Boolean).length!==s.down.filter(Boolean).length-1||t.rp!==s.rp)wrong('flip',{s,t});continue}
 const cl=s.moves.filter(m=>m.type=='claim'),hg=s.moves.filter(m=>m.type=='hang'),can=t=>s.moves.some(m=>m.type==t);
 const after=async(want,what)=>{const t=await see();if(t.live&&(t.rp!==want[0]||t.rl!==want[1])||(!t.live&&t.rp!==want[0]))wrong(what,{want,s,t});return t};
 if(hg.length&&s.gal<4&&rnd()<(cl.length?.12:.6)){const m=pick(hg);await T(`[data-slot="cabinet.card.spread-${m.space+1}"]`);const t=await see();const hooks=await p.$$('.tf-hook.target');if(hooks.length!==4-s.gal)wrong('gallows lit',t);if(m.groom){n.him=(n.him||0)+1;await T('cabinet.takeHim')}
  if(!m.groom&&rnd()<.4){await T('cabinet.help');await T('nav.back')}
  const want=await E(m=>{const a=Abiit.apply(g.s,m);return[a.pot,Abiit.lot(a)]},m);const k=Math.floor(rnd()*(4-s.gal));if(m.groom||rnd()<.5)await p.locator('.tf-hook.target').nth(k).tap();else{n.drags++;const id=await p.locator('.tf-hook.target').nth(k).getAttribute('data-card-slot');await drag(`[data-slot="cabinet.card.spread-${m.space+1}"]`,`[data-card-slot="${id}"]`)}
  n.hangs++;const v=await after(want,'hang');if(v.gal!==s.gal+1)wrong('hang count',v);continue}
 if(cl.length&&rnd()<.8){const m=await E(ms=>{let r=ms.map(m=>[m,Abiit.apply(Abiit.apply(g.s,m),{type:'pass'})]).filter(x=>x[1].phase!='over');r.sort((a,b)=>(Abiit.lot(b[1])-b[1].pot)-(Abiit.lot(a[1])-a[1].pot));return r.length&&Math.random()<.8?r[0][0]:null},cl)||pick(cl);
  const dragIt=rnd()<.35,occupied=(await see()).tags;let t;
  if(!dragIt){await T(reels(m.card));t=await see();const fit=cl.filter(x=>x.card==m.card).map(x=>x.space);if(t.tags.some((x,i)=>!!x!==fit.includes(i)))wrong('lit spaces',{fit,t})}
  const tag=dragIt?null:t.tags[m.space],x=await E(m=>{const a=Abiit.apply(g.s,m),b=Abiit.apply(a,{type:'pass'});return[a.pot,Abiit.lot(a),b.pot+'/'+Abiit.lot(b),b.phase=='over'&&b.result.how!='hitched']},m);
  if(tag&&tag!==x[2])wrong('tag',{tag,x});if(tag&&x[3]!==await E(i=>document.querySelectorAll('.tf-seat')[i].querySelector('.to').classList.contains('dead'),m.space))wrong('red tag',{tag,x});
  if(dragIt){n.drags++;await drag(reels(m.card),seat(m.space))}else await T(seat(m.space));
  n.claims++;t=await after([x[0],x[1]],'claim');if(!t.live||t.phase!='claim'||t.left.length!==s.left.length-1)wrong('claiming goes on',t);n.most=Math.max(n.most,4-t.left.length);if(!t.left.length)n.all4++;
  if(rnd()<.05){await p.reload();for(const s of ['splash.skip','main.play'])await T(s);const r=await see();if(r.live!==(await E(()=>g.live)))wrong('reload',r)}continue}
 if(can('pass')){const u=await E(()=>{const a=Abiit.apply(g.s,{type:'pass'}),d=a.phase=='draw'?Abiit.apply(a,{type:'draw'}):a;return{pot:a.pot,lot:Abiit.lot(a),pot2:d.pot,lot2:Abiit.lot(d),over:a.phase=='over',end:a.phase=='roundEnd',dead:a.phase=='over'&&a.result.how!='hitched',cash:Abiit.moves(a).some(m=>m.type=='settle')}});
  if(s.cash!==u.cash)wrong('cash button while claiming',{s,u});
  if(u.cash&&rnd()<.2){const pay=Math.floor(u.pot/10);await T('cabinet.cashOut');const t=await see();n.cash++;n.cashMid++;if(t.live||t.rp!==u.pot||t.paid!==pay||t.coins!==20-s.stake+pay)wrong('cash out while claiming',{s,u,t});continue}
  const i=Math.floor(rnd()*4);if(s.none&&!s.down[i]&&rnd()<.3){await T(reels(i));const t=await see();if(!cl.length&&t.tags.some(Boolean))wrong('should not fit',t);n.refused++}
  await p.waitForTimeout(360);await T('cabinet.spin');n.done++;let t=await see();
  if(u.dead||s.none){n.warned++;if(!t.live||t.rp!==s.rp||!/again/i.test(t.bar)||u.dead!==/lose|bankrupt/i.test(t.bar))wrong('no warning',t);await p.waitForTimeout(360);await T('cabinet.spin');t=await see()}
  if(t.rp!==u.pot2||t.rl!==u.lot2||t.live===u.over)wrong('done',{s,u,t});if(!u.over&&(t.spin!==s.spin+(u.end?0:1)||t.phase!==(u.end?'roundEnd':'claim')))wrong('after done',{s,u,t});continue}
 if(s.cash!==can('settle'))wrong('cash button',s);
 if(can('settle')&&(rnd()<.25||!can('draw')&&!can('next'))){const pay=Math.floor(s.rp/10);await T('cabinet.cashOut');const t=await see();n.cash++;if(t.live||t.paid!==pay||t.coins!==20-s.stake+pay)wrong('cash out',{s,t});continue}
 const fall=can('next')?await E(()=>{let a=Abiit.apply(g.s,{type:'next'});const f=Abiit.afterGallows(g.s);if(!g.s.gallows.length)a=Abiit.apply(a,{type:'draw'});return{pot:a.pot,lot:Abiit.lot(a),bankrupt:f.bankrupt}}):null;await p.waitForTimeout(360);await T('cabinet.spin');
 if(fall&&fall.bankrupt){n.warned++;const t=await see();if(!t.live||!/again/i.test(t.bar))wrong('no gallows warning',t);await p.waitForTimeout(360);await T('cabinet.spin')}
 const t=await see();if(fall&&(t.rp!==fall.pot||t.rl!==fall.lot))wrong('next round',{fall,t});if(!fall&&t.spin!==s.spin+1)wrong('spin',{s,t});
}
console.log(w,h,flat?'table':'cabinet',(vars||[mode]).join('+')+(/off$/.test(mode)?' no inversions':''),JSON.stringify(n),bad.length?'WRONG '+bad.join('\n'):'all matched','| errors',errs.length,errs.slice(0,2));await p.screenshot({path:`play-${w}x${h}${flat?'t':''}.png`});await b.close();process.exit(bad.length||errs.length?1:0)})().catch(e=>{console.log('STOPPED',w,h,flat,e.message.slice(0,500));process.exit(1)});
