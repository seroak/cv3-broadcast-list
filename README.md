# 라방바 데이터랩 방송 리스트

CV3 기술과제 — 라이브방송/홈쇼핑 유형 토글로 방송 랭킹 테이블을 보여주는 웹 페이지.

## 실행 방법

### 요구사항
- Node.js 20 이상
- pnpm

### 설치 및 실행
```bash
pnpm install
cp .env.example .env   # 필요 시 VITE_ECOMM_BASE_URL 값 확인/수정
pnpm dev
```

브라우저에서 `http://localhost:5173` 접속.

### 테스트
```bash
pnpm test        # Vitest — 순수 변환 함수(정규화/날짜 포맷/분류 해석) 단위 테스트
pnpm typecheck   # TypeScript 타입 검사

# E2E는 최초 1회 브라우저 설치가 필요
pnpm exec playwright install chromium
pnpm test:e2e    # Playwright — 토글 전환 E2E 테스트 (dev 서버 자동 기동)
```

### 빌드
```bash
pnpm build
pnpm preview
```

## 데이터 소스

별도 API가 제공되지 않아, 과제 페이지(`live.ecomm-data.com/assignment`)가 실제로 호출하는
내부 API를 브라우저 개발자 도구로 확인해 동일한 엔드포인트를 직접 호출한다.

- `POST /api/assignment/list` — body `{"type":"lb"}`(라이브방송) 또는 `{"type":"hs"}`(홈쇼핑)
- 이 엔드포인트는 CORS가 요청 Origin을 반사(reflect)하는 개방형 정책이라 별도 서버 프록시 없이
  클라이언트에서 직접 호출 가능함을 확인했다. 인증(로그인 세션)도 필요 없다.
- 자물쇠(🔒)로 가려지는 조회수/판매량/매출액은 비로그인 응답에서 원래 `null`로 오는 값이며,
  과제 페이지 자신도 비로그인 상태에서는 동일하게 `🔒 로그인`을 표시한다.

자세한 데이터 계약(필드 매핑, 분류 해석 방식 등)은 `CLAUDE.md`를 참고.

## 기술 스택

- Vite + React + TypeScript
- TanStack Query — 데이터 페칭/캐싱, 토글에 따른 쿼리 전환
- Zod — 외부 API 응답 검증
- Vitest — 순수 함수 단위 테스트
- Playwright — E2E 테스트

## UI 참고

랭킹 섹션(필터 바 + 테이블)의 레이아웃과 색상은 실사이트에서 개발자 도구로 실측한
값(Noto Sans KR, 브랜드 옐로 등)을 기반으로 재현했다. 유형(라방/홈쇼핑) 토글만 실제로
동작하며, 카테고리·기간 필터는 과제 API가 파라미터를 지원하지 않아 시각적으로만
표시하고 비활성 처리했다.

## 폴더 구조

```
src/
  main.tsx, App.tsx
  pages/BroadcastListPage/
    BroadcastListPage.tsx        # 섹션 헤딩 + 필터 바 + 테이블 조립
    hooks/useBroadcastListQuery.ts  # TanStack Query 훅 (이 페이지 전용)
    components/
      FilterBar.tsx    # 유형/카테고리/기간 필터 바 (유형만 동작)
      TypeToggle.tsx   # 라방/홈쇼핑 pill 토글
      BroadcastTable.tsx
  queries/queryKeys.ts           # 쿼리 키 중앙 관리
  lib/ecomm/
    schema.ts        # lb/hs 원본 응답 Zod 스키마
    client.ts         # fetch + 스키마 검증 + 상위 10개 정규화
    normalize.ts       # lb/hs → 공통 Broadcast 타입 변환
    format.ts          # 방송시간 포맷 ("26.07.21 (화) 17:58")
    categories.ts       # 분류(cid→이름) 트리 스냅샷 및 해석
    platforms.ts        # lb platform_id → 배지명 매핑 (실측 17개)
tests/           # Vitest 단위 테스트 (format/categories/normalize/client)
e2e/             # Playwright E2E (토글 전환, 픽스처로 API 모킹)
```
