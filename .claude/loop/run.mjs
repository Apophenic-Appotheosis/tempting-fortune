#!/usr/bin/env node
// Work loop runner: one fresh Claude session per block. Run it from the repo root, signed in to Claude Code.
//   node .claude/loop/run.mjs --handoff research/handoff/<slug>/HANDOFF.md [--blocks 4] [--model NAME] [--budget USD per block] [--sync no] [--shared BRANCH]
// Each block reads only the spec and HANDOFF.md, does the single next step, checks, commits, updates HANDOFF.md and ends.
// Before a block it pulls the latest shared branch (sharedBranch in config.json) into your work branch; after it,
// it pushes the work branch. It never works on or pushes to the shared branch or main.
// It skips both when the folder has no "origin" (a local or shared folder), or with --sync no.
// It goes on only while HANDOFF.md says "Status: ready". It stops and says why when:
//   the status changes, the guard left a STOP flag for an error or compactions, a block crashes twice in a row,
//   or two blocks in a row leave HANDOFF.md's next step the same. A block over the time limit is killed.
import fs from 'node:fs'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url)), cfg = JSON.parse(fs.readFileSync(path.join(here, 'config.json'), 'utf8'))
const a = {}
for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1]
const handoff = a.handoff, max = Number(a.blocks || 4), stateDir = process.env.TF_LOOP_STATE || path.join(here, 'state')
const limitMs = Number(process.env.TF_LOOP_LIMIT_MS || (cfg.stopAtMinutes + 5) * 60000), claude = process.env.TF_CLAUDE || 'claude'
const end = (code, text) => { console.log((code ? 'STOPPED, needs you: ' : 'Finished: ') + text); process.exit(code) }
if (!handoff || !fs.existsSync(handoff)) end(2, 'no HANDOFF.md at ' + handoff)

const read = () => {
  const t = fs.readFileSync(handoff, 'utf8')
  return { status: (t.match(/^Status:\s*(.+)$/mi) || [])[1]?.trim() || '', next: (t.match(/^## Next step\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/mi) || [])[1]?.trim() || '' }
}
const flags = () => { try { return fs.readFileSync(path.join(stateDir, 'STOP.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) } catch { return [] } }

const git = (...x) => { const r = spawnSync('git', x, { encoding: 'utf8' }); return { ok: r.status === 0, out: ((r.stdout || '') + (r.stderr || '')).trim() } }
const sync = a.sync !== 'no' && git('remote', 'get-url', 'origin').ok
const shared = a.shared || cfg.sharedBranch || 'main'
const branch = sync ? git('symbolic-ref', '--short', 'HEAD').out : ''
if (sync && (!git('symbolic-ref', '-q', 'HEAD').ok || ['main', 'master', shared.toLowerCase()].includes(branch.toLowerCase()))) end(7, `switch to a work branch first. Blocks never commit or push to main or ${shared}.`)
function pull() {
  let r = git('fetch', 'origin', 'refs/heads/' + shared); if (!r.ok) end(7, `could not pull ${shared}: ` + r.out)
  if (git('merge-base', '--is-ancestor', 'FETCH_HEAD', 'HEAD').ok) return
  r = git('merge', '--no-edit', 'FETCH_HEAD')
  if (!r.ok) { git('merge', '--abort'); end(7, `the latest ${shared} does not merge cleanly into ${branch}: ` + r.out) }
}
function push() {
  const r = git('push', '-u', 'origin', `HEAD:refs/heads/${branch}`)
  if (!r.ok) end(7, `could not push ${branch}. The work is committed here only: ` + r.out)
  if (git('status', '--porcelain').out) console.log('Note: this block left uncommitted changes, which were not pushed.')
}

function block(prompt) {
  const args = ['-p', '--agent', 'tf-orchestrator', '--permission-mode', 'acceptEdits', '--settings', '.claude/loop/block-settings.json']
  if (a.model) args.push('--model', a.model)
  if (a.budget) args.push('--max-budget-usd', a.budget)
  return new Promise(done => {
    const win = process.platform === 'win32'
    const p = spawn(claude, args, { stdio: ['pipe', 'inherit', 'inherit'], shell: win, detached: !win, env: { ...process.env, TF_LOOP: '1' } })
    let late = false
    const timer = setTimeout(() => {
      late = true
      if (win) spawnSync('taskkill', ['/pid', String(p.pid), '/T', '/F']); else try { process.kill(-p.pid, 'SIGTERM') } catch {}
    }, limitMs)
    p.on('error', err => { clearTimeout(timer); done({ code: 1, why: err.message }) })
    p.on('close', code => { clearTimeout(timer); done({ code: late ? 0 : code ?? 1, late, why: 'exit code ' + code }) })
    p.stdin.on('error', () => {})
    p.stdin.end(prompt)
  })
}

let same = 0, crashes = 0
for (let n = 1; n <= max; n++) {
  if (sync) pull()
  const before = read(), seen = flags().length
  if (!/^ready\b/i.test(before.status)) end(/^done\b/i.test(before.status) ? 0 : 3, 'HANDOFF.md says "Status: ' + before.status + '"')
  if (!before.next) end(2, 'HANDOFF.md has no "## Next step"')
  console.log(`\n=== Block ${n} of ${max} · ${new Date().toLocaleTimeString()} ===\n${before.next}\n`)
  const r = await block(`Work block ${n} in the work loop. Read ${handoff} and the spec it names, and nothing older. Do only its "Next step". Then checkpoint as your instructions say: run the checks, commit, and update ${handoff} with a Status line, what is done, exact paths, test results and one next step. Then end your turn. Don't start a second step.`)
  if (sync) {
    if (git('symbolic-ref', '--short', 'HEAD').out !== branch) end(7, 'the block switched away from ' + branch + ', so nothing was pushed')
    push()
  }
  const hard = flags().slice(seen).filter(f => f.why !== 'limit')
  if (hard.length) end(4, hard.at(-1).text)
  if (r.late) console.log('Block killed at the time limit.')
  crashes = r.code ? crashes + 1 : 0
  if (crashes >= 2) end(5, 'two blocks in a row failed (' + r.why + ')')
  same = read().next === before.next && read().status === before.status ? same + 1 : 0
  if (same >= 2) end(6, 'two blocks in a row ended with the same next step, so it isn\'t moving')
}
end(read().status.toLowerCase().startsWith('done') ? 0 : 3, `ran ${max} blocks. HANDOFF.md says "Status: ${read().status}"`)
