#!/usr/bin/env python3
"""Flag the brochure language that makes a game design document read as generated.

  python3 doc_lint.py one-pager.md gdd/*.md
  python3 doc_lint.py brief.md --json
  python3 doc_lint.py selftest

A design document exists to make decisions a team can build and a playtest can falsify.
Generated documents drift toward praise instead: "an immersive, captivating world with endless
replayability", "players will feel a deep sense of wonder". This script finds those phrases
(English, Korean, Japanese, Chinese and Spanish), claims about feelings with no measure attached, vague quantities, and the
punctuation habits that measured studies associate with model text (em dashes, bold everywhere,
"not just X but Y"). Every flag comes with the question that turns it into a decision. It is a
heuristic: a clean report means the prose is plain, not that the design is good. Standard library
only. Exit code 1 with --strict when anything is flagged. Wrap quoted bad examples in
<!-- doc-lint: off --> ... <!-- doc-lint: on --> so they are not counted as claims. See references/design-docs.md
("Writing principles", rule 8).
"""
import argparse
import json
import re
import sys

# (pattern, what to write instead)
BUZZ = [
    (r"\bimmersive\b|몰입감\s*(?:있는|넘치는|높은)|没入感(?:のある|あふれる)|沉浸式|身临其境|inmersiv[ao]", "Name what holds attention: the verb, the stakes, the feedback."),
    (r"\bengaging\b|\bcaptivating\b|\baddictive\b|중독성\s*있는|中毒性のある|やみつき|令人上瘾|引人入胜|adictiv[ao]|cautivador[a]?", "Say which decision repeats and why it stays interesting."),
    (r"\bunique blend\b|\binnovative\b|\bfresh take\b|독특한\s*조합|새로운\s*경험|혁신적|ユニークな(?:組み合わせ|融合)|新感覚|革新的|独特的(?:融合|结合)|创新的|mezcla única|innovador[a]?", "Name the one mechanic other games don't have, and the game it differs from."),
    (r"\brich (?:lore|world|story)\b|\bvibrant\b|\blush\b|풍부한\s*(?:세계관|스토리)|다채로운|壮大な(?:世界観|物語)|丰富的(?:世界观|剧情)|mundo vibrante|rica historia", "Replace with one concrete fact about the world that changes play."),
    (r"\bendless(?:ly)? replay|\binfinite replay|\bnear-infinite\b|무궁무진|무한한\s*(?:재미|리플레이)|無限のリプレイ|無限に遊べる|无限(?:的)?(?:重玩|可玩)|rejugabilidad infinita", "Give the number: runs to see everything, content count, variance per run."),
    (r"\bsomething for everyone\b|\bplayers of all (?:ages|skill)|누구나\s*즐길|誰でも楽しめる|老少皆宜|para todos los públicos", "Name the target player and what you will not do for the others."),
    (r"\bseamless(?:ly)?\b|\bsatisfying\b|자연스럽게\s*녹아", "Describe the feedback (timing, sound, number) that would make it so, and how you will test it."),
    (r"\bdive into\b|\bembark on\b|\bjourney awaits\b|\bunforgettable\b|\btestament to\b|\btapestry\b", "Cut the travel-brochure verb; state what the player does in the first minute."),
]
FEELING = re.compile(r"\bplayers?\s+(?:will|should)\s+(?:feel|love|enjoy|be (?:immersed|delighted|thrilled))\b|"
                     r"플레이어(?:는|가|들은)?\s[^.\n]{0,30}(?:느낄\s*(?:것|수)|즐길\s*것)|"
                     r"プレイヤーは[^。\n]{0,30}(?:感じる|味わう|楽しめる)(?:でしょう|はず)|玩家(?:将|会)[^。\n]{0,20}(?:感受到|体验到)|"
                     r"(?:el|los) jugador(?:es)? (?:sentirá|sentirán|disfrutará|disfrutarán)", re.I)
MEASURE = re.compile(r"\d|%|playtest|test|metric|measure|테스트|지표|측정|비율|초|분|テスト|指標|測定|测试|指标|prueba|métrica")
VAGUE = re.compile(r"\b(?:various|many|a lot of|lots of|numerous|plenty of|a variety of|several)\b|다양한|여러\s*가지|수많은|様々な|さまざまな|多彩な|各种各样|多种多样|diversos|variedad de", re.I)
QUOTED = re.compile(r'"[^"\n]{0,90}"|“[^”\n]{0,90}”|「[^」\n]{0,90}」|`[^`\n]{0,90}`')
NOT_JUST = re.compile(r"\bnot just\b[^.\n]{0,60}\bbut\b|\bisn't just\b|\bmore than just\b|단순한\s*\S+\s*(?:이|가)\s*아닌", re.I)


def lint(text):
    lines = text.splitlines()
    # word-equivalents: Latin words plus CJK characters / 2 (a Korean or Japanese "word" is about two characters)
    cjk = len(re.findall("[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]", text))
    words = max(1, len(re.findall(r"[A-Za-z0-9]+", text)) + cjk // 2)
    flags = []

    def add(code, line_no, line, advice):
        flags.append({"code": code, "line": line_no, "text": line.strip()[:120], "advice": advice})

    off = False
    for i, line in enumerate(lines, 1):
        if "doc-lint: off" in line or "doc-lint: on" in line:   # <!-- doc-lint: off --> ... <!-- doc-lint: on --> around examples
            off = "doc-lint: off" in line
            continue
        if off:
            continue
        if line.lstrip().startswith(("```", "    ", "|---")):
            continue
        line = QUOTED.sub("", line)   # a phrase quoted as an example is a mention, not a claim
        for pattern, advice in BUZZ:
            if re.search(pattern, line, re.I):
                add("brochure", i, line, advice)
        if FEELING.search(line) and not MEASURE.search(line):
            add("unfalsifiable", i, line, "A feeling with no measure. Add how a playtest would show it (behaviour, number, question).")
        if NOT_JUST.search(line):
            add("not-just", i, line, "'Not just X but Y' frames instead of deciding. State Y and drop the contrast.")
    vague = [i for i, l in enumerate(lines, 1) if VAGUE.search(l)]
    if len(vague) * 1000 / words > 6:
        add("vague-quantities", vague[0], lines[vague[0] - 1], f"{len(vague)} lines say 'various/many/다양한'. Put the number or the list.")
    dashes = text.count("—")
    if dashes * 1000 / words > 4:
        add("em-dashes", 0, f"{dashes} em dashes", "Em dashes are about 10x more common in model text. Use two sentences or a colon.")
    bold = len(re.findall(r"\*\*[^*\n]+\*\*", text))
    if bold * 100 / words > 3:
        add("bold-everywhere", 0, f"{bold} bold phrases", "When everything is bold nothing is. Bold only the decision readers must not miss.")
    return {"words": words, "flags": flags}


def selftest():
    bad = ("# Pitch\nAn immersive, captivating roguelike with endless replayability and a rich lore.\n"
           "Players will feel a deep sense of wonder. It is not just a deckbuilder but a journey.\n"
           "플레이어는 몰입감 있는 경험을 느낄 것입니다. 다양한 무기와 다양한 적, 다양한 맵.\n"
           "没入感のある世界。沉浸式的冒险。Una aventura inmersiva.\n")
    good = ('# Pitch\nNo "immersive" or "endless replayability" here.\nYou bail water from a sinking lighthouse while choosing which room to save.\n'
            "Hook test: 7 of 10 playtesters replay within a day. Players should feel rushed: median decision under 4 s.\n")
    rb, rg = lint(bad), lint(good)
    codes = {f["code"] for f in rb["flags"]}
    checks = [("finds brochure words", "brochure" in codes), ("finds feelings without a measure", "unfalsifiable" in codes),
              ("finds 'not just X but Y'", "not-just" in codes), ("finds Korean puffery", any("몰입감" in f["text"] for f in rb["flags"])),
              ("finds Japanese, Chinese and Spanish puffery", sum(f["code"] == "brochure" and f["line"] == 4 for f in rb["flags"]) >= 1),
              ("plain, testable prose passes", not rg["flags"])]
    for name, ok in checks:
        print(("PASS " if ok else "FAIL ") + name)
    return 0 if all(ok for _, ok in checks) else 1


def main():
    if sys.argv[1:2] == ["selftest"]:
        return selftest()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="+", help="Markdown or text files (or 'selftest')")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--strict", action="store_true", help="exit 1 when anything is flagged")
    a = ap.parse_args()
    reports = {f: lint(open(f, encoding="utf-8").read()) for f in a.files}
    if a.json:
        print(json.dumps(reports, ensure_ascii=False, indent=1))
    else:
        for f, r in reports.items():
            print(f"\n{f}: {len(r['flags'])} flag(s) in {r['words']} words")
            for x in r["flags"]:
                where = f"line {x['line']}" if x["line"] else "document"
                print(f"  {x['code']:17} {where}: {x['text']}\n  {'':17} -> {x['advice']}")
    return 1 if a.strict and any(r["flags"] for r in reports.values()) else 0


if __name__ == "__main__":
    sys.exit(main())
