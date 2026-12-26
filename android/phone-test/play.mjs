// Plays the installed app on a connected phone or emulator, by real touches, with the network off.
// node play.mjs path/to/app.apk [pictures folder]
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const [apk, out = 'phone-pictures'] = process.argv.slice(2), APP = 'com.apophenic.temptingfortune'
const adb = (...a) => execFileSync('adb', a, {encoding: 'utf8', timeout: 90000, maxBuffer: 5e7, stdio: ['ignore', 'pipe', 'pipe']})
const sh = c => adb('shell', c), wait = ms => new Promise(r => setTimeout(r, ms))
fs.mkdirSync(out, {recursive: true})
let shots = 0, bad = 0
const shot = n => {   // pictures are only for looking at: a slow emulator may miss one
  try { fs.writeFileSync(`${out}/${++shots}-${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], {maxBuffer: 5e7, timeout: 25000})) } catch { console.log('no picture of', n) }
}
const check = (name, ok, got) => { if (!ok) bad++; console.log(ok ? 'ok   ' : 'WRONG', name, ok && got === undefined ? '' : JSON.stringify(got ?? null)) }

async function js(expression) {
  const pid = sh(`pidof ${APP} || true`).trim()
  if (!pid) throw Error('the app is not running')
  adb('forward', 'tcp:9333', 'localabstract:webview_devtools_remote_' + pid)   // by number, so a closed app is never asked
  const page = (await (await fetch('http://127.0.0.1:9333/json', {signal: AbortSignal.timeout(8000), headers: {connection: 'close'}})).json()).find(p => p.type === 'page')
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  try {
    return await new Promise((yes, no) => {
      setTimeout(() => no(Error('no answer from the page')), 20000).unref()
      ws.onopen = () => ws.send(JSON.stringify({id: 1, method: 'Runtime.evaluate', params: {expression, awaitPromise: true, returnByValue: true}}))
      ws.onmessage = m => { const r = JSON.parse(m.data).result; r?.exceptionDetails ? no(Error(r.exceptionDetails.exception?.description)) : yes(r?.result?.value) }
      ws.onerror = () => no(Error('lost the page'))
    })
  } finally { ws.close() }
}
async function until(expression, ms = 40000) {
  for (const end = Date.now() + ms; ;) {
    try { const v = await js(expression); if (v) return v } catch (e) { if (Date.now() > end) throw e }
    if (Date.now() > end) throw Error('never happened: ' + expression)
    await wait(500)
  }
}
// Where an element is, in the phone's own pixels
const place = s => until(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return null;const r=e.getBoundingClientRect(),d=devicePixelRatio;return r.width?{x:Math.round((r.x+r.width/2)*d),y:Math.round((r.y+r.height/2)*d),h:Math.round(r.height*d)}:null})()`)
const tap = async slot => { const p = await place(`[data-slot="${slot}"]`); sh(`input tap ${p.x} ${p.y}`); await wait(700) }
const path = () => js(`document.querySelector('#path').textContent.replace('Path: ','')`)
const run = `JSON.stringify({live:g.live,pot:g.s&&g.s.pot,spins:g.spin,table:g.s&&g.s.table.map(c=>c&&c.id||c&&c.size)})`
const back = async () => { sh('input keyevent 4'); await wait(1200) }
const front = () => /ResumedActivity.*temptingfortune/.test(sh('dumpsys activity activities | grep ResumedActivity'))
const open = () => sh(`am start -W -n ${APP}/.MainActivity`)

try {
  adb('install', '-r', apk)
  sh('cmd connectivity airplane-mode enable; settings put secure immersive_mode_confirmations confirmed; settings put system accelerometer_rotation 0; settings put system user_rotation 0; logcat -c')
  open()
  await until(`!!document.querySelector('[data-slot="splash.skip"]')`)
  console.log('web engine', await js('navigator.userAgent.match(/Chrome.[0-9.]+/)[0]'), 'page', await js('innerWidth+"x"+innerHeight'), 'phone', sh('wm size').trim())
  const size = sh('wm size').match(/(\d+)x(\d+)/).slice(1).map(Number)
  const full = await js('[innerWidth*devicePixelRatio,innerHeight*devicePixelRatio].map(Math.round)')
  check('fills the whole screen', Math.abs(full[0] - size[0]) < 4 && Math.abs(full[1] - size[1]) < 4, full)
  await js(`(()=>{const f=AudioContext.prototype.createGain;AudioContext.prototype.createGain=function(){window.heard=this;return f.call(this)}})()`)
  shot('opening')
  for (const s of ['splash.skip', 'welcome.continue', 'starter.claim', 'howto.skip']) await tap(s)
  check('reached the main menu', await path() === 'Main Menu', await path()); shot('menu')
  check('sound runs after the first tap', await js('window.heard&&heard.state') === 'running', await js('window.heard?heard.state:"none"'))
  await tap('main.play')
  await place('[data-slot="cabinet.spin"]'); await wait(1000); shot('machine')

  const lever = await place('[data-slot="cabinet.spin"]')
  await until('NAKED.steady')
  sh(`input swipe ${lever.x} ${lever.y} ${lever.x} ${lever.y + Math.round(size[1] * .08)} 500`)
  if (!await js('g.live')) await until('g.live', 5000)
  check('pulling the lever starts a run', true)
  await until('NAKED.steady'); await wait(1500); shot('run')
  const before = await js(run)

  sh('input keyevent 3'); await wait(2500)
  check('sound stops in the background', await js('heard.state') === 'suspended', await js('heard.state+" "+document.visibilityState'))
  open(); await wait(2500)
  check('sound comes back', await js('heard.state') === 'running', await js('heard.state'))
  check('run is the same after the background', await js(run) === before)

  sh('settings put system user_rotation 1'); await wait(4000)
  const wide = await js('[innerWidth,innerHeight]')
  check('turning the phone turns the game', wide[0] > wide[1], wide)
  check('run is the same sideways', await js(run) === before); shot('sideways')
  sh('settings put system user_rotation 0'); await wait(4000)
  check('run is the same upright again', await js(run) === before)

  sh(`input swipe ${size[0] - 3} ${lever.y} ${Math.round(size[0] * .5)} ${lever.y} 250`); await wait(1500)
  check('a swipe from the edge at the lever is not "back"', /Cabinet/.test(await path()), await path())
  await back(); check('back leaves the machine for the menu', await path() === 'Main Menu', await path())
  await wait(6000)
  sh(`am force-stop ${APP}`); open()
  await tap('splash.skip'); await tap('main.play'); await wait(1500)
  check('the run is still there after closing the app', await js(run) === before, {before, after: await js(run)}); shot('reopened')
  await back(); await back()
  check('back on the menu asks about leaving', /Confirm Exit/.test(await path()), await path())
  check('app is still in front', front())
  await tap('confirmExit.exit'); await back(); await wait(1500)
  check('back after Exit leaves the app', !front())
} catch (e) { bad++; console.log('STOPPED', e.message); shot('stopped') }
const all = adb('logcat', '-d').split('\n')
const log = all.filter(l => /FATAL EXCEPTION|crash detected|ANR in .*temptingfortune|chromium.*CONSOLE.*(Uncaught|Error)/.test(l))
if (bad) console.log(all.filter(l => /temptingfortune|chromium|lowmemorykiller|DEBUG  |AndroidRuntime|ANR in|Fatal signal|has died/.test(l)).slice(-60).map(l => 'LOG ' + l.slice(0, 220)).join('\n'))
check('no crashes or page errors', !log.length, log.slice(0, 5))
console.log(bad ? `${bad} wrong` : 'All good'); process.exit(bad ? 1 : 0)
