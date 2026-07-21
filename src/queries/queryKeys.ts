import type { BroadcastFilters, BroadcastType } from "../lib/ecomm/client";

/** 모든 쿼리 키는 이 파일에서 중앙 관리한다 (훅이 어디 있든 동일). */
export const queryKeys = {
  broadcastList: (type: BroadcastType, filters: BroadcastFilters) =>
    ["broadcastList", type, filters.period, filters.cid, filters.date] as const,
};
