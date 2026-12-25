#!/usr/bin/env node
// Work loop guard, run by the hooks in .claude/settings.json after every tool call.
// It watches the tf-* agents only (or any session started with TF_LOOP=1) and enforces three things:
//   1. The same error 3 times: stop, and leave a STOP file for the loop runner. A success of that same command clears its count.
//   2. Context fill and block time: ask for a checkpoint first, then stop.
//   3. More than 2 compactions in one session: stop.
// Limits are in config.json. If this script itself fails it stays out of the way.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const stateDir = process.env.TF_LOOP_STATE || path.join(here, 'state')

const plain = s => String(s || '').toLowerCase()
  .replace(/\x1b\[[0-9;]*m/g, '').replace(/0x[0-9a-f]+|\b[0-9a-f]{7,}\b/g, '#').replace(/\d+(\.\d+)?/g, '#').replace(/\s+/g, ' ').trim()
// What was tried, so that a success of the same thing clears its count.
export const target = e => e.tool_name + ' ' + plain(e.tool_input?.command || e.tool_input?.file_path || e.tool_input?.url || JSON.stringify(e.tool_input || {})).slice(0, 300)
// What went wrong, ignoring numbers, so line numbers, times and seeds don't hide a repeat.
export function signature(e) {
  const lines = String(e.error || '').split('\n').map(s => s.trim()).filter(Boolean)
  const text = lines.filter(l => !/^exit code \d+$/i.test(l))
  const main = text.find(l => /error|fail|cannot|not found|denied|refused|timed out/i.test(l)) || text.at(-1)
  return main ? e.tool_name + ' ' + plain(main).slice(0, 200) : target(e)
}

// Context in use = the prompt size of the newest model reply in the transcript.
function contextTokens(file) {
  if (!file || !fs.existsSync(file)) return 0
  const size = fs.statSync(file).size, from = Math.max(0, size - 400000), fd = fs.openSync(file, 'r'), buf = Buffer.alloc(size - from)
  fs.readSync(fd, buf, 0, buf.length, from); fs.closeSync(fd)
  for (const line of buf.toString('utf8').split('\n').reverse()) {
    if (!line.includes('"usage"')) continue
    try {
      const u = JSON.parse(line).message?.usage
      const n = u ? (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0) : 0
      if (n) return n
    } catch {}
  }
  return 0
}

export function guard(e, cfg, now = Date.now()) {
  if (!process.env.TF_LOOP && !/^tf-/.test(e.agent_type || '')) return null
  fs.mkdirSync(stateDir, { recursive: true })
  const who = e.agent_id || 'main', log = path.join(stateDir, `${e.session_id}-${who}.jsonl`.replace(/[^\w.-]/g, '_'))
  // The runner passes these hooks itself, and a trusted folder loads them too: count each tool call once.
  if (e.tool_use_id) {
    try { fs.closeSync(fs.openSync(path.join(stateDir, 'seen-' + String(e.tool_use_id).replace(/[^\w.-]/g, '_')), 'wx')) } catch (err) { if (err.code === 'EEXIST') return null; throw err }
  }
  // One appended line per event: parallel tool calls run this script at the same time.
  const add = x => fs.appendFileSync(log, JSON.stringify({ t: now, ...x }) + '\n')
  if (e.hook_event_name === 'SessionStart') { add(e.source === 'compact' ? { compact: 1 } : { start: 1 }); return null }
  if (e.hook_event_name === 'PostToolUseFailure') { if (e.is_interrupt) return null; add({ fail: signature(e), of: target(e) }) }
  else add({ ok: target(e) })
  const events = fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))

  const did = tag => events.some(x => x.did === tag)
  const event = e.hook_event_name
  const tell = text => ({ hookSpecificOutput: { hookEventName: event, additionalContext: text } })
  const stop = (tag, text) => {
    add({ did: tag })
    const flag = { at: new Date(now).toISOString(), agent: e.agent_type || 'main', session: e.session_id, why: tag, text }
    fs.appendFileSync(path.join(stateDir, 'STOP.jsonl'), JSON.stringify(flag) + '\n')
    return { continue: false, stopReason: 'Work loop · ' + text }
  }

  if (event === 'PostToolUseFailure') {
    const sig = signature(e); let n = 0
    const tried = new Set()
    for (const x of events) {
      if (x.did === 'same-error') { n = 0; tried.clear() }
      else if (x.fail === sig) { n++; tried.add(x.of) }
      else if (x.ok && tried.has(x.ok)) { n = 0; tried.clear() }
    }
    const what = String(e.error || '').split('\n').filter(Boolean).slice(0, 3).join(' / ').slice(0, 300)
    if (n >= cfg.sameErrorStop) return stop('same-error', `the same error failed ${n} times, so this needs Aush: ${what}`)
    if (n >= cfg.sameErrorWarn) return tell(`Work loop: this same error has now failed ${n} times. One more and the session is stopped. Don't retry it as it is. Find the cause or change approach, and write what you tried in HANDOFF.md.`)
  }

  const file = !e.agent_id ? e.transcript_path
    : path.join(String(e.transcript_path || '').replace(/\.jsonl$/, ''), 'subagents', `agent-${e.agent_id}.jsonl`)
  const mins = (now - events[0].t) / 60000, used = contextTokens(file) / cfg.contextWindowTokens
  const state = `${Math.round(mins)} minutes, about ${Math.round(100 * used)}% of the context`
  if (events.filter(x => x.compact).length > cfg.maxCompactions && !did('compactions')) return stop('compactions', `compacted more than ${cfg.maxCompactions} times. Start a fresh session from the spec and HANDOFF.md.`)
  if ((mins >= cfg.stopAtMinutes || used >= cfg.stopAtContext) && !did('limit')) return stop('limit', `block limit reached (${state}). Start a fresh session from the spec and HANDOFF.md.`)
  if ((mins >= cfg.checkpointAtMinutes || used >= cfg.checkpointAtContext) && !did('checkpoint') && !did('limit')) {
    add({ did: 'checkpoint' })
    return tell(`Work loop: checkpoint now (${state}). Start nothing new. ${e.agent_id ? 'Save your note file and return your answer with what is left to do.' : 'Run the checks, commit, update HANDOFF.md with the single next step, and end your turn.'} The block is stopped at ${cfg.stopAtMinutes} minutes or ${Math.round(100 * cfg.stopAtContext)}% context.`)
  }
  return null
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const out = guard(JSON.parse(fs.readFileSync(0, 'utf8')), JSON.parse(fs.readFileSync(path.join(here, 'config.json'), 'utf8')))
    if (out) process.stdout.write(JSON.stringify(out))
  } catch (err) { process.stderr.write('work loop guard: ' + (err?.message || err)) }
}
