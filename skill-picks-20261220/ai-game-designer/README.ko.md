<p align="center">
  <img src="docs/images/banner.png" alt="ai-game-designer: 모든 AI 에이전트를 위한 연구 기반 게임 디자인 스킬" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <img alt="Skills: 7" src="https://img.shields.io/badge/skills-7-fcbf49">
  <img alt="Genre playbooks: 26" src="https://img.shields.io/badge/genre%20playbooks-26-2a78d6">
  <img alt="Languages" src="https://img.shields.io/badge/answers%20in-EN%20%C2%B7%20KO%20%C2%B7%20JA%20%C2%B7%20ZH%20%C2%B7%20ES-1baf7a">
  <img alt="Works with Claude Code, Codex, Antigravity, Gemini CLI, Cursor, Copilot" src="https://img.shields.io/badge/works%20with-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Antigravity%20%C2%B7%20Gemini%20CLI%20%C2%B7%20Cursor%20%C2%B7%20Copilot-14213d">
</p>

<p align="center"><a href="README.md">English</a> · <b>한국어</b></p>

# ai-game-designer

**어떤 AI 에이전트든 근거를 대며 일하는 시니어 게임 디자이너로.** 첫 콘셉트부터 소프트 런칭까지, 모든
장르를 다루는 스킬 7개입니다. 그래프로 그려 보는 페이싱, 시뮬레이션으로 확인하는 수치, 팀이 실제로
읽는 문서, 그리고 플레이어나 규제 기관보다 먼저 다크 패턴을 잡아내는 리뷰를 제공합니다.

<p align="center"><a href="https://bunhine0452.github.io/ai-game-designer/games/kite-post/?autopilot=1&speed=2&lang=ko"><img src="docs/images/play/kite-post.gif" width="49%" alt="종이연 우편부: 자동 조종이 상승기류를 타고 등대, 빵집, 종탑 섬에 차례로 편지를 배달"></a> <a href="https://bunhine0452.github.io/ai-game-designer/games/dot-gardener/?autoplay=1&lang=ja"><img src="docs/images/play/dot-gardener.gif" width="49%" alt="도트 정원사: 풀이기가 덩굴 다리를 키우고 방이 개화함"></a></p>

<p align="center"><sub>에이전트가 이 플러그인으로 기획하고 만든 브라우저 게임 8개 중 2개입니다. 화면 속 플레이는 게임에 내장된 봇이 합니다.</sub><br>
<b>▶ <a href="https://bunhine0452.github.io/ai-game-designer/games/?lang=ko">브라우저에서 8개 모두 플레이</a></b> · 설치 불필요 · <a href="#설치">플러그인 설치</a></p>

```
/plugin marketplace add bunhine0452/ai-game-designer
/plugin install game-designer@ai-game-designer
```

- **연구 기반.** 모든 레퍼런스 파일에 출처가 달려 있습니다. GDC 강연, 개발자 포스트모템, 서적,
  동료 심사를 거친 게임 연구를 근거로 했고, 신뢰도 등급을 매긴 120개 이상의 참고문헌을
  [`plugins/game-designer/research/`](plugins/game-designer/research/)에서 볼 수 있습니다.
- **실제로 분석합니다.** 재미 곡선 플로터와 페이싱 진단, 경험치 곡선 솔버, 정확한 천장 계산을
  포함한 몬테카를로 경제·가챠 시뮬레이터, 비용 곡선 이상치 탐지기를 함께 제공합니다. 모두
  Python 3만 있으면 되고 matplotlib은 선택입니다.
- **모든 장르.** 플랫포머부터 MMO, 방치형부터 기능성 게임까지 26개 장르 플레이북에 장르 혼합
  설계법까지 담았습니다.
- **생성물처럼 보이지 않습니다.** 프로토타입과 문서를 AI가 만든 결과물을 "AI 슬롭"처럼 보이게 하는
  흔적(랜딩 페이지형 타이틀, 앱 같은 화면 틀, 화면에 찍힌 기획 메모, 홍보 문구 같은 기획서)에 대해
  검사합니다(`slop_audit.py`, `doc_lint.py`, 원인을 출처와 함께 정리한 가이드).
- **당신의 언어로 답합니다.** 질문한 언어를 감지해 그 언어로 답하고, 전문 용어는 처음 나올 때
  `관심 곡선 (Interest Curve)` 처럼 영어를 병기합니다. 5개 언어 용어집이 함께 들어 있습니다.
- **쓰는 에이전트 그대로.** Claude Code, OpenAI Codex, Antigravity, Gemini CLI용 네이티브 패키지와,
  Cursor·Copilot·OpenCode 등 `SKILL.md` 폴더를 읽는 모든 에이전트용 설치 스크립트를 제공합니다.
  스킬로만 구성되어 MCP 서버, API 키, 훅이 필요 없습니다.

> 비공식 커뮤니티 프로젝트이며 Anthropic, OpenAI, Google과 제휴하거나 보증받지 않았습니다.

---

## 구성

| 스킬 | 하는 일 | 함께 제공 |
|---|---|---|
| **`game-design`** | 진입점이자 라우터. 장르·플랫폼·세션·대상·단계를 빠르게 파악한 뒤 디자인 브리프를 만듭니다. MDA 미학, 검증 질문이 붙은 디자인 기둥, 세 시간 단위의 코어 루프, 리스크와 가장 싼 검증법이 들어갑니다. 다국어 규칙도 이 스킬에 있습니다. | 프레임워크, 플레이어 동기 모델, 5개 언어 용어집 |
| **`fun-curve`** | 전투 하나, 레벨, 런, 게임 전체의 관심 곡선·몰입·페이싱을 설계하고 진단합니다. 훅 부재, 평탄 구간, 이완 없는 피크, 너무 이른 클라이맥스, 상승하지 않는 피크를 잡아냅니다. | `fun_curve.py`, 페이싱 모델, 게임 필·플레이테스트 가이드, 플레이어가 실제로 즐기는 것에 대한 실증 근거 |
| **`genre-design`** | 장르별 플레이북. 코어 루프, 대표 메커닉, 페이싱 형태, 성장 모델, 밸런스 레버, 실패 요인, 레퍼런스 게임과 *그것이 통하는 이유*, 근거 강연까지 정리했습니다. | 26개 플레이북 + 장르 혼합 설계법 |
| **`balance-economy`** | 경험치 테이블, 전투 수식(TTK·DPS·방어), 비용 곡선, 재화 유입처·소모처, 인플레이션, 드롭률, 천장, 2026년 확률형 아이템 규제 현황. | `progression_curve.py`, `economy_sim.py`, `cost_curve.py` |
| **`gdd-art-direction`** | 원페이지 기획서, 살아 있는 GDD, 기능 명세서, 규모 산정이 들어간 에셋 리스트, 아트·오디오 스타일 가이드, 가독성·실루엣 기준, 접근성 체크리스트, 픽셀아트 크래프트(비평, 색조가 이동하는 팔레트 램프, AI가 만든 픽셀아트의 검사와 복원). | 템플릿 5종, 픽셀아트 크래프트·3D 디렉션 가이드, 접근성(GAG/XAG/APX) 가이드, `pixel_audit.py`, `palette_ramp.py`, `doc_lint.py` |
| **`playable-prototype`** | 기획 문서를 HTML 파일 하나짜리 브라우저 프로토타입으로 만듭니다. 문서의 수치를 그대로 쓰고, 절차적 아트·사운드, 자체 테스트(`?test=1`), 처음부터 끝까지 플레이하는 봇, 스크린샷까지 갖춥니다. | 2D·픽셀 아트·three.js 템플릿, `check.py` 실행기, `slop_audit.py`와 AI 슬롭 가이드, 라이브 예시 8개 |
| **`design-review`** | 콘셉트·명세·빌드·플레이테스트 노트를 구조적으로 비평합니다. 우선순위가 매겨진 문제와 근거, 구체적인 해결책을 내고, 다크 패턴 **윤리 점검을 반드시** 함께 수행합니다. | 리뷰 렌즈 12종, 재미 진단(드라이버 8개), P0–P3 기준, 다크 패턴 분류표 |

## 이렇게 동작합니다

**페이싱을 진단하고, 고치고, 확인합니다.** 결함 있는 호러 챕터(왼쪽)가 건강한 곡선(오른쪽)으로
바뀝니다. 스크립트가 훅 부재, 11분간 이어지는 추격 고원, 58% 지점의 클라이맥스를 찾아냈습니다.
([워크스루](plugins/game-designer/skills/fun-curve/examples/horror-fix-walkthrough.md))

<p align="center">
  <img src="docs/images/fun-curve-horror-flawed.png" width="49%" alt="수정 전 호러 챕터 관심 곡선">
  <img src="docs/images/fun-curve-horror-revised.png" width="49%" alt="수정 후 호러 챕터 관심 곡선">
</p>

**플레이어가 체감하는 수학을 모델링합니다.** 기본 확률 0.6%, 74회부터 소프트 천장, 90회 하드 천장인
가챠의 정확한 분포는 평균 62.3회, 종합 확률 1.61%입니다. 첫 레벨과 총 경험치를 같게 맞춘 네 가지 곡선
계열을 플레이어가 실제로 느끼는 레벨당 플레이 시간으로 비교합니다.
([경제 워크스루](plugins/game-designer/skills/balance-economy/examples/economy-walkthrough.md) ·
[경험치 테이블](plugins/game-designer/skills/balance-economy/examples/rpg-xp-table.md))

<p align="center">
  <img src="docs/images/gacha-pity.png" width="49%" alt="정확한 천장 분포">
  <img src="docs/images/curve-families.png" width="49%" alt="경험치 곡선 계열 비교">
</p>

**사기 카드를 찾아냅니다.** 최소제곱 비용 곡선으로 각 능력치의 가치를 역산하고 비용이 낮거나 높게
책정된 카드를 표시합니다. ([워크스루](plugins/game-designer/skills/balance-economy/examples/card-cost-curve.md))

<p align="center"><img src="docs/images/cost-curve.png" width="60%" alt="이상치가 표시된 카드 비용 곡선"></p>

**AI가 만든 티를 지웁니다.** `/game-designer:polish`가 일부러 흔하게 만든 첫 버전(왼쪽: 그라데이션 제목, 한 줄
소개, "Start playing →", 이모지 툴바, 화면에 찍힌 "No ads · 12 min at 1x")의 화면만 다시 만들었습니다. 등대 옆
나무 간판과 동사 메뉴, 철망 등불이 놓인 만과 종이 집계표입니다. `slop_audit.py` 결과는 FAIL 4·WARN 6에서
0이 됐고, 게임 규칙은 그대로입니다.
([이전](plugins/game-designer/skills/playable-prototype/examples/polish/before.html) ·
[이후](plugins/game-designer/skills/playable-prototype/examples/polish/after.html) ·
[생성물처럼 보이는 이유](plugins/game-designer/skills/playable-prototype/references/anti-slop.md))

<p align="center"><img src="docs/images/examples/polish-before-after.png" width="100%" alt="이전: 흔한 랜딩 페이지형 타이틀. 이후: 등대 옆 나무 간판과 게임 메뉴, 등불이 켜진 만의 플레이 화면"></p>

**원페이지 기획서에서 게임까지, 사람 손 없이.** 처음 보는 20줄짜리 원페이지만 주자 `/game-designer:prototype`이
*Moth & Lantern*을 만들었습니다. 줄에 매단 등불과 축제 현수막이 걸린 야시장 타이틀, 문서의 수치를 그대로 옮긴 세 밤의
플레이, 자체 테스트 33개, 깨끗한 `slop_audit.py` 결과입니다. 테스트 하나는 일부러 실패한 채로 남겼습니다. 재미 저해
요소 검사가 기름 경제 때문에 플레이어가 최대 175초 동안 할 일이 없어진다는 기획 자체의 결함을 찾았고, 보고서는 이를
숨기지 않고 적었습니다. ([원페이지](plugins/game-designer/skills/playable-prototype/examples/from-one-pager/one-pager.md) ·
[게임](plugins/game-designer/skills/playable-prototype/examples/from-one-pager/moth-lantern.html) ·
[보고서](plugins/game-designer/skills/playable-prototype/examples/from-one-pager/report.md))

<p align="center"><img src="docs/images/examples/moth-lantern.png" width="100%" alt="Moth & Lantern: 야시장 위 빨간 축제 현수막 타이틀과 등불, 나방, 노점이 있는 플레이 화면"></p>

**같은 요청, 플러그인 있을 때와 없을 때.** 같은 모델의 새 세션 두 개에 똑같이 요청했습니다. "폭풍 속 등대를 밤새 지키는
브라우저 퍼즐 게임 *Tidewatch*의 타이틀 화면과 일시정지 메뉴를 만들어 줘." 플러그인 없이(왼쪽) 만든 결과도 괜찮지만
생성물의 흔적이 남았습니다. 자간을 벌린 대문자 소제목, 한 줄 소개, 가운뎃점으로 이은 키 안내, 구석의 "v0.1"입니다
(`slop_audit.py`: FAIL 1, WARN 3). 플러그인을 켜면(오른쪽) 등대 불빛이 제목을 비추고, 메뉴는 등대지기의 말투("Light the
lamp", "Notice to keepers")이며, 그런 흔적이 없습니다(FAIL 0, WARN 1). 각 1회 실행이라 벤치마크가 아니라 예시로 봐 주세요.

<p align="center"><img src="docs/images/examples/with-without-plugin.png" width="100%" alt="왼쪽 플러그인 없음: 대문자 소제목, 한 줄 소개, 키 안내가 있는 세리프 제목. 오른쪽 플러그인 있음: 등대 불빛이 비추는 제목과 Light the lamp, Notice to keepers 메뉴"></p>

## 게임 플레이

쇼케이스 기획 문서로 만든 오리지널 브라우저 게임 8개입니다. 세션, 에이전트, 언어마다 하나씩
만들었고, 2D 게임 6개에 **three.js 3D 활공 게임**과 **픽셀 아트 퍼즐**이 더해졌습니다. 모두 HTML 파일 하나라서
설치 없이 실행됩니다(3D 게임만 버전을 고정한 three.js를 불러옵니다). 게임 속 숫자는 전부 기획 문서에서
가져왔고, 게임마다 자체 테스트가 들어 있습니다 (`?test=1`을 붙여 열기). 3D 게임은 자동 조종이 배달 8건을
모두 목표 시간 안에 끝내고, 픽셀 게임은 풀이기가 모든 방이 풀린다는 것을 증명합니다. 화면 완성도 기준도 함께 지킵니다.
타이틀은 세계 안에 놓인 로고와 게임 메뉴이고, HUD는 메뉴 버튼 하나와 Esc이며, `slop_audit.py`가
생성물처럼 보이게 하는 흔적을 하나도 찾지 못합니다([이유와 방법](plugins/game-designer/skills/playable-prototype/references/anti-slop.md)).

**▶ [아케이드 열기](https://bunhine0452.github.io/ai-game-designer/games/?lang=ko)** · 봇 플레이 관전: [종이연 우편부 자동 조종](https://bunhine0452.github.io/ai-game-designer/games/kite-post/?autopilot=1&speed=2&lang=ko) · [도트 정원사 풀이기](https://bunhine0452.github.io/ai-game-designer/games/dot-gardener/?autoplay=1&lang=ja)

<table>
<tr><td align="center" width="25%"><a href="https://bunhine0452.github.io/ai-game-designer/games/kite-post/"><img src="games/screenshots/kite-post.png" width="200" alt="Kite Post"></a><br><sub><b>종이연 우편부</b> · 3D</sub></td><td align="center" width="25%"><a href="https://bunhine0452.github.io/ai-game-designer/games/dot-gardener/"><img src="games/screenshots/dot-gardener.png" width="200" alt="Dot Gardener"></a><br><sub><b>도트 정원사</b> · 픽셀 아트</sub></td><td align="center" width="25%"><a href="https://bunhine0452.github.io/ai-game-designer/games/tidecaller/"><img src="games/screenshots/tidecaller.png" width="200" alt="Tidecaller"></a><br><sub><b>Tidecaller</b></sub></td><td align="center" width="25%"><a href="https://bunhine0452.github.io/ai-game-designer/games/monster-farm/"><img src="games/screenshots/monster-farm.png" width="200" alt="Monster Farm"></a><br><sub><b>몬스터 팜</b></sub></td></tr>
<tr><td align="center" width="25%"><a href="https://bunhine0452.github.io/ai-game-designer/games/hoshiyobi-island/"><img src="games/screenshots/hoshiyobi-island.png" width="200" alt="Hoshiyobi Island"></a><br><sub><b>호시요비 섬</b></sub></td><td align="center" width="25%"><a href="https://bunhine0452.github.io/ai-game-designer/games/low-tide/"><img src="games/screenshots/low-tide.png" width="200" alt="Low Tide"></a><br><sub><b>Low Tide</b></sub></td><td align="center" width="25%"><a href="https://bunhine0452.github.io/ai-game-designer/games/garden-guardians/"><img src="games/screenshots/garden-guardians.png" width="200" alt="Garden Guardians"></a><br><sub><b>정원 수호자</b></sub></td><td align="center" width="25%"><a href="https://bunhine0452.github.io/ai-game-designer/games/stardust-mine/"><img src="games/screenshots/stardust-mine.png" width="200" alt="Stardust Mine"></a><br><sub><b>스타더스트 마인</b></sub></td></tr>
</table>

## 쇼케이스: 실제 세션 8개

**Claude Code, Codex, Antigravity** 세 에이전트로 디자인 세션 6개를 **병렬로** 돌렸고, 이어서 3D와 픽셀 아트 세션 2개를 더 돌렸습니다. 한국어,
영어, 일본어, 스페인어, 중국어로 진행했고, 세션마다 새 프로젝트 폴더에서 독창적인 콘셉트를 다뤘습니다.
에이전트가 만든 결과물 전부가 [`showcase/`](showcase/)에 있습니다.

| 에이전트 | 언어 | 콘셉트 | 결과 |
|---|---|---|---|
| Claude Code | 한국어 | 몬스터 농장 힐링 게임 | 하루 페이싱 29 → 92, 브리프와 원페이지 기획서 |
| Claude Code | English | 조류 마법 덱빌더 | 비용 곡선 R² 0.71 → 0.96, 런 곡선 수정 |
| Claude Code | 日本語 | F2P 가챠 RPG | 인플레이션 5.12:1 → 1.00, 최악의 경우 300 → 120연차, 과금 리뷰 |
| Codex | English | 호러 등대 챕터 | 페이싱 문제 12 → 0, 접근성 체크리스트 |
| Antigravity | Español | 정원 타워 디펜스 | 30레벨 성장 설계, 비용이 어긋난 타워 2개 수정 |
| Codex | 中文 | 방치형 우주 채굴 | 환생 페이싱, 다크 패턴 점검이 포함된 리뷰 |
| Claude Code | 한국어 | 3D 종이연 배달 | 배달 테이블 문제 14 → 0, 곡선 건강도 38 → 100, 플레이어 수치·카메라 규칙 |
| Claude Code | 日本語 | 픽셀 아트 정원 퍼즐 | 곡선 건강도 43 → 100, 27색 팔레트, 방 6개 설계, 범위 점검 |

실사용에서 빈틈도 하나 찾았습니다. 가챠 시뮬레이터에 50/50 보장과 교환(스파크) 천장이 없었는데,
1.1.0에서 고쳤습니다 ([자세히](showcase/README.md#what-real-use-taught-us-and-what-changed-in-110)).

---

## 설치

| 에이전트 | 방법 |
|---|---|
| **Claude Code** | `/plugin marketplace add bunhine0452/ai-game-designer` 후 `/plugin install game-designer@ai-game-designer` |
| **OpenAI Codex** | `codex plugin marketplace add bunhine0452/ai-game-designer` 후 `codex plugin add game-designer@ai-game-designer` |
| **Antigravity** | 저장소를 클론한 뒤 `agy plugin install ./ai-game-designer/plugins/game-designer` |
| **Gemini CLI** | 저장소를 클론한 뒤 `gemini extensions install ./ai-game-designer/plugins/game-designer` |
| **Cursor, Copilot, OpenCode 등** | 클론 후 `./install.sh --agent cursor` (또는 `copilot`, `opencode`, `universal`). 아래 참고 |
| **Claude 앱** (claude.ai / 데스크톱) | [최신 릴리스](https://github.com/bunhine0452/ai-game-designer/releases/latest)의 `game-designer.plugin` 또는 스킬별 zip 업로드 |

### `SKILL.md` 폴더를 읽는 모든 에이전트

```bash
git clone https://github.com/bunhine0452/ai-game-designer
cd your-game-project
../ai-game-designer/install.sh                      # ./.agents/skills (Codex, Gemini CLI, Antigravity 등)
../ai-game-designer/install.sh --agent claude --scope user
../ai-game-designer/install.sh --list-agents        # 지원하는 대상과 경로 목록
```

설치 스크립트는 스킬 7개를 복사하고, 스킬마다 공용 용어집을 함께 넣습니다. `--link`를 주면 복사 대신
심볼릭 링크를 만듭니다. 다른 에이전트라면 `--dest <dir>`로 경로를 지정하세요. 저장소는 표준
`plugins/game-designer/skills/<name>/SKILL.md` 구조를 따르므로 커뮤니티 CLI인 `npx skills add bunhine0452/ai-game-designer`
도 인식합니다 (이 프로젝트에서 직접 테스트하지는 않았습니다). 스킬을 지원하지 않는 에이전트는
[`AGENTS.md`](AGENTS.md)를 따르면 됩니다.

### Claude 앱 참고

라우터이자 용어집을 담은 `game-design.zip`을 먼저 올리세요. 스크립트가 실행되도록 **코드 실행**을
켭니다. matplotlib이 있으면 차트가, 없으면 텍스트와 CSV가 나옵니다. 메뉴 이름은 앱 버전에 따라 다를
수 있으니 설정에서 "Skills"나 "Plugins"를 찾으세요.

Claude Code에서는 질문 내용에 맞춰 스킬이 자동으로 실행되고, `/game-designer:fun-curve` 처럼 직접
호출할 수도 있습니다.
---

## 명령과 에이전트 (Claude Code)

스킬은 요청 내용에 따라 자동으로 실행됩니다. 자주 쓰는 흐름은 명령으로도 부를 수 있고, 전문 서브에이전트도 두 개 있습니다.

| 명령 | 하는 일 |
|---|---|
| `/game-designer:new-game <아이디어>` | 시작용 기획 묶음을 만듭니다: 브리프, 장르 적합성, 첫 세션 관심 곡선, 가장 위험한 가정과 싼 검증법 |
| `/game-designer:balance-check <파일>` | 알맞은 시뮬레이터(경제, 비용 곡선, 페이싱, XP)를 골라 실행하고, 가장 작은 수정을 제안해 다시 검증합니다 |
| `/game-designer:ship-check <문서>` | 출시 전 리뷰를 합니다: 페이싱, 온보딩, 접근성, 과금 윤리, 범위. 마지막에 출시 여부 판정을 냅니다 |
| `/game-designer:prototype <문서>` | 기획 문서로 테스트까지 갖춘 플레이 가능한 브라우저 프로토타입을 만듭니다 |
| `/game-designer:polish <프로토타입>` | "AI가 만든 것 같은" 프로토타입의 타이틀, HUD, 문구, 서체를 게임 세계에 맞게 고치고, 전후 검사 수치와 스크린샷을 보여 줍니다 |

| 에이전트 | 쓰임새 |
|---|---|
| `design-critic` | 독립적인 두 번째 의견을 줍니다. 만든 과정은 보지 않고 자료만 봅니다 |
| `economy-auditor` | 출시 전에 시뮬레이터를 돌려 정확한 숫자로 보고합니다 |

다른 에이전트도 같은 스킬을 씁니다. 명령은 Claude Code 전용입니다.

## 대화형 차트 (선택 설치 MCP App)

마켓플레이스에는 **`game-design-charts`**도 있습니다. 파이썬으로 만든 작은 MCP 서버로, `interest_curve`와 `gacha_odds` 두 도구를
제공합니다. 어디서든 정확한 수치를 텍스트로 돌려줍니다. MCP Apps를 지원하는 호스트(예: Claude 데스크톱 앱)에서는 대화 안에
대화형 차트도 그려 줍니다. 비트를 드래그해 페이싱을 다시 진단하거나, 천장과 교환 슬라이더를 움직여 배너 조건을 비교할 수 있습니다.

![대화형 관심 곡선과 가챠 확률 차트](docs/images/mcp-charts.png)

설치는 `/plugin install game-design-charts@ai-game-designer`이고, Claude 데스크톱 설정은
[해당 README](plugins/game-design-charts/README.md)를 참고하세요.

## 사용 예시

어떤 언어로 물어도 됩니다. 아래는 시작점일 뿐입니다.

| 스킬 | 한국어 | English |
|---|---|---|
| `game-design` | "빛이 체력이자 재화인 짧은 런 로그라이트를 만들고 싶어. 디자인 브리프 써줘." | "Help me write a design brief for a cozy monster-farming game." |
| `fun-curve` | "15분짜리 던전이 중반에 지루해. 비트는 이래… 뭐가 문제야?" | "Plot the interest curve of my 20-minute run and find the flat zones." |
| `genre-design` | "메트로배니아에서 플레이어가 기대하는 것과 차별화 방법 알려줘." | "What are the conventions and common failure modes of roguelike deckbuilders?" |
| `balance-economy` | "50레벨 경험치 테이블 만들어줘. 만렙까지 40시간 정도." · "이 경제 JSON을 60세션 돌려줘." | "With a 0.6% rate and pity at 90, how many pulls on average? What must I disclose?" |
| `gdd-art-direction` | "떠 있는 섬에서 낚시하는 힐링 게임 원페이지 기획서 써줘." | "Create an art style guide for a two-person team, including silhouette and readability rules." |
| `playable-prototype` | "이 원페이지 기획서로 플레이 가능한 프로토타입 만들어줘." | "Turn this one-pager into a playable browser prototype with tests." |
| `design-review` | "과금 구조 리뷰해줘: 출석 연속 보상이 하루 빠지면 초기화, 에너지는 젬으로 충전, 레어 0.5%에 천장 없음." | "Turn my playtest notes into prioritized issues." |

일본어, 중국어, 스페인어도 이해합니다 (예: 「ホラーの緩急を見て」, 「塔防加放置怎么结合？」,
"lista de accesibilidad para mi juego de plataformas").

## 다국어 동작 방식

- 가장 최근 메시지의 언어로 답합니다. 파일이나 인용문이 다른 언어여도 마찬가지입니다.
- 영어가 아닌 답변에서는 전문 용어가 처음 나올 때 **현지어 (English)** 형식으로 씁니다. 예:
  `관심 곡선 (Interest Curve)`, `天井 (Pity)`, `心流 (Flow)`, `bucle principal (Core Loop)`. 그다음부터는
  현지어만 씁니다.
- 용어는 EN·KO·JA·ZH-Hans·ES 130개 이상을 담은 [용어집](plugins/game-designer/skills/game-design/references/glossary.md)을
  따릅니다.
- 코드, 파일명, CLI 플래그, 스크립트 출력은 영어로 유지하고, Claude가 그 내용을 당신의 언어로
  요약해 줍니다.

## 스크립트 한눈에 보기

| 스크립트 | 입력 | 출력 |
|---|---|---|
| `plugins/game-designer/skills/fun-curve/scripts/fun_curve.py` | 비트 CSV/JSON (`time,intensity,type,label`) | 차트, 리포트(MD/JSON), 리샘플 CSV, ASCII 곡선 |
| `plugins/game-designer/skills/balance-economy/scripts/progression_curve.py` | CLI 옵션 (곡선 계열, 레벨 수, 첫 레벨, 총량, 수입) | 경험치 테이블(CSV), 리포트, 차트 |
| `plugins/game-designer/skills/balance-economy/scripts/economy_sim.py` | 경제 JSON (재화, 플레이어 유형, 유입처, 소모처, 가챠) | 세션별·플레이어별 CSV, 정확한 천장 분포 CSV, 리포트, 차트 |
| `plugins/game-designer/skills/balance-economy/scripts/cost_curve.py` | 아이템 CSV (`name,cost,attributes…`) | 능력치별 가치, 적정 비용, 이상치, 차트 |
| `plugins/game-designer/skills/balance-economy/scripts/export_engine.py` | 최종 기획 표 (CSV/JSON) | Godot Resource와 로더, Unity 행 클래스와 ScriptableObject, Unreal USTRUCT와 DataTable CSV, 타입이 지정된 JSON |
| `plugins/game-designer/skills/design-review/scripts/playtest_report.py` | 플레이테스트 이벤트 로그 CSV | 퍼널, 레벨별 사망, 이탈, 종료 집중 구간, 접전과 일방적 승부, 탐색 행동, 자유 선택 플레이, 부호검정이 붙은 A/B 비교, 설문 평균, 경고 플래그 |
| `plugins/game-designer/skills/gdd-art-direction/scripts/pixel_audit.py` | 스프라이트, 스크린샷 또는 AI 이미지 (PNG, Pillow가 있으면 JPEG) | 격자와 배율, 믹셀, 팔레트 밖 색과 거의 같은 색, 고립 픽셀, 명도 범위, 수정 방법이 붙은 경고; `fix`는 격자와 팔레트에 맞춘 원본 크기 PNG를 만듦 |
| `plugins/game-designer/skills/gdd-art-direction/scripts/doc_lint.py` | 기획 문서 (Markdown 또는 텍스트, 영어·한국어·일본어·중국어·스페인어) | 홍보 문구("몰입감 있는", "독특한 조합", "무궁무진한"), 플레이테스트 지표 없는 감정 주장, 모호한 수량, em dash·굵은 글씨 과다와 각 항목을 결정으로 바꾸는 질문 |
| `plugins/game-designer/skills/gdd-art-direction/scripts/palette_ramp.py` | 기준 색, 또는 팔레트 (hex 목록, .hex/.gpl, PNG) | OKLab 명도를 고르게 나누고 색조를 옮긴 램프 (hex, .gpl, 견본 PNG); 직선 램프·고르지 않은 단계·거의 같은 색·눈부신 색 점검 |
| `plugins/game-designer/skills/playable-prototype/scripts/check.py` | 프로토타입 폴더 또는 HTML 파일 | 게임별 자체 테스트 결과, 스크린샷 상태에서 난 런타임 오류, 게임·타이틀 스크린샷 (헤드리스 Chrome)과 한 장짜리 모아보기(`--sheet`), AI 티 검사 한 줄 요약 |
| `plugins/game-designer/skills/playable-prototype/scripts/play.py` | 프로토타입과 단계 목록(`click`, `key`, `wait`, `shot`, `frames`, `expect`) | 헤드리스 Chrome에서 실제 입력으로 끝까지 플레이(DevTools 프로토콜, 표준 라이브러리만): 스크린샷, GIF용 프레임, 확인 조건, 페이지 오류 |
| `plugins/game-designer/skills/playable-prototype/scripts/slop_audit.py` | 프로토타입 폴더 또는 HTML 파일 | 프로토타입을 AI가 만든 것처럼 보이게 하는 흔적(랜딩 페이지형 타이틀, 화면에 찍힌 기획 메모, 가운뎃점 나열, AI 상투어, 흔한 웹 폰트, 그라데이션 글자, 반투명 유리 패널, 카드 그리드, 화살표 버튼, 과한 글로우·바운스, 시스템 이모지)과 고치는 방법 |

모든 스크립트는 Python 3 표준 라이브러리만 사용합니다. matplotlib이 없으면 차트 대신 텍스트와
CSV를 만듭니다. Pillow가 있으면 `pixel_audit.py`가 더 빨라지고 JPEG도 읽습니다.

## 리서치

리서치를 먼저 했습니다. [`plugins/game-designer/research/RESEARCH_NOTES.md`](plugins/game-designer/research/RESEARCH_NOTES.md)(분야별 결과)와
[`plugins/game-designer/research/SOURCES.md`](plugins/game-designer/research/SOURCES.md)(신뢰도 등급이 붙은 전체 참고문헌)를 보세요. 주요 출처:
Schell의 관심 곡선, Csikszentmihalyi와 Chen의 플로우 연구, Left 4 Dead의 AI 디렉터, MDA, Lazzaro의 Four
Keys, Quantic Foundry, SDT/PENS, Koster, Swink, *Juice it or lose it*, 도전·결과 불확실성·호기심·이펙트 양에 관한
실험, BANGS, 동기와 행복감에 관한 옥스퍼드 텔레메트리 연구, Valve의 플레이테스트, RITE, PXI와
GEQ 비교, Schreiber의 *Game Balance*, Sirlin, Machinations, Pecorella의 방치형 수학, 확률형 아이템에 관한
Zendle & Cairns 연구, Librande의 원페이지 기획서, TF2의 가독성 설계, Riot의 명확성 가이드라인, Game
Accessibility Guidelines, Xbox Accessibility Guidelines, APX. 모든 내용은 재서술하고 출처를 밝혔으며
원문을 그대로 옮기지 않았습니다.

근거가 약한 영역은 그렇다고 밝혔습니다 (레이싱, 배틀로얄, 파티 게임은 1차 자료가 적습니다).
확률형 아이템 규제 정리는 **2026년 10월** 기준이며 **법률 자문이 아닙니다**.

## 다른 프로젝트와 비교

인기 있는 게임 개발 에이전트 프로젝트들은 *제작 공정*(스튜디오 역할극 에이전트)이나
*엔진*(Godot·Unity·Phaser 스킬)에 집중합니다. 이 플러그인은 **디자인 지식과 분석**에 집중합니다.
출처가 달린 플레이북, 실행 가능한 모델, 윤리 점검 층이 핵심입니다. 여러 에이전트에서 동작하고,
엔진·제작 플러그인과 함께 쓰기 좋습니다. 경쟁 분석은
[`plugins/game-designer/research/RESEARCH_NOTES.md`](plugins/game-designer/research/RESEARCH_NOTES.md#e-competitive-scan)에 있습니다.

## 품질 검증

- 각 에이전트의 검증 도구를 모두 통과했습니다: `claude plugin validate --strict`, `agy plugin validate`,
  `gemini extensions validate`, Codex 마켓플레이스 설치(`codex plugin marketplace add` → `codex plugin add`).
- Codex와 Antigravity 모두 프로젝트의 `.agents/skills` 폴더에서 스킬 6개를 전부 인식했습니다.
- 모든 스크립트를 동봉된 예제로 실행해 확인했습니다 (matplotlib 유무 모두).
- 게임 8개 모두 로컬과 GitHub Pages에서 자체 테스트를 통과합니다 (`plugins/game-designer/skills/playable-prototype/scripts/check.py games/`).
- `plugins/game-designer/evals/`: 케이스 29개. 스킬당 3개씩 21개의 트리거·언어 케이스(영어, 한국어, 그리고 일본어·
  중국어·스페인어 중 하나)와 행동·자연어 케이스 8개입니다. `claude plugin eval plugins/game-designer` 로 실행합니다. v1.0.0 실행 결과(Sonnet, 케이스당 1회):
  올바른 스킬 실행 18/18, 사용자 언어로 답변 18/18, 유용한 답변 18/18, 영어 병기 용어 표기 12/12.
- **플러그인 유무 비교** (v1.5.0, 21개 케이스 전체, Sonnet, 양쪽 각 1회, Haiku 채점): 평균 점수 **플러그인 있음 0.984 대 없음 0.778**.
  사용자 언어로 답변 21/21 대 19/21, 용어 현지화와 영어 병기 **13/14 대 2/14**. 구체적이고 유용한 답변은 양쪽 모두
  21/21이라 이 항목으로는 차이가 드러나지 않았습니다. 차이는 언어 처리와 스크립트가 계산하는 정확한 수치에서 납니다. v1.3.0에서 추가한
  `playable-prototype` 케이스 3개도 모든 채점 항목을 통과했고, 새 경로를 넣은 뒤에도 라우터 케이스는 그대로 통과합니다.
- **v1.11.0** (케이스 29개, 각 1회, 한 번이라도 실패한 케이스는 3회 재실행): 29개 모두 통과했습니다. 새 케이스는
  트리거만이 아니라 행동을 봅니다. "AI가 만든 것 같다"(영어·한국어), 홍보 문구 같은 피치 다듬기, 자연스러운 말투의
  질문 5개입니다. 이 중 3개는 처음에 스킬이 아예 호출되지 않아(0.00–0.50) 설명을 고쳐 1.00이 됐고,
  `design-review-en`은 "리뷰를 먼저, 질문은 맨 끝에"로 바꾼 뒤 2/3에서 3/3이 됐습니다. 새 행동 케이스의
  플러그인 유무 비교: 홍보 문구 피치는 1.00 대 0.50이고, "AI가 만든 것 같다" 두 케이스는 질문에 흔적이 이미 나열돼
  있어 양쪽 점수가 같습니다(Δ 0). 플러그인의 anti-slop 효과는 아무도 흔적을 알려 주지 않는 상황, 즉 게임을
  만들거나 다듬을 때 드러납니다(위의 `/polish` 전후 비교).

## 실행·전송·다운로드하는 것

- **스킬**은 마크다운 지침입니다. 스스로 무언가를 실행하지 않습니다.
- **파이썬 스크립트**(`plugins/game-designer/skills/*/scripts/*.py`)는 사용자나 에이전트가 호출할 때만 실행됩니다. 표준 라이브러리만
  쓰고(차트용 matplotlib는 선택), 넘겨준 파일만 읽고, 지정한 출력 폴더에만 쓰며, **네트워크 요청을 하지 않습니다**.
- **`plugins/game-designer/skills/playable-prototype/scripts/check.py`**는 프로토타입 자체 테스트와 스크린샷을 위해 로컬에 설치된
  Chrome·Chromium·Edge를 일회용 프로필로 헤드리스 실행하고, 끝나면 프로필을 지웁니다.
- **`install.sh` / `tools/install.py`**는 스킬 폴더를 에이전트의 스킬 디렉터리로 복사하고, **`tools/package.py`**는
  `dist/`에 zip을 만듭니다. 모두 로컬에서만 동작합니다.
- **hook, MCP 서버, 원격 수집(telemetry), 데이터 수집이 없습니다.** [PRIVACY.md](plugins/game-designer/PRIVACY.md)를 참고하세요.
- `games/`의 데모 페이지는 브라우저에서 열 때 Google Fonts에서 글꼴을 불러오고, 종이연 우편부는 jsDelivr에서
  three.js 0.160.0을 불러옵니다. `check.py`는 SwiftShader 플래그를 넘겨 헤드리스에서도 WebGL이 그려지게 합니다.

## 기여

원어민의 용어집 수정, 새 장르 플레이북, 더 나은 출처, 새 예제 워크스루를 환영합니다.
[CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요.

## 라이선스

[MIT](LICENSE) © bunhine0452
