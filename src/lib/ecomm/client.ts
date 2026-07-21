import { hsListResponseSchema, lbListResponseSchema } from "./schema";
import { normalizeHomeShoppingBroadcast, normalizeLiveBroadcast, type Broadcast } from "./normalize";

export type BroadcastType = "lb" | "hs";

const TOP_N = 10;

/** 라방바 데이터랩 방송 랭킹 API에서 유형별 상위 10개 방송을 정규화해서 가져온다. */
export async function fetchBroadcastList(baseUrl: string, type: BroadcastType): Promise<Broadcast[]> {
  const res = await fetch(`${baseUrl}/api/assignment/list`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type }),
  });

  const json: unknown = await res.json();

  if (type === "lb") {
    const { list } = lbListResponseSchema.parse(json);
    return list.slice(0, TOP_N).map(normalizeLiveBroadcast);
  }

  const { list } = hsListResponseSchema.parse(json);
  return list.slice(0, TOP_N).map(normalizeHomeShoppingBroadcast);
}
