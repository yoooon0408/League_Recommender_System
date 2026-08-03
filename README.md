# LoL-BTI

리그 오브 레전드를 처음 시작하는 사람을 위한 AI 챔피언 추천 웹앱입니다. 5개의 간단한 질문에 답하면 나에게 맞는 **주/부 포지션**과 **포지션별 챔피언 3개씩**, 그리고 MBTI 스타일의 4글자 성향 코드(**LoL-BTI**)를 추천해줍니다.

> 리그 오브 레전드는 Riot Games의 상표이며, 이 프로젝트는 Riot Games와 관련이 없는 팬 메이드 프로젝트입니다.

## 소개

- 전투 역할, 라인 성향, 팀 내 역할, 시각적 취향, 스킬 스타일 5가지 객관식 질문 + 자유 입력 1개로 취향을 파악합니다.
- Anthropic Claude API가 172명의 챔피언 데이터베이스 안에서 주 포지션 1개, 부 포지션 1개와 포지션별 챔피언 3개씩(총 6개)을 추천합니다.
- 추천 결과에는 `근접/원거리`, `솔로/팀`, `캐리/유틸`, `단순/화려` 4개 축을 조합한 **LoL-BTI 코드**(예: `MSCE`, `RTUF`)가 함께 표시됩니다.
- AI 응답은 서버에서 한 번 더 검증합니다 — 추천된 챔피언이 실제로 해당 라인에서 플레이 가능한지, 사용자가 자유 입력에서 언급한 성별 선호와 맞는지를 확인해 어긋나면 같은 조건의 다른 챔피언으로 자동 교체합니다.

## 주요 기능

- **5문항 퀴즈 플로우**: 대화형이 아닌 객관식 + 자유 입력 기반으로 빠르고 일관된 추천 제공
- **LoL-BTI 성향 코드**: 근접/원거리(M/R) · 솔로/팀(S/T) · 캐리/유틸(C/U) · 단순/화려(E/F) 4축 16가지 유형
- **서버 사이드 검증**: 포지션 적합성과 성별 선호를 코드 레벨에서 강제해 AI의 환각·규칙 위반을 교정
- **챔피언 데이터베이스**: 라인, 역할군(주/부), 난이도, 성별 등 메타데이터를 포함한 172명 데이터 (`data/champions.json`)
- **Google AdSense 연동**: 선택적으로 광고 슬롯을 노출 (환경 변수 미설정 시 플레이스홀더만 표시)

## 기술 스택

- [Next.js 15](https://nextjs.org/) (App Router) + React 19 + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [Anthropic Claude API](https://www.anthropic.com/) (`@anthropic-ai/sdk`)

## 시작하기

### 요구 사항

- Node.js 18.18 이상
- Anthropic API 키 ([console.anthropic.com](https://console.anthropic.com/settings/keys)에서 발급)

### 설치

```bash
npm install
```

### 환경 변수

`.env.local.example`을 복사해 `.env.local`을 만들고 값을 채워주세요.

```bash
cp .env.local.example .env.local
```

| 변수 | 필수 | 설명 |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | 필수 | 챔피언 추천을 생성하는 Claude API 키 |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | 선택 | Google AdSense 클라이언트 ID |
| `NEXT_PUBLIC_AD_SLOT_TOP` / `_LEFT` / `_RIGHT` | 선택 | AdSense 광고 슬롯 ID |

### 개발 서버 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000)에서 확인할 수 있습니다.

### 빌드 & 배포

```bash
npm run build
npm run start
```

## 스크립트

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 프로덕션 서버 실행 |
| `npm run lint` | ESLint 검사 |
| `npm run generate` | Data Dragon 기반으로 `data/champions.json` 재생성 (`scripts/generate-champions.mjs`) |

## 프로젝트 구조

```
src/
  app/
    api/chat/route.ts      # 추천 API — Claude 호출 + 서버 사이드 검증
    page.tsx                # 메인 페이지
  components/
    QuizFlow.tsx             # 5문항 퀴즈 + 결과 렌더링 흐름
    RecommendationResult.tsx # 추천 결과(LoL-BTI 코드, 포지션, 챔피언) 카드
  lib/
    prompts.ts                # Claude 시스템 프롬프트
    champions.ts               # 챔피언 데이터 조회 유틸
    validateRecommendation.ts  # 포지션/성별 서버 사이드 검증 로직
  types/index.ts              # 공용 타입 정의
data/champions.json           # 챔피언 데이터베이스
```

## 라이선스

이 저장소는 [MIT License](LICENSE)를 따릅니다. 단, 챔피언 이미지 및 세계관 텍스트의 저작권은 Riot Games에 있습니다.
