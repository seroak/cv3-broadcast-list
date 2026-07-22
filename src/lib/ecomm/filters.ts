import type { BroadcastFilters } from "./client";
import { toApiDateParam } from "./format";

/** ranking API의 period 파라미터 의미 (CLAUDE.md 참고). 매직넘버 대신 이 상수를 쓴다. */
export const PERIOD = {
  REALTIME: 0,
  DAY: 1,
  THREE_DAY: 2,
  WEEK: 3,
  MONTH: 4,
  SPECIFIC_DATE: 5,
} as const;

/** 필터 바 기간 라디오에 쓰이는 옵션. SPECIFIC_DATE(5)는 라디오가 아니라 캘린더가 담당한다. */
export const PERIOD_OPTIONS = [
  { value: PERIOD.REALTIME, label: "실시간" },
  { value: PERIOD.DAY, label: "24시간" },
  { value: PERIOD.THREE_DAY, label: "72시간" },
  { value: PERIOD.WEEK, label: "1주일" },
  { value: PERIOD.MONTH, label: "1개월" },
] as const;

export interface FilterUiState {
  period: number;
  /** <input type=date> 값("YYYY-MM-DD") | null */
  date: string | null;
  topCid: number | null;
  leafCid: number | null;
}

/**
 * 필터 UI 상태를 ranking API 요청 바디로 변환한다.
 * 상호배타 규칙: date가 있으면 period 선택과 무관하게 SPECIFIC_DATE로 덮어쓴다.
 * cid는 leafCid > topCid > null 우선순위로 접는다.
 */
export function toBroadcastFilters(ui: FilterUiState): BroadcastFilters {
  return {
    period: ui.date === null ? ui.period : PERIOD.SPECIFIC_DATE,
    cid: ui.leafCid ?? ui.topCid ?? null,
    date: ui.date === null ? null : toApiDateParam(ui.date),
  };
}
