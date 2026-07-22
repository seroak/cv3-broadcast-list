import { hsListResponseSchema, lbListResponseSchema } from "./schema";
import { normalizeHomeShoppingBroadcast, normalizeLiveBroadcast, type Broadcast } from "./normalize";

export type BroadcastType = "lb" | "hs";

/** 기간: 0=실시간(기본) / 1=24시간 / 2=72시간 / 3=1주일 / 4=1개월 / 5=특정일자(date 지정 시). */
export interface BroadcastFilters {
  period: number;
  cid: number | null;
  date: string | null;
}

const DEFAULT_FILTERS: BroadcastFilters = { period: 0, cid: null, date: null };

const TOP_N = 10;

/**
 * 라방바 데이터랩 랭킹 API에서 유형별 상위 10개 방송을 정규화해서 가져온다.
 * 실사이트 홈(/)이 기간·카테고리 변경 시 호출하는 것과 동일한 엔드포인트를 그대로 쓴다.
 * 서버가 cid/period/date를 정확히 어떻게 필터링하는지는 검증하지 않았다 — 실사이트가
 * 보내는 것과 동일한 파라미터를 그대로 전달하는 것으로 충분하다고 본다.
 */
export async function fetchBroadcastList(
  baseUrl: string,
  type: BroadcastType,
  filters: BroadcastFilters = DEFAULT_FILTERS,
): Promise<Broadcast[]> {
  const path = type === "lb" ? "/api/ranking/list" : "/api/ranking/list_hs";
  const res = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(filters),
  });

  if (!res.ok) {
    throw new Error(`랭킹 API 요청 실패: ${res.status} ${res.statusText}`);
  }

  const json: unknown = await res.json();

  if (type === "lb") {
    const { list } = lbListResponseSchema.parse(json);
    return list.slice(0, TOP_N).map(normalizeLiveBroadcast);
  }

  const { list } = hsListResponseSchema.parse(json);
  return list.slice(0, TOP_N).map(normalizeHomeShoppingBroadcast);
}
