# 라방바 데이터랩 방송 리스트

CV3 기술과제 — 라이브방송/홈쇼핑 유형 토글로 방송 랭킹 테이블을 보여주는 웹 페이지.

## 실행 방법

### 요구사항
- Node.js `^20.19.0` 또는 `>=22.12.0` (Vite 8 요구사항)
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
pnpm lint        # ESLint — TypeScript/React 정적 검사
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

별도 API가 제공되지 않아, 실사이트(`live.ecomm-data.com`)가 실제로 호출하는 내부 API를
직접 호출한다. API 계약(엔드포인트, 필드 매핑, CORS/인증 확인 결과 등)은 `CLAUDE.md`를 참고.

## 기술 스택

- Vite + React + TypeScript
- TanStack Query — 데이터 페칭/캐싱, 토글에 따른 쿼리 전환
- Zod — 외부 API 응답 검증
- Vitest — 순수 함수 단위 테스트
- Playwright — E2E 테스트

## UI 참고

랭킹 섹션(필터 바 + 테이블)의 레이아웃·색상은 실사이트 실측값을 기반으로 재현했다. 필터(유형/기간/
특정일자/카테고리) 동작과 캘린더 팝업 규칙 등 상세 내용은 `CLAUDE.md`를 참고.

## 폴더 구조

```
src/
  main.tsx, App.tsx
  pages/BroadcastListPage/
    BroadcastListPage.tsx        # 섹션 헤딩 + 필터 바 + 테이블 조립
    hooks/useBroadcastListQuery.ts  # TanStack Query 훅 (이 페이지 전용)
    components/
      FilterBar.tsx    # 유형/카테고리/기간/특정일자 필터 바 (전부 동작)
      TypeToggle.tsx   # 라방/홈쇼핑 pill 토글
      Calendar.tsx     # 특정일자 커스텀 캘린더 팝업 (실사이트 재현)
      BroadcastTable.tsx  # 빈 결과 시 "조건에 맞는 방송이 없습니다" 표시
  queries/queryKeys.ts           # 쿼리 키 중앙 관리
  lib/ecomm/
    schema.ts        # lb/hs 원본 응답 Zod 스키마
    client.ts         # fetch + 스키마 검증 + 상위 10개 정규화
    assets.ts         # 실사이트 정적 자산 URL 조립
    filters.ts        # 필터 UI 상태 → API 요청값 변환
    normalize.ts       # lb/hs → 공통 Broadcast 타입 변환
    format.ts          # 방송시간/날짜 포맷 함수 모음
    categories.ts       # 분류 트리 조회 함수 (데이터는 category-tree.ts)
    category-tree.ts     # 분류(cid→이름) 트리 스냅샷 데이터
    calendarGrid.ts       # 캘린더 6x7 그리드 생성(순수함수)
    platforms.ts        # lb platform_id → 배지명 매핑 (실측 17개)
tests/           # Vitest 단위 테스트 (format/categories/normalize/client/filters/calendarGrid)
e2e/             # Playwright E2E (토글·기간·카테고리·날짜 필터, 픽스처로 API 모킹)
```
