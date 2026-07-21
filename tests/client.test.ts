import { afterEach, describe, expect, test, vi } from "vitest";
import { fetchBroadcastList } from "../src/lib/ecomm/client";

function makeLbItem(i: number) {
  return {
    objectID: `id-${i}`,
    platform_id: "naver",
    datetime_start: "2607211758",
    product_cnt: i,
    visit_cnt: null,
    sales_cnt: null,
    sales_amt: null,
    title: `title-${i}`,
    cid: 50000178,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchBroadcastList", () => {
  test("원본 list가 10개보다 많아도 상위 10개만 정규화해서 반환한다", async () => {
    const rawList = Array.from({ length: 15 }, (_, i) => makeLbItem(i));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ list: rawList, mask: true }),
      })),
    );

    const result = await fetchBroadcastList("https://example.com", "lb");

    expect(result).toHaveLength(10);
    expect(result[0].id).toBe("id-0");
  });

  test("올바른 type을 요청 바디에 실어 보낸다", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ list: [], mask: true }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    await fetchBroadcastList("https://example.com", "hs");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.com/api/assignment/list",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ type: "hs" }),
      }),
    );
  });

  test("응답 구조가 스키마와 다르면 에러를 던진다", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ wrong: "shape" }),
      })),
    );

    await expect(fetchBroadcastList("https://example.com", "lb")).rejects.toThrow();
  });
});
