---
name: game-stats
description: Skill book for tf-statistician - run Tempting Fortune simulations and turn them into trustworthy numbers (return, win rate, payout shape, intervals, paired variant comparisons). Use for any return, stake or tuning question. For wallets over days use coin-economy.
---

# Game statistics

Current numbers and formulas: `research/dossiers/math.md` and `game-economy.md`. Check there before running anything.

## Measures and targets
| Measure | Definition | Aush's target |
| --- | --- | --- |
| Return | mean(prize ÷ stake); prize includes the stake | about 80–85% for the typical player |
| Net win rate | prize > stake | about 1 in 3 |
| Average win | mean prize ÷ stake over net wins | about 2.5× |
| Smash rate | prize ≥ 20× stake | rare but real |
| Stake fairness | return at 20 and 30 vs 10, same bot | no worse |
| Skill gap | `builder` − `simple` | positive, but both playable |
| Wallet life | `stats.py wallet` | slow drain |

## Which player to use
- `simple`: a rule a person could follow. Default for "typical" until playtest T1 says otherwise.
- `builder`: skilled. Always run it beside `simple`: a change that suits one can break the other.
- `random`: a first-timer. `passive`: never touches a card.
- `rider0`: skilled and greedy for a big Pot. Use for top-end payouts.
- Not `greedy` for skill claims. It sees hidden cards and still plays worse than `simple` at stake 10.

## Recipe
```bash
node research/sims/batch.mjs --name base --seed 1 --runs 1000 --players simple,builder --stakes 10,20,30
node research/sims/batch.mjs --name var  --seed 1 --runs 1000 --players simple,builder --stakes 10,20,30 --tune '{"moonRunCap":6}'
python3 research/sims/stats.py summary lab-kit/reports/var.csv
python3 research/sims/stats.py compare lab-kit/reports/base.csv lab-kit/reports/var.csv
```
Also `--perk minor|major|slot5|slot5+major` for stake ideas and `--game path` for a variant copy. JSON after `--tune` can't contain `--`.

1. Same seeds for both sides. After the first different move the random stream diverges, so pairing helps less than you'd expect; more runs help more.
2. Runs: 300 to look, 1,000 to report, 3,000+ to separate variants less than about 10 points apart. Returns at stake 10 carry ±13–30 points at 600 runs.
3. Clear only if the paired interval excludes zero. Otherwise write "no clear difference".
4. A sweep of 20 values will throw up a false winner. Confirm the winner on fresh seeds (`--seed 10001`).
5. For events under about 1%, give the count and the Wilson interval, not a bare rate.
6. Report the median win and top 1% share beside the return: a few huge runs can carry it.

## Traps
- `sim.mjs` names files by the minute, so parallel runs overwrite each other. Use `batch.mjs`.
- "+ tokens" counts 10 credits per Moon token. Say which return you quote.
- Moving a target for one player moves it for all. Show both rows.
- `stats.py wallet` assumes runs a day. State it.

## Other tools
- **balance-economy** (`skill-picks-20261220/ai-game-designer/plugins/game-designer/skills/balance-economy/`): read `references/economy-design.md` for sinks and faucets. `economy_sim.py` models currencies over sessions; good for a shop or token plan, not for our card rules.
- **balance-sim**: works through our adapter, but it judges win rate against a curve, not payouts. Second opinion only.
- Spreadsheet asked for? Use the xlsx skill if the session has one, else CSV.
