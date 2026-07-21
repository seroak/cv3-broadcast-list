# CV3 기술과제 — 프로젝트 규칙

라방바 데이터랩(`live.ecomm-data.com/assignment`) 방송 랭킹 테이블을 재현하는 과제.
이 문서는 이 프로젝트에 고유한 규칙만 담는다. 언어·톤·TDD 절차·커밋 위생 등 일반 작업 규칙은
전역 CLAUDE.md를 따른다.

## 1. 데이터 SSOT (면접 설명 대비 — 반드시 숙지)

### API 계약
- 엔드포인트: `POST {VITE_ECOMM_BASE_URL}/api/assignment/list`
- 요청 바디: `{"type":"lb"}` (라이브방송) | `{"type":"hs"}` (홈쇼핑)
- 응답: `{ list: BroadcastItem[], mask: true }` — `list`는 약 15개, **화면엔 상위 10개만** 표시

### CORS (실험으로 검증됨)
서버는 요청 `Origin`을 그대로 반사(reflect)해서 허용하는 개방형 정책이다.

```
curl -i -X OPTIONS https://live.ecomm-data.com/api/assignment/list \
  -H 'Origin: https://example.com' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type'
# → access-control-allow-origin: https://example.com (요청한 오리진 그대로 반사)
```

어떤 오리진에서 호출해도 통과된다. 그래서 서버 프록시 없이 브라우저에서 직접 fetch한다.
(브라우저 자동화 도구로 확인한 결과는 web-security가 꺼져 있어 신뢰 불가 — 위 curl preflight로
서버가 실제로 내려주는 헤더를 직접 확인한 것만 근거로 삼는다.)

### 인증
로그인/세션 쿠키가 필요 없다. 쿠키 없는 서버 대 서버 curl 요청도 200과 전체 `list`를 받는다.
자물쇠(🔒)는 접근 제어가 아니라, 비로그인 응답에서 `visit_cnt`/`sales_cnt`/`sales_amt`가
그냥 `null`로 오는 것뿐이다. 과제 페이지 자신도 로그아웃 상태면 `🔒 로그인`을 표시한다 —
과제 안내문에도 "자물쇠까지는 구현하지 않아도 된다"고 명시되어 있다.

### 데이터는 실시간으로 바뀐다
방송이 계속 시작/종료되므로 목록·순서가 분 단위로 변한다. "값이 과제 테이블과 동일해야 한다"는
고정 스냅샷과 일치시키라는 뜻이 아니라, **같은 API 응답을 같은 변환 로직으로 그대로 렌더링하면
같은 시점에 같은 값이 나온다**는 뜻으로 해석한다.

## 2. 필드 매핑 (lb ↔ hs 필드명이 다름 — 정규화 필수)

| 컬럼 | 라이브(lb) | 홈쇼핑(hs) |
|---|---|---|
| 제목 | `title` | `hsshow_title` |
| 분류 | `cid`(리프 ID) → 이름 매핑 필요 | `cat.cat_name` (응답에 내장) |
| 방송시간 | `datetime_start` `"2607211758"` (YYMMDDHHmm) | `hsshow_datetime_start` `"202607211830"` (YYYYMMDDHHmm) |
| 조회수 | `visit_cnt` (비로그인 `null`) | `visit_cnt` (`null`) |
| 판매량 | `sales_cnt` (`null`) | `sales_cnt` (`null`) |
| 매출액 | `sales_amt` (`null`) | `sales_amt` (`null`) |
| 상품수 | `product_cnt` | `item_cnt` |

- 방송시간 표시 포맷: `26.07.21 (화) 17:58` — 요일 계산 포함.
- `null` 값은 `🔒 로그인`으로 렌더한다. 이렇게 하면 값이 과제 페이지와 일치한다.

### lb 분류명 해석
lb 응답은 분류명 없이 리프 `cid`만 준다. `/api/home/gnb` 응답의 `cats` 객체가 전체 카테고리
트리를 담고 있다: `{ [cid]: { pid: 부모cid|null, name } }`. 최상위는 `pid: null`인 항목들
(50000000 패션의류 / 50000001 패션잡화 / 50000002 화장품·미용 / 50000003 디지털·가전 /
50000004 가구·인테리어 / 50000005 출산·육아 / 50000006 식품 / 50000007 스포츠·레저 /
50000008 생활·건강 / 50000009 여가·생활편의 / 50000010 면세점). 리프 `cid`에서 `pid`를 따라
최상위까지 올라간 `name`이 화면에 표시되는 분류다(hs의 `cat`도 항상 최상위 분류를 담아준다).

이 `cats` 트리는 **개발 중 curl로 한 번 추출해 `src/lib/ecomm/categories.ts`에 정적 상수로
구워넣는다.** 런타임에 `gnb`를 다시 호출하지 않는다 — 화면 렌더에 필요한 런타임 API는
`assignment/list` 단 하나뿐이어야 한다.

## 3. 아키텍처 규칙

- `assignment/list`는 클라이언트(브라우저)에서 직접 호출한다. 서버 프록시를 두지 않는다.
- API base URL은 하드코딩하지 않고 `.env`의 `VITE_ECOMM_BASE_URL`로 분리한다.
- 원본 API 응답은 Zod 스키마로 검증한 뒤에만 사용한다 (`src/lib/ecomm/schema.ts`).
- lb/hs는 각각 원본 스키마를 갖되, 화면에는 정규화 함수(`normalize.ts`)를 거친 단일
  `Broadcast` 타입만 전달한다. 컴포넌트가 lb/hs 필드명 차이를 알아선 안 된다.
- 순수 변환 로직(정규화, 날짜 포맷, 분류 트리 해석)은 React 컴포넌트와 분리된 함수로 작성해
  Vitest로 테스트 가능하게 한다.

## 4. 불변식 (구현 시 항상 지킬 것)

- 유형별로 항상 최대 10개까지만 표시한다 (원본 `list`는 더 많을 수 있음 — 반드시 slice).
- 컬럼 순서 고정: 방송정보(제목) → 분류 → 방송시간 → 조회수/시청률 → 판매량 → 매출액 → 상품수.
- header/footer/sidebar는 구현하지 않는다. 테이블만 있으면 된다.
- UI 디자인은 평가 대상이 아니다 — 최소한의 스타일로 간결하게.

## 5. 커밋 규칙

작업 단위로 커밋을 나눈다 (과제 요구사항 — 하나로 뭉치지 않는다). 예상 단위:
스캐폴딩 → Zod 스키마/클라이언트 → 정규화·포맷·분류 해석 함수+테스트 → 테이블 UI →
토글 기능 → E2E 테스트 → README 마무리. 사용자가 명시적으로 요청한 경우에만 커밋한다.

## 6. 검증 규칙

- 순수 변환 함수는 TDD로 작성한다 (RED → GREEN). 완료를 주장하기 전 `pnpm test` 실제 결과를
  보여준다 (예: "12/12 통과").
- `pnpm dev`로 실행한 뒤 라이브/홈쇼핑 토글 전환이 실제로 동작하는지, 값이 과제 페이지와
  같은 시점에 일치하는지 최소 1회 확인한다.

## 7. 이해 가능성 우선

면접에서 이 코드를 직접 설명하고 그 자리에서 일부를 수정하게 된다. 과한 추상화나 불필요한
레이어를 만들지 않는다. 코드는 처음 보는 사람도 바로 읽을 수 있게 쓴다.
