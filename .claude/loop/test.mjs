#!/usr/bin/env node
// Tests the guard with sample hook input and the runner with a stand-in for Claude. No sign-in needed: node .claude/loop/test.mjs
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tf-loop-'))
process.env.TF_LOOP_STATE = path.join(tmp, 'state'); delete process.env.TF_LOOP
const { guard } = await import('./guard.mjs')
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'config.json'), 'utf8'))
let bad = 0, id = 0
const check = (name, ok, detail = '') => { console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (ok ? '' : ' · ' + JSON.stringify(detail))); if (!ok) bad++ }
const sess = (over = {}) => { const s = 's' + ++id; return (ev, t = 0, more = {}) => guard({ session_id: s, agent_type: 'tf-orchestrator', hook_event_name: ev, tool_name: 'Bash', tool_input: { command: 'npm test' }, ...over, ...more }, cfg, 1e12 + t * 60000) }
const err = (n, text = 'TypeError: x is not a function') => ({ error: `Exit code 1\nrun ${n}\n${text} at line ${n * 7}` })

let h = sess(), a = h('PostToolUseFailure', 0, err(1)), b = h('PostToolUseFailure', 1, err(2)), c = h('PostToolUseFailure', 2, err(3))
check('Same error: quiet once, warns on 2, stops on 3', a === null && /failed 2 times/.test(b?.hookSpecificOutput?.additionalContext) && c?.continue === false, [a, b, c])
h = sess(); h('PostToolUseFailure', 0, err(1)); h('PostToolUse', 0, { tool_name: 'Read', tool_input: { file_path: 'a' } }); h('PostToolUseFailure', 1, err(2)); h('PostToolUse', 1, { tool_name: 'Edit', tool_input: { file_path: 'a' } })
check('Reads and edits in between do not hide a repeat', h('PostToolUseFailure', 2, err(3))?.continue === false)
h = sess(); h('PostToolUseFailure', 0, err(1)); h('PostToolUseFailure', 1, err(2)); h('PostToolUse', 1)
check('A pass of that command clears the count', h('PostToolUseFailure', 2, err(3)) === null)
h = sess(); h('PostToolUseFailure', 0, err(1)); h('PostToolUseFailure', 1, err(1, 'SyntaxError: bad'))
check('Different errors are counted apart', h('PostToolUseFailure', 2, err(1, 'Error: port refused')) === null)
h = sess(); for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) a = h('PostToolUseFailure', i, { ...err(i), tool_use_id: 'call' + i })
check('A tool call reported twice counts once', a === null && h('PostToolUseFailure', 3, err(3))?.continue === false)
h = sess({ agent_type: undefined }); for (let i = 0; i < 4; i++) a = h('PostToolUseFailure', i, err(i))
check('Ordinary sessions are left alone', a === null)
h = sess(); h('PostToolUse', 0)
b = h('PostToolUse', 31); c = h('PostToolUse', 32); a = h('PostToolUse', 46)
check('Clock: checkpoint once at 30 minutes, stop at 45', /checkpoint now/.test(b?.hookSpecificOutput?.additionalContext) && c === null && a?.continue === false, [b, c, a])
const tr = path.join(tmp, 't.jsonl'), use = n => fs.writeFileSync(tr, JSON.stringify({ message: { usage: { input_tokens: 5, cache_read_input_tokens: n, cache_creation_input_tokens: 0 } } }) + '\n')
h = sess({ transcript_path: tr }); use(50000); a = h('PostToolUse', 0); use(115000); b = h('PostToolUse', 1); use(135000); c = h('PostToolUse', 2)
check('Context: quiet at 25%, checkpoint at 57%, stop at 67%', a === null && /58%|57%/.test(b?.hookSpecificOutput?.additionalContext) && c?.continue === false, [a, b, c])
h = sess(); for (let i = 0; i < 3; i++) h('SessionStart', i, { source: 'compact' })
check('A third compaction stops the session', h('PostToolUse', 3)?.continue === false)
const direct = spawnSync('node', [path.join(here, 'guard.mjs')], { input: 'not json', encoding: 'utf8' })
check('A broken guard stays out of the way', direct.status === 0 && !direct.stdout)

// The runner, with a stand-in "claude" whose behaviour is picked by MODE.
const fake = path.join(tmp, 'claude'), hand = path.join(tmp, 'HANDOFF.md')
fs.writeFileSync(fake, `#!/usr/bin/env node
const fs=require('fs'),m=process.env.MODE,h=process.env.HAND,s=process.env.TF_LOOP_STATE;fs.readFileSync(0)
const n=+(fs.readFileSync(h,'utf8').match(/step (\\d+)/)||[])[1]
if(m==='crash')process.exit(1)
if(m==='hang'){setTimeout(()=>{},60000)}
if(m==='good')fs.writeFileSync(h,'Status: '+(n>=2?'done':'ready')+'\\n## Next step\\nstep '+(n+1)+'\\n## Notes\\nx\\n')
if(m==='commit'){fs.writeFileSync(h,'Status: done\\n## Next step\\nstep 2\\n');const c=require('child_process');c.execSync('git add -A && git commit -qm block')}
if(m==='flag'){fs.mkdirSync(s,{recursive:true});fs.appendFileSync(s+'/STOP.jsonl',JSON.stringify({why:'same-error',text:'same error 3 times'})+'\\n')}
`); fs.chmodSync(fake, 0o755)
const run = (mode, status = 'ready') => {
  fs.writeFileSync(hand, `Status: ${status}\n## Next step\nstep 1\n## Notes\nx\n`)
  const r = spawnSync('node', [path.join(here, 'run.mjs'), '--handoff', hand, '--sync', 'no'], { cwd: path.join(here, '../..'), encoding: 'utf8', env: { ...process.env, TF_CLAUDE: fake, MODE: mode, HAND: hand, TF_LOOP_LIMIT_MS: '1500' } })
  return { code: r.status, out: r.stdout, blocks: (r.stdout.match(/=== Block/g) || []).length }
}
if (process.platform === 'win32') console.log('SKIP  Runner tests need macOS or Linux')
else for (const [name, mode, status, code, blocks] of [
  ['Runner: fresh block per step until done', 'good', 'ready', 0, 2], ['Runner: waits for Aush without starting', 'good', 'waiting on Aush', 3, 0],
  ['Runner: stops when two blocks crash', 'crash', 'ready', 5, 2], ['Runner: stops when nothing moves', 'idle', 'ready', 6, 2],
  ['Runner: stops on the guard\'s flag', 'flag', 'ready', 4, 1], ['Runner: kills a hung block', 'hang', 'ready', 6, 2],
]) { const r = run(mode, status); check(name, r.code === code && r.blocks === blocks, r) }

// Pull and push, against a throwaway repo.
if (process.platform !== 'win32') {
  const sh = (cmd, cwd) => { const r = spawnSync('sh', ['-c', cmd], { cwd, encoding: 'utf8' }); if (r.status) throw new Error(cmd + r.stderr); return r.stdout.trim() }
  const id2 = 'git config user.name t && git config user.email t@example.invalid'
  const go = (name, prep, mode, code, test, shared = 'main') => {
    const d = fs.mkdtempSync(path.join(tmp, 'g-'))
    sh(`git init -q --bare -b main o.git && git clone -q o.git w 2>/dev/null && git clone -q o.git x 2>/dev/null; cd w && ${id2} && git checkout -qB main && printf 'Status: ready\\n## Next step\\nstep 1\\n' > H.md && echo a > f && git add -A && git commit -qm one && git push -q origin main && git checkout -qb work && cd ../x && ${id2} && git pull -q origin main && echo b > f && git commit -qam two && git push -q origin HEAD:main`, d)
    if (prep) sh(prep, d + '/w')
    const main = sh('git rev-parse main', d + '/o.git')
    const r = spawnSync('node', [path.join(here, 'run.mjs'), '--handoff', 'H.md', '--shared', shared], { cwd: d + '/w', encoding: 'utf8', env: { ...process.env, TF_CLAUDE: fake, MODE: mode, HAND: 'H.md', TF_LOOP_STATE: path.join(d, 'state') } })
    const got = { code: r.status, out: r.stdout + r.stderr, mainSame: main === sh('git rev-parse main', d + '/o.git'), pushed: sh('git rev-parse -q --verify work || true', d + '/o.git'), head: sh('git rev-parse HEAD', d + '/w'), f: fs.readFileSync(d + '/w/f', 'utf8').trim() }
    check(name, got.code === code && got.mainSame && test(got), got)
  }
  go('Sync: pulls main first, pushes only its own branch', '', 'commit', 0, g => g.f === 'b' && g.pushed === g.head)
  go('Sync: refuses to work on main', 'git checkout -q main', 'commit', 7, g => !g.pushed)
  go('Sync: stops on a merge conflict and leaves the branch as it was', 'echo c > f && git commit -qam mine', 'commit', 7, g => g.f === 'c' && !g.pushed)
  const team = 'git push -q origin main:Team && git fetch -q && git checkout -qb t origin/Team && echo t > f && git commit -qam t && git push -q origin t:Team && git checkout -q work'
  go('Sync: pulls the shared branch that is set, not main', team, 'commit', 0, g => g.f === 't' && g.pushed === g.head, 'Team')
  go('Sync: refuses to work on the shared branch', team + ' && git checkout -qb Team', 'commit', 7, g => !g.pushed, 'Team')
  go('Sync: skipped in a folder with no origin', 'git remote remove origin', 'commit', 0, g => g.f === 'a' && !g.pushed)
}
fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad ? `\n${bad} failed` : '\nAll passed'); process.exit(bad ? 1 : 0)
