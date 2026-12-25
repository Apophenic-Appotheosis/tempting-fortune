# The work loop

Aush's rule: work in short blocks, save, and start fresh. Stop on task boundaries or context fill first, with the clock as a backstop.

## What runs by itself

`guard.mjs` runs after every tool call, through the hooks in `.claude/settings.json`. It acts on the `tf-*` agents and on sessions started with `TF_LOOP=1`. Your ordinary Claude sessions in this folder are left alone.

| What | When | What happens |
| --- | --- | --- |
| Loop breaker | Same error twice | The agent is warned |
| | Same error 3 times, without that command passing in between | That agent is stopped, the reason is shown, and a line goes in `state/STOP.jsonl` |
| Context | 55% / 65% full | Told to checkpoint / stopped |
| Clock | 30 / 45 minutes | Told to checkpoint / stopped |
| Compacting | A third time | Stopped |

`run.mjs` starts a fresh session for each block and gives it only `HANDOFF.md` and the spec. It goes on while the handoff says `Status: ready`. It stops for you when the status changes, the breaker fired, two blocks in a row fail, or two blocks in a row leave the same next step. It kills a block 5 minutes past the clock limit.

    node .claude/loop/run.mjs --handoff research/handoff/<slug>/HANDOFF.md --blocks 4

**Pull and push:** before each block the runner pulls the latest shared branch into your work branch, and after it pushes that branch. It stops for you on a merge conflict or a failed push, and won't start on the shared branch or `main`. In a folder with no `origin`, such as the shared project folder, it skips both. `--sync no` turns it off. The shared branch is `sharedBranch` in `config.json`, now `Rodeo` with a capital R. Set it to `main` once Rodeo has been merged and is no longer used.

Limits are in `config.json`. Context is measured against 200,000 tokens; change `contextWindowTokens` if the model has a bigger window.

## What is only an instruction

- Picking a task that fits one block, and stopping at its milestone.
- Running the checks, committing, and writing a good `HANDOFF.md`. The runner only sees whether its status or next step changed.
- Reading only the spec and handoff at the start. The runner starts a clean session, but doesn't block other files.
- Starting a fresh session, and pulling and pushing, when you work by hand or in a cloud thread rather than through `run.mjs`.

## Limits

- The guard looks when a tool call ends, so it can't interrupt one long command. Only the runner can.
- Errors are matched by their text with the numbers removed. One that is worded differently each time counts as new.
- If the breaker stops a specialist, the runner sees the flag when the block ends, not straight away.
- Blocks may run `node`, `python3` and git commits without asking, and can't push (`block-settings.json`); the runner pushes for them. Anything else that needs permission is refused.
- `run.mjs` uses your Claude plan. `--budget` caps the dollar estimate for each block.
- **Not proven live yet.** The tests below use sample input. The hook also loaded and ran once in a real Claude Code start-up, but no signed-in session has been stopped by it. The first run on Aush's PC is that test.
- When you work by hand, the guard needs a session started in this folder after you accept Claude Code's trust question. `run.mjs` passes the hooks itself.
- Claude's cloud threads ignored this folder's hooks when we tried it, so there the whole loop is only an instruction.

Test it without signing in: `node .claude/loop/test.mjs`
